import crypto from 'crypto';
import type { Request, Response, NextFunction } from 'express';
import type {
  ListingStatus,
  PropertyType,
  FurnishingStatus,
  AvailabilityStatus,
  WorkServiceType,
  WorkRequest
} from '../frontend/src/types.ts';

// ==================== CRYPTOGRAPHIC IP & ACCESS BLOCK SECURITY ====================

const IP_HMAC_SECRET =
  (process.env.DEV_SESSION_SECRET && process.env.DEV_SESSION_SECRET.trim().length >= 16
    ? process.env.DEV_SESSION_SECRET.trim()
    : crypto.randomBytes(32).toString('hex'));

export const ACCESS_BLOCK_COOKIE = '__luckprops_access_block';
export const LOGIN_ATTEMPT_WINDOW_MS = 60 * 1000; // 1 minute
export const MAX_FAILED_LOGINS_PER_MINUTE = 4; // Block on 4th failed attempt in 1 min
export const MAX_TOTAL_LOGINS_PER_MINUTE = 5; // Block on 5th repeated login POST in 1 min regardless of outcome
export const SITE_BLOCK_DURATION_MS = 30 * 60 * 1000; // 30 minutes full-website block

interface LoginAttemptTracker {
  failedTimestamps: number[];
  totalTimestamps: number[];
}

interface BlockedClientRecord {
  blockedUntil: number;
  reason: string;
}

const loginAttemptTrackers = new Map<string, LoginAttemptTracker>();
const blockedClientsStore = new Map<string, BlockedClientRecord>();
const MAX_SECURITY_MAP_ENTRIES = 10000;

function normalizeRawIp(raw: string): string {
  let ip = raw.trim();
  if (ip.startsWith('::ffff:')) {
    ip = ip.slice(7);
  }
  const zoneIdx = ip.indexOf('%');
  if (zoneIdx !== -1) {
    ip = ip.slice(0, zoneIdx);
  }
  return ip.slice(0, 64) || 'unknown';
}

/**
 * Resolve client IP without allowing direct-socket X-Forwarded-For header spoofing.
 * Only honors Express's rightmost proxy hop (`req.ip` with `trust proxy = 1`) when running
 * behind Cloud Run (`K_SERVICE`); otherwise uses the actual socket peer address.
 */
export function getClientIpAddress(req: Request): string {
  const socketIp = normalizeRawIp(String(req.socket.remoteAddress || 'unknown'));
  const isLoopbackSocket = socketIp === '127.0.0.1' || socketIp === '::1';
  if (isLoopbackSocket) {
    return socketIp;
  }
  const behindManagedProxy = Boolean(
    process.env.K_SERVICE || process.env.CLOUD_RUN_SERVICE || process.env.TRUST_PROXY === 'true'
  );
  if (behindManagedProxy) {
    return normalizeRawIp(String(req.ip || socketIp));
  }
  return socketIp;
}

/**
 * Cryptographic HMAC digest of the client IP for internal rate-limit and block lookups.
 * Raw IP addresses are never stored as plaintext keys or exposed in responses.
 */
export function hashIpAddress(rawIp: string): string {
  return crypto
    .createHmac('sha256', IP_HMAC_SECRET)
    .update(normalizeRawIp(rawIp))
    .digest('hex')
    .slice(0, 24);
}

/**
 * Masked non-reversible IP identifier safe for developer security audit views.
 */
export function maskClientIp(rawIp: string): string {
  const digest = hashIpAddress(rawIp);
  return `protected-net-${digest.slice(0, 10)}`;
}

function isSecureProto(req: Request): boolean {
  const forwardedProto = req.headers['x-forwarded-proto'];
  const proto = typeof forwardedProto === 'string' ? forwardedProto.split(',')[0].trim().toLowerCase() : '';
  return req.secure || proto === 'https';
}

