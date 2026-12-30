import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildMailtoUrl,
  buildWhatsAppUrl,
  getWhatsAppPrefillMessage,
} from './contact';
import { normalizeRoute, resolveTransitionDirection } from './navigation';
import { validateInquiryInput, validatePortfolioInput } from './validation';
import {
  CAMERA_ORBIT_END_RAD,
  CAMERA_ORBIT_START_RAD,
  computeAsymmetricTurnProgress,
  computeCameraOrbitAngleRadians,
  computeSideLockupShift,
  computeStatueRotationRadians,
  getIntroStageLabel,
  ROTATION_END_SEC,
  ROTATION_MID_SEC,
  ROTATION_START_SEC,
} from '../three/rotationCurve';

test('WhatsApp contextual URL uses exact service prefill messages', () => {
  assert.equal(
    getWhatsAppPrefillMessage('videography'),
    'Hello VOSCOMO, I would like to discuss a videography project.',
  );
  assert.equal(
    getWhatsAppPrefillMessage('photography'),
    'Hello VOSCOMO, I am interested in your photography services.',
  );
  assert.equal(
    getWhatsAppPrefillMessage('digital-design'),
    'Hello VOSCOMO, I would like to discuss a digital design project.',
  );
  assert.equal(
    getWhatsAppPrefillMessage('creative-direction'),
    'Hello VOSCOMO, I would like to discuss a creative direction project.',
  );
  assert.equal(
    getWhatsAppPrefillMessage('general'),
    'Hello VOSCOMO, I would like to make an inquiry.',
  );

  const url = buildWhatsAppUrl('videography');
  assert.ok(url.startsWith('https://wa.me/254795895846?text='));
  assert.ok(url.includes(encodeURIComponent('Hello VOSCOMO, I would like to discuss a videography project.')));
});

test('Mailto builder targets official studio email with encoded subject and brief', () => {
  const mailto = buildMailtoUrl({
    name: 'Amara K.',
    service: 'photography',
    budget: '$5,000 - $10,000',
    description: 'Coastal hospitality architectural shoot.',
  });
  assert.ok(mailto.startsWith('mailto:voscomo.x@gmail.com?subject='));
  assert.ok(mailto.includes('VOSCOMO%20Still'));
  assert.ok(mailto.includes('Amara%20K.'));
});

test('Horizontal navigation resolves forward into categories and backward to studio', () => {
  assert.equal(resolveTransitionDirection('/studio', '/motion'), 'forward');
  assert.equal(resolveTransitionDirection('/studio', '/still'), 'forward');
  assert.equal(resolveTransitionDirection('/motion', '/studio'), 'backward');
  assert.equal(resolveTransitionDirection('/fashion', '/universe'), 'backward');
  assert.equal(resolveTransitionDirection('/studio', '/studio'), 'none');
  assert.equal(normalizeRoute('/motion/'), '/motion');
  assert.equal(normalizeRoute('/unknown-path'), '/studio');
});

test('Inquiry validation rejects invalid entries, spam honeypot, and sanitizes valid briefs', () => {
  const emptyResult = validateInquiryInput({
    name: '',
    email: 'not-an-email',
    preferredService: 'videography',
    description: 'short',
    preferredMethod: 'email',
  });
  assert.equal(emptyResult.valid, false);
  assert.ok(emptyResult.errors.name);
  assert.ok(emptyResult.errors.email);
  assert.ok(emptyResult.errors.description);

  const spamResult = validateInquiryInput({
    name: 'Bot',
    email: 'bot@example.com',
    preferredService: 'general',
    description: 'Valid length description for testing honeypot.',
    preferredMethod: 'email',
    companyWebsite: 'https://spam.example.com',
  });
  assert.equal(spamResult.valid, false);

  const validResult = validateInquiryInput({
    name: '  Elena <script>Vance  ',
    email: 'ELENA@EXAMPLE.COM ',
    preferredService: 'creative-direction',
    description: 'Full creative direction and architectural film for a hospitality opening.',
    budget: '$10k+',
    preferredMethod: 'whatsapp',
  });
  assert.equal(validResult.valid, true);
  assert.equal(validResult.sanitized?.email, 'elena@example.com');
  assert.ok(!validResult.sanitized?.name.includes('<'));
});

test('Portfolio CMS validation blocks unsafe javascript: URLs and accepts clean projects', () => {
  const badUrl = validatePortfolioInput({
    title: 'Test Film',
    division: 'videography',
    category: 'Commercial Films',
    description: 'A valid project description for validation test.',
    imageUrl: 'javascript:alert(1)',
  });
  assert.equal(badUrl.valid, false);
  assert.ok(badUrl.errors.imageUrl);

  const good = validatePortfolioInput({
    title: 'Villa Kivu Study',
    division: 'photography',
    category: 'Luxury Property',
    description: 'Architectural photography study at twilight.',
    imageUrl: '/src/assets/images/voscomo_hero_cinema_1797084313476.jpg',
  });
  assert.equal(good.valid, true);
});

test('Statue 180-degree rotation runs slow for first 90 degrees and fast for remaining 90 degrees', () => {
  assert.equal(computeStatueRotationRadians(0), 0);
  assert.equal(computeStatueRotationRadians(ROTATION_START_SEC), 0);

  // Exact midpoint hit at 90 degrees (PI / 2)
  const midRad = computeStatueRotationRadians(ROTATION_MID_SEC);
  assert.ok(Math.abs(midRad - Math.PI / 2) < 1e-6);

  // Completes clean 180 degrees (PI) at ROTATION_END_SEC and holds
  const endRad = computeStatueRotationRadians(ROTATION_END_SEC);
  assert.ok(Math.abs(endRad - Math.PI) < 1e-6);
  assert.ok(Math.abs(computeStatueRotationRadians(12.0) - Math.PI) < 1e-6);

  // Compare average angular speed: second half must be at least 2.5x faster than first half
  const firstHalfDuration = ROTATION_MID_SEC - ROTATION_START_SEC;
  const secondHalfDuration = ROTATION_END_SEC - ROTATION_MID_SEC;
  const firstHalfAvgSpeed = (Math.PI / 2) / firstHalfDuration;
  const secondHalfAvgSpeed = (Math.PI / 2) / secondHalfDuration;
  assert.ok(
    secondHalfAvgSpeed / firstHalfAvgSpeed >= 2.5,
    `Expected fast second half (${secondHalfAvgSpeed}) >= 2.5x slow first half (${firstHalfAvgSpeed})`,
  );

  // Monotonically non-decreasing across the entire sequence
  let prev = 0;
  for (let t = 0; t <= 15; t += 0.25) {
    const cur = computeAsymmetricTurnProgress(t);
    assert.ok(cur >= prev - 1e-9);
    prev = cur;
  }

  // Camera orbit sweeps exact 180 degrees (PI radians) from back-3/4 to front-facing lockup
  const orbitStart = computeCameraOrbitAngleRadians(0);
  const orbitMid = computeCameraOrbitAngleRadians(ROTATION_MID_SEC);
  const orbitEnd = computeCameraOrbitAngleRadians(ROTATION_END_SEC);
  assert.ok(Math.abs(orbitStart - CAMERA_ORBIT_START_RAD) < 1e-6);
  assert.ok(Math.abs(orbitEnd - CAMERA_ORBIT_END_RAD) < 1e-6);
  assert.ok(Math.abs(orbitStart - orbitEnd - Math.PI) < 1e-6);
  assert.ok(Math.abs((orbitStart + orbitEnd) / 2 - orbitMid) < 1e-6);

  // Side lockup stays centered during turn, shifts smoothly after 180-deg camera lock
  assert.equal(computeSideLockupShift(4.0), 0);
  assert.equal(computeSideLockupShift(10.5), 1);
  assert.ok(getIntroStageLabel(9.2).includes('VOSCOMO'));
});

