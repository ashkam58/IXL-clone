import { User } from '../types';

const TOKEN_KEY = 'ais_token';
const USER_KEY = 'ais_user';

export const AuthService = {
  login: async (email: string): Promise<User> => {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500));
    
    const mockUser: User = {
      id: 'user-' + Math.random().toString(36).substr(2, 9),
      email,
      name: email.split('@')[0],
      subscriptionActive: false, // Default to false for demo to show banner
      role: email.includes('admin') ? 'admin' : 'user'
    };

    localStorage.setItem(TOKEN_KEY, 'mock-jwt-token');
    localStorage.setItem(USER_KEY, JSON.stringify(mockUser));
    return mockUser;
  },

  loginWithGoogle: async (): Promise<User> => {
    // Simulate network request/OAuth popup delay
    await new Promise(resolve => setTimeout(resolve, 1500));

    const mockUser: User = {
      id: 'google-' + Math.random().toString(36).substr(2, 9),
      email: 'alex.doe@gmail.com', 
      name: 'Alex Doe',
      subscriptionActive: false,
      role: 'user'
    };

    localStorage.setItem(TOKEN_KEY, 'mock-google-token');
    localStorage.setItem(USER_KEY, JSON.stringify(mockUser));
    return mockUser;
  },

  logout: () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    window.location.hash = '#/';
  },

  getCurrentUser: (): User | null => {
    const u = localStorage.getItem(USER_KEY);
    return u ? JSON.parse(u) : null;
  },

  isAuthenticated: (): boolean => {
    return !!localStorage.getItem(TOKEN_KEY);
  },
  
  activateSubscription: () => {
    const u = AuthService.getCurrentUser();
    if (u) {
      u.subscriptionActive = true;
      localStorage.setItem(USER_KEY, JSON.stringify(u));
    }
  }
};