import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import express, { type NextFunction, type Request, type Response } from 'express';
import dotenv from 'dotenv';
import { portfolioData, type DivisionKey, type PortfolioProject } from './src/data/portfolioData';
import { initialJournalEntries, type JournalEntry } from './src/data/journal';
import {
  sanitizePlainText,
  validateInquiryInput,
  validatePortfolioInput,
  type InquirySubmission,
} from './src/lib/validation';
import {
  buildCspHeader,
  buildTrustedOrigins,
  createRateLimiter,
  escapeXml,
  isLoopbackHost,
  isPlainObject,
  isTrustedOrigin,
  isValidRecordId,
  resolveSafeBaseUrl,
  sanitizeHostHeader,
} from './src/lib/security';

dotenv.config();

const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';
const ALLOW_PREVIEW_IFRAME =
  !IS_PROD &&
  process.env.DISABLE_HMR === 'true' &&
  process.env.ALLOW_PREVIEW_IFRAME !== 'false';
const DATA_DIR = path.resolve(process.cwd(), '.voscomo-data');
const STORE_PATH = path.join(DATA_DIR, 'store.json');
const EXPORT_ZIP_PATH = path.resolve(process.cwd(), '.export', 'voscomo-project.zip');

function getConfiguredLegacyAdminPasscode(): string | null {
  const value = process.env.VOSCOMO_ADMIN_PASSCODE?.trim() ?? '';
  return value.length >= 8 ? value : null;
}

// Ephemeral in-memory fallback when SESSION_SECRET is unset (never hardcoded)
const SESSION_SIGNING_KEY =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 16
    ? process.env.SESSION_SECRET
    : crypto.randomBytes(32).toString('hex');

interface StoredInquiry extends InquirySubmission {
  id: string;
  createdAt: string;
}

const CATALOG_VERSION = 6;
const RETIRED_SEED_IDS: Partial<Record<DivisionKey, Set<string>>> = {
  photography: new Set(['stl-25', 'stl-26', 'stl-27', 'stl-28', 'stl-29', 'stl-30', 'stl-31']),
};

interface StudioStore {
  catalogVersion?: number;
  projects: Record<DivisionKey, PortfolioProject[]>;
  journal: JournalEntry[];
  inquiries: StoredInquiry[];
}

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function loadStore(): StudioStore {
  ensureDataDir();
  if (fs.existsSync(STORE_PATH)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(STORE_PATH, 'utf8')) as Partial<StudioStore>;
      if (parsed.projects && parsed.journal) {
        const store: StudioStore = {
          catalogVersion: parsed.catalogVersion,
          projects: parsed.projects,
          journal: parsed.journal,
          inquiries: Array.isArray(parsed.inquiries) ? parsed.inquiries : [],
        };

        if (store.catalogVersion !== CATALOG_VERSION) {
          for (const div of Object.keys(portfolioData) as DivisionKey[]) {
            const retired = RETIRED_SEED_IDS[div];
            const existing = (Array.isArray(store.projects[div]) ? store.projects[div] : []).filter(
              (item) => !retired?.has(item.id),
            );
            const seedById = new Map(portfolioData[div].map((p) => [p.id, p]));
            const refreshedExisting = existing.map((item) => {
              const seed = seedById.get(item.id);
              return seed ? { ...seed, published: item.published } : item;
            });
            const existingIds = new Set(existing.map((p) => p.id));
            const newSeeds = portfolioData[div].filter((p) => !existingIds.has(p.id));
            store.projects[div] = [...newSeeds, ...refreshedExisting];
          }
          store.catalogVersion = CATALOG_VERSION;
          saveStore(store);
        }

        return store;
      }
    } catch {
      // Fall back to clean seed store if file is corrupted
    }
  }
  const initial: StudioStore = {
    catalogVersion: CATALOG_VERSION,
    projects: structuredClone(portfolioData),
    journal: structuredClone(initialJournalEntries),
    inquiries: [],
  };
  fs.writeFileSync(STORE_PATH, JSON.stringify(initial, null, 2), 'utf8');
  return initial;
}

function saveStore(store: StudioStore): void {
  ensureDataDir();
  const tempPath = `${STORE_PATH}.tmp`;
  fs.writeFileSync(tempPath, JSON.stringify(store, null, 2), 'utf8');
  fs.renameSync(tempPath, STORE_PATH);
}

