import React, { useState } from 'react';
import type { ProjectDocument, User } from '../types';
import AddDocumentForm from './AddDocumentForm';
import { downloadFile } from '../constants';

const Icon: React.FC<{ name: string; className?: string }> = ({ name, className = "h-5 w-5" }) => {
    const iconPaths: Record<string, JSX.Element> = {
        'trash-2': <><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></>,
        'file-text': <><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></>,
    };
    return (
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
            {iconPaths[name]}
        </svg>
    );
};

const getFileTypeIcon = (type: ProjectDocument['type']) => {
    switch (type) {
        case 'pdf': return '📄'; case 'docx': return '📝';
        case 'png': case 'jpeg': return '🖼️'; 
        case 'xls': case 'csv': return '📊';
        case 'txt': return '🗒️'; default: return '📁';
    }
};


interface DocumentManagerProps {
    user: User;
    documents: ProjectDocument[];
    onDocumentAdded: (newDoc: Omit<ProjectDocument, 'id' | 'userId'>) => void;
    onDeleteDocument: (id: number) => void;
    onViewDocument: (doc: ProjectDocument) => void;
}

const DocumentManager: React.FC<DocumentManagerProps> = ({ user, documents, onDocumentAdded, onDeleteDocument, onViewDocument }) => {
    const [isAddingDocument, setIsAddingDocument] = useState(false);
    
    return (
        <div>
            {isAddingDocument && (
                <AddDocumentForm 
                    user={user}
                    onDocumentAdded={onDocumentAdded}
                    onCancel={() => setIsAddingDocument(false)}
                />
            )}
            <div className="flex justify-end items-center mb-6">
                <button onClick={() => setIsAddingDocument(true)} className="bg-gradient-to-r from-[var(--accent-cyan)] to-[var(--accent-indigo)] text-white font-bold py-2 px-5 rounded-lg shadow-lg hover:opacity-90 transition-all transform hover:scale-105">
                    Tải Lên Tài Liệu
                </button>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {documents.map(doc => (
                    <div key={doc.id} className="glass-pane interactive-glass-pane rounded-lg flex flex-col group">
                        <div className="p-4 flex-1" >
                            <div className="flex items-start justify-between mb-3">
                                <div className="flex items-center gap-3">
                                    <span className="text-4xl">{getFileTypeIcon(doc.type)}</span>
                                     <div className="p-2 bg-gray-900/50 rounded-full border border-cyan-500/20">
                                          <Icon name="file-text" className="h-5 w-5 text-cyan-400" />
                                     </div>
                                </div>
                                <button onClick={(e) => { e.stopPropagation(); onDeleteDocument(doc.id); }} className="text-gray-500 hover:text-red-500 p-2 rounded-full hover:bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <Icon name="trash-2" />
                                </button>
                            </div>
                             <div className="cursor-pointer" onClick={() => onViewDocument(doc)}>
                                <div className="flex items-baseline gap-2 mb-1">
                                    {doc.refId && <span className="text-xs font-mono bg-gray-700 text-gray-400 px-1.5 py-0.5 rounded">{doc.refId}</span>}
                                    <p className="font-semibold text-gray-200 truncate" title={doc.name}>{doc.name}</p>
                                </div>
                                <p className="text-sm text-gray-400 truncate" title={doc.author}>{doc.author || 'Không có tác giả'}</p>
                                <p className="text-xs text-gray-500 mt-2">Tải lên ngày {doc.uploadDate} &middot; {doc.size}</p>
                            </div>
                        </div>
                        <div className="border-t border-[var(--glass-border)] mt-2">
                             <button
                                onClick={(e) => {
                                    e.stopPropagation();
                                    downloadFile(doc);
                                }}
                                className="block w-full text-center text-sm font-semibold text-[var(--accent-cyan)] hover:text-sky-300 py-3 transition-colors duration-200 rounded-b-lg hover:bg-white/5"
                            >
                                Tải xuống
                            </button>
                        </div>
                    </div>
                ))}

                {documents.length === 0 && (
                     <div className="col-span-full text-center p-12 text-gray-500 glass-pane rounded-lg border-2 border-dashed border-[var(--glass-border)]">
                        <svg className="mx-auto h-12 w-12 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                        <p className="mt-4 font-semibold">Chưa có tài liệu nào</p>
                        <p className="text-sm mt-1">Hãy bắt đầu bằng cách tải lên các tệp của dự án.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default DocumentManager;