import React from 'react';
import { TabOption } from '../types';

interface HeaderProps {
    activeTab: TabOption;
}

const Header: React.FC<HeaderProps> = ({ activeTab }) => {
  return (
    <header className="bg-gray-900/50 backdrop-blur-sm sticky top-0 z-20">
      <div className="mx-auto px-6 py-4">
        <h1 className="text-2xl font-bold text-white">{activeTab}</h1>
      </div>
    </header>
  );
};

export default Header;
