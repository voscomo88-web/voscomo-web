import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowRight, ArrowUpRight, Download, Play, X } from 'lucide-react';
import { useVoscomoRouter } from '../context/RouterContext';
import { useStudioData } from '../context/StudioDataContext';
import { VOSCOMO_SERVICES } from '../data/services';
import { SCHOOL_WORLD_PHOTOS } from '../data/schoolWorldData';
import { VOSCOMO_ASSETS } from '../lib/media';
import {
  EditorialImage,
  MagneticButton,
  PerspectiveCard,
} from '../components/interactions/InteractivePrimitives';
import { LazySection } from '../components/interactions/LazySection';
import { BeforeAfterSlider } from '../components/interactions/BeforeAfterSlider';
import { ShowreelModal } from '../components/modals/ShowreelModal';
import { StudioFaqAccordion, StudioWorkflowStrip } from '../components/trust/StudioWorkflowAndFaq';
import { ProjectEstimator } from '../components/contact/ProjectEstimator';
import type { PortfolioProject } from '../data/portfolioData';

import { mediaPostToPortfolioProject } from '../lib/mediaPosts';

type HomePortfolioFilter = 'all' | 'videography' | 'photography' | 'digitalDesign' | 'school-world';

const HOME_PORTFOLIO_TABS: Array<{ id: HomePortfolioFilter; label: string }> = [
  { id: 'all', label: 'All Work' },
  { id: 'videography', label: 'Videography' },
  { id: 'photography', label: 'Photography' },
  { id: 'digitalDesign', label: 'Digital Design' },
  { id: 'school-world', label: 'School World' },
];

export const HomePage: React.FC = () => {
  const { navigate, openInquiryDrawer } = useVoscomoRouter();
  const { curatedProjects, mediaPosts } = useStudioData();
  const [portfolioFilter, setPortfolioFilter] = useState<HomePortfolioFilter>('all');
  const [showreelOpen, setShowreelOpen] = useState(false);
  const [selectedWork, setSelectedWork] = useState<PortfolioProject | null>(null);

  const liveUploads = mediaPosts.map(mediaPostToPortfolioProject);
  const curatedHighlights: PortfolioProject[] = [
    curatedProjects.videography[0],
    curatedProjects.photography[0],
    curatedProjects.digitalDesign[0],
    curatedProjects.creativeDirection[0],
  ].filter((p): p is PortfolioProject => Boolean(p));

  const schoolWorldHighlights: PortfolioProject[] = SCHOOL_WORLD_PHOTOS.slice(0, 4).map((photo) => ({
    id: photo.id,
    title: photo.title,
    division: 'photography',
    category: 'School World',
    description: photo.caption,
    directionNotes: `High-resolution campus archive (${photo.resolutionLabel}) available for one-tap download.`,
    imageUrl: photo.thumbnailUrl,
    year: photo.year,
    services: ['School World', 'Editorial Photography'],
    isConcept: false,
    published: true,
    aspect: 'portrait',
  }));

  const featuredWorks: PortfolioProject[] = (() => {
    if (portfolioFilter === 'school-world') return schoolWorldHighlights;
    if (portfolioFilter === 'videography') return curatedProjects.videography.slice(0, 4);
    if (portfolioFilter === 'photography') return curatedProjects.photography.slice(0, 4);
    if (portfolioFilter === 'digitalDesign') return curatedProjects.digitalDesign.slice(0, 4);
    return liveUploads.length > 0 ? [...liveUploads, ...curatedHighlights] : curatedHighlights;
  })();

  useEffect(() => {
    if (!selectedWork) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedWork(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [selectedWork]);

  return (
    <div className="bg-[#EAEAEA] text-[#0B0B0B]">
      {/* 1. HERO BANNER (full wide uncropped directly below navbar) */}
      <div className="w-full bg-[#0B0B0B]" data-testid="home-hero-banner">
        <img
          src="/images/hero-banner.png"
          alt="VOSCOMO Creative Studio — Videography, Photography and Digital Design banner"
          width={1920}
          height={1079}
          loading="eager"
          fetchPriority="high"
          decoding="async"
          className="w-full h-auto block max-w-[1920px] mx-auto"
        />
      </div>

      {/* 1B. HERO COMPOSITION */}
      <section className="max-w-[1440px] mx-auto px-5 sm:px-10 pt-10 pb-16 lg:pt-12 lg:pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          {/* Left Typographic Anchor */}
          <div className="lg:col-span-7 flex flex-col justify-between">
            <div>
              <p className="text-xs font-medium tracking-[0.22em] uppercase text-[#0B0B0B]/65">
                VOSCOMO Creative Studio · Digital Flagship
              </p>
              <h1 className="voscomo-headline mt-5 font-display font-extrabold text-[clamp(1.75rem,7vw,4.15rem)] leading-[1.02] tracking-[-0.025em] text-[#0B0B0B]">
                WE CREATE WHAT THE EYE REMEMBERS.
              </h1>
              <p className="mt-7 text-base sm:text-lg text-[#0B0B0B]/80 max-w-xl leading-relaxed">
                An independent visual production and creative direction identity, shaping ideas into
                distinctive cinematic, photographic and digital experiences.
              </p>
            </div>

            <div className="mt-10 pt-8 border-t border-black/15 flex flex-wrap items-center gap-4">
              <MagneticButton
                type="button"
                onClick={() => navigate('/motion')}
                className="inline-flex items-center gap-3 px-6 py-3.5 min-h-[44px] bg-[#0B0B0B] text-white hover:bg-[#FF4D00] text-xs font-semibold tracking-[0.16em] uppercase transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>Explore Divisions</span>
                <ArrowRight className="w-4 h-4" />
              </MagneticButton>

              <MagneticButton
                type="button"
                onClick={() => openInquiryDrawer('general')}
                className="inline-flex items-center gap-2.5 px-6 py-3.5 min-h-[44px] border border-[#0B0B0B] text-[#0B0B0B] hover:bg-[#0B0B0B] hover:text-white text-xs font-semibold tracking-[0.16em] uppercase transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>Start a Project</span>
                <ArrowUpRight className="w-4 h-4" />
              </MagneticButton>

              <button
                type="button"
                onClick={() => setShowreelOpen(true)}
                className="inline-flex items-center gap-2.5 px-4 py-3.5 min-h-[44px] text-xs font-semibold tracking-[0.16em] uppercase text-[#0B0B0B]/80 hover:text-[#FF4D00] transition-colors cursor-pointer whitespace-nowrap"
              >
                <span className="w-8 h-8 rounded-full border border-current flex items-center justify-center">
                  <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                </span>
                <span>Showreel Preview</span>
              </button>
            </div>
          </div>

          {/* Right Focal Cinema Plate with Subtle 3D Perspective */}
          <div className="lg:col-span-5">
            <PerspectiveCard className="h-full min-h-[340px] lg:min-h-[480px] relative bg-[#0B0B0B] overflow-hidden group">
              <EditorialImage
                src={VOSCOMO_ASSETS.heroCinema}
                alt="Luxury concrete cliffside residence cinema production at twilight"
                title="VOSCOMO Motion Production Frame"
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent pointer-events-none" />
              <div className="absolute bottom-0 left-0 right-0 p-6 text-white flex items-end justify-between gap-4">
                <div>
                  <p className="text-xs tracking-[0.18em] uppercase text-[#FF4D00]">
                    Showreel Frame · Concept Study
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

        {/* Full-width Positioning Strip */}
        <div className="mt-12 pt-6 border-t border-black/15 grid grid-cols-1 sm:grid-cols-3 gap-6 text-xs tracking-[0.16em] uppercase text-[#0B0B0B]/70">
          <div>01 · High-Tier Cinema &amp; Property Films</div>
          <div>02 · Elite Editorial &amp; Architectural Still</div>
          <div>03 · Avant-Garde Digital Design &amp; Direction</div>
        </div>
      </section>

      {/* 2. EDITORIAL STATEMENT WITH INTEGRATED PHOTOGRAPHY PLATES */}
      <section className="bg-[#0B0B0B] text-white py-20 lg:py-28">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-8">
              <p className="text-xs tracking-[0.22em] uppercase text-[#FF4D00] mb-6">
                Brand Philosophy
              </p>
              <h2 className="voscomo-headline font-display font-bold text-2xl sm:text-4xl lg:text-[2.75rem] leading-[1.15] tracking-[-0.02em]">
                Beyond capturing an image. Beyond creating a frame. We develop visual experiences
                with purpose, precision and identity.
              </h2>
              <p className="mt-6 text-sm sm:text-base text-[#EAEAEA]/75 max-w-2xl leading-relaxed">
                Create beyond the ordinary. Communicate beyond the visual. Every commission—whether a
                luxury property film, hospitality photographic monograph, or digital identity—is
                structured around intentional composition and lasting commercial clarity.
              </p>
            </div>

            <div className="lg:col-span-4 grid grid-cols-2 gap-4">
              <div className="aspect-[3/4] overflow-hidden bg-[#141416]">
                <EditorialImage
                  src={VOSCOMO_ASSETS.statueReference}
                  alt="Classical marble study illuminating sculptural proportion"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="aspect-[3/4] overflow-hidden bg-[#141416] translate-y-6">
                <EditorialImage
                  src={VOSCOMO_ASSETS.stillArchitecture}
                  alt="Travertine architectural light geometry"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. FOUR DISTINCT SERVICE ARCHITECTURES */}
      <LazySection minHeight="620px" className="bg-[#F4F4F4]">
      <section className="bg-[#F4F4F4] text-[#0B0B0B] py-20 lg:py-28 border-b border-black/10">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 pb-10 border-b border-black/15">
            <div>
              <p className="text-xs tracking-[0.22em] uppercase text-[#0B0B0B]/60">
                VOSCOMO Creative Studio
              </p>
              <h2 className="mt-3 font-display font-bold text-3xl sm:text-4xl tracking-tight">
                Four Interconnected Disciplines
              </h2>
            </div>
            <p className="text-sm text-[#0B0B0B]/70 max-w-md">
              Architectural divisions operating under one coherent visual identity—select a
              discipline to enter its dedicated showcase.
            </p>
          </div>

          <div className="divide-y divide-black/15">
            {VOSCOMO_SERVICES.map((service, idx) => {
              const reversed = idx % 2 === 1;
              return (
                <article
                  key={service.id}
                  className="py-12 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center"
                >
                  <div className={`lg:col-span-6 ${reversed ? 'lg:order-2' : ''}`}>
                    <div className="flex items-center gap-3 text-xs font-mono tracking-widest text-[#0B0B0B]/60 tabular-nums">
                      <span>{service.index}</span>
                      <span aria-hidden="true">/</span>
                      <span className="uppercase">{service.name}</span>
                    </div>
                    <h3 className="mt-3 font-display font-bold text-2xl sm:text-3xl tracking-tight">
                      {service.shortTitle}
                    </h3>
                    <p className="mt-3 text-base font-medium text-[#0B0B0B]/90">
                      {service.positioning}
                    </p>
                    <p className="mt-3 text-sm text-[#0B0B0B]/70 leading-relaxed max-w-xl">
                      {service.description}
                    </p>
                    <div className="mt-5 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-[#0B0B0B]/70">
                      {service.deliverables.map((item, i) => (
                        <span key={item}>
                          {item}
                          {i < service.deliverables.length - 1 ? ' ·' : ''}
                        </span>
                      ))}
                    </div>
                    <div className="mt-7 flex flex-wrap items-center gap-4">
                      <button
                        type="button"
                        onClick={() => navigate(service.route)}
                        className="inline-flex items-center gap-2.5 px-5 py-3 min-h-[44px] bg-[#0B0B0B] text-white hover:bg-[#FF4D00] text-xs font-semibold tracking-[0.15em] uppercase transition-colors cursor-pointer"
                      >
                        <span>Enter {service.shortTitle}</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => openInquiryDrawer(service.inquiryType, service.name)}
                        className="px-4 py-3 min-h-[44px] text-xs font-semibold tracking-[0.15em] uppercase text-[#0B0B0B]/75 hover:text-[#FF4D00] transition-colors cursor-pointer"
                      >
                        Inquire
                      </button>
                    </div>
                  </div>

                  <div className={`lg:col-span-6 ${reversed ? 'lg:order-1' : ''}`}>
                    <button
                      type="button"
                      onClick={() => navigate(service.route)}
                      aria-label={`Open ${service.name}`}
                      className="block w-full aspect-[16/10] overflow-hidden bg-[#0B0B0B] group text-left cursor-pointer"
                    >
                      <EditorialImage
                        src={service.imageUrl}
                        alt={service.name}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                      />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>
      </LazySection>

      {/* 4. FEATURED EDITORIAL PORTFOLIO */}
      <LazySection minHeight="640px" className="bg-[#0B0B0B]">
      <section className="bg-[#0B0B0B] text-white py-20 lg:py-28">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-8">
            <div>
              <p className="text-xs tracking-[0.22em] uppercase text-[#FF4D00]">
                Selected Portfolio
              </p>
              <h2 className="mt-3 font-display font-bold text-3xl sm:text-4xl tracking-tight">
                Editorial Studies &amp; Concept Works
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-white/65 max-w-md">
              Filter by division to preview highlights across motion, photography, design, and our
              downloadable School World archive.
            </p>
          </div>

          {/* Instant Portfolio Category Filter Tabs */}
          <div
            className="mb-10 flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-white/10"
            role="tablist"
            aria-label="Filter featured portfolio"
          >
            <div className="flex flex-wrap gap-2">
              {HOME_PORTFOLIO_TABS.map((tab) => {
                const active = portfolioFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setPortfolioFilter(tab.id)}
                    className={`px-4 py-2 min-h-[40px] text-xs font-medium tracking-[0.12em] uppercase border transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-[#FF4D00] border-[#FF4D00] text-white'
                        : 'border-white/15 text-white/75 hover:border-white/40 hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {portfolioFilter === 'school-world' && (
              <button
                type="button"
                onClick={() => navigate('/school-world')}
                className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.14em] uppercase text-[#FF4D00] hover:text-white transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>Open Full School World</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8" data-testid="public-gallery-feed">
            {featuredWorks.map((work) => (
              <PerspectiveCard
                key={work.id}
                className="border border-white/15 bg-[#121214] overflow-hidden flex flex-col"
              >
                <div className="aspect-[16/10] overflow-hidden bg-black relative">
                  {work.videoUrl ? (
                    <video
                      src={work.videoUrl}
                      poster={work.imageUrl || undefined}
                      controls
                      playsInline
                      preload="metadata"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <EditorialImage
                      src={work.imageUrl}
                      alt={work.title}
                      className="w-full h-full object-cover"
                    />
                  )}
                </div>
                <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-white/60">
                      <span>{work.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{work.year}</span>
                      {work.isConcept && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-[#FF4D00]">Concept Study</span>
                        </>
                      )}
                    </div>
                    <h3 className="mt-3 font-display font-bold text-xl sm:text-2xl">
                      {work.title}
                    </h3>
                    <p className="mt-3 text-sm text-[#EAEAEA]/75 leading-relaxed">
                      {work.description}
                    </p>
                    <p className="mt-4 text-xs text-white/55">
                      Direction: {work.directionNotes}
                    </p>
                  </div>

                  <div className="mt-6 pt-5 border-t border-white/10 flex items-center justify-between gap-4">
                    <span className="text-xs text-white/60 truncate">
                      {work.services.join(' · ')}
                    </span>
                    <button
                      type="button"
                      onClick={() => setSelectedWork(work)}
                      className="shrink-0 text-xs font-semibold tracking-[0.14em] uppercase text-[#FF4D00] hover:text-white transition-colors cursor-pointer whitespace-nowrap"
                    >
                      Inspect Study
                    </button>
                  </div>
                </div>
              </PerspectiveCard>
            ))}
          </div>
        </div>
      </section>
      </LazySection>

      {/* 4B. INTERACTIVE BEFORE & AFTER COLOR GRADING SLIDER */}
      <LazySection minHeight="520px" className="bg-[#111113]">
        <section className="bg-[#111113] text-white py-20 lg:py-24 border-t border-white/10">
          <div className="max-w-[1440px] mx-auto px-5 sm:px-10">
            <BeforeAfterSlider theme="dark" />
          </div>
        </section>
      </LazySection>

      {/* 5. 3-STEP "HOW WE WORK" WORKFLOW */}
      <LazySection minHeight="360px" className="bg-[#EAEAEA]">
        <section className="bg-[#EAEAEA] text-[#0B0B0B] py-20 lg:py-24 border-b border-black/10">
          <div className="max-w-[1440px] mx-auto px-5 sm:px-10">
            <div className="max-w-2xl mb-10">
              <p className="text-xs tracking-[0.22em] uppercase text-[#FF4D00]">
                How We Work
              </p>
              <h2 className="voscomo-headline mt-3 font-display font-bold text-3xl sm:text-4xl tracking-tight">
                Three Clear Steps From Brief to Delivery
              </h2>
            </div>

            <StudioWorkflowStrip theme="light" />
          </div>
        </section>
      </LazySection>

      {/* 5B. EXPANDABLE STUDIO FAQ */}
      <LazySection minHeight="420px" className="bg-[#0B0B0B]">
        <section className="bg-[#0B0B0B] text-white py-20 lg:py-24 border-b border-white/10">
          <div className="max-w-[1440px] mx-auto px-5 sm:px-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
              <div className="lg:col-span-4">
                <p className="text-xs tracking-[0.22em] uppercase text-[#FF4D00]">
                  Client Trust &amp; Clarity
                </p>
                <h2 className="voscomo-headline mt-3 font-display font-bold text-3xl sm:text-4xl tracking-tight">
                  Frequently Asked Questions
                </h2>
                <p className="mt-4 text-sm text-white/70 leading-relaxed">
                  Straightforward answers on delivery timelines, file rights, nationwide Kenya
                  coverage, and booking terms.
                </p>
              </div>
              <div className="lg:col-span-8">
                <StudioFaqAccordion theme="dark" />
              </div>
            </div>
          </div>
        </section>
      </LazySection>

      {/* 6. CLOSING CONVERSION CTA + PROJECT ESTIMATOR */}
      <LazySection minHeight="320px" className="bg-[#FFFFFF]">
        <section className="bg-[#FFFFFF] text-[#0B0B0B] py-20 lg:py-24">
          <div className="max-w-[1440px] mx-auto px-5 sm:px-10 space-y-10">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-10">
              <div>
                <p className="text-xs tracking-[0.22em] uppercase text-[#FF4D00]">
                  Commissions &amp; Collaborations
                </p>
                <h2 className="voscomo-headline mt-3 font-display font-extrabold text-3xl sm:text-5xl tracking-tight max-w-2xl">
                  LET&apos;S CREATE SOMETHING DISTINCTIVE.
                </h2>
              </div>
              <div className="flex flex-wrap items-center gap-4">
                <MagneticButton
                  type="button"
                  onClick={() => openInquiryDrawer('general')}
                  className="inline-flex items-center gap-3 px-8 py-4 min-h-[48px] bg-[#0B0B0B] hover:bg-[#FF4D00] text-white text-xs sm:text-sm font-semibold tracking-[0.16em] uppercase transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>Start a Project</span>
                  <ArrowUpRight className="w-4 h-4" />
                </MagneticButton>
                <button
                  type="button"
                  onClick={() => navigate('/contact')}
                  className="px-6 py-4 min-h-[48px] border border-black/20 hover:border-[#0B0B0B] text-xs sm:text-sm font-semibold tracking-[0.16em] uppercase transition-colors cursor-pointer whitespace-nowrap"
                >
                  Open Booking Desk
                </button>
              </div>
            </div>

            <ProjectEstimator
              defaultOpen={false}
              onApplyEstimate={(est) => openInquiryDrawer(est.inquiryService, `${est.divisionLabel} — ${est.scopeLabel} (${est.formattedRange})`)}
            />
          </div>
        </section>
      </LazySection>

      {/* Full-Screen Theater Showreel Modal */}
      <ShowreelModal
        open={showreelOpen}
        onClose={() => setShowreelOpen(false)}
        onExploreMotion={() => navigate('/motion')}
        onStartProject={() => openInquiryDrawer('videography')}
      />

      {/* Selected Work Detail Modal */}
      {selectedWork &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={selectedWork.title}
            className="fixed inset-0 z-[90] bg-black/90 flex items-center justify-center p-5"
            onClick={(e) => {
              if (e.target === e.currentTarget) setSelectedWork(null);
            }}
          >
            <div className="w-full max-w-3xl bg-[#0B0B0B] border border-white/15 p-6 sm:p-8 text-white max-h-[90vh] overflow-y-auto">
              <div className="flex items-start justify-between gap-4 pb-4 border-b border-white/10">
                <div>
                  <p className="text-xs tracking-[0.18em] uppercase text-[#FF4D00]">
                    {selectedWork.category} · {selectedWork.isConcept ? 'Concept Study' : 'Commissioned'}
                  </p>
                  <h3 className="font-display font-bold text-2xl mt-1">{selectedWork.title}</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedWork(null)}
                  aria-label="Close project study"
                  className="w-10 h-10 border border-white/20 flex items-center justify-center hover:border-[#FF4D00] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="mt-6 aspect-[16/9] overflow-hidden bg-black relative">
                {selectedWork.videoUrl ? (
                  <video
                    src={selectedWork.videoUrl}
                    poster={selectedWork.imageUrl || undefined}
                    controls
                    playsInline
                    preload="metadata"
                    className="relative z-10 w-full h-full object-contain"
                  />
                ) : (
                  <>
                    {selectedWork.aspect === 'portrait' && (
                      <img
                        src={selectedWork.imageUrl}
                        alt=""
                        aria-hidden="true"
                        loading="lazy"
                        decoding="async"
                        className="absolute inset-0 w-full h-full object-cover opacity-25 blur-xl scale-110 pointer-events-none"
                      />
                    )}
                    <EditorialImage
                      src={selectedWork.imageUrl}
                      alt={selectedWork.title}
                      className={`relative z-10 w-full h-full ${
                        selectedWork.aspect === 'portrait' ? 'object-contain' : 'object-cover'
                      }`}
                    />
                  </>
                )}
              </div>
              <div className="mt-6 space-y-4 text-sm text-[#EAEAEA]/85 leading-relaxed">
                <p>{selectedWork.description}</p>
                <p className="text-white/65">
                  <strong className="text-white font-medium">Creative Direction Notes: </strong>
                  {selectedWork.directionNotes}
                </p>
                <p className="text-xs text-white/55">
                  Services: {selectedWork.services.join(' · ')}
                </p>
              </div>
              <div className="mt-8 pt-5 border-t border-white/10 flex flex-wrap justify-between items-center gap-3">
                <a
                  href={selectedWork.videoUrl || selectedWork.imageUrl.replace('/thumbs/', '/')}
                  download={`${selectedWork.id}.jpg`}
                  className="inline-flex items-center gap-2 px-4 py-3 min-h-[44px] border border-white/25 hover:border-white text-white text-xs font-semibold tracking-[0.14em] uppercase transition-colors"
                >
                  <Download className="w-3.5 h-3.5 shrink-0" />
                  <span>Download</span>
                </a>
                <button
                  type="button"
                  onClick={() => {
                    const title = selectedWork.title;
                    setSelectedWork(null);
                    openInquiryDrawer('general', title);
                  }}
                  className="px-5 py-3 min-h-[44px] bg-[#FF4D00] hover:bg-[#D94E1F] text-white text-xs font-semibold tracking-[0.15em] uppercase cursor-pointer"
                >
                  Discuss a Similar Commission
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
};
