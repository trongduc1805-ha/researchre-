import React, { useState } from 'react';
import type { ProjectDataSet, User } from '../types';
import AddDataForm from './AddDataForm';
import { downloadFile } from '../constants';

const Icon: React.FC<{ name: string; className?: string }> = ({ name, className = "h-5 w-5" }) => {
    const iconPaths: Record<string, JSX.Element> = {
        'trash-2': <><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></>,
        'database': <><ellipse cx="12" cy="5" rx="9" ry="3"></ellipse><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"></path><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"></path></>,
    };
    return (
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
            {iconPaths[name]}
        </svg>
    );
};

interface DataManagerProps {
    user: User;
    dataSets: ProjectDataSet[];
    onDataSetAdded: (newData: Omit<ProjectDataSet, 'id' | 'userId'>) => void;
    onDeleteDataSet: (id: number) => void;
}

const DataManager: React.FC<DataManagerProps> = ({ user, dataSets, onDataSetAdded, onDeleteDataSet }) => {
    const [isAddingData, setIsAddingData] = useState(false);

    return (
        <div>
            {isAddingData && (
                <AddDataForm 
                    user={user}
                    onDataSetAdded={onDataSetAdded}
                    onCancel={() => setIsAddingData(false)}
                />
            )}
             <div className="flex justify-end items-center mb-6">
                <button onClick={() => setIsAddingData(true)} className="bg-gradient-to-r from-[var(--accent-cyan)] to-[var(--accent-indigo)] text-white font-bold py-2 px-5 rounded-lg shadow-lg hover:opacity-90 transition-all transform hover:scale-105">
                    Tải Lên Bộ Dữ Liệu
                </button>
            </div>
            {dataSets.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {dataSets.map(data => (
                        <div key={data.id} className="glass-pane interactive-glass-pane p-5 rounded-lg group relative flex flex-col">
                           <div className="flex-1">
                                <button onClick={() => onDeleteDataSet(data.id)} className="absolute top-3 right-3 text-gray-500 hover:text-red-500 p-2 rounded-full hover:bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                                    <Icon name="trash-2" />
                                </button>
                                <div className="flex items-start gap-3 mb-2">
                                     <div className="p-2 bg-gray-900/50 rounded-full border border-emerald-500/20">
                                          <Icon name="database" className="h-5 w-5 text-emerald-400" />
                                     </div>
                                    <div className="flex-1 min-w-0">
                                        {data.refId && <span className="text-xs font-mono bg-gray-700 text-gray-400 px-1.5 py-0.5 rounded">{data.refId}</span>}
                                        <h3 className="font-semibold text-lg text-gray-200 truncate mt-1" title={data.name}>{data.name}</h3>
                                    </div>
                                </div>
                                
                                <p className="text-sm text-gray-400 mt-1 truncate" title={data.author}>{data.author || 'Không có tác giả'}</p>
                                <p className="text-sm text-gray-300 mt-2 mb-3 h-10 overflow-hidden">{data.notes || 'Không có ghi chú'}</p>
                           </div>
                            <div className="border-t border-[var(--glass-border)] pt-3 flex justify-between items-center text-sm text-gray-400 mt-2">
                                <div>
                                    <span>Tạo ngày: {data.creationDate}</span>
                                    <span className="font-medium text-gray-300 ml-4">{data.recordCount.toLocaleString('vi-VN')} bản ghi</span>
                                </div>
                                <button onClick={() => downloadFile(data)} className="text-[var(--accent-cyan)] hover:text-sky-300 font-semibold text-sm">
                                    Tải xuống
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                 <div className="text-center glass-pane border-2 border-dashed border-[var(--glass-border)] p-12 rounded-lg">
                    <svg className="mx-auto h-12 w-12 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7v8a2 2 0 002 2h4a2 2 0 002-2V7a2 2 0 00-2-2h-4a2 2 0 00-2 2z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 22C6.477 22 2 17.523 2 12S6.477 2 12 2s10 4.477 10 10-4.477 10-10 10z" />
                    </svg>
                    <p className="mt-4 font-semibold text-gray-300">Không có bộ dữ liệu nào</p>
                    <p className="text-sm mt-1 text-gray-500">Tải lên tệp CSV, JSON hoặc TXT để bắt đầu.</p>
                </div>
            )}
        </div>
    );
};

export default DataManager;