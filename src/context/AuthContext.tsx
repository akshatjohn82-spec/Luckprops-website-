import React, { createContext, useContext, useState, useEffect } from 'react';
import { UserProfile, UserRole } from '../types';

interface AuthContextType {
  user: UserProfile | null;
  isAuthenticated: boolean;
  isStaff: boolean;
  login: (email: string, role?: UserRole) => void;
  register: (name: string, email: string, phone: string, role: UserRole) => void;
  logout: () => void;
  switchRole: (role: UserRole) => void;
  isAuthModalOpen: boolean;
  openAuthModal: (initialRole?: UserRole) => void;
  closeAuthModal: () => void;
}

const USER_STORAGE_KEY = 'luckprop_current_user_v1';

const DEFAULT_DEMO_USERS: Record<UserRole, UserProfile> = {
  admin: {
    id: 'usr-admin-1',
    name: 'Kabir Varma (Admin)',
    email: 'admin@luckprop.in',
    phone: '+91 99101 3875',
    role: 'admin',
    city: 'New Delhi',
    savedPropertyIds: ['prop-1', 'prop-3'],
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=150&q=80'
  },
  dev: {
    id: 'usr-dev-1',
    name: 'Akshat Dev Engineer',
    email: 'akshatjohn82@gmail.com',
    phone: '+91 99101 3875',
    role: 'dev',
    city: 'Bengaluru',
    savedPropertyIds: ['prop-1', 'prop-2'],
    avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80'
  },
  owner: {
    id: 'usr-owner-1',
    name: 'Vikramaditya Sharma',
    email: 'owner@luckprop.in',
    phone: '+91 98101 44521',
    role: 'owner',
    city: 'Noida',
    savedPropertyIds: ['prop-4'],
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80'
  },
  renter: {
    id: 'usr-renter-1',
    name: 'Ananya Deshmukh',
    email: 'ananya.d@gmail.com',
    phone: '+91 98200 44219',
    role: 'renter',
    city: 'Bangalore',
    savedPropertyIds: ['prop-1', 'prop-2'],
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=150&q=80'
  }
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(() => {
    try {
      const stored = localStorage.getItem(USER_STORAGE_KEY);
      if (stored) return JSON.parse(stored);
      // Real authentication: new visitors start logged out
      return null;
    } catch {
      return null;
    }
  });

  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  useEffect(() => {
    if (user) {
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(USER_STORAGE_KEY);
    }
  }, [user]);

  const login = (email: string, role: UserRole = 'renter') => {
    const cleanEmail = email.trim().toLowerCase();
    const isStaffEmail = cleanEmail === 'admin@luckprop.in' || cleanEmail === 'akshatjohn82@gmail.com';
    
    if (isStaffEmail) {
      setUser({
        id: `usr-admin-${Date.now()}`,
        name: cleanEmail.startsWith('akshat') ? 'Akshat (Admin)' : 'Admin Operations',
        email: cleanEmail,
        phone: '+91 99101 3875',
        role: 'admin',
        city: 'Delhi NCR',
        savedPropertyIds: ['prop-1', 'prop-2']
      });
    } else {
      setUser({
        id: `usr-${Date.now()}`,
        name: email.split('@')[0],
        email: cleanEmail,
        phone: '+91 98765 43210',
        role: role === 'owner' ? 'owner' : 'renter',
        savedPropertyIds: []
      });
    }
    setIsAuthModalOpen(false);
  };

  const register = (name: string, email: string, phone: string, role: UserRole) => {
    const cleanEmail = email.trim().toLowerCase();
    const newUser: UserProfile = {
      id: `usr-${Date.now()}`,
      name: name.trim(),
      email: cleanEmail,
      phone: phone.trim(),
      role: role === 'owner' ? 'owner' : 'renter',
      savedPropertyIds: []
    };
    setUser(newUser);
    setIsAuthModalOpen(false);
  };

  const logout = () => {
    setUser(null);
  };

  const switchRole = (newRole: UserRole) => {
    if (!user) return;
    setUser({
      ...user,
      role: newRole
    });
  };

  const openAuthModal = (_initialRole?: UserRole) => {
    setIsAuthModalOpen(true);
  };

  const closeAuthModal = () => {
    setIsAuthModalOpen(false);
  };

  const isStaff = user?.role === 'admin' || user?.role === 'dev' || user?.email === 'akshatjohn82@gmail.com';

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isStaff: !!isStaff,
        login,
        register,
        logout,
        switchRole,
        isAuthModalOpen,
        openAuthModal,
        closeAuthModal
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
