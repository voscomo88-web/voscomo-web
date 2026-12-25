import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { useVoscomoRouter } from '../context/RouterContext';
import { InquiryPanel } from '../components/contact/InquiryDrawer';
import { StudioFaqAccordion, StudioWorkflowStrip } from '../components/trust/StudioWorkflowAndFaq';
import { buildWhatsAppUrl, type ServiceInquiryType } from '../lib/contact';

const CONTEXTUAL_WHATSAPP_CARDS: Array<{
  service: ServiceInquiryType;
  label: string;
  note: string;
}> = [
  {
    service: 'videography',
    label: 'Videography Inquiry',
    note: 'Commercials, property films, brand narratives',
  },
  {
    service: 'photography',
    label: 'Photography Inquiry',
    note: 'Architectural, editorial, hospitality, product',
  },
  {
    service: 'digital-design',
    label: 'Digital Design Inquiry',
    note: 'Visual identity, brand systems, digital experiences',
  },
  {
    service: 'creative-direction',
    label: 'Creative Direction Inquiry',
    note: 'Concept architecture & art direction',
  },
];

export const ContactPage: React.FC = () => {
  const { navigate } = useVoscomoRouter();

  return (
    <div className="bg-[#0B0B0B] text-white min-h-screen">
      <section className="max-w-[1440px] mx-auto px-5 sm:px-10 pt-10 pb-12 border-b border-white/10">
        <button
          type="button"
          onClick={() => navigate('/studio')}
          className="inline-flex items-center gap-2 text-xs tracking-[0.16em] uppercase text-white/60 hover:text-[#FF4D00] transition-colors cursor-pointer mb-6"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Studio</span>
        </button>

        <p className="text-xs tracking-[0.22em] uppercase text-[#FF4D00]">
          Client Conversion &amp; Studio Desk
        </p>
        <h1 className="voscomo-headline mt-3 font-display font-extrabold text-[clamp(1.85rem,7.2vw,3.75rem)] tracking-tight">
          CONTACT VOSCOMO
        </h1>
        <p className="mt-4 text-sm sm:text-base text-[#EAEAEA]/75 max-w-2xl leading-relaxed">
          Commission cinema, architectural photography, digital design, or comprehensive creative
          direction. Select a direct WhatsApp pathway or submit your project brief below.
        </p>
      </section>

      <section className="max-w-[1440px] mx-auto px-5 sm:px-10 py-14 grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-5 space-y-4">
          <h2 className="font-display font-bold text-xl">Direct Service WhatsApp Shortcuts</h2>
          <p className="text-xs text-white/65">
            Each link opens WhatsApp Business (+254 795 895 846) with the dedicated VOSCOMO message
            prefilled for that discipline.
          </p>

          <div className="space-y-3 pt-2">
            {CONTEXTUAL_WHATSAPP_CARDS.map((card) => (
              <a
                key={card.service}
                href={buildWhatsAppUrl(card.service)}
                target="_blank"
                rel="noopener noreferrer"
                className="block p-5 border border-white/15 hover:border-[#FF4D00] bg-[#121214] transition-colors"
              >
                <span className="text-xs font-semibold tracking-[0.16em] uppercase text-[#FF4D00]">
                  {card.label}
                </span>
                <p className="mt-1 text-sm text-white/80">{card.note}</p>
              </a>
            ))}
          </div>
        </div>

        <div className="lg:col-span-7 border border-white/15 bg-[#111113] p-6 sm:p-8">
          <h2 className="font-display font-bold text-2xl mb-2">Project Brief Submission</h2>
          <p className="text-xs text-white/60">
            Validated server-side intake · Direct response via email or WhatsApp.
          </p>
          <InquiryPanel initialService="general" embedded />
        </div>
      </section>

      <section className="max-w-[1440px] mx-auto px-5 sm:px-10 py-14 border-t border-white/10 space-y-12">
        <div>
          <p className="text-xs tracking-[0.22em] uppercase text-[#FF4D00]">How We Work</p>
          <h2 className="mt-2 font-display font-bold text-2xl sm:text-3xl tracking-tight">
            Three Clear Steps From Brief to Delivery
          </h2>
          <div className="mt-6">
            <StudioWorkflowStrip theme="dark" />
          </div>
        </div>

        <div>
          <p className="text-xs tracking-[0.22em] uppercase text-[#FF4D00]">Common Questions</p>
          <h2 className="mt-2 font-display font-bold text-2xl sm:text-3xl tracking-tight mb-6">
            Studio FAQ &amp; Booking Terms
          </h2>
          <StudioFaqAccordion theme="dark" />
        </div>
      </section>
    </div>
  );
};
