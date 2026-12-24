export type VoscomoRoute =
  | '/'
  | '/studio'
  | '/motion'
  | '/still'
  | '/design'
  | '/creative-direction'
  | '/universe'
  | '/fashion'
  | '/journal'
  | '/school-world'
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
  '/motion': {
    path: '/motion',
    label: 'Videography',
    title: 'VOSCOMO Motion — Videography, Video Editing & Cinema',
    description:
      'Watch VOSCOMO Motion cinema reels, DaVinci Resolve video editing timelines, commercial films, and architectural property films.',
    robots: 'index, follow',
    depth: 1,
    divisionTheme: 'obsidian',
  },
  '/still': {
    path: '/still',
    label: 'Photography',
    title: 'VOSCOMO Still — Editorial & Architectural Photography',
    description:
      'Explore VOSCOMO Still gallery plates featuring luxury property photography, fashion editorials, hospitality estates, and studio commercial imagery.',
    robots: 'index, follow',
    depth: 2,
    divisionTheme: 'obsidian',
  },
  '/design': {
    path: '/design',
    label: 'Digital Design',
    title: 'VOSCOMO Design — Brand Identity & Digital Design',
    description:
      'Discover VOSCOMO Design systems, visual identity posters, digital advertising key visuals, and avant-garde UI/UX experiences.',
    robots: 'index, follow',
    depth: 3,
    divisionTheme: 'architectural',
  },
  '/creative-direction': {
    path: '/creative-direction',
    label: 'Creative Direction',
    title: 'VOSCOMO Creative Direction — Concept to Execution',
    description:
      'Commission VOSCOMO Creative Direction for brand world building, moodboards, lighting bibles, and cohesive cross-division visual production.',
    robots: 'index, follow',
    depth: 4,
    divisionTheme: 'obsidian',
  },
  '/universe': {
    path: '/universe',
    label: 'Universe',
    title: 'The VOSCOMO Universe — Creative Ecosystem & Divisions',
    description:
      'Navigate the interconnected VOSCOMO Universe uniting cinema, photography, digital design, fashion, and studio publishing.',
    robots: 'index, follow',
    depth: 5,
    divisionTheme: 'obsidian',
  },
  '/fashion': {
    path: '/fashion',
    label: 'Fashion',
    title: 'VOSCOMO Fashion — Apparel Direction & Lookbooks',
    description:
      'Preview VOSCOMO Fashion apparel direction, tailored campaign portraiture, and sculptural lookbook production.',
    robots: 'index, follow',
    depth: 6,
    divisionTheme: 'editorial',
  },
  '/journal': {
    path: '/journal',
    label: 'Journal',
    title: 'VOSCOMO Journal — Process Notes & Visual Essays',
    description:
      'Read VOSCOMO Journal dispatches covering cinematography, architectural lighting, photography stories, and design principles.',
    robots: 'index, follow',
    depth: 7,
    divisionTheme: 'architectural',
  },
  '/school-world': {
    path: '/school-world',
    label: 'School World',
    title: 'VOSCOMO School World — Photos, Videos & Digital Design',
    description:
      'Browse and directly download full-resolution School World photography, school videos, and digital design artwork from VOSCOMO.',
    robots: 'index, follow',
    depth: 8,
    divisionTheme: 'obsidian',
  },
  '/contact': {
    path: '/contact',
    label: 'Contact',
    title: 'Contact VOSCOMO — Commission Cinema, Photo & Design',
    description:
      'Start a project with VOSCOMO Studio via WhatsApp Business or direct project brief for videography, video editing, photography, or design.',
    robots: 'index, follow',
    depth: 9,
    divisionTheme: 'architectural',
  },
  '/admin': {
    path: '/admin',
    label: 'Studio CMS',
    title: 'VOSCOMO Studio CMS',
    description: 'Internal VOSCOMO content management workspace.',
    robots: 'noindex, nofollow',
    depth: 10,
    divisionTheme: 'obsidian',
  },
};

export function normalizeRoute(pathname: string): VoscomoRoute {
  const cleaned = pathname.trim().replace(/\/+$/, '') || '/';
  if (cleaned in VOSCOMO_ROUTES) {
    return cleaned as VoscomoRoute;
  }
  return '/studio';
}

export type TransitionDirection = 'forward' | 'backward' | 'none';

/**
 * Resolves horizontal page transition direction:
 * - Moving into service/universe pages from studio/home slides forward (new page enters from right).
 * - Returning toward studio/home reverses the movement (new page enters from left).
 */
export function resolveTransitionDirection(
  fromPath: string,
  toPath: string,
): TransitionDirection {
  const from = normalizeRoute(fromPath);
  const to = normalizeRoute(toPath);
  if (from === to) return 'none';

  const fromDepth = VOSCOMO_ROUTES[from].depth;
  const toDepth = VOSCOMO_ROUTES[to].depth;

  if (fromDepth === toDepth) return 'forward';
  return toDepth > fromDepth ? 'forward' : 'backward';
}