test('Photography division contains all 18 curated studio plates and valid categories', async () => {
  const { VOSCOMO_ASSETS } = await import('./media');
  const { portfolioData } = await import('../data/portfolioData');
  const galleryUrls = Object.values(VOSCOMO_ASSETS.stillGallery);
  assert.equal(galleryUrls.length, 18);

  const photoUrls = new Set(portfolioData.photography.map((p) => p.imageUrl));
  for (const url of galleryUrls) {
    assert.ok(photoUrls.has(url), `Missing stillGallery URL in portfolioData.photography: ${url}`);
  }
  assert.equal(portfolioData.photography.length, 24);
});

test('Videography division contains all 20 curated production and video editing items', async () => {
  const { VOSCOMO_ASSETS } = await import('./media');
  const { portfolioData } = await import('../data/portfolioData');
  const motionUrls = Object.values(VOSCOMO_ASSETS.motionGallery);
  assert.equal(motionUrls.length, 20);

  const videoUrls = new Set(portfolioData.videography.map((v) => v.imageUrl));
  for (const url of motionUrls) {
    assert.ok(videoUrls.has(url), `Missing motionGallery URL in portfolioData.videography: ${url}`);
  }
  assert.equal(portfolioData.videography.length, 26);

  const editingItems = portfolioData.videography.filter((v) => v.category === 'Video Editing');
  assert.ok(editingItems.length >= 4, 'Expected dedicated Video Editing reels in videography division');
});

test('Digital Design division contains all 11 curated brand and typographic works', async () => {
  const { VOSCOMO_ASSETS } = await import('./media');
  const { portfolioData } = await import('../data/portfolioData');
  const designUrls = Object.values(VOSCOMO_ASSETS.designGallery);
  assert.equal(designUrls.length, 11);

  const catalogUrls = new Set(portfolioData.digitalDesign.map((d) => d.imageUrl));
  for (const url of designUrls) {
    assert.ok(catalogUrls.has(url), `Missing designGallery URL in portfolioData.digitalDesign: ${url}`);
  }
  assert.equal(portfolioData.digitalDesign.length, 15);
});

test('All VOSCOMO routes include SEO titles, descriptions, and proper robots directives', async () => {
  const { VOSCOMO_ROUTES } = await import('./navigation');
  for (const meta of Object.values(VOSCOMO_ROUTES)) {
    assert.ok(meta.title.includes('VOSCOMO'), `Expected VOSCOMO branding in title: ${meta.title}`);
    assert.ok(meta.description.length >= 40, `Description too short for ${meta.path}`);
    if (meta.path === '/admin') {
      assert.equal(meta.robots, 'noindex, nofollow');
    } else {
      assert.equal(meta.robots, 'index, follow');
    }
  }
});

test('Firebase placeholder config guard detects unconfigured keys vs valid config', async () => {
  const { isFirebaseConfigComplete } = await import('./firebase');
  const { firebaseConfig } = await import('./firebaseConfig');

  assert.equal(isFirebaseConfigComplete(firebaseConfig), false);
  assert.equal(
    isFirebaseConfigComplete({
      apiKey: 'AIzaTestKeyValue123456',
      authDomain: 'voscomo-flagship.firebaseapp.com',
      projectId: 'voscomo-flagship',
      storageBucket: 'voscomo-flagship.firebasestorage.app',
      messagingSenderId: '1234567890',
      appId: '1:1234567890:web:abcdef123456',
    }),
    true,
  );
});

test('Media post validation, storage path generation, and newest-first sorting behave reliably', async () => {
  const {
    buildStorageObjectPath,
    mediaPostToPortfolioProject,
    sortMediaPostsNewestFirst,
    validateMediaCaption,
    validateMediaUploadFile,
  } = await import('./mediaPosts');

  assert.equal(
    validateMediaUploadFile({ type: 'image/jpeg', size: 1024 * 1024, name: 'plate.jpg' }).mediaType,
    'image',
  );
  assert.equal(
    validateMediaUploadFile({ type: 'video/mp4', size: 10 * 1024 * 1024, name: 'reel.mp4' }).mediaType,
    'video',
  );
  assert.equal(
    validateMediaUploadFile({ type: 'application/pdf', size: 1024, name: 'brief.pdf' }).valid,
    false,
  );
  assert.equal(
    validateMediaUploadFile({ type: 'image/png', size: 30 * 1024 * 1024, name: 'huge.png' }).valid,
    false,
  );

  const badCap = validateMediaCaption(' ');
  assert.equal(badCap.valid, false);
  const goodCap = validateMediaCaption('  <b>Villa Dusk</b> Architecture  ');
  assert.equal(goodCap.valid, true);
  assert.equal(goodCap.sanitized, 'bVilla Dusk/b Architecture');

  const path = buildStorageObjectPath('uid_123', 'My Film Cut!.mp4', 1700000000000);
  assert.equal(path, 'gallery/uid_123/1700000000000_my-film-cut-.mp4');

  const sorted = sortMediaPostsNewestFirst([
    {
      id: 'old',
      mediaType: 'image',
      mediaUrl: 'https://example.com/old.jpg',
      storagePath: 'gallery/u/old.jpg',
      caption: 'Older photo',
      division: 'photography',
      category: 'Editorial',
      authorUid: 'u',
      createdAtMs: 1000,
      published: true,
    },
    {
      id: 'new',
      mediaType: 'video',
      mediaUrl: 'https://example.com/new.mp4',
      storagePath: 'gallery/u/new.mp4',
      caption: 'Newest video',
      division: 'videography',
      category: 'Commercial Films',
      authorUid: 'u',
      createdAtMs: 2000,
      published: true,
    },
  ]);

  assert.equal(sorted[0].id, 'new');
  assert.equal(sorted[1].id, 'old');

  const projected = mediaPostToPortfolioProject(sorted[0]);
  assert.equal(projected.videoUrl, 'https://example.com/new.mp4');
  assert.equal(projected.imageUrl, '');
  assert.equal(projected.division, 'videography');
});

