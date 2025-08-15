import React, { useState } from 'react';
import type { ProjectTask, User, ProjectDocument, ProjectDataSet } from '../types';
import { DocumentGroup } from '../types';
import TaskSubmissionForm from './TaskSubmissionForm';
import { parseDateString } from '../utils';

const getDeadlineStyling = (endDate: string, status: ProjectTask['status']) => {
    if (status === 'Hoàn thành') {
        return {
            containerClass: 'opacity-60 bg-gray-900/10',
            textClass: 'text-gray-400',
            label: 'Đã hoàn thành'
        };
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const deadline = parseDateString(endDate);
    if (!deadline) {
        return { containerClass: 'border-gray-500/30', textClass: 'text-gray-400', label: `Ngày không hợp lệ` };
    }

    const diffTime = deadline.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 0) {
        return { containerClass: 'bg-red-900/30 border-red-500/50', textClass: 'text-red-400', label: `Quá hạn ${-diffDays} ngày` };
    }
    if (diffDays === 0) {
        return { containerClass: 'bg-red-900/20 border-red-500/40', textClass: 'text-red-400 font-bold', label: 'Hạn hôm nay' };
    }
    if (diffDays <= 3) {
        return { containerClass: 'bg-amber-900/20 border-amber-500/40', textClass: 'text-amber-400', label: `Còn lại ${diffDays} ngày` };
    }
    return { containerClass: 'border-gray-500/30', textClass: 'text-gray-400', label: `Còn lại ${diffDays} ngày` };
};

interface MyTasksProps {
    user: User;
    tasks: ProjectTask[];
    allDataSets: ProjectDataSet[];
    allDocuments: ProjectDocument[];
    onUpdateTaskStatus: (taskId: number, status: ProjectTask['status'], userFullName: string) => void;
    onTaskSubmit: (
        taskId: number,
        user: User,
        documentObject: ProjectDocument | ProjectDataSet,
        documentGroup: DocumentGroup
    ) => void;
}

const MyTasks: React.FC<MyTasksProps> = ({ user, tasks, allDataSets, allDocuments, onUpdateTaskStatus, onTaskSubmit }) => {
    const myTasks = tasks.filter(task => 
        Array.isArray(task.owner) 
            ? task.owner.includes(user.fullName) 
            : task.owner === user.fullName
        )
        .sort((a, b) => (parseDateString(a.endDate)?.getTime() || 0) - (parseDateString(b.endDate)?.getTime() || 0));
    
    const [taskForSubmission, setTaskForSubmission] = useState<ProjectTask | null>(null);

    const handleOpenSubmissionForm = (task: ProjectTask) => {
        if (task.documentGroup) {
            setTaskForSubmission(task);
        } else {
            // For tasks without deliverables, handle completion directly via status dropdown
             alert("Công việc này không yêu cầu nộp sản phẩm. Vui lòng thay đổi trạng thái trong danh sách thả xuống.");
        }
    };

    if (myTasks.length === 0) {
        return (
            <div className="text-center p-12 text-gray-400 glass-pane rounded-lg border-2 border-dashed border-[var(--glass-border)]">
                <svg className="mx-auto h-12 w-12 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                </svg>
                <p className="mt-4 font-semibold">Tuyệt vời!</p>
                <p className="text-sm mt-1">Bạn không có công việc nào cần hoàn thành.</p>
            </div>
        );
    }

    return (
        <>
            {taskForSubmission && (
                <TaskSubmissionForm
                    user={user}
                    task={taskForSubmission}
                    allDataSets={allDataSets}
                    allDocuments={allDocuments}
                    onClose={() => setTaskForSubmission(null)}
                    onTaskSubmit={onTaskSubmit}
                />
            )}
            <div className="space-y-4">
                {myTasks.map(task => {
                    const { containerClass, textClass, label } = getDeadlineStyling(task.endDate, task.status);
                    const userSubmission = task.submissions?.find(sub => sub.userFullName === user.fullName);
                    const isSubmittedByUser = !!userSubmission;
                    const isTaskFullyCompleted = task.status === 'Hoàn thành';

                    return (
                        <div key={task.id} className={`glass-pane interactive-glass-pane p-5 rounded-lg border ${containerClass} group`}>
                            <div className="flex flex-col sm:flex-row justify-between sm:items-center">
                            <div className="flex-1 mb-4 sm:mb-0">
                                <div className="flex items-center gap-2">
                                     <h3 className="font-semibold text-lg text-gray-200 truncate" title={task.name}>{task.name}</h3>
                                     {task.documentGroup && <span className="text-xs text-indigo-300 bg-indigo-900/50 border border-indigo-500/30 px-2 py-0.5 rounded-full">{task.documentGroup}</span>}
                                </div>
                                <p className="text-sm text-gray-400 mt-1">{task.description || 'Không có mô tả'}</p>
                            </div>
                            <div className="flex-shrink-0 flex sm:flex-col sm:items-end sm:text-right gap-4 sm:gap-0">
                                    <p className={`text-sm ${textClass}`}>{label}</p>
                                    <p className="text-xs text-gray-500 mt-1">Deadline: {task.endDate}</p>
                            </div>
                            </div>
                            <div className="border-t border-[var(--glass-border)] mt-4 pt-4 flex justify-between items-center">
                                <div>
                                    <label htmlFor={`status-${task.id}`} className="sr-only">Trạng thái</label>
                                    <select 
                                        id={`status-${task.id}`}
                                        value={isSubmittedByUser ? 'Hoàn thành' : (task.completedBy?.includes(user.fullName) ? 'Hoàn thành' : 'Đang thực hiện')} 
                                        onChange={(e) => onUpdateTaskStatus(task.id, e.target.value as ProjectTask['status'], user.fullName)}
                                        className="bg-gray-900/70 text-gray-200 text-sm font-semibold rounded-md py-1.5 px-3 focus:ring-[var(--accent-cyan)] focus:border-[var(--accent-cyan)] border border-gray-600"
                                    >
                                        <option value="Chưa bắt đầu">Chưa bắt đầu</option>
                                        <option value="Đang thực hiện">Đang thực hiện</option>
                                        <option value="Hoàn thành">Hoàn thành</option>
                                    </select>
                                </div>
                                {task.documentGroup ? (
                                    isSubmittedByUser ? (
                                        <button 
                                            onClick={() => handleOpenSubmissionForm(task)}
                                            disabled={isTaskFullyCompleted}
                                            className="bg-gray-600 text-white font-bold py-1.5 px-4 rounded-lg text-sm hover:bg-gray-500 transition disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            Sửa File Đã Nộp
                                        </button>
                                    ) : (
                                        <button 
                                            onClick={() => handleOpenSubmissionForm(task)}
                                            disabled={isTaskFullyCompleted}
                                            className="bg-gradient-to-r from-[var(--accent-cyan)] to-[var(--accent-indigo)] text-white font-bold py-1.5 px-4 rounded-lg text-sm hover:opacity-90 transition disabled:opacity-50 disabled:cursor-not-allowed disabled:from-gray-600 disabled:to-gray-700"
                                        >
                                            Nộp Sản Phẩm
                                        </button>
                                    )
                                ) : (
                                     <span className="text-sm text-gray-500">Không cần nộp file</span>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
        </>
    );
};

export default MyTasks;