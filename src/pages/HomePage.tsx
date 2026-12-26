import React, { useState } from 'react';
import { ArrowRight, ArrowUpRight, Play } from 'lucide-react';
import { useVoscomoRouter } from '../context/RouterContext';
import { useStudioData } from '../context/StudioDataContext';
import { VOSCOMO_ASSETS } from '../lib/media';
import {
  EditorialImage,
  MagneticButton,
  PerspectiveCard,
} from '../components/interactions/InteractivePrimitives';
import { BeforeAfterSlider } from '../components/interactions/BeforeAfterSlider';
import { ShowreelModal } from '../components/modals/ShowreelModal';
import { StudioWorkflowStrip } from '../components/trust/StudioWorkflowAndFaq';
import { InquiryPanel } from '../components/contact/InquiryDrawer';
import type { PortfolioProject } from '../data/portfolioData';
import { mediaPostToPortfolioProject } from '../lib/mediaPosts';
import { WORK_DIVISION_META } from '../lib/projectStories';

export const HomePage: React.FC = () => {
  const { navigate, navigateToWork, navigateToProject, openInquiryDrawer } = useVoscomoRouter();
  const { curatedProjects, mediaPosts } = useStudioData();
  const [showreelOpen, setShowreelOpen] = useState(false);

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
    <div className="bg-[#EAEAEA] text-[#0B0B0B]">
      {/* 1. CINEMATIC HERO */}
      <div className="w-full bg-[#0B0B0B] overflow-hidden border-b border-black/15" data-testid="home-hero-banner">
        <img
          src="/images/hero-banner.png"
          alt="VOSCOMO Creative Studio — Videography, Photography and Digital Design banner"
          width={1920}
          height={1079}
          loading="eager"
          fetchPriority="high"
          decoding="async"
          className="w-full h-auto md:h-[250px] lg:h-[270px] xl:h-[295px] 2xl:h-[380px] md:object-cover md:object-[center_36%] block max-w-[1920px] mx-auto"
        />
      </div>

      <section
        id="hero"
        className="max-w-[1440px] mx-auto px-5 sm:px-10 pt-8 pb-14 lg:pt-8 lg:pb-16"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-between">
            <div>
              <p className="text-xs font-medium tracking-[0.22em] uppercase text-[#0B0B0B]/65">
                VOSCOMO Creative Studio · Digital Flagship
              </p>
              <h1 className="voscomo-headline mt-3 font-display font-extrabold text-[clamp(1.62rem,5.2vw,3.65rem)] leading-[1.03] tracking-[-0.025em] text-[#0B0B0B]">
                WE CREATE WHAT THE EYE REMEMBERS.
              </h1>
              <p className="mt-4 text-base sm:text-lg text-[#0B0B0B]/75 max-w-xl leading-relaxed">
                High-Tier Cinema, Elite Photography, Avant-Garde Digital Design.
              </p>
            </div>

            <div className="mt-7 pt-6 border-t border-black/15 flex flex-wrap items-center gap-4">
              <MagneticButton
                type="button"
                onClick={() => navigateToWork('all')}
                className="inline-flex items-center gap-3 px-7 py-3.5 min-h-[46px] bg-[#0B0B0B] text-white hover:bg-[#FF4D00] text-xs font-semibold tracking-[0.16em] uppercase transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>Explore Our Work</span>
                <ArrowRight className="w-4 h-4" />
              </MagneticButton>

              <button
                type="button"
                onClick={() => setShowreelOpen(true)}
                className="inline-flex items-center gap-2.5 px-3 py-3 min-h-[46px] text-xs font-semibold tracking-[0.16em] uppercase text-[#0B0B0B]/80 hover:text-[#FF4D00] transition-colors cursor-pointer whitespace-nowrap"
              >
                <span className="w-9 h-9 rounded-full border border-current flex items-center justify-center">
                  <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                </span>
                <span>Showreel Preview</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-5">
            <PerspectiveCard className="h-full min-h-[280px] lg:min-h-[380px] relative bg-[#141414] overflow-hidden group">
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

      {/* 2. ABOUT VOSCOMO */}
      <section
        id="about"
        className="scroll-mt-16 bg-[#FFFFFF] text-[#0B0B0B] py-20 lg:py-24 border-y border-black/10"
        aria-labelledby="about-heading"
      >
        <div className="max-w-[1440px] mx-auto px-5 sm:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-7">
              <p className="text-xs tracking-[0.22em] uppercase text-[#FF4D00]">About VOSCOMO</p>
              <h2
                id="about-heading"
                className="voscomo-headline mt-3 font-display font-bold text-3xl sm:text-4xl leading-[1.15] tracking-tight"
              >
                An independent visual studio shaping cinema, photography, and digital design with
                clarity.
              </h2>
              <p className="mt-5 text-sm sm:text-base text-[#0B0B0B]/75 max-w-2xl leading-relaxed">
                From commercial motion pieces and architectural stills to brand visuals and digital
                flagships, VOSCOMO pairs disciplined composition with deliberate colour and calm,
                modern presentation.
              </p>

              <div className="mt-8 pt-6 border-t border-black/10 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
                <span className="font-display font-bold text-base text-[#0B0B0B]">
                  Ian Munene
                </span>
                <span aria-hidden="true" className="hidden sm:inline text-black/25">
                  —
                </span>
                <span className="text-xs font-medium tracking-[0.16em] uppercase text-[#0B0B0B]/60">
                  Founder &amp; Creative Director
                </span>
              </div>
            </div>

            <div className="lg:col-span-5 grid grid-cols-2 gap-4">
              <div className="aspect-[3/4] overflow-hidden bg-[#141414]">
                <EditorialImage
                  src={VOSCOMO_ASSETS.statueReference}
                  alt="Classical marble study illuminating sculptural proportion"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="aspect-[3/4] overflow-hidden bg-[#141414]">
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

      {/* 3. VOSCOMO COLOUR SCIENCE */}
      <section
        id="colour-science"
        className="scroll-mt-16 bg-[#0B0B0B] text-white py-20 lg:py-24"
        aria-label="VOSCOMO Colour Science"
      >
        <div className="max-w-[1440px] mx-auto px-5 sm:px-10">
          <BeforeAfterSlider theme="dark" />
        </div>
      </section>

      {/* 4. CREATIVE PHILOSOPHY */}
      <section
        id="philosophy"
        className="scroll-mt-16 bg-[#EAEAEA] text-[#0B0B0B] py-20 lg:py-24 border-b border-black/10"
        aria-labelledby="philosophy-heading"
      >
        <div className="max-w-[1440px] mx-auto px-5 sm:px-10 space-y-12">
          <div className="max-w-4xl">
            <p className="text-xs tracking-[0.22em] uppercase text-[#FF4D00]">
              Creative Philosophy
            </p>
            <h2
              id="philosophy-heading"
              className="voscomo-headline mt-3 font-display font-bold text-3xl sm:text-5xl leading-[1.1] tracking-tight"
            >
              Beyond capturing a frame. Restraint, intention, and craft that holds up over time.
            </h2>
            <p className="mt-5 text-sm sm:text-base text-[#0B0B0B]/75 max-w-2xl leading-relaxed">
              Every project moves through clear direction, disciplined production, and careful
              finishing—stripping away visual noise so the story, subject, and brand stand out with
              authority.
            </p>
          </div>

          <StudioWorkflowStrip theme="light" />
        </div>
      </section>

      {/* 5. SELECTED WORK PREVIEW */}
      <section
        id="work"
        className="scroll-mt-16 bg-[#0B0B0B] text-white py-20 lg:py-24"
        aria-labelledby="selected-work-heading"
      >
        <div className="max-w-[1440px] mx-auto px-5 sm:px-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-10">
            <div>
              <p className="text-xs tracking-[0.22em] uppercase text-[#FF4D00]">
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
              className="self-start sm:self-end inline-flex items-center gap-2.5 px-5 py-3 min-h-[44px] border border-white/25 hover:border-[#FF4D00] hover:bg-[#FF4D00] text-white text-xs font-semibold tracking-[0.14em] uppercase transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>View All Work</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8"
            data-testid="public-gallery-feed"
          >
            {previewWorks.map((work) => {
              const divMeta = WORK_DIVISION_META[work.division];
              const hasImage = Boolean(work.imageUrl);
              const hasVideo = Boolean(work.videoUrl);

              return (
                <article
                  key={work.id}
                  className="border border-white/15 bg-[#121214] overflow-hidden flex flex-col group"
                >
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
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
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
                        <span className="text-[#FF4D00]">{divMeta.shortLabel}</span>
                        <span aria-hidden="true">·</span>
                        <span>{work.category}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{work.year}</span>
                      </div>
                      <h3 className="mt-2.5 font-display font-bold text-lg text-white leading-snug">
                        <button
                          type="button"
                          onClick={() => navigateToProject(work.id)}
                          className="text-left hover:text-[#FF4D00] transition-colors cursor-pointer"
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
                        className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.14em] uppercase text-[#FF4D00] hover:text-white transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <span>Read Project Story</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. PROJECT ENQUIRY & CONTACT */}
      <section
        id="contact"
        className="scroll-mt-16 bg-[#EAEAEA] text-[#0B0B0B] py-20 lg:py-24"
        aria-labelledby="contact-heading"
      >
        <div className="max-w-[1440px] mx-auto px-5 sm:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <div className="lg:col-span-5">
              <p className="text-xs tracking-[0.22em] uppercase text-[#FF4D00]">
                Project Enquiry &amp; Contact
              </p>
              <h2
                id="contact-heading"
                className="voscomo-headline mt-3 font-display font-extrabold text-3xl sm:text-5xl tracking-tight text-[#0B0B0B]"
              >
                LET&apos;S CREATE SOMETHING DISTINCTIVE.
              </h2>
              <p className="mt-5 text-sm sm:text-base text-[#0B0B0B]/75 leading-relaxed max-w-md">
                Share your project brief directly using the form, message us on WhatsApp, or email
                the studio. We respond promptly with scope, timing, and next steps.
              </p>
              <button
                type="button"
                onClick={() => navigate('/contact')}
                className="mt-7 inline-flex items-center gap-2 text-xs font-semibold tracking-[0.14em] uppercase text-[#0B0B0B] hover:text-[#FF4D00] transition-colors cursor-pointer"
              >
                <span>Open Full Contact Page</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </div>

            <div className="lg:col-span-7 bg-[#0B0B0B] text-white border border-black/15 p-5 sm:p-8">
              <InquiryPanel initialService="general" embedded />
            </div>
          </div>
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
