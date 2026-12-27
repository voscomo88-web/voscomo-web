import type { VoscomoRoute } from './navigation';

export interface PageColorTheme {
  id: string;
  label: string;
  /** Primary accent hex for labels, icons, borders, and highlights */
  accent: string;
  /** Secondary harmonious accent hex for corner colour waves and ribbons */
  secondary: string;
  /** Tertiary spectral highlight hex */
  tertiary: string;
  /** Dynamic CSS linear-gradient used on primary page accents & buttons */
  gradient: string;
  /** Subtle radial ambient glow tint on the page surface */
  glow: string;
}

const FLAGSHIP_THEME: PageColorTheme = {
  id: 'flagship',
  label: 'Ember & Solar Gold',
  accent: '#FF4D00',
  secondary: '#FF8C00',
  tertiary: '#FFD000',
  gradient: 'linear-gradient(110deg, #FF4D00 0%, #FF7A00 55%, #D94E1F 100%)',
  glow: 'rgba(255, 77, 0, 0.24)',
};

export const PAGE_COLOR_THEMES: Record<VoscomoRoute, PageColorTheme> = {
  '/': FLAGSHIP_THEME,
  '/studio': FLAGSHIP_THEME,
  '/work': {
    id: 'work',
    label: 'Cobalt & Cyan',
    accent: '#2B7FFF',
    secondary: '#00D4FF',
    tertiary: '#7C4DFF',
    gradient: 'linear-gradient(110deg, #2B7FFF 0%, #00B8FF 55%, #6A4BFF 100%)',
    glow: 'rgba(43, 127, 255, 0.24)',
  },
  '/colour-science': {
    id: 'colour-science',
    label: 'Prism Violet & Rose',
    accent: '#A855F7',
    secondary: '#EC4899',
    tertiary: '#38BDF8',
    gradient: 'linear-gradient(110deg, #A855F7 0%, #EC4899 55%, #38BDF8 100%)',
    glow: 'rgba(168, 85, 247, 0.24)',
  },
  '/about': {
    id: 'about',
    label: 'Emerald & Warm Gold',
    accent: '#10B981',
    secondary: '#F59E0B',
    tertiary: '#34D399',
    gradient: 'linear-gradient(110deg, #10B981 0%, #14B8A6 55%, #F59E0B 100%)',
    glow: 'rgba(16, 185, 129, 0.22)',
  },
  '/contact': {
    id: 'contact',
    label: 'Burnt Amber & Crimson',
    accent: '#FF4D00',
    secondary: '#F43F5E',
    tertiary: '#FB923C',
    gradient: 'linear-gradient(110deg, #FF4D00 0%, #F43F5E 60%, #FB923C 100%)',
    glow: 'rgba(255, 77, 0, 0.25)',
  },
  '/motion': {
    id: 'motion',
    label: 'Cinema Ember & Amber',
    accent: '#FF4D00',
    secondary: '#FF2E63',
    tertiary: '#FFAA00',
    gradient: 'linear-gradient(110deg, #FF4D00 0%, #FF2E63 55%, #FFAA00 100%)',
    glow: 'rgba(255, 77, 0, 0.26)',
  },
  '/still': {
    id: 'still',
    label: 'Cyan & Glacial Silver',
    accent: '#06B6D4',
    secondary: '#3B82F6',
    tertiary: '#A5F3FC',
    gradient: 'linear-gradient(110deg, #06B6D4 0%, #3B82F6 60%, #67E8F9 100%)',
    glow: 'rgba(6, 182, 212, 0.22)',
  },
  '/design': {
    id: 'design',
    label: 'Electric Indigo & Magenta',
    accent: '#6366F1',
    secondary: '#D946EF',
    tertiary: '#38BDF8',
    gradient: 'linear-gradient(110deg, #6366F1 0%, #D946EF 55%, #38BDF8 100%)',
    glow: 'rgba(99, 102, 241, 0.25)',
  },
  '/creative-direction': {
    id: 'creative-direction',
    label: 'Imperial Gold & Emerald',
    accent: '#EAB308',
    secondary: '#10B981',
    tertiary: '#F97316',
    gradient: 'linear-gradient(110deg, #EAB308 0%, #F97316 55%, #10B981 100%)',
    glow: 'rgba(234, 179, 8, 0.22)',
  },
  '/universe': {
    id: 'universe',
    label: 'Spectrum Archive',
    accent: '#3B82F6',
    secondary: '#FF4D00',
    tertiary: '#A855F7',
    gradient: 'linear-gradient(110deg, #3B82F6 0%, #A855F7 50%, #FF4D00 100%)',
    glow: 'rgba(59, 130, 246, 0.24)',
  },
  '/fashion': {
    id: 'fashion',
    label: 'Crimson Rose & Gold',
    accent: '#F43F5E',
    secondary: '#FB7185',
    tertiary: '#F59E0B',
    gradient: 'linear-gradient(110deg, #F43F5E 0%, #E11D48 55%, #F59E0B 100%)',
    glow: 'rgba(244, 63, 94, 0.24)',
  },
  '/journal': {
    id: 'journal',
    label: 'Warm Amber & Teal',
    accent: '#F59E0B',
    secondary: '#14B8A6',
    tertiary: '#FF4D00',
    gradient: 'linear-gradient(110deg, #F59E0B 0%, #FF4D00 55%, #14B8A6 100%)',
    glow: 'rgba(245, 158, 11, 0.22)',
  },
  '/admin': {
    id: 'admin',
    label: 'Studio Control',
    accent: '#FF4D00',
    secondary: '#D94E1F',
    tertiary: '#EAEAEA',
    gradient: 'linear-gradient(110deg, #FF4D00 0%, #D94E1F 100%)',
    glow: 'rgba(255, 77, 0, 0.2)',
  },
};

export const PROJECT_STORY_THEME: PageColorTheme = {
  id: 'project-story',
  label: 'Story Prism',
  accent: '#FF4D00',
  secondary: '#A855F7',
  tertiary: '#00D4FF',
  gradient: 'linear-gradient(110deg, #FF4D00 0%, #EC4899 55%, #00D4FF 100%)',
  glow: 'rgba(255, 77, 0, 0.22)',
};

export function resolvePageColorTheme(
  route: VoscomoRoute,
  projectStoryId?: string | null,
): PageColorTheme {
  if (projectStoryId) return PROJECT_STORY_THEME;
  return PAGE_COLOR_THEMES[route] ?? FLAGSHIP_THEME;
}
