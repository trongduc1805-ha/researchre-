import React, { useState } from 'react';
import Sidebar from './components/Sidebar';
import ProjectDashboard from './components/ProjectDashboard';
import DocumentManager from './components/DocumentManager';
import DataManager from './components/DataManager';
import AnalysisResults from './components/AnalysisResults';
import DocumentViewer from './components/DocumentViewer';
import MyTasks from './components/MyTasks';
import Auth from './components/Auth';
import Roadmap from './components/Roadmap';
import { TabOption, DocumentGroup } from './types';
import type { ProjectPlan, ProjectTask, ProjectDocument, ProjectDataSet, User } from './types';
import { usePersistentState } from './hooks/usePersistentState';
import { signOut, allowedUsers } from './services/authService';
import { parseDateString } from './utils';

// --- Helper to generate next reference ID ---
const generateNextRefId = (
    prefix: 'DOC' | 'DATA' | 'ANL',
    items: Array<{ refId?: string }>
): string => {
    const relevantIds = items
        .map(item => item.refId)
        .filter((id): id is string => id?.startsWith(prefix + '-') ?? false)
        .map(id => parseInt(id.split('-')[1], 10))
        .filter(num => !isNaN(num));

    const maxId = relevantIds.length > 0 ? Math.max(...relevantIds) : 0;
    const nextId = maxId + 1;
    return `${prefix}-${String(nextId).padStart(3, '0')}`;
};

// --- Confirmation Modal Component ---
interface ConfirmationModalProps {
  isOpen: boolean;
  title: string;
  message: string;
  onConfirm: () => void;
  onClose: () => void;
}

const ConfirmationModal: React.FC<ConfirmationModalProps> = ({ isOpen, title, message, onConfirm, onClose }) => {
  if (!isOpen) {
    return null;
  }

  return (
    <div 
      className="fixed inset-0 bg-black/60 z-[60] flex justify-center items-center p-4" 
      aria-modal="true"
      role="dialog"
      onClick={onClose}
    >
      <div 
        className="glass-pane p-6 rounded-lg shadow-xl w-full max-w-md mx-auto"
        role="document"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-xl font-bold text-white mb-3">{title}</h2>
        <p className="text-gray-300 mb-6">{message}</p>
        <div className="flex justify-end gap-3">
          <button 
            type="button" 
            onClick={onClose} 
            className="bg-gray-600 text-white font-bold py-2 px-4 rounded-md hover:bg-gray-500 transition"
          >
            Hủy
          </button>
          <button 
            type="button" 
            onClick={onConfirm} 
            className="bg-red-600 text-white font-bold py-2 px-4 rounded-md hover:bg-red-700 transition"
          >
            Xác nhận Xóa
          </button>
        </div>
      </div>
    </div>
  );
};
// --- End of Component ---

