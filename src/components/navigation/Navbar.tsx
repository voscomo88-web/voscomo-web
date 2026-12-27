import React, { useEffect, useRef, useState } from 'react';
import { Menu, X, ArrowUpRight, Volume2, VolumeX } from 'lucide-react';
import { VoscomoLogo } from '../branding/VoscomoLogo';
import { useVoscomoRouter } from '../../context/RouterContext';
import { useIntroAudio } from '../../context/IntroAudioContext';
import { VOSCOMO_ROUTES, type VoscomoRoute } from '../../lib/navigation';
import { computeScrollProgress } from '../../lib/motionProfile';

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
  const { route, projectStoryId, transitionKey, navigate, openInquiryDrawer } = useVoscomoRouter();
  const { isActive, isPlaying, isMuted, remainingSec, toggleMute } = useIntroAudio();
  const [mobileOpen, setMobileOpen] = useState(false);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const soundEnabled = isPlaying && !isMuted;

  const isArchitecturalLight =
    !projectStoryId && VOSCOMO_ROUTES[route]?.divisionTheme === 'architectural';
  const isHomeRoute = route === '/' || route === '/studio';
  const isWorkGroupRoute =
    Boolean(projectStoryId) ||
    route === '/work' ||
    route === '/motion' ||
    route === '/still' ||
    route === '/design';

  // Passive, rAF-throttled reading progress rail (zero React re-renders on scroll)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    let rafId: number | null = null;

    const update = () => {
      rafId = null;
      const bar = progressBarRef.current;
      if (!bar) return;
      const p = computeScrollProgress(
        window.scrollY,
        document.documentElement.scrollHeight,
        window.innerHeight,
      );
      bar.style.transform = `scaleX(${p.toFixed(4)})`;
    };

    const onScroll = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [route, projectStoryId]);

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
    <header
      className={`sticky top-0 z-40 w-full border-b transition-colors duration-500 backdrop-blur-md ${
        isArchitecturalLight
          ? 'bg-[#EAEAEA]/92 text-[#0B0B0B] border-black/10'
          : 'bg-[#0B0B0B]/92 text-white border-white/10'
      }`}
    >
      <div className="max-w-[1440px] mx-auto px-5 sm:px-10 h-14 sm:h-16 flex items-center justify-between gap-6">
        {/* Zone 1: Brand Wordmark */}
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
          <VoscomoLogo variant="lockup" invert={isArchitecturalLight} />
        </a>

        {/* Zone 2: Dedicated Full-Page Navigation (5 Pages) */}
        <nav aria-label="Primary Navigation" className="hidden lg:flex items-center gap-6 xl:gap-8">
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
                className={`relative py-1 text-xs font-medium tracking-[0.14em] uppercase whitespace-nowrap shrink-0 transition-colors ${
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
                    className="absolute left-0 right-0 -bottom-0.5 h-[2px] voscomo-spectrum-bar"
                  />
                )}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Active Soundtrack Control + Dedicated Contact Page CTA + Mobile Menu */}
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
                <Volume2 className="w-3.5 h-3.5 voscomo-accent-text shrink-0" />
              ) : (
                <VolumeX className="w-3.5 h-3.5 shrink-0" />
              )}
              <span className="hidden sm:inline">{remainingSec}s</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => openInquiryDrawer('general')}
            className={`hidden sm:inline-flex items-center gap-2 px-4 py-2 min-h-[40px] text-xs font-semibold tracking-[0.14em] uppercase whitespace-nowrap shrink-0 transition-all hover:-translate-y-0.5 cursor-pointer text-white ${
              isArchitecturalLight ? 'bg-[#0B0B0B]' : 'bg-[#0B0B0B]/85 border'
            }`}
            style={
              isArchitecturalLight
                ? undefined
                : {
                    borderColor: 'var(--page-accent)',
                    boxShadow: '0 0 20px -6px var(--page-glow-1)',
                  }
            }
          >
            <span>Start a Project</span>
            <ArrowUpRight className="w-3.5 h-3.5" style={!isArchitecturalLight ? { color: 'var(--page-accent)' } : undefined} />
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

      {/* Animated dynamic spectrum edge + passive GPU scroll reading progress rail */}
      <div className="relative h-[2px] w-full overflow-hidden">
        <div
          key={transitionKey}
          aria-hidden="true"
          className={`absolute inset-0 voscomo-spectrum-bar ${
            transitionKey > 0 ? 'voscomo-spectrum-bar-enter' : 'opacity-45'
          }`}
        />
        <div
          ref={progressBarRef}
          aria-hidden="true"
          data-testid="scroll-progress-rail"
          className="absolute inset-0 origin-left will-change-transform"
          style={{
            transform: 'scaleX(0)',
            background: 'linear-gradient(90deg, rgba(255,255,255,0.65), var(--page-accent))',
            opacity: 0.78,
          }}
        />
      </div>

      {/* Responsive Mobile Navigation Drawer (5 Dedicated Pages) */}
      {mobileOpen && (
        <nav
          aria-label="Mobile Navigation"
          className={`lg:hidden border-t px-5 py-6 flex flex-col gap-1 ${
            isArchitecturalLight
              ? 'bg-[#EAEAEA] text-[#0B0B0B] border-black/10'
              : 'bg-[#0B0B0B] text-white border-white/10'
          }`}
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
                className={`py-3 min-h-[44px] flex items-center justify-between text-sm font-medium tracking-[0.16em] uppercase border-b border-current/10 ${
                  active ? 'voscomo-accent-text' : ''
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
            className="mt-4 w-full py-3.5 min-h-[44px] text-white text-xs font-semibold tracking-[0.18em] uppercase cursor-pointer"
            style={{ background: 'var(--page-gradient)' }}
          >
            Start a Project
          </button>
        </nav>
      )}
    </header>
  );
};
