import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { UserRole } from '../types';
import { LuckpropsLogo } from './LuckpropsLogo';
import { 
  X, 
  ShieldCheck, 
  User, 
  Building2, 
  Eye,
  EyeOff,
  ArrowRight, 
  ArrowLeft, 
  Mail, 
  KeyRound, 
  CheckCircle2,
  AlertCircle
} from 'lucide-react';

export const AuthModal: React.FC = () => {
  const { isAuthModalOpen, closeAuthModal, login, register } = useAuth();
  const { showToast } = useToast();

  const [mode, setMode] = useState<'signin' | 'register' | 'forgot'>('signin');
  const [role, setRole] = useState<UserRole>('renter');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [authError, setAuthError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [isForgotSubmitted, setIsForgotSubmitted] = useState(false);
  const [isForgotLoading, setIsForgotLoading] = useState(false);

  if (!isAuthModalOpen) return null;

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');

    if (!email.trim() || !password) {
      setAuthError('Please enter both your email address and password.');
      return;
    }

    setIsSubmitting(true);
    const result = await login(email, password, role);
    setIsSubmitting(false);

    if (result.success) {
      setPassword('');
      showToast('Signed in successfully', 'Welcome back to Luckprops!', 'success');
    } else {
      setAuthError(result.error || 'Invalid email or password.');
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');

    if (!name.trim() || !email.trim() || !phone.trim() || !password) {
      setAuthError('Please fill all required fields including password.');
      return;
    }

    if (password.length < 8) {
      setAuthError('Password must be at least 8 characters long.');
      return;
    }

    setIsSubmitting(true);
    const result = await register(name, email, phone, password, role);
    setIsSubmitting(false);

    if (result.success) {
      setPassword('');
      showToast('Account created successfully', `Welcome to Luckprops, ${name}!`, 'success');
    } else {
      setAuthError(result.error || 'Unable to create account.');
    }
  };

  const handleForgotPassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!forgotEmail) {
      showToast('Please enter your email address', '', 'warning');
      return;
    }
    setIsForgotLoading(true);
    setTimeout(() => {
      setIsForgotLoading(false);
      setIsForgotSubmitted(true);
      showToast(
        'Recovery Link Sent!',
        'If an account exists for that email, reset instructions have been sent.',
        'success'
      );
    }, 600);
  };

  const resetModalState = () => {
    setMode('signin');
    setAuthError('');
    setPassword('');
    setShowPassword(false);
    setIsForgotSubmitted(false);
    setIsForgotLoading(false);
    closeAuthModal();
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
            onClick={resetModalState}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 hover:bg-zinc-200/50 cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          {/* Tab Selector - Only shown during Sign In & Create Account */}
          {mode !== 'forgot' ? (
            <div className="flex border-b border-zinc-200 mb-5">
              <button
                onClick={() => {
                  setMode('signin');
                  setAuthError('');
                }}
                className={`flex-1 pb-2.5 text-xs font-bold transition-colors cursor-pointer border-b-2 ${
                  mode === 'signin'
                    ? 'border-[#0F3D2E] text-[#0F3D2E]'
                    : 'border-transparent text-zinc-500 hover:text-zinc-800'
                }`}
              >
                Sign In
              </button>
              <button
                onClick={() => {
                  setMode('register');
                  setAuthError('');
                }}
                className={`flex-1 pb-2.5 text-xs font-bold transition-colors cursor-pointer border-b-2 ${
                  mode === 'register'
                    ? 'border-[#0F3D2E] text-[#0F3D2E]'
                    : 'border-transparent text-zinc-500 hover:text-zinc-800'
                }`}
              >
                Create Account
              </button>
            </div>
          ) : (
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-zinc-100">
              <button
                type="button"
                onClick={() => {
                  setMode('signin');
                  setIsForgotSubmitted(false);
                }}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-600 hover:text-[#0F3D2E] transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Sign In</span>
              </button>
              <span className="text-[11px] font-bold text-emerald-800 uppercase tracking-wider bg-emerald-50 px-2 py-0.5 rounded-md">
                Password Recovery
              </span>
            </div>
          )}

          {authError && mode !== 'forgot' && (
            <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <span>{authError}</span>
            </div>
          )}

          {mode === 'forgot' ? (
            <div className="space-y-4">
              <div className="text-center pt-1">
                <div className="w-12 h-12 rounded-full bg-emerald-100/80 text-[#0F3D2E] flex items-center justify-center mx-auto mb-2.5 shadow-2xs">
                  <KeyRound className="w-6 h-6" />
                </div>
                <h3 className="text-base font-bold text-zinc-900 font-serif">Forgot Your Password?</h3>
                <p className="text-xs text-zinc-600 mt-1 max-w-xs mx-auto leading-relaxed">
                  Enter the email associated with your Luckprops account and we'll dispatch a secure recovery link.
                </p>
              </div>

              {!isForgotSubmitted ? (
                <form onSubmit={handleForgotPassword} className="space-y-4 pt-1">
                  <div>
                    <label className="block text-xs font-semibold text-zinc-700 mb-1">Account Email Address *</label>
                    <div className="relative">
                      <input
                        type="email"
                        required
                        value={forgotEmail}
                        onChange={(e) => setForgotEmail(e.target.value)}
                        className="w-full pl-9 pr-3.5 py-2.5 bg-white border border-zinc-300 rounded-xl text-xs font-medium text-zinc-900 focus:outline-hidden focus:border-[#0F3D2E] focus:ring-1 focus:ring-[#0F3D2E]"
                        placeholder="e.g. name@example.com"
                      />
                      <Mail className="w-4 h-4 text-zinc-400 absolute left-3 top-3" />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isForgotLoading}
                    className="w-full py-3 rounded-xl bg-[#0F3D2E] hover:bg-[#164E3B] disabled:opacity-70 text-white text-xs font-bold shadow-sm transition-all cursor-pointer flex items-center justify-center gap-2"
                  >
                    {isForgotLoading ? (
                      <span>Sending Recovery Link...</span>
                    ) : (
                      <>
                        <span>Send Password Reset Link</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </>
                    )}
                  </button>
                </form>
              ) : (
                <div className="p-4 bg-emerald-50/70 border border-emerald-200/90 rounded-xl space-y-3 text-center animate-in fade-in">
                  <div className="w-10 h-10 rounded-full bg-emerald-200/80 text-emerald-800 flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-5 h-5 text-emerald-700" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-zinc-900">Recovery Link Dispatched!</p>
                    <p className="text-[11px] text-zinc-600 mt-1 leading-relaxed">
                      If an account matches your email address, password reset instructions have been sent. Please check your inbox and spam folder.
                    </p>
                  </div>
                  <div className="pt-2 flex flex-col gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setMode('signin');
                        setIsForgotSubmitted(false);
                      }}
                      className="w-full py-2.5 rounded-xl bg-[#0F3D2E] text-white text-xs font-semibold hover:bg-[#164E3B] transition-colors cursor-pointer shadow-xs"
                    >
                      Return to Sign In
                    </button>
                    <button
                      type="button"
                      onClick={handleForgotPassword}
                      className="text-[11px] text-zinc-500 hover:text-zinc-800 underline cursor-pointer"
                    >
                      Didn't receive email? Resend link
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : mode === 'signin' ? (
            <form onSubmit={handleSignIn} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1">Email Address *</label>
                <input
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-white border border-zinc-300 rounded-xl text-xs font-medium text-zinc-900 focus:outline-hidden focus:border-[#0F3D2E] focus:ring-1 focus:ring-[#0F3D2E]"
                  placeholder="e.g. name@example.com"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-semibold text-zinc-700">Password *</label>
                  <button
                    type="button"
                    onClick={() => {
                      setForgotEmail(email || '');
                      setIsForgotSubmitted(false);
                      setMode('forgot');
                    }}
                    className="text-[11px] font-semibold text-[#0F3D2E] hover:underline cursor-pointer"
                  >
                    Forgot Password?
                  </button>
                </div>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-3.5 pr-10 py-2.5 bg-white border border-zinc-300 rounded-xl text-xs font-medium text-zinc-900 focus:outline-hidden focus:border-[#0F3D2E] focus:ring-1 focus:ring-[#0F3D2E]"
                    placeholder="Enter your password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-2.5 text-zinc-400 hover:text-zinc-700 p-0.5 cursor-pointer"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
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
                disabled={isSubmitting}
                className="w-full py-3 rounded-xl bg-[#0F3D2E] hover:bg-[#164E3B] disabled:opacity-70 text-white text-xs font-bold shadow-sm transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                <span>{isSubmitting ? 'Signing In...' : 'Sign In to Luckprops'}</span>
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
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-white border border-zinc-300 rounded-xl text-xs font-medium text-zinc-900 focus:outline-hidden focus:border-[#0F3D2E] focus:ring-1 focus:ring-[#0F3D2E]"
                  placeholder="priya@example.com"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1">Password *</label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={8}
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-3.5 pr-10 py-2.5 bg-white border border-zinc-300 rounded-xl text-xs font-medium text-zinc-900 focus:outline-hidden focus:border-[#0F3D2E] focus:ring-1 focus:ring-[#0F3D2E]"
                    placeholder="Minimum 8 characters"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-2.5 text-zinc-400 hover:text-zinc-700 p-0.5 cursor-pointer"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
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
                disabled={isSubmitting}
                className="w-full py-3 rounded-xl bg-[#0F3D2E] hover:bg-[#164E3B] disabled:opacity-70 text-white text-xs font-bold shadow-sm transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                <span>{isSubmitting ? 'Creating Account...' : 'Create Free Account'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </form>
          )}

          <div className="mt-4 pt-3 border-t border-zinc-100 text-center">
            <span className="text-[11px] text-zinc-500 flex items-center justify-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span>100% Verified Indian Identity &amp; Privacy Protected</span>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
