import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowRight, ArrowUpRight, Play, X } from 'lucide-react';
import { useVoscomoRouter } from '../context/RouterContext';
import { useStudioData } from '../context/StudioDataContext';
import { STUDIO_PROCESS, VOSCOMO_SERVICES } from '../data/services';
import { VOSCOMO_ASSETS } from '../lib/media';
import {
  EditorialImage,
  MagneticButton,
  PerspectiveCard,
} from '../components/interactions/InteractivePrimitives';
import { LazySection } from '../components/interactions/LazySection';
import type { PortfolioProject } from '../data/portfolioData';

import { mediaPostToPortfolioProject } from '../lib/mediaPosts';

export const HomePage: React.FC = () => {
  const { navigate, openInquiryDrawer } = useVoscomoRouter();
  const { curatedProjects, mediaPosts } = useStudioData();
  const [activeProcessIdx, setActiveProcessIdx] = useState(0);
  const [showreelOpen, setShowreelOpen] = useState(false);
  const [selectedWork, setSelectedWork] = useState<PortfolioProject | null>(null);

  const liveUploads = mediaPosts.map(mediaPostToPortfolioProject);
  const curatedHighlights: PortfolioProject[] = [
    curatedProjects.videography[0],
    curatedProjects.photography[0],
    curatedProjects.digitalDesign[0],
    curatedProjects.creativeDirection[0],
  ].filter((p): p is PortfolioProject => Boolean(p));

  const featuredWorks: PortfolioProject[] =
    liveUploads.length > 0 ? [...liveUploads, ...curatedHighlights] : curatedHighlights;

  useEffect(() => {
    if (!showreelOpen && !selectedWork) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowreelOpen(false);
        setSelectedWork(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [showreelOpen, selectedWork]);

  const currentProcess = STUDIO_PROCESS[activeProcessIdx];

  return (
    <div className="bg-[#EAEAEA] text-[#0B0B0B]">
      {/* 1. HERO COMPOSITION */}
      <section className="max-w-[1440px] mx-auto px-5 sm:px-10 pt-10 pb-16 lg:pt-14 lg:pb-24">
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
                priority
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
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-12">
            <div>
              <p className="text-xs tracking-[0.22em] uppercase text-[#FF4D00]">
                Selected Portfolio
              </p>
              <h2 className="mt-3 font-display font-bold text-3xl sm:text-4xl tracking-tight">
                Editorial Studies &amp; Concept Works
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-white/65 max-w-md">
              Concept projects are explicitly labelled below while VOSCOMO expands its commissioned
              archive.
            </p>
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

      {/* 5. DYNAMIC 5-STAGE STUDIO PROCESS TIMELINE */}
      <LazySection minHeight="420px" className="bg-[#EAEAEA]">
      <section className="bg-[#EAEAEA] text-[#0B0B0B] py-20 lg:py-28 border-b border-black/10">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-10">
          <div className="max-w-2xl mb-12">
            <p className="text-xs tracking-[0.22em] uppercase text-[#0B0B0B]/60">
              Studio Methodology
            </p>
            <h2 className="mt-3 font-display font-bold text-3xl sm:text-4xl tracking-tight">
              From Concept to Flagship Delivery
            </h2>
          </div>

          {/* Horizontal Timeline Selector */}
          <div className="grid grid-cols-2 sm:grid-cols-5 border-y border-black/15">
            {STUDIO_PROCESS.map((stage, idx) => {
              const active = idx === activeProcessIdx;
              return (
                <button
                  key={stage.step}
                  type="button"
                  onClick={() => setActiveProcessIdx(idx)}
                  className={`p-5 text-left border-r last:border-r-0 border-black/10 transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#0B0B0B] text-white'
                      : 'bg-transparent text-[#0B0B0B] hover:bg-black/5'
                  }`}
                >
                  <span
                    className={`block font-mono text-xs tabular-nums ${
                      active ? 'text-[#FF4D00]' : 'text-[#0B0B0B]/50'
                    }`}
                  >
                    {stage.step}
                  </span>
                  <span className="mt-2 block font-display font-bold text-sm sm:text-base tracking-wider">
                    {stage.title}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-3 font-display font-extrabold text-6xl sm:text-7xl text-[#0B0B0B]/15 tabular-nums">
              {currentProcess.step}
            </div>
            <div className="lg:col-span-6">
              <h3 className="font-display font-bold text-2xl">{currentProcess.title}</h3>
              <p className="mt-3 text-base text-[#0B0B0B]/80 leading-relaxed">
                {currentProcess.summary}
              </p>
            </div>
            <div className="lg:col-span-3 lg:text-right">
              <span className="text-xs tracking-[0.16em] uppercase text-[#0B0B0B]/60 block">
                Stage Deliverables
              </span>
              <span className="mt-2 block text-sm font-medium">{currentProcess.artifacts}</span>
            </div>
          </div>
        </div>
      </section>
      </LazySection>

      {/* 6. CLOSING CONVERSION CTA */}
      <LazySection minHeight="260px" className="bg-[#FFFFFF]">
      <section className="bg-[#FFFFFF] text-[#0B0B0B] py-20 lg:py-28">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-10 flex flex-col lg:flex-row lg:items-center justify-between gap-10">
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
              onClick={() => navigate('/universe')}
              className="px-6 py-4 min-h-[48px] border border-black/20 hover:border-[#0B0B0B] text-xs sm:text-sm font-semibold tracking-[0.16em] uppercase transition-colors cursor-pointer whitespace-nowrap"
            >
              Explore Universe
            </button>
          </div>
        </div>
      </section>
      </LazySection>

      {/* Showreel Modal */}
      {showreelOpen &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label="VOSCOMO Showreel Preview"
            className="fixed inset-0 z-[90] bg-black/90 flex items-center justify-center p-5"
            onClick={(e) => {
              if (e.target === e.currentTarget) setShowreelOpen(false);
            }}
          >
            <div className="w-full max-w-4xl bg-[#0B0B0B] border border-white/15 p-6 sm:p-8 text-white">
              <div className="flex items-center justify-between gap-4 pb-4 border-b border-white/10">
                <div>
                  <p className="text-xs tracking-[0.18em] uppercase text-[#FF4D00]">
                    VOSCOMO Motion · Studio Preview
                  </p>
                  <h3 className="font-display font-bold text-xl mt-1">
                    Architectural &amp; Brand Film Reel
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setShowreelOpen(false)}
                  aria-label="Close showreel modal"
                  className="w-10 h-10 border border-white/20 flex items-center justify-center hover:border-[#FF4D00] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="mt-6 aspect-video relative overflow-hidden bg-black">
                <EditorialImage
                  src={VOSCOMO_ASSETS.heroCinema}
                  alt="VOSCOMO Motion Showreel Frame"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/30 flex flex-col justify-end p-6">
                  <p className="text-sm text-[#EAEAEA]/90 max-w-xl">
                    Enter VOSCOMO Motion for the full interactive cinema player, Video Editing &amp;
                    DaVinci Resolve suite, category filters, and playback controls.
                  </p>
                  <div className="mt-4">
                    <button
                      type="button"
                      onClick={() => {
                        setShowreelOpen(false);
                        navigate('/motion');
                      }}
                      className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#FF4D00] text-white text-xs font-semibold tracking-[0.15em] uppercase cursor-pointer"
                    >
                      <span>Open VOSCOMO Motion</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>,
          document.body,
        )}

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
              <div className="mt-8 pt-5 border-t border-white/10 flex flex-wrap justify-end gap-3">
                <button
                  type="button"
                  onClick={() => {
                    const title = selectedWork.title;
                    setSelectedWork(null);
                    openInquiryDrawer('general', title);
                  }}
                  className="px-5 py-3 bg-[#FF4D00] hover:bg-[#D94E1F] text-white text-xs font-semibold tracking-[0.15em] uppercase cursor-pointer"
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
