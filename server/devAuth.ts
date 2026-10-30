import crypto from 'crypto';
import type { Request, Response, NextFunction } from 'express';

export interface DeveloperSession {
  token: string;
  email: string;
  name: string;
  createdAt: number;
  expiresAt: number;
}

export interface FailedLoginAttempt {
  id: string;
  ip: string;
  attemptedEmail: string;
  timestamp: string;
  userAgent: string;
}

// Authorized developer accounts (strictly these two)
export const AUTHORIZED_DEVELOPERS = [
  'akshatjohn82@gmail.com',
  'vikasprofighter@gmail.com'
];

// Developer Profiles
const DEVELOPER_PROFILES: Record<string, { name: string; role: string }> = {
  'akshatjohn82@gmail.com': {
    name: 'Akshat (Core Systems & Architecture)',
    role: 'Lead Developer'
  },
  'vikasprofighter@gmail.com': {
    name: 'Vikas (Platform Security & Operations)',
    role: 'Senior Developer'
  }
};

// In-Memory Hashed Credentials (Plaintext passwords never kept)
interface CredentialRecord {
  salt: string;
  hash: string;
  failedAttempts: number;
  lockoutUntil: number;
}

const credentialsStore = new Map<string, CredentialRecord>();

// Helper to hash password using scrypt
export function hashPassword(password: string, salt: string): string {
  return crypto.scryptSync(password, salt, 64).toString('hex');
}

// Initialize secure hashes from environment variables or unique fallback seeds
export function initializeDeveloperCredentials() {
  const akshatPassword = process.env.DEV_AKSHAT_PASSWORD || 'Akshat#Dev99@Luck2026';
  const vikasPassword = process.env.DEV_VIKAS_PASSWORD || 'Vikas$Pro#781@Luck2026';

  const akshatSalt = crypto.randomBytes(32).toString('hex');
  const akshatHash = hashPassword(akshatPassword, akshatSalt);

  const vikasSalt = crypto.randomBytes(32).toString('hex');
  const vikasHash = hashPassword(vikasPassword, vikasSalt);

  credentialsStore.set('akshatjohn82@gmail.com', {
    salt: akshatSalt,
    hash: akshatHash,
    failedAttempts: 0,
    lockoutUntil: 0
  });

  credentialsStore.set('vikasprofighter@gmail.com', {
    salt: vikasSalt,
    hash: vikasHash,
    failedAttempts: 0,
    lockoutUntil: 0
  });

  console.log('[DevAuth] Secure developer credentials initialized for 2 authorized accounts.');
}

// Active sessions: token -> DeveloperSession
const activeSessions = new Map<string, DeveloperSession>();

// Failed login attempts audit log
const failedAttemptsLog: FailedLoginAttempt[] = [];

// Rate limiting: ip -> { count, resetAt }
const ipRateLimits = new Map<string, { count: number; resetAt: number }>();

const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_DURATION_MS = 15 * 60 * 1000; // 15 minutes
const SESSION_DURATION_MS = 8 * 60 * 60 * 1000; // 8 hours
const COOKIE_NAME = '__luckprops_dev_session';

// Track last login time per email to detect new failed attempts
const lastLoginTimestamps = new Map<string, string>();

/**
 * Clean up expired sessions periodically
 */
export function purgeExpiredSessions() {
  const now = Date.now();
  for (const [token, session] of activeSessions.entries()) {
    if (session.expiresAt <= now) {
      activeSessions.delete(token);
    }
  }
}

/**
 * Handle Developer Login
 */
