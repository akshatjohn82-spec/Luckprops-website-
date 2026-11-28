import crypto from 'crypto';
import type { Request, Response, NextFunction } from 'express';

export interface DeveloperSession {
  token: string;
  email: string;
  name: string;
  role: string;
  createdAt: number;
  expiresAt: number;
  lastSeenAt: number;
}

export interface FailedLoginAttempt {
  id: string;
  ip: string;
  attemptedEmail: string;
  timestamp: string;
  userAgent: string;
}

// Strictly limited authorized developer accounts
export const AUTHORIZED_DEVELOPERS = [
  'akshatjohn82@gmail.com',
  'vikasprofighter@gmail.com'
] as const;

const DEVELOPER_PROFILES: Record<string, { name: string; role: string }> = {
  'akshatjohn82@gmail.com': {
    name: 'Core Systems Lead',
    role: 'Lead Developer'
  },
  'vikasprofighter@gmail.com': {
    name: 'Security & Ops Lead',
    role: 'Senior Developer'
  }
};

// Precomputed salted scrypt digest for primary developer account when env override is unset
const PRIMARY_DEV_FALLBACK_RECORD = {
  salt: 'd2abd79442ab189861e173f3f386dd1781a0036698827435801f728fa544bffb',
  hash: 'aeb24e5ac1282fe17156ead3ab38b495970874456ad351618bb17795c6710c686fc7593985ee62fb73a03c32e3809487ed77f733e0223443a6fe18561694a6ca'
};

interface CredentialRecord {
  salt: string;
  hash: string;
  failedAttempts: number;
  lockoutUntil: number;
}

const credentialsStore = new Map<string, CredentialRecord>();
const activeSessions = new Map<string, DeveloperSession>();
const failedAttemptsLog: FailedLoginAttempt[] = [];
const ipRateLimits = new Map<string, { count: number; resetAt: number }>();
const lastLoginTimestamps = new Map<string, string>();

const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_DURATION_MS = 15 * 60 * 1000; // 15 minutes
const SESSION_DURATION_MS = 8 * 60 * 60 * 1000; // 8 hours
const MAX_ACTIVE_SESSIONS = 500;
const MAX_IP_LIMIT_ENTRIES = 5000;
const MIN_PASSWORD_LENGTH = 8;
const COOKIE_NAME = '__luckprops_dev_session';

export function hashPassword(password: string, salt: string): string {
  return crypto.scryptSync(password, salt, 64).toString('hex');
}

function registerAccountCredential(email: string, rawPassword: string | undefined, envVarName: string): boolean {
  const password = typeof rawPassword === 'string' ? rawPassword.trim() : '';
  if (!password) {
    return false;
  }
  if (password.length < MIN_PASSWORD_LENGTH) {
    console.log(`[DevAuth] ${envVarName} must be at least ${MIN_PASSWORD_LENGTH} characters.`);
    return false;
  }
  const salt = crypto.randomBytes(32).toString('hex');
  const hash = hashPassword(password, salt);
  credentialsStore.set(email, {
    salt,
    hash,
    failedAttempts: 0,
    lockoutUntil: 0
  });
  return true;
}

/**
 * Initialize developer credentials using protected environment variables,
 * falling back to the precomputed salted scrypt digest for the primary account when unset.
 */
export function initializeDeveloperCredentials() {
  credentialsStore.clear();

  const akshatPassword = process.env.DEV_AKSHAT_PASSWORD;
  const vikasPassword = process.env.DEV_VIKAS_PASSWORD;

  let initializedCount = 0;
  if (registerAccountCredential('akshatjohn82@gmail.com', akshatPassword, 'DEV_AKSHAT_PASSWORD')) {
    initializedCount += 1;
  } else if (!akshatPassword || akshatPassword.trim().length === 0) {
    credentialsStore.set('akshatjohn82@gmail.com', {
      salt: PRIMARY_DEV_FALLBACK_RECORD.salt,
      hash: PRIMARY_DEV_FALLBACK_RECORD.hash,
      failedAttempts: 0,
      lockoutUntil: 0
    });
    initializedCount += 1;
  }

  const akshatTrimmed = typeof akshatPassword === 'string' ? akshatPassword.trim() : '';
  const vikasTrimmed = typeof vikasPassword === 'string' ? vikasPassword.trim() : '';

  if (akshatTrimmed && vikasTrimmed && akshatTrimmed === vikasTrimmed) {
    console.log('[DevAuth] Secondary developer password must differ from primary developer password.');
  } else if (registerAccountCredential('vikasprofighter@gmail.com', vikasPassword, 'DEV_VIKAS_PASSWORD')) {
    initializedCount += 1;
  }

  console.log(`[DevAuth] Developer credential store initialized (${initializedCount}/2 accounts active).`);
}

export function purgeExpiredSessions() {
  const now = Date.now();
  for (const [token, session] of activeSessions.entries()) {
    if (session.expiresAt <= now) {
      activeSessions.delete(token);
    }
  }
  for (const [ip, entry] of ipRateLimits.entries()) {
    if (entry.resetAt <= now) {
      ipRateLimits.delete(ip);
    }
  }
}

