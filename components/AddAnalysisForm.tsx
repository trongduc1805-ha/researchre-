import React, { useState } from 'react';
import type { ProjectDocument, User, ProjectDataSet } from '../types';
import { uploadFile } from '../services/blobService';
import { getFileExtension } from '../utils';

interface AddAnalysisFormProps {
  user: User;
  allDataSets: ProjectDataSet[];
  allDocuments: ProjectDocument[];
  onAnalysisAdded: (newDoc: Omit<ProjectDocument, 'id' | 'userId'>) => void;
  onCancel: () => void;
}

const AddAnalysisForm: React.FC<AddAnalysisFormProps> = ({ user, allDataSets, allDocuments, onAnalysisAdded, onCancel }) => {
  const [file, setFile] = useState<File | null>(null);
  const [author, setAuthor] = useState(user.fullName);
  const [source, setSource] = useState('');
  const [notes, setNotes] = useState('');
  const [selectedDataSetIds, setSelectedDataSetIds] = useState<number[]>([]);
  const [selectedModelIds, setSelectedModelIds] = useState<number[]>([]);
  
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const selectedFile = e.target.files[0];
      setFile(selectedFile);
      setSource(prev => prev || `Kết quả phân tích cho ${selectedFile.name}`);
      setError('');
    }
  };
  
  const handleSelection = (id: number, type: 'dataset' | 'model') => {
      if (type === 'dataset') {
          setSelectedDataSetIds(prev =>
            prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
          );
      } else {
          setSelectedModelIds(prev =>
            prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
          );
      }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      setError('Vui lòng chọn một tệp kết quả phân tích.');
      return;
    }
    if (selectedDataSetIds.length === 0) {
      setError('Vui lòng chọn ít nhất một bộ dữ liệu đã được phân tích.');
      return;
    }

    setIsSubmitting(true);
    setError('');
    
    try {
        const blob = await uploadFile(file, 'analysis');

        const newAnalysisDoc: Omit<ProjectDocument, 'id' | 'userId'> = {
            name: file.name,
            author,
            source,
            notes,
            size: `${(file.size / 1024).toFixed(2)} KB`,
            type: getFileExtension(file.name),
            uploadDate: new Date().toLocaleDateString('vi-VN'),
            fileUrl: blob.url,
            downloadUrl: blob.downloadUrl,
            sourceDataSetIds: selectedDataSetIds,
            modelDocumentIds: selectedModelIds,
        };

        onAnalysisAdded(newAnalysisDoc);
        onCancel();
    } catch (err) {
        console.error('Failed to process and add analysis document:', err);
        setError(err instanceof Error ? err.message : 'Xử lý tệp thất bại. Vui lòng thử lại.');
    } finally {
        setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex justify-center items-center p-4">
      <div className="glass-pane p-8 rounded-lg shadow-xl w-full max-w-2xl mx-auto max-h-[90vh] overflow-y-auto custom-scrollbar">
        <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-white">Thêm Kết Quả Phân Tích</h2>
            <button onClick={onCancel} className="text-gray-400 hover:text-white">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6">
                    <line x1="18" y1="6" x2="6" y2="18"></line>
                    <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
            </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4 text-gray-300">
            <div>
                <label className="block text-sm font-medium text-gray-300">Tệp Kết Quả (*)</label>
                <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-600 border-dashed rounded-md bg-black/20">
                    <div className="space-y-1 text-center">
                        <svg className="mx-auto h-12 w-12 text-gray-500" stroke="currentColor" fill="none" viewBox="0 0 48 48" aria-hidden="true"><path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                        <div className="flex text-sm text-gray-400">
                            <label htmlFor="file-upload" className="relative cursor-pointer bg-gray-800 rounded-md font-medium text-[var(--accent-cyan)] hover:text-sky-300 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-offset-gray-800 focus-within:ring-indigo-500 px-1">
                                <span>Tải lên một tệp</span>
                                <input id="file-upload" name="file-upload" type="file" className="sr-only" onChange={handleFileChange} />
                            </label>
                            <p className="pl-1">hoặc kéo và thả</p>
                        </div>
                        {file && <p className="text-sm text-gray-300 mt-2">{file.name}</p>}
                    </div>
                </div>
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-300">Liên kết với Bộ Dữ Liệu (*)</label>
                <div className="mt-2 p-3 bg-gray-900/50 border border-gray-600 rounded-md max-h-32 overflow-y-auto custom-scrollbar">
                     {allDataSets.length > 0 ? (
                        <ul className="space-y-2">
                            {allDataSets.map(ds => (
                                <li key={ds.id}>
                                    <label className="flex items-center text-sm text-gray-300 cursor-pointer">
                                        <input type="checkbox" checked={selectedDataSetIds.includes(ds.id)} onChange={() => handleSelection(ds.id, 'dataset')}
                                            className="h-4 w-4 rounded border-gray-500 bg-gray-700 text-cyan-600 focus:ring-cyan-500"/>
                                        <span className="ml-3 truncate" title={ds.name}>{ds.refId ? `${ds.refId}: ` : ''}{ds.name}</span>
                                    </label>
                                </li>
                            ))}
                        </ul>
                    ) : ( <p className="text-sm text-gray-500">Không có bộ dữ liệu nào để liên kết.</p> )}
                </div>
            </div>
            
             <div>
                <label className="block text-sm font-medium text-gray-300">Liên kết với Mô hình/Tài liệu (Tùy chọn)</label>
                <div className="mt-2 p-3 bg-gray-900/50 border border-gray-600 rounded-md max-h-32 overflow-y-auto custom-scrollbar">
                     {allDocuments.length > 0 ? (
                        <ul className="space-y-2">
                            {allDocuments.map(doc => (
                                <li key={doc.id}>
                                    <label className="flex items-center text-sm text-gray-300 cursor-pointer">
                                        <input type="checkbox" checked={selectedModelIds.includes(doc.id)} onChange={() => handleSelection(doc.id, 'model')}
                                            className="h-4 w-4 rounded border-gray-500 bg-gray-700 text-indigo-600 focus:ring-indigo-500"/>
                                        <span className="ml-3 truncate" title={doc.name}>{doc.refId ? `${doc.refId}: ` : ''}{doc.name}</span>
                                    </label>
                                </li>
                            ))}
                        </ul>
                    ) : ( <p className="text-sm text-gray-500">Không có tài liệu nào để liên kết.</p> )}
                </div>
            </div>
            
            {error && <p className="text-sm text-red-500 mt-2 text-center">{error}</p>}

            <div>
                <label htmlFor="author" className="block text-sm font-medium text-gray-300">Tác giả</label>
                <input type="text" id="author" value={author} onChange={(e) => setAuthor(e.target.value)} className="mt-1 block w-full px-3 py-2 bg-gray-900/50 border border-gray-600 rounded-md shadow-sm text-white focus:outline-none focus:ring-[var(--accent-cyan)] focus:border-[var(--accent-cyan)]" />
            </div>

            <div>
                <label htmlFor="source" className="block text-sm font-medium text-gray-300">Nguồn trích dẫn</label>
                <input type="text" id="source" value={source} onChange={(e) => setSource(e.target.value)} className="mt-1 block w-full px-3 py-2 bg-gray-900/50 border border-gray-600 rounded-md shadow-sm text-white focus:outline-none focus:ring-[var(--accent-cyan)] focus:border-[var(--accent-cyan)]" />
            </div>

            <div>
                <label htmlFor="notes" className="block text-sm font-medium text-gray-300">Ghi chú</label>
                <textarea id="notes" value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} className="mt-1 block w-full px-3 py-2 bg-gray-900/50 border border-gray-600 rounded-md shadow-sm text-white focus:outline-none focus:ring-[var(--accent-cyan)] focus:border-[var(--accent-cyan)]"></textarea>
            </div>
          
            <div className="flex justify-end gap-4 pt-4">
                <button type="button" onClick={onCancel} className="bg-gray-600 text-gray-200 font-bold py-2 px-5 rounded-lg hover:bg-gray-500 transition">Hủy</button>
                <button type="submit" disabled={isSubmitting} className="bg-gradient-to-r from-[var(--accent-cyan)] to-[var(--accent-indigo)] text-white font-bold py-2 px-5 rounded-lg hover:opacity-90 transition transform hover:scale-105 disabled:opacity-50 disabled:scale-100">
                    {isSubmitting ? 'Đang xử lý...' : 'Thêm Kết Quả'}
                </button>
            </div>
        </form>
      </div>
    </div>
  );
};

export default AddAnalysisForm;