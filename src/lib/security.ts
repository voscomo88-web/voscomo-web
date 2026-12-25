/**
 * Central security utilities shared between server routes and client validators.
 * Pure, dependency-free functions suitable for unit testing with node:test.
 */

const SAFE_ID_PATTERN = /^[a-zA-Z0-9_-]{1,64}$/;
const SAFE_HOST_PATTERN = /^[a-zA-Z0-9.-]+(?::\d{1,5})?$/;
const LOOPBACK_HOST_PATTERN = /^(localhost|127\.0\.0\.1|\[::1\])(?::\d{1,5})?$/i;

export function isValidRecordId(id: unknown): id is string {
  return typeof id === 'string' && SAFE_ID_PATTERN.test(id);
}

export function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

export function escapeXml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function sanitizeHostHeader(rawHost: string | undefined, fallbackHost: string): string {
  const candidate = (rawHost ?? '').trim();
  if (candidate && SAFE_HOST_PATTERN.test(candidate)) {
    return candidate;
  }
  return fallbackHost;
}

export function isLoopbackHost(host: string): boolean {
  return LOOPBACK_HOST_PATTERN.test(host.trim());
}

/**
 * Resolves a safe HTTPS-first public base URL for robots.txt and sitemap.xml,
 * ignoring spoofed Host headers and defaulting to HTTPS for non-loopback hosts.
 */
export function resolveSafeBaseUrl(options: {
  appUrlEnv?: string;
  hostHeader?: string;
  protocol?: string;
  fallbackPort: number;
}): string {
  const envUrl = options.appUrlEnv?.trim();
  if (envUrl && envUrl !== 'MY_APP_URL') {
    try {
      const parsed = new URL(envUrl);
      if (parsed.protocol === 'https:' || (parsed.protocol === 'http:' && isLoopbackHost(parsed.host))) {
        return `${parsed.protocol}//${parsed.host}`;
      }
    } catch {
      // Ignore malformed APP_URL and fall back safely
    }
  }

  const safeHost = sanitizeHostHeader(options.hostHeader, `localhost:${options.fallbackPort}`);
  const protocol = isLoopbackHost(safeHost)
    ? options.protocol === 'https'
      ? 'https'
      : 'http'
    : 'https';

  return `${protocol}://${safeHost}`;
}

/**
 * Builds the trusted origin allowlist for strict CORS validation.
 * Never returns wildcard '*'.
 */
export function buildTrustedOrigins(options: {
  appUrlEnv?: string;
  corsAllowedOriginsEnv?: string;
  requestHost?: string;
  requestProtocol?: string;
  isProd: boolean;
  port: number;
}): Set<string> {
  const origins = new Set<string>();

  const addOrigin = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed || trimmed === '*') return;
    try {
      const parsed = new URL(trimmed);
      if (
        parsed.protocol === 'https:' ||
        (!options.isProd && parsed.protocol === 'http:' && isLoopbackHost(parsed.host))
      ) {
        origins.add(parsed.origin.toLowerCase());
      }
    } catch {
      // Ignore invalid origin entries
    }
  };

  if (options.appUrlEnv && options.appUrlEnv !== 'MY_APP_URL') {
    addOrigin(options.appUrlEnv);
  }

  if (options.corsAllowedOriginsEnv) {
    for (const part of options.corsAllowedOriginsEnv.split(',')) {
      addOrigin(part);
    }
  }

  if (options.requestHost && SAFE_HOST_PATTERN.test(options.requestHost.trim())) {
    const host = options.requestHost.trim();
    if (isLoopbackHost(host)) {
      if (!options.isProd) {
        origins.add(`http://${host.toLowerCase()}`);
        origins.add(`https://${host.toLowerCase()}`);
      } else if (options.requestProtocol === 'https') {
        origins.add(`https://${host.toLowerCase()}`);
      }
    } else {
      origins.add(`https://${host.toLowerCase()}`);
    }
  }

  if (!options.isProd) {
    origins.add(`http://localhost:${options.port}`);
    origins.add(`http://127.0.0.1:${options.port}`);
  }

  return origins;
}

export function isTrustedOrigin(originHeader: string | undefined, trustedOrigins: Set<string>): boolean {
  if (!originHeader) return false;
  try {
    const parsed = new URL(originHeader.trim());
    return trustedOrigins.has(parsed.origin.toLowerCase());
  } catch {
    return false;
  }
}

export interface RateLimitResult {
  allowed: boolean;
  limit: number;
  remaining: number;
  resetAtMs: number;
  retryAfterSec: number;
}

/**
 * Bounded in-memory sliding-window rate limiter to prevent spam and memory-exhaustion DoS.
 */
