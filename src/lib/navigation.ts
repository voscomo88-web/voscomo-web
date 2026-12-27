export type VoscomoRoute =
  | '/'
  | '/studio'
  | '/work'
  | '/colour-science'
  | '/about'
  | '/motion'
  | '/still'
  | '/design'
  | '/creative-direction'
  | '/universe'
  | '/fashion'
  | '/journal'
  | '/contact'
  | '/admin';

export interface RouteMeta {
  path: VoscomoRoute;
  label: string;
  title: string;
  description: string;
  robots: 'index, follow' | 'noindex, nofollow';
  depth: number;
  divisionTheme: 'obsidian' | 'architectural' | 'editorial';
}

export const VOSCOMO_ROUTES: Record<VoscomoRoute, RouteMeta> = {
  '/': {
    path: '/',
    label: 'Home',
    title: 'VOSCOMO — V · Creative Studio, Cinema, Photo & Design',
    description:
      'Explore VOSCOMO (VOSCOMO Zweb) — high-tier cinema, video editing, elite photography, and avant-garde digital design at the official VOSCOMO website.',
    robots: 'index, follow',
    depth: 0,
    divisionTheme: 'architectural',
  },
  '/studio': {
    path: '/studio',
    label: 'Studio',
    title: 'VOSCOMO Studio — Official Website & Creative Divisions',
    description:
      'Visit the official VOSCOMO website (VOSCOMO Zweb / V): four visual divisions spanning Motion, Still photography, Digital Design, and Creative Direction.',
    robots: 'index, follow',
    depth: 0,
    divisionTheme: 'architectural',
  },
  '/work': {
    path: '/work',
    label: 'Work',
    title: 'VOSCOMO Work — Motion, Photography & Digital Design',
    description:
      'Browse the unified VOSCOMO portfolio hub across VOSCOMO Motion, VOSCOMO Photography, and VOSCOMO Digital Design with full editorial project stories.',
    robots: 'index, follow',
    depth: 1,
    divisionTheme: 'obsidian',
  },
  '/colour-science': {
    path: '/colour-science',
    label: 'Colour Science',
    title: 'VOSCOMO Colour Science — Grading & Tone Calibration',
    description:
      'Compare raw log frames against calibrated VOSCOMO colour grades with interactive before-and-after inspection across cinema, editorial, and portrait plates.',
    robots: 'index, follow',
    depth: 2,
    divisionTheme: 'obsidian',
  },
  '/about': {
    path: '/about',
    label: 'About',
    title: 'About VOSCOMO — Studio Philosophy & Creative Direction',
    description:
      'Learn about VOSCOMO, an independent visual studio led by Founder & Creative Director Ian Munene across cinema, photography, and digital design.',
    robots: 'index, follow',
    depth: 3,
    divisionTheme: 'architectural',
  },
  '/motion': {
    path: '/motion',
    label: 'Videography',
    title: 'VOSCOMO Motion — Videography, Video Editing & Cinema',
    description:
      'Watch VOSCOMO Motion cinema reels, DaVinci Resolve video editing timelines, commercial films, and architectural property films.',
    robots: 'index, follow',
    depth: 4,
    divisionTheme: 'obsidian',
  },
  '/still': {
    path: '/still',
    label: 'Photography',
    title: 'VOSCOMO Still — Editorial & Architectural Photography',
    description:
      'Explore VOSCOMO Still gallery plates featuring luxury property photography, fashion editorials, hospitality estates, and studio commercial imagery.',
    robots: 'index, follow',
    depth: 5,
    divisionTheme: 'obsidian',
  },
  '/design': {
    path: '/design',
    label: 'Digital Design',
    title: 'VOSCOMO Design — Brand Identity & Digital Design',
    description:
      'Discover VOSCOMO Design systems, visual identity posters, digital advertising key visuals, and avant-garde UI/UX experiences.',
    robots: 'index, follow',
    depth: 6,
    divisionTheme: 'architectural',
  },
  '/creative-direction': {
    path: '/creative-direction',
    label: 'Creative Direction',
    title: 'VOSCOMO Creative Direction — Concept to Execution',
    description:
      'Commission VOSCOMO Creative Direction for brand world building, moodboards, lighting bibles, and cohesive cross-division visual production.',
    robots: 'index, follow',
    depth: 7,
    divisionTheme: 'obsidian',
  },
  '/universe': {
    path: '/universe',
    label: 'Universe',
    title: 'The VOSCOMO Universe — Creative Ecosystem & Divisions',
    description:
      'Navigate the interconnected VOSCOMO Universe uniting cinema, photography, digital design, fashion, and studio publishing.',
    robots: 'index, follow',
    depth: 8,
    divisionTheme: 'obsidian',
  },
  '/fashion': {
    path: '/fashion',
    label: 'Fashion',
    title: 'VOSCOMO Fashion — Apparel Direction & Lookbooks',
    description:
      'Preview VOSCOMO Fashion apparel direction, tailored campaign portraiture, and sculptural lookbook production.',
    robots: 'index, follow',
    depth: 9,
    divisionTheme: 'editorial',
  },
  '/journal': {
    path: '/journal',
    label: 'Journal',
    title: 'VOSCOMO Journal — Process Notes & Visual Essays',
    description:
      'Read VOSCOMO Journal dispatches covering cinematography, architectural lighting, photography stories, and design principles.',
    robots: 'index, follow',
    depth: 10,
    divisionTheme: 'architectural',
  },
  '/contact': {
    path: '/contact',
    label: 'Contact',
    title: 'Contact VOSCOMO — Commission Cinema, Photo & Design',
    description:
      'Start a project with VOSCOMO Studio via WhatsApp Business or direct project brief for videography, video editing, photography, or design.',
    robots: 'index, follow',
    depth: 11,
    divisionTheme: 'obsidian',
  },
  '/admin': {
    path: '/admin',
    label: 'Studio CMS',
    title: 'VOSCOMO Studio CMS',
    description: 'Internal VOSCOMO content management workspace.',
    robots: 'noindex, nofollow',
    depth: 12,
    divisionTheme: 'obsidian',
  },
};

