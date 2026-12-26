import type { DivisionKey, PortfolioProject } from '../data/portfolioData';
import type { ServiceInquiryType } from './contact';
import type { VoscomoRoute } from './navigation';

export interface DivisionMeta {
  key: DivisionKey;
  index: string;
  title: string;
  shortLabel: string;
  subtitle: string;
  route: VoscomoRoute;
  inquiryService: ServiceInquiryType;
}

export const WORK_DIVISION_META: Record<DivisionKey, DivisionMeta> = {
  videography: {
    key: 'videography',
    index: '01',
    title: 'VOSCOMO Motion',
    shortLabel: 'Motion',
    subtitle: 'Videography, commercial productions, business adverts, and visual storytelling.',
    route: '/motion',
    inquiryService: 'videography',
  },
  photography: {
    key: 'photography',
    index: '02',
    title: 'VOSCOMO Photography',
    shortLabel: 'Photography',
    subtitle: 'Portrait, architecture, business, hospitality, and editorial imagery.',
    route: '/still',
    inquiryService: 'photography',
  },
  digitalDesign: {
    key: 'digitalDesign',
    index: '03',
    title: 'VOSCOMO Digital Design',
    shortLabel: 'Digital Design',
    subtitle: 'Digital artwork, promotional graphics, brand visuals, and creative design.',
    route: '/design',
    inquiryService: 'digital-design',
  },
  creativeDirection: {
    key: 'creativeDirection',
    index: '04',
    title: 'VOSCOMO Creative Direction',
    shortLabel: 'Direction',
    subtitle: 'Cohesive visual systems, moodboards, lighting direction, and brand campaigns.',
    route: '/creative-direction',
    inquiryService: 'creative-direction',
  },
};

export function findProjectStoryById(
  projectsByDivision: Record<DivisionKey, PortfolioProject[]>,
  projectId: string | null | undefined,
): PortfolioProject | null {
  if (!projectId) return null;
  const divisions: DivisionKey[] = [
    'videography',
    'photography',
    'digitalDesign',
    'creativeDirection',
  ];
  for (const division of divisions) {
    const match = projectsByDivision[division]?.find((item) => item.id === projectId);
    if (match) return match;
  }
  return null;
}

export function getRelatedProjects(
  projectsByDivision: Record<DivisionKey, PortfolioProject[]>,
  current: PortfolioProject,
  limit: number = 3,
): PortfolioProject[] {
  const pool = projectsByDivision[current.division] ?? [];
  return pool.filter((item) => item.id !== current.id && item.published !== false).slice(0, limit);
}

export function collectAllPrimaryWork(
  projectsByDivision: Record<DivisionKey, PortfolioProject[]>,
): PortfolioProject[] {
  return [
    ...(projectsByDivision.videography ?? []),
    ...(projectsByDivision.photography ?? []),
    ...(projectsByDivision.digitalDesign ?? []),
  ].filter((item) => item.published !== false);
}