test('Security utilities enforce CORS allowlist, bounded rate limiting, XML escaping, and safe IDs/paths', async () => {
  const {
    buildCspHeader,
    buildTrustedOrigins,
    createRateLimiter,
    escapeXml,
    isPlainObject,
    isSafeGalleryStoragePath,
    isTrustedOrigin,
    isValidRecordId,
    resolveSafeBaseUrl,
  } = await import('./security');

  // CORS allowlist never allows wildcard or untrusted origins
  const prodOrigins = buildTrustedOrigins({
    appUrlEnv: 'https://voscomo.example',
    corsAllowedOriginsEnv: 'https://admin.voscomo.example, *, http://insecure.example',
    requestHost: 'voscomo.example',
    requestProtocol: 'https',
    isProd: true,
    port: 3000,
  });
  assert.equal(isTrustedOrigin('https://voscomo.example', prodOrigins), true);
  assert.equal(isTrustedOrigin('https://admin.voscomo.example', prodOrigins), true);
  assert.equal(isTrustedOrigin('https://evil.example', prodOrigins), false);
  assert.equal(isTrustedOrigin('http://insecure.example', prodOrigins), false);
  assert.equal(prodOrigins.has('*'), false);

  // Bounded rate limiter enforces limit, resets after window, and caps entries
  const limiter = createRateLimiter({ windowMs: 1000, maxRequests: 2, maxEntries: 3 });
  assert.equal(limiter('ip-1', 100).allowed, true);
  assert.equal(limiter('ip-1', 200).allowed, true);
  const blocked = limiter('ip-1', 300);
  assert.equal(blocked.allowed, false);
  assert.equal(blocked.remaining, 0);
  assert.equal(limiter('ip-1', 1200).allowed, true);
  // Eviction under entry cap (ip-a evicted when ip-d arrives)
  limiter('ip-a', 2000);
  limiter('ip-b', 2000);
  limiter('ip-c', 2000);
  limiter('ip-d', 2000);
  assert.equal(limiter('ip-d', 2001).remaining, 0);
  assert.equal(limiter('ip-a', 2001).remaining, 1);

  // Host header injection & XML escaping
  assert.equal(
    resolveSafeBaseUrl({
      hostHeader: 'evil.com"><script>alert(1)</script>',
      protocol: 'http',
      fallbackPort: 3000,
    }),
    'http://localhost:3000',
  );
  assert.equal(
    resolveSafeBaseUrl({
      hostHeader: 'voscomo.example',
      protocol: 'http',
      fallbackPort: 3000,
    }),
    'https://voscomo.example',
  );
  assert.equal(
    escapeXml('https://example.com/?a=1&b=<tag>"\''),
    'https://example.com/?a=1&amp;b=&lt;tag&gt;&quot;&apos;',
  );

  // Record IDs, plain objects, and storage paths
  assert.equal(isValidRecordId('vid-123_abc'), true);
  assert.equal(isValidRecordId('../etc/passwd'), false);
  assert.equal(isPlainObject({ ok: true }), true);
  assert.equal(isPlainObject(['bad']), false);
  assert.equal(isSafeGalleryStoragePath('gallery/uid_123/1700_photo.jpg'), true);
  assert.equal(isSafeGalleryStoragePath('gallery/uid_123/../secret.jpg'), false);
  assert.equal(isSafeGalleryStoragePath('other/uid_123/photo.jpg'), false);

  // Production CSP removes unsafe-eval/unsafe-inline from script-src, allows HTTPS GA4, locks down framing/objects, and upgrades HTTP requests
  const prodCsp = buildCspHeader({ isProd: true, allowPreviewIframe: false });
  assert.ok(!prodCsp.includes("'unsafe-eval'"));
  assert.ok(prodCsp.includes("script-src 'self' https://www.googletagmanager.com"));
  assert.ok(prodCsp.includes('https://api.web3forms.com'));
  assert.ok(prodCsp.includes('https://www.google-analytics.com'));
  assert.ok(prodCsp.includes("object-src 'none'"));
  assert.ok(prodCsp.includes("base-uri 'self'"));
  assert.ok(prodCsp.includes("form-action 'self'"));
  assert.ok(prodCsp.includes("frame-ancestors 'none'"));
  assert.ok(prodCsp.includes('upgrade-insecure-requests'));
});

test('Media URL validation enforces HTTPS-only external URLs and blocks SVG XSS uploads', async () => {
  const { isSafeMediaUrl, sanitizeHttpsMediaUrl } = await import('./validation');
  const { validateMediaUploadFile } = await import('./mediaPosts');

  assert.equal(isSafeMediaUrl('https://firebasestorage.googleapis.com/v0/b/x/o/y.jpg'), true);
  assert.equal(isSafeMediaUrl('/assets/aistudio/sample.jpg'), true);
  assert.equal(isSafeMediaUrl('http://insecure.example/photo.jpg'), false);
  assert.equal(isSafeMediaUrl('//evil.example/payload.jpg'), false);
  assert.equal(isSafeMediaUrl('/assets/../secret'), false);
  assert.equal(isSafeMediaUrl('javascript:alert(1)'), false);

  assert.equal(sanitizeHttpsMediaUrl('http://evil.example/x.jpg'), '');
  assert.equal(sanitizeHttpsMediaUrl('https://example.com/ok.jpg'), 'https://example.com/ok.jpg');

  const svgByMime = validateMediaUploadFile({
    type: 'image/svg+xml',
    size: 1024,
    name: 'xss.svg',
  });
  assert.equal(svgByMime.valid, false);
  const svgByExt = validateMediaUploadFile({
    type: 'image/png',
    size: 1024,
    name: 'disguised.svg',
  });
  assert.equal(svgByExt.valid, false);
});