const App: React.FC = () => {
  const [user, setUser] = usePersistentState<User | null>('currentUser', null);
  const [projectPlan, setProjectPlan] = usePersistentState<ProjectPlan>('projectPlan', { tasks: [] });
  const [documents, setDocuments] = usePersistentState<ProjectDocument[]>('documents', []);
  const [dataSets, setDataSets] = usePersistentState<ProjectDataSet[]>('dataSets', []);
  const [analysisDocs, setAnalysisDocs] = usePersistentState<ProjectDocument[]>('analysisDocs', []);
  const [activeTab, setActiveTab] = useState<TabOption>(TabOption.DASHBOARD);
  const [viewingDocument, setViewingDocument] = useState<ProjectDocument | null>(null);

  interface ConfirmationState {
    isOpen: boolean;
    title: string;
    message: string;
    onConfirm: (() => void) | null;
  }
  const [confirmation, setConfirmation] = useState<ConfirmationState>({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: null,
  });

  const handleRequestConfirmation = (title: string, message: string, onConfirm: () => void) => {
    setConfirmation({ isOpen: true, title, message, onConfirm });
  };

  const handleCloseConfirmation = () => {
    setConfirmation({ isOpen: false, title: '', message: '', onConfirm: null });
  };
  
  const handleConfirm = () => {
    if (confirmation.onConfirm) {
      confirmation.onConfirm();
    }
    handleCloseConfirmation();
  };
  
  const handleLoginSuccess = (loggedInUser: User) => {
    setUser(loggedInUser);
  };

  const handleLogout = async () => {
    await signOut();
    setUser(null);
  };

  if (!user) {
    return <Auth onLoginSuccess={handleLoginSuccess} />;
  }

  // Task Handlers
  const handleAddTask = (newTaskData: Partial<Omit<ProjectTask, 'id' | 'dependencies' | 'userId' | 'status'>>) => {
     if (!newTaskData.name || !newTaskData.owner || newTaskData.owner.length === 0 || !newTaskData.startDate || !newTaskData.endDate) {
        alert("Không thể tạo công việc do thiếu thông tin. Vui lòng thử lại.");
        console.error("Incomplete task data received", newTaskData);
        return;
    }
    
    const createdTask: ProjectTask = {
        name: newTaskData.name,
        owner: newTaskData.owner,
        startDate: newTaskData.startDate,
        endDate: newTaskData.endDate,
        description: newTaskData.description || '',
        documentGroup: newTaskData.documentGroup,
        id: Date.now(),
        dependencies: [], 
        userId: user.id,
        status: 'Chưa bắt đầu',
        completedBy: [],
        submissions: [],
      };

    setProjectPlan(prevPlan => {
      const updatedTasks = [...prevPlan.tasks, createdTask].sort((a, b) => (parseDateString(a.startDate)?.getTime() || 0) - (parseDateString(b.startDate)?.getTime() || 0));
      return { tasks: updatedTasks };
    });
  };

  const handleUpdateTask = (updatedTask: ProjectTask) => {
    setProjectPlan(prevPlan => {
      const updatedTasks = prevPlan.tasks.map(task => 
        task.id === updatedTask.id ? updatedTask : task
      ).sort((a, b) => (parseDateString(a.startDate)?.getTime() || 0) - (parseDateString(b.startDate)?.getTime() || 0));
      return { tasks: updatedTasks };
    });
  };

  const handleUpdateTaskStatus = (taskId: number, newStatus: ProjectTask['status'], userFullName: string) => {
    setProjectPlan(prevPlan => {
      const updatedTasks = prevPlan.tasks.map(task => {
        if (task.id === taskId) {
          const isMultiOwner = Array.isArray(task.owner) && task.owner.length > 1;
          
          if (!isMultiOwner) {
            return { ...task, status: newStatus };
          }
  
          // For multi-owner tasks, status change reflects individual progress
          let completedBy = [...(task.completedBy || [])];
          const userHasCompleted = completedBy.includes(userFullName);
  
          if (newStatus === 'Hoàn thành' && !userHasCompleted) {
            completedBy.push(userFullName);
          } else if (newStatus !== 'Hoàn thành' && userHasCompleted) {
            completedBy = completedBy.filter(name => name !== userFullName);
          }
  
          // Recalculate the overall task status
          const isFullyComplete = completedBy.length >= task.owner.length;
          let overallStatus: ProjectTask['status'];
          if (isFullyComplete) {
            overallStatus = 'Hoàn thành';
          } else if (completedBy.length > 0) {
            overallStatus = 'Đang thực hiện';
          } else {
            overallStatus = 'Chưa bắt đầu';
          }
  
          return {
            ...task,
            completedBy,
            status: overallStatus,
          };
        }
        return task;
      });
      return { ...prevPlan, tasks: updatedTasks };
    });
  };

  const handleTaskSubmission = (
    taskId: number,
    user: User,
    documentObject: ProjectDocument | ProjectDataSet,
    documentGroup: DocumentGroup
  ) => {
      // 1. Generate refId and add the document/dataset to the correct state list
      switch (documentGroup) {
          case DocumentGroup.DOCUMENTS:
              const docWithRefId = { ...documentObject as ProjectDocument, refId: generateNextRefId('DOC', documents) };
              setDocuments(prev => [...prev, docWithRefId].sort((a, b) => b.id - a.id));
              break;
          case DocumentGroup.DATA:
              const dataWithRefId = { ...documentObject as ProjectDataSet, refId: generateNextRefId('DATA', dataSets) };
              setDataSets(prev => [...prev, dataWithRefId].sort((a, b) => b.id - a.id));
              break;
          case DocumentGroup.ANALYSIS_RESULTS:
              const anlWithRefId = { ...documentObject as ProjectDocument, refId: generateNextRefId('ANL', analysisDocs) };
              setAnalysisDocs(prev => [...prev, anlWithRefId].sort((a, b) => b.id - a.id));
              break;
      }

      // 2. Update the task with submission info and status
      setProjectPlan(prevPlan => {
          const updatedTasks = prevPlan.tasks.map(task => {
              if (task.id === taskId) {
                  // Find and remove old submission from this user, if any
                  const newSubmissions = (task.submissions || []).filter(sub => sub.userFullName !== user.fullName);
                  newSubmissions.push({
                      userFullName: user.fullName,
                      documentId: documentObject.id,
                      documentGroup: documentGroup,
                  });

                  // Update completion status
                  const completedBy = [...(task.completedBy || [])];
                  if (!completedBy.includes(user.fullName)) {
                      completedBy.push(user.fullName);
                  }
                  
                  const isFullyComplete = Array.isArray(task.owner) && completedBy.length >= task.owner.length;
                  const newStatus: ProjectTask['status'] = isFullyComplete ? 'Hoàn thành' : 'Đang thực hiện';

                  return {
                      ...task,
                      submissions: newSubmissions,
                      completedBy,
                      status: newStatus,
                  };
              }
              return task;
          });
          return { ...prevPlan, tasks: updatedTasks };
      });
  };

  const handleDeleteTask = (id: number) => {
      handleRequestConfirmation(
        "Xác nhận Xóa Công Việc",
        "Bạn có chắc chắn muốn xóa công việc này? Hành động này không thể hoàn tác.",
        () => {
            setProjectPlan(prev => ({
                ...prev,
                tasks: prev.tasks.filter(task => task.id !== id)
            }));
        }
      );
  };

  // Document Handlers
  const handleDocumentAdded = (newDoc: Omit<ProjectDocument, 'id' | 'userId'>) => {
     const refId = generateNextRefId('DOC', documents);
     setDocuments(prev => [...prev, { ...newDoc, id: Date.now(), userId: user.id, refId }].sort((a,b) => b.id - a.id));
  };
  
  const handleDeleteDocument = (id: number) => {
      handleRequestConfirmation(
        "Xác nhận Xóa Tài Liệu",
        "Bạn có chắc chắn muốn xóa tài liệu này? Hành động này không thể hoàn tác.",
        () => {
            setDocuments(prev => prev.filter(doc => doc.id !== id));
        }
      );
  };
  
  // Analysis Document Handlers
  const handleAnalysisDocumentAdded = (newDoc: Omit<ProjectDocument, 'id' | 'userId'>) => {
    const refId = generateNextRefId('ANL', analysisDocs);
    setAnalysisDocs(prev => [...prev, { ...newDoc, id: Date.now(), userId: user.id, refId }].sort((a,b) => b.id - a.id));
  };
  
  const handleDeleteAnalysisDocument = (id: number) => {
      handleRequestConfirmation(
        "Xác nhận Xóa Kết Quả",
        "Bạn có chắc chắn muốn xóa tài liệu kết quả này? Hành động này không thể hoàn tác.",
        () => {
            setAnalysisDocs(prev => prev.filter(doc => doc.id !== id));
        }
      );
  };

  // Data Set Handlers
  const handleDataSetAdded = (newDataSet: Omit<ProjectDataSet, 'id' | 'userId'>) => {
    const refId = generateNextRefId('DATA', dataSets);
    setDataSets(prev => [...prev, { ...newDataSet, id: Date.now(), userId: user.id, refId }].sort((a,b) => b.id - a.id));
  };

  const handleDeleteDataSet = (id: number) => {
      handleRequestConfirmation(
        "Xác nhận Xóa Bộ Dữ Liệu",
        "Bạn có chắc chắn muốn xóa bộ dữ liệu này? Hành động này không thể hoàn tác.",
        () => {
            setDataSets(prev => prev.filter(ds => ds.id !== id));
        }
      );
  };

  const renderContent = () => {
    switch (activeTab) {
      case TabOption.DASHBOARD:
        return <ProjectDashboard user={user} allUsers={allowedUsers} tasks={projectPlan.tasks} onAddTask={handleAddTask} onUpdateTask={handleUpdateTask} onDeleteTask={handleDeleteTask} />;
      case TabOption.MY_TASKS:
        return <MyTasks 
                    user={user} 
                    tasks={projectPlan.tasks} 
                    onUpdateTaskStatus={handleUpdateTaskStatus}
                    onTaskSubmit={handleTaskSubmission}
                    allDataSets={dataSets}
                    allDocuments={documents}
                />;
      case TabOption.DOCUMENTS:
        return <DocumentManager user={user} documents={documents} onDocumentAdded={handleDocumentAdded} onDeleteDocument={handleDeleteDocument} onViewDocument={setViewingDocument} />;
      case TabOption.DATA:
        return <DataManager user={user} dataSets={dataSets} onDataSetAdded={handleDataSetAdded} onDeleteDataSet={handleDeleteDataSet} />;
      case TabOption.ANALYSIS_RESULTS:
        return <AnalysisResults 
                    user={user} 
                    analysisDocs={analysisDocs} 
                    allDataSets={dataSets}
                    allDocuments={documents}
                    onDocumentAdded={handleAnalysisDocumentAdded} 
                    onDeleteDocument={handleDeleteAnalysisDocument} 
                    onViewDocument={setViewingDocument} 
                />;
      case TabOption.ROADMAP:
          return <Roadmap documents={documents} dataSets={dataSets} analysisResults={analysisDocs} onViewDocument={setViewingDocument} />;
      default:
        return null;
    }
  };

  return (
    <div className="flex h-screen font-sans">
      <ConfirmationModal
        isOpen={confirmation.isOpen}
        title={confirmation.title}
        message={confirmation.message}
        onConfirm={handleConfirm}
        onClose={handleCloseConfirmation}
      />
      {viewingDocument && (
        <DocumentViewer 
          document={viewingDocument} 
          onClose={() => setViewingDocument(null)} 
        />
      )}
      <Sidebar user={user} activeTab={activeTab} setActiveTab={setActiveTab} onLogout={handleLogout} />
      <main className="flex-1 flex flex-col overflow-hidden">
        <div className="flex-1 overflow-y-auto custom-scrollbar">
          <div className="container mx-auto px-6 py-8">
            <h1 className="text-3xl font-bold text-white mb-6 tracking-tight">{activeTab}</h1>
            {renderContent()}
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;