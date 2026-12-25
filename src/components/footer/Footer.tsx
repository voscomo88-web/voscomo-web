import React from 'react';
import { ArrowUpRight, RotateCcw } from 'lucide-react';
import { VoscomoLogo } from '../branding/VoscomoLogo';
import { useVoscomoRouter } from '../../context/RouterContext';
import { buildWhatsAppUrl, VOSCOMO_EMAIL } from '../../lib/contact';

interface FooterProps {
  onReplayIntro: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onReplayIntro }) => {
  const { navigate, navigateToSection } = useVoscomoRouter();

  return (
    <footer className="bg-[#0B0B0B] text-white border-t border-white/10 pb-14 lg:pb-0">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-10 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-white/10">
          {/* Brand Column */}
          <div className="md:col-span-5 flex flex-col justify-between gap-6">
            <div>
              <VoscomoLogo variant="lockup" className="h-14" />
              <p className="mt-4 text-sm text-[#EAEAEA]/70 max-w-sm leading-relaxed">
                High-tier cinema, elite photography, avant-garde digital design, and creative
                direction.
              </p>
            </div>
            <div>
              <button
                type="button"
                onClick={onReplayIntro}
                className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[40px] text-xs tracking-[0.14em] uppercase border border-white/20 hover:border-[#FF4D00] hover:text-[#FF4D00] transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Replay Intro</span>
              </button>
            </div>
          </div>

          {/* Compact Navigation */}
          <div className="md:col-span-3">
            <h3 className="text-xs font-semibold tracking-[0.18em] uppercase text-white/50 mb-4">
              Explore
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <a
                  href="/#work"
                  onClick={(e) => {
                    e.preventDefault();
                    navigateToSection('work');
                  }}
                  className="text-[#EAEAEA]/85 hover:text-[#FF4D00] transition-colors"
                >
                  Selected Work
                </a>
              </li>
              <li>
                <a
                  href="/#services"
                  onClick={(e) => {
                    e.preventDefault();
                    navigateToSection('services');
                  }}
                  className="text-[#EAEAEA]/85 hover:text-[#FF4D00] transition-colors"
                >
                  Services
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
              <li>
                <a
                  href="/#about"
                  onClick={(e) => {
                    e.preventDefault();
                    navigateToSection('about');
                  }}
                  className="text-[#EAEAEA]/85 hover:text-[#FF4D00] transition-colors"
                >
                  About
                </a>
              </li>
              <li>
                <a
                  href="/contact"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/contact');
                  }}
                  className="text-[#EAEAEA]/85 hover:text-[#FF4D00] transition-colors"
                >
                  Contact
                </a>
              </li>
            </ul>
          </div>

          {/* Direct Channels */}
          <div className="md:col-span-4">
            <h3 className="text-xs font-semibold tracking-[0.18em] uppercase text-white/50 mb-4">
              Direct Contact
            </h3>
            <ul className="space-y-3 text-sm">
              <li>
                <a
                  href={buildWhatsAppUrl('general')}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-[#EAEAEA]/90 hover:text-[#FF4D00] transition-colors"
                >
                  <span>WhatsApp (+254 795 895 846)</span>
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
              <li className="pt-1 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-white/55">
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

        <div className="pt-7 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-white/50">
          <p>© {new Date().getFullYear()} VOSCOMO WEB. All rights reserved.</p>
          <p>Videography · Photography · Digital Design · Creative Direction</p>
        </div>
      </div>
    </footer>
  );
};
