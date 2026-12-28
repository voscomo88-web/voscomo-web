import React from 'react';
import { ArrowUpRight, RotateCcw } from 'lucide-react';
import { VoscomoLogo } from '../branding/VoscomoLogo';
import { useVoscomoRouter } from '../../context/RouterContext';
import { buildWhatsAppUrl, VOSCOMO_EMAIL } from '../../lib/contact';

interface FooterProps {
  onReplayIntro: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onReplayIntro }) => {
  const { navigate } = useVoscomoRouter();

  return (
    <footer className="bg-[#0B0B0B] text-[#F4F2EF] border-t border-white/10 pb-[calc(3.25rem+env(safe-area-inset-bottom))] lg:pb-0">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-10 py-14 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-white/10">
          {/* Brand Column */}
          <div className="md:col-span-5 flex flex-col justify-between gap-7">
            <div>
              <VoscomoLogo variant="lockup" className="h-12 sm:h-14" />
              <p className="mt-4 text-sm text-[#D9D9D9]/75 max-w-sm leading-relaxed">
                High-tier cinema, elite photography, and avant-garde digital design. We create what
                the eye remembers.
              </p>
            </div>
            <div>
              <button
                type="button"
                onClick={onReplayIntro}
                className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[40px] text-[11px] tracking-[0.16em] uppercase border border-white/20 text-white/85 hover:border-white/60 hover:text-white transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Replay Intro</span>
              </button>
            </div>
          </div>

          {/* Navigation */}
          <div className="md:col-span-3">
            <h3 className="text-[11px] font-medium tracking-[0.2em] uppercase text-white/45 mb-5">
              Navigation
            </h3>
            <ul className="space-y-3 text-sm">
              {[
                { label: 'VOSCOMO Work', route: '/work' as const },
                { label: 'Colour Science', route: '/colour-science' as const },
                { label: 'About', route: '/about' as const },
                { label: 'Contact', route: '/contact' as const },
              ].map((item) => (
                <li key={item.route}>
                  <a
                    href={item.route}
                    onClick={(e) => {
                      e.preventDefault();
                      navigate(item.route);
                    }}
                    className="text-white/75 hover:text-[var(--page-accent)] transition-colors"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Direct Channels */}
          <div className="md:col-span-4">
            <h3 className="text-[11px] font-medium tracking-[0.2em] uppercase text-white/45 mb-5">
              Contact &amp; Divisions
            </h3>
            <ul className="space-y-3 text-sm">
              <li>
                <a
                  href={buildWhatsAppUrl('general')}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-white/85 hover:text-[var(--page-accent)] transition-colors"
                >
                  <span>WhatsApp (+254 795 895 846)</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${VOSCOMO_EMAIL}`}
                  className="text-white/85 hover:text-[var(--page-accent)] transition-colors"
                >
                  {VOSCOMO_EMAIL}
                </a>
              </li>
              <li className="pt-2 flex flex-wrap gap-x-5 gap-y-2 text-[11px] tracking-[0.14em] uppercase text-white/55">
                <a
                  href="/motion"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/motion');
                  }}
                  className="hover:text-white transition-colors"
                >
                  Motion
                </a>
                <a
                  href="/still"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/still');
                  }}
                  className="hover:text-white transition-colors"
                >
                  Still
                </a>
                <a
                  href="/design"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/design');
                  }}
                  className="hover:text-white transition-colors"
                >
                  Design
                </a>
                <a
                  href="/creative-direction"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/creative-direction');
                  }}
                  className="hover:text-white transition-colors"
                >
                  Direction
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-white/55">
          <p className="tracking-[0.06em]">© {new Date().getFullYear()} VOSCOMO WEB. All rights reserved.</p>
          <p className="text-white/70">Ian Munene — Founder &amp; Creative Director</p>
        </div>
      </div>
    </footer>
  );
};
