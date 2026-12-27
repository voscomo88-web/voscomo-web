import type { VoscomoRoute } from './navigation';

export interface PageColorTheme {
  id: string;
  accent: string;
  accent2: string;
  accent3: string;
  /** Subtle RGBA glows used for ambient drifting atmosphere and corner-wave lighting */
  glow1: string;
  glow2: string;
  glow3: string;
  /** High-energy linear gradient used for the hairline edge bar and dynamic wave crests */
  gradient: string;
  label: string;
}

const DEFAULT_THEME: PageColorTheme = {
  id: 'flagship',
  accent: '#FF4D00',
  accent2: '#FF9E00',
  accent3: '#FF2E7E',
  glow1: 'rgba(255, 77, 0, 0.28)',
  glow2: 'rgba(255, 158, 0, 0.22)',
  glow3: 'rgba(255, 46, 126, 0.2)',
  gradient: 'linear-gradient(90deg, #FF4D00 0%, #FF9E00 45%, #FF2E7E 78%, #7B2FFF 100%)',
  label: 'Flagship Spectrum',
};

export const PAGE_COLOR_THEMES: Record<VoscomoRoute, PageColorTheme> = {
  '/': DEFAULT_THEME,
  '/studio': DEFAULT_THEME,
  '/work': {
    id: 'work',
    accent: '#FF4D00',
    accent2: '#FF2E7E',
    accent3: '#7B2FFF',
    glow1: 'rgba(255, 77, 0, 0.3)',
    glow2: 'rgba(255, 46, 126, 0.26)',
    glow3: 'rgba(123, 47, 255, 0.24)',
    gradient: 'linear-gradient(90deg, #FF4D00 0%, #FF2E7E 48%, #7B2FFF 100%)',
    label: 'Cinema Prism',
  },
  '/colour-science': {
    id: 'colour-science',
    accent: '#00D4FF',
    accent2: '#FF2E7E',
    accent3: '#FFB800',
    glow1: 'rgba(0, 212, 255, 0.32)',
    glow2: 'rgba(255, 46, 126, 0.26)',
    glow3: 'rgba(255, 184, 0, 0.24)',
    gradient: 'linear-gradient(90deg, #00D4FF 0%, #7B2FFF 32%, #FF2E7E 64%, #FFB800 100%)',
    label: 'Prismatic Lab',
  },
  '/about': {
    id: 'about',
    accent: '#FF6B2B',
    accent2: '#F5A623',
    accent3: '#E11D74',
    glow1: 'rgba(255, 107, 43, 0.26)',
    glow2: 'rgba(245, 166, 35, 0.22)',
    glow3: 'rgba(225, 29, 116, 0.18)',
    gradient: 'linear-gradient(90deg, #FF6B2B 0%, #F5A623 52%, #E11D74 100%)',
    label: 'Sculptural Amber',
  },
  '/contact': {
    id: 'contact',
    accent: '#FF4D00',
    accent2: '#FF3366',
    accent3: '#FFAA00',
    glow1: 'rgba(255, 77, 0, 0.3)',
    glow2: 'rgba(255, 51, 102, 0.24)',
    glow3: 'rgba(255, 170, 0, 0.22)',
    gradient: 'linear-gradient(90deg, #FF4D00 0%, #FF3366 50%, #FFAA00 100%)',
    label: 'Studio Pulse',
  },
  '/motion': {
    id: 'motion',
    accent: '#FF4D00',
    accent2: '#E6004C',
    accent3: '#FF8C00',
    glow1: 'rgba(255, 77, 0, 0.34)',
    glow2: 'rgba(230, 0, 76, 0.26)',
    glow3: 'rgba(255, 140, 0, 0.22)',
    gradient: 'linear-gradient(90deg, #FF8C00 0%, #FF4D00 45%, #E6004C 100%)',
    label: 'Cinema Flame',
  },
  '/still': {
    id: 'still',
    accent: '#00D4FF',
    accent2: '#00C896',
    accent3: '#FFB800',
    glow1: 'rgba(0, 212, 255, 0.28)',
    glow2: 'rgba(0, 200, 150, 0.22)',
    glow3: 'rgba(255, 184, 0, 0.18)',
    gradient: 'linear-gradient(90deg, #00C896 0%, #00D4FF 52%, #FFB800 100%)',
    label: 'Silver Cyan',
  },
  '/design': {
    id: 'design',
    accent: '#7B2FFF',
    accent2: '#2E6EFF',
    accent3: '#FF2E7E',
    glow1: 'rgba(123, 47, 255, 0.3)',
    glow2: 'rgba(46, 110, 255, 0.24)',
    glow3: 'rgba(255, 46, 126, 0.22)',
    gradient: 'linear-gradient(90deg, #2E6EFF 0%, #7B2FFF 50%, #FF2E7E 100%)',
    label: 'Digital Ultraviolet',
  },
  '/creative-direction': {
    id: 'creative-direction',
    accent: '#FF9E00',
    accent2: '#8B5CF6',
    accent3: '#FF3B5C',
    glow1: 'rgba(255, 158, 0, 0.28)',
    glow2: 'rgba(139, 92, 246, 0.24)',
    glow3: 'rgba(255, 59, 92, 0.22)',
    gradient: 'linear-gradient(90deg, #FF9E00 0%, #FF3B5C 50%, #8B5CF6 100%)',
    label: 'Director Amber',
  },
  '/universe': {
    id: 'universe',
    accent: '#00D4FF',
    accent2: '#7B2FFF',
    accent3: '#FF4D00',
    glow1: 'rgba(0, 212, 255, 0.3)',
    glow2: 'rgba(123, 47, 255, 0.26)',
    glow3: 'rgba(255, 77, 0, 0.22)',
    gradient: 'linear-gradient(90deg, #00D4FF 0%, #7B2FFF 38%, #FF2E7E 70%, #FF4D00 100%)',
    label: 'Full Aurora',
  },
  '/fashion': {
    id: 'fashion',
    accent: '#FF3D7F',
    accent2: '#F59E0B',
    accent3: '#9333EA',
    glow1: 'rgba(255, 61, 127, 0.28)',
    glow2: 'rgba(245, 158, 11, 0.2)',
    glow3: 'rgba(147, 51, 234, 0.22)',
    gradient: 'linear-gradient(90deg, #FF3D7F 0%, #F59E0B 50%, #9333EA 100%)',
    label: 'Editorial Rose',
  },
  '/journal': {
    id: 'journal',
    accent: '#FF5A1F',
    accent2: '#0EA5E9',
    accent3: '#F59E0B',
    glow1: 'rgba(255, 90, 31, 0.22)',
    glow2: 'rgba(14, 165, 233, 0.18)',
    glow3: 'rgba(245, 158, 11, 0.18)',
    gradient: 'linear-gradient(90deg, #FF5A1F 0%, #F59E0B 50%, #0EA5E9 100%)',
    label: 'Ink & Copper',
  },
  '/admin': {
    id: 'admin',
    accent: '#FF4D00',
    accent2: '#00D4FF',
    accent3: '#64748B',
    glow1: 'rgba(255, 77, 0, 0.2)',
    glow2: 'rgba(0, 212, 255, 0.16)',
    glow3: 'rgba(100, 116, 139, 0.18)',
    gradient: 'linear-gradient(90deg, #FF4D00 0%, #00D4FF 100%)',
    label: 'Studio Control',
  },
};

export const PROJECT_STORY_THEME: PageColorTheme = {
  id: 'project-story',
  accent: '#7B2FFF',
  accent2: '#00D4FF',
  accent3: '#FF4D00',
  glow1: 'rgba(123, 47, 255, 0.3)',
  glow2: 'rgba(0, 212, 255, 0.24)',
  glow3: 'rgba(255, 77, 0, 0.24)',
  gradient: 'linear-gradient(90deg, #7B2FFF 0%, #00D4FF 48%, #FF4D00 100%)',
  label: 'Story Spotlight',
};

export function resolvePageColorTheme(
  route: VoscomoRoute,
  projectStoryId?: string | null,
): PageColorTheme {
  if (projectStoryId) return PROJECT_STORY_THEME;
  return PAGE_COLOR_THEMES[route] ?? DEFAULT_THEME;
}