function verifyEnvPasscode(candidate: string, configured: string): boolean {
  const a = crypto.createHash('sha256').update(candidate).digest();
  const b = crypto.createHash('sha256').update(configured).digest();
  return crypto.timingSafeEqual(a, b);
}

function signSessionToken(role: 'admin'): string {
  const payload = {
    role,
    iat: Date.now(),
    exp: Date.now() + 1000 * 60 * 60 * 8, // 8 hours
    nonce: crypto.randomBytes(8).toString('hex'),
  };
  const encoded = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto
    .createHmac('sha256', SESSION_SIGNING_KEY)
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${sig}`;
}

function verifySessionToken(token: string): boolean {
  if (!token || token.length > 1024) return false;
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [encoded, providedSig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SIGNING_KEY)
    .update(encoded)
    .digest('base64url');

  const sigA = Buffer.from(providedSig);
  const sigB = Buffer.from(expectedSig);
  if (sigA.length !== sigB.length || !crypto.timingSafeEqual(sigA, sigB)) {
    return false;
  }
  try {
    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as {
      role?: string;
      exp?: number;
    };
    return payload.role === 'admin' && typeof payload.exp === 'number' && payload.exp > Date.now();
  } catch {
    return false;
  }
}

function requireAdminAuth(req: Request, res: Response, next: NextFunction): void {
  if (!getConfiguredLegacyAdminPasscode()) {
    res.status(403).json({ error: 'Legacy API admin endpoints are disabled.' });
    return;
  }
  const header = req.header('authorization') ?? '';
  const match = /^Bearer\s+(.+)$/i.exec(header);
  if (!match || !verifySessionToken(match[1])) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  next();
}

// Bounded in-memory rate limiters
const apiLimiter = createRateLimiter({ windowMs: 60_000, maxRequests: 120, maxEntries: 5000 });
const inquiryLimiter = createRateLimiter({ windowMs: 60_000, maxRequests: 10, maxEntries: 2000 });
const authLimiter = createRateLimiter({ windowMs: 15 * 60_000, maxRequests: 5, maxEntries: 2000 });
const adminMutationLimiter = createRateLimiter({
  windowMs: 60_000,
  maxRequests: 30,
  maxEntries: 1000,
});
const downloadLimiter = createRateLimiter({
  windowMs: 60_000,
  maxRequests: 10,
  maxEntries: 1000,
});

function createRateLimitMiddleware(
  limiter: ReturnType<typeof createRateLimiter>,
  message: string,
) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const key = req.ip || req.socket.remoteAddress || 'unknown';
    const result = limiter(key);
    res.setHeader('X-RateLimit-Limit', String(result.limit));
    res.setHeader('X-RateLimit-Remaining', String(result.remaining));
    if (!result.allowed) {
      res.setHeader('Retry-After', String(result.retryAfterSec));
      res.status(429).json({ error: message });
      return;
    }
    next();
  };
}

const enforceApiRateLimit = createRateLimitMiddleware(
  apiLimiter,
  'Too many API requests. Please wait a moment before trying again.',
);
const enforceInquiryRateLimit = createRateLimitMiddleware(
  inquiryLimiter,
  'Too many inquiry submissions. Please wait a moment before trying again.',
);
const enforceAuthRateLimit = createRateLimitMiddleware(
  authLimiter,
  'Too many authentication attempts. Please wait before trying again.',
);
const enforceAdminMutationRateLimit = createRateLimitMiddleware(
  adminMutationLimiter,
  'Too many admin update requests. Please slow down.',
);
const enforceDownloadRateLimit = createRateLimitMiddleware(
  downloadLimiter,
  'Too many download requests. Please wait a moment before trying again.',
);

async function startServer(): Promise<void> {
  const app = express();
  const httpServer = http.createServer(app);
  app.set('trust proxy', 1);
  app.disable('x-powered-by');

  const resolvePublicBaseUrl = (req: Request): string =>
    resolveSafeBaseUrl({
      appUrlEnv: process.env.APP_URL,
      hostHeader: req.get('host'),
      protocol: req.protocol,
      fallbackPort: PORT,
    });

  // Enforce HTTPS redirect in production for non-loopback hosts behind a proxy
  app.use((req, res, next) => {
    if (IS_PROD) {
      const forwardedProto = req.header('x-forwarded-proto')?.split(',')[0]?.trim().toLowerCase();
      const safeHost = sanitizeHostHeader(req.get('host'), '');
      if (forwardedProto === 'http' && safeHost && !isLoopbackHost(safeHost)) {
        const safePath =
          req.originalUrl.startsWith('/') && !req.originalUrl.startsWith('//')
            ? req.originalUrl
            : '/';
        res.redirect(301, `https://${safeHost}${safePath}`);
        return;
      }
    }
    next();
  });

  // Strict HTTP security headers (iframe-safe only in AI Studio dev preview)
  app.use((_req, res, next) => {
    res.setHeader('Strict-Transport-Security', 'max-age=63072000; includeSubDomains; preload');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=(), usb=()');
    res.setHeader('Cross-Origin-Opener-Policy', 'same-origin-allow-popups');
    res.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
    res.setHeader('X-Permitted-Cross-Domain-Policies', 'none');
    if (!ALLOW_PREVIEW_IFRAME) {
      res.setHeader('X-Frame-Options', 'DENY');
    }
    res.setHeader(
      'Content-Security-Policy',
      buildCspHeader({ isProd: IS_PROD, allowPreviewIframe: ALLOW_PREVIEW_IFRAME }),
    );
    next();
  });

  // Strict CORS allowlist & global rate limit for API routes
  app.use('/api', enforceApiRateLimit, (req, res, next) => {
    const originHeader = req.header('origin');
    if (originHeader) {
      const trustedOrigins = buildTrustedOrigins({
        appUrlEnv: process.env.APP_URL,
        corsAllowedOriginsEnv: process.env.CORS_ALLOWED_ORIGINS,
        requestHost: req.get('host'),
        requestProtocol: req.protocol,
        isProd: IS_PROD,
        port: PORT,
      });

      res.setHeader('Vary', 'Origin');
      if (!isTrustedOrigin(originHeader, trustedOrigins)) {
        res.status(403).json({ error: 'Cross-origin request denied.' });
        return;
      }

      const normalizedOrigin = new URL(originHeader.trim()).origin;
      res.setHeader('Access-Control-Allow-Origin', normalizedOrigin);
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PATCH, DELETE, OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
      res.setHeader('Access-Control-Max-Age', '600');

      if (req.method === 'OPTIONS') {
        res.status(204).end();
        return;
      }
    } else if (req.method === 'OPTIONS') {
      res.status(204).end();
      return;
    }

    next();
  });

  app.use(express.json({ limit: '100kb' }));

  // Clean JSON syntax error handling (never leak stack traces)
  app.use((err: unknown, _req: Request, res: Response, next: NextFunction) => {
    const hasBadRequestStatus =
      err instanceof SyntaxError &&
      'status' in err &&
      (err as SyntaxError & { status?: unknown }).status === 400;
    if (hasBadRequestStatus) {
      res.status(400).json({ error: 'Invalid JSON payload.' });
      return;
    }
    next(err);
  });

  // SEO & Search Engine Discovery Endpoints
  app.get('/robots.txt', (req, res) => {
    const baseUrl = resolvePublicBaseUrl(req);
    res.type('text/plain').send(
      [
        'User-agent: *',
        'Allow: /',
        'Disallow: /admin',
        'Disallow: /api/',
        `Sitemap: ${baseUrl}/sitemap.xml`,
      ].join('\n'),
    );
  });

  app.get('/sitemap.xml', (req, res) => {
    const baseUrl = resolvePublicBaseUrl(req);
    const today = new Date().toISOString().split('T')[0];

    const routes = [
      '/',
      '/studio',
      '/work',
      '/colour-science',
      '/about',
      '/motion',
      '/still',
      '/design',
      '/creative-direction',
      '/universe',
      '/fashion',
      '/journal',
      '/contact',
    ];
    const urls = routes
      .map(
        (r) =>
          `  <url>\n    <loc>${escapeXml(`${baseUrl}${r}`)}</loc>\n    <lastmod>${escapeXml(today)}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>${r === '/' || r === '/studio' ? '1.0' : '0.8'}</priority>\n  </url>`,
      )
      .join('\n');

    res
      .type('application/xml')
      .send(
        `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>`,
      );
  });

  app.get('/manifest.webmanifest', (_req, res) => {
    res.type('application/manifest+json').json({
      name: 'VOSCOMO — Digital Flagship & Creative Studio',
      short_name: 'V · VOSCOMO',
      description:
        'VOSCOMO (VOSCOMO Zweb): High-tier cinema, video editing, elite photography, and avant-garde digital design.',
      start_url: '/studio',
      display: 'standalone',
      background_color: '#0B0B0B',
      theme_color: '#0B0B0B',
      icons: [
        {
          src: '/favicon.svg',
          sizes: 'any',
          type: 'image/svg+xml',
        },
        {
          src: '/assets/aistudio/file_00000000f274820bbc440db23742bc62-removebg-preview_5f8d3063.png',
          sizes: '612x408',
          type: 'image/png',
        },
      ],
    });
  });

  app.get('/favicon.ico', (_req, res) => {
    const svgPath = path.resolve(process.cwd(), 'public/favicon.svg');
    if (fs.existsSync(svgPath)) {
      res.type('image/svg+xml').sendFile(svgPath);
      return;
    }
    const iconPath = path.resolve(
      process.cwd(),
      'public/assets/aistudio/file_00000000f274820bbc440db23742bc62-removebg-preview_5f8d3063.png',
    );
    if (fs.existsSync(iconPath)) {
      res.type('image/png').sendFile(iconPath);
      return;
    }
    res.status(204).end();
  });

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', brand: 'VOSCOMO' });
  });

  app.get('/api/download-zip', enforceDownloadRateLimit, (_req, res) => {
    if (!fs.existsSync(EXPORT_ZIP_PATH)) {
      res.status(404).json({ error: 'Project archive is not available.' });
      return;
    }
    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.download(EXPORT_ZIP_PATH, 'voscomo-project.zip', (err) => {
      if (err && !res.headersSent) {
        res.status(500).json({ error: 'Unable to send project archive.' });
      }
    });
  });

  // Public content feed (published items only)
  app.get('/api/content', (_req, res) => {
    const store = loadStore();
    const publishedProjects: Record<DivisionKey, PortfolioProject[]> = {
      videography: store.projects.videography.filter((p) => p.published),
      photography: store.projects.photography.filter((p) => p.published),
      digitalDesign: store.projects.digitalDesign.filter((p) => p.published),
      creativeDirection: store.projects.creativeDirection.filter((p) => p.published),
    };
    const publishedJournal = store.journal.filter((j) => j.published);
    res.json({ projects: publishedProjects, journal: publishedJournal });
  });

  // Public client inquiry submission
  app.post('/api/inquiries', enforceInquiryRateLimit, (req, res) => {
    if (!isPlainObject(req.body)) {
      res.status(400).json({ error: 'Invalid request payload.' });
      return;
    }

    const validation = validateInquiryInput(req.body);
    if (!validation.valid || !validation.sanitized) {
      res.status(400).json({ error: 'Validation failed.', errors: validation.errors });
      return;
    }

    const store = loadStore();
    const record: StoredInquiry = {
      ...validation.sanitized,
      id: `inq-${crypto.randomUUID().slice(0, 8)}`,
      createdAt: new Date().toISOString(),
    };
    store.inquiries.unshift(record);
    saveStore(store);

    res.status(201).json({
      received: true,
      id: record.id,
      message: 'Your inquiry has been logged with VOSCOMO Studio.',
    });
  });

  // Admin auth status (legacy API stays disabled unless VOSCOMO_ADMIN_PASSCODE is configured)
  app.get('/api/admin/status', (_req, res) => {
    const envConfigured = Boolean(getConfiguredLegacyAdminPasscode());
    res.json({
      mode: envConfigured ? 'env' : 'disabled',
    });
  });

  // Disabled unauthenticated bootstrap endpoint to prevent unauthorized admin claim
  app.post('/api/admin/bootstrap', enforceAuthRateLimit, (_req, res) => {
    res.status(403).json({
      error:
        'Legacy first-run admin bootstrap is disabled. Use Firebase Authentication at /admin or set VOSCOMO_ADMIN_PASSCODE on the server.',
    });
  });

  // Legacy API admin login (only active when VOSCOMO_ADMIN_PASSCODE >= 8 chars is set)
  app.post('/api/admin/login', enforceAuthRateLimit, (req, res) => {
    const envPass = getConfiguredLegacyAdminPasscode();
    if (!envPass) {
      res.status(403).json({
        error: 'Legacy API admin login is disabled. Sign in with Firebase Authentication at /admin.',
      });
      return;
    }
    if (!isPlainObject(req.body)) {
      res.status(400).json({ error: 'Invalid request payload.' });
      return;
    }
    const password = typeof req.body.password === 'string' ? req.body.password : '';
    if (!password || password.length > 256) {
      res.status(400).json({ error: 'Password is required.' });
      return;
    }
    if (!verifyEnvPasscode(password, envPass)) {
      res.status(401).json({ error: 'Invalid credentials.' });
      return;
    }
    res.json({ token: signSessionToken('admin') });
  });

  // Protected Admin CMS routes (legacy API; disabled unless VOSCOMO_ADMIN_PASSCODE is set)
  app.get('/api/admin/overview', requireAdminAuth, (_req, res) => {
    const store = loadStore();
    res.json(store);
  });

  app.post('/api/admin/projects', requireAdminAuth, enforceAdminMutationRateLimit, (req, res) => {
    if (!isPlainObject(req.body)) {
      res.status(400).json({ error: 'Invalid project payload.' });
      return;
    }
    const result = validatePortfolioInput(req.body);
    if (!result.valid || !result.sanitized) {
      res.status(400).json({ error: 'Invalid project payload.', errors: result.errors });
      return;
    }

    const store = loadStore();
    const s = result.sanitized;
    const defaultImg = '/src/assets/images/voscomo_hero_cinema_1797084313476.jpg';
    const newProject: PortfolioProject = {
      id: `${s.division.slice(0, 3)}-${crypto.randomUUID().slice(0, 6)}`,
      division: s.division,
      title: s.title,
      category: s.category,
      year: String(new Date().getFullYear()),
      isConcept: s.isConcept ?? true,
      published: s.published ?? true,
      description: s.description,
      services: [s.category],
      directionNotes: s.directionNotes,
      imageUrl: s.imageUrl || defaultImg,
      videoUrl: s.videoUrl,
      aspect: 'landscape',
    };
    store.projects[s.division].unshift(newProject);
    saveStore(store);
    res.status(201).json(newProject);
  });

  app.patch('/api/admin/projects/:id', requireAdminAuth, enforceAdminMutationRateLimit, (req, res) => {
    if (!isValidRecordId(req.params.id)) {
      res.status(400).json({ error: 'Invalid project identifier.' });
      return;
    }
    if (!isPlainObject(req.body)) {
      res.status(400).json({ error: 'Invalid request payload.' });
      return;
    }
    const projectId = req.params.id;
    const store = loadStore();
    for (const key of Object.keys(store.projects) as DivisionKey[]) {
      const idx = store.projects[key].findIndex((p) => p.id === projectId);
      if (idx !== -1) {
        const current = store.projects[key][idx];
        const nextPublished =
          typeof req.body.published === 'boolean' ? req.body.published : current.published;
        const nextDescription =
          typeof req.body.description === 'string' && req.body.description.trim().length >= 10
            ? sanitizePlainText(req.body.description, 1500)
            : current.description;
        store.projects[key][idx] = {
          ...current,
          published: nextPublished,
          description: nextDescription,
        };
        saveStore(store);
        res.json(store.projects[key][idx]);
        return;
      }
    }
    res.status(404).json({ error: 'Project not found.' });
  });

  app.delete('/api/admin/projects/:id', requireAdminAuth, enforceAdminMutationRateLimit, (req, res) => {
    if (!isValidRecordId(req.params.id)) {
      res.status(400).json({ error: 'Invalid project identifier.' });
      return;
    }
    const projectId = req.params.id;
    const store = loadStore();
    for (const key of Object.keys(store.projects) as DivisionKey[]) {
      const before = store.projects[key].length;
      store.projects[key] = store.projects[key].filter((p) => p.id !== projectId);
      if (store.projects[key].length !== before) {
        saveStore(store);
        res.json({ deleted: true });
        return;
      }
    }
    res.status(404).json({ error: 'Project not found.' });
  });

  app.post('/api/admin/journal', requireAdminAuth, enforceAdminMutationRateLimit, (req, res) => {
    if (!isPlainObject(req.body)) {
      res.status(400).json({ error: 'Invalid journal payload.' });
      return;
    }
    const title = sanitizePlainText(req.body.title, 160);
    const excerpt = sanitizePlainText(req.body.excerpt, 400);
    const bodyText = sanitizePlainText(req.body.body, 4000);
    const category = sanitizePlainText(req.body.category, 60) as JournalEntry['category'];
    const validCategories = new Set([
      'Creative Insights',
      'Behind-the-Scenes',
      'Photography Stories',
      'Design Principles',
      'Fashion Development',
    ]);

    if (title.length < 4 || excerpt.length < 10 || bodyText.length < 20) {
      res.status(400).json({ error: 'Title, excerpt, and article body are required.' });
      return;
    }

    const store = loadStore();
    const slug = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    const entry: JournalEntry = {
      id: `jrn-${crypto.randomUUID().slice(0, 6)}`,
      slug: slug || `entry-${Date.now()}`,
      title,
      category: validCategories.has(category) ? category : 'Creative Insights',
      date: new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
      readTime: `${Math.max(1, Math.ceil(bodyText.split(/\s+/).length / 180))} min read`,
      isSample: false,
      published: true,
      excerpt,
      body: bodyText.split(/\n+/).filter(Boolean),
      imageUrl: '/src/assets/images/voscomo_direction_moodboard_1797084313019.jpg',
    };
    store.journal.unshift(entry);
    saveStore(store);
    res.status(201).json(entry);
  });

  app.patch('/api/admin/journal/:id', requireAdminAuth, enforceAdminMutationRateLimit, (req, res) => {
    if (!isValidRecordId(req.params.id)) {
      res.status(400).json({ error: 'Invalid journal identifier.' });
      return;
    }
    if (!isPlainObject(req.body)) {
      res.status(400).json({ error: 'Invalid request payload.' });
      return;
    }
    const store = loadStore();
    const idx = store.journal.findIndex((j) => j.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Journal entry not found.' });
      return;
    }
    if (typeof req.body.published === 'boolean') {
      store.journal[idx].published = req.body.published;
      saveStore(store);
    }
    res.json(store.journal[idx]);
  });

  // Vite / Static SPA Middleware
  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const hmrDisabled = process.env.DISABLE_HMR === 'true';
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: hmrDisabled ? false : { server: httpServer },
        watch: hmrDisabled ? null : {},
      },
      appType: 'spa',
    });

    if (hmrDisabled) {
      app.get('/@vite/client', (_req, res) => {
        res.type('application/javascript').send(`
const sheetsMap = new Map();
function updateStyle(id, content) {
  let style = sheetsMap.get(id);
  if (!style) {
    style = document.createElement('style');
    style.setAttribute('type', 'text/css');
    style.setAttribute('data-vite-dev-id', id);
    style.textContent = content;
    document.head.appendChild(style);
  } else if (style.textContent !== content) {
    style.textContent = content;
  }
  sheetsMap.set(id, style);
}
function removeStyle(id) {
  const style = sheetsMap.get(id);
  if (style && style.parentNode) {
    style.parentNode.removeChild(style);
    sheetsMap.delete(id);
  }
}
function createHotContext() {
  return {
    data: {},
    accept() {},
    acceptExports() {},
    dispose() {},
    prune() {},
    invalidate() {},
    on() {},
    off() {},
    send() {},
  };
}
function injectQuery(url, queryToInject) {
  if (url[0] !== '.' && url[0] !== '/') return url;
  const pathname = url.replace(/[?#].*$/, '');
  const { search, hash } = new URL(url, 'https://vite.dev');
  return \`\${pathname}?\${queryToInject}\${search ? '&' + search.slice(1) : ''}\${hash || ''}\`;
}
class ErrorOverlay extends HTMLElement {}
export { ErrorOverlay, createHotContext, injectQuery, removeStyle, updateStyle };
`);
      });
    }

    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (req, res) => {
      if (req.path.startsWith('/api/')) {
        res.status(404).json({ error: 'Not found.' });
        return;
      }
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  // Catch-all error handler (never expose internal stack traces)
  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    const message = err instanceof Error ? err.message : 'Unexpected error';
    console.error('[VOSCOMO Server Error]', message);
    if (res.headersSent) return;
    res.status(500).json({ error: 'Internal server error.' });
  });

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`VOSCOMO Flagship server listening on port ${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start VOSCOMO server:', err);
  process.exit(1);
});
