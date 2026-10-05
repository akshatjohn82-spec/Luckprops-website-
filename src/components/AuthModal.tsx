import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { UserRole } from '../types';
import { LuckpropsLogo } from './LuckpropsLogo';
import { X, ShieldCheck, User, Building2, Lock, ArrowRight } from 'lucide-react';

export const AuthModal: React.FC = () => {
  const { isAuthModalOpen, closeAuthModal, login, register } = useAuth();
  const { showToast } = useToast();

  const [mode, setMode] = useState<'signin' | 'register'>('signin');
  const [role, setRole] = useState<UserRole>('renter');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');

  if (!isAuthModalOpen) return null;

  const handleSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      showToast('Please enter your email address', '', 'warning');
      return;
    }
    login(email, role);
    showToast('Signed in successfully', `Welcome back to Luckprops!`, 'success');
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email) {
      showToast('Please fill all required fields', '', 'warning');
      return;
    }
    register(name, email, phone || '+91 98765 00000', role);
    showToast('Account created successfully', `Welcome to Luckprops, ${name}!`, 'success');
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
            className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 hover:bg-zinc-200/50 cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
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
                <label className="block text-xs font-semibold text-zinc-700 mb-1">Email Address *</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-white border border-zinc-300 rounded-xl text-xs font-medium text-zinc-900 focus:outline-hidden focus:border-[#0F3D2E] focus:ring-1 focus:ring-[#0F3D2E]"
                  placeholder="e.g. yourname@gmail.com"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1">Password</label>
                <div className="relative">
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-white border border-zinc-300 rounded-xl text-xs font-medium text-zinc-900 focus:outline-hidden focus:border-[#0F3D2E] focus:ring-1 focus:ring-[#0F3D2E]"
                    placeholder="Enter password (optional)"
                  />
                  <Lock className="w-3.5 h-3.5 text-zinc-400 absolute right-3 top-3" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1.5">Sign In As</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setRole('renter')}
                    className={`py-2.5 px-3 text-xs font-semibold rounded-xl border transition-all cursor-pointer flex items-center justify-center gap-2 ${
                      role === 'renter'
                        ? 'border-[#0F3D2E] bg-emerald-50/70 text-[#0F3D2E] ring-1 ring-[#0F3D2E]'
                        : 'border-zinc-200 text-zinc-600 hover:border-zinc-300 bg-white'
                    }`}
                  >
                    <User className="w-3.5 h-3.5 text-[#0F3D2E]" />
                    <span>Tenant / Renter</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole('owner')}
                    className={`py-2.5 px-3 text-xs font-semibold rounded-xl border transition-all cursor-pointer flex items-center justify-center gap-2 ${
                      role === 'owner'
                        ? 'border-[#0F3D2E] bg-emerald-50/70 text-[#0F3D2E] ring-1 ring-[#0F3D2E]'
                        : 'border-zinc-200 text-zinc-600 hover:border-zinc-300 bg-white'
                    }`}
                  >
                    <Building2 className="w-3.5 h-3.5 text-[#0F3D2E]" />
                    <span>Property Owner</span>
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-[#0F3D2E] hover:bg-[#164E3B] text-white text-xs font-bold shadow-sm transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                <span>Sign In to Luckprops</span>
                <ArrowRight className="w-3.5 h-3.5" />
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
                  className="w-full px-3.5 py-2.5 bg-white border border-zinc-300 rounded-xl text-xs font-medium text-zinc-900 focus:outline-hidden focus:border-[#0F3D2E] focus:ring-1 focus:ring-[#0F3D2E]"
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
                  className="w-full px-3.5 py-2.5 bg-white border border-zinc-300 rounded-xl text-xs font-medium text-zinc-900 focus:outline-hidden focus:border-[#0F3D2E] focus:ring-1 focus:ring-[#0F3D2E]"
                  placeholder="priya@example.com"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1">Mobile Number *</label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-white border border-zinc-300 rounded-xl text-xs font-medium text-zinc-900 focus:outline-hidden focus:border-[#0F3D2E] focus:ring-1 focus:ring-[#0F3D2E]"
                  placeholder="+91 98765 43210"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1.5">I am registering as</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setRole('renter')}
                    className={`py-2.5 px-3 text-xs font-semibold rounded-xl border transition-all cursor-pointer flex items-center justify-center gap-2 ${
                      role === 'renter'
                        ? 'border-[#0F3D2E] bg-emerald-50/70 text-[#0F3D2E] ring-1 ring-[#0F3D2E]'
                        : 'border-zinc-200 text-zinc-600 hover:border-zinc-300 bg-white'
                    }`}
                  >
                    <User className="w-3.5 h-3.5 text-[#0F3D2E]" />
                    <span>Tenant (To Rent)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole('owner')}
                    className={`py-2.5 px-3 text-xs font-semibold rounded-xl border transition-all cursor-pointer flex items-center justify-center gap-2 ${
                      role === 'owner'
                        ? 'border-[#0F3D2E] bg-emerald-50/70 text-[#0F3D2E] ring-1 ring-[#0F3D2E]'
                        : 'border-zinc-200 text-zinc-600 hover:border-zinc-300 bg-white'
                    }`}
                  >
                    <Building2 className="w-3.5 h-3.5 text-[#0F3D2E]" />
                    <span>Owner (To List)</span>
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-[#0F3D2E] hover:bg-[#164E3B] text-white text-xs font-bold shadow-sm transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                <span>Create Free Account</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </form>
          )}

          <div className="mt-4 pt-3 border-t border-zinc-100 text-center">
            <span className="text-[11px] text-zinc-500 flex items-center justify-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span>100% Verified Indian Identity & Privacy Protected</span>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
