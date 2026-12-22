# Security Summary

This security review audited the VOSCOMO application across server routes, HTTP headers, client data handling, media uploads, Firebase security rules, environment handling, and third-party dependencies (`bun audit`: 0 vulnerabilities across 364 packages).

## Reviewed Files

- `server.ts`
- `src/lib/security.ts`
- `src/lib/validation.ts`
- `src/lib/contact.ts`
- `src/lib/mediaPosts.ts`
- `src/context/StudioDataContext.tsx`
- `src/context/RouterContext.tsx`
- `src/pages/AdminPage.tsx`
- `firestore.rules`
- `storage.rules`
- `.env.example`
- `index.html`
- `src/lib/voscomo.test.ts`

## Issues Resolved

| Risk | Area | What Was Wrong | How It Was Fixed |
| --- | --- | --- | --- |
| High | Legacy Admin Setup (`server.ts`) | When `VOSCOMO_ADMIN_PASSCODE` was unset, `POST /api/admin/bootstrap` allowed an unauthenticated first caller to claim legacy API admin access and read submitted client inquiries. | Disabled `/api/admin/bootstrap` (`403`), locked `/api/admin/login` and `/api/admin/*` behind `VOSCOMO_ADMIN_PASSCODE` (minimum 8 characters), and removed local credential file fallback. The active `/admin` UI uses Firebase Email/Password Authentication exclusively. |
| High | Cross-Origin API Access (`server.ts`, `src/lib/security.ts`) | `/api/*` had no CORS allowlist to block unauthorized cross-origin requests. | Added strict origin matching (`buildTrustedOrigins` / `isTrustedOrigin`) with exact-origin reflection and `Vary: Origin`. Wildcard `*` is never emitted, and untrusted `Origin` requests receive `403`. |
| High | Untrusted Gallery URLs (`src/lib/validation.ts`, `src/context/StudioDataContext.tsx`, `src/lib/mediaPosts.ts`) | Media URLs read from Firestore were not strictly verified as HTTPS before rendering. | Enforced `sanitizeHttpsMediaUrl` on Firestore records and updated `isSafeMediaUrl` to accept only `https://` URLs or safe single-slash local asset paths, blocking `http://`, `//`, `..`, control characters, and script schemes. |
| Medium | SVG Upload Script Risk (`src/lib/mediaPosts.ts`, `src/pages/AdminPage.tsx`, `storage.rules`) | Broad `image/*` matching permitted SVG files, which can contain executable scripts when opened directly. | Replaced broad wildcards with explicit raster/video allowlists (JPEG, PNG, WebP, AVIF, GIF, MP4, MOV, WebM, M4V), explicitly blocked `.svg` / `image/svg+xml`, and restricted Storage rules and the file picker `accept` list. |
| Medium | Host Header & XML Escaping (`server.ts`, `src/lib/security.ts`) | `/sitemap.xml` and `/robots.txt` used the raw `Host` header without sanitization or XML escaping. | Added `resolveSafeBaseUrl` (strict host validation, HTTPS-first for non-loopback hosts) and `escapeXml` for all XML `<loc>` and `<lastmod>` outputs. |
| Medium | Security Headers & HTTPS (`server.ts`, `src/lib/security.ts`) | Missing HSTS, `X-Frame-Options: DENY`, `Cross-Origin-Opener-Policy`, `Cross-Origin-Resource-Policy`, `X-Permitted-Cross-Domain-Policies`, stricter CSP directives, and production HTTP-to-HTTPS redirect. | Added all required headers plus `upgrade-insecure-requests`, `object-src 'none'`, `base-uri 'self'`, `form-action 'self'`, and removal of `'unsafe-eval'` / dev WebSockets in production. Added production `301` redirect when `x-forwarded-proto` is `http`. In local AI Studio dev preview (`NODE_ENV !== 'production'` and `DISABLE_HMR === 'true'`), framing remains permitted only for the preview iframe host; production automatically enforces `X-Frame-Options: DENY` and `frame-ancestors 'none'`. |
| Medium | Rate Limiting (`server.ts`, `src/lib/security.ts`) | Only `/api/inquiries` had an unbounded in-memory counter, leaving other API and auth routes unprotected against spam or memory growth. | Implemented bounded sliding-window rate limiters (`createRateLimiter` with expiry pruning and entry cap): `120/min` across `/api/*`, `10/min` on `POST /api/inquiries`, `5/15min` on legacy auth routes, and `30/min` on legacy admin mutations. |
| Low | Validation & Error Handling (`server.ts`, `src/lib/contact.ts`, `src/context/RouterContext.tsx`, `firestore.rules`) | Missing route ID / plain-object guards, stack-trace risk on malformed JSON, raw pathname in canonical URL meta, and broad Firestore string rules. | Added `isValidRecordId`, `isPlainObject`, clean `400`/`500` JSON error handlers, sanitized WhatsApp/`mailto` parameters, normalized canonical route URLs, storage-path traversal guards (`isSafeGalleryStoragePath`), and stricter Firestore regex/timestamp checks. Updated the dev `/@vite/client` stub URL from `http://` to `https://`. |