function getBlockCookieOptions(req: Request, maxAgeMs: number) {
  const isHttps = isSecureProto(req);
  const opts: Record<string, unknown> = {
    httpOnly: true,
    path: '/',
    secure: isHttps,
    sameSite: isHttps ? ('none' as const) : ('lax' as const),
    maxAge: maxAgeMs
  };
  if (isHttps) {
    opts.partitioned = true;
  }
  return opts;
}

function signAccessBlockToken(blockedUntil: number): string {
  const payload = String(blockedUntil);
  const sig = crypto.createHmac('sha256', IP_HMAC_SECRET).update(payload).digest('hex');
  return `${payload}.${sig}`;
}

function verifyAccessBlockToken(token: unknown): number | null {
  if (typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  const blockedUntil = Number(payload);
  if (!Number.isFinite(blockedUntil) || blockedUntil <= Date.now()) return null;

  const expectedSig = crypto.createHmac('sha256', IP_HMAC_SECRET).update(payload).digest('hex');
  try {
    const valid = crypto.timingSafeEqual(Buffer.from(sig, 'hex'), Buffer.from(expectedSig, 'hex'));
    return valid ? blockedUntil : null;
  } catch {
    return null;
  }
}

function purgeExpiredSecurityEntries(now: number = Date.now()) {
  for (const [k, v] of blockedClientsStore.entries()) {
    if (v.blockedUntil <= now) blockedClientsStore.delete(k);
  }
  for (const [k, tracker] of loginAttemptTrackers.entries()) {
    tracker.failedTimestamps = tracker.failedTimestamps.filter((ts) => now - ts < LOGIN_ATTEMPT_WINDOW_MS);
    tracker.totalTimestamps = tracker.totalTimestamps.filter((ts) => now - ts < LOGIN_ATTEMPT_WINDOW_MS);
    if (tracker.failedTimestamps.length === 0 && tracker.totalTimestamps.length === 0) {
      loginAttemptTrackers.delete(k);
    }
  }
}

// Background sweep keeps O(1) hot-path latency even under 500+ concurrent requests
setInterval(() => {
  purgeExpiredSecurityEntries(Date.now());
}, 30 * 1000).unref();

export function getWebsiteBlockStatus(req: Request): { blocked: true; blockedUntil: number; retryAfterSeconds: number } | { blocked: false } {
  const now = Date.now();
  const ipKey = hashIpAddress(getClientIpAddress(req));
  const ipRecord = blockedClientsStore.get(ipKey);
  if (ipRecord && ipRecord.blockedUntil <= now) {
    blockedClientsStore.delete(ipKey);
  }
  const activeIpUntil = ipRecord && ipRecord.blockedUntil > now ? ipRecord.blockedUntil : 0;
  const cookieBlockedUntil = verifyAccessBlockToken(req.cookies?.[ACCESS_BLOCK_COOKIE]);

  const effectiveUntil = Math.max(activeIpUntil, cookieBlockedUntil ?? 0);

  if (effectiveUntil > now) {
    return {
      blocked: true,
      blockedUntil: effectiveUntil,
      retryAfterSeconds: Math.max(1, Math.ceil((effectiveUntil - now) / 1000))
    };
  }

  return { blocked: false };
}

export function blockClientFromWebsite(req: Request, res: Response, reason: string): { blockedUntil: number; retryAfterSeconds: number } {
  const now = Date.now();
  const blockedUntil = now + SITE_BLOCK_DURATION_MS;
  const ipKey = hashIpAddress(getClientIpAddress(req));

  if (blockedClientsStore.size >= MAX_SECURITY_MAP_ENTRIES) {
    purgeExpiredSecurityEntries(now);
    if (blockedClientsStore.size >= MAX_SECURITY_MAP_ENTRIES) {
      const oldestKey = blockedClientsStore.keys().next().value;
      if (oldestKey) blockedClientsStore.delete(oldestKey);
    }
  }

  blockedClientsStore.set(ipKey, { blockedUntil, reason });
  loginAttemptTrackers.delete(ipKey);

  // Clear active auth sessions if any and set signed 30-min block cookie
  const clearOpts = getBlockCookieOptions(req, 0);
  delete clearOpts.maxAge;
  res.clearCookie('__luckprops_dev_session', clearOpts);
  res.clearCookie('__luckprops_user_session', clearOpts);
  res.cookie(ACCESS_BLOCK_COOKIE, signAccessBlockToken(blockedUntil), getBlockCookieOptions(req, SITE_BLOCK_DURATION_MS));

  return {
    blockedUntil,
    retryAfterSeconds: Math.ceil(SITE_BLOCK_DURATION_MS / 1000)
  };
}

/**
 * Record any login attempt across ALL login pathways (/api/auth/login, /api/dev/login, all roles).
 * If a client makes 4 failed attempts or 5 repeated login attempts within 1 minute,
 * immediately block them from accessing the entire website for 30 minutes.
 */
export function recordLoginAttemptAndCheckBlock(
  req: Request,
  res: Response,
  succeeded: boolean
): { blocked: true; blockedUntil: number; retryAfterSeconds: number } | { blocked: false } {
  const currentBlock = getWebsiteBlockStatus(req);
  if (currentBlock.blocked) {
    return currentBlock;
  }

  const now = Date.now();
  const ipKey = hashIpAddress(getClientIpAddress(req));

  if (loginAttemptTrackers.size >= MAX_SECURITY_MAP_ENTRIES) {
    purgeExpiredSecurityEntries(now);
    if (loginAttemptTrackers.size >= MAX_SECURITY_MAP_ENTRIES) {
      const oldestKey = loginAttemptTrackers.keys().next().value;
      if (oldestKey) loginAttemptTrackers.delete(oldestKey);
    }
  }

  const tracker = loginAttemptTrackers.get(ipKey) || { failedTimestamps: [], totalTimestamps: [] };
  tracker.totalTimestamps = tracker.totalTimestamps.filter((ts) => now - ts < LOGIN_ATTEMPT_WINDOW_MS);
  tracker.failedTimestamps = tracker.failedTimestamps.filter((ts) => now - ts < LOGIN_ATTEMPT_WINDOW_MS);

  tracker.totalTimestamps.push(now);
  if (!succeeded) {
    tracker.failedTimestamps.push(now);
  }

  loginAttemptTrackers.set(ipKey, tracker);

  if (
    tracker.failedTimestamps.length >= MAX_FAILED_LOGINS_PER_MINUTE ||
    tracker.totalTimestamps.length >= MAX_TOTAL_LOGINS_PER_MINUTE
  ) {
    const blockInfo = blockClientFromWebsite(
      req,
      res,
      'Repeated login attempts detected within 1 minute.'
    );
    return { blocked: true, ...blockInfo };
  }

  return { blocked: false };
}

function renderBlockedHtmlPage(retryAfterSeconds: number): string {
  const mins = Math.max(1, Math.ceil(retryAfterSeconds / 60));
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Access Temporarily Restricted — Luckprops Security</title>
  <style>
    body { margin: 0; font-family: system-ui, -apple-system, sans-serif; background: #0c100e; color: #f4f4f5; display: flex; min-height: 100vh; align-items: center; justify-content: center; padding: 24px; }
    .card { max-width: 460px; width: 100%; background: #131916; border: 1px solid #3f3f46; border-radius: 16px; padding: 28px; box-shadow: 0 24px 48px rgba(0,0,0,0.45); text-align: center; }
    .badge { display: inline-block; padding: 4px 10px; border-radius: 999px; background: rgba(244,63,94,0.15); border: 1px solid rgba(244,63,94,0.4); color: #fda4af; font-size: 11px; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase; margin-bottom: 14px; }
    h1 { margin: 0 0 10px; font-size: 20px; color: #ffffff; }
    p { margin: 0 0 14px; font-size: 13px; line-height: 1.6; color: #a1a1aa; }
    .timer { padding: 12px; border-radius: 10px; background: #090c0b; border: 1px solid #27272a; font-size: 13px; font-weight: 600; color: #fca5a5; }
  </style>
</head>
<body>
  <div class="card">
    <div class="badge">Security Access Restriction</div>
    <h1>Website Access Temporarily Blocked</h1>
    <p>Too many repeated login attempts were detected from your network in a short period. For security, access to this website has been restricted for 30 minutes.</p>
    <div class="timer">Please try again in approximately ${mins} minute${mins === 1 ? '' : 's'}.</div>
  </div>
</body>
</html>`;
}

/**
 * Global middleware enforcing the 30-minute full-website block on ALL routes (pages, assets, and APIs).
 */
export function websiteAccessBlockMiddleware(req: Request, res: Response, next: NextFunction) {
  const status = getWebsiteBlockStatus(req);
  if (!status.blocked) {
    return next();
  }

  res.setHeader('Retry-After', String(status.retryAfterSeconds));
  res.setHeader('Cache-Control', 'no-store');

  const isApiOrJson =
    req.path.startsWith('/api/') ||
    String(req.headers.accept || '').toLowerCase().includes('application/json');

  if (isApiOrJson) {
    return res.status(403).json({
      blocked: true,
      error: 'Too many repeated login attempts. Your access to this website is blocked for 30 minutes.',
      retryAfterSeconds: status.retryAfterSeconds,
      blockedUntil: new Date(status.blockedUntil).toISOString()
    });
  }

  return res.status(403).type('html').send(renderBlockedHtmlPage(status.retryAfterSeconds));
}

// ==================== RATE LIMITING ====================

interface RateLimitBucket {
  count: number;
  resetAt: number;
}

const MAX_RATE_BUCKETS = 10000;

export function createRateLimiter(options: {
  windowMs: number;
  maxRequests: number;
  message: string;
}) {
  const buckets = new Map<string, RateLimitBucket>();

  return (req: Request, res: Response, next: NextFunction) => {
    const now = Date.now();
    const key = hashIpAddress(getClientIpAddress(req));

    if (buckets.size >= MAX_RATE_BUCKETS) {
      for (const [k, b] of buckets.entries()) {
        if (b.resetAt <= now) buckets.delete(k);
      }
      if (buckets.size >= MAX_RATE_BUCKETS) {
        const firstKey = buckets.keys().next().value;
        if (firstKey) buckets.delete(firstKey);
      }
    }

    const existing = buckets.get(key);
    const bucket: RateLimitBucket =
      existing && existing.resetAt > now
        ? existing
        : { count: 0, resetAt: now + options.windowMs };

    bucket.count += 1;
    buckets.set(key, bucket);

    res.setHeader('X-RateLimit-Limit', String(options.maxRequests));
    res.setHeader('X-RateLimit-Remaining', String(Math.max(0, options.maxRequests - bucket.count)));

    if (bucket.count > options.maxRequests) {
      const retryAfterSec = Math.max(1, Math.ceil((bucket.resetAt - now) / 1000));
      res.setHeader('Retry-After', String(retryAfterSec));
      return res.status(429).json({ error: options.message });
    }

    next();
  };
}

// ==================== CORS, ORIGIN & SECURITY HEADERS ====================

function extractHostname(urlStr: string): string | null {
  try {
    return new URL(urlStr).hostname.toLowerCase();
  } catch {
    return null;
  }
}

export function isAllowedOrigin(origin: string, req: Request): boolean {
  if (!origin) return true;
  let parsed: URL;
  try {
    parsed = new URL(origin);
  } catch {
    return false;
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    return false;
  }

  const originHost = parsed.host.toLowerCase();
  const originHostname = parsed.hostname.toLowerCase();

  // Always allow same host / forwarded proxy host
  const reqHost = String(req.headers['x-forwarded-host'] || req.headers.host || '').split(',')[0].trim().toLowerCase();
  if (reqHost && originHost === reqHost) {
    return true;
  }

  // Production domains
  if (
    originHostname === 'luckprops.in' ||
    originHostname === 'www.luckprops.in'
  ) {
    return parsed.protocol === 'https:';
  }

  // Local development origins
  if (
    (originHostname === 'localhost' || originHostname === '127.0.0.1') &&
    (parsed.port === '3000' || parsed.port === '5173' || parsed.port === '')
  ) {
    return true;
  }

  // Cloud Run / AI Studio preview hosts
  if (originHostname.endsWith('.run.app') && parsed.protocol === 'https:') {
    return true;
  }

  // Explicit environment allowlist (comma-separated origins)
  const extraOrigins = (process.env.ALLOWED_ORIGINS || '')
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
  if (extraOrigins.includes(origin.toLowerCase())) {
    return true;
  }

  return false;
}

export function securityHeadersAndCorsMiddleware(req: Request, res: Response, next: NextFunction) {
  const origin = typeof req.headers.origin === 'string' ? req.headers.origin : '';

  if (origin) {
    res.setHeader('Vary', 'Origin');
    if (isAllowedOrigin(origin, req)) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Access-Control-Allow-Credentials', 'true');
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PATCH, DELETE, OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    }
  }

  // Defensive security headers
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(self)');
  res.setHeader('X-DNS-Prefetch-Control', 'off');
  res.setHeader('X-Permitted-Cross-Domain-Policies', 'none');
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin-allow-popups');

  const proto = String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim().toLowerCase();
  if (req.secure || proto === 'https') {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }

  // Content Security Policy compatible with Vite/React SPA, Google Fonts, Google Maps embed & AI Studio iframe
  res.setHeader(
    'Content-Security-Policy',
    [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://connect.facebook.net https://www.googletagmanager.com",
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "font-src 'self' https://fonts.gstatic.com data:",
      "img-src 'self' data: https:",
      "connect-src 'self' https:",
      "frame-src 'self' https://maps.google.com https://www.google.com",
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self'",
      "frame-ancestors 'self' https://*.google.com https://*.corp.google.com https://*.googleusercontent.com https://*.usercontent.goog https://localhost.corp.google.com:26001 http://localhost:* https://localhost:*"
    ].join('; ')
  );

  if (req.method === 'OPTIONS') {
    if (origin && !isAllowedOrigin(origin, req)) {
      return res.sendStatus(403);
    }
    return res.sendStatus(204);
  }

  // Enforce Origin / Referer verification and non-form Content-Type on privileged state-changing API requests
  if (req.path.startsWith('/api/') && ['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) {
    if (origin && !isAllowedOrigin(origin, req)) {
      return res.status(403).json({ error: 'Forbidden: Cross-origin request blocked.' });
    }
    if (!origin && typeof req.headers.referer === 'string' && req.headers.referer.length > 0) {
      const refHost = extractHostname(req.headers.referer);
      const reqHostHeader = String(req.headers['x-forwarded-host'] || req.headers.host || '')
        .split(',')[0]
        .trim()
        .split(':')[0]
        .toLowerCase();
      if (
        refHost &&
        reqHostHeader &&
        refHost !== reqHostHeader &&
        refHost !== 'luckprops.in' &&
        refHost !== 'www.luckprops.in' &&
        !refHost.endsWith('.run.app')
      ) {
        return res.status(403).json({ error: 'Forbidden: Invalid request referer.' });
      }
    }

    // Block simple HTML cross-site form submissions when Origin/Referer are stripped
    const contentType = String(req.headers['content-type'] || '').toLowerCase();
    if (
      contentType.includes('application/x-www-form-urlencoded') ||
      contentType.includes('multipart/form-data') ||
      contentType.includes('text/plain')
    ) {
      return res.status(415).json({ error: 'Unsupported Media Type: JSON payload required.' });
    }
  }

  // Never cache API responses with user/admin state
  if (req.path.startsWith('/api/')) {
    res.setHeader('Cache-Control', 'no-store');
  }

  next();
}

/**
 * Block accidental or encoded exposure of dotfiles, Vite @fs backend source files, or config files
 * without blocking Vite dev runtime paths (/node_modules/.vite/*) or /.well-known/*.
 */
export function blockSensitivePathsMiddleware(req: Request, res: Response, next: NextFunction) {
  let decodedPath = req.path;
  let decodedOriginal = req.originalUrl.split('?')[0];
  try {
    decodedPath = decodeURIComponent(req.path);
    decodedOriginal = decodeURIComponent(decodedOriginal);
  } catch {
    return res.status(400).json({ error: 'Invalid request path.' });
  }

  const candidates = [req.path, decodedPath, decodedOriginal].map((s) =>
    s.replace(/\\/g, '/').replace(/\/+/g, '/').toLowerCase()
  );

  // Reject path traversal sequences immediately
  if (candidates.some((c) => c.includes('/..') || c.includes('../') || c.includes('\0'))) {
    return res.status(404).json({ error: 'Not found' });
  }

  const normalized = candidates[1];

  // Allow Vite pre-bundled dependency chunks, Vite client runtime, and standard well-known URIs
  if (
    normalized.startsWith('/node_modules/.vite/') ||
    normalized.startsWith('/.well-known/') ||
    /^\/@fs\/(?:[a-z0-9_.-]+\/)*node_modules\/\.vite\//.test(normalized) ||
    /^\/@fs\/(?:[a-z0-9_.-]+\/)*node_modules\/vite\/dist\/client\//.test(normalized)
  ) {
    return next();
  }

  const isSensitiveFsAccess = candidates.some((target) => {
    if (!target.startsWith('/@fs/')) return false;
    return (
      !target.includes('/frontend/src/') &&
      !target.includes('/frontend/public/') &&
      !target.includes('/node_modules/.vite/') &&
      !target.includes('/node_modules/vite/dist/client/')
    );
  });

  const isSensitive = isSensitiveFsAccess || candidates.some((target) => (
    target.startsWith('/.env') ||
    target.startsWith('/.git') ||
    target.startsWith('/.aistudio') ||
    target.startsWith('/.gmp_cache') ||
    target === '/.htaccess' ||
    target === '/.ds_store' ||
    target.startsWith('/backend/') ||
    target === '/backend' ||
    target.startsWith('/server/') ||
    target.startsWith('/dist/') ||
    target.startsWith('/node_modules/') ||
    target.endsWith('.map') ||
    target === '/server.ts' ||
    target === '/server.js' ||
    target === '/app.js' ||
    target === '/package.json' ||
    target === '/package-lock.json' ||
    target === '/bun.lock' ||
    target === '/tsconfig.json' ||
    target === '/vite.config.ts' ||
    target === '/metadata.json'
  ));

  if (isSensitive) {
    return res.status(404).json({ error: 'Not found' });
  }
  next();
}

// ==================== INPUT SANITIZATION & VALIDATION ====================

export const ALLOWED_LISTING_STATUSES: readonly ListingStatus[] = ['published', 'approved', 'pending', 'rejected'];
export const ALLOWED_PROPERTY_TYPES: readonly PropertyType[] = [
  'PG',
  'Flat',
  'Room',
  'Apartment',
  'Independent House',
  'Commercial'
];
export const ALLOWED_FURNISHING_TYPES: readonly FurnishingStatus[] = [
  'Furnished',
  'Semi-Furnished',
  'Unfurnished'
];
export const ALLOWED_AVAILABILITY_STATUSES: readonly AvailabilityStatus[] = [
  'Immediate',
  'Within 15 Days',
  'Within 30 Days',
  'After 30 Days'
];
export const ALLOWED_FACING_TYPES = ['North', 'South', 'East', 'West', 'North-East'] as const;
export const ALLOWED_PARKING_TYPES = ['Covered', 'Open', 'None', 'Bike Only'] as const;
export const ALLOWED_PREFERRED_TENANTS = [
  'All',
  'Family',
  'Bachelors',
  'Girls Only',
  'Boys Only',
  'Working Professionals'
] as const;
export const ALLOWED_VISIT_STATUSES = ['pending', 'confirmed', 'rescheduled', 'completed', 'cancelled'] as const;
export const ALLOWED_WORK_STATUSES: readonly WorkRequest['status'][] = [
  'pending',
  'assigned',
  'in_progress',
  'completed'
];
export const ALLOWED_WORK_SERVICE_TYPES: readonly WorkServiceType[] = [
  'physical_verification',
  'rental_agreement',
  'assisted_visit',
  'tenant_background_check',
  'owner_property_management',
  'deposit_escrow',
  'deep_cleaning_movers'
];

export function cleanText(value: unknown, maxLength: number): string {
  if (typeof value !== 'string') return '';
  return value.replace(/[\u0000-\u001F\u007F]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, maxLength);
}

export function cleanMultilineText(value: unknown, maxLength: number): string {
  if (typeof value !== 'string') return '';
  return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim().slice(0, maxLength);
}

export function cleanOptionalNumber(value: unknown, min: number, max: number): number | undefined {
  if (value === undefined || value === null || value === '') return undefined;
  const num = Number(value);
  if (!Number.isFinite(num) || num < min || num > max) return undefined;
  return num;
}

export function isValidEmailFormat(email: string): boolean {
  if (!email) return false;
  if (email.length > 254) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function isValidPhoneFormat(phone: string): boolean {
  const digits = phone.replace(/[^0-9]/g, '');
  return digits.length >= 7 && digits.length <= 15;
}

export function isSafeHttpUrl(url: string): boolean {
  if (typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (trimmed.startsWith('/assets/')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function sanitizeStringArray(value: unknown, maxItems: number, maxItemLen: number): string[] {
  if (!Array.isArray(value)) return [];
  const result: string[] = [];
  for (const item of value) {
    const cleaned = cleanText(item, maxItemLen);
    if (cleaned) result.push(cleaned);
    if (result.length >= maxItems) break;
  }
  return result;
}

// ==================== CREDENTIAL TRANSPORT ENCRYPTION (DEVTOOLS CENSORING) ====================

const TRANSPORT_KEY_PAIR = crypto.generateKeyPairSync('rsa', {
  modulusLength: 2048,
  publicKeyEncoding: { type: 'spki', format: 'pem' },
  privateKeyEncoding: { type: 'pkcs8', format: 'pem' }
});

export function getTransportPublicKeyPem(): string {
  return TRANSPORT_KEY_PAIR.publicKey;
}

export function decryptCredentialEnvelope(body: unknown): { email: string; password: string } | null {
  if (!body || typeof body !== 'object') return null;
  const record = body as Record<string, unknown>;

  if (typeof record.encryptedCredentials === 'string' && record.encryptedCredentials.length > 0 && record.encryptedCredentials.length <= 2048) {
    try {
      const cipherBuf = Buffer.from(record.encryptedCredentials, 'base64');
      const plainBuf = crypto.privateDecrypt(
        {
          key: TRANSPORT_KEY_PAIR.privateKey,
          padding: crypto.constants.RSA_PKCS1_OAEP_PADDING,
          oaepHash: 'sha256'
        },
        cipherBuf
      );
      const parsed = JSON.parse(plainBuf.toString('utf8')) as {
        email?: unknown;
        password?: unknown;
        e?: unknown;
        p?: unknown;
      };
      const rawEmail = parsed.email ?? parsed.e;
      const rawPassword = parsed.password ?? parsed.p;
      const email = typeof rawEmail === 'string' ? rawEmail : '';
      const password = typeof rawPassword === 'string' ? rawPassword : '';
      return { email, password };
    } catch {
      return null;
    }
  }

  return {
    email: typeof record.email === 'string' ? record.email : '',
    password: typeof record.password === 'string' ? record.password : ''
  };
}
