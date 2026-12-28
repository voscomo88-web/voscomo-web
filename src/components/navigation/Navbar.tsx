import React, { useEffect, useState } from 'react';
import { Menu, X, ArrowUpRight, Volume2, VolumeX } from 'lucide-react';
import { VoscomoLogo } from '../branding/VoscomoLogo';
import { useVoscomoRouter } from '../../context/RouterContext';
import { useIntroAudio } from '../../context/IntroAudioContext';
import type { VoscomoRoute } from '../../lib/navigation';

interface PrimaryNavItem {
  label: string;
  href: string;
  route: VoscomoRoute;
}

const PRIMARY_NAV_ITEMS: PrimaryNavItem[] = [
  { label: 'Home', href: '/', route: '/' },
  { label: 'Work', href: '/work', route: '/work' },
  { label: 'Colour Science', href: '/colour-science', route: '/colour-science' },
  { label: 'About', href: '/about', route: '/about' },
  { label: 'Contact', href: '/contact', route: '/contact' },
];

export const Navbar: React.FC = () => {
  const { route, projectStoryId, navigate, openInquiryDrawer } = useVoscomoRouter();
  const { isActive, isPlaying, isMuted, remainingSec, toggleMute } = useIntroAudio();
  const [mobileOpen, setMobileOpen] = useState(false);
  const soundEnabled = isPlaying && !isMuted;

  const isHomeRoute = route === '/' || route === '/studio';
  const isWorkGroupRoute =
    Boolean(projectStoryId) ||
    route === '/work' ||
    route === '/motion' ||
    route === '/still' ||
    route === '/design';

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mobileOpen]);

  const handleNavItem = (item: PrimaryNavItem) => {
    setMobileOpen(false);
    navigate(item.route);
  };

  const isItemActive = (item: PrimaryNavItem): boolean => {
    if (item.route === '/') return isHomeRoute;
    if (item.route === '/work') return isWorkGroupRoute;
    return route === item.route;
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-[#0B0B0B]/95 backdrop-blur-md border-b border-white/10">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-10 h-14 sm:h-16 flex items-center justify-between gap-6">
        {/* Brand Identity */}
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            setMobileOpen(false);
            navigate('/');
          }}
          className="shrink-0 whitespace-nowrap focus-visible:outline-2"
          aria-label="VOSCOMO Studio Home"
        >
          <VoscomoLogo variant="lockup" />
        </a>

        {/* Primary Navigation */}
        <nav aria-label="Primary Navigation" className="hidden lg:flex items-center gap-7 xl:gap-9">
          {PRIMARY_NAV_ITEMS.map((item) => {
            const active = isItemActive(item);
            return (
              <a
                key={item.label}
                href={item.href}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavItem(item);
                }}
                aria-current={active ? 'page' : undefined}
                className={`relative py-1 text-[11px] font-medium tracking-[0.16em] uppercase whitespace-nowrap shrink-0 transition-colors ${
                  active ? 'text-[#F4F2EF]' : 'text-[#D9D9D9]/65 hover:text-[#F4F2EF]'
                }`}
              >
                {item.label}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute left-0 right-0 -bottom-0.5 h-[1px] bg-white"
                  />
                )}
              </a>
            );
          })}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
          {isActive && (
            <button
              type="button"
              data-audio-toggle="true"
              data-testid="navbar-sound-toggle"
              onClick={toggleMute}
              aria-label={soundEnabled ? 'Mute soundtrack' : 'Play soundtrack'}
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 min-h-[38px] text-[11px] tracking-[0.14em] uppercase border border-white/20 text-white/85 hover:border-white/50 hover:text-white transition-colors cursor-pointer whitespace-nowrap tabular-nums"
            >
              {soundEnabled ? (
                <Volume2 className="w-3.5 h-3.5 shrink-0 text-white" />
              ) : (
                <VolumeX className="w-3.5 h-3.5 shrink-0" />
              )}
              <span className="hidden sm:inline">{remainingSec}s</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => openInquiryDrawer('general')}
            className="hidden sm:inline-flex items-center gap-2 px-5 py-2 min-h-[38px] bg-white text-[#0B0B0B] text-[11px] font-semibold tracking-[0.16em] uppercase hover:opacity-88 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Start a Project</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 border border-white/20 text-white cursor-pointer"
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
          className="lg:hidden bg-[#0B0B0B] border-t border-white/10 px-5 py-6 flex flex-col gap-1 text-white"
        >
          {PRIMARY_NAV_ITEMS.map((item) => {
            const active = isItemActive(item);
            return (
              <a
                key={item.label}
                href={item.href}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavItem(item);
                }}
                className={`py-3 min-h-[44px] flex items-center justify-between text-xs font-medium tracking-[0.18em] uppercase border-b border-white/10 ${
                  active ? 'text-white' : 'text-white/65'
                }`}
              >
                <span>{item.label}</span>
                <ArrowUpRight className="w-4 h-4 opacity-60" />
              </a>
            );
          })}
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              openInquiryDrawer('general');
            }}
            className="mt-5 w-full py-3.5 min-h-[44px] bg-white text-[#0B0B0B] hover:opacity-88 text-xs font-semibold tracking-[0.18em] uppercase cursor-pointer"
          >
            Start a Project
          </button>
        </nav>
      )}
    </header>
  );
};
