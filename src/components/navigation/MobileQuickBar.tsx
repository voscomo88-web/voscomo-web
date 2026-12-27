import React from 'react';
import { ArrowUpRight, Mail, MessageSquare } from 'lucide-react';
import { useVoscomoRouter } from '../../context/RouterContext';
import { buildWhatsAppUrl, VOSCOMO_EMAIL } from '../../lib/contact';

/**
 * Compact mobile quick-action bar matching the flagship dark VOSCOMO palette.
 */
export const MobileQuickBar: React.FC = () => {
  const { openInquiryDrawer } = useVoscomoRouter();

  return (
    <nav
      aria-label="Quick contact actions"
      data-testid="mobile-quick-bar"
      className="lg:hidden fixed bottom-0 inset-x-0 z-30 h-11 bg-[#0B0B0B]/95 backdrop-blur-md border-t border-white/15 grid grid-cols-3 text-white"
    >
      <button
        type="button"
        onClick={() => openInquiryDrawer('general')}
        className="flex items-center justify-center gap-1.5 bg-white text-[#0B0B0B] text-[11px] font-semibold tracking-[0.14em] uppercase cursor-pointer whitespace-nowrap"
      >
        <span>Book</span>
        <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
      </button>

      <a
        href={buildWhatsAppUrl('general')}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center justify-center gap-1.5 border-r border-white/15 text-white/85 hover:text-white text-[11px] font-medium tracking-[0.14em] uppercase whitespace-nowrap"
      >
        <MessageSquare className="w-3.5 h-3.5 shrink-0 text-white/75" />
        <span>WhatsApp</span>
      </a>

      <a
        href={`mailto:${VOSCOMO_EMAIL}`}
        className="flex items-center justify-center gap-1.5 text-white/85 hover:text-white text-[11px] font-medium tracking-[0.14em] uppercase whitespace-nowrap"
      >
        <Mail className="w-3.5 h-3.5 shrink-0 text-white/75" />
        <span>Email</span>
      </a>
    </nav>
  );
};
