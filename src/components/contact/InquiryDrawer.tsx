import React, { useEffect, useState } from 'react';
import { Check, Copy, Mail, MessageSquare, Send, X } from 'lucide-react';
import { useVoscomoRouter } from '../../context/RouterContext';
import {
  buildMailtoUrl,
  buildStructuredWhatsAppBriefUrl,
  buildWhatsAppUrl,
  getServiceLabel,
  VOSCOMO_EMAIL,
  WEB3FORMS_ACCESS_KEY,
  WEB3FORMS_ENDPOINT,
  type ServiceInquiryType,
} from '../../lib/contact';
import {
  validateInquiryInput,
  type PreferredContactMethod,
} from '../../lib/validation';
import { ProjectEstimator } from './ProjectEstimator';
import type { ProjectEstimate } from '../../lib/estimator';
import { trackVoscomoEvent } from '../../lib/analytics';

interface InquiryPanelProps {
  initialService: ServiceInquiryType;
  initialContext?: string;
  onClose?: () => void;
  embedded?: boolean;
}

export const InquiryPanel: React.FC<InquiryPanelProps> = ({
  initialService,
  initialContext = '',
  onClose,
  embedded = false,
}) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [preferredService, setPreferredService] = useState<ServiceInquiryType>(initialService);
  const [description, setDescription] = useState(
    initialContext ? `Reference: ${initialContext}\n` : '',
  );
  const [budget, setBudget] = useState('');
  const [timeline, setTimeline] = useState('');
  const [location, setLocation] = useState('');
  const [preferredMethod, setPreferredMethod] = useState<PreferredContactMethod>('either');
  const [companyWebsite, setCompanyWebsite] = useState(''); // Honeypot
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submittedId, setSubmittedId] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [appliedEstimate, setAppliedEstimate] = useState<ProjectEstimate | null>(null);

  useEffect(() => {
    setPreferredService(initialService);
  }, [initialService]);

  const handleApplyEstimate = (estimate: ProjectEstimate) => {
    setAppliedEstimate(estimate);
    setPreferredService(estimate.inquiryService);
    setBudget(estimate.formattedRange);
    setDescription((prev) => {
      const cleaned = prev.trim();
      if (cleaned.includes(estimate.scopeLabel)) return prev;
      const prefix = `Project Estimate: ${estimate.divisionLabel} — ${estimate.scopeLabel} (${estimate.formattedRange})`;
      return cleaned ? `${prefix}\n${cleaned}` : `${prefix}\n`;
    });
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(VOSCOMO_EMAIL);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2400);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError(null);

    const payload = {
      name,
      email,
      preferredService,
      description,
      budget,
      timeline,
      location,
      preferredMethod,
      companyWebsite,
    };

    const clientCheck = validateInquiryInput(payload);
    if (!clientCheck.valid || !clientCheck.sanitized) {
      setErrors(clientCheck.errors);
      return;
    }

    const clean = clientCheck.sanitized;
    const serviceLabel = getServiceLabel(clean.preferredService);

    setErrors({});
    setSubmitting(true);

    try {
      const res = await fetch(WEB3FORMS_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          access_key: WEB3FORMS_ACCESS_KEY,
          subject: `VOSCOMO Project Inquiry — ${serviceLabel}`,
          from_name: clean.name,
          name: clean.name,
          email: clean.email,
          service: serviceLabel,
          budget: clean.budget || 'Not specified',
          timeline: clean.timeline || 'Not specified',
          location: clean.location || 'Not specified',
          preferred_contact_method: clean.preferredMethod,
          message: clean.description,
          botcheck: companyWebsite,
        }),
      });
      const data = (await res.json()) as {
        success?: boolean;
        message?: string;
      };

      if (!res.ok || data.success !== true) {
        setServerError(
          data.message || 'Unable to submit inquiry right now. Please verify your entries and try again.',
        );
      } else {
        trackVoscomoEvent('contact_brief_submitted', {
          service: clean.preferredService,
          method: clean.preferredMethod,
        });
        setSubmittedId(`W3F-${Date.now().toString(36).toUpperCase().slice(-6)}`);
      }
    } catch {
      setServerError('Network interruption. You may still reach VOSCOMO directly via WhatsApp or email below.');
    } finally {
      setSubmitting(false);
    }
  };

  const whatsappHref = buildWhatsAppUrl(preferredService, description || initialContext);
  const structuredWhatsAppHref = buildStructuredWhatsAppBriefUrl({
    service: preferredService,
    estimateDivision: appliedEstimate?.divisionLabel,
    estimateScope: appliedEstimate?.scopeLabel,
    budget,
    timeline,
    location,
    name,
    email,
    description: description || initialContext,
  });
  const mailtoHref = buildMailtoUrl({
    name,
    email,
    service: preferredService,
    budget,
    timeline,
    location,
    description,
  });

  return (
    <div className={embedded ? '' : 'p-6 sm:p-8'}>
      {!embedded && (
        <div className="flex items-start justify-between gap-4 pb-6 border-b border-white/15">
          <div>
            <p className="text-xs tracking-[0.2em] uppercase text-[var(--page-accent)]">
              Client Acquisition · Direct Studio Desk
            </p>
            <h2 className="mt-1 font-display font-bold text-2xl text-white">
              Start a Project with VOSCOMO
            </h2>
          </div>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close inquiry drawer"
              className="w-10 h-10 border border-white/20 hover:border-[var(--page-accent)] flex items-center justify-center text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
      )}

      {/* Instant Direct Channels: WhatsApp & Email */}
      <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          data-testid="whatsapp-direct-link"
          onClick={() =>
            trackVoscomoEvent('contact_whatsapp_click', {
              source: 'inquiry_direct_card',
              service: preferredService,
            })
          }
          className="flex items-center justify-between gap-3 p-4 border border-white/20 hover:border-[var(--page-accent)] bg-[#141416] text-white transition-colors"
        >
          <div>
            <span className="block text-[11px] uppercase tracking-[0.16em] text-[var(--page-accent)]">
              WhatsApp Business
            </span>
            <span className="block mt-1 text-sm font-medium">+254 795 895 846</span>
          </div>
          <MessageSquare className="w-4 h-4 text-[var(--page-accent)] shrink-0" />
        </a>

        <div className="flex items-center justify-between gap-2 p-4 border border-white/20 bg-[#141416] text-white">
          <a href={mailtoHref} className="min-w-0 flex-1 hover:text-[var(--page-accent)] transition-colors">
            <span className="block text-[11px] uppercase tracking-[0.16em] text-white/55">
              Official Email
            </span>
            <span className="block mt-1 text-sm font-medium truncate">{VOSCOMO_EMAIL}</span>
          </a>
          <button
            type="button"
            onClick={handleCopyEmail}
            aria-label="Copy official VOSCOMO email address"
            className="px-3 py-2 border border-white/20 hover:border-[var(--page-accent)] text-xs uppercase tracking-wider cursor-pointer inline-flex items-center gap-1.5 shrink-0"
          >
            {copiedEmail ? (
              <>
                <Check className="w-3.5 h-3.5 text-[var(--page-accent)]" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Optional Interactive Project Estimator */}
      <div className="mt-5">
        <ProjectEstimator defaultOpen={embedded} onApplyEstimate={handleApplyEstimate} />
      </div>

      {submittedId ? (
        <div
          className="mt-8 p-6 border border-[var(--page-accent)] bg-[#141416] text-white"
          data-testid="inquiry-confirmation"
        >
          <p className="text-xs tracking-[0.2em] uppercase text-[var(--page-accent)]">
            Inquiry Logged · Reference {submittedId}
          </p>
          <h3 className="mt-2 font-display font-bold text-xl">
            Thank you, {name}. Your brief is recorded with VOSCOMO Studio.
          </h3>
          <p className="mt-2 text-sm text-white/75 leading-relaxed">
            For immediate direct dialogue, open your prefilled brief in WhatsApp or your mail
            client below.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() =>
                trackVoscomoEvent('contact_whatsapp_click', {
                  source: 'inquiry_confirmation',
                  service: preferredService,
                })
              }
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-white text-[#0B0B0B] text-xs font-semibold tracking-wider uppercase hover:opacity-88 transition-opacity"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Continue on WhatsApp</span>
            </a>
            <a
              href={mailtoHref}
              className="inline-flex items-center gap-2 px-4 py-2.5 border border-white/25 text-white text-xs font-semibold tracking-wider uppercase"
            >
              <Mail className="w-3.5 h-3.5" />
              <span>Open Email Draft</span>
            </a>
            <button
              type="button"
              onClick={() => {
                setSubmittedId(null);
                setName('');
                setEmail('');
                setDescription('');
                setBudget('');
                setTimeline('');
                setLocation('');
              }}
              className="px-4 py-2.5 text-xs text-white/60 hover:text-white uppercase tracking-wider cursor-pointer"
            >
              New Inquiry
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-5">
          {/* Honeypot field hidden from human users */}
          <div className="hidden" aria-hidden="true">
            <label htmlFor="voscomo-company-website">Company Website</label>
            <input
              id="voscomo-company-website"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={companyWebsite}
              onChange={(e) => setCompanyWebsite(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="inq-name"
                className="block text-xs uppercase tracking-[0.14em] text-white/75 mb-2"
              >
                Your Name *
              </label>
              <input
                id="inq-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Full name or studio"
                className="w-full px-4 py-3 bg-[#141416] border border-white/20 focus:border-[var(--page-accent)] text-base sm:text-sm text-white outline-none"
              />
              {errors.name && (
                <p className="mt-1.5 text-xs text-[var(--page-accent)]" role="alert">
                  {errors.name}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="inq-email"
                className="block text-xs uppercase tracking-[0.14em] text-white/75 mb-2"
              >
                Email Address *
              </label>
              <input
                id="inq-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                className="w-full px-4 py-3 bg-[#141416] border border-white/20 focus:border-[var(--page-accent)] text-base sm:text-sm text-white outline-none"
              />
              {errors.email && (
                <p className="mt-1.5 text-xs text-[var(--page-accent)]" role="alert">
                  {errors.email}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="inq-service"
                className="block text-xs uppercase tracking-[0.14em] text-white/75 mb-2"
              >
                Preferred Service
              </label>
              <select
                id="inq-service"
                value={preferredService}
                onChange={(e) => setPreferredService(e.target.value as ServiceInquiryType)}
                className="w-full px-4 py-3 bg-[#141416] border border-white/20 focus:border-[var(--page-accent)] text-base sm:text-sm text-white outline-none"
              >
                <option value="videography">VOSCOMO Motion (Videography)</option>
                <option value="photography">VOSCOMO Still (Photography)</option>
                <option value="digital-design">VOSCOMO Design (Digital Design)</option>
                <option value="creative-direction">Creative Direction</option>
                <option value="general">General Inquiry</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="inq-budget"
                className="block text-xs uppercase tracking-[0.14em] text-white/75 mb-2"
              >
                Budget Range (Optional)
              </label>
              <input
                id="inq-budget"
                type="text"
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                placeholder="e.g. Flexible / Discussing Scope"
                className="w-full px-4 py-3 bg-[#141416] border border-white/20 focus:border-[var(--page-accent)] text-base sm:text-sm text-white outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="inq-timeline"
                className="block text-xs uppercase tracking-[0.14em] text-white/75 mb-2"
              >
                Target Timeline (Optional)
              </label>
              <input
                id="inq-timeline"
                type="text"
                value={timeline}
                onChange={(e) => setTimeline(e.target.value)}
                placeholder="e.g. Next month / Q2 launch"
                className="w-full px-4 py-3 bg-[#141416] border border-white/20 focus:border-[var(--page-accent)] text-base sm:text-sm text-white outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="inq-location"
                className="block text-xs uppercase tracking-[0.14em] text-white/75 mb-2"
              >
                Location (Optional)
              </label>
              <input
                id="inq-location"
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. Nairobi / Remote"
                className="w-full px-4 py-3 bg-[#141416] border border-white/20 focus:border-[var(--page-accent)] text-base sm:text-sm text-white outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="inq-method"
              className="block text-xs uppercase tracking-[0.14em] text-white/75 mb-2"
            >
              Preferred Communication Method
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { id: 'whatsapp', label: 'WhatsApp' },
                  { id: 'email', label: 'Email' },
                  { id: 'either', label: 'Either' },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setPreferredMethod(m.id)}
                  className={`py-2.5 text-xs uppercase tracking-wider border cursor-pointer transition-colors ${
                    preferredMethod === m.id
                      ? 'bg-white border-white text-[#0B0B0B] font-semibold'
                      : 'border-white/20 text-white/75 hover:border-white/50'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label
              htmlFor="inq-desc"
              className="block text-xs uppercase tracking-[0.14em] text-white/75 mb-2"
            >
              Project Description *
            </label>
            <textarea
              id="inq-desc"
              rows={4}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Share location, timeline, visual goals, and deliverables..."
              className="w-full px-4 py-3 bg-[#141416] border border-white/20 focus:border-[var(--page-accent)] text-base sm:text-sm text-white outline-none resize-y"
            />
            {errors.description && (
              <p className="mt-1.5 text-xs text-[var(--page-accent)]" role="alert">
                {errors.description}
              </p>
            )}
          </div>

          {serverError && (
            <p className="text-xs text-[var(--page-accent)]" role="alert">
              {serverError}
            </p>
          )}

          <div className="pt-2 flex flex-wrap items-center gap-3">
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 min-h-[44px] bg-white text-[#0B0B0B] hover:opacity-88 disabled:opacity-60 text-xs font-semibold tracking-[0.16em] uppercase transition-opacity cursor-pointer"
            >
              <Send className="w-3.5 h-3.5 shrink-0" />
              <span>{submitting ? 'Submitting Brief...' : 'Submit Project Inquiry'}</span>
            </button>

            <a
              href={structuredWhatsAppHref}
              target="_blank"
              rel="noopener noreferrer"
              data-testid="send-brief-whatsapp"
              onClick={() =>
                trackVoscomoEvent('contact_whatsapp_click', {
                  source: 'inquiry_structured_brief',
                  service: preferredService,
                })
              }
              className="inline-flex items-center justify-center gap-2 px-5 py-3.5 min-h-[44px] border border-white/25 hover:border-white text-white text-xs font-semibold tracking-[0.14em] uppercase transition-colors whitespace-nowrap"
            >
              <MessageSquare className="w-3.5 h-3.5 shrink-0" />
              <span>Send Brief via WhatsApp</span>
            </a>

            <a
              href={mailtoHref}
              className="text-xs uppercase tracking-wider text-white/60 hover:text-white underline underline-offset-4 ml-auto"
            >
              Open in Email Client Instead
            </a>
          </div>
        </form>
      )}
    </div>
  );
};

export const InquiryDrawer: React.FC = () => {
  const { inquiryOpen, inquiryService, inquiryContextNote, closeInquiryDrawer } = useVoscomoRouter();

  useEffect(() => {
    if (!inquiryOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeInquiryDrawer();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [inquiryOpen, closeInquiryDrawer]);

  if (!inquiryOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/75"
      role="dialog"
      aria-modal="true"
      aria-label="Project Inquiry Drawer"
    >
      <div className="flex-1" onClick={closeInquiryDrawer} />
      <aside className="w-full max-w-xl bg-[#0B0B0B] text-white border-l border-white/15 h-full overflow-y-auto">
        <InquiryPanel
          initialService={inquiryService}
          initialContext={inquiryContextNote}
          onClose={closeInquiryDrawer}
        />
      </aside>
    </div>
  );
};
