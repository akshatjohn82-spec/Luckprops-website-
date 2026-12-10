import crypto from 'crypto';
import type { Request, Response, NextFunction } from 'express';
import {
  getClientIpAddress,
  hashIpAddress,
  maskClientIp,
  getWebsiteBlockStatus,
  recordLoginAttemptAndCheckBlock,
  decryptCredentialEnvelope
} from './security.ts';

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

const MAX_FAILED_ATTEMPTS = 4;
const LOCKOUT_DURATION_MS = 30 * 60 * 1000; // 30 minutes
const SESSION_DURATION_MS = 8 * 60 * 60 * 1000; // 8 hours
const MAX_ACTIVE_SESSIONS = 500;
const MAX_IP_LIMIT_ENTRIES = 5000;
const MIN_PASSWORD_LENGTH = 8;
const COOKIE_NAME = '__luckprops_dev_session';

export function hashPassword(password: string, salt: string): string {
  return crypto.scryptSync(password, salt, 64).toString('hex');
}

export function hashPasswordAsync(password: string, salt: string): Promise<string> {
  return new Promise((resolve, reject) => {
    crypto.scrypt(password, salt, 64, (err, derivedKey) => {
      if (err) {
        reject(err);
      } else {
        resolve(derivedKey.toString('hex'));
      }
    });
  });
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
  for (const [ipHash, entry] of ipRateLimits.entries()) {
    if (entry.resetAt <= now) {
      ipRateLimits.delete(ipHash);
    }
  }
}

setInterval(() => {
  purgeExpiredSessions();
}, 30 * 1000).unref();

export function getClientIp(req: Request): string {
  return getClientIpAddress(req);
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

function recordFailedAttempt(rawIp: string, attemptedEmail: string, userAgent: string) {
  const entry: FailedLoginAttempt = {
    id: `fail-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
    ip: maskClientIp(rawIp),
    attemptedEmail: attemptedEmail ? maskEmail(attemptedEmail) : 'unknown',
    timestamp: new Date().toISOString(),
    userAgent: userAgent.replace(/[\r\n]/g, ' ').slice(0, 120)
  };

  failedAttemptsLog.unshift(entry);
  if (failedAttemptsLog.length > 50) {
    failedAttemptsLog.pop();
  }
}

function registerFailedAttempt(rawIp: string, email: string, userAgent: string) {
  const now = Date.now();
  const ipHash = hashIpAddress(rawIp);

  if (ipRateLimits.size >= MAX_IP_LIMIT_ENTRIES) {
    purgeExpiredSessions();
    if (ipRateLimits.size >= MAX_IP_LIMIT_ENTRIES) {
      const oldestKey = ipRateLimits.keys().next().value;
      if (oldestKey) ipRateLimits.delete(oldestKey);
    }
  }
  const existing = ipRateLimits.get(ipHash);
  const ipEntry = existing && existing.resetAt > now
    ? existing
    : { count: 0, resetAt: now + LOCKOUT_DURATION_MS };
  ipEntry.count += 1;
  ipRateLimits.set(ipHash, ipEntry);

  recordFailedAttempt(rawIp, email, userAgent);
}

export type DevVerifyFailure = {
  ok: false;
  status: 400 | 401 | 403 | 429;
  error: string;
  blocked?: boolean;
  retryAfterSeconds?: number;
  blockedUntil?: string;
};

/**
 * Shared credential verification for developer accounts (used by both /api/dev/login and /api/auth/login)
 */
export async function verifyAndCreateDeveloperSession(
  email: string,
  password: string,
  req: Request,
  res: Response
): Promise<
  | { ok: true; session: DeveloperSession; profile: { name: string; role: string }; previousLoginTime: string }
  | DevVerifyFailure
> {

  const existingBlock = getWebsiteBlockStatus(req);
  if (existingBlock.blocked) {
    return {
      ok: false,
      status: 403,
      error: 'Too many repeated login attempts. Your access to this website is blocked for 30 minutes.',
      blocked: true,
      retryAfterSeconds: existingBlock.retryAfterSeconds,
      blockedUntil: new Date(existingBlock.blockedUntil).toISOString()
    };
  }

  const rawIp = getClientIpAddress(req);
  const ipHash = hashIpAddress(rawIp);
  const userAgent = String(req.headers['user-agent'] || 'unknown');
  const now = Date.now();

  const handleFailure = (
    status: 400 | 401,
    error: string,
    loggedEmail?: string
  ): DevVerifyFailure => {
    if (loggedEmail !== undefined) {
      registerFailedAttempt(rawIp, loggedEmail, userAgent);
    }
    const blockState = recordLoginAttemptAndCheckBlock(req, res, false);
    if (blockState.blocked) {
      return {
        ok: false,
        status: 403,
        error: 'Too many repeated login attempts. Your access to this website is blocked for 30 minutes.',
        blocked: true,
        retryAfterSeconds: blockState.retryAfterSeconds,
        blockedUntil: new Date(blockState.blockedUntil).toISOString()
      };
    }
    return { ok: false, status, error };
  };

  if (
    typeof email !== 'string' ||
    typeof password !== 'string' ||
    email.trim().length === 0 ||
    password.length === 0 ||
    email.length > 254 ||
    password.length > 256
  ) {
    return handleFailure(400, 'Valid email and password are required.');
  }

  const normalizedEmail = email.trim().toLowerCase();
  const isAuthorizedDev = (AUTHORIZED_DEVELOPERS as readonly string[]).includes(normalizedEmail);
  const creds = credentialsStore.get(normalizedEmail);

  if (!isAuthorizedDev || !creds) {
    return handleFailure(401, 'Invalid credentials or account temporarily restricted.', normalizedEmail);
  }

  if (creds.lockoutUntil > now) {
    return handleFailure(401, 'Invalid credentials or account temporarily restricted.', normalizedEmail);
  }

  const testHash = await hashPasswordAsync(password, creds.salt);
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
    return handleFailure(401, 'Invalid credentials or account temporarily restricted.', normalizedEmail);
  }

  // Enforce repeated-login detection across all login paths even on valid credentials
  const attemptState = recordLoginAttemptAndCheckBlock(req, res, true);
  if (attemptState.blocked) {
    return {
      ok: false,
      status: 403,
      error: 'Too many repeated login attempts. Your access to this website is blocked for 30 minutes.',
      blocked: true,
      retryAfterSeconds: attemptState.retryAfterSeconds,
      blockedUntil: new Date(attemptState.blockedUntil).toISOString()
    };
  }

  const priorToken = req.cookies?.[COOKIE_NAME];
  if (typeof priorToken === 'string' && priorToken.length > 0) {
    activeSessions.delete(priorToken);
  }

  creds.failedAttempts = 0;
  creds.lockoutUntil = 0;
  ipRateLimits.delete(ipHash);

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
export async function handleDeveloperLogin(req: Request, res: Response) {
  const unwrapped = decryptCredentialEnvelope(req.body);
  const email = unwrapped?.email || '';
  const password = unwrapped?.password || '';
  const result = await verifyAndCreateDeveloperSession(email, password, req, res);

  if ('error' in result) {
    if (result.blocked && result.retryAfterSeconds) {
      res.setHeader('Retry-After', String(result.retryAfterSeconds));
    }
    return res.status(result.status).json({
      error: result.error,
      ...(result.blocked
        ? {
            blocked: true,
            retryAfterSeconds: result.retryAfterSeconds,
            blockedUntil: result.blockedUntil
          }
        : {})
    });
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