export const PROJECT_STORY_PREFIX = '/work/';
const SAFE_PROJECT_ID_RE = /^[a-zA-Z0-9_-]{1,80}$/;

export function getProjectStoryId(pathname: string): string | null {
  const cleaned = pathname.trim().replace(/\/+$/, '');
  if (!cleaned.startsWith(PROJECT_STORY_PREFIX)) return null;
  const rawId = cleaned.slice(PROJECT_STORY_PREFIX.length);
  if (!rawId || rawId.includes('/') || !SAFE_PROJECT_ID_RE.test(rawId)) return null;
  return rawId;
}

export function isProjectStoryRoute(pathname: string): boolean {
  return getProjectStoryId(pathname) !== null;
}

export function getProjectStoryPath(projectId: string): string {
  const cleaned = projectId.trim();
  if (!SAFE_PROJECT_ID_RE.test(cleaned)) return '/work';
  return `${PROJECT_STORY_PREFIX}${cleaned}`;
}

export function normalizeAppPath(pathname: string): string {
  const storyId = getProjectStoryId(pathname);
  if (storyId) return `${PROJECT_STORY_PREFIX}${storyId}`;
  return normalizeRoute(pathname);
}

export function normalizeRoute(pathname: string): VoscomoRoute {
  if (isProjectStoryRoute(pathname)) return '/work';
  const cleaned = pathname.trim().replace(/\/+$/, '') || '/';
  if (cleaned === '/color-science') return '/colour-science';
  if (cleaned in VOSCOMO_ROUTES) {
    return cleaned as VoscomoRoute;
  }
  return '/studio';
}

export type TransitionDirection = 'forward' | 'backward' | 'none';

/**
 * Resolves horizontal page transition direction:
 * - Moving into service/universe/project story pages from studio/home slides forward.
 * - Returning toward studio/home or /work reverses the movement.
 */
export function resolveTransitionDirection(
  fromPath: string,
  toPath: string,
): TransitionDirection {
  const fromApp = normalizeAppPath(fromPath);
  const toApp = normalizeAppPath(toPath);
  if (fromApp === toApp) return 'none';

  const fromDepth = isProjectStoryRoute(fromApp)
    ? VOSCOMO_ROUTES['/work'].depth + 1
    : VOSCOMO_ROUTES[normalizeRoute(fromApp)].depth;
  const toDepth = isProjectStoryRoute(toApp)
    ? VOSCOMO_ROUTES['/work'].depth + 1
    : VOSCOMO_ROUTES[normalizeRoute(toApp)].depth;

  if (fromDepth === toDepth) return 'forward';
  return toDepth > fromDepth ? 'forward' : 'backward';
}
