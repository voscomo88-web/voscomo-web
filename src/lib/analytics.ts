/**
 * Lightweight, non-blocking GA4 event helper that delegates strictly to the
 * existing gtag.js script loaded in index.html. Never blocks UI or throws.
 */

type AnalyticsEventName =
  | 'intro_completed'
  | 'intro_skipped'
  | 'intro_replayed'
  | 'portfolio_project_open'
  | 'service_page_view'
  | 'contact_whatsapp_click'
  | 'contact_brief_submitted';

type EventParams = Record<string, string | number | boolean | undefined>;

declare global {
  interface Window {
    gtag?: (
      command: 'event' | 'config' | 'js',
      target: string | Date,
      params?: EventParams,
    ) => void;
  }
}

export function trackVoscomoEvent(name: AnalyticsEventName, params?: EventParams): void {
  if (typeof window === 'undefined') return;
  if (typeof window.gtag !== 'function') return;
  try {
    window.gtag('event', name, params);
  } catch {
    // Analytics must never interrupt user experience
  }
}
