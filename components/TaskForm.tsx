import React, { useState, useEffect, useRef } from 'react';
import type { ProjectTask, User } from '../types';
import { DocumentGroup } from '../types';

interface TaskFormProps {
  user: User;
  allUsers: User[];
  taskToEdit?: ProjectTask | null;
  onSubmit: (task: Omit<ProjectTask, 'dependencies' | 'status'>) => void;
  onCancel: () => void;
}

const TaskForm: React.FC<TaskFormProps> = ({ user, allUsers, taskToEdit, onSubmit, onCancel }) => {
  const [name, setName] = useState('');
  const [owners, setOwners] = useState<string[]>([]);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [description, setDescription] = useState('');
  const [documentGroup, setDocumentGroup] = useState<DocumentGroup | ''>('');
  
  const [isOwnerDropdownOpen, setIsOwnerDropdownOpen] = useState(false);
  const [isGroupDropdownOpen, setIsGroupDropdownOpen] = useState(false);

  const ownerDropdownRef = useRef<HTMLDivElement>(null);
  const groupDropdownRef = useRef<HTMLDivElement>(null);

  const isEditMode = taskToEdit != null;

  useEffect(() => {
    if (isEditMode) {
      setName(taskToEdit.name);
      setOwners(Array.isArray(taskToEdit.owner) ? taskToEdit.owner : [taskToEdit.owner]);
      setStartDate(taskToEdit.startDate);
      setEndDate(taskToEdit.endDate);
      setDescription(taskToEdit.description);
      setDocumentGroup(taskToEdit.documentGroup || '');
    } else {
        // Reset form for "add" mode
        setName('');
        setOwners([user.fullName]);
        setStartDate('');
        setEndDate('');
        setDescription('');
        setDocumentGroup('');
    }
  }, [taskToEdit, isEditMode, user.fullName]);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (ownerDropdownRef.current && !ownerDropdownRef.current.contains(event.target as Node)) {
        setIsOwnerDropdownOpen(false);
      }
      if (groupDropdownRef.current && !groupDropdownRef.current.contains(event.target as Node)) {
        setIsGroupDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [ownerDropdownRef, groupDropdownRef]);

  const handleOwnerSelection = (fullName: string) => {
    setOwners(prev => 
      prev.includes(fullName) 
        ? prev.filter(name => name !== fullName) 
        : [...prev, fullName]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || owners.length === 0 || !startDate || !endDate) {
      alert('Vui lòng điền đầy đủ các trường bắt buộc (Tên, Người phụ trách, Ngày bắt đầu, Ngày kết thúc).');
      return;
    }
    if (new Date(startDate) > new Date(endDate)) {
        alert('Ngày bắt đầu không được sau ngày kết thúc.');
        return;
    }
    
    const taskData = {
        id: isEditMode ? taskToEdit.id : undefined,
        name, 
        owner: owners, 
        startDate, 
        endDate, 
        description,
        documentGroup: documentGroup || undefined,
        userId: user.id
    };
    
    onSubmit(taskData as Omit<ProjectTask, 'dependencies' | 'status'>);
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex justify-center items-center p-4">
      <div className="glass-pane p-8 rounded-lg shadow-xl w-full max-w-lg mx-auto max-h-[90vh] overflow-y-auto custom-scrollbar">
        <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-white">{isEditMode ? 'Chỉnh Sửa Công Việc' : 'Thêm Công Việc Mới'}</h2>
            <button onClick={onCancel} className="text-gray-400 hover:text-white">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6">
                    <line x1="18" y1="6" x2="6" y2="18"></line>
                    <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
            </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-gray-300">Tên công việc</label>
            <input
              type="text"
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 block w-full px-3 py-2 bg-gray-900/50 border border-gray-600 rounded-md shadow-sm text-white focus:outline-none focus:ring-[var(--accent-cyan)] focus:border-[var(--accent-cyan)]"
              required
            />
          </div>
          <div className="relative" ref={ownerDropdownRef}>
            <label htmlFor="owner" className="block text-sm font-medium text-gray-300">Người phụ trách</label>
            <button type="button" onClick={() => setIsOwnerDropdownOpen(prev => !prev)} className="mt-1 text-left block w-full px-3 py-2 bg-gray-900/50 border border-gray-600 rounded-md shadow-sm text-white focus:outline-none focus:ring-[var(--accent-cyan)] focus:border-[var(--accent-cyan)]">
                <span className="truncate">{owners.length > 0 ? owners.join(', ') : 'Chọn người phụ trách...'}</span>
            </button>
            {isOwnerDropdownOpen && (
                <div className="absolute z-10 w-full mt-1 bg-gray-800 border border-gray-600 rounded-md shadow-lg">
                    <ul className="max-h-40 overflow-auto py-1 custom-scrollbar">
                        {allUsers.map(u => (
                            <li key={u.id} className="text-gray-200 hover:bg-gray-700">
                                <label className="flex items-center w-full px-3 py-2 cursor-pointer">
                                    <input 
                                        type="checkbox"
                                        checked={owners.includes(u.fullName)}
                                        onChange={() => handleOwnerSelection(u.fullName)}
                                        className="h-4 w-4 rounded border-gray-500 bg-gray-700 text-cyan-600 focus:ring-cyan-500"
                                    />
                                    <span className="ml-3">{u.fullName}</span>
                                </label>
                            </li>
                        ))}
                    </ul>
                </div>
            )}
          </div>
          <div className="relative" ref={groupDropdownRef}>
            <label className="block text-sm font-medium text-gray-300">Nhóm Tài Liệu (Để Nộp Sản Phẩm)</label>
            <button type="button" onClick={() => setIsGroupDropdownOpen(prev => !prev)} className="mt-1 text-left block w-full px-3 py-2 bg-gray-900/50 border border-gray-600 rounded-md shadow-sm text-white focus:outline-none focus:ring-[var(--accent-cyan)] focus:border-[var(--accent-cyan)] flex justify-between items-center">
                <span className="truncate">{documentGroup || 'Không có'}</span>
                <svg className="h-4 w-4 text-gray-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" /></svg>
            </button>
            {isGroupDropdownOpen && (
                <div className="absolute z-10 w-full mt-1 bg-gray-800 border border-gray-600 rounded-md shadow-lg">
                    <ul className="max-h-40 overflow-auto py-1 custom-scrollbar">
                        <li onClick={() => { setDocumentGroup(''); setIsGroupDropdownOpen(false); }} className="text-gray-200 hover:bg-gray-700 px-3 py-2 cursor-pointer">Không có</li>
                        {Object.values(DocumentGroup).map(group => (
                            <li key={group} onClick={() => { setDocumentGroup(group); setIsGroupDropdownOpen(false); }} className="text-gray-200 hover:bg-gray-700 px-3 py-2 cursor-pointer">{group}</li>
                        ))}
                    </ul>
                </div>
            )}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="startDate" className="block text-sm font-medium text-gray-300">Ngày bắt đầu</label>
              <input
                type="date"
                id="startDate"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="mt-1 block w-full px-3 py-2 bg-gray-900/50 border border-gray-600 rounded-md shadow-sm text-white focus:outline-none focus:ring-[var(--accent-cyan)] focus:border-[var(--accent-cyan)]"
                required
              />
            </div>
            <div>
              <label htmlFor="endDate" className="block text-sm font-medium text-gray-300">Ngày kết thúc</label>
              <input
                type="date"
                id="endDate"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="mt-1 block w-full px-3 py-2 bg-gray-900/50 border border-gray-600 rounded-md shadow-sm text-white focus:outline-none focus:ring-[var(--accent-cyan)] focus:border-[var(--accent-cyan)]"
                required
              />
            </div>
          </div>
          <div>
            <label htmlFor="description" className="block text-sm font-medium text-gray-300">Mô tả</label>
            <textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="mt-1 block w-full px-3 py-2 bg-gray-900/50 border border-gray-600 rounded-md shadow-sm text-white focus:outline-none focus:ring-[var(--accent-cyan)] focus:border-[var(--accent-cyan)]"
            ></textarea>
          </div>
          <div className="flex justify-end gap-4 pt-4">
            <button type="button" onClick={onCancel} className="bg-gray-600 text-gray-200 font-bold py-2 px-5 rounded-lg hover:bg-gray-500 transition">Hủy</button>
            <button type="submit" className="bg-gradient-to-r from-[var(--accent-cyan)] to-[var(--accent-indigo)] text-white font-bold py-2 px-5 rounded-lg hover:opacity-90 transition transform hover:scale-105">
                {isEditMode ? 'Lưu Thay Đổi' : 'Thêm'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TaskForm;