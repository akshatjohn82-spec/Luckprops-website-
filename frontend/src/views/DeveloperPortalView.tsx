import React, { useState, useEffect, useRef } from 'react';
import { LuckpropsLogo } from '../components/ui/LuckpropsLogo';
import { sealCredentialsForTransport } from '../utils/credentialCipher';
import { 
  ShieldCheck, 
  Lock, 
  AlertTriangle, 
  CheckCircle2, 
  Server, 
  Activity, 
  LogOut, 
  Clock, 
  Terminal, 
  Database, 
  RefreshCw,
  KeyRound,
  UserCheck,
  ShieldAlert,
  ArrowRight
} from 'lucide-react';

interface DeveloperProfile {
  email: string;
  name: string;
  role: string;
}

interface FailedAttempt {
  id: string;
  ip: string;
  attemptedEmail: string;
  timestamp: string;
  userAgent: string;
}

interface SecurityAlerts {
  hasRecentFailedAttempts: boolean;
  recentFailedAttemptsCount: number;
  recentFailedAttempts: FailedAttempt[];
  lastLoginTime?: string;
}

interface ServerAuditData {
  authorizedDevelopers: string[];
  activeSessionsCount: number;
  totalFailedAttemptsLogged: number;
  recentFailedAttempts: FailedAttempt[];
  serverUptimeSeconds: number;
  timestamp: string;
}

interface ServerMetrics {
  uptimeSeconds: number;
  memoryUsage: { rss: number; heapTotal: number; heapUsed: number };
  nodeVersion: string;
  propertiesCount: number;
  enquiriesCount: number;
  visitsCount: number;
  workRequestsCount: number;
  adminNotificationsCount: number;
}

interface DeveloperPortalViewProps {
  navigate: (path: string) => void;
}

