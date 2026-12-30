import { sanitizePlainText } from './validation';

export type ServiceInquiryType =
  | 'videography'
  | 'photography'
  | 'digital-design'
  | 'creative-direction'
  | 'general';

export const VOSCOMO_WHATSAPP_NUMBER = '254795895846';
export const VOSCOMO_EMAIL = 'voscomo.x@gmail.com';
export const WEB3FORMS_ENDPOINT = 'https://api.web3forms.com/submit';
export const WEB3FORMS_ACCESS_KEY = 'efdabad3-1a09-4d95-8381-adf51b6f196d';

const WHATSAPP_MESSAGES: Record<ServiceInquiryType, string> = {
  videography: 'Hello VOSCOMO, I would like to discuss a videography project.',
  photography: 'Hello VOSCOMO, I am interested in your photography services.',
  'digital-design': 'Hello VOSCOMO, I would like to discuss a digital design project.',
  'creative-direction': 'Hello VOSCOMO, I would like to discuss a creative direction project.',
  general: 'Hello VOSCOMO, I would like to make an inquiry.',
};

export function getWhatsAppPrefillMessage(service: ServiceInquiryType): string {
  return WHATSAPP_MESSAGES[service] ?? WHATSAPP_MESSAGES.general;
}

export function buildWhatsAppUrl(service: ServiceInquiryType, contextNote?: string): string {
  const baseMessage = getWhatsAppPrefillMessage(service);
  const trimmedNote = sanitizePlainText(contextNote, 600);
  const fullMessage = trimmedNote ? `${baseMessage}\n\nContext: ${trimmedNote}` : baseMessage;
  return `https://wa.me/${VOSCOMO_WHATSAPP_NUMBER}?text=${encodeURIComponent(fullMessage)}`;
}

export interface MailtoInquiryPayload {
  name?: string;
  email?: string;
  service?: ServiceInquiryType;
  budget?: string;
  timeline?: string;
  location?: string;
  description?: string;
}

const SERVICE_LABELS: Record<ServiceInquiryType, string> = {
  videography: 'VOSCOMO Motion — Videography',
  photography: 'VOSCOMO Still — Photography',
  'digital-design': 'VOSCOMO Design — Digital Design',
  'creative-direction': 'VOSCOMO Creative Direction',
  general: 'General Studio Inquiry',
};

export function getServiceLabel(service: ServiceInquiryType): string {
  return SERVICE_LABELS[service] ?? SERVICE_LABELS.general;
}

export function buildMailtoUrl(payload: MailtoInquiryPayload = {}): string {
  const serviceLabel = getServiceLabel(payload.service ?? 'general');
  const subject = sanitizePlainText(`VOSCOMO Project Inquiry — ${serviceLabel}`, 160);
  const lines = [
    `Hello VOSCOMO Studio,`,
    '',
    `Service Focus: ${serviceLabel}`,
  ];
  const cleanName = sanitizePlainText(payload.name, 120);
  const cleanEmail = sanitizePlainText(payload.email, 254);
  const cleanBudget = sanitizePlainText(payload.budget, 80);
  const cleanTimeline = sanitizePlainText(payload.timeline, 100);
  const cleanLocation = sanitizePlainText(payload.location, 120);
  const cleanDesc = sanitizePlainText(payload.description, 1500);
  if (cleanName) lines.push(`Name: ${cleanName}`);
  if (cleanEmail) lines.push(`Reply Email: ${cleanEmail}`);
  if (cleanBudget) lines.push(`Indicative Budget: ${cleanBudget}`);
  if (cleanTimeline) lines.push(`Target Timeline: ${cleanTimeline}`);
  if (cleanLocation) lines.push(`Location: ${cleanLocation}`);
  if (cleanDesc) {
    lines.push('', 'Project Brief:', cleanDesc);
  }
  return `mailto:${VOSCOMO_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join('\n'))}`;
}

export interface WhatsAppBriefPayload {
  service: ServiceInquiryType;
  estimateDivision?: string;
  estimateScope?: string;
  budget?: string;
  timeline?: string;
  location?: string;
  name?: string;
  email?: string;
  description?: string;
}

export function buildStructuredWhatsAppBriefUrl(payload: WhatsAppBriefPayload): string {
  const serviceLabel = payload.estimateDivision
    ? sanitizePlainText(payload.estimateDivision, 100)
    : getServiceLabel(payload.service);
  const lines = [
    `Hello VOSCOMO Studio, I would like to book a project:`,
    '',
    `Service: ${serviceLabel}`,
  ];

  const cleanScope = sanitizePlainText(payload.estimateScope, 100);
  const cleanBudget = sanitizePlainText(payload.budget, 100);
  const cleanTimeline = sanitizePlainText(payload.timeline, 100);
  const cleanLocation = sanitizePlainText(payload.location, 120);
  const cleanName = sanitizePlainText(payload.name, 120);
  const cleanEmail = sanitizePlainText(payload.email, 254);
  const cleanDesc = sanitizePlainText(payload.description, 1000);

  if (cleanScope) lines.push(`Scope: ${cleanScope}`);
  if (cleanBudget) lines.push(`Estimated Budget: ${cleanBudget}`);
  if (cleanTimeline) lines.push(`Timeline: ${cleanTimeline}`);
  if (cleanLocation) lines.push(`Location: ${cleanLocation}`);
  if (cleanName) lines.push(`Client: ${cleanName}`);
  if (cleanEmail) lines.push(`Email: ${cleanEmail}`);
  if (cleanDesc) {
    lines.push('', `Project Details: ${cleanDesc}`);
  }

  return `https://wa.me/${VOSCOMO_WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`;
}