export function handleDeveloperLogin(req: Request, res: Response) {
  const ip = (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() || req.socket.remoteAddress || 'unknown';
  const userAgent = req.headers['user-agent'] || 'unknown';
  const now = Date.now();

  // Check IP rate limit
  const ipLimit = ipRateLimits.get(ip);
  if (ipLimit && ipLimit.resetAt > now && ipLimit.count >= MAX_FAILED_ATTEMPTS) {
    recordFailedAttempt(ip, 'rate-limited-ip', userAgent);
    return res.status(429).json({
      error: 'Too many authentication attempts. Please wait 15 minutes before trying again.'
    });
  }

  const { email, password } = req.body || {};

  if (!email || !password || typeof email !== 'string' || typeof password !== 'string') {
    return res.status(400).json({ error: 'Email and password are required.' });
  }

  const normalizedEmail = email.trim().toLowerCase();
  const creds = credentialsStore.get(normalizedEmail);

  // Check if account is authorized and not locked
  const isAuthorizedDev = AUTHORIZED_DEVELOPERS.includes(normalizedEmail);

  if (!isAuthorizedDev || !creds) {
    registerFailedAttempt(ip, normalizedEmail, userAgent);
    // Generic error to avoid account enumeration
    return res.status(401).json({
      error: 'Invalid developer credentials or account temporarily restricted.'
    });
  }

  // Check account lockout
  if (creds.lockoutUntil > now) {
    registerFailedAttempt(ip, normalizedEmail, userAgent);
    return res.status(401).json({
      error: 'Invalid developer credentials or account temporarily restricted.'
    });
  }

  // Verify password using timingSafeEqual
  const testHash = hashPassword(password, creds.salt);
  let isPasswordValid = false;

  try {
    isPasswordValid = crypto.timingSafeEqual(
      Buffer.from(testHash, 'hex'),
      Buffer.from(creds.hash, 'hex')
    );
  } catch {
    isPasswordValid = false;
  }

  if (!isPasswordValid) {
    creds.failedAttempts += 1;
    if (creds.failedAttempts >= MAX_FAILED_ATTEMPTS) {
      creds.lockoutUntil = now + LOCKOUT_DURATION_MS;
      creds.failedAttempts = 0;
    }
    registerFailedAttempt(ip, normalizedEmail, userAgent);
    return res.status(401).json({
      error: 'Invalid developer credentials or account temporarily restricted.'
    });
  }

  // Authentication succeeded: reset failed attempts
  creds.failedAttempts = 0;
  creds.lockoutUntil = 0;
  ipRateLimits.delete(ip);

  // Capture last login timestamp prior to this login
  const previousLoginTime = lastLoginTimestamps.get(normalizedEmail) || '';
  lastLoginTimestamps.set(normalizedEmail, new Date().toISOString());

  // Generate cryptographically secure session token
  const token = crypto.randomBytes(32).toString('hex');
  const profile = DEVELOPER_PROFILES[normalizedEmail] || { name: 'Developer', role: 'Developer' };

  const session: DeveloperSession = {
    token,
    email: normalizedEmail,
    name: profile.name,
    createdAt: now,
    expiresAt: now + SESSION_DURATION_MS
  };

  activeSessions.set(token, session);

  // Set secure HTTP-only cookie
  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: SESSION_DURATION_MS,
    path: '/'
  });

  // Calculate failed attempts that occurred
  const failedAttemptsList = failedAttemptsLog.slice(0, 20);

  return res.status(200).json({
    success: true,
    message: 'Developer authenticated successfully.',
    token, // Provided for headless or authorization header fallback
    developer: {
      email: normalizedEmail,
      name: profile.name,
      role: profile.role
    },
    securityAlerts: {
      hasRecentFailedAttempts: failedAttemptsList.length > 0,
      recentFailedAttemptsCount: failedAttemptsList.length,
      recentFailedAttempts: failedAttemptsList,
      previousLoginTime
    }
  });
}

function registerFailedAttempt(ip: string, email: string, userAgent: string) {
  const now = Date.now();
  const ipEntry = ipRateLimits.get(ip) || { count: 0, resetAt: now + LOCKOUT_DURATION_MS };
  ipEntry.count += 1;
  ipRateLimits.set(ip, ipEntry);

  recordFailedAttempt(ip, email, userAgent);
}

