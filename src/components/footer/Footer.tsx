import React from 'react';
import { ArrowUpRight, RotateCcw } from 'lucide-react';
import { VoscomoLogo } from '../branding/VoscomoLogo';
import { useVoscomoRouter } from '../../context/RouterContext';
import { buildWhatsAppUrl, VOSCOMO_EMAIL } from '../../lib/contact';

interface FooterProps {
  onReplayIntro: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onReplayIntro }) => {
  const { navigate, openInquiryDrawer } = useVoscomoRouter();

  return (
    <footer className="bg-[#0B0B0B] text-white border-t border-white/10 pb-12 lg:pb-0">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-10 py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 pb-14 border-b border-white/10">
          {/* Brand Column */}
          <div className="md:col-span-5 flex flex-col justify-between gap-8">
            <div>
              <VoscomoLogo variant="lockup" className="h-16" />
              <p className="mt-5 text-sm text-[#EAEAEA]/75 max-w-sm leading-relaxed">
                High-tier cinema, elite photography, avant-garde digital design, and creative
                direction. Create beyond the ordinary. Communicate beyond the visual.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onReplayIntro}
                className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[40px] text-xs tracking-[0.14em] uppercase border border-white/20 hover:border-[#FF4D00] hover:text-[#FF4D00] transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Replay Statue Intro</span>
              </button>
              <button
                type="button"
                onClick={() => openInquiryDrawer('general')}
                className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[40px] text-xs font-semibold tracking-[0.14em] uppercase bg-[#FF4D00] hover:bg-[#D94E1F] text-white transition-colors cursor-pointer"
              >
                <span>Start a Project</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Studio Divisions */}
          <div className="md:col-span-2">
            <h3 className="text-xs font-semibold tracking-[0.18em] uppercase text-white/50 mb-4">
              Divisions
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <a
                  href="/motion"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/motion');
                  }}
                  className="text-[#EAEAEA]/85 hover:text-[#FF4D00] transition-colors"
                >
                  VOSCOMO Motion
                </a>
              </li>
              <li>
                <a
                  href="/still"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/still');
                  }}
                  className="text-[#EAEAEA]/85 hover:text-[#FF4D00] transition-colors"
                >
                  VOSCOMO Still
                </a>
              </li>
              <li>
                <a
                  href="/design"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/design');
                  }}
                  className="text-[#EAEAEA]/85 hover:text-[#FF4D00] transition-colors"
                >
                  VOSCOMO Design
                </a>
              </li>
              <li>
                <a
                  href="/creative-direction"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/creative-direction');
                  }}
                  className="text-[#EAEAEA]/85 hover:text-[#FF4D00] transition-colors"
                >
                  Creative Direction
                </a>
              </li>
            </ul>
          </div>

          {/* Ecosystem */}
          <div className="md:col-span-2">
            <h3 className="text-xs font-semibold tracking-[0.18em] uppercase text-white/50 mb-4">
              Ecosystem
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <a
                  href="/universe"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/universe');
                  }}
                  className="text-[#EAEAEA]/85 hover:text-[#FF4D00] transition-colors"
                >
                  VOSCOMO Universe
                </a>
              </li>
              <li>
                <a
                  href="/fashion"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/fashion');
                  }}
                  className="text-[#EAEAEA]/85 hover:text-[#FF4D00] transition-colors"
                >
                  VOSCOMO Fashion
                </a>
              </li>
              <li>
                <a
                  href="/journal"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/journal');
                  }}
                  className="text-[#EAEAEA]/85 hover:text-[#FF4D00] transition-colors"
                >
                  Brand Journal
                </a>
              </li>
              <li>
                <a
                  href="/school-world"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/school-world');
                  }}
                  className="text-[#EAEAEA]/85 hover:text-[#FF4D00] transition-colors"
                >
                  School World
                </a>
              </li>
            </ul>
          </div>

          {/* Direct Channels */}
          <div className="md:col-span-3">
            <h3 className="text-xs font-semibold tracking-[0.18em] uppercase text-white/50 mb-4">
              Direct Channels
            </h3>
            <ul className="space-y-3 text-sm">
              <li>
                <a
                  href={buildWhatsAppUrl('general')}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-[#EAEAEA]/90 hover:text-[#FF4D00] transition-colors"
                >
                  <span>WhatsApp Business (+254 795 895 846)</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${VOSCOMO_EMAIL}`}
                  className="text-[#EAEAEA]/90 hover:text-[#FF4D00] transition-colors"
                >
                  {VOSCOMO_EMAIL}
                </a>
              </li>
              <li>
                <a
                  href="/contact"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/contact');
                  }}
                  className="text-xs uppercase tracking-[0.16em] text-white/60 hover:text-white underline underline-offset-4"
                >
                  Open Full Contact Page
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-white/50">
          <p>© {new Date().getFullYear()} VOSCOMO (V · VOSCOMO Zweb) — Official Website.</p>
          <p>High-Tier Cinema · Video Editing · Elite Photography · Avant-Garde Digital Design</p>
        </div>
      </div>
    </footer>
  );
};
