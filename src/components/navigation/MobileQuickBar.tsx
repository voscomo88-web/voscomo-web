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
      className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-[#0B0B0B]/96 backdrop-blur-md border-t border-white/12 pb-[env(safe-area-inset-bottom)] text-[#F4F2EF]"
    >
      <div className="h-12 grid grid-cols-3 divide-x divide-white/12">
        <button
          type="button"
          onClick={() => openInquiryDrawer('general')}
          className="flex items-center justify-center gap-1.5 bg-[#FFFFFF] text-[#0B0B0B] text-[11px] font-semibold tracking-[0.14em] uppercase cursor-pointer whitespace-nowrap hover:opacity-90 transition-opacity"
        >
          <span>Book</span>
          <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
        </button>

        <a
          href={buildWhatsAppUrl('general')}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-1.5 text-[#F4F2EF]/85 hover:text-white text-[11px] font-medium tracking-[0.12em] uppercase whitespace-nowrap transition-colors"
        >
          <MessageSquare className="w-3.5 h-3.5 shrink-0 text-[#D9D9D9]/75" />
          <span>WhatsApp</span>
        </a>

        <a
          href={`mailto:${VOSCOMO_EMAIL}`}
          className="flex items-center justify-center gap-1.5 text-[#F4F2EF]/85 hover:text-white text-[11px] font-medium tracking-[0.12em] uppercase whitespace-nowrap transition-colors"
        >
          <Mail className="w-3.5 h-3.5 shrink-0 text-[#D9D9D9]/75" />
          <span>Email</span>
        </a>
      </div>
    </nav>
  );
};