test('Intro soundtrack envelope fades in, sustains, fades out, and stops cleanly at 30 seconds', async () => {
  const {
    computeIntroMusicVolume,
    getRemainingIntroMusicSec,
    INTRO_MUSIC_DURATION_SEC,
    INTRO_MUSIC_TARGET_VOLUME,
    shouldStopIntroMusic,
  } = await import('./introAudio');
  const { VOSCOMO_ASSETS } = await import('./media');

  assert.equal(
    VOSCOMO_ASSETS.introMusic,
    '/assets/aistudio/EVOLUTION__Slowed__256k__f8d9dc2f.mp3',
  );
  assert.equal(INTRO_MUSIC_DURATION_SEC, 30);

  // Fade in from 0 -> target
  assert.equal(computeIntroMusicVolume(0, false), 0);
  const fadeInMid = computeIntroMusicVolume(0.4, false);
  assert.ok(fadeInMid > 0 && fadeInMid < INTRO_MUSIC_TARGET_VOLUME);

  // Full sustain across intro -> main page handoff (e.g., 10s & 18s)
  assert.equal(computeIntroMusicVolume(10, false), INTRO_MUSIC_TARGET_VOLUME);
  assert.equal(computeIntroMusicVolume(18, false), INTRO_MUSIC_TARGET_VOLUME);

  // Smooth fade out toward 30s
  const fadeOutMid = computeIntroMusicVolume(28.5, false);
  assert.ok(fadeOutMid > 0 && fadeOutMid < INTRO_MUSIC_TARGET_VOLUME);
  assert.equal(computeIntroMusicVolume(30, false), 0);
  assert.equal(computeIntroMusicVolume(32, false), 0);

  // Muted is always zero
  assert.equal(computeIntroMusicVolume(15, true), 0);

  // Stop threshold & remaining seconds display
  assert.equal(shouldStopIntroMusic(29.9), false);
  assert.equal(shouldStopIntroMusic(30), true);
  assert.equal(shouldStopIntroMusic(45), true);
  assert.equal(getRemainingIntroMusicSec(0), 30);
  assert.equal(getRemainingIntroMusicSec(12.2), 18);
  assert.equal(getRemainingIntroMusicSec(30), 0);
  assert.equal(getRemainingIntroMusicSec(35), 0);
});

test('Finale intro sweep drops low-left, sweeps slow half then fast half right, pushes close-up, and exits cleanly', async () => {
  const {
    computeFinaleCloseUp,
    computeFinaleCraneDrop,
    computeFinaleExitFade,
    computeFinaleSweepProgress,
    FINALE_CLOSEUP_END_SEC,
    FINALE_CLOSEUP_START_SEC,
    FINALE_EXIT_START_SEC,
    FINALE_LOGO_START_SEC,
    FINALE_SWEEP_END_SEC,
    FINALE_SWEEP_MID_SEC,
    FINALE_SWEEP_START_SEC,
    getIntroStageLabel,
    INTRO_AUTO_END_SEC,
    MANIFESTO_REVEAL_SEC,
  } = await import('../three/rotationCurve');

  // Crane drop stays 0 during About, completes before fast finale sweep
  assert.equal(computeFinaleCraneDrop(10.0), 0);
  assert.equal(computeFinaleCraneDrop(FINALE_SWEEP_START_SEC + 0.2), 1);

  // Sweep midpoint exact 0.5 and end exact 1.0
  assert.equal(computeFinaleSweepProgress(0), 0);
  assert.equal(computeFinaleSweepProgress(FINALE_SWEEP_START_SEC), 0);
  assert.ok(Math.abs(computeFinaleSweepProgress(FINALE_SWEEP_MID_SEC) - 0.5) < 1e-6);
  assert.equal(computeFinaleSweepProgress(FINALE_SWEEP_END_SEC), 1);

  // Second half average speed must be at least 2.5x faster than slow first half
  const firstHalfDur = FINALE_SWEEP_MID_SEC - FINALE_SWEEP_START_SEC;
  const secondHalfDur = FINALE_SWEEP_END_SEC - FINALE_SWEEP_MID_SEC;
  assert.ok(firstHalfDur / secondHalfDur >= 2.5);

  // Monotonically non-decreasing across the full sweep window
  let prev = 0;
  for (let t = FINALE_SWEEP_START_SEC; t <= INTRO_AUTO_END_SEC; t += 0.1) {
    const cur = computeFinaleSweepProgress(t);
    assert.ok(cur >= prev - 1e-9);
    prev = cur;
  }

  // Close-up approach & clean smooth obsidian exit fade (no white light blast)
  assert.equal(computeFinaleCloseUp(FINALE_CLOSEUP_START_SEC - 0.5), 0);
  assert.equal(computeFinaleCloseUp(FINALE_CLOSEUP_END_SEC), 1);
  assert.equal(computeFinaleExitFade(FINALE_EXIT_START_SEC - 0.4), 0);
  assert.equal(computeFinaleExitFade(INTRO_AUTO_END_SEC), 1);
  assert.ok(FINALE_LOGO_START_SEC < FINALE_EXIT_START_SEC);

  // Updated stage captions
  assert.ok(getIntroStageLabel(MANIFESTO_REVEAL_SEC + 0.5).includes('Manifesto'));
  assert.ok(getIntroStageLabel(FINALE_SWEEP_START_SEC + 0.5).includes('Low Angle'));
  assert.ok(getIntroStageLabel(FINALE_SWEEP_MID_SEC + 0.2).includes('Fast Sweep'));
  assert.ok(getIntroStageLabel(FINALE_CLOSEUP_START_SEC + 0.4).includes('Close Approach'));
  assert.ok(getIntroStageLabel(FINALE_LOGO_START_SEC + 0.2).includes('VOSCOMO'));
});

test('3D sculpture quality profile cuts mobile polygons, textures, DPR, motes, and disables shadows', async () => {
  const { computeSculptureQualityProfile } = await import('../three/qualityProfile');

  const desktop = computeSculptureQualityProfile({
    viewportWidth: 1440,
    devicePixelRatio: 2,
    isSoftwareGl: false,
  });
  const mobile = computeSculptureQualityProfile({
    viewportWidth: 390,
    devicePixelRatio: 3,
    isSoftwareGl: false,
    isTouchDevice: true,
  });
  const lowMemMobile = computeSculptureQualityProfile({
    viewportWidth: 390,
    devicePixelRatio: 3,
    isSoftwareGl: false,
    isTouchDevice: true,
    deviceMemoryGb: 3,
  });
  const software = computeSculptureQualityProfile({
    viewportWidth: 1280,
    devicePixelRatio: 2,
    isSoftwareGl: true,
  });

  assert.equal(desktop.tier, 'desktop');
  assert.equal(mobile.tier, 'mobile');
  assert.equal(lowMemMobile.tier, 'mobile');
  assert.equal(software.tier, 'software');

  // At least 75% polygon reduction on mobile vs desktop
  const desktopTris = desktop.segX * desktop.segY * 2;
  const mobileTris = mobile.segX * mobile.segY * 2;
  assert.ok(mobileTris <= desktopTris * 0.25, `Expected mobile (${mobileTris}) <= 25% of desktop (${desktopTris})`);
  assert.ok(lowMemMobile.segX * lowMemMobile.segY < mobile.segX * mobile.segY);

  // Mobile cuts CPU texture size, motes, anisotropy, DPR, and disables shadows/grain
  assert.ok(mobile.procWidth < desktop.procWidth);
  assert.ok(mobile.albedoWidth < desktop.albedoWidth);
  assert.ok(mobile.moteCount < desktop.moteCount);
  assert.ok(mobile.maxPixelRatio >= 1 && mobile.maxPixelRatio <= 1.5);
  assert.ok(mobile.maxPixelRatio <= 1.35);
  assert.ok(lowMemMobile.maxPixelRatio >= 1 && lowMemMobile.maxPixelRatio <= 1.15);
  assert.equal(mobile.frameIntervalMs, 16);
  assert.equal(desktop.frameIntervalMs, 0);
  assert.equal(mobile.shadowsEnabled, false);
  assert.equal(desktop.shadowsEnabled, false);
  assert.equal(mobile.enableGrain, false);
  assert.equal(desktop.enableGrain, true);
  assert.equal(software.maxPixelRatio, 1);
  assert.equal(software.antialias, false);
});

test('School World route is excluded from streamlined VOSCOMO navigation', async () => {
  const { normalizeRoute, VOSCOMO_ROUTES } = await import('./navigation');
  assert.equal('/school-world' in VOSCOMO_ROUTES, false);
  assert.equal(normalizeRoute('/school-world'), '/studio');
});

test('Safe video embed resolver converts YouTube, Vimeo, and Google Drive links and blocks unsafe URLs', async () => {
  const { resolveVideoEmbed } = await import('./videoEmbed');

  const yt = resolveVideoEmbed('https://www.youtube.com/watch?v=dQw4w9WgXcQ', { autoplay: true });
  assert.equal(yt.kind, 'iframe');
  if (yt.kind === 'iframe') {
    assert.equal(yt.provider, 'youtube');
    assert.ok(yt.embedUrl.startsWith('https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?autoplay=1'));
  }

  const ytShort = resolveVideoEmbed('https://youtu.be/dQw4w9WgXcQ');
  assert.equal(ytShort.kind, 'iframe');

  const vimeo = resolveVideoEmbed('https://vimeo.com/76979871', { autoplay: false });
  assert.equal(vimeo.kind, 'iframe');
  if (vimeo.kind === 'iframe') {
    assert.equal(vimeo.provider, 'vimeo');
    assert.ok(vimeo.embedUrl.startsWith('https://player.vimeo.com/video/76979871'));
  }

  const drive = resolveVideoEmbed('https://drive.google.com/file/d/1AbCdEfGhIjKlMnOpQrStUvWxYz/view?usp=sharing');
  assert.equal(drive.kind, 'iframe');
  if (drive.kind === 'iframe') {
    assert.equal(drive.provider, 'gdrive');
    assert.equal(drive.embedUrl, 'https://drive.google.com/file/d/1AbCdEfGhIjKlMnOpQrStUvWxYz/preview');
  }

  const mp4 = resolveVideoEmbed('/videos/studio-reel.mp4');
  assert.equal(mp4.kind, 'video');

  // Block dangerous or untrusted origins
  assert.equal(resolveVideoEmbed('javascript:alert(1)').kind, 'invalid');
  assert.equal(resolveVideoEmbed('http://youtube.com/watch?v=dQw4w9WgXcQ').kind, 'invalid');
  assert.equal(resolveVideoEmbed('https://evil.example/embed/123').kind, 'invalid');
  assert.equal(resolveVideoEmbed('/videos/../secret.mp4').kind, 'invalid');
});

test('Project estimator calculates KES/USD ranges accurately and builds structured WhatsApp brief URLs', async () => {
  const { calculateProjectEstimate } = await import('./estimator');
  const { buildStructuredWhatsAppBriefUrl } = await import('./contact');
  const { buildCspHeader } = await import('./security');

  const kes = calculateProjectEstimate('videography', 'event-school', 'KES');
  const usd = calculateProjectEstimate('videography', 'event-school', 'USD');
  const fullPkg = calculateProjectEstimate('full-package', 'brand-commercial', 'KES');

  assert.equal(kes.currency, 'KES');
  assert.ok(kes.formattedRange.startsWith('KES '));
  assert.ok(kes.minAmount < kes.maxAmount);
  assert.equal(usd.currency, 'USD');
  assert.ok(usd.formattedRange.startsWith('$'));
  assert.ok(fullPkg.minAmount > kes.maxAmount);
  assert.equal(fullPkg.inquiryService, 'creative-direction');

  const waUrl = buildStructuredWhatsAppBriefUrl({
    service: kes.inquiryService,
    estimateDivision: kes.divisionLabel,
    estimateScope: kes.scopeLabel,
    budget: kes.formattedRange,
    name: 'Amani <script>Schools',
    description: 'Annual graduation film and photo set.',
  });
  assert.ok(waUrl.startsWith('https://wa.me/254795895846?text='));
  const decoded = decodeURIComponent(waUrl.split('?text=')[1] ?? '');
  assert.ok(decoded.includes('Videography (VOSCOMO Motion)'));
  assert.ok(decoded.includes('Event / School Coverage'));
  assert.ok(decoded.includes(kes.formattedRange));
  assert.ok(!decoded.includes('<script>'));

  // CSP preserves Web3Forms, GA4, and strictly scoped video embeds without Supabase
  const prodCsp = buildCspHeader({ isProd: true, allowPreviewIframe: false });
  assert.ok(prodCsp.includes('https://api.web3forms.com'));
  assert.ok(prodCsp.includes('https://www.youtube-nocookie.com'));
  assert.ok(prodCsp.includes('https://player.vimeo.com'));
  assert.ok(prodCsp.includes('https://drive.google.com'));
  assert.ok(!prodCsp.includes('supabase'));
});

