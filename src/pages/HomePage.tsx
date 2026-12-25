import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowLeft, ArrowRight, ArrowUpRight, Download, Play, X } from 'lucide-react';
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
import { BeforeAfterSlider } from '../components/interactions/BeforeAfterSlider';
import { ShowreelModal } from '../components/modals/ShowreelModal';
import { StudioFaqAccordion, StudioWorkflowStrip } from '../components/trust/StudioWorkflowAndFaq';
import { InquiryPanel } from '../components/contact/InquiryDrawer';
import type { PortfolioProject } from '../data/portfolioData';
import { mediaPostToPortfolioProject } from '../lib/mediaPosts';

type HomePortfolioFilter = 'all' | 'videography' | 'photography' | 'digitalDesign';

const HOME_PORTFOLIO_TABS: Array<{ id: HomePortfolioFilter; label: string }> = [
  { id: 'all', label: 'All Work' },
  { id: 'videography', label: 'Videography' },
  { id: 'photography', label: 'Photography' },
  { id: 'digitalDesign', label: 'Digital Design' },
];

interface LightboxState {
  items: Array<{
    id: string;
    title: string;
    category: string;
    description: string;
    directionNotes: string;
    imageUrl: string;
    downloadUrl: string;
    downloadFilename: string;
    videoUrl?: string;
    services?: string[];
    aspect?: 'landscape' | 'portrait' | 'square';
    metaLabel?: string;
  }>;
  index: number;
}

