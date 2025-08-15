import React, { useState } from 'react';
import type { ProjectDocument, User, ProjectDataSet } from '../types';
import AddAnalysisForm from './AddAnalysisForm';
import { downloadFile } from '../constants';

const Icon: React.FC<{ name: string; className?: string }> = ({ name, className = "h-5 w-5" }) => {
    const iconPaths: Record<string, JSX.Element> = {
        'trash-2': <><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></>,
        'link': <><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.72-1.71"></path></>,
        'bar-chart-2': <><line x1="18" y1="20" x2="18" y2="10"></line><line x1="12" y1="20" x2="12" y2="4"></line><line x1="6" y1="20" x2="6" y2="14"></line></>,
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
        case 'png': case 'jpeg': return '🖼️'; case 'xls': return '📊';
        case 'txt': return '🗒️'; default: return '📁';
    }
};

interface AnalysisResultsProps {
    user: User;
    analysisDocs: ProjectDocument[];
    allDataSets: ProjectDataSet[];
    allDocuments: ProjectDocument[];
    onDocumentAdded: (newDoc: Omit<ProjectDocument, 'id' | 'userId'>) => void;
    onDeleteDocument: (id: number) => void;
    onViewDocument: (doc: ProjectDocument) => void;
}

const AnalysisResults: React.FC<AnalysisResultsProps> = ({ user, analysisDocs, allDataSets, allDocuments, onDocumentAdded, onDeleteDocument, onViewDocument }) => {
    const [isAddingDocument, setIsAddingDocument] = useState(false);
    
    return (
        <div>
            {isAddingDocument && (
                <AddAnalysisForm
                    user={user}
                    allDataSets={allDataSets}
                    allDocuments={allDocuments}
                    onAnalysisAdded={onDocumentAdded}
                    onCancel={() => setIsAddingDocument(false)}
                />
            )}
            <div className="flex justify-end items-center mb-6">
                <button onClick={() => setIsAddingDocument(true)} className="bg-gradient-to-r from-[var(--accent-cyan)] to-[var(--accent-indigo)] text-white font-bold py-2 px-5 rounded-lg shadow-lg hover:opacity-90 transition-all transform hover:scale-105">
                    Tải Lên Kết Quả Phân Tích
                </button>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {analysisDocs.map(doc => (
                     <div key={doc.id} className="glass-pane interactive-glass-pane rounded-lg flex flex-col group">
                        <div className="p-4 flex-1 flex flex-col" >
                            <div className="flex items-start justify-between mb-3">
                                 <div className="flex items-center gap-3">
                                    <span className="text-4xl">{getFileTypeIcon(doc.type)}</span>
                                     <div className="p-2 bg-gray-900/50 rounded-full border border-indigo-500/20">
                                          <Icon name="bar-chart-2" className="h-5 w-5 text-indigo-400" />
                                     </div>
                                </div>
                                <button onClick={(e) => { e.stopPropagation(); onDeleteDocument(doc.id); }} className="text-gray-500 hover:text-red-500 p-2 rounded-full hover:bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <Icon name="trash-2" />
                                </button>
                            </div>
                             <div className="cursor-pointer flex-1" onClick={() => onViewDocument(doc)}>
                                <div className="flex items-baseline gap-2 mb-1">
                                    {doc.refId && <span className="text-xs font-mono bg-gray-700 text-gray-400 px-1.5 py-0.5 rounded">{doc.refId}</span>}
                                    <p className="font-semibold text-gray-200 truncate" title={doc.name}>{doc.name}</p>
                                </div>
                                <p className="text-sm text-gray-400 truncate" title={doc.author}>{doc.author || 'Không có tác giả'}</p>
                                <p className="text-xs text-gray-500 mt-2">Tải lên ngày {doc.uploadDate} &middot; {doc.size}</p>
                             </div>
                              <div className="mt-3 space-y-1">
                                {doc.sourceDataSetIds && doc.sourceDataSetIds.length > 0 && (
                                    <div className="flex items-center text-xs text-cyan-300">
                                        <Icon name="link" className="h-4 w-4"/>
                                        <span className="ml-1.5">Phân tích từ {doc.sourceDataSetIds.length} bộ dữ liệu</span>
                                    </div>
                                )}
                                {doc.modelDocumentIds && doc.modelDocumentIds.length > 0 && (
                                     <div className="flex items-center text-xs text-indigo-300">
                                        <Icon name="link" className="h-4 w-4"/>
                                        <span className="ml-1.5">Sử dụng {doc.modelDocumentIds.length} mô hình/tài liệu</span>
                                    </div>
                                )}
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

                {analysisDocs.length === 0 && (
                     <div className="col-span-full text-center p-12 text-gray-500 glass-pane rounded-lg border-2 border-dashed border-[var(--glass-border)]">
                        <svg className="mx-auto h-12 w-12 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                        <p className="mt-4 font-semibold">Chưa có kết quả phân tích nào</p>
                        <p className="text-sm mt-1">Tải lên các tài liệu báo cáo hoặc kết quả của bạn tại đây.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AnalysisResults;