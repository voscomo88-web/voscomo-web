import type { DivisionKey, PortfolioProject } from '../data/portfolioData';
import { sanitizeHttpsMediaUrl, sanitizePlainText } from './validation';

export type MediaType = 'image' | 'video';

export interface MediaPost {
  id: string;
  mediaType: MediaType;
  mediaUrl: string;
  storagePath: string;
  caption: string;
  title?: string;
  division: DivisionKey;
  category: string;
  aspect?: 'landscape' | 'portrait' | 'square';
  authorUid: string;
  authorEmail?: string;
  createdAtMs: number;
  published: boolean;
}

export const MEDIA_COLLECTION = 'mediaPosts';
export const MAX_IMAGE_BYTES = 20 * 1024 * 1024; // 20 MB
export const MAX_VIDEO_BYTES = 150 * 1024 * 1024; // 150 MB

export const DIVISION_DEFAULT_CATEGORIES: Record<DivisionKey, string[]> = {
  photography: ['Editorial', 'Luxury Property', 'Hospitality & Estates', 'Commercial'],
  videography: [
    'Commercial Films',
    'Video Editing',
    'Luxury Properties',
    'Brand Films',
    'Corporate Productions',
    'Creative Films',
    'Selected Occasions',
  ],
  digitalDesign: [
    'Visual Identity',
    'Digital Advertising',
    'Graphic Design',
    'Brand Applications',
    'Editorial Layouts',
    'UI/UX Concepts',
  ],
  creativeDirection: ['Brand World Building', 'Visual Thesis', 'Production Art Direction'],
};

export interface FileValidationResult {
  valid: boolean;
  mediaType?: MediaType;
  error?: string;
}

const SAFE_IMAGE_MIMES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/avif',
  'image/gif',
]);
const SAFE_VIDEO_MIMES = new Set([
  'video/mp4',
  'video/quicktime',
  'video/webm',
  'video/x-m4v',
]);
const SAFE_IMAGE_EXTS = new Set(['jpg', 'jpeg', 'png', 'webp', 'avif', 'gif']);
const SAFE_VIDEO_EXTS = new Set(['mp4', 'mov', 'webm', 'm4v']);

export function validateMediaUploadFile(file: {
  type: string;
  size: number;
  name: string;
}): FileValidationResult {
  const mime = (file.type || '').toLowerCase().trim();
  const ext = file.name.split('.').pop()?.toLowerCase() ?? '';

  if (mime === 'image/svg+xml' || ext === 'svg') {
    return {
      valid: false,
      error: 'SVG files are not permitted for security reasons. Please upload JPG, PNG, WebP, AVIF, or GIF.',
    };
  }

  const isImage = mime ? SAFE_IMAGE_MIMES.has(mime) : SAFE_IMAGE_EXTS.has(ext);
  const isVideo = mime ? SAFE_VIDEO_MIMES.has(mime) : SAFE_VIDEO_EXTS.has(ext);

  if (!isImage && !isVideo) {
    return {
      valid: false,
      error: 'Please select a valid photo (JPG, PNG, WebP, AVIF, GIF) or video (MP4, MOV, WebM, M4V) file.',
    };
  }

  if (file.size <= 0) {
    return { valid: false, error: 'Selected file appears to be empty.' };
  }

  if (isImage && file.size > MAX_IMAGE_BYTES) {
    return {
      valid: false,
      error: 'Images must be 20 MB or smaller.',
    };
  }

  if (isVideo && file.size > MAX_VIDEO_BYTES) {
    return {
      valid: false,
      error: 'Videos must be 150 MB or smaller.',
    };
  }

  return {
    valid: true,
    mediaType: isVideo ? 'video' : 'image',
  };
}

export function validateMediaCaption(rawCaption: string): {
  valid: boolean;
  sanitized: string;
  error?: string;
} {
  const sanitized = sanitizePlainText(rawCaption, 1500);
  if (sanitized.length < 2) {
    return {
      valid: false,
      sanitized,
      error: 'Please enter a short caption (at least 2 characters).',
    };
  }
  return { valid: true, sanitized };
}

export function buildStorageObjectPath(
  uid: string,
  fileName: string,
  nowMs: number = Date.now(),
): string {
  const cleanUid = uid.replace(/[^a-zA-Z0-9_-]/g, '') || 'admin';
  const cleanBase =
    fileName
      .toLowerCase()
      .replace(/[^a-z0-9._-]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 80) || 'media-upload';
  return `gallery/${cleanUid}/${nowMs}_${cleanBase}`;
}

export function sortMediaPostsNewestFirst(posts: MediaPost[]): MediaPost[] {
  return [...posts].sort((a, b) => b.createdAtMs - a.createdAtMs);
}

export function mediaPostToPortfolioProject(post: MediaPost): PortfolioProject {
  const cleanCaption = sanitizePlainText(post.caption, 1500);
  const safeMediaUrl = sanitizeHttpsMediaUrl(post.mediaUrl);
  const derivedTitle =
    sanitizePlainText(post.title, 120) ||
    (cleanCaption.length > 68 ? `${cleanCaption.slice(0, 65)}...` : cleanCaption) ||
    'VOSCOMO Studio Upload';

  const year = post.createdAtMs
    ? String(new Date(post.createdAtMs).getFullYear())
    : String(new Date().getFullYear());

  return {
    id: `fb-${post.id}`,
    division: post.division,
    title: derivedTitle,
    category: post.category || DIVISION_DEFAULT_CATEGORIES[post.division][0],
    year,
    isConcept: false,
    published: post.published,
    description: cleanCaption,
    services: [post.mediaType === 'video' ? 'VOSCOMO Motion' : 'VOSCOMO Still'],
    directionNotes: cleanCaption,
    imageUrl: post.mediaType === 'image' ? safeMediaUrl : '',
    videoUrl: post.mediaType === 'video' && safeMediaUrl ? safeMediaUrl : undefined,
    aspect: post.aspect ?? 'landscape',
  };
}