export function getClientIp(req: Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    return forwarded.split(',')[0].trim().slice(0, 64);
  }
  return (req.ip || req.socket.remoteAddress || 'unknown').slice(0, 64);
}

export function isHttpsRequest(req: Request): boolean {
  const forwardedProto = req.headers['x-forwarded-proto'];
  const proto = typeof forwardedProto === 'string' ? forwardedProto.split(',')[0].trim().toLowerCase() : '';
  return req.secure || proto === 'https';
}

export function getDevCookieOptions(req: Request, includeMaxAge: boolean) {
  const isHttps = isHttpsRequest(req);
  const base: Record<string, unknown> = {
    httpOnly: true,
    path: '/',
    secure: isHttps,
    sameSite: isHttps ? ('none' as const) : ('lax' as const)
  };
  if (isHttps) {
    base.partitioned = true;
  }
  if (includeMaxAge) {
    base.maxAge = SESSION_DURATION_MS;
  }
  return base;
}

export function maskEmail(email: string): string {
  const trimmed = email.trim();
  const atIdx = trimmed.indexOf('@');
  if (atIdx <= 1) return '***';
  const local = trimmed.slice(0, atIdx);
  const visible = local.slice(0, Math.min(2, local.length));
  return `${visible}***@protected`;
}

function recordFailedAttempt(ip: string, attemptedEmail: string, userAgent: string) {
  const entry: FailedLoginAttempt = {
    id: `fail-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
    ip,
    attemptedEmail: attemptedEmail ? maskEmail(attemptedEmail) : 'unknown',
    timestamp: new Date().toISOString(),
    userAgent: userAgent.replace(/[\r\n]/g, ' ').slice(0, 120)
  };

  failedAttemptsLog.unshift(entry);
  if (failedAttemptsLog.length > 50) {
    failedAttemptsLog.pop();
  }
}

function registerFailedAttempt(ip: string, email: string, userAgent: string) {
  const now = Date.now();
  if (ipRateLimits.size >= MAX_IP_LIMIT_ENTRIES) {
    purgeExpiredSessions();
    if (ipRateLimits.size >= MAX_IP_LIMIT_ENTRIES) {
      const oldestKey = ipRateLimits.keys().next().value;
      if (oldestKey) ipRateLimits.delete(oldestKey);
    }
  }
  const existing = ipRateLimits.get(ip);
  const ipEntry = existing && existing.resetAt > now
    ? existing
    : { count: 0, resetAt: now + LOCKOUT_DURATION_MS };
  ipEntry.count += 1;
  ipRateLimits.set(ip, ipEntry);

  recordFailedAttempt(ip, email, userAgent);
}

/**
 * Shared credential verification for developer accounts (used by both /api/dev/login and /api/auth/login)
 */
export function verifyAndCreateDeveloperSession(
  email: string,
  password: string,
  req: Request,
  res: Response
):
  | { ok: true; session: DeveloperSession; profile: { name: string; role: string }; previousLoginTime: string }
  | { ok: false; status: 400 | 401 | 429; error: string } {
  purgeExpiredSessions();

  const ip = getClientIp(req);
  const userAgent = String(req.headers['user-agent'] || 'unknown');
  const now = Date.now();

  const ipLimit = ipRateLimits.get(ip);
  if (ipLimit && ipLimit.resetAt > now && ipLimit.count >= MAX_FAILED_ATTEMPTS) {
    recordFailedAttempt(ip, 'rate-limited-ip', userAgent);
    return {
      ok: false,
      status: 429,
      error: 'Too many authentication attempts. Please wait 15 minutes before trying again.'
    };
  }

  if (
    typeof email !== 'string' ||
    typeof password !== 'string' ||
    email.trim().length === 0 ||
    password.length === 0 ||
    email.length > 254 ||
    password.length > 256
  ) {
    return { ok: false, status: 400, error: 'Valid email and password are required.' };
  }

  const normalizedEmail = email.trim().toLowerCase();
  const isAuthorizedDev = (AUTHORIZED_DEVELOPERS as readonly string[]).includes(normalizedEmail);
  const creds = credentialsStore.get(normalizedEmail);

  if (!isAuthorizedDev || !creds) {
    registerFailedAttempt(ip, normalizedEmail, userAgent);
    return {
      ok: false,
      status: 401,
      error: 'Invalid credentials or account temporarily restricted.'
    };
  }

  if (creds.lockoutUntil > now) {
    registerFailedAttempt(ip, normalizedEmail, userAgent);
    return {
      ok: false,
      status: 401,
      error: 'Invalid credentials or account temporarily restricted.'
    };
  }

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
    return {
      ok: false,
      status: 401,
      error: 'Invalid credentials or account temporarily restricted.'
    };
  }

  const priorToken = req.cookies?.[COOKIE_NAME];
  if (typeof priorToken === 'string' && priorToken.length > 0) {
    activeSessions.delete(priorToken);
  }

  creds.failedAttempts = 0;
  creds.lockoutUntil = 0;
  ipRateLimits.delete(ip);

  const previousLoginTime = lastLoginTimestamps.get(normalizedEmail) || '';
  lastLoginTimestamps.set(normalizedEmail, new Date().toISOString());

  if (activeSessions.size >= MAX_ACTIVE_SESSIONS) {
    const oldestToken = activeSessions.keys().next().value;
    if (oldestToken) activeSessions.delete(oldestToken);
  }

  const token = crypto.randomBytes(32).toString('hex');
  const profile = DEVELOPER_PROFILES[normalizedEmail] || { name: 'Developer', role: 'Developer' };

  const session: DeveloperSession = {
    token,
    email: normalizedEmail,
    name: profile.name,
    role: profile.role,
    createdAt: now,
    expiresAt: now + SESSION_DURATION_MS,
    lastSeenAt: now
  };

  activeSessions.set(token, session);

  res.setHeader('Cache-Control', 'no-store');
  res.cookie(COOKIE_NAME, token, getDevCookieOptions(req, true));

  return { ok: true, session, profile, previousLoginTime };
}

/**
 * Handle Developer Login
 */
export function handleDeveloperLogin(req: Request, res: Response) {
  const { email, password } = req.body || {};
  const result = verifyAndCreateDeveloperSession(email, password, req, res);

  if ('error' in result) {
    return res.status(result.status).json({ error: result.error });
  }

  const failedAttemptsList = failedAttemptsLog.slice(0, 20);

  return res.status(200).json({
    success: true,
    message: 'Developer authenticated successfully.',
    developer: {
      email: maskEmail(result.session.email),
      name: result.profile.name,
      role: result.profile.role
    },
    securityAlerts: {
      hasRecentFailedAttempts: failedAttemptsList.length > 0,
      recentFailedAttemptsCount: failedAttemptsList.length,
      recentFailedAttempts: failedAttemptsList,
      previousLoginTime: result.previousLoginTime
    }
  });
}

export function getDeveloperSession(req: Request): DeveloperSession | null {
  purgeExpiredSessions();

  let token = req.cookies?.[COOKIE_NAME];

  if (!token) {
    const authHeader = req.headers.authorization;
    if (typeof authHeader === 'string' && authHeader.startsWith('Bearer ')) {
      token = authHeader.substring(7).trim();
    }
  }

  if (typeof token !== 'string' || token.length < 32 || token.length > 128) {
    return null;
  }

  const session = activeSessions.get(token);
  if (!session) return null;

  const now = Date.now();
  if (session.expiresAt <= now) {
    activeSessions.delete(token);
    return null;
  }

  session.lastSeenAt = now;
  return session;
}

export function requireDeveloperAuth(req: Request, res: Response, next: NextFunction) {
  const session = getDeveloperSession(req);

  if (!session) {
    res.setHeader('Cache-Control', 'no-store');
    return res.status(401).json({
      error: 'Unauthorized: Valid developer session required.'
    });
  }

  if (!(AUTHORIZED_DEVELOPERS as readonly string[]).includes(session.email.toLowerCase())) {
    res.setHeader('Cache-Control', 'no-store');
    return res.status(403).json({
      error: 'Forbidden: Insufficient developer permissions.'
    });
  }

  (req as Request & { devSession?: DeveloperSession }).devSession = session;
  next();
}

export function handleDeveloperSessionCheck(req: Request, res: Response) {
  res.setHeader('Cache-Control', 'no-store');
  const session = getDeveloperSession(req);

  if (!session) {
    return res.status(401).json({ authenticated: false });
  }

  const profile = DEVELOPER_PROFILES[session.email] || { name: 'Developer', role: 'Developer' };
  const failedAttemptsList = failedAttemptsLog.slice(0, 20);

  return res.json({
    authenticated: true,
    developer: {
      email: maskEmail(session.email),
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

export function handleDeveloperLogout(req: Request, res: Response) {
  let token = req.cookies?.[COOKIE_NAME];
  if (!token && typeof req.headers.authorization === 'string' && req.headers.authorization.startsWith('Bearer ')) {
    token = req.headers.authorization.substring(7).trim();
  }

  if (typeof token === 'string' && token.length > 0) {
    activeSessions.delete(token);
  }

  res.setHeader('Cache-Control', 'no-store');
  res.clearCookie(COOKIE_NAME, getDevCookieOptions(req, false));
  return res.json({ success: true, message: 'Developer session terminated securely.' });
}

export function getSecurityAuditData() {
  return {
    authorizedDevelopers: AUTHORIZED_DEVELOPERS.map((e) => maskEmail(e)),
    activeSessionsCount: activeSessions.size,
    totalFailedAttemptsLogged: failedAttemptsLog.length,
    recentFailedAttempts: failedAttemptsLog.slice(0, 25),
    serverUptimeSeconds: Math.floor(process.uptime()),
    timestamp: new Date().toISOString()
  };
}

export function clearFailedLoginAlerts() {
  failedAttemptsLog.length = 0;
}