## Safeguards Verified

| Control | Verification Result |
| --- | --- |
| Secret & API Key Isolation | No private keys, service credentials, or hardcoded secrets found in client bundles or source files. `VOSCOMO_ADMIN_PASSCODE`, `SESSION_SECRET`, and `CORS_ALLOWED_ORIGINS` remain server-side environment variables only (`.env.example`). |
| Input Sanitization & XSS Defense | Confirmed no `dangerouslySetInnerHTML`, `innerHTML`, `document.write`, `eval`, or shell execution calls exist. All user text inputs, captions, URLs, and XML outputs pass validation/sanitization. |
| HTTP Security Headers & HTTPS | Verified live response headers include HSTS, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, `COOP`, `CORP`, `X-Permitted-Cross-Domain-Policies`, and hardened `CSP`. Production builds also enforce `X-Frame-Options: DENY`, `frame-ancestors 'none'`, `script-src 'self'`, and HTTP-to-HTTPS redirect. |
| CORS & Rate Limiting | Verified untrusted `Origin: https://evil.example` receives `403`, no wildcard `*` header is returned, and bounded rate limiters return `X-RateLimit-Limit` / `X-RateLimit-Remaining` and `429` with `Retry-After` when exceeded. |
| Dependency Hygiene | Verified `bun audit` reports 0 vulnerabilities across 364 packages. |
| Firebase Security Rules | Tightened `firestore.rules` and `storage.rules` to enforce HTTPS download URLs, safe `gallery/<uid>/<file>` paths without `..`, bounded timestamps, and explicit non-SVG image/video MIME allowlists. **Action required:** publish the updated `firestore.rules` and `storage.rules` in your Firebase Console. |

---

## PoC Verification

### 1. Legacy Admin Bootstrap Lockdown
- **Scenario**: Unauthenticated attacker sends `POST /api/admin/bootstrap` with a chosen password while `VOSCOMO_ADMIN_PASSCODE` is unset.
- **Verification**: Server responds with `403` and `GET /api/admin/status` reports `{ "mode": "disabled" }`. Protected `/api/admin/*` endpoints also return `403` unless a server passcode of at least 8 characters is configured.

### 2. Cross-Origin Request Rejection & Rate Limit Headers
- **Scenario**: External site sends `GET /api/health` or `OPTIONS /api/inquiries` with `Origin: https://evil.example`.
- **Verification**: Middleware rejects the request with `403 { "error": "Cross-origin request denied." }`, sets `Vary: Origin`, and never sets `Access-Control-Allow-Origin: *`. Normal API requests include `X-RateLimit-Limit` and `X-RateLimit-Remaining`.

### 3. Host-Header & XML Injection Defense
- **Scenario**: Attacker requests `/sitemap.xml` with `Host: evil.com"><script>alert(1)</script>`.
- **Verification**: `resolveSafeBaseUrl` rejects the malformed host and falls back safely to the trusted base URL; `escapeXml` encodes `&`, `<`, `>`, `"`, and `'` before rendering XML.

### 4. HTTPS-Only Media URLs & SVG Upload Rejection
- **Scenario**: Untrusted post injects `http://insecure.example/x.jpg`, `//evil.example/x.jpg`, `javascript:alert(1)`, or uploads `disguised.svg` / `image/svg+xml`.
- **Verification**: Covered by unit tests in `src/lib/voscomo.test.ts` — all unsafe URLs and SVG uploads are rejected before storage or rendering.

### 5. Malformed JSON Payload Handling
- **Scenario**: Client sends invalid JSON syntax to `POST /api/inquiries` with `Content-Type: application/json`.
- **Verification**: Custom JSON syntax error middleware returns `400 { "error": "Invalid JSON payload." }` with no stack trace or internal path exposure.
