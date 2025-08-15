import React, { useState } from 'react';
import type { ProjectTask, User } from '../types';
import { DocumentGroup } from '../types';
import GanttChart from './GanttChart';
import TaskForm from './TaskForm';
import Chatbot from './Chatbot';

const Icon: React.FC<{ name: string; className?: string }> = ({ name, className = "h-5 w-5" }) => {
    const iconPaths: Record<string, JSX.Element> = {
        'calendar': <><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></>,
        'edit': <><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></>,
        'trash-2': <><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></>,
        'zap': <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>,
        'file-text': <><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></>,
        'database': <><ellipse cx="12" cy="5" rx="9" ry="3"></ellipse><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"></path><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"></path></>,
        'bar-chart-2': <><line x1="18" y1="20" x2="18" y2="10"></line><line x1="12" y1="20" x2="12" y2="4"></line><line x1="6" y1="20" x2="6" y2="14"></line></>,
    };
    return (
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
            {iconPaths[name]}
        </svg>
    );
};


const EmptyStateIcon = () => (
    <svg className="mx-auto h-12 w-12 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
        <path vectorEffect="non-scaling-stroke" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 13h6m-3-3v6m-9 1V7a2 2 0 012-2h6l2 2h6a2 2 0 012 2v8a2 2 0 01-2-2H5a2 2 0 01-2-2z" />
    </svg>
);


const getStatusBadge = (status: ProjectTask['status']) => {
  switch (status) {
    case 'Hoàn thành':
      return <span className="px-2 py-1 text-xs font-medium text-emerald-300 bg-emerald-900/50 rounded-full border border-emerald-500/30">{status}</span>;
    case 'Đang thực hiện':
      return <span className="px-2 py-1 text-xs font-medium text-amber-300 bg-amber-900/50 rounded-full border border-amber-500/30">{status}</span>;
    case 'Chưa bắt đầu':
    default:
      return <span className="px-2 py-1 text-xs font-medium text-gray-300 bg-gray-700/50 rounded-full border border-gray-500/30">{status}</span>;
  }
};

const getDocumentGroupIcon = (group: DocumentGroup) => {
    const iconClass = "h-4 w-4 text-gray-400";
    switch (group) {
        case DocumentGroup.DOCUMENTS: 
            return <span title="Nhóm: Tài Liệu"><Icon name="file-text" className={iconClass} /></span>;
        case DocumentGroup.DATA: 
            return <span title="Nhóm: Dữ Liệu"><Icon name="database" className={iconClass} /></span>;
        case DocumentGroup.ANALYSIS_RESULTS: 
            return <span title="Nhóm: Kết Quả Phân Tích"><Icon name="bar-chart-2" className={iconClass} /></span>;
        default: 
            return null;
    }
};


const TaskList: React.FC<{ tasks: ProjectTask[], onDeleteTask: (id: number) => void, onEditTask: (task: ProjectTask) => void }> = ({ tasks, onDeleteTask, onEditTask }) => (
  <div className="glass-pane p-4 rounded-lg mt-8">
    <h3 className="text-xl font-semibold text-white mb-4 px-2">Chi Tiết Công Việc</h3>
    {tasks.length > 0 ? (
        <ul className="divide-y divide-[var(--glass-border)]">
        {tasks.map(task => {
            const owners = Array.isArray(task.owner) ? task.owner.join(', ') : task.owner;
            const isMultiOwner = Array.isArray(task.owner) && task.owner.length > 1;
            const progress = isMultiOwner ? ((task.completedBy?.length || 0) / task.owner.length) * 100 : 0;
            const isCompleted = task.status === 'Hoàn thành';

            return (
                <li key={task.id} className={`py-4 px-2 group transition-opacity ${isCompleted ? 'opacity-50' : ''}`}>
                    <div className="flex items-center justify-between">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-3">
                            {task.documentGroup && getDocumentGroupIcon(task.documentGroup)}
                            <p className="text-md font-medium text-[var(--accent-cyan)] truncate" title={task.name}>{task.name}</p>
                            {getStatusBadge(task.status)}
                          </div>
                          <p className="text-sm text-gray-400 mt-1 truncate">{task.description}</p>
                        </div>
                        <div className="text-right ml-4 flex-shrink-0 flex items-center gap-2">
                            <div>
                                <p className="text-sm font-medium text-gray-200 truncate" title={owners}>{owners}</p>
                                <div className="flex items-center justify-end text-sm text-gray-400 mt-1">
                                    <Icon name="calendar" className="h-4 w-4 text-gray-500" />
                                    <span className="ml-1.5">{task.startDate} &rarr; {task.endDate}</span>
                                </div>
                            </div>
                            <div className="flex opacity-0 group-hover:opacity-100 transition-opacity">
                                 <button 
                                    onClick={() => onEditTask(task)}
                                    className="text-gray-400 hover:text-sky-400 p-2 rounded-full hover:bg-white/10"
                                    title="Chỉnh sửa công việc"
                                >
                                    <Icon name="edit" />
                                </button>
                                <button 
                                    onClick={() => onDeleteTask(task.id)}
                                    className="text-gray-400 hover:text-red-500 p-2 rounded-full hover:bg-white/10"
                                    title="Xóa công việc"
                                >
                                    <Icon name="trash-2" />
                                </button>
                            </div>
                        </div>
                    </div>
                    {isMultiOwner && (
                        <div className="mt-3">
                            <div className="flex justify-between text-xs text-gray-400 mb-1">
                                <span>Tiến độ</span>
                                <span>{task.completedBy?.length || 0}/{task.owner.length} hoàn thành</span>
                            </div>
                            <div className="w-full bg-gray-700/50 rounded-full h-1.5">
                                <div className="bg-gradient-to-r from-[var(--accent-cyan)] to-[var(--accent-indigo)] h-1.5 rounded-full transition-all duration-500" style={{ width: `${progress}%` }}></div>
                            </div>
                        </div>
                    )}
                </li>
            );
        })}
        </ul>
    ) : (
        <div className="text-center py-8 text-gray-500">
            <EmptyStateIcon />
            <p className="mt-4 font-semibold">Chưa có công việc nào</p>
            <p className="text-sm mt-1">Bắt đầu bằng cách nhấn "Thêm Công Việc Mới" hoặc dùng AI.</p>
        </div>
    )}
  </div>
);

