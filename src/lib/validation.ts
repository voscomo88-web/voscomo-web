import type { ServiceInquiryType } from './contact';

export type PreferredContactMethod = 'email' | 'whatsapp' | 'either';

export interface InquirySubmission {
  name: string;
  email: string;
  preferredService: ServiceInquiryType;
  description: string;
  budget?: string;
  timeline?: string;
  location?: string;
  preferredMethod: PreferredContactMethod;
  companyWebsite?: string; // Honeypot field (must remain empty)
}

export interface ValidationResult<T> {
  valid: boolean;
  errors: Record<string, string>;
  sanitized?: T;
}

const VALID_SERVICES: ReadonlySet<ServiceInquiryType> = new Set([
  'videography',
  'photography',
  'digital-design',
  'creative-direction',
  'general',
]);

const VALID_METHODS: ReadonlySet<PreferredContactMethod> = new Set([
  'email',
  'whatsapp',
  'either',
]);

export function sanitizePlainText(input: unknown, maxLength = 2000): string {
  if (typeof input !== 'string') return '';
  // Strip control chars and angle brackets to ensure clean plain-text storage
  return input
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/[<>]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLength);
}

export function isValidEmailAddress(email: string): boolean {
  if (!email || email.length > 254) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
}

export function validateInquiryInput(raw: unknown): ValidationResult<InquirySubmission> {
  const errors: Record<string, string> = {};
  if (!raw || typeof raw !== 'object') {
    return { valid: false, errors: { form: 'Invalid inquiry payload.' } };
  }

  const record = raw as Record<string, unknown>;

  // Honeypot spam trap
  if (typeof record.companyWebsite === 'string' && record.companyWebsite.trim().length > 0) {
    return { valid: false, errors: { form: 'Submission rejected.' } };
  }

  const name = sanitizePlainText(record.name, 120);
  const email = sanitizePlainText(record.email, 254).toLowerCase();
  const description = sanitizePlainText(record.description, 2500);
  const budget = sanitizePlainText(record.budget, 80);
  const timeline = sanitizePlainText(record.timeline, 100);
  const location = sanitizePlainText(record.location, 120);

  const preferredService =
    typeof record.preferredService === 'string' &&
    VALID_SERVICES.has(record.preferredService as ServiceInquiryType)
      ? (record.preferredService as ServiceInquiryType)
      : 'general';

  const preferredMethod =
    typeof record.preferredMethod === 'string' &&
    VALID_METHODS.has(record.preferredMethod as PreferredContactMethod)
      ? (record.preferredMethod as PreferredContactMethod)
      : 'either';

  if (name.length < 2) {
    errors.name = 'Please enter your name (at least 2 characters).';
  }
  if (!isValidEmailAddress(email)) {
    errors.email = 'Please provide a valid email address.';
  }
  if (description.length < 15) {
    errors.description = 'Please share a brief overview of your project (at least 15 characters).';
  }

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    errors: {},
    sanitized: {
      name,
      email,
      preferredService,
      description,
      budget: budget || undefined,
      timeline: timeline || undefined,
      location: location || undefined,
      preferredMethod,
    },
  };
}

export interface PortfolioProjectInput {
  title: string;
  division: 'videography' | 'photography' | 'digitalDesign' | 'creativeDirection';
  category: string;
  description: string;
  directionNotes: string;
  imageUrl?: string;
  videoUrl?: string;
  isConcept?: boolean;
  published?: boolean;
}

const VALID_DIVISIONS = new Set([
  'videography',
  'photography',
  'digitalDesign',
  'creativeDirection',
]);

export function isSafeMediaUrl(url: string): boolean {
  if (!url) return true;
  const trimmed = url.trim();
  if (/[\u0000-\u001F\u007F]/.test(trimmed)) return false;
  if (trimmed.startsWith('/')) {
    return !trimmed.startsWith('//') && !trimmed.includes('\\') && !trimmed.includes('..');
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function sanitizeHttpsMediaUrl(url: unknown): string {
  if (typeof url !== 'string') return '';
  const trimmed = url.trim().slice(0, 1500);
  if (!trimmed || /[\u0000-\u001F\u007F]/.test(trimmed)) return '';
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return '';
  } catch {
    return '';
  }
}

export function validatePortfolioInput(raw: unknown): ValidationResult<PortfolioProjectInput> {
  const errors: Record<string, string> = {};
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { valid: false, errors: { form: 'Invalid project payload.' } };
  }

  const r = raw as Record<string, unknown>;
  const title = sanitizePlainText(r.title, 140);
  const category = sanitizePlainText(r.category, 80);
  const description = sanitizePlainText(r.description, 1500);
  const directionNotes = sanitizePlainText(r.directionNotes, 1000);
  const imageUrl = typeof r.imageUrl === 'string' ? r.imageUrl.trim().slice(0, 500) : '';
  const videoUrl = typeof r.videoUrl === 'string' ? r.videoUrl.trim().slice(0, 500) : '';

  if (title.length < 2) errors.title = 'Project title is required.';
  if (typeof r.division !== 'string' || !VALID_DIVISIONS.has(r.division)) {
    errors.division = 'Select a valid VOSCOMO division.';
  }
  if (category.length < 2) errors.category = 'Category is required.';
  if (description.length < 10) errors.description = 'Description must be at least 10 characters.';
  if (!isSafeMediaUrl(imageUrl)) errors.imageUrl = 'Image URL must use https:// or a safe local / path.';
  if (!isSafeMediaUrl(videoUrl)) errors.videoUrl = 'Video URL must use https:// or a safe local / path.';

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    errors: {},
    sanitized: {
      title,
      division: r.division as PortfolioProjectInput['division'],
      category,
      description,
      directionNotes: directionNotes || 'Studio visual direction study.',
      imageUrl: imageUrl || undefined,
      videoUrl: videoUrl || undefined,
      isConcept: typeof r.isConcept === 'boolean' ? r.isConcept : true,
      published: typeof r.published === 'boolean' ? r.published : true,
    },
  };
}
