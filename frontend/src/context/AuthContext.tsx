import React, { createContext, useContext, useState, useEffect } from 'react';
import { UserProfile, UserRole } from '../types';
import { sealCredentialsForTransport } from '../utils/credentialCipher';

interface AuthResult {
  success: boolean;
  error?: string;
  blocked?: boolean;
}

interface AccessBlockInfo {
  error: string;
  retryAfterSeconds?: number;
  blockedUntil?: string;
}

interface AuthContextType {
  user: UserProfile | null;
  isAuthenticated: boolean;
  isStaff: boolean;
  accessBlocked: AccessBlockInfo | null;
  login: (email: string, password: string, role?: UserRole) => Promise<AuthResult>;
  register: (name: string, email: string, phone: string, password: string, role: UserRole) => Promise<AuthResult>;
  logout: () => Promise<void>;
  switchRole: (role: UserRole) => void;
  isAuthModalOpen: boolean;
  openAuthModal: (initialRole?: UserRole) => void;
  closeAuthModal: () => void;
}

const USER_STORAGE_KEY = 'luckprop_auth_user_v2';
const LEGACY_STORAGE_KEY = 'luckprop_current_user_v1';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(() => {
    try {
      localStorage.removeItem(LEGACY_STORAGE_KEY);
      const stored = localStorage.getItem(USER_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed?.id && parsed.role !== 'admin' && parsed.role !== 'dev') {
          return parsed;
        }
      }
      return null;
    } catch {
      return null;
    }
  });

  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [accessBlocked, setAccessBlocked] = useState<AccessBlockInfo | null>(null);

  // Sync active server session on mount
  useEffect(() => {
    let mounted = true;
    fetch('/api/auth/session', { credentials: 'include' })
      .then(async (res) => {
        const data = await res.json().catch(() => null);
        return { ok: res.ok, status: res.status, data };
      })
      .then((result) => {
        if (!mounted || !result.data) return;
        if (result.status === 403 && result.data.blocked) {
          localStorage.removeItem(USER_STORAGE_KEY);
          setUser(null);
          setIsAuthModalOpen(false);
          setAccessBlocked({
            error: result.data.error || 'Too many repeated login attempts. Your access to this website is blocked for 30 minutes.',
            retryAfterSeconds: result.data.retryAfterSeconds,
            blockedUntil: result.data.blockedUntil
          });
          return;
        }
        if (result.ok && result.data.authenticated && result.data.user) {
          setUser(result.data.user);
        }
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (user && user.role !== 'admin' && user.role !== 'dev') {
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(USER_STORAGE_KEY);
    }
  }, [user]);

  const login = async (email: string, password: string, role: UserRole = 'renter'): Promise<AuthResult> => {
    try {
      const sealed = await sealCredentialsForTransport(email.trim(), password);
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...sealed, role })
      });
      const data = await res.json();
      if (res.status === 403 && data?.blocked) {
        localStorage.removeItem(USER_STORAGE_KEY);
        setUser(null);
        setIsAuthModalOpen(false);
        setAccessBlocked({
          error: data.error || 'Too many repeated login attempts. Your access to this website is blocked for 30 minutes.',
          retryAfterSeconds: data.retryAfterSeconds,
          blockedUntil: data.blockedUntil
        });
        return { success: false, error: data.error, blocked: true };
      }
      if (!res.ok || !data.authenticated || !data.user) {
        return { success: false, error: data.error || 'Invalid email or password.' };
      }
      setUser(data.user);
      setIsAuthModalOpen(false);
      return { success: true };
    } catch {
      return { success: false, error: 'Unable to reach authentication service.' };
    }
  };

  const register = async (
    name: string,
    email: string,
    phone: string,
    password: string,
    role: UserRole
  ): Promise<AuthResult> => {
    try {
      const sealed = await sealCredentialsForTransport(email.trim(), password);
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          phone: phone.trim(),
          role: role === 'owner' ? 'owner' : 'renter',
          ...sealed
        })
      });
      const data = await res.json();
      if (res.status === 403 && data?.blocked) {
        localStorage.removeItem(USER_STORAGE_KEY);
        setUser(null);
        setIsAuthModalOpen(false);
        setAccessBlocked({
          error: data.error || 'Too many repeated login attempts. Your access to this website is blocked for 30 minutes.',
          retryAfterSeconds: data.retryAfterSeconds,
          blockedUntil: data.blockedUntil
        });
        return { success: false, error: data.error, blocked: true };
      }
      if (!res.ok || !data.authenticated || !data.user) {
        return { success: false, error: data.error || 'Unable to create account.' };
      }
      setUser(data.user);
      setIsAuthModalOpen(false);
      return { success: true };
    } catch {
      return { success: false, error: 'Unable to reach authentication service.' };
    }
  };

  const logout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' });
    } catch {
      // Ignore network error during sign-out cleanup
    }
    localStorage.removeItem(USER_STORAGE_KEY);
    setUser(null);
  };

  const switchRole = (newRole: UserRole) => {
    if (!user) return;
    if (newRole === 'admin' || newRole === 'dev') return;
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

  const isStaff = user?.role === 'admin' || user?.role === 'dev';

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isStaff: !!isStaff,
        accessBlocked,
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