interface ProjectDashboardProps {
  user: User;
  allUsers: User[];
  tasks: ProjectTask[];
  onAddTask: (task: Partial<Omit<ProjectTask, 'id' | 'dependencies' | 'userId' | 'status'>>) => void;
  onUpdateTask: (task: ProjectTask) => void;
  onDeleteTask: (id: number) => void;
}

const ProjectDashboard: React.FC<ProjectDashboardProps> = ({ user, allUsers, tasks, onAddTask, onUpdateTask, onDeleteTask }) => {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<ProjectTask | null>(null);
  const [isChatOpen, setIsChatOpen] = useState(false);

  const handleOpenAddTaskForm = () => {
    setEditingTask(null);
    setIsFormOpen(true);
  };
  
  const handleOpenEditTaskForm = (task: ProjectTask) => {
    setEditingTask(task);
    setIsFormOpen(true);
  };
  
  const handleCloseForm = () => {
    setIsFormOpen(false);
    setEditingTask(null);
  };

  const handleFormSubmit = (taskData: Omit<ProjectTask, 'dependencies' | 'status'>) => {
    if ('id' in taskData && taskData.id) {
        const existingTask = tasks.find(t => t.id === taskData.id);
        if (!existingTask) return;

        const newOwners = taskData.owner || [];
        const existingCompletedBy = existingTask.completedBy || [];
        const updatedCompletedBy = existingCompletedBy.filter(name => newOwners.includes(name));
        
        let newStatus: ProjectTask['status'] = 'Chưa bắt đầu';
        if (newOwners.length > 0) {
            if (updatedCompletedBy.length === newOwners.length) {
                newStatus = 'Hoàn thành';
            } else if (updatedCompletedBy.length > 0) {
                newStatus = 'Đang thực hiện';
            }
        }
        
        const updatedTask: ProjectTask = {
            ...existingTask,
            ...taskData,
            completedBy: updatedCompletedBy,
            status: newStatus,
        };
        onUpdateTask(updatedTask);
    } else {
        onAddTask(taskData);
    }
    handleCloseForm();
  }

  return (
    <div className="relative min-h-[calc(100vh-12rem)]">
        {isFormOpen && <TaskForm user={user} allUsers={allUsers} taskToEdit={editingTask} onSubmit={handleFormSubmit} onCancel={handleCloseForm} />}
        {isChatOpen && <Chatbot user={user} allUsers={allUsers} onAddTask={onAddTask} onClose={() => setIsChatOpen(false)} />}

        <div className="flex justify-end items-center mb-6 gap-3">
            <button 
                onClick={handleOpenAddTaskForm}
                className="bg-gradient-to-r from-[var(--accent-cyan)] to-[var(--accent-indigo)] text-white font-bold py-2 px-5 rounded-lg shadow-lg hover:opacity-90 transition-all transform hover:scale-105"
            >
                Thêm Công Việc Mới
            </button>
        </div>
        <GanttChart tasks={tasks} />
        <TaskList tasks={tasks} onDeleteTask={onDeleteTask} onEditTask={handleOpenEditTaskForm} />

        <div className="fixed bottom-8 right-8 z-40">
            <button
                onClick={() => setIsChatOpen(true)}
                className="bg-gradient-to-r from-[var(--accent-cyan)] to-[var(--accent-indigo)] text-white rounded-full p-4 shadow-lg hover:opacity-90 transition-all transform hover:scale-110"
                title="Tạo công việc với AI"
            >
                <Icon name="zap" className="h-6 w-6" />
            </button>
        </div>
    </div>
  );
};

export default ProjectDashboard;