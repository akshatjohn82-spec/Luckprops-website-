import React, { useState, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { UserRole } from '../../types';
import { LuckpropsLogo } from '../ui/LuckpropsLogo';
import { 
  X, 
  ShieldCheck, 
  User, 
  Building2, 
  Lock,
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
  const passwordInputRef = useRef<HTMLInputElement>(null);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [authError, setAuthError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [isForgotSubmitted, setIsForgotSubmitted] = useState(false);
  const [isForgotLoading, setIsForgotLoading] = useState(false);

  if (!isAuthModalOpen) return null;

  const clearPasswordField = () => {
    if (passwordInputRef.current) {
      passwordInputRef.current.value = '';
    }
  };

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');

    const rawPassword = passwordInputRef.current?.value || '';
    if (!email.trim() || !rawPassword) {
      setAuthError('Please enter both your email address and password.');
      return;
    }

    clearPasswordField();
    setIsSubmitting(true);
    const result = await login(email, rawPassword, role);
    setIsSubmitting(false);

    if (result.success) {
      showToast('Signed in successfully', 'Welcome back to Luckprops!', 'success');
    } else {
      setAuthError(result.error || 'Invalid email or password.');
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');

    const rawPassword = passwordInputRef.current?.value || '';
    if (!name.trim() || !email.trim() || !phone.trim() || !rawPassword) {
      setAuthError('Please fill all required fields including password.');
      return;
    }

    if (rawPassword.length < 8) {
      setAuthError('Password must be at least 8 characters long.');
      return;
    }

    clearPasswordField();
    setIsSubmitting(true);
    const result = await register(name, email, phone, rawPassword, role);
    setIsSubmitting(false);

    if (result.success) {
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
    clearPasswordField();
    setIsForgotSubmitted(false);
    setIsForgotLoading(false);
    closeAuthModal();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="relative w-full max-w-md bg-white dark:bg-[#111915] rounded-2xl shadow-2xl border border-zinc-200 dark:border-zinc-800 overflow-hidden">
        
        {/* Header */}
        <div className="p-5 bg-[#FAF9F6] dark:bg-[#15201B] border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <LuckpropsLogo size="sm" showTagline={true} />
          </div>
          <button
            onClick={resetModalState}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-200/50 dark:hover:bg-zinc-800 cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          {/* Tab Selector - Only shown during Sign In & Create Account */}
          {mode !== 'forgot' ? (
            <div className="flex border-b border-zinc-200 dark:border-zinc-800 mb-5">
              <button
                onClick={() => {
                  clearPasswordField();
                  setMode('signin');
                  setAuthError('');
                }}
                className={`flex-1 pb-2.5 text-xs font-bold transition-colors cursor-pointer border-b-2 ${
                  mode === 'signin'
                    ? 'border-[#0F3D2E] dark:border-emerald-400 text-[#0F3D2E] dark:text-emerald-300'
                    : 'border-transparent text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200'
                }`}
              >
                Sign In
              </button>
              <button
                onClick={() => {
                  clearPasswordField();
                  setMode('register');
                  setAuthError('');
                }}
                className={`flex-1 pb-2.5 text-xs font-bold transition-colors cursor-pointer border-b-2 ${
                  mode === 'register'
                    ? 'border-[#0F3D2E] dark:border-emerald-400 text-[#0F3D2E] dark:text-emerald-300'
                    : 'border-transparent text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200'
                }`}
              >
                Create Account
              </button>
            </div>
          ) : (
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-zinc-100 dark:border-zinc-800">
              <button
                type="button"
                onClick={() => {
                  setMode('signin');
                  setIsForgotSubmitted(false);
                }}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-600 dark:text-zinc-300 hover:text-[#0F3D2E] dark:hover:text-emerald-300 transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Sign In</span>
              </button>
              <span className="text-[11px] font-bold text-emerald-800 dark:text-emerald-300 uppercase tracking-wider bg-emerald-50 dark:bg-emerald-950/70 dark:border dark:border-emerald-700/40 px-2 py-0.5 rounded-md">
                Password Recovery
              </span>
            </div>
          )}

          {authError && mode !== 'forgot' && (
            <div className="mb-4 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800/70 text-rose-800 dark:text-rose-200 text-xs flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
              <span>{authError}</span>
            </div>
          )}

          {mode === 'forgot' ? (
            <div className="space-y-4">
              <div className="text-center pt-1">
                <div className="w-12 h-12 rounded-full bg-emerald-100/80 dark:bg-emerald-950/80 text-[#0F3D2E] dark:text-emerald-300 flex items-center justify-center mx-auto mb-2.5 shadow-2xs">
                  <KeyRound className="w-6 h-6" />
                </div>
                <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-50 font-serif">Forgot Your Password?</h3>
                <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1 max-w-xs mx-auto leading-relaxed">
                  Enter the email associated with your Luckprops account and we'll dispatch a secure recovery link.
                </p>
              </div>

              {!isForgotSubmitted ? (
                <form onSubmit={handleForgotPassword} className="space-y-4 pt-1">
                  <div>
                    <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">Account Email Address *</label>
                    <div className="relative">
                      <input
                        type="email"
                        required
                        value={forgotEmail}
                        onChange={(e) => setForgotEmail(e.target.value)}
                        className="w-full pl-9 pr-3.5 py-2.5 bg-white dark:bg-[#0B100E] border border-zinc-300 dark:border-zinc-700 rounded-xl text-xs font-medium text-zinc-900 dark:text-zinc-100 dark:placeholder-zinc-500 focus:outline-hidden focus:border-[#0F3D2E] dark:focus:border-emerald-500 focus:ring-1 focus:ring-[#0F3D2E] dark:focus:ring-emerald-500"
                        placeholder="e.g. name@example.com"
                      />
                      <Mail className="w-4 h-4 text-zinc-400 absolute left-3 top-3" />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isForgotLoading}
                    className="w-full py-3 rounded-xl bg-[#0F3D2E] hover:bg-[#164E3B] dark:bg-emerald-500 dark:hover:bg-emerald-400 dark:text-zinc-950 disabled:opacity-70 text-white text-xs font-bold shadow-sm transition-all cursor-pointer flex items-center justify-center gap-2"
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
                <div className="p-4 bg-emerald-50/70 dark:bg-emerald-950/40 border border-emerald-200/90 dark:border-emerald-800/70 rounded-xl space-y-3 text-center animate-in fade-in">
                  <div className="w-10 h-10 rounded-full bg-emerald-200/80 dark:bg-emerald-900/70 text-emerald-800 dark:text-emerald-300 flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-5 h-5 text-emerald-700 dark:text-emerald-300" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-zinc-900 dark:text-zinc-100">Recovery Link Dispatched!</p>
                    <p className="text-[11px] text-zinc-600 dark:text-zinc-300 mt-1 leading-relaxed">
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
                      className="w-full py-2.5 rounded-xl bg-[#0F3D2E] dark:bg-emerald-500 text-white dark:text-zinc-950 text-xs font-semibold hover:bg-[#164E3B] dark:hover:bg-emerald-400 transition-colors cursor-pointer shadow-xs"
                    >
                      Return to Sign In
                    </button>
                    <button
                      type="button"
                      onClick={handleForgotPassword}
                      className="text-[11px] text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200 underline cursor-pointer"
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
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">Email Address *</label>
                <input
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-white dark:bg-[#0B100E] border border-zinc-300 dark:border-zinc-700 rounded-xl text-xs font-medium text-zinc-900 dark:text-zinc-100 dark:placeholder-zinc-500 focus:outline-hidden focus:border-[#0F3D2E] dark:focus:border-emerald-500 focus:ring-1 focus:ring-[#0F3D2E] dark:focus:ring-emerald-500"
                  placeholder="e.g. name@example.com"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300">Password *</label>
                  <button
                    type="button"
                    onClick={() => {
                      setForgotEmail(email || '');
                      setIsForgotSubmitted(false);
                      setMode('forgot');
                    }}
                    className="text-[11px] font-semibold text-[#0F3D2E] dark:text-emerald-300 hover:underline cursor-pointer"
                  >
                    Forgot Password?
                  </button>
                </div>
                <div className="relative">
                  <input
                    ref={passwordInputRef}
                    type="password"
                    required
                    autoComplete="current-password"
                    className="w-full pl-3.5 pr-10 py-2.5 bg-white dark:bg-[#0B100E] border border-zinc-300 dark:border-zinc-700 rounded-xl text-xs font-medium text-zinc-900 dark:text-zinc-100 dark:placeholder-zinc-500 focus:outline-hidden focus:border-[#0F3D2E] dark:focus:border-emerald-500 focus:ring-1 focus:ring-[#0F3D2E] dark:focus:ring-emerald-500"
                    placeholder="Enter your password"
                  />
                  <span
                    className="absolute right-3 top-2.5 text-zinc-400 p-0.5 pointer-events-none"
                    title="Protected masked input"
                  >
                    <Lock className="w-4 h-4" />
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">Sign In As</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setRole('renter')}
                    className={`py-2.5 px-3 text-xs font-semibold rounded-xl border transition-all cursor-pointer flex items-center justify-center gap-2 ${
                      role === 'renter'
                        ? 'border-[#0F3D2E] dark:border-emerald-400 bg-emerald-50/70 dark:bg-emerald-950/70 text-[#0F3D2E] dark:text-emerald-300 ring-1 ring-[#0F3D2E] dark:ring-emerald-400'
                        : 'border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-300 hover:border-zinc-300 dark:hover:border-zinc-600 bg-white dark:bg-[#17211C]'
                    }`}
                  >
                    <User className="w-3.5 h-3.5 text-[#0F3D2E] dark:text-emerald-400" />
                    <span>Tenant / Renter</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole('owner')}
                    className={`py-2.5 px-3 text-xs font-semibold rounded-xl border transition-all cursor-pointer flex items-center justify-center gap-2 ${
                      role === 'owner'
                        ? 'border-[#0F3D2E] dark:border-emerald-400 bg-emerald-50/70 dark:bg-emerald-950/70 text-[#0F3D2E] dark:text-emerald-300 ring-1 ring-[#0F3D2E] dark:ring-emerald-400'
                        : 'border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-300 hover:border-zinc-300 dark:hover:border-zinc-600 bg-white dark:bg-[#17211C]'
                    }`}
                  >
                    <Building2 className="w-3.5 h-3.5 text-[#0F3D2E] dark:text-emerald-400" />
                    <span>Property Owner</span>
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3 rounded-xl bg-[#0F3D2E] hover:bg-[#164E3B] dark:bg-emerald-500 dark:hover:bg-emerald-400 dark:text-zinc-950 disabled:opacity-70 text-white text-xs font-bold shadow-sm transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                <span>{isSubmitting ? 'Signing In...' : 'Sign In to Luckprops'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegister} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-white dark:bg-[#0B100E] border border-zinc-300 dark:border-zinc-700 rounded-xl text-xs font-medium text-zinc-900 dark:text-zinc-100 dark:placeholder-zinc-500 focus:outline-hidden focus:border-[#0F3D2E] dark:focus:border-emerald-500 focus:ring-1 focus:ring-[#0F3D2E] dark:focus:ring-emerald-500"
                  placeholder="e.g. Priya Nair"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">Email Address *</label>
                <input
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-white dark:bg-[#0B100E] border border-zinc-300 dark:border-zinc-700 rounded-xl text-xs font-medium text-zinc-900 dark:text-zinc-100 dark:placeholder-zinc-500 focus:outline-hidden focus:border-[#0F3D2E] dark:focus:border-emerald-500 focus:ring-1 focus:ring-[#0F3D2E] dark:focus:ring-emerald-500"
                  placeholder="priya@example.com"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">Password *</label>
                <div className="relative">
                  <input
                    ref={passwordInputRef}
                    type="password"
                    required
                    minLength={8}
                    autoComplete="new-password"
                    className="w-full pl-3.5 pr-10 py-2.5 bg-white dark:bg-[#0B100E] border border-zinc-300 dark:border-zinc-700 rounded-xl text-xs font-medium text-zinc-900 dark:text-zinc-100 dark:placeholder-zinc-500 focus:outline-hidden focus:border-[#0F3D2E] dark:focus:border-emerald-500 focus:ring-1 focus:ring-[#0F3D2E] dark:focus:ring-emerald-500"
                    placeholder="Minimum 8 characters"
                  />
                  <span
                    className="absolute right-3 top-2.5 text-zinc-400 p-0.5 pointer-events-none"
                    title="Protected masked input"
                  >
                    <Lock className="w-4 h-4" />
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">Mobile Number *</label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-white dark:bg-[#0B100E] border border-zinc-300 dark:border-zinc-700 rounded-xl text-xs font-medium text-zinc-900 dark:text-zinc-100 dark:placeholder-zinc-500 focus:outline-hidden focus:border-[#0F3D2E] dark:focus:border-emerald-500 focus:ring-1 focus:ring-[#0F3D2E] dark:focus:ring-emerald-500"
                  placeholder="+91 98765 43210"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">I am registering as</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setRole('renter')}
                    className={`py-2.5 px-3 text-xs font-semibold rounded-xl border transition-all cursor-pointer flex items-center justify-center gap-2 ${
                      role === 'renter'
                        ? 'border-[#0F3D2E] dark:border-emerald-400 bg-emerald-50/70 dark:bg-emerald-950/70 text-[#0F3D2E] dark:text-emerald-300 ring-1 ring-[#0F3D2E] dark:ring-emerald-400'
                        : 'border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-300 hover:border-zinc-300 dark:hover:border-zinc-600 bg-white dark:bg-[#17211C]'
                    }`}
                  >
                    <User className="w-3.5 h-3.5 text-[#0F3D2E] dark:text-emerald-400" />
                    <span>Tenant (To Rent)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole('owner')}
                    className={`py-2.5 px-3 text-xs font-semibold rounded-xl border transition-all cursor-pointer flex items-center justify-center gap-2 ${
                      role === 'owner'
                        ? 'border-[#0F3D2E] dark:border-emerald-400 bg-emerald-50/70 dark:bg-emerald-950/70 text-[#0F3D2E] dark:text-emerald-300 ring-1 ring-[#0F3D2E] dark:ring-emerald-400'
                        : 'border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-300 hover:border-zinc-300 dark:hover:border-zinc-600 bg-white dark:bg-[#17211C]'
                    }`}
                  >
                    <Building2 className="w-3.5 h-3.5 text-[#0F3D2E] dark:text-emerald-400" />
                    <span>Owner (To List)</span>
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3 rounded-xl bg-[#0F3D2E] hover:bg-[#164E3B] dark:bg-emerald-500 dark:hover:bg-emerald-400 dark:text-zinc-950 disabled:opacity-70 text-white text-xs font-bold shadow-sm transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                <span>{isSubmitting ? 'Creating Account...' : 'Create Free Account'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </form>
          )}

          <div className="mt-4 pt-3 border-t border-zinc-100 dark:border-zinc-800 text-center">
            <span className="text-[11px] text-zinc-500 dark:text-zinc-400 flex items-center justify-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>100% Verified Indian Identity &amp; Privacy Protected</span>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
