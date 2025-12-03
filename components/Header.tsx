
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthService } from '../services/authService';
import { Button } from './Button';

export const Header: React.FC = () => {
  const navigate = useNavigate();
  const user = AuthService.getCurrentUser();

  const handleLogout = () => {
    AuthService.logout();
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-green-800 bg-green-700 shadow-md">
      <div className="w-full px-6 h-16 flex items-center justify-between">
        <div 
          className="flex items-center gap-2 cursor-pointer" 
          onClick={() => navigate('/topics')}
        >
          <div className="w-8 h-8 bg-white rounded-md flex items-center justify-center">
            <span className="text-green-700 font-bold text-xl">IX</span>
          </div>
          <span className="text-white text-xl font-bold tracking-tight">Clone</span>
        </div>

        <nav className="hidden md:flex items-center gap-6">
          <button onClick={() => navigate('/topics')} className="text-green-50 hover:text-white font-medium">Learning</button>
          <button className="text-green-200 cursor-not-allowed">Analytics</button>
          {user?.role === 'admin' && (
            <button onClick={() => navigate('/admin')} className="text-green-50 hover:text-white font-medium">Admin</button>
          )}
        </nav>

        <div className="flex items-center gap-4">
          {user ? (
            <div className="flex items-center gap-4">
              <span className="text-white text-sm hidden sm:block">Welcome, {user.name}</span>
              <Button variant="outline" size="sm" onClick={handleLogout} className="border-green-600 text-green-800 hover:bg-green-50">
                Sign out
              </Button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm" onClick={() => navigate('/')} className="text-white hover:bg-green-600 hover:text-white">
                Log in
              </Button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