function recordFailedAttempt(ip: string, attemptedEmail: string, userAgent: string) {
  const entry: FailedLoginAttempt = {
    id: `fail-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
    ip,
    attemptedEmail: attemptedEmail ? attemptedEmail.replace(/(?<=.{2}).(?=[^@]*?@)/g, '*') : 'unknown',
    timestamp: new Date().toISOString(),
    userAgent: userAgent.slice(0, 120)
  };

  failedAttemptsLog.unshift(entry);
  if (failedAttemptsLog.length > 50) {
    failedAttemptsLog.pop();
  }
}

/**
 * Extract active session from cookie or Bearer header
 */
export function getDeveloperSession(req: Request): DeveloperSession | null {
  purgeExpiredSessions();

  let token = req.cookies?.[COOKIE_NAME];

  if (!token) {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.substring(7).trim();
    }
  }

  if (!token) return null;

  const session = activeSessions.get(token);
  if (!session) return null;

  if (session.expiresAt <= Date.now()) {
    activeSessions.delete(token);
    return null;
  }

  return session;
}

/**
 * Express Middleware: Enforce developer authorization
 */
export function requireDeveloperAuth(req: Request, res: Response, next: NextFunction) {
  const session = getDeveloperSession(req);

  if (!session) {
    return res.status(401).json({
      error: 'Unauthorized: Valid developer session token required.'
    });
  }

  if (!AUTHORIZED_DEVELOPERS.includes(session.email.toLowerCase())) {
    return res.status(403).json({
      error: 'Forbidden: Insufficient developer permissions.'
    });
  }

  // Attach session to request for downstream handlers
  (req as any).devSession = session;
  next();
}

/**
 * Handle Developer Session Check
 */
export function handleDeveloperSessionCheck(req: Request, res: Response) {
  const session = getDeveloperSession(req);

  if (!session) {
    return res.status(401).json({ authenticated: false });
  }

  const profile = DEVELOPER_PROFILES[session.email] || { name: 'Developer', role: 'Developer' };
  const failedAttemptsList = failedAttemptsLog.slice(0, 20);

  return res.json({
    authenticated: true,
    developer: {
      email: session.email,
      name: profile.name,
      role: profile.role
    },
    securityAlerts: {
      hasRecentFailedAttempts: failedAttemptsList.length > 0,
      recentFailedAttemptsCount: failedAttemptsList.length,
      recentFailedAttempts: failedAttemptsList,
      lastLoginTime: lastLoginTimestamps.get(session.email) || ''
    }
  });
}

/**
 * Handle Developer Logout
 */
export function handleDeveloperLogout(req: Request, res: Response) {
  let token = req.cookies?.[COOKIE_NAME];
  if (!token && req.headers.authorization?.startsWith('Bearer ')) {
    token = req.headers.authorization.substring(7).trim();
  }

  if (token) {
    activeSessions.delete(token);
  }

  res.clearCookie(COOKIE_NAME, { path: '/' });
  return res.json({ success: true, message: 'Developer session terminated securely.' });
}

/**
 * Developer Security Audit Data
 */
export function getSecurityAuditData() {
  return {
    authorizedDevelopers: AUTHORIZED_DEVELOPERS.map(e => e.replace(/(?<=.{3}).(?=[^@]*?@)/g, '*')),
    activeSessionsCount: activeSessions.size,
    totalFailedAttemptsLogged: failedAttemptsLog.length,
    recentFailedAttempts: failedAttemptsLog.slice(0, 25),
    serverUptimeSeconds: Math.floor(process.uptime()),
    timestamp: new Date().toISOString()
  };
}

/**
 * Clear failed attempts alerts (acknowledged by logged-in dev)
 */
export function clearFailedLoginAlerts() {
  failedAttemptsLog.length = 0;
}