export const HomePage: React.FC = () => {
  const { navigate, navigateToSection, openInquiryDrawer } = useVoscomoRouter();
  const { curatedProjects, mediaPosts } = useStudioData();
  const [portfolioFilter, setPortfolioFilter] = useState<HomePortfolioFilter>('all');
  const [showreelOpen, setShowreelOpen] = useState(false);
  const [lightbox, setLightbox] = useState<LightboxState | null>(null);

  const liveUploads = mediaPosts.map(mediaPostToPortfolioProject);
  const curatedHighlights: PortfolioProject[] = [
    curatedProjects.videography[0],
    curatedProjects.photography[0],
    curatedProjects.digitalDesign[0],
    curatedProjects.creativeDirection[0],
  ].filter((p): p is PortfolioProject => Boolean(p));

  const featuredWorks: PortfolioProject[] = (() => {
    if (portfolioFilter === 'videography') return curatedProjects.videography.slice(0, 4);
    if (portfolioFilter === 'photography') return curatedProjects.photography.slice(0, 4);
    if (portfolioFilter === 'digitalDesign') return curatedProjects.digitalDesign.slice(0, 4);
    return liveUploads.length > 0 ? [...liveUploads, ...curatedHighlights] : curatedHighlights;
  })();

  const schoolPreview = SCHOOL_WORLD_PHOTOS.slice(0, 4);

  const openWorkLightbox = (index: number) => {
    setLightbox({
      items: featuredWorks.map((work) => ({
        id: work.id,
        title: work.title,
        category: work.category,
        description: work.description,
        directionNotes: work.directionNotes,
        imageUrl: work.imageUrl,
        downloadUrl: work.videoUrl || work.imageUrl,
        downloadFilename: `${work.id}.jpg`,
        videoUrl: work.videoUrl,
        services: work.services,
        aspect: work.aspect,
        metaLabel: work.isConcept ? 'Concept Study' : 'Commissioned',
      })),
      index,
    });
  };

  const openSchoolLightbox = (index: number) => {
    setLightbox({
      items: schoolPreview.map((photo) => ({
        id: photo.id,
        title: photo.title,
        category: 'School World',
        description: photo.caption,
        directionNotes: `Full-resolution archive (${photo.resolutionLabel}) ready for direct download.`,
        imageUrl: photo.imageUrl,
        downloadUrl: photo.imageUrl,
        downloadFilename: photo.downloadFilename,
        aspect: 'portrait',
        metaLabel: photo.resolutionLabel,
      })),
      index,
    });
  };

  useEffect(() => {
    if (!lightbox) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightbox(null);
      } else if (e.key === 'ArrowRight') {
        setLightbox((prev) =>
          prev ? { ...prev, index: (prev.index + 1) % prev.items.length } : null,
        );
      } else if (e.key === 'ArrowLeft') {
        setLightbox((prev) =>
          prev
            ? { ...prev, index: (prev.index - 1 + prev.items.length) % prev.items.length }
            : null,
        );
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [lightbox]);

  const activeLightboxItem = lightbox ? lightbox.items[lightbox.index] : null;

  return (
    <div className="bg-[#EAEAEA] text-[#0B0B0B]">
      {/* 1. MINIMAL BRAND HERO */}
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

      <section className="max-w-[1440px] mx-auto px-5 sm:px-10 pt-10 pb-16 lg:pt-12 lg:pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-between">
            <div>
              <p className="text-xs font-medium tracking-[0.22em] uppercase text-[#0B0B0B]/65">
                VOSCOMO Creative Studio · Digital Flagship
              </p>
              <h1 className="voscomo-headline mt-4 font-display font-extrabold text-[clamp(1.9rem,6vw,4rem)] leading-[1.03] tracking-[-0.025em] text-[#0B0B0B]">
                WE CREATE WHAT THE EYE REMEMBERS.
              </h1>
              <p className="mt-6 text-base sm:text-lg text-[#0B0B0B]/75 max-w-xl leading-relaxed">
                High-tier cinema, elite photography, avant-garde digital design, and creative
                direction built with clarity and lasting visual identity.
              </p>
            </div>

            <div className="mt-10 pt-7 border-t border-black/15 flex flex-wrap items-center gap-4">
              <MagneticButton
                type="button"
                onClick={() => navigateToSection('work')}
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
            <PerspectiveCard className="h-full min-h-[300px] lg:min-h-[420px] relative bg-[#141414] overflow-hidden group">
              <EditorialImage
                src={VOSCOMO_ASSETS.heroCinema}
                alt="Luxury concrete cliffside residence cinema production at twilight"
                title="VOSCOMO Motion Production Frame"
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

      {/* 2. SELECTED WORK */}
      <section
        id="work"
        className="scroll-mt-16 bg-[#0B0B0B] text-white py-20 lg:py-24"
        aria-labelledby="selected-work-heading"
      >
        <div className="max-w-[1440px] mx-auto px-5 sm:px-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-8">
            <div>
              <p className="text-xs tracking-[0.22em] uppercase text-[#FF4D00]">Selected Work</p>
              <h2
                id="selected-work-heading"
                className="voscomo-headline mt-3 font-display font-bold text-3xl sm:text-4xl tracking-tight"
              >
                Editorial Portfolio &amp; Concept Studies
              </h2>
            </div>

            <div
              className="flex flex-wrap gap-2"
              role="tablist"
              aria-label="Filter selected work"
            >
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
          </div>

          <div
            className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8"
            data-testid="public-gallery-feed"
          >
            {featuredWorks.map((work, idx) => (
              <article
                key={work.id}
                className="border border-white/15 bg-[#121214] overflow-hidden flex flex-col group"
              >
                <button
                  type="button"
                  onClick={() => openWorkLightbox(idx)}
                  aria-label={`Inspect ${work.title}`}
                  className="block w-full aspect-[16/10] overflow-hidden bg-[#141414] relative text-left cursor-pointer"
                >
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
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  )}
                </button>
                <div className="p-6 flex-1 flex flex-col justify-between gap-4">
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
                    <h3 className="mt-2 font-display font-bold text-xl">{work.title}</h3>
                    <p className="mt-2 text-sm text-[#EAEAEA]/70 leading-relaxed">
                      {work.description}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-white/10 flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => openWorkLightbox(idx)}
                      className="text-xs font-semibold tracking-[0.14em] uppercase text-[#FF4D00] hover:text-white transition-colors cursor-pointer whitespace-nowrap"
                    >
                      View Fullscreen
                    </button>
                    <a
                      href={work.videoUrl || work.imageUrl}
                      download={`${work.id}.jpg`}
                      aria-label={`Download ${work.title}`}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] border border-white/20 hover:border-white text-white text-xs font-medium tracking-[0.12em] uppercase transition-colors whitespace-nowrap"
                    >
                      <Download className="w-3.5 h-3.5 shrink-0" />
                      <span>Download</span>
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </div>

          {/* Interactive Before & After Color-Grading Proof */}
          <div className="mt-20 pt-16 border-t border-white/10">
            <BeforeAfterSlider theme="dark" />
          </div>
        </div>
      </section>

      {/* 3. SERVICES */}
      <section
        id="services"
        className="scroll-mt-16 bg-[#F4F4F4] text-[#0B0B0B] py-20 lg:py-24 border-b border-black/10"
        aria-labelledby="services-heading"
      >
        <div className="max-w-[1440px] mx-auto px-5 sm:px-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 pb-8 mb-10 border-b border-black/15">
            <div>
              <p className="text-xs tracking-[0.22em] uppercase text-[#FF4D00]">Services</p>
              <h2
                id="services-heading"
                className="voscomo-headline mt-3 font-display font-bold text-3xl sm:text-4xl tracking-tight"
              >
                Four Core Creative Disciplines
              </h2>
            </div>
            <p className="text-sm text-[#0B0B0B]/70 max-w-md">
              Focused production capabilities operating under one clear visual direction.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {VOSCOMO_SERVICES.map((service) => (
              <article
                key={service.id}
                className="bg-white border border-black/10 overflow-hidden flex flex-col justify-between group"
              >
                <button
                  type="button"
                  onClick={() => navigate(service.route)}
                  aria-label={`Open ${service.name}`}
                  className="block w-full aspect-[16/9] overflow-hidden bg-[#141414] cursor-pointer"
                >
                  <EditorialImage
                    src={service.imageUrl}
                    alt={service.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                </button>
                <div className="p-6 sm:p-7 flex-1 flex flex-col justify-between gap-5">
                  <div>
                    <p className="font-mono text-xs tracking-[0.16em] text-[#0B0B0B]/55 tabular-nums uppercase">
                      {service.index} · {service.name}
                    </p>
                    <h3 className="mt-2 font-display font-bold text-2xl tracking-tight">
                      {service.shortTitle}
                    </h3>
                    <p className="mt-2 text-sm text-[#0B0B0B]/75 leading-relaxed">
                      {service.positioning}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-black/10 flex items-center justify-between gap-4">
                    <button
                      type="button"
                      onClick={() => navigate(service.route)}
                      className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.14em] uppercase text-[#0B0B0B] hover:text-[#FF4D00] transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <span>View Division</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => openInquiryDrawer(service.inquiryType, service.name)}
                      className="px-4 py-2 min-h-[38px] bg-[#0B0B0B] hover:bg-[#FF4D00] text-white text-xs font-semibold tracking-[0.14em] uppercase transition-colors cursor-pointer whitespace-nowrap"
                    >
                      Inquire
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 4. SCHOOL WORLD PREVIEW & GALLERY */}
      <section
        id="school-world"
        className="scroll-mt-16 bg-[#0B0B0B] text-white py-20 lg:py-24"
        aria-labelledby="school-world-preview-heading"
        data-testid="home-school-world-section"
      >
        <div className="max-w-[1440px] mx-auto px-5 sm:px-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 pb-8 mb-10 border-b border-white/10">
            <div>
              <p className="text-xs tracking-[0.22em] uppercase text-[#FF4D00]">
                School World Archive
              </p>
              <h2
                id="school-world-preview-heading"
                className="voscomo-headline mt-3 font-display font-bold text-3xl sm:text-4xl tracking-tight"
              >
                School Moments, Ready to Download
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('/school-world')}
              className="inline-flex items-center gap-2 px-5 py-3 min-h-[44px] border border-white/25 hover:border-[#FF4D00] hover:text-[#FF4D00] text-white text-xs font-semibold tracking-[0.14em] uppercase transition-colors cursor-pointer whitespace-nowrap self-start sm:self-auto"
            >
              <span>View Full School World</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
            {schoolPreview.map((photo, idx) => (
              <article
                key={photo.id}
                data-testid="home-school-world-card"
                className="border border-white/15 bg-[#121214] flex flex-col overflow-hidden group"
              >
                <button
                  type="button"
                  onClick={() => openSchoolLightbox(idx)}
                  aria-label={`Preview ${photo.title}`}
                  className="block w-full aspect-[3/4] overflow-hidden bg-[#141414] cursor-pointer"
                >
                  <EditorialImage
                    src={photo.thumbnailUrl}
                    alt={`${photo.title} — ${photo.caption}`}
                    className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                </button>
                <div className="p-4 flex-1 flex flex-col justify-between gap-4">
                  <div>
                    <p className="text-[11px] font-mono text-white/50 tabular-nums">
                      {photo.resolutionLabel}
                    </p>
                    <h3 className="mt-1 font-display font-bold text-base text-white">
                      {photo.title}
                    </h3>
                    <p className="mt-1 text-xs text-white/65 leading-relaxed">{photo.caption}</p>
                  </div>
                  <a
                    href={photo.imageUrl}
                    download={photo.downloadFilename}
                    aria-label={`Download full-resolution ${photo.title}`}
                    className="w-full min-h-[44px] px-4 py-2.5 bg-[#FF4D00] hover:bg-[#D94E1F] text-white text-xs font-semibold tracking-[0.14em] uppercase inline-flex items-center justify-center gap-2 transition-colors"
                  >
                    <Download className="w-4 h-4 shrink-0" />
                    <span>Download</span>
                  </a>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 5. ABOUT VOSCOMO */}
      <section
        id="about"
        className="scroll-mt-16 bg-[#EAEAEA] text-[#0B0B0B] py-20 lg:py-24 border-b border-black/10"
        aria-labelledby="about-heading"
      >
        <div className="max-w-[1440px] mx-auto px-5 sm:px-10 space-y-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-7">
              <p className="text-xs tracking-[0.22em] uppercase text-[#FF4D00]">About VOSCOMO</p>
              <h2
                id="about-heading"
                className="voscomo-headline mt-3 font-display font-bold text-3xl sm:text-4xl leading-[1.15] tracking-tight"
              >
                Beyond capturing a frame. Visual storytelling with purpose, precision, and identity.
              </h2>
              <p className="mt-5 text-sm sm:text-base text-[#0B0B0B]/75 max-w-2xl leading-relaxed">
                Every commission—whether a school event, portrait session, property film, or brand
                identity—is shaped around calm composition, disciplined color, and clean delivery
                made to last.
              </p>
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

          <div>
            <p className="text-xs tracking-[0.22em] uppercase text-[#0B0B0B]/60 mb-5">
              Production Process
            </p>
            <StudioWorkflowStrip theme="light" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start pt-4">
            <div className="lg:col-span-4">
              <p className="text-xs tracking-[0.22em] uppercase text-[#FF4D00]">FAQ</p>
              <h3 className="mt-2 font-display font-bold text-2xl sm:text-3xl tracking-tight">
                Booking Clarity
              </h3>
              <p className="mt-3 text-sm text-[#0B0B0B]/70 leading-relaxed">
                Quick answers on turnaround times, deliverables, nationwide Kenya coverage, and
                deposits.
              </p>
            </div>
            <div className="lg:col-span-8">
              <StudioFaqAccordion theme="light" />
            </div>
          </div>
        </div>
      </section>

      {/* 6. CONTACT */}
      <section
        id="contact"
        className="scroll-mt-16 bg-[#0B0B0B] text-white py-20 lg:py-24"
        aria-labelledby="contact-heading"
      >
        <div className="max-w-[1440px] mx-auto px-5 sm:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <div className="lg:col-span-5">
              <p className="text-xs tracking-[0.22em] uppercase text-[#FF4D00]">Contact</p>
              <h2
                id="contact-heading"
                className="voscomo-headline mt-3 font-display font-extrabold text-3xl sm:text-5xl tracking-tight"
              >
                LET&apos;S CREATE SOMETHING DISTINCTIVE.
              </h2>
              <p className="mt-5 text-sm sm:text-base text-white/70 leading-relaxed max-w-md">
                Send your project brief directly through the form, message us on WhatsApp, or email
                the studio. We respond promptly with scope, timing, and next steps.
              </p>
              <button
                type="button"
                onClick={() => navigate('/contact')}
                className="mt-7 inline-flex items-center gap-2 text-xs font-semibold tracking-[0.14em] uppercase text-[#FF4D00] hover:text-white transition-colors cursor-pointer"
              >
                <span>Open Full Contact Page</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </div>

            <div className="lg:col-span-7 border border-white/15 bg-[#111113] p-5 sm:p-8">
              <InquiryPanel initialService="general" embedded />
            </div>
          </div>
        </div>
      </section>

      {/* Full-Screen Theater Showreel Modal */}
      <ShowreelModal
        open={showreelOpen}
        onClose={() => setShowreelOpen(false)}
        onExploreMotion={() => navigate('/motion')}
        onStartProject={() => openInquiryDrawer('videography')}
      />

      {/* Fullscreen Dark Lightbox with Prev/Next, Keyboard & Always-Visible Download */}
      {activeLightboxItem &&
        lightbox &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={activeLightboxItem.title}
            className="fixed inset-0 z-[90] bg-black/95 text-white flex flex-col justify-between p-4 sm:p-8"
            onClick={(e) => {
              if (e.target === e.currentTarget) setLightbox(null);
            }}
          >
            <div className="flex items-center justify-between gap-4 pb-3 border-b border-white/10">
              <div className="text-xs tracking-[0.16em] uppercase text-white/75 tabular-nums truncate">
                {String(lightbox.index + 1).padStart(2, '0')} /{' '}
                {String(lightbox.items.length).padStart(2, '0')} · {activeLightboxItem.category}
                {activeLightboxItem.metaLabel ? ` · ${activeLightboxItem.metaLabel}` : ''}
              </div>
              <button
                type="button"
                onClick={() => setLightbox(null)}
                aria-label="Close lightbox"
                className="w-11 h-11 shrink-0 border border-white/25 hover:border-[#FF4D00] flex items-center justify-center text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="my-4 flex-1 min-h-0 flex items-center justify-center overflow-hidden bg-[#141414]/60">
              {activeLightboxItem.videoUrl ? (
                <video
                  src={activeLightboxItem.videoUrl}
                  poster={activeLightboxItem.imageUrl || undefined}
                  controls
                  playsInline
                  preload="metadata"
                  className="max-h-full max-w-full object-contain"
                />
              ) : (
                <img
                  src={activeLightboxItem.imageUrl}
                  alt={activeLightboxItem.title}
                  referrerPolicy="no-referrer"
                  loading="eager"
                  decoding="async"
                  className="max-h-full max-w-full object-contain"
                />
              )}
            </div>

            <div className="border-t border-white/15 pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="min-w-0">
                <h3 className="font-display font-bold text-lg sm:text-xl text-white">
                  {activeLightboxItem.title}
                </h3>
                <p className="text-xs text-white/70 mt-1 line-clamp-2">
                  {activeLightboxItem.description}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <a
                  href={activeLightboxItem.downloadUrl}
                  download={activeLightboxItem.downloadFilename}
                  className="px-4 py-2.5 min-h-[44px] bg-[#FF4D00] hover:bg-[#D94E1F] text-white text-xs font-semibold uppercase tracking-[0.14em] inline-flex items-center gap-2 transition-colors"
                >
                  <Download className="w-4 h-4 shrink-0" />
                  <span>Download</span>
                </a>
                {lightbox.items.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        setLightbox((prev) =>
                          prev
                            ? {
                                ...prev,
                                index: (prev.index - 1 + prev.items.length) % prev.items.length,
                              }
                            : null,
                        )
                      }
                      aria-label="Previous item"
                      className="px-4 py-2.5 min-h-[44px] border border-white/25 hover:border-white text-xs uppercase tracking-wider cursor-pointer inline-flex items-center gap-1.5"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      <span>Prev</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setLightbox((prev) =>
                          prev ? { ...prev, index: (prev.index + 1) % prev.items.length } : null,
                        )
                      }
                      aria-label="Next item"
                      className="px-4 py-2.5 min-h-[44px] border border-white/25 hover:border-white text-xs uppercase tracking-wider cursor-pointer inline-flex items-center gap-1.5"
                    >
                      <span>Next</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
};