export const DeveloperPortalView: React.FC<DeveloperPortalViewProps> = ({ navigate }) => {
  // Authentication & Session State
  const [isCheckingSession, setIsCheckingSession] = useState(true);
  const [developer, setDeveloper] = useState<DeveloperProfile | null>(null);
  const [securityAlerts, setSecurityAlerts] = useState<SecurityAlerts | null>(null);

  // Login Form State (password stays out of React state & censored in DevTools)
  const [email, setEmail] = useState('');
  const passwordInputRef = useRef<HTMLInputElement>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [accessBlockedMsg, setAccessBlockedMsg] = useState<string | null>(null);

  // Dashboard state
  const [auditData, setAuditData] = useState<ServerAuditData | null>(null);
  const [serverMetrics, setServerMetrics] = useState<ServerMetrics | null>(null);
  const [showFailedAttemptsLog, setShowFailedAttemptsLog] = useState(true);
  const [isClearingAlerts, setIsClearingAlerts] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  // Check active developer session on mount
  useEffect(() => {
    let isMounted = true;

    async function checkSession() {
      try {
        setIsCheckingSession(true);
        const res = await fetch('/api/dev/session');
        if (!isMounted) return;

        if (res.status === 403) {
          const data = await res.json().catch(() => null);
          if (data?.blocked) {
            setDeveloper(null);
            setAccessBlockedMsg(data.error || 'Too many repeated login attempts. Your access to this website is blocked for 30 minutes.');
            return;
          }
        }

        if (res.ok) {
          const data = await res.json();
          if (data.authenticated && data.developer) {
            setDeveloper(data.developer);
            setSecurityAlerts(data.securityAlerts || null);
            fetchAuditData();
          } else {
            setDeveloper(null);
          }
        } else {
          setDeveloper(null);
        }
      } catch {
        if (isMounted) setDeveloper(null);
      } finally {
        if (isMounted) setIsCheckingSession(false);
      }
    }

    checkSession();

    return () => {
      isMounted = false;
    };
  }, [refreshKey]);

  async function fetchAuditData() {
    try {
      const res = await fetch('/api/dev/security-audit');
      if (res.ok) {
        const data = await res.json();
        setAuditData(data.audit);
        setServerMetrics(data.serverMetrics);
      }
    } catch {
      // Non-blocking
    }
  }

  // Handle Login submission
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    const rawPassword = passwordInputRef.current?.value || '';
    if (!email.trim() || !rawPassword) {
      setErrorMessage('Please enter both email address and password.');
      return;
    }

    if (passwordInputRef.current) {
      passwordInputRef.current.value = '';
    }
    setIsLoading(true);

    try {
      const sealed = await sealCredentialsForTransport(email.trim(), rawPassword);
      const res = await fetch('/api/dev/login', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(sealed)
      });

      const data = await res.json();

      if (res.status === 403 && data?.blocked) {
        setDeveloper(null);
        setAccessBlockedMsg(data.error || 'Too many repeated login attempts. Your access to this website is blocked for 30 minutes.');
      } else if (res.ok && data.success) {
        setDeveloper(data.developer);
        setSecurityAlerts(data.securityAlerts || null);
        fetchAuditData();
      } else {
        setErrorMessage(data.error || 'Authentication failed. Please verify your credentials.');
      }
    } catch {
      setErrorMessage('Network connection error. Unable to reach security gateway.');
    } finally {
      setIsLoading(false);
    }
  };

  // Handle Logout
  const handleLogout = async () => {
    try {
      await fetch('/api/dev/logout', { method: 'POST' });
    } catch {
      // Continue client cleanup
    }
    setDeveloper(null);
    setSecurityAlerts(null);
    setAuditData(null);
    setServerMetrics(null);
    setErrorMessage('');
  };

  // Clear failed login attempts alerts
  const handleClearAlerts = async () => {
    try {
      setIsClearingAlerts(true);
      const res = await fetch('/api/dev/clear-failed-alerts', { method: 'POST' });
      if (res.ok) {
        if (securityAlerts) {
          setSecurityAlerts({
            ...securityAlerts,
            hasRecentFailedAttempts: false,
            recentFailedAttemptsCount: 0,
            recentFailedAttempts: []
          });
        }
        fetchAuditData();
      }
    } catch {
      // Ignore
    } finally {
      setIsClearingAlerts(false);
    }
  };

  // Format seconds to human readable
  const formatUptime = (sec: number) => {
    const hours = Math.floor(sec / 3600);
    const minutes = Math.floor((sec % 3600) / 60);
    return `${hours}h ${minutes}m ${sec % 60}s`;
  };

  // Initial loader
  if (isCheckingSession) {
    return (
      <div className="min-h-screen bg-[#101413] flex items-center justify-center p-4">
        <div className="flex flex-col items-center gap-3 text-zinc-400">
          <RefreshCw className="w-6 h-6 animate-spin text-emerald-500" />
          <span className="text-xs font-mono tracking-wider">Verifying developer security credentials...</span>
        </div>
      </div>
    );
  }

  if (accessBlockedMsg) {
    return (
      <div className="min-h-screen bg-[#0c100e] text-zinc-100 flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-[#131916] border border-zinc-700 rounded-2xl p-7 text-center shadow-2xl space-y-4">
          <div className="inline-block px-3 py-1 rounded-full bg-rose-950/70 border border-rose-700/60 text-rose-300 text-[11px] font-bold uppercase tracking-wider">
            Security Access Restriction
          </div>
          <h1 className="text-xl font-bold text-white font-serif">Website Access Temporarily Blocked</h1>
          <p className="text-xs text-zinc-400 leading-relaxed">{accessBlockedMsg}</p>
          <div className="p-3 rounded-xl bg-[#090c0b] border border-zinc-800 text-xs font-semibold text-rose-300">
            Access restricted for 30 minutes due to repeated login attempts.
          </div>
        </div>
      </div>
    );
  }

  // ==================== AUTHENTICATED: DEVELOPER COMMAND & AUDIT CENTER ====================
  if (developer) {
    return (
      <div className="min-h-screen bg-[#0C100E] text-zinc-200 antialiased font-sans pb-16">
        {/* Top Developer Bar */}
        <header className="border-b border-zinc-800/80 bg-[#141A17]/90 backdrop-blur-md sticky top-0 z-40">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <LuckpropsLogo size="sm" showTagline={false} />
                <span className="px-2 py-0.5 rounded-md bg-emerald-950/80 border border-emerald-700/60 text-emerald-400 font-mono text-[11px] font-bold tracking-wider uppercase">
                  DEV PORTAL
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="hidden sm:flex flex-col text-right">
                <span className="text-xs font-semibold text-zinc-100 flex items-center gap-1.5 justify-end">
                  <UserCheck className="w-3.5 h-3.5 text-emerald-400" />
                  {developer.name}
                </span>
                <span className="text-[10px] font-mono text-zinc-400 truncate max-w-[200px]">
                  {developer.role}
                </span>
              </div>

              <button
                onClick={handleLogout}
                className="px-3 py-1.5 rounded-lg bg-zinc-800/90 hover:bg-rose-950/50 hover:text-rose-300 border border-zinc-700/80 hover:border-rose-800 text-xs font-semibold text-zinc-300 transition-colors flex items-center gap-1.5 cursor-pointer"
                title="Terminate Session"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        </header>

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
          
          {/* ==================== FAILED LOGIN ATTEMPTS ALERT BANNER ==================== */}
          {/* Required: "let the developer in session or logged in know about the failed login attempts" */}
          {securityAlerts?.hasRecentFailedAttempts && securityAlerts.recentFailedAttemptsCount > 0 && (
            <div className="rounded-xl border border-amber-500/40 bg-amber-950/20 p-5 shadow-lg space-y-3 animate-in fade-in">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-lg bg-amber-500/20 border border-amber-500/30 flex items-center justify-center shrink-0 text-amber-400">
                    <ShieldAlert className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-amber-200 flex items-center gap-2">
                      <span>Security Notice: Unauthorized Login Attempts Detected</span>
                      <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-mono text-[11px]">
                        {securityAlerts.recentFailedAttemptsCount} Failed
                      </span>
                    </h2>
                    <p className="text-xs text-amber-300/80 mt-0.5 leading-relaxed">
                      The security monitor logged failed authentication attempts against the developer portal. 
                      Legitimate accounts remain protected under scrypt cryptographic verification and IP lockout.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                  <button
                    type="button"
                    onClick={() => setShowFailedAttemptsLog(!showFailedAttemptsLog)}
                    className="px-3 py-1.5 rounded-lg bg-zinc-800/80 hover:bg-zinc-700 text-xs font-semibold text-zinc-200 border border-zinc-600 transition-colors cursor-pointer"
                  >
                    {showFailedAttemptsLog ? 'Hide Log' : 'View Log'}
                  </button>
                  <button
                    type="button"
                    onClick={handleClearAlerts}
                    disabled={isClearingAlerts}
                    className="px-3 py-1.5 rounded-lg bg-amber-600/90 hover:bg-amber-500 text-zinc-950 text-xs font-bold transition-colors cursor-pointer shadow-xs disabled:opacity-50"
                  >
                    {isClearingAlerts ? 'Clearing...' : 'Acknowledge & Clear'}
                  </button>
                </div>
              </div>

              {/* Collapsible Detailed Log */}
              {showFailedAttemptsLog && (
                <div className="mt-3 border-t border-amber-500/20 pt-3">
                  <p className="text-[11px] font-mono font-semibold text-amber-400 mb-2 uppercase tracking-wider">
                    Recent Failed Authentication Log Entries
                  </p>
                  <div className="max-h-48 overflow-y-auto rounded-lg bg-[#080B09] border border-zinc-800 divide-y divide-zinc-800/60 font-mono text-[11px]">
                    {securityAlerts.recentFailedAttempts.map((attempt) => (
                      <div key={attempt.id} className="p-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 text-zinc-400">
                        <div className="flex items-center gap-2">
                          <AlertTriangle className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                          <span className="text-rose-300 font-semibold">{attempt.attemptedEmail}</span>
                          <span className="text-zinc-600">•</span>
                          <span className="text-zinc-400">Source: {attempt.ip}</span>
                        </div>
                        <div className="flex items-center gap-2 text-zinc-500 text-[10px]">
                          <span>{new Date(attempt.timestamp).toLocaleString()}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Quick Status Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-xl border border-zinc-800 bg-[#131916] p-4 space-y-1">
              <div className="flex items-center justify-between text-zinc-400 text-xs">
                <span>Access Status</span>
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              </div>
              <p className="text-xl font-bold text-zinc-100 font-mono">AUTHORIZED</p>
              <p className="text-[11px] text-emerald-400/90 font-medium">Session: Active & Signed (8h)</p>
            </div>

            <div className="rounded-xl border border-zinc-800 bg-[#131916] p-4 space-y-1">
              <div className="flex items-center justify-between text-zinc-400 text-xs">
                <span>Server Uptime</span>
                <Clock className="w-4 h-4 text-zinc-400" />
              </div>
              <p className="text-xl font-bold text-zinc-100 font-mono">
                {auditData ? formatUptime(auditData.serverUptimeSeconds) : 'Live'}
              </p>
              <p className="text-[11px] text-zinc-400">Node: {serverMetrics?.nodeVersion || process.version}</p>
            </div>

            <div className="rounded-xl border border-zinc-800 bg-[#131916] p-4 space-y-1">
              <div className="flex items-center justify-between text-zinc-400 text-xs">
                <span>Active Dev Sessions</span>
                <KeyRound className="w-4 h-4 text-cyan-400" />
              </div>
              <p className="text-xl font-bold text-zinc-100 font-mono">
                {auditData?.activeSessionsCount || 1}
              </p>
              <p className="text-[11px] text-zinc-400">HttpOnly + SameSite=Lax</p>
            </div>

            <div className="rounded-xl border border-zinc-800 bg-[#131916] p-4 space-y-1">
              <div className="flex items-center justify-between text-zinc-400 text-xs">
                <span>Platform Inventory</span>
                <Database className="w-4 h-4 text-indigo-400" />
              </div>
              <p className="text-xl font-bold text-zinc-100 font-mono">
                {serverMetrics?.propertiesCount || 0} listings
              </p>
              <p className="text-[11px] text-zinc-400">
                {serverMetrics?.enquiriesCount || 0} enquiries • {serverMetrics?.visitsCount || 0} visits
              </p>
            </div>
          </div>

          {/* Operational Tools Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Authorized Developer Accounts Card */}
            <div className="rounded-xl border border-zinc-800 bg-[#131916] p-5 space-y-3">
              <div className="flex items-center gap-2 text-zinc-100 font-bold text-sm">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>Authorized Developer Accounts</span>
              </div>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Only the following two developer accounts are authorized for administrative access:
              </p>
              <div className="space-y-2 font-mono text-xs">
                <div className="p-2.5 rounded-lg bg-[#080B09] border border-zinc-800 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-500" />
                    <span className="text-zinc-200">Core Systems Account (Protected)</span>
                  </div>
                  <span className="text-[10px] text-emerald-400 font-sans font-semibold">Lead Dev</span>
                </div>
                <div className="p-2.5 rounded-lg bg-[#080B09] border border-zinc-800 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-500" />
                    <span className="text-zinc-200">Security &amp; Ops Account (Protected)</span>
                  </div>
                  <span className="text-[10px] text-emerald-400 font-sans font-semibold">Security &amp; Ops</span>
                </div>
              </div>
              <div className="text-[11px] text-zinc-500 pt-1">
                🔒 Cryptographic hashing: scrypt (64-byte key) with unique 32-byte salt per account.
              </div>
            </div>

            {/* Quick Actions & Navigation */}
            <div className="rounded-xl border border-zinc-800 bg-[#131916] p-5 space-y-3 lg:col-span-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-zinc-100 font-bold text-sm">
                  <Terminal className="w-4 h-4 text-emerald-400" />
                  <span>Administrative Operations & Tools</span>
                </div>
                <button
                  type="button"
                  onClick={() => setRefreshKey(prev => prev + 1)}
                  className="p-1 rounded-md text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 transition-colors cursor-pointer"
                  title="Refresh Audit Data"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <button
                  onClick={() => navigate('/admin')}
                  className="p-3 rounded-lg bg-[#080B09] border border-zinc-800 hover:border-emerald-700/60 hover:bg-emerald-950/20 text-left transition-all cursor-pointer group"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-zinc-200 group-hover:text-emerald-300">
                      Property Moderation Desk
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 text-zinc-500 group-hover:text-emerald-400" />
                  </div>
                  <p className="text-[11px] text-zinc-400 mt-1">
                    Review and accept or reject owner listing submissions.
                  </p>
                </button>

                <button
                  onClick={() => navigate('/properties')}
                  className="p-3 rounded-lg bg-[#080B09] border border-zinc-800 hover:border-emerald-700/60 hover:bg-emerald-950/20 text-left transition-all cursor-pointer group"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-zinc-200 group-hover:text-emerald-300">
                      Live Catalog Preview
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 text-zinc-500 group-hover:text-emerald-400" />
                  </div>
                  <p className="text-[11px] text-zinc-400 mt-1">
                    Audit active verified PGs, apartments, and co-living units.
                  </p>
                </button>

                <button
                  onClick={() => navigate('/list-property')}
                  className="p-3 rounded-lg bg-[#080B09] border border-zinc-800 hover:border-emerald-700/60 hover:bg-emerald-950/20 text-left transition-all cursor-pointer group"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-zinc-200 group-hover:text-emerald-300">
                      Listing Wizard Audit
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 text-zinc-500 group-hover:text-emerald-400" />
                  </div>
                  <p className="text-[11px] text-zinc-400 mt-1">
                    Test owner listing creation flow in isolated context.
                  </p>
                </button>

                <button
                  onClick={() => navigate('/')}
                  className="p-3 rounded-lg bg-[#080B09] border border-zinc-800 hover:border-emerald-700/60 hover:bg-emerald-950/20 text-left transition-all cursor-pointer group"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-zinc-200 group-hover:text-emerald-300">
                      Public Website Home
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 text-zinc-500 group-hover:text-emerald-400" />
                  </div>
                  <p className="text-[11px] text-zinc-400 mt-1">
                    Return to the public homepage as a visitor.
                  </p>
                </button>
              </div>

              <div className="p-3 rounded-lg bg-[#080B09]/80 border border-zinc-800/80 flex items-center justify-between text-xs text-zinc-400">
                <span className="flex items-center gap-2">
                  <Activity className="w-4 h-4 text-emerald-400" />
                  <span>Security Gateway Status: <strong>ENFORCED (Rate-limiting active)</strong></span>
                </span>
                <span className="font-mono text-[10px] text-zinc-500">4 attempts / 1m • 30m site block</span>
              </div>
            </div>

          </div>

        </main>
      </div>
    );
  }

  // ==================== UNAUTHENTICATED: DEVELOPER LOGIN FORM ====================
  return (
    <div className="min-h-screen bg-[#0C100E] text-zinc-100 flex flex-col justify-center items-center p-4 selection:bg-emerald-900 selection:text-white">
      
      {/* Background radial accent */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none -z-10">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-emerald-950/20 rounded-full blur-3xl" />
      </div>

      <div className="w-full max-w-md">
        
        {/* Brand Shield Header */}
        <div className="text-center mb-6 space-y-2">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-[#141A17] border border-zinc-800 shadow-xl text-emerald-400 mb-2">
            <Lock className="w-6 h-6 text-emerald-400" />
          </div>
          <h1 className="text-xl font-bold tracking-tight text-zinc-100 font-serif">
            Developer Authentication Gateway
          </h1>
          <p className="text-xs text-zinc-400">
            Luckprops Engineering & Infrastructure Management
          </p>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-950/60 border border-emerald-800/60 text-[10px] font-mono text-emerald-400">
            <ShieldCheck className="w-3 h-3" />
            <span>PRIVATE ACCESS ONLY</span>
          </div>
        </div>

        {/* Login Box */}
        <div className="rounded-2xl border border-zinc-800/90 bg-[#131916] p-6 sm:p-7 shadow-2xl backdrop-blur-md">
          
          {errorMessage && (
            <div className="mb-5 p-3.5 rounded-xl bg-rose-950/40 border border-rose-800/70 text-rose-300 text-xs flex items-start gap-2.5 animate-in fade-in">
              <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="font-semibold text-rose-200">Authentication Alert</p>
                <p className="text-[11px] text-rose-300/90 mt-0.5 leading-relaxed">{errorMessage}</p>
              </div>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            
            {/* Email Address */}
            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                Authorized Developer Email *
              </label>
              <input
                type="email"
                required
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[#090C0B] border border-zinc-800 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-xl text-xs font-medium text-zinc-100 placeholder-zinc-600 focus:outline-hidden transition-all"
                placeholder="Enter authorized email"
              />
            </div>

            {/* Password with Show/Hide */}
            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                Developer Security Password *
              </label>
              <div className="relative">
                <input
                  ref={passwordInputRef}
                  type="password"
                  required
                  autoComplete="current-password"
                  className="w-full pl-3.5 pr-10 py-2.5 bg-[#090C0B] border border-zinc-800 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-xl text-xs font-medium text-zinc-100 placeholder-zinc-600 focus:outline-hidden transition-all"
                  placeholder="••••••••••••••••"
                />
                <span
                  className="absolute right-3 top-2.5 text-zinc-500 p-0.5 pointer-events-none"
                  title="Protected masked input"
                >
                  <Lock className="w-4 h-4" />
                </span>
              </div>
            </div>

            {/* Submit Button */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-zinc-950 text-xs font-bold shadow-md transition-all cursor-pointer flex items-center justify-center gap-2 disabled:opacity-60"
              >
                {isLoading ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Verifying Credentials...</span>
                  </>
                ) : (
                  <>
                    <Lock className="w-3.5 h-3.5" />
                    <span>Authenticate Developer Session</span>
                  </>
                )}
              </button>
            </div>

          </form>

          {/* Security Protocols Footer */}
          <div className="mt-6 pt-4 border-t border-zinc-800/80 text-center space-y-1.5">
            <p className="text-[11px] text-zinc-500 flex items-center justify-center gap-1.5">
              <Server className="w-3 h-3 text-emerald-500 shrink-0" />
              <span>scrypt Key Derivation • Timing-Safe Comparison</span>
            </p>
            <p className="text-[10px] text-zinc-600">
              Session is encrypted in a protected HttpOnly, SameSite=Lax cookie.
            </p>
          </div>

        </div>

        {/* Back Link to Public Site */}
        <div className="text-center mt-5">
          <button
            onClick={() => navigate('/')}
            className="text-xs text-zinc-500 hover:text-zinc-300 transition-colors cursor-pointer"
          >
            ← Return to Luckprops Public Website
          </button>
        </div>

      </div>
    </div>
  );
};