test('Work hub and dynamic Project Story routing helpers parse, validate, and compute transitions safely', async () => {
  const {
    getProjectStoryId,
    getProjectStoryPath,
    isProjectStoryRoute,
    normalizeAppPath,
    normalizeRoute,
    resolveTransitionDirection,
    VOSCOMO_ROUTES,
  } = await import('./navigation');

  assert.ok('/work' in VOSCOMO_ROUTES);
  assert.equal(normalizeRoute('/work/'), '/work');
  assert.equal(normalizeRoute('/work/mot-07'), '/work');
  assert.equal(isProjectStoryRoute('/work/mot-07'), true);
  assert.equal(isProjectStoryRoute('/work/fb-abc_123/'), true);
  assert.equal(isProjectStoryRoute('/work'), false);
  assert.equal(isProjectStoryRoute('/work/../admin'), false);
  assert.equal(isProjectStoryRoute('/work/a/b'), false);
  assert.equal(getProjectStoryId('/work/mot-07'), 'mot-07');
  assert.equal(getProjectStoryId('/work/bad id!'), null);
  assert.equal(getProjectStoryPath('mot-07'), '/work/mot-07');
  assert.equal(getProjectStoryPath('../evil'), '/work');
  assert.equal(normalizeAppPath('/work/mot-07/'), '/work/mot-07');
  assert.equal(resolveTransitionDirection('/studio', '/work'), 'forward');
  assert.equal(resolveTransitionDirection('/work', '/work/mot-07'), 'forward');
  assert.equal(resolveTransitionDirection('/work/mot-07', '/work'), 'backward');
});

test('Project Story lookup finds curated and CMS-projected records and resolves related items cleanly', async () => {
  const { portfolioData } = await import('../data/portfolioData');
  const { mediaPostToPortfolioProject } = await import('./mediaPosts');
  const { collectAllPrimaryWork, findProjectStoryById, getRelatedProjects } = await import(
    './projectStories'
  );

  const curatedMatch = findProjectStoryById(portfolioData, 'mot-07');
  assert.ok(curatedMatch);
  assert.equal(curatedMatch?.division, 'videography');

  const cmsProject = mediaPostToPortfolioProject({
    id: 'cms123',
    mediaType: 'image',
    mediaUrl: 'https://example.com/studio-plate.jpg',
    storagePath: 'gallery/u/plate.jpg',
    caption: 'Editorial dusk lighting study for studio release.',
    title: 'Dusk Plate Study',
    division: 'photography',
    category: 'Editorial',
    authorUid: 'admin',
    createdAtMs: 1700000000000,
    published: true,
  });

  const merged = {
    ...portfolioData,
    photography: [cmsProject, ...portfolioData.photography],
  };

  assert.equal(findProjectStoryById(merged, 'fb-cms123')?.title, 'Dusk Plate Study');
  assert.equal(findProjectStoryById(merged, 'missing-id'), null);

  const related = getRelatedProjects(merged, curatedMatch!, 3);
  assert.equal(related.length, 3);
  assert.ok(related.every((r) => r.id !== curatedMatch!.id));

  const primary = collectAllPrimaryWork(merged);
  assert.equal(
    primary.length,
    merged.videography.filter((p) => p.published).length +
      merged.photography.filter((p) => p.published).length +
      merged.digitalDesign.filter((p) => p.published).length,
  );
});

test('Fresh-entry intro never skips via localStorage, sessionStorage, or cookies', async () => {
  const fs = await import('node:fs');
  const appSource = fs.readFileSync('src/App.tsx', 'utf8');
  const introSource = fs.readFileSync('src/components/statue-intro/StatueIntro.tsx', 'utf8');

  assert.ok(!appSource.includes('voscomo_intro_seen'));
  assert.ok(!appSource.includes('localStorage'));
  assert.ok(!appSource.includes('sessionStorage'));
  assert.ok(!introSource.includes('voscomo_intro_seen'));
  assert.ok(!introSource.includes('localStorage'));
  assert.ok(!introSource.includes('sessionStorage'));
});

test('Intro audio fade-in reaches strong presence quickly, stays continuous on mute/unmute, and StatueIntro cleans up tweens reliably', async () => {
  const fs = await import('node:fs');
  const {
    computeIntroMusicVolume,
    INTRO_MUSIC_TARGET_VOLUME,
    resolveContinuousPlaybackTime,
  } = await import('./introAudio');

  // By 150ms the fast perceptual ease-out ramp should already exceed 50% of target volume
  const earlyVol = computeIntroMusicVolume(0.15, false);
  assert.ok(
    earlyVol >= INTRO_MUSIC_TARGET_VOLUME * 0.5,
    `Expected early intro volume (${earlyVol}) >= 50% of target (${INTRO_MUSIC_TARGET_VOLUME})`,
  );

  // Continuous playback timeline: never seek when actively playing
  assert.equal(resolveContinuousPlaybackTime(12.4, 12.6, false), null);
  assert.equal(resolveContinuousPlaybackTime(8.0, 10.5, false), null);

  // Delayed gesture unlock / blocked autoplay: join at continuous position instead of 0:00
  assert.equal(resolveContinuousPlaybackTime(0, 11.2, true), 11.2);
  assert.equal(resolveContinuousPlaybackTime(0.02, 14.5, false), 14.5);

  // Externally paused and drifted behind timeline: fast-forward to match intro
  assert.equal(resolveContinuousPlaybackTime(5.0, 12.0, true), 12.0);
  // Clamped safely inside track duration
  assert.equal(resolveContinuousPlaybackTime(0, 42.0, true, 30), 29.9);
  // Very early start (< 0.25s): no unnecessary seek
  assert.equal(resolveContinuousPlaybackTime(0, 0.1, true), null);

  const introSource = fs.readFileSync('src/components/statue-intro/StatueIntro.tsx', 'utf8');
  assert.ok(introSource.includes('killAllIntroTweens'));
  assert.ok(introSource.includes("clearProps: 'clipPath'"));
  assert.ok(introSource.includes('stalledMs > 280'));
  // Ensure clicking "Enter with Sound" never calls handleReplay()
  const enterHandlerSlice = introSource.slice(
    introSource.indexOf('const handleEnterWithSound'),
    introSource.indexOf('const handleEnterWithSound') + 180,
  );
  assert.ok(!enterHandlerSlice.includes('handleReplay'));

  const audioCtxSource = fs.readFileSync('src/context/IntroAudioContext.tsx', 'utf8');
  assert.ok(audioCtxSource.includes('persistentIntroAudio'));
  assert.ok(audioCtxSource.includes('resolveContinuousPlaybackTime'));
  assert.ok(audioCtxSource.includes("addEventListener('playing'"));
  assert.ok(audioCtxSource.includes("addEventListener('timeupdate'"));
  assert.ok(audioCtxSource.includes('stop: finishTrack'));
  assert.ok(!audioCtxSource.includes("audioRef.current.src = ''"));
  assert.ok(introSource.includes('stopMusic()'));

  const appSource = fs.readFileSync('src/App.tsx', 'utf8');
  assert.ok(appSource.includes('if (!showIntro)'));
  assert.ok(appSource.includes('stopMusic()'));
});

test('Corner colour wave page transition preserves directional glide and layered lighting overlays', async () => {
  const fs = await import('node:fs');
  const transitionSource = fs.readFileSync(
    'src/components/transitions/VoscomoTransition.tsx',
    'utf8',
  );

  assert.ok(transitionSource.includes('prefers-reduced-motion'));
  assert.ok(transitionSource.includes('transformOrigin: origin'));
  assert.ok(transitionSource.includes("isForward ? '100% 100%' : '0% 100%'"));
  assert.ok(transitionSource.includes("transitionPhase !== 'exit'"));
  assert.ok(transitionSource.includes('clipPath: startClip'));
  assert.ok(
    transitionSource.includes("clearProps: 'transform,opacity,clipPath,transformOrigin,willChange'"),
  );
  assert.ok(transitionSource.includes('voscomo-wave-transition'));
  assert.ok(transitionSource.includes("mixBlendMode: 'screen'"));
  assert.ok(transitionSource.includes('cornerWaveRef'));
  assert.ok(transitionSource.includes('primaryRibbonRef'));

  const routerSource = fs.readFileSync('src/context/RouterContext.tsx', 'utf8');
  assert.ok(routerSource.includes('triggerEntranceWave'));

  const appSource = fs.readFileSync('src/App.tsx', 'utf8');
  assert.ok(appSource.includes('triggerEntranceWave()'));
});

test('Each primary destination has its own dedicated page route, zero side drawer overlay, and distinct dynamic colour theme', async () => {
  const fs = await import('node:fs');
  const { resolvePageColorTheme } = await import('./pageThemes');

  // Dedicated route normalization including spelling alias
  assert.equal(normalizeRoute('/colour-science'), '/colour-science');
  assert.equal(normalizeRoute('/color-science'), '/colour-science');
  assert.equal(normalizeRoute('/about'), '/about');
  assert.equal(resolveTransitionDirection('/', '/colour-science'), 'forward');
  assert.equal(resolveTransitionDirection('/contact', '/about'), 'backward');

  // Distinct dynamic colour themes per primary page
  const workTheme = resolvePageColorTheme('/work');
  const colourTheme = resolvePageColorTheme('/colour-science');
  const aboutTheme = resolvePageColorTheme('/about');
  const contactTheme = resolvePageColorTheme('/contact');
  const storyTheme = resolvePageColorTheme('/work', 'mot-01');
  assert.notEqual(workTheme.accent, colourTheme.accent);
  assert.notEqual(colourTheme.accent, aboutTheme.accent);
  assert.notEqual(aboutTheme.accent, contactTheme.accent);
  assert.equal(storyTheme.id, 'project-story');

  // Verify global side InquiryDrawer is removed and DynamicColorAtmosphere is restored
  const appSource = fs.readFileSync('src/App.tsx', 'utf8');
  assert.ok(!appSource.includes('<InquiryDrawer'));
  assert.ok(appSource.includes('<DynamicColorAtmosphere'));

  const navSource = fs.readFileSync('src/components/navigation/Navbar.tsx', 'utf8');
  assert.ok(navSource.includes("href: '/colour-science'"));
  assert.ok(navSource.includes("href: '/about'"));
  assert.ok(navSource.includes("href: '/contact'"));
  assert.ok(!navSource.includes('var(--page-gradient)'));
  assert.ok(!navSource.includes('voscomo-spectrum-bar'));
  assert.ok(!navSource.includes('/#colour-science'));
  assert.ok(!navSource.includes('/#about'));
  assert.ok(!navSource.includes('/#contact'));
});

test('Adaptive hardware motion profile, stationary buttons/bars, and restored dynamic atmosphere CSS hold cleanly', async () => {
  const fs = await import('node:fs');
  const {
    computeHeroParallaxY,
    computeMagneticOffset,
    computeScrollProgress,
    resolveHardwareMotionProfile,
  } = await import('./motionProfile');

  // Modern desktop enables full cinematic suite
  const desktop = resolveHardwareMotionProfile({
    prefersReducedMotion: false,
    hardwareConcurrency: 8,
    deviceMemoryGb: 8,
    isTouchOnly: false,
  });
  assert.equal(desktop.enableParallax, true);
  assert.equal(desktop.enableCursorSpotlight, true);
  assert.equal(desktop.enableAmbientAurora, true);

  // Constrained low-core/saveData device scales secondary effects smoothly
  const constrained = resolveHardwareMotionProfile({
    prefersReducedMotion: false,
    hardwareConcurrency: 2,
    saveData: true,
    isTouchOnly: true,
  });
  assert.equal(constrained.isConstrainedHardware, true);
  assert.equal(constrained.enableParallax, false);
  assert.equal(constrained.enableCursorSpotlight, false);
  assert.equal(constrained.enableAmbientAurora, false);

  // Scroll progress math clamped to [0, 1]
  assert.equal(computeScrollProgress(0, 2000, 1000), 0);
  assert.equal(computeScrollProgress(500, 2000, 1000), 0.5);
  assert.equal(computeScrollProgress(1400, 2000, 1000), 1);
  assert.equal(computeScrollProgress(100, 800, 900), 0);

  // Magnetic offsets stay bounded and weighted
  const bounded = computeMagneticOffset(1000, 1000, 0, 0, 0.2, 9);
  assert.equal(bounded.x, 9);
  assert.equal(bounded.y, 9);

  // Hero parallax stays gentle and clamped
  assert.equal(computeHeroParallaxY(-10, 26), 0);
  assert.equal(computeHeroParallaxY(100, 26), 12);
  assert.equal(computeHeroParallaxY(999, 26), 26);

  // Buttons and bars remain stationary (motion lives on page transitions & ambient atmosphere)
  const primSource = fs.readFileSync(
    'src/components/interactions/InteractivePrimitives.tsx',
    'utf8',
  );
  assert.ok(!primSource.includes('computeMagneticOffset'));
  assert.ok(!primSource.includes('active:scale-'));
  assert.ok(!primSource.includes('onMouseMove'));

  const navSource = fs.readFileSync('src/components/navigation/Navbar.tsx', 'utf8');
  assert.ok(!navSource.includes('scroll-progress-rail'));
  assert.ok(!navSource.includes('voscomo-spectrum-bar'));
  assert.ok(!navSource.includes('hover:-translate-y-0.5'));

  const cssSource = fs.readFileSync('src/index.css', 'utf8');
  assert.ok(cssSource.includes('voscomo-aurora-drift-a'));
  assert.ok(!cssSource.includes('Cormorant Garamond'));
  assert.ok(cssSource.includes('background-color: #ffffff;'));
});

test('C1 camera orbit & finale sweep velocity continuity and smooth idle breath ramp eliminate snaps', async () => {
  const {
    computeAsymmetricTurnProgress,
    computeFinaleSweepProgress,
    computeIdleBreathWeight,
    FINALE_SWEEP_MID_SEC,
    ROTATION_MID_SEC,
  } = await import('../three/rotationCurve');

  const eps = 1e-4;
  // Exact C1 derivative continuity across the 90-degree midpoint
  const rotSlopeLeft =
    (computeAsymmetricTurnProgress(ROTATION_MID_SEC) -
      computeAsymmetricTurnProgress(ROTATION_MID_SEC - eps)) /
    eps;
  const rotSlopeRight =
    (computeAsymmetricTurnProgress(ROTATION_MID_SEC + eps) -
      computeAsymmetricTurnProgress(ROTATION_MID_SEC)) /
    eps;
  assert.ok(
    Math.abs(rotSlopeLeft - rotSlopeRight) < 0.005,
    `Expected smooth C1 orbit velocity handoff: left=${rotSlopeLeft.toFixed(4)}, right=${rotSlopeRight.toFixed(4)}`,
  );

  // Exact C1 derivative continuity across the finale sweep midpoint
  const finSlopeLeft =
    (computeFinaleSweepProgress(FINALE_SWEEP_MID_SEC) -
      computeFinaleSweepProgress(FINALE_SWEEP_MID_SEC - eps)) /
    eps;
  const finSlopeRight =
    (computeFinaleSweepProgress(FINALE_SWEEP_MID_SEC + eps) -
      computeFinaleSweepProgress(FINALE_SWEEP_MID_SEC)) /
    eps;
  assert.ok(
    Math.abs(finSlopeLeft - finSlopeRight) < 0.01,
    `Expected smooth C1 finale velocity handoff: left=${finSlopeLeft.toFixed(4)}, right=${finSlopeRight.toFixed(4)}`,
  );

  // Smooth idle breath weight ramps from 0 -> 1 -> 0 without step pops
  assert.equal(computeIdleBreathWeight(0.0, 0.0), 0);
  assert.equal(computeIdleBreathWeight(0.35, 0.0), 0);
  const midRamp = computeIdleBreathWeight(0.625, 0.0);
  assert.ok(midRamp > 0.2 && midRamp < 0.8);
  assert.equal(computeIdleBreathWeight(1.0, 0.0), 1);
  assert.ok(computeIdleBreathWeight(1.0, 0.175) > 0.2 && computeIdleBreathWeight(1.0, 0.175) < 0.8);
  assert.equal(computeIdleBreathWeight(1.0, 0.4), 0);
});

test('Optional timeline and location brief fields sanitize cleanly across validation, WhatsApp, and mailto builders', async () => {
  const { buildStructuredWhatsAppBriefUrl } = await import('./contact');
  const checked = validateInquiryInput({
    name: 'Nadia O.',
    email: 'nadia@example.com',
    preferredService: 'videography',
    description: 'Two-day architectural hotel launch film and drone sequence.',
    budget: '$8,000',
    timeline: '  Q3 <2026>  ',
    location: 'Diani, <b>Kenya</b>',
    preferredMethod: 'whatsapp',
  });
  assert.equal(checked.valid, true);
  assert.equal(checked.sanitized?.timeline, 'Q3 2026');
  assert.equal(checked.sanitized?.location, 'Diani, bKenya/b');

  const waUrl = buildStructuredWhatsAppBriefUrl({
    service: 'videography',
    budget: '$8,000',
    timeline: checked.sanitized?.timeline,
    location: checked.sanitized?.location,
    name: checked.sanitized?.name,
    description: checked.sanitized?.description,
  });
  const decodedWa = decodeURIComponent(waUrl.split('?text=')[1] ?? '');
  assert.ok(decodedWa.includes('Timeline: Q3 2026'));
  assert.ok(decodedWa.includes('Location: Diani, bKenya/b'));

  const mailto = buildMailtoUrl({
    service: 'videography',
    timeline: 'Q3 2026',
    location: 'Nairobi',
  });
  assert.ok(mailto.includes('Target%20Timeline%3A%20Q3%202026'));
  assert.ok(mailto.includes('Location%3A%20Nairobi'));
});

test('Static SEO discovery files exist in public/ for Vercel static deployments', async () => {
  const fs = await import('node:fs');
  const robots = fs.readFileSync('public/robots.txt', 'utf8');
  const sitemap = fs.readFileSync('public/sitemap.xml', 'utf8');
  const manifest = JSON.parse(fs.readFileSync('public/manifest.webmanifest', 'utf8')) as {
    name?: string;
    start_url?: string;
  };

  assert.ok(robots.includes('Disallow: /admin'));
  assert.ok(robots.includes('Sitemap: https://voscomo-web.vercel.app/sitemap.xml'));
  assert.ok(sitemap.includes('https://voscomo-web.vercel.app/work'));
  assert.ok(sitemap.includes('https://voscomo-web.vercel.app/contact'));
  assert.equal(manifest.start_url, '/studio');
  assert.ok(manifest.name?.includes('VOSCOMO'));
});
