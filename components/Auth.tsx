import React, { useState } from 'react';
import { signIn } from '../services/authService';
import type { User } from '../types';

interface AuthProps {
  onLoginSuccess: (user: User) => void;
}

const Icon: React.FC<{ name: string; className?: string }> = ({ name, className = "h-5 w-5" }) => {
    const icons: Record<string, JSX.Element> = {
        user: <><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></>,
        lock: <><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></>,
    };
    return (
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
            {icons[name]}
        </svg>
    );
};

const initialCardPositions = [
    { x: -480, y: 120, z: -120, rotateY: -25, rotateX: 10 },
    { x: 450, y: -150, z: -100, rotateY: 20, rotateX: -8 },
    { x: 50, y: 250, z: -50, rotateY: 5, rotateX: 15 },
];

const Auth: React.FC<AuthProps> = ({ onLoginSuccess }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const user = await signIn(username, password);
      if (user) {
        onLoginSuccess(user);
      } else {
        setError('Tên đăng nhập hoặc mật khẩu không chính xác.');
      }
    } catch (err) {
      setError('Đã xảy ra lỗi. Vui lòng thử lại.');
    } finally {
      setIsLoading(false);
    }
  };

  const quotes = [
      { text: "Research is formalized curiosity. It is poking and prying with a purpose.", author: "Zora Neale Hurston" },
      { text: "The important thing is not to stop questioning. Curiosity has its own reason for existing.", author: "Albert Einstein" },
      { text: "Somewhere, something incredible is waiting to be known.", author: "Carl Sagan" },
  ];

  return (
    <div className="perspective-container">
      {/* 3D Quote Cards */}
      {quotes.map((quote, index) => {
        const pos = initialCardPositions[index];
        return (
            <div 
              key={index}
              className="quote-card glass-pane"
              style={{
                  '--tx': `${pos.x}px`,
                  '--ty': `${pos.y}px`,
                  '--tz': `${pos.z}px`,
                  '--ry': `${pos.rotateY}deg`,
                  '--rx': `${pos.rotateX}deg`,
                  animationDelay: `${index * 2}s`
              } as any}
            >
              <p className="text-lg font-semibold text-gray-300">"{quote.text}"</p>
              <p className="mt-2 text-right text-sm text-gray-400">- {quote.author}</p>
            </div>
        );
      })}
      
      {/* Main Login Form */}
      <div className="w-full max-w-sm p-8 space-y-8 glass-pane rounded-lg shadow-2xl z-10" style={{ transform: 'translateZ(30px)'}}>
        <div className="text-center">
            <div className="flex items-center justify-center mb-6">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-9 w-9 text-[var(--accent-cyan)] pulsating-logo">
                    <circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                </svg>
                <h1 className="text-3xl font-bold text-white ml-3 tracking-wider">Research</h1>
            </div>
        </div>
        <form className="mt-8 space-y-6" onSubmit={handleLogin}>
          <div className="rounded-md shadow-sm space-y-4">
            <div className="relative">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                  <Icon name="user" className="h-5 w-5 text-gray-500" />
              </div>
              <input
                id="username"
                name="username"
                type="text"
                autoComplete="username"
                required
                className="appearance-none block w-full px-3 py-3 pl-10 border border-gray-600 bg-gray-900/50 text-white placeholder-gray-400 rounded-md focus:outline-none focus:ring-[var(--accent-cyan)] focus:border-[var(--accent-cyan)] focus:z-10 sm:text-sm"
                placeholder="Tên đăng nhập (ví dụ: trongduc)"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
            </div>
            <div className="relative">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                  <Icon name="lock" className="h-5 w-5 text-gray-500" />
              </div>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                className="appearance-none block w-full px-3 py-3 pl-10 border border-gray-600 bg-gray-900/50 text-white placeholder-gray-400 rounded-md focus:outline-none focus:ring-[var(--accent-cyan)] focus:border-[var(--accent-cyan)] focus:z-10 sm:text-sm"
                placeholder="Mật khẩu (ID của bạn)"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>

          {error && <p className="text-red-500 text-sm text-center">{error}</p>}

          <div>
            <button
              type="submit"
              disabled={isLoading}
              className="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-bold rounded-md text-white bg-gradient-to-r from-[var(--accent-cyan)] to-[var(--accent-indigo)] hover:shadow-lg hover:shadow-cyan-500/50 hover:scale-105 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-indigo-500 disabled:opacity-50 disabled:scale-100 disabled:shadow-none transition-all duration-300"
            >
              {isLoading ? 'Đang đăng nhập...' : 'Đăng Nhập'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Auth;