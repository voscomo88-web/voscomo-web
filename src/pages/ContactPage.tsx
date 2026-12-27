import React from 'react';
import { ArrowLeft, Mail, MessageSquare } from 'lucide-react';
import { useVoscomoRouter } from '../context/RouterContext';
import { InquiryPanel } from '../components/contact/InquiryDrawer';
import { DynamicReveal } from '../components/interactions/DynamicReveal';
import { StudioFaqAccordion, StudioWorkflowStrip } from '../components/trust/StudioWorkflowAndFaq';
import { buildWhatsAppUrl, VOSCOMO_EMAIL, type ServiceInquiryType } from '../lib/contact';

const CONTEXTUAL_WHATSAPP_CARDS: Array<{
  service: ServiceInquiryType;
  label: string;
  note: string;
  accent: string;
}> = [
  {
    service: 'videography',
    label: 'Videography Inquiry',
    note: 'Commercials, property films, brand narratives',
    accent: '#FF4D00',
  },
  {
    service: 'photography',
    label: 'Photography Inquiry',
    note: 'Architectural, editorial, hospitality, product',
    accent: '#00D4FF',
  },
  {
    service: 'digital-design',
    label: 'Digital Design Inquiry',
    note: 'Visual identity, brand systems, digital experiences',
    accent: '#7B2FFF',
  },
  {
    service: 'creative-direction',
    label: 'Creative Direction Inquiry',
    note: 'Concept architecture & art direction',
    accent: '#FFAA00',
  },
];

export const ContactPage: React.FC = () => {
  const { navigate, inquiryService, inquiryContextNote } = useVoscomoRouter();

  return (
    <div className="relative z-10 bg-transparent text-white min-h-screen">
      <section className="max-w-[1440px] mx-auto px-5 sm:px-10 pt-10 pb-12 border-b border-white/10">
        <button
          type="button"
          onClick={() => navigate('/')}
          className="inline-flex items-center gap-2 text-xs tracking-[0.16em] uppercase text-white/60 hover:text-[var(--page-accent)] transition-colors cursor-pointer mb-6"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Home</span>
        </button>

        <p className="voscomo-hero-reveal text-xs tracking-[0.22em] uppercase voscomo-accent-text">
          Client Conversion &amp; Studio Desk
        </p>
        <h1 className="voscomo-hero-reveal-delay-1 voscomo-headline mt-3 font-display font-extrabold text-[clamp(1.85rem,6vw,3.75rem)] tracking-tight">
          CONTACT VOSCOMO
        </h1>
        <p className="voscomo-hero-reveal-delay-2 mt-4 text-sm sm:text-base text-[#EAEAEA]/78 max-w-2xl leading-relaxed">
          Commission cinema, architectural photography, digital design, or comprehensive creative
          direction. Select a direct WhatsApp pathway or submit your project brief below.
        </p>

        <div aria-hidden="true" className="mt-8 h-1 w-full voscomo-spectrum-bar rounded-full" />
      </section>

      <section className="max-w-[1440px] mx-auto px-5 sm:px-10 py-14 grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-5 space-y-4">
          <DynamicReveal>
            <h2 className="font-display font-bold text-xl">Direct Service WhatsApp Shortcuts</h2>
            <p className="mt-1.5 text-xs text-white/65">
              Each link opens WhatsApp Business (+254 795 895 846) with the dedicated VOSCOMO message
              prefilled for that discipline.
            </p>
          </DynamicReveal>

          <div className="space-y-3 pt-2">
            {CONTEXTUAL_WHATSAPP_CARDS.map((card, idx) => (
              <DynamicReveal key={card.service} delayMs={idx * 65}>
                <a
                  href={buildWhatsAppUrl(card.service)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="voscomo-dynamic-card block p-5 border border-white/15 bg-[#121216]/90 backdrop-blur-sm"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span
                      className="text-xs font-semibold tracking-[0.16em] uppercase"
                      style={{ color: card.accent }}
                    >
                      {card.label}
                    </span>
                    <MessageSquare className="w-4 h-4 shrink-0" style={{ color: card.accent }} />
                  </div>
                  <p className="mt-1.5 text-sm text-white/80">{card.note}</p>
                </a>
              </DynamicReveal>
            ))}
          </div>

          <DynamicReveal delayMs={280}>
            <a
              href={`mailto:${VOSCOMO_EMAIL}`}
              className="voscomo-dynamic-card mt-4 flex items-center justify-between p-5 border border-white/15 bg-[#121216]/90 text-sm text-white/85"
            >
              <span className="inline-flex items-center gap-2.5">
                <Mail className="w-4 h-4 voscomo-accent-text" />
                <span>{VOSCOMO_EMAIL}</span>
              </span>
              <span className="text-[11px] uppercase tracking-[0.14em] text-white/55">Email</span>
            </a>
          </DynamicReveal>
        </div>

        <DynamicReveal
          delayMs={100}
          className="lg:col-span-7 border border-white/15 bg-[#111115]/92 backdrop-blur-sm p-6 sm:p-8"
        >
          <h2 className="font-display font-bold text-2xl mb-2">Project Brief Submission</h2>
          <p className="text-xs text-white/60 mb-2">
            Validated intake · Direct response via email or WhatsApp.
          </p>
          <InquiryPanel
            key={`${inquiryService}-${inquiryContextNote}`}
            initialService={inquiryService}
            initialContext={inquiryContextNote}
            embedded
          />
        </DynamicReveal>
      </section>

      <section className="max-w-[1440px] mx-auto px-5 sm:px-10 py-14 border-t border-white/10 space-y-12">
        <DynamicReveal>
          <p className="text-xs tracking-[0.22em] uppercase voscomo-accent-text">How We Work</p>
          <h2 className="mt-2 font-display font-bold text-2xl sm:text-3xl tracking-tight">
            Three Clear Steps From Brief to Delivery
          </h2>
          <div className="mt-6">
            <StudioWorkflowStrip theme="dark" />
          </div>
        </DynamicReveal>

        <DynamicReveal delayMs={90}>
          <p className="text-xs tracking-[0.22em] uppercase voscomo-accent-text">Common Questions</p>
          <h2 className="mt-2 font-display font-bold text-2xl sm:text-3xl tracking-tight mb-6">
            Studio FAQ &amp; Booking Terms
          </h2>
          <StudioFaqAccordion theme="dark" />
        </DynamicReveal>
      </section>
    </div>
  );
};
