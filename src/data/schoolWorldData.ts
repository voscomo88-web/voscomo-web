export type SchoolWorldCategory = 'all' | 'photos' | 'videos' | 'design';

export interface SchoolWorldPhoto {
  id: string;
  category: 'photos';
  title: string;
  caption: string;
  /** Full-resolution image path used for direct one-tap downloads and fullscreen lightbox. */
  imageUrl: string;
  /** Lightweight web thumbnail used in the responsive gallery grid for fast mobile loads. */
  thumbnailUrl: string;
  downloadFilename: string;
  resolutionLabel: string;
  year: string;
}

export interface SchoolWorldVideo {
  id: string;
  category: 'videos';
  title: string;
  caption: string;
  /** Local path (e.g. /videos/school-world/reel.mp4) or direct HTTPS video URL. */
  videoUrl: string;
  posterUrl?: string;
  downloadFilename: string;
  duration?: string;
  year: string;
}

export interface SchoolWorldDesign {
  id: string;
  category: 'design';
  title: string;
  caption: string;
  imageUrl: string;
  thumbnailUrl?: string;
  downloadFilename: string;
  formatLabel?: string;
  year: string;
}

export const SCHOOL_WORLD_PHOTOS: SchoolWorldPhoto[] = [
  {
    id: 'sw-photo-01',
    category: 'photos',
    title: 'Canopy Portrait I',
    caption: 'Solo vertical portrait framed beneath the school woodland trees.',
    imageUrl: '/images/school-world/school-world-01.jpg',
    thumbnailUrl: '/images/school-world/thumbs/school-world-01.jpg',
    downloadFilename: 'voscomo-school-world-01.jpg',
    resolutionLabel: '2305 × 4096 · JPG',
    year: '2026',
  },
  {
    id: 'sw-photo-02',
    category: 'photos',
    title: 'Lunch Break in the Trees',
    caption: 'Candid group moment sharing lunch outdoors in green school sweaters.',
    imageUrl: '/images/school-world/school-world-02.jpg',
    thumbnailUrl: '/images/school-world/thumbs/school-world-02.jpg',
    downloadFilename: 'voscomo-school-world-02.jpg',
    resolutionLabel: '1151 × 2048 · JPG',
    year: '2026',
  },
  {
    id: 'sw-photo-03',
    category: 'photos',
    title: 'Classroom Energy',
    caption: 'Close foreground perspective shot inside the school classroom.',
    imageUrl: '/images/school-world/school-world-03.jpg',
    thumbnailUrl: '/images/school-world/thumbs/school-world-03.jpg',
    downloadFilename: 'voscomo-school-world-03.jpg',
    resolutionLabel: '2305 × 4096 · JPG',
    year: '2026',
  },
  {
    id: 'sw-photo-04',
    category: 'photos',
    title: 'Spiderweb Beanie Portrait',
    caption: 'High-contrast woodland portrait in a white tank and black-and-red beanie.',
    imageUrl: '/images/school-world/school-world-04.jpg',
    thumbnailUrl: '/images/school-world/thumbs/school-world-04.jpg',
    downloadFilename: 'voscomo-school-world-04.jpg',
    resolutionLabel: '2305 × 4096 · JPG',
    year: '2026',
  },
  {
    id: 'sw-photo-05',
    category: 'photos',
    title: 'The Crew — Woodland Frame',
    caption: 'Four friends lined up beneath the canopy in green school jackets and streetwear.',
    imageUrl: '/images/school-world/school-world-05.jpg',
    thumbnailUrl: '/images/school-world/thumbs/school-world-05.jpg',
    downloadFilename: 'voscomo-school-world-05.jpg',
    resolutionLabel: '2305 × 4096 · JPG',
    year: '2026',
  },
  {
    id: 'sw-photo-06',
    category: 'photos',
    title: 'After-Hours Trio',
    caption: 'Three students standing tall along the sun-dappled forest path.',
    imageUrl: '/images/school-world/school-world-06.jpg',
    thumbnailUrl: '/images/school-world/thumbs/school-world-06.jpg',
    downloadFilename: 'voscomo-school-world-06.jpg',
    resolutionLabel: '2305 × 4096 · JPG',
    year: '2026',
  },
  {
    id: 'sw-photo-07',
    category: 'photos',
    title: 'Brothers Under the Canopy',
    caption: 'Tightly framed trio shot in natural afternoon light through the trees.',
    imageUrl: '/images/school-world/school-world-07.jpg',
    thumbnailUrl: '/images/school-world/thumbs/school-world-07.jpg',
    downloadFilename: 'voscomo-school-world-07.jpg',
    resolutionLabel: '2305 × 4096 · JPG',
    year: '2026',
  },
  {
    id: 'sw-photo-08',
    category: 'photos',
    title: 'Uniform & Tie Study',
    caption: 'Crisp white school shirt, blue striped tie, and mask framed against tall trunks.',
    imageUrl: '/images/school-world/school-world-08.jpg',
    thumbnailUrl: '/images/school-world/thumbs/school-world-08.jpg',
    downloadFilename: 'voscomo-school-world-08.jpg',
    resolutionLabel: '2305 × 4096 · JPG',
    year: '2026',
  },
];

/**
 * Add School World video entries here (save MP4 files under public/videos/school-world/
 * or provide direct HTTPS video URLs). Each entry renders an embedded player and a
 * direct one-tap "Download Video" button automatically.
 */
export const SCHOOL_WORLD_VIDEOS: SchoolWorldVideo[] = [];

/**
 * Add School World digital design entries here (posters, flyers, social graphics,
 * artwork stored under public/images/school-world/design/). Each entry renders a
 * preview card with a direct one-tap "Download" button automatically.
 */
export const SCHOOL_WORLD_DESIGNS: SchoolWorldDesign[] = [];

export function getSchoolWorldCounts(
  photos: SchoolWorldPhoto[] = SCHOOL_WORLD_PHOTOS,
  videos: SchoolWorldVideo[] = SCHOOL_WORLD_VIDEOS,
  designs: SchoolWorldDesign[] = SCHOOL_WORLD_DESIGNS,
): Record<SchoolWorldCategory, number> {
  return {
    all: photos.length + videos.length + designs.length,
    photos: photos.length,
    videos: videos.length,
    design: designs.length,
  };
}

export function shouldShowSchoolWorldSection(
  activeCategory: SchoolWorldCategory,
  section: Exclude<SchoolWorldCategory, 'all'>,
): boolean {
  return activeCategory === 'all' || activeCategory === section;
}
