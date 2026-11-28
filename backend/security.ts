import type { Request, Response, NextFunction } from 'express';
import type {
  ListingStatus,
  PropertyType,
  FurnishingStatus,
  AvailabilityStatus,
  WorkServiceType,
  WorkRequest
} from '../frontend/src/types.ts';

// ==================== RATE LIMITING ====================

interface RateLimitBucket {
  count: number;
  resetAt: number;
}

const MAX_RATE_BUCKETS = 10000;

export function getClientIpAddress(req: Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    return forwarded.split(',')[0].trim().slice(0, 64);
  }
  return (req.ip || req.socket.remoteAddress || 'unknown').slice(0, 64);
}

export function createRateLimiter(options: {
  windowMs: number;
  maxRequests: number;
  message: string;
}) {
  const buckets = new Map<string, RateLimitBucket>();

  return (req: Request, res: Response, next: NextFunction) => {
    const now = Date.now();
    const key = getClientIpAddress(req);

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
      "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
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

  // Enforce Origin / Referer verification on state-changing API requests (CSRF mitigation)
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
  }

  // Never cache API responses with user/admin state
  if (req.path.startsWith('/api/')) {
    res.setHeader('Cache-Control', 'no-store');
  }

  next();
}

/**
 * Block accidental exposure of sensitive dotfiles, server source files, or config files
 * without blocking Vite dev runtime paths (/node_modules/.vite/*) or /.well-known/*.
 */
export function blockSensitivePathsMiddleware(req: Request, res: Response, next: NextFunction) {
  const normalized = req.path.toLowerCase();

  // Allow Vite pre-bundled dependency chunks and standard well-known URIs
  if (normalized.startsWith('/node_modules/.vite/') || normalized.startsWith('/.well-known/')) {
    return next();
  }

  if (
    normalized.startsWith('/.env') ||
    normalized.startsWith('/.git') ||
    normalized.startsWith('/.aistudio') ||
    normalized === '/.htaccess' ||
    normalized === '/.ds_store' ||
    normalized.startsWith('/backend/') ||
    normalized.startsWith('/server/') ||
    normalized === '/server.ts' ||
    normalized === '/server.js' ||
    normalized === '/app.js' ||
    normalized === '/package.json' ||
    normalized === '/package-lock.json' ||
    normalized === '/bun.lock' ||
    normalized === '/tsconfig.json' ||
    normalized === '/vite.config.ts'
  ) {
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
