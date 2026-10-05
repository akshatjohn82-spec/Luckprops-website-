import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { UserRole } from '../types';
import { LuckpropsLogo } from './LuckpropsLogo';
import { X, ShieldCheck, User, Building2, KeyRound } from 'lucide-react';

export const AuthModal: React.FC = () => {
  const { isAuthModalOpen, closeAuthModal, login, register, switchRole } = useAuth();
  const { showToast } = useToast();

  const [mode, setMode] = useState<'signin' | 'register'>('signin');
  const [role, setRole] = useState<UserRole>('renter');
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');

  if (!isAuthModalOpen) return null;

  const handleSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      showToast('Please enter an email address', '', 'warning');
      return;
    }
    login(email, role);
    showToast('Signed in successfully', `Logged in as ${email}`, 'success');
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email) {
      showToast('Please fill all required fields', '', 'warning');
      return;
    }
    register(name, email, phone || '+91 98765 00000', role);
    showToast('Account created', `Welcome to Luckprops, ${name}!`, 'success');
  };

  const selectDemoAccount = (targetRole: UserRole) => {
    switchRole(targetRole);
    closeAuthModal();
    showToast('Switched Account', `Now operating as Demo ${targetRole.toUpperCase()}`, 'info');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl border border-zinc-200 overflow-hidden">
        
        {/* Header */}
        <div className="p-5 bg-[#FAF9F6] border-b border-zinc-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <LuckpropsLogo size="sm" showTagline={true} />
          </div>
          <button
            onClick={closeAuthModal}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 hover:bg-zinc-200/50"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          {/* Quick Demo Switcher Strip - Tenant & Owner only */}
          <div className="mb-5 p-3 bg-zinc-50 rounded-xl border border-zinc-200/80">
            <p className="text-[11px] font-bold text-zinc-600 uppercase tracking-wider mb-2 flex items-center gap-1">
              <KeyRound className="w-3 h-3 text-[#0F3D2E]" />
              <span>Instant 1-Click Demo Login</span>
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => selectDemoAccount('renter')}
                className="py-1.5 px-3 bg-white hover:bg-emerald-50 text-zinc-800 hover:text-[#0F3D2E] text-xs font-semibold rounded-lg border border-zinc-200 transition-colors text-center cursor-pointer flex items-center justify-center gap-1.5"
              >
                <User className="w-3.5 h-3.5 text-[#0F3D2E]" />
                <span>Tenant (Renter)</span>
              </button>
              <button
                type="button"
                onClick={() => selectDemoAccount('owner')}
                className="py-1.5 px-3 bg-white hover:bg-emerald-50 text-zinc-800 hover:text-[#0F3D2E] text-xs font-semibold rounded-lg border border-zinc-200 transition-colors text-center cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Building2 className="w-3.5 h-3.5 text-[#0F3D2E]" />
                <span>Property Owner</span>
              </button>
            </div>
          </div>

          {/* Tab Selector */}
          <div className="flex border-b border-zinc-200 mb-5">
            <button
              onClick={() => setMode('signin')}
              className={`flex-1 pb-2.5 text-xs font-bold transition-colors cursor-pointer border-b-2 ${
                mode === 'signin'
                  ? 'border-[#0F3D2E] text-[#0F3D2E]'
                  : 'border-transparent text-zinc-500 hover:text-zinc-800'
              }`}
            >
              Sign In
            </button>
            <button
              onClick={() => setMode('register')}
              className={`flex-1 pb-2.5 text-xs font-bold transition-colors cursor-pointer border-b-2 ${
                mode === 'register'
                  ? 'border-[#0F3D2E] text-[#0F3D2E]'
                  : 'border-transparent text-zinc-500 hover:text-zinc-800'
              }`}
            >
              Create Account
            </button>
          </div>

          {mode === 'signin' ? (
            <form onSubmit={handleSignIn} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1">Email Address</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-zinc-300 rounded-lg text-xs font-medium text-zinc-900 focus:outline-hidden focus:border-[#0F3D2E]"
                  placeholder="e.g. yourname@example.com"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1">Select Account Type</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setRole('renter')}
                    className={`py-2 px-3 text-xs font-semibold rounded-lg border transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                      role === 'renter'
                        ? 'border-[#0F3D2E] bg-emerald-50 text-[#0F3D2E]'
                        : 'border-zinc-200 text-zinc-600 hover:border-zinc-300'
                    }`}
                  >
                    <User className="w-3.5 h-3.5" />
                    <span>Tenant / Renter</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole('owner')}
                    className={`py-2 px-3 text-xs font-semibold rounded-lg border transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                      role === 'owner'
                        ? 'border-[#0F3D2E] bg-emerald-50 text-[#0F3D2E]'
                        : 'border-zinc-200 text-zinc-600 hover:border-zinc-300'
                    }`}
                  >
                    <Building2 className="w-3.5 h-3.5" />
                    <span>Property Owner</span>
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#0F3D2E] hover:bg-[#164E3B] text-white text-xs font-semibold shadow-sm transition-all cursor-pointer"
              >
                Sign In to LuckProp
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegister} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-zinc-300 rounded-lg text-xs font-medium text-zinc-900 focus:outline-hidden focus:border-[#0F3D2E]"
                  placeholder="e.g. Priya Nair"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1">Email Address *</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-zinc-300 rounded-lg text-xs font-medium text-zinc-900 focus:outline-hidden focus:border-[#0F3D2E]"
                  placeholder="priya@example.com"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1">Mobile Number</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-zinc-300 rounded-lg text-xs font-medium text-zinc-900 focus:outline-hidden focus:border-[#0F3D2E]"
                  placeholder="+91 98765 43210"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1">Registering As</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setRole('renter')}
                    className={`py-2 px-3 text-xs font-semibold rounded-lg border transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                      role === 'renter'
                        ? 'border-[#0F3D2E] bg-emerald-50 text-[#0F3D2E]'
                        : 'border-zinc-200 text-zinc-600 hover:border-zinc-300'
                    }`}
                  >
                    <User className="w-3.5 h-3.5" />
                    <span>Tenant (Looking for PG/Flat)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole('owner')}
                    className={`py-2 px-3 text-xs font-semibold rounded-lg border transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                      role === 'owner'
                        ? 'border-[#0F3D2E] bg-emerald-50 text-[#0F3D2E]'
                        : 'border-zinc-200 text-zinc-600 hover:border-zinc-300'
                    }`}
                  >
                    <Building2 className="w-3.5 h-3.5" />
                    <span>Property Owner (To List)</span>
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#0F3D2E] hover:bg-[#164E3B] text-white text-xs font-semibold shadow-sm transition-all cursor-pointer"
              >
                Create Free Account
              </button>
            </form>
          )}

          <div className="mt-4 text-center">
            <span className="text-[11px] text-zinc-400 flex items-center justify-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              Verified Indian Identity & RERA compliant
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
