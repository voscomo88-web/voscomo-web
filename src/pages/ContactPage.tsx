import React from 'react';
import { ArrowLeft, Mail, MessageSquare } from 'lucide-react';
import { useVoscomoRouter } from '../context/RouterContext';
import { InquiryPanel } from '../components/contact/InquiryDrawer';
import { DynamicReveal } from '../components/interactions/DynamicReveal';
import { StudioFaqAccordion, StudioWorkflowStrip } from '../components/trust/StudioWorkflowAndFaq';
import { buildWhatsAppUrl, VOSCOMO_EMAIL, type ServiceInquiryType } from '../lib/contact';
import { trackVoscomoEvent } from '../lib/analytics';

const CONTEXTUAL_WHATSAPP_CARDS: Array<{
  service: ServiceInquiryType;
  index: string;
  label: string;
  note: string;
}> = [
  {
    service: 'videography',
    index: '01',
    label: 'Videography Inquiry',
    note: 'Commercials, property films, brand narratives',
  },
  {
    service: 'photography',
    index: '02',
    label: 'Photography Inquiry',
    note: 'Architectural, editorial, hospitality, product',
  },
  {
    service: 'digital-design',
    index: '03',
    label: 'Digital Design Inquiry',
    note: 'Visual identity, brand systems, digital experiences',
  },
  {
    service: 'creative-direction',
    index: '04',
    label: 'Creative Direction Inquiry',
    note: 'Concept architecture & art direction',
  },
];

export const ContactPage: React.FC = () => {
  const { navigate, inquiryService, inquiryContextNote } = useVoscomoRouter();

  return (
    <div className="bg-transparent text-white min-h-screen">
      {/* Header Band — Burnt Amber & Crimson Theme */}
      <section className="max-w-[1440px] mx-auto px-5 sm:px-10 pt-10 pb-14 border-b border-white/12">
        <button
          type="button"
          onClick={() => navigate('/')}
          className="inline-flex items-center gap-2 text-[11px] tracking-[0.18em] uppercase text-white/60 hover:text-[var(--page-accent)] transition-colors cursor-pointer mb-8"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Home</span>
        </button>

        <p className="voscomo-hero-reveal text-[11px] font-semibold tracking-[0.26em] uppercase text-[var(--page-accent)]">
          Contact &amp; Project Inquiry
        </p>
        <h1 className="voscomo-hero-reveal-delay-1 voscomo-headline mt-3.5 font-display font-extrabold text-[clamp(2rem,5.2vw,3.65rem)] leading-[1.03] tracking-[-0.025em]">
          Start a <span className="voscomo-accent-gradient-text">Conversation</span>
        </h1>
        <p className="voscomo-hero-reveal-delay-2 mt-4 text-sm sm:text-lg text-white/72 max-w-2xl leading-relaxed">
          Commission cinema, architectural photography, digital design, or complete creative
          direction.
        </p>
      </section>

      <section className="max-w-[1440px] mx-auto px-5 sm:px-10 py-14 sm:py-20 grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-5 space-y-5">
          <DynamicReveal>
            <h2 className="font-display font-semibold text-xl text-white">Direct Channels</h2>
            <p className="mt-2 text-xs text-white/60 leading-relaxed">
              Each line opens WhatsApp Business (+254 795 895 846) with your discipline prefilled.
            </p>
          </DynamicReveal>

          <div className="border-t border-white/12">
            {CONTEXTUAL_WHATSAPP_CARDS.map((card, idx) => (
              <DynamicReveal key={card.service} delayMs={idx * 60}>
                <a
                  href={buildWhatsAppUrl(card.service)}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() =>
                    trackVoscomoEvent('contact_whatsapp_click', {
                      source: 'contact_page_card',
                      service: card.service,
                    })
                  }
                  className="block py-5 px-4 border-b border-white/12 hover:bg-[#161619] transition-colors"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-baseline gap-3">
                      <span className="font-mono text-[10px] tracking-[0.16em] text-[var(--page-accent)]">
                        {card.index}
                      </span>
                      <span className="text-[11px] font-semibold tracking-[0.18em] uppercase text-white">
                        {card.label}
                      </span>
                    </div>
                    <MessageSquare className="w-4 h-4 shrink-0 text-[var(--page-accent)]" />
                  </div>
                  <p className="mt-1.5 pl-7 text-sm text-white/65">{card.note}</p>
                </a>
              </DynamicReveal>
            ))}
          </div>

          <DynamicReveal delayMs={260}>
            <a
              href={`mailto:${VOSCOMO_EMAIL}`}
              className="mt-4 flex items-center justify-between p-5 border border-white/15 bg-[#141418] hover:border-[var(--page-accent)] transition-colors text-sm text-white"
            >
              <span className="inline-flex items-center gap-3">
                <Mail className="w-4 h-4 text-[var(--page-accent)]" />
                <span>{VOSCOMO_EMAIL}</span>
              </span>
              <span className="text-[10px] uppercase tracking-[0.18em] text-white/55">Email</span>
            </a>
          </DynamicReveal>
        </div>

        <DynamicReveal
          delayMs={100}
          className="lg:col-span-7 border border-white/15 bg-[#121216]/90 p-6 sm:p-9"
        >
          <h2 className="font-display font-semibold text-2xl text-white mb-1.5">Project Brief</h2>
          <p className="text-xs text-white/60 mb-3 tracking-[0.04em]">
            Direct studio intake · Personal reply via email or WhatsApp.
          </p>
          <InquiryPanel
            key={`${inquiryService}-${inquiryContextNote}`}
            initialService={inquiryService}
            initialContext={inquiryContextNote}
            embedded
          />
        </DynamicReveal>
      </section>

      <section className="max-w-[1440px] mx-auto px-5 sm:px-10 py-16 border-t border-white/12 space-y-14">
        <DynamicReveal>
          <p className="text-[11px] font-semibold tracking-[0.24em] uppercase text-[var(--page-accent)]">
            Process
          </p>
          <h2 className="mt-2 font-display font-bold text-2xl sm:text-3xl tracking-tight">
            Three Clear Steps From Brief to Delivery
          </h2>
          <div className="mt-7">
            <StudioWorkflowStrip theme="dark" />
          </div>
        </DynamicReveal>

        <DynamicReveal delayMs={80}>
          <p className="text-[11px] font-semibold tracking-[0.24em] uppercase text-[var(--page-accent)]">
            Questions
          </p>
          <h2 className="mt-2 font-display font-bold text-2xl sm:text-3xl tracking-tight mb-6">
            Studio FAQ &amp; Booking Terms
          </h2>
          <StudioFaqAccordion theme="dark" />
        </DynamicReveal>
      </section>
    </div>
  );
};
