import React, { useEffect, useState } from 'react';
import { Menu, X, ArrowUpRight, Volume2, VolumeX } from 'lucide-react';
import { VoscomoLogo } from '../branding/VoscomoLogo';
import { useVoscomoRouter } from '../../context/RouterContext';
import { useIntroAudio } from '../../context/IntroAudioContext';
import { VOSCOMO_ROUTES, type VoscomoRoute } from '../../lib/navigation';

const PRIMARY_NAV_ITEMS: Array<{ label: string; route: VoscomoRoute }> = [
  { label: 'Home', route: '/' },
  { label: 'Studio', route: '/studio' },
  { label: 'Videography', route: '/motion' },
  { label: 'Photography', route: '/still' },
  { label: 'Digital Design', route: '/design' },
  { label: 'School World', route: '/school-world' },
  { label: 'Universe', route: '/universe' },
  { label: 'Contact', route: '/contact' },
];

export const Navbar: React.FC = () => {
  const { route, navigate, openInquiryDrawer } = useVoscomoRouter();
  const { isActive, isPlaying, isMuted, remainingSec, toggleMute } = useIntroAudio();
  const [mobileOpen, setMobileOpen] = useState(false);
  const soundEnabled = isPlaying && !isMuted;

  const isArchitecturalLight = VOSCOMO_ROUTES[route]?.divisionTheme === 'architectural';

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mobileOpen]);

  const handleNav = (target: VoscomoRoute) => {
    setMobileOpen(false);
    navigate(target);
  };

  return (
    <header
      className={`sticky top-0 z-40 w-full border-b transition-colors duration-300 ${
        isArchitecturalLight
          ? 'bg-[#EAEAEA]/95 text-[#0B0B0B] border-black/10'
          : 'bg-[#0B0B0B]/95 text-white border-white/10'
      }`}
    >
      <div className="max-w-[1440px] mx-auto px-5 sm:px-10 h-14 sm:h-16 flex items-center justify-between gap-6">
        {/* Zone 1: Brand Wordmark */}
        <a
          href="/studio"
          onClick={(e) => {
            e.preventDefault();
            handleNav('/studio');
          }}
          className="shrink-0 whitespace-nowrap focus-visible:outline-2"
          aria-label="VOSCOMO Studio Home"
        >
          <VoscomoLogo variant="lockup" invert={isArchitecturalLight} />
        </a>

        {/* Zone 2: Single-line Primary Navigation */}
        <nav aria-label="Primary Navigation" className="hidden lg:flex items-center gap-3.5 xl:gap-5">
          {PRIMARY_NAV_ITEMS.map((item) => {
            const active = route === item.route;
            return (
              <a
                key={item.route}
                href={item.route}
                onClick={(e) => {
                  e.preventDefault();
                  handleNav(item.route);
                }}
                className={`relative py-1 text-[11px] xl:text-xs font-medium tracking-[0.12em] uppercase whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? isArchitecturalLight
                      ? 'text-[#0B0B0B]'
                      : 'text-white'
                    : isArchitecturalLight
                      ? 'text-[#0B0B0B]/65 hover:text-[#0B0B0B]'
                      : 'text-white/65 hover:text-white'
                }`}
              >
                {item.label}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute left-0 right-0 -bottom-0.5 h-[2px] bg-[#FF4D00]"
                  />
                )}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Active Intro Soundtrack Control + Primary Action + Mobile Menu Trigger */}
        <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
          {isActive && (
            <button
              type="button"
              data-audio-toggle="true"
              data-testid="navbar-sound-toggle"
              onClick={toggleMute}
              aria-label={soundEnabled ? 'Mute soundtrack' : 'Play soundtrack'}
              className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 min-h-[40px] text-xs tracking-wider uppercase border transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                isArchitecturalLight
                  ? 'border-black/20 text-[#0B0B0B]/80 hover:text-[#0B0B0B] hover:border-black/45'
                  : 'border-white/20 text-white/80 hover:text-white hover:border-white/45'
              }`}
            >
              {soundEnabled ? (
                <Volume2 className="w-3.5 h-3.5 text-[#FF4D00] shrink-0" />
              ) : (
                <VolumeX className="w-3.5 h-3.5 shrink-0" />
              )}
              <span className="hidden sm:inline">{remainingSec}s</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => openInquiryDrawer('general')}
            className={`hidden sm:inline-flex items-center gap-2 px-4 py-2 min-h-[40px] text-xs font-semibold tracking-[0.14em] uppercase whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              isArchitecturalLight
                ? 'bg-[#0B0B0B] text-white hover:bg-[#FF4D00]'
                : 'bg-[#FF4D00] text-white hover:bg-[#D94E1F]'
            }`}
          >
            <span>Start a Project</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden inline-flex items-center justify-center w-11 h-11 border border-current/20 cursor-pointer"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Responsive Mobile Navigation Drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile Navigation"
          className={`lg:hidden border-t px-5 py-6 flex flex-col gap-1 ${
            isArchitecturalLight
              ? 'bg-[#EAEAEA] text-[#0B0B0B] border-black/10'
              : 'bg-[#0B0B0B] text-white border-white/10'
          }`}
        >
          {[
            ...PRIMARY_NAV_ITEMS,
            { label: 'Creative Direction', route: '/creative-direction' as VoscomoRoute },
            { label: 'Fashion Venture', route: '/fashion' as VoscomoRoute },
            { label: 'Journal', route: '/journal' as VoscomoRoute },
          ].map((item) => {
            const active = route === item.route;
            return (
              <a
                key={item.route}
                href={item.route}
                onClick={(e) => {
                  e.preventDefault();
                  handleNav(item.route);
                }}
                className={`py-3 min-h-[44px] flex items-center justify-between text-sm font-medium tracking-[0.16em] uppercase border-b border-current/10 ${
                  active ? 'text-[#FF4D00]' : ''
                }`}
              >
                <span>{item.label}</span>
                <ArrowUpRight className="w-4 h-4 opacity-50" />
              </a>
            );
          })}
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              openInquiryDrawer('general');
            }}
            className="mt-4 w-full py-3.5 min-h-[44px] bg-[#FF4D00] text-white text-xs font-semibold tracking-[0.18em] uppercase cursor-pointer"
          >
            Start a Project
          </button>
        </nav>
      )}
    </header>
  );
};
