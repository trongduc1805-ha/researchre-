import React from 'react';
import { TabOption, User } from '../types';

const Icon: React.FC<{ name: string; className?: string }> = ({ name, className = "h-5 w-5 mr-3" }) => {
  const icons: Record<string, JSX.Element> = {
    home: <><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline></>,
    user: <><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></>,
    'file-text': <><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></>,
    database: <><ellipse cx="12" cy="5" rx="9" ry="3"></ellipse><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"></path><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"></path></>,
    'bar-chart-2': <><line x1="18" y1="20" x2="18" y2="10"></line><line x1="12" y1="20" x2="12" y2="4"></line><line x1="6" y1="20" x2="6" y2="14"></line></>,
    'log-out': <><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></>,
    'search': <><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></>,
    'git-merge': <><circle cx="18" cy="18" r="3"></circle><circle cx="6" cy="6" r="3"></circle><path d="M6 21V9a9 9 0 0 1 9 9"></path></>,
  };

  return (
    <svg 
      xmlns="http://www.w3.org/2000/svg" 
      width="24" 
      height="24" 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      className={className}
    >
      {icons[name]}
    </svg>
  );
};


const getIconName = (tab: TabOption): string => {
  switch (tab) {
    case TabOption.DASHBOARD: return 'home';
    case TabOption.MY_TASKS: return 'user';
    case TabOption.DOCUMENTS: return 'file-text';
    case TabOption.DATA: return 'database';
    case TabOption.ANALYSIS_RESULTS: return 'bar-chart-2';
    case TabOption.ROADMAP: return 'git-merge';
    default: return 'home';
  }
};


interface SidebarProps {
  user: User;
  activeTab: TabOption;
  setActiveTab: (tab: TabOption) => void;
  onLogout: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ user, activeTab, setActiveTab, onLogout }) => {
  const tabOptions = Object.values(TabOption);

  return (
    <div className="w-64 bg-black/30 backdrop-blur-lg text-gray-200 flex-shrink-0 flex flex-col border-r border-white/10">
      <div className="flex items-center h-20 px-6 border-b border-white/10">
         <Icon name="search" className="h-7 w-7 text-[var(--accent-cyan)]" />
        <h1 className="text-xl font-bold text-white ml-2 tracking-wider">Research</h1>
      </div>
      <nav className="flex-1 px-4 py-4 space-y-1">
          {tabOptions.map((tab) => (
            <a
                key={tab}
                href="#"
                onClick={(e) => { e.preventDefault(); setActiveTab(tab); }}
                className={`relative flex items-center px-4 py-2.5 text-sm rounded-lg transition-colors duration-200 ease-in-out group
                  ${activeTab === tab 
                    ? 'text-white font-semibold' 
                    : 'text-gray-400 hover:bg-white/5 hover:text-white'
                  } 
                `}
              >
                {activeTab === tab && (
                    <span className="absolute left-0 top-1/2 -translate-y-1/2 h-6 w-1 bg-gradient-to-b from-[var(--accent-cyan)] to-[var(--accent-indigo)] rounded-r-full"></span>
                )}
                <Icon name={getIconName(tab)} className={`h-5 w-5 mr-3 transition-colors ${activeTab === tab ? 'text-[var(--accent-cyan)]' : 'text-gray-500 group-hover:text-gray-300'}`} />
                {tab}
            </a>
          ))}
      </nav>
      <div className="p-4 border-t border-white/10">
          <div className="mb-4">
              <p className="text-sm font-semibold text-white truncate" title={user.fullName}>{user.fullName}</p>
              <p className="text-xs text-gray-400">@{user.username}</p>
          </div>
          <button
            onClick={onLogout}
            className="w-full flex items-center justify-start px-4 py-2 text-sm font-medium rounded-lg text-gray-400 hover:bg-white/5 hover:text-white"
          >
            <Icon name="log-out" />
            <span className="ml-3">Đăng xuất</span>
          </button>
      </div>
    </div>
  );
};

export default Sidebar;