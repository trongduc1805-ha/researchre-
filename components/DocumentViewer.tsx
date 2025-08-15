import React, { useState, useEffect, useMemo } from 'react';
import type { ProjectDocument } from '../types';
import { Document, Page, pdfjs } from 'react-pdf';

// Configure the worker to render PDFs using a more reliable CDN (cdnjs)
pdfjs.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.js`;

const dataUrlToBlob = (dataUrl: string): Blob => {
    const parts = dataUrl.split(',');
    const contentType = parts[0].split(':')[1].split(';')[0];
    const raw = window.atob(parts[1]);
    const rawLength = raw.length;
    const uInt8Array = new Uint8Array(rawLength);
    for (let i = 0; i < rawLength; ++i) {
        uInt8Array[i] = raw.charCodeAt(i);
    }
    return new Blob([uInt8Array], { type: contentType });
};

const CsvViewer: React.FC<{ content: string }> = ({ content }) => {
    const data = useMemo(() => {
        const rows = content.split('\n').filter(row => row.trim() !== '');
        return rows.map(row => row.split(','));
    }, [content]);

    if (data.length === 0) {
        return <p className="text-gray-400">Tệp CSV trống.</p>;
    }
    
    const header = data[0];
    const body = data.slice(1);

    return (
        <div className="overflow-auto h-full custom-scrollbar">
            <table className="w-full text-sm text-left text-gray-300">
                <thead className="text-xs text-gray-400 uppercase bg-black/30 sticky top-0">
                    <tr>
                        {header.map((col, index) => (
                            <th key={index} scope="col" className="px-4 py-2 border border-[var(--glass-border)]">{col}</th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {body.map((row, rowIndex) => (
                        <tr key={rowIndex} className="border-b border-[var(--glass-border)] hover:bg-white/5">
                            {row.map((cell, cellIndex) => (
                                <td key={cellIndex} className="px-4 py-2 border-x border-[var(--glass-border)]">{cell}</td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

const PdfViewer: React.FC<{ file: string }> = ({ file }) => {
    const [numPages, setNumPages] = useState<number | null>(null);
    const [pageNumber, setPageNumber] = useState(1);

    function onDocumentLoadSuccess({ numPages }: { numPages: number }) {
        setNumPages(numPages);
        setPageNumber(1);
    }

    function goToPrevPage() {
        setPageNumber(prev => Math.max(prev - 1, 1));
    }

    function goToNextPage() {
        setPageNumber(prev => Math.min(prev + 1, numPages || 1));
    }

    return (
        <div className="flex flex-col h-full">
            <div className="flex-1 overflow-auto flex justify-center p-4 bg-black/30 rounded-lg custom-scrollbar">
                <Document
                    file={file}
                    onLoadSuccess={onDocumentLoadSuccess}
                    loading={<p className="text-gray-400">Đang tải PDF...</p>}
                    error={<p className="text-red-500">Không thể tải tệp PDF.</p>}
                >
                    <Page pageNumber={pageNumber} renderTextLayer={true} className="rounded-lg overflow-hidden shadow-lg"/>
                </Document>
            </div>
            {numPages && (
                <div className="flex-shrink-0 flex items-center justify-center p-2 bg-black/30 mt-2 rounded-md">
                    <button onClick={goToPrevPage} disabled={pageNumber <= 1} className="px-3 py-1 rounded-md bg-gray-700 border border-gray-600 hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed text-white">
                        Trước
                    </button>
                    <p className="mx-4 text-sm font-semibold text-gray-200">
                        Trang {pageNumber} / {numPages}
                    </p>
                    <button onClick={goToNextPage} disabled={pageNumber >= numPages} className="px-3 py-1 rounded-md bg-gray-700 border border-gray-600 hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed text-white">
                        Sau
                    </button>
                </div>
            )}
        </div>
    );
}

const CloseIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6">
        <line x1="18" y1="6" x2="6" y2="18"></line>
        <line x1="6" y1="6" x2="18" y2="18"></line>
    </svg>
);

const DownloadIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6">
        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
        <polyline points="7 10 12 15 17 10"></polyline>
        <line x1="12" y1="15" x2="12" y2="3"></line>
    </svg>
);


const isUrl = (str: string) => {
    try {
        new URL(str);
        return true;
    } catch (_) {
        return false;
    }
};

const DocumentViewer: React.FC<{ document: ProjectDocument; onClose: () => void; }> = ({ document, onClose }) => {
    
    const [textContent, setTextContent] = useState<string>('');
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string>('');

    useEffect(() => {
        if (document.type === 'txt' || document.type === 'csv') {
            setIsLoading(true);
            setError('');
            const fileUrl = document.fileUrl;
            const fileContent = document.fileContent;

            if (fileUrl) {
                fetch(fileUrl)
                    .then(response => {
                        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
                        return response.text();
                    })
                    .then(text => setTextContent(text))
                    .catch(err => {
                        console.error("Failed to fetch file content from URL:", err);
                        setError('Không thể tải nội dung tệp.');
                    })
                    .finally(() => setIsLoading(false));
            } else if (fileContent) { // Backwards compatibility
                try {
                    const blob = dataUrlToBlob(fileContent);
                    blob.text()
                        .then(text => setTextContent(text))
                        .catch(err => {
                            console.error("Failed to read blob text:", err);
                            setError('Không thể đọc nội dung tệp.');
                        })
                        .finally(() => setIsLoading(false));
                } catch (err) {
                     console.error("Failed to parse file content:", err);
                     setError('Không thể phân tích cú pháp nội dung tệp.');
                     setIsLoading(false);
                }
            } else {
                 setTextContent('');
                 setIsLoading(false);
            }
        }
    }, [document.fileContent, document.fileUrl, document.type]);

    const handleDownload = (downloadUrl: string | undefined, fileName: string | undefined, fallbackDataUrl?: string) => {
        if (!fileName) {
            alert("Không có tên tệp để tải xuống.");
            return;
        }
        if (downloadUrl) {
            const a = window.document.createElement('a');
            a.href = downloadUrl;
            a.download = fileName;
            window.document.body.appendChild(a);
            a.click();
            window.document.body.removeChild(a);
        } else if (fallbackDataUrl) {
            const blob = dataUrlToBlob(fallbackDataUrl);
            const url = URL.createObjectURL(blob);
            const a = window.document.createElement('a');
            a.href = url;
            a.download = fileName;
            window.document.body.appendChild(a);
            a.click();
            window.document.body.removeChild(a);
            URL.revokeObjectURL(url);
        } else {
            alert("Không tìm thấy tệp để tải xuống.");
        }
    };


    const renderContent = () => {
        if (isLoading) return <div className="text-center text-gray-400 p-8">Đang tải nội dung...</div>;
        if (error) return <div className="text-center text-red-500 p-8">{error}</div>;
        
        const fileSource = document.fileUrl || document.fileContent;
        if (!fileSource) {
             return <div className="text-center text-gray-500 p-8">Không có tệp để hiển thị.</div>;
        }

        switch (document.type) {
            case 'png':
            case 'jpeg':
                 return <div className="flex items-center justify-center h-full bg-black/30 p-4 rounded-lg"><img src={fileSource} alt={document.name} className="max-w-full max-h-full object-contain" /></div>;
            case 'pdf':
                return <PdfViewer file={fileSource} />;
            case 'txt':
                return <pre className="whitespace-pre-wrap text-sm text-gray-200 h-full overflow-auto p-4 bg-black/30 rounded-lg custom-scrollbar">{textContent}</pre>;
            case 'csv':
                return <CsvViewer content={textContent} />;
            default:
                return (
                    <div className="text-center p-8 flex flex-col items-center justify-center h-full bg-black/30 rounded-lg">
                        <p className="text-lg font-semibold text-gray-300 mb-2">Không hỗ trợ xem trước cho loại tệp này.</p>
                        <p className="text-gray-400 mb-4">Loại tệp: .{document.type}</p>
                        <button onClick={() => handleDownload(document.downloadUrl || document.fileUrl, document.name, document.fileContent)} className="bg-gradient-to-r from-[var(--accent-cyan)] to-[var(--accent-indigo)] text-white font-bold py-2 px-5 rounded-lg hover:opacity-90 transition">
                            Tải Về
                        </button>
                    </div>
                );
        }
    };
    
    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={onClose}>
            <div className="glass-pane w-full h-full max-w-6xl max-h-[90vh] rounded-lg shadow-2xl flex flex-row" onClick={(e) => e.stopPropagation()}>
                
                <div className="flex-1 flex flex-col min-w-0">
                    <div className="flex justify-between items-center flex-shrink-0 px-6 pt-4 pb-3 border-b border-[var(--glass-border)]">
                        <h3 className="text-lg font-bold text-white truncate pr-4">{document.name}</h3>
                        <button onClick={onClose} className="text-gray-500 hover:text-white transition">
                            <CloseIcon />
                        </button>
                    </div>
                    <div className="flex-1 overflow-hidden m-2 p-2 bg-black/20 rounded-lg">
                        {renderContent()}
                    </div>
                </div>

                <div className="w-80 flex-shrink-0 border-l border-[var(--glass-border)] p-6 overflow-y-auto bg-black/30 rounded-r-lg custom-scrollbar">
                    <div className="flex justify-between items-center mb-6">
                        <h4 className="text-xl font-bold text-white">Thông tin chi tiết</h4>
                         <button onClick={() => handleDownload(document.downloadUrl || document.fileUrl, document.name, document.fileContent)} className="text-gray-400 hover:text-[var(--accent-cyan)] p-2 rounded-full hover:bg-white/10 transition" title="Tải xuống tài liệu chính">
                            <DownloadIcon />
                        </button>
                    </div>

                    <div className="space-y-5">
                        {document.refId && (
                            <div>
                                <p className="text-sm font-semibold text-gray-400 mb-1">Mã Tham Chiếu</p>
                                <p className="text-base font-mono text-[var(--accent-cyan)]">{document.refId}</p>
                            </div>
                        )}
                        <div>
                            <p className="text-sm font-semibold text-gray-400 mb-1">Tác giả</p>
                            <p className="text-base text-gray-200">{document.author || 'Chưa cung cấp'}</p>
                        </div>
                        <div>
                            <p className="text-sm font-semibold text-gray-400 mb-1">Nguồn trích dẫn</p>
                            {document.source && isUrl(document.source) ? (
                                <a href={document.source} target="_blank" rel="noopener noreferrer" className="text-base text-[var(--accent-cyan)] hover:text-sky-300 break-words underline">
                                    {document.source}
                                </a>
                            ) : (
                                <p className="text-base text-gray-200 break-words">{document.source || 'Chưa cung cấp'}</p>
                            )}
                        </div>
                        <div>
                            <p className="text-sm font-semibold text-gray-400 mb-1">Tóm tắt</p>
                            {document.summaryFileUrl || document.summaryFileContent ? (
                                <div className="bg-black/20 p-3 rounded-md border border-[var(--glass-border)]">
                                    <p className="text-sm text-gray-300 truncate font-mono">{document.summaryFileName}</p>
                                    <button onClick={() => handleDownload(document.summaryDownloadUrl || document.summaryFileUrl, document.summaryFileName, document.summaryFileContent)} className="text-xs text-[var(--accent-cyan)] hover:underline mt-1">Tải tệp tóm tắt</button>
                                </div>
                            ) : (
                                <p className="text-base text-gray-300 text-justify leading-relaxed">{document.summaryText || 'Chưa cung cấp'}</p>
                            )}
                        </div>
                        <div>
                            <p className="text-sm font-semibold text-gray-400 mb-1">Ghi chú</p>
                            <p className="text-base text-gray-300 text-justify leading-relaxed">{document.notes || 'Chưa cung cấp'}</p>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default DocumentViewer;