
import React, { useState, useEffect } from 'react';
import { AuthService } from '../services/authService';
import { Button } from './Button';
import { User } from '../types';

export const SubscriptionBanner: React.FC = () => {
  const [isVisible, setIsVisible] = useState(true);
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    // Initial check
    setUser(AuthService.getCurrentUser());

    // Simple polling to react to login/logout changes if they happen without full reload
    const interval = setInterval(() => {
      setUser(AuthService.getCurrentUser());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleActivate = () => {
    AuthService.activateSubscription();
    setUser(AuthService.getCurrentUser());
    // Force reload to ensure other components reflect the subscription change immediately
    window.location.reload(); 
  };

  if (!isVisible || !user || user.subscriptionActive) return null;

  return (
    <div className="bg-amber-50 border-b border-amber-200 px-4 py-3 relative transition-all duration-300 ease-in-out">
      <div className="w-full px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3 text-amber-900">
          <div className="bg-amber-100 p-2 rounded-full shrink-0">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-amber-600" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
            </svg>
          </div>
          <div className="text-sm">
            <span className="font-bold">Subscription inactive.</span>
            <span className="ml-1 hidden md:inline">Activate your membership to unlock unlimited AI practice labs and progress tracking.</span>
            <span className="ml-1 md:hidden">Unlock unlimited practice.</span>
          </div>
        </div>
        
        <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-end">
          <Button 
            onClick={handleActivate}
            size="sm"
            className="bg-amber-600 hover:bg-amber-700 text-white border-transparent shadow-sm whitespace-nowrap"
          >
            Activate Now
          </Button>
          <button 
            onClick={() => setIsVisible(false)}
            className="text-amber-400 hover:text-amber-600 p-1 rounded hover:bg-amber-100 transition-colors"
            aria-label="Dismiss banner"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
};
