import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, ArrowUpRight, Play } from 'lucide-react';
import { useVoscomoRouter } from '../context/RouterContext';
import { useStudioData } from '../context/StudioDataContext';
import { VOSCOMO_ASSETS } from '../lib/media';
import {
  EditorialImage,
  MagneticButton,
  PerspectiveCard,
} from '../components/interactions/InteractivePrimitives';
import { DynamicReveal } from '../components/interactions/DynamicReveal';
import { ShowreelModal } from '../components/modals/ShowreelModal';
import type { PortfolioProject } from '../data/portfolioData';
import { mediaPostToPortfolioProject } from '../lib/mediaPosts';
import { WORK_DIVISION_META } from '../lib/projectStories';
import { computeHeroParallaxY, detectHardwareMotionProfile } from '../lib/motionProfile';

const DEDICATED_PAGES = [
  {
    index: '01',
    title: 'Portfolio Work',
    route: '/work' as const,
    accent: '#FF4D00',
    glow: 'linear-gradient(90deg, #FF4D00, #FF2E7E, #7B2FFF)',
    summary: 'Motion, Photography & Digital Design archive with full project stories.',
    cta: 'Open Work Page',
  },
  {
    index: '02',
    title: 'Colour Science',
    route: '/colour-science' as const,
    accent: '#00D4FF',
    glow: 'linear-gradient(90deg, #00D4FF, #7B2FFF, #FFB800)',
    summary: 'Interactive before-and-after grading lab and tone calibration pipeline.',
    cta: 'Open Colour Lab',
  },
  {
    index: '03',
    title: 'About Studio',
    route: '/about' as const,
    accent: '#F5A623',
    glow: 'linear-gradient(90deg, #FF6B2B, #F5A623, #E11D74)',
    summary: 'Studio philosophy, creative workflow, and Ian Munene founder credit.',
    cta: 'Open About Page',
  },
  {
    index: '04',
    title: 'Contact & Brief',
    route: '/contact' as const,
    accent: '#FF3366',
    glow: 'linear-gradient(90deg, #FF4D00, #FF3366, #FFAA00)',
    summary: 'Project estimator, direct WhatsApp shortcuts, and studio inquiry form.',
    cta: 'Open Contact Page',
  },
];

export const HomePage: React.FC = () => {
  const { navigate, navigateToWork, navigateToProject, openInquiryDrawer } = useVoscomoRouter();
  const { curatedProjects, mediaPosts } = useStudioData();
  const [showreelOpen, setShowreelOpen] = useState(false);
  const bannerImgRef = useRef<HTMLImageElement | null>(null);

  // Subtle GPU-composited hero banner micro-parallax on capable hardware (zero React re-renders)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (!detectHardwareMotionProfile().enableParallax) return;

    let rafId: number | null = null;
    const apply = () => {
      rafId = null;
      const img = bannerImgRef.current;
      if (!img) return;
      const shift = computeHeroParallaxY(window.scrollY, 26);
      img.style.transform = `translate3d(0, ${shift}px, 0) scale(${(1 + shift / 900).toFixed(4)})`;
    };
    const onScroll = () => {
      if (window.scrollY > 520) return;
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(apply);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  const liveUploads = mediaPosts.map(mediaPostToPortfolioProject);
  const curatedHighlights: PortfolioProject[] = [
    curatedProjects.videography[0],
    curatedProjects.photography[0],
    curatedProjects.digitalDesign[0],
    curatedProjects.videography[1],
    curatedProjects.photography[1],
    curatedProjects.digitalDesign[1],
  ].filter((p): p is PortfolioProject => Boolean(p));

  const previewWorks: PortfolioProject[] =
    liveUploads.length > 0
      ? [...liveUploads.slice(0, 3), ...curatedHighlights].slice(0, 6)
      : curatedHighlights;

  return (
    <div className="bg-transparent text-[#0B0B0B]">
      {/* 1. THIN WIDESCREEN CINEMATIC HERO BANNER */}
      <div
        className="w-full bg-[#0B0B0B] overflow-hidden border-b border-black/15"
        data-testid="home-hero-banner"
      >
        <img
          ref={bannerImgRef}
          src="/images/hero-banner.png"
          alt="VOSCOMO Creative Studio — Videography, Photography and Digital Design banner"
          width={1920}
          height={1079}
          loading="eager"
          fetchPriority="high"
          decoding="async"
          className="w-full h-auto md:h-[250px] lg:h-[270px] xl:h-[295px] 2xl:h-[380px] md:object-cover md:object-[center_36%] block max-w-[1920px] mx-auto will-change-transform"
        />
      </div>

      {/* 2. HERO CONTENT */}
      <section
        id="hero"
        className="max-w-[1440px] mx-auto px-5 sm:px-10 pt-8 pb-14 lg:pt-8 lg:pb-16"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-between">
            <div>
              <p className="voscomo-hero-reveal text-xs font-medium tracking-[0.22em] uppercase text-[#0B0B0B]/65">
                VOSCOMO Creative Studio · Digital Flagship
              </p>
              <h1 className="voscomo-hero-reveal-delay-1 voscomo-headline mt-3 font-display font-extrabold text-[clamp(1.62rem,5.2vw,3.65rem)] leading-[1.03] tracking-[-0.025em] text-[#0B0B0B]">
                WE CREATE WHAT THE EYE REMEMBERS.
              </h1>
              <p className="voscomo-hero-reveal-delay-2 mt-4 text-base sm:text-lg text-[#0B0B0B]/75 max-w-xl leading-relaxed">
                High-Tier Cinema, Elite Photography, Avant-Garde Digital Design.
              </p>
            </div>

            <div className="mt-7 pt-6 border-t border-black/15 flex flex-wrap items-center gap-4">
              <MagneticButton
                type="button"
                onClick={() => navigateToWork('all')}
                className="inline-flex items-center gap-3 px-7 py-3.5 min-h-[46px] bg-[#0B0B0B] text-white hover:bg-[var(--page-accent)] text-xs font-semibold tracking-[0.16em] uppercase transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>Explore Our Work</span>
                <ArrowRight className="w-4 h-4" />
              </MagneticButton>

              <button
                type="button"
                onClick={() => setShowreelOpen(true)}
                className="inline-flex items-center gap-2.5 px-3 py-3 min-h-[46px] text-xs font-semibold tracking-[0.16em] uppercase text-[#0B0B0B]/80 hover:text-[var(--page-accent)] transition-colors cursor-pointer whitespace-nowrap"
              >
                <span className="w-9 h-9 rounded-full border border-current flex items-center justify-center">
                  <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                </span>
                <span>Showreel Preview</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-5">
            <PerspectiveCard className="h-full min-h-[280px] lg:min-h-[380px] relative bg-[#141414] overflow-hidden group border border-black/10">
              <EditorialImage
                src={VOSCOMO_ASSETS.heroCinema}
                alt="Luxury concrete cliffside residence cinema production at twilight"
                title="VOSCOMO Motion Production Frame"
                priority
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent pointer-events-none" />
              <div className="absolute bottom-0 left-0 right-0 p-6 text-white flex items-end justify-between gap-4">
                <div>
                  <p className="text-[11px] tracking-[0.18em] uppercase text-[#FF4D00]">
                    Showreel Frame
                  </p>
                  <p className="mt-1 font-display text-lg font-semibold">
                    High-Tier Cinema &amp; Architectural Light
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowreelOpen(true)}
                  aria-label="Play VOSCOMO showreel preview"
                  className="shrink-0 w-11 h-11 bg-white text-[#0B0B0B] hover:bg-[#FF4D00] hover:text-white flex items-center justify-center transition-colors cursor-pointer"
                >
                  <Play className="w-4 h-4 fill-current ml-0.5" />
                </button>
              </div>
            </PerspectiveCard>
          </div>
        </div>
      </section>

      {/* 3. DEDICATED FULL-PAGE PORTALS (Each Destination Opens Its Own Page) */}
      <section
        className="bg-white/80 backdrop-blur-sm border-y border-black/10 py-16 sm:py-20"
        aria-labelledby="pages-heading"
      >
        <div className="max-w-[1440px] mx-auto px-5 sm:px-10">
          <DynamicReveal>
            <p className="text-xs tracking-[0.22em] uppercase voscomo-accent-text">
              Explore VOSCOMO
            </p>
            <h2
              id="pages-heading"
              className="voscomo-headline mt-2 font-display font-bold text-2xl sm:text-4xl tracking-tight text-[#0B0B0B]"
            >
              Every Experience on Its Own Dedicated Page
            </h2>
          </DynamicReveal>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {DEDICATED_PAGES.map((item, idx) => (
              <DynamicReveal key={item.route} delayMs={idx * 70}>
                <button
                  type="button"
                  onClick={() => navigate(item.route)}
                  className="voscomo-dynamic-card w-full h-full text-left bg-[#FAFAFA] border border-black/12 p-6 flex flex-col justify-between gap-6 cursor-pointer group overflow-hidden"
                >
                  <div>
                    <div
                      aria-hidden="true"
                      className="h-1.5 w-full mb-5"
                      style={{ background: item.glow }}
                    />
                    <span className="font-mono text-xs text-[#0B0B0B]/50">{item.index}</span>
                    <h3 className="mt-2 font-display font-bold text-xl text-[#0B0B0B] group-hover:text-[var(--page-accent)] transition-colors">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm text-[#0B0B0B]/70 leading-relaxed">
                      {item.summary}
                    </p>
                  </div>
                  <span
                    className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.14em] uppercase transition-colors"
                    style={{ color: item.accent }}
                  >
                    <span>{item.cta}</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                  </span>
                </button>
              </DynamicReveal>
            ))}
          </div>
        </div>
      </section>

      {/* 4. SELECTED WORK PREVIEW */}
      <section
        id="work"
        className="bg-[#0B0B0B] text-white py-20 lg:py-24 relative overflow-hidden"
        aria-labelledby="selected-work-heading"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 right-0 w-[44vmax] h-[44vmax] rounded-full opacity-35"
          style={{
            background:
              'radial-gradient(circle at center, rgba(255,77,0,0.32), rgba(255,46,126,0.18) 45%, transparent 72%)',
          }}
        />
        <div className="relative max-w-[1440px] mx-auto px-5 sm:px-10">
          <DynamicReveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-10">
            <div>
              <p className="text-xs tracking-[0.22em] uppercase voscomo-accent-text">
                Selected Work Preview
              </p>
              <h2
                id="selected-work-heading"
                className="voscomo-headline mt-3 font-display font-bold text-3xl sm:text-4xl tracking-tight"
              >
                Motion, Photography &amp; Digital Design
              </h2>
            </div>

            <button
              type="button"
              onClick={() => navigateToWork('all')}
              className="self-start sm:self-end inline-flex items-center gap-2.5 px-5 py-3 min-h-[44px] border border-white/25 hover:border-[var(--page-accent)] hover:bg-[var(--page-accent)] text-white text-xs font-semibold tracking-[0.14em] uppercase transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>View All Work</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </DynamicReveal>

          <div
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8"
            data-testid="public-gallery-feed"
          >
            {previewWorks.map((work, idx) => {
              const divMeta = WORK_DIVISION_META[work.division];
              const hasImage = Boolean(work.imageUrl);
              const hasVideo = Boolean(work.videoUrl);

              return (
                <DynamicReveal key={work.id} delayMs={idx * 55}>
                  <article className="voscomo-dynamic-card h-full border border-white/15 bg-[#121216] overflow-hidden flex flex-col group">
                    <button
                      type="button"
                      onClick={() => navigateToProject(work.id)}
                      aria-label={`Read project story: ${work.title}`}
                      className="block w-full aspect-[16/10] overflow-hidden bg-[#141414] relative text-left cursor-pointer"
                    >
                      {hasImage ? (
                        <EditorialImage
                          src={work.imageUrl}
                          alt={work.title}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                        />
                      ) : hasVideo ? (
                        <video
                          src={`${work.videoUrl}#t=0.3`}
                          muted
                          playsInline
                          preload="metadata"
                          className="w-full h-full object-cover"
                        />
                      ) : null}
                      {hasVideo && (
                        <span
                          aria-hidden="true"
                          className="absolute inset-0 flex items-center justify-center bg-black/30 group-hover:bg-black/45 transition-colors"
                        >
                          <span className="w-12 h-12 rounded-full bg-[#0B0B0B]/85 border border-white/75 flex items-center justify-center text-white group-hover:bg-[#FF4D00] group-hover:border-[#FF4D00] transition-colors">
                            <Play className="w-5 h-5 fill-current ml-0.5" />
                          </span>
                        </span>
                      )}
                    </button>

                    <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                      <div>
                        <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono uppercase tracking-[0.12em] text-white/55">
                          <span className="voscomo-accent-text">{divMeta.shortLabel}</span>
                          <span aria-hidden="true">·</span>
                          <span>{work.category}</span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">{work.year}</span>
                        </div>
                        <h3 className="mt-2.5 font-display font-bold text-lg text-white leading-snug">
                          <button
                            type="button"
                            onClick={() => navigateToProject(work.id)}
                            className="text-left hover:text-[var(--page-accent)] transition-colors cursor-pointer"
                          >
                            {work.title}
                          </button>
                        </h3>
                        <p className="mt-2 text-sm text-[#EAEAEA]/70 leading-relaxed line-clamp-2">
                          {work.description}
                        </p>
                      </div>

                      <div className="pt-4 border-t border-white/10">
                        <button
                          type="button"
                          onClick={() => navigateToProject(work.id)}
                          className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.14em] uppercase voscomo-accent-text hover:text-white transition-colors cursor-pointer whitespace-nowrap"
                        >
                          <span>Read Project Story</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </article>
                </DynamicReveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. CONCISE COMMISSION BANNER -> DEDICATED /CONTACT PAGE */}
      <section className="bg-[#EAEAEA] text-[#0B0B0B] py-16 sm:py-20 border-t border-black/10">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <DynamicReveal className="max-w-2xl">
            <p className="text-xs tracking-[0.22em] uppercase voscomo-accent-text">
              Start a Commission
            </p>
            <h2 className="voscomo-headline mt-2 font-display font-extrabold text-3xl sm:text-4xl tracking-tight">
              LET&apos;S CREATE SOMETHING DISTINCTIVE.
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#0B0B0B]/75 leading-relaxed">
              Open the dedicated Contact page for our project estimator, instant WhatsApp brief
              builder, and studio inquiry form.
            </p>
          </DynamicReveal>
          <DynamicReveal delayMs={90}>
            <button
              type="button"
              onClick={() => navigate('/contact')}
              className="inline-flex items-center gap-3 px-8 py-4 min-h-[50px] text-white text-xs font-semibold tracking-[0.16em] uppercase transition-transform hover:-translate-y-0.5 cursor-pointer whitespace-nowrap"
              style={{ background: 'var(--page-gradient)' }}
            >
              <span>Open Contact Page</span>
              <ArrowUpRight className="w-4 h-4" />
            </button>
          </DynamicReveal>
        </div>
      </section>

      {/* Full-Screen Theater Showreel Modal */}
      <ShowreelModal
        open={showreelOpen}
        onClose={() => setShowreelOpen(false)}
        onExploreMotion={() => navigateToWork('videography')}
        onStartProject={() => openInquiryDrawer('videography')}
      />
    </div>
  );
};
