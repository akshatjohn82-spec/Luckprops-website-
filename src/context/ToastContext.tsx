import React, { createContext, useContext, useState, useCallback } from 'react';
import { ToastMessage } from '../types';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

interface ToastContextType {
  showToast: (
    titleOrObj: string | { title: string; description?: string; type?: 'success' | 'info' | 'warning' | 'error' },
    description?: string,
    type?: 'success' | 'info' | 'warning' | 'error'
  ) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const showToast = useCallback(
    (
      titleOrObj: string | { title: string; description?: string; type?: 'success' | 'info' | 'warning' | 'error' },
      description?: string,
      type: 'success' | 'info' | 'warning' | 'error' = 'success'
    ) => {
      let finalTitle = '';
      let finalDesc: string | undefined = description;
      let finalType: 'success' | 'info' | 'warning' | 'error' = type;

      if (typeof titleOrObj === 'object' && titleOrObj !== null) {
        finalTitle = titleOrObj.title;
        finalDesc = titleOrObj.description;
        finalType = titleOrObj.type || 'success';
      } else {
        finalTitle = String(titleOrObj);
      }

      const id = `toast-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
      const newToast: ToastMessage = { id, title: finalTitle, description: finalDesc, type: finalType };
      setToasts(prev => [...prev, newToast]);

      setTimeout(() => {
        setToasts(prev => prev.filter(t => t.id !== id));
      }, 4000);
    },
    []
  );

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      {/* Toast container */}
      <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-md w-full pointer-events-none px-4 sm:px-0">
        {toasts.map(toast => (
          <div
            key={toast.id}
            id={toast.id}
            className="pointer-events-auto flex items-start gap-3 p-4 bg-[#18181B] text-white rounded-xl shadow-xl border border-white/10 text-sm animate-in fade-in slide-in-from-bottom-3 duration-200"
          >
            {toast.type === 'success' && <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />}
            {toast.type === 'error' && <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />}
            {(toast.type === 'info' || toast.type === 'warning') && <Info className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />}
            <div className="flex-1">
              <p className="font-semibold text-white tracking-tight">{toast.title}</p>
              {toast.description && <p className="text-xs text-zinc-300 mt-0.5 leading-relaxed">{toast.description}</p>}
            </div>
            <button
              onClick={() => removeToast(toast.id)}
              className="text-zinc-400 hover:text-white p-1 rounded-md transition-colors"
              aria-label="Dismiss notification"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
};