export function createRateLimiter(options: {
  windowMs: number;
  maxRequests: number;
  maxEntries?: number;
}) {
  const maxEntries = options.maxEntries ?? 5000;
  const buckets = new Map<string, { count: number; resetAt: number }>();

  const prune = (now: number) => {
    for (const [key, entry] of buckets) {
      if (entry.resetAt <= now) {
        buckets.delete(key);
      }
    }
    // If still above cap after removing expired entries, evict oldest inserted keys
    if (buckets.size >= maxEntries) {
      const overflow = buckets.size - maxEntries + 1;
      let removed = 0;
      for (const key of buckets.keys()) {
        buckets.delete(key);
        removed += 1;
        if (removed >= overflow) break;
      }
    }
  };

  return function check(rawKey: string, now: number = Date.now()): RateLimitResult {
    const key = (rawKey || 'unknown').slice(0, 128);
    let entry = buckets.get(key);

    if (!entry || entry.resetAt <= now) {
      if (buckets.size >= maxEntries) {
        prune(now);
      }
      entry = { count: 1, resetAt: now + options.windowMs };
      buckets.set(key, entry);
      return {
        allowed: true,
        limit: options.maxRequests,
        remaining: Math.max(0, options.maxRequests - 1),
        resetAtMs: entry.resetAt,
        retryAfterSec: Math.max(1, Math.ceil(options.windowMs / 1000)),
      };
    }

    if (entry.count >= options.maxRequests) {
      return {
        allowed: false,
        limit: options.maxRequests,
        remaining: 0,
        resetAtMs: entry.resetAt,
        retryAfterSec: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)),
      };
    }

    entry.count += 1;
    return {
      allowed: true,
      limit: options.maxRequests,
      remaining: Math.max(0, options.maxRequests - entry.count),
      resetAtMs: entry.resetAt,
      retryAfterSec: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)),
    };
  };
}

/**
 * Ensures storage paths stay strictly inside gallery/ without directory traversal.
 */
export function isSafeGalleryStoragePath(storagePath: unknown): storagePath is string {
  if (typeof storagePath !== 'string') return false;
  const trimmed = storagePath.trim();
  if (!trimmed.startsWith('gallery/') || trimmed.length > 400) return false;
  if (trimmed.includes('..') || trimmed.includes('\\') || /[\u0000-\u001F\u007F]/.test(trimmed)) {
    return false;
  }
  return /^gallery\/[a-zA-Z0-9_-]+\/[a-zA-Z0-9._-]+$/.test(trimmed);
}

/**
 * Strict Content-Security-Policy builder.
 * In production, removes 'unsafe-eval', removes inline script execution, removes dev ws:,
 * denies framing, and enforces upgrade-insecure-requests.
 */
export function buildCspHeader(options: { isProd: boolean; allowPreviewIframe: boolean }): string {
  const scriptSrc = options.isProd
    ? "script-src 'self' https://www.googletagmanager.com"
    : "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://www.googletagmanager.com";

  const connectSrc = options.isProd
    ? "connect-src 'self' https://api.web3forms.com https://www.googletagmanager.com https://www.google-analytics.com https://*.google-analytics.com https://*.analytics.google.com https://fonts.googleapis.com https://fonts.gstatic.com https://*.googleapis.com https://*.firebaseio.com wss://*.firebaseio.com https://*.firebaseapp.com https://*.firebasestorage.app https://firebasestorage.googleapis.com https://*.cloudfunctions.net"
    : "connect-src 'self' ws: wss: https://api.web3forms.com https://www.googletagmanager.com https://www.google-analytics.com https://*.google-analytics.com https://*.analytics.google.com https://fonts.googleapis.com https://fonts.gstatic.com https://*.googleapis.com https://*.firebaseio.com wss://*.firebaseio.com https://*.firebaseapp.com https://*.firebasestorage.app https://firebasestorage.googleapis.com https://*.cloudfunctions.net";

  const frameAncestors = options.allowPreviewIframe
    ? "frame-ancestors 'self' https://aistudio.google.com https://*.google.com"
    : "frame-ancestors 'none'";

  const directives = [
    "default-src 'self'",
    scriptSrc,
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com data:",
    "img-src 'self' data: blob: https:",
    "media-src 'self' data: blob: https:",
    connectSrc,
    "frame-src 'self' https://*.firebaseapp.com https://www.youtube.com https://www.youtube-nocookie.com https://player.vimeo.com https://drive.google.com",
    "worker-src 'self' blob:",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    frameAncestors,
  ];

  if (options.isProd) {
    directives.push('upgrade-insecure-requests');
  }

  return directives.join('; ');
}
