import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, ArrowUpRight, Play } from 'lucide-react';
import { useVoscomoRouter } from '../context/RouterContext';
import { useStudioData } from '../context/StudioDataContext';
import { VOSCOMO_ASSETS } from '../lib/media';
import { EditorialImage } from '../components/interactions/InteractivePrimitives';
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
    accent: '#2B7FFF',
    route: '/work' as const,
    summary: 'Motion, photography, and digital design presented with full editorial stories.',
    cta: 'Enter Archive',
  },
  {
    index: '02',
    title: 'Colour Science',
    accent: '#A855F7',
    route: '/colour-science' as const,
    summary: 'Interactive before-and-after grading lab and tonal calibration craft.',
    cta: 'Open Colour Lab',
  },
  {
    index: '03',
    title: 'About Studio',
    accent: '#10B981',
    route: '/about' as const,
    summary: 'Philosophy, disciplined process, and creative direction led by Ian Munene.',
    cta: 'Read Philosophy',
  },
  {
    index: '04',
    title: 'Contact & Brief',
    accent: '#FF4D00',
    route: '/contact' as const,
    summary: 'Project estimator, instant WhatsApp brief builder, and Web3Forms intake.',
    cta: 'Begin a Brief',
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
      const shift = computeHeroParallaxY(window.scrollY, 24);
      img.style.transform = `translate3d(0, ${shift}px, 0) scale(${(1 + shift / 950).toFixed(4)})`;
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
    <div className="bg-transparent text-white">
      {/* 1. THIN WIDESCREEN CINEMATIC HERO BANNER */}
      <div
        className="w-full bg-[#0B0B0B] overflow-hidden border-b border-white/10"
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

      {/* 2. HERO CONTENT — Obsidian Flagship & Burnt Orange */}
      <section
        id="hero"
        className="max-w-[1440px] mx-auto px-5 sm:px-10 pt-10 pb-16 lg:pt-12 lg:pb-20"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-between">
            <div>
              <p className="voscomo-hero-reveal text-[11px] font-semibold tracking-[0.26em] uppercase text-[var(--page-accent)]">
                VOSCOMO Creative Studio · Digital Flagship
              </p>
              <h1 className="voscomo-hero-reveal-delay-1 voscomo-headline mt-4 font-display font-extrabold text-[clamp(1.9rem,4.9vw,3.9rem)] leading-[1.02] tracking-[-0.028em] text-white">
                We create what the eye{' '}
                <span className="voscomo-accent-gradient-text">remembers.</span>
              </h1>
              <p className="voscomo-hero-reveal-delay-2 mt-5 text-base sm:text-xl text-white/75 max-w-xl leading-relaxed">
                High-tier cinema, elite photography, and avant-garde digital design.
              </p>
            </div>

            <div className="mt-9 pt-7 border-t border-white/12 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => navigateToWork('all')}
                className="voscomo-btn-primary inline-flex items-center gap-3 px-7 py-3.5 min-h-[46px] text-[11px] font-semibold tracking-[0.18em] uppercase cursor-pointer whitespace-nowrap"
              >
                <span>Explore Our Work</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => setShowreelOpen(true)}
                className="inline-flex items-center gap-3 px-5 py-3 min-h-[46px] border border-white/20 hover:border-white/60 text-[11px] font-semibold tracking-[0.18em] uppercase text-white/90 hover:text-white transition-colors cursor-pointer whitespace-nowrap"
              >
                <Play className="w-3.5 h-3.5 fill-current text-white" />
                <span>Showreel Preview</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="h-full min-h-[280px] lg:min-h-[380px] relative bg-[#141414] overflow-hidden border border-white/15">
              <EditorialImage
                src={VOSCOMO_ASSETS.heroCinema}
                alt="Luxury concrete cliffside residence cinema production at twilight"
                title="VOSCOMO Motion Production Frame"
                priority
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent pointer-events-none" />
              <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-7 text-white flex items-end justify-between gap-4">
                <div>
                  <p className="text-[10px] font-mono tracking-[0.22em] uppercase text-[var(--page-accent)]">
                    Showreel Frame · 2026
                  </p>
                  <p className="mt-1.5 font-display font-bold text-xl leading-tight">
                    Architectural Light &amp; Motion
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowreelOpen(true)}
                  aria-label="Play VOSCOMO showreel preview"
                  className="shrink-0 w-11 h-11 bg-white text-[#0B0B0B] hover:opacity-88 flex items-center justify-center transition-opacity cursor-pointer"
                >
                  <Play className="w-4 h-4 fill-current ml-0.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. DEDICATED FULL-PAGE CHAPTERS */}
      <section
        className="bg-[#111113]/85 border-y border-white/10 py-16 sm:py-24"
        aria-labelledby="pages-heading"
      >
        <div className="max-w-[1440px] mx-auto px-5 sm:px-10">
          <DynamicReveal className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <p className="text-[11px] font-semibold tracking-[0.24em] uppercase text-[var(--page-accent)]">
                Explore VOSCOMO
              </p>
              <h2
                id="pages-heading"
                className="voscomo-headline mt-2.5 font-display font-bold text-2xl sm:text-4xl tracking-[-0.02em] text-white"
              >
                Four Dedicated Experiences
              </h2>
            </div>
            <p className="text-sm text-white/65 max-w-sm leading-relaxed">
              Every chapter opens as its own full page with a dynamic corner colour wave and
              signature palette.
            </p>
          </DynamicReveal>

          <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {DEDICATED_PAGES.map((item, idx) => (
              <DynamicReveal key={item.route} delayMs={idx * 70}>
                <button
                  type="button"
                  onClick={() => navigate(item.route)}
                  className="voscomo-dynamic-card w-full h-full text-left bg-[#161618]/90 border border-white/12 p-7 flex flex-col justify-between gap-8 cursor-pointer transition-colors hover:bg-[#1C1C20]"
                >
                  <div>
                    <div className="flex items-center justify-between text-[11px] font-mono tracking-[0.16em]">
                      <span style={{ color: item.accent }}>{item.index}</span>
                      <span
                        className="w-2.5 h-2.5 rounded-full"
                        style={{ backgroundColor: item.accent }}
                        aria-hidden="true"
                      />
                    </div>
                    <h3 className="mt-6 font-display font-bold text-xl text-white">
                      {item.title}
                    </h3>
                    <p className="mt-3 text-sm text-white/68 leading-relaxed">{item.summary}</p>
                  </div>
                  <span
                    className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.16em] uppercase"
                    style={{ color: item.accent }}
                  >
                    <span>{item.cta}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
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
        className="bg-transparent text-white py-20 lg:py-28"
        aria-labelledby="selected-work-heading"
      >
        <div className="max-w-[1440px] mx-auto px-5 sm:px-10">
          <DynamicReveal className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-10 border-b border-white/12">
            <div>
              <p className="text-[11px] font-semibold tracking-[0.24em] uppercase text-[var(--page-accent)]">
                Selected Works
              </p>
              <h2
                id="selected-work-heading"
                className="voscomo-headline mt-2.5 font-display font-bold text-2xl sm:text-4xl tracking-[-0.02em]"
              >
                Motion, Photography &amp; Digital Design
              </h2>
            </div>

            <button
              type="button"
              onClick={() => navigateToWork('all')}
              className="self-start md:self-end inline-flex items-center gap-2.5 px-6 py-3 min-h-[44px] border border-white/25 hover:border-white/65 text-[11px] font-semibold tracking-[0.16em] uppercase text-white transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>View Full Archive</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </DynamicReveal>

          <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {previewWorks.map((project, idx) => {
              const meta = WORK_DIVISION_META[project.division];
              return (
                <DynamicReveal key={project.id} delayMs={Math.min(idx % 3, 2) * 70}>
                  <article className="voscomo-dynamic-card h-full border border-white/12 bg-[#121215]/90 flex flex-col">
                    <button
                      type="button"
                      onClick={() => navigateToProject(project.id)}
                      aria-label={`Read project story: ${project.title}`}
                      className="block w-full aspect-[16/10] bg-[#141414] overflow-hidden cursor-pointer text-left"
                    >
                      {project.imageUrl ? (
                        <EditorialImage
                          src={project.imageUrl}
                          alt={project.title}
                          className="w-full h-full object-cover"
                        />
                      ) : project.videoUrl ? (
                        <video
                          src={`${project.videoUrl}#t=0.3`}
                          muted
                          playsInline
                          preload="metadata"
                          className="w-full h-full object-cover"
                        />
                      ) : null}
                    </button>
                    <div className="p-6 flex-1 flex flex-col justify-between gap-6">
                      <div>
                        <div className="flex flex-wrap items-center gap-x-2 text-[10px] font-mono uppercase tracking-[0.16em] text-white/55">
                          <span className="text-[var(--page-accent)]">{meta.shortLabel}</span>
                          <span aria-hidden="true">·</span>
                          <span>{project.category}</span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">{project.year}</span>
                        </div>
                        <h3 className="mt-3 font-display font-semibold text-lg text-white leading-snug">
                          <button
                            type="button"
                            onClick={() => navigateToProject(project.id)}
                            className="text-left hover:text-[var(--page-accent)] transition-colors cursor-pointer"
                          >
                            {project.title}
                          </button>
                        </h3>
                        <p className="mt-2.5 text-sm text-white/68 leading-relaxed line-clamp-2">
                          {project.description}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => navigateToProject(project.id)}
                        className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.16em] uppercase text-white/85 hover:text-[var(--page-accent)] transition-colors cursor-pointer self-start"
                      >
                        <span>Read Project Story</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </article>
                </DynamicReveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. COMMISSION CTA */}
      <section className="border-t border-white/12 bg-[#111113]/90 py-20 lg:py-24">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-10 flex flex-col lg:flex-row lg:items-center justify-between gap-10">
          <DynamicReveal className="max-w-2xl">
            <p className="text-[11px] font-semibold tracking-[0.24em] uppercase text-[var(--page-accent)]">
              Start a Project
            </p>
            <h2 className="voscomo-headline mt-3 font-display font-bold text-3xl sm:text-5xl tracking-[-0.025em] leading-[1.06] text-white">
              Let&apos;s shape something{' '}
              <span className="voscomo-accent-gradient-text">unforgettable.</span>
            </h2>
            <p className="mt-4 text-sm sm:text-base text-white/70 leading-relaxed max-w-xl">
              Open our Contact page for the project estimator, direct WhatsApp brief builder, and
              studio inquiry form.
            </p>
          </DynamicReveal>
          <DynamicReveal delayMs={80}>
            <button
              type="button"
              onClick={() => navigate('/contact')}
              className="voscomo-btn-primary inline-flex items-center gap-3 px-8 py-4 min-h-[50px] text-[11px] font-semibold tracking-[0.18em] uppercase cursor-pointer whitespace-nowrap"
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
