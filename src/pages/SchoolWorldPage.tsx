import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowLeft,
  ArrowRight,
  Download,
  Film,
  Image as ImageIcon,
  Palette,
  Play,
  X,
} from 'lucide-react';
import { useVoscomoRouter } from '../context/RouterContext';
import { EditorialImage } from '../components/interactions/InteractivePrimitives';
import {
  getSchoolWorldCounts,
  SCHOOL_WORLD_DESIGNS,
  SCHOOL_WORLD_PHOTOS,
  SCHOOL_WORLD_VIDEOS,
  shouldShowSchoolWorldSection,
  type SchoolWorldCategory,
} from '../data/schoolWorldData';
import { resolveVideoEmbed } from '../lib/videoEmbed';

const SCHOOL_WORLD_TABS: Array<{ id: SchoolWorldCategory; label: string }> = [
  { id: 'all', label: 'All Media' },
  { id: 'photos', label: 'Photos' },
  { id: 'videos', label: 'Videos' },
  { id: 'design', label: 'Digital Design' },
];

export const SchoolWorldPage: React.FC = () => {
  const { navigate } = useVoscomoRouter();
  const [activeTab, setActiveTab] = useState<SchoolWorldCategory>('all');
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [activeEmbedIds, setActiveEmbedIds] = useState<Record<string, boolean>>({});

  const counts = getSchoolWorldCounts();
  const showPhotos = shouldShowSchoolWorldSection(activeTab, 'photos');
  const showVideos = shouldShowSchoolWorldSection(activeTab, 'videos');
  const showDesign = shouldShowSchoolWorldSection(activeTab, 'design');

  useEffect(() => {
    if (lightboxIdx === null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIdx(null);
      if (e.key === 'ArrowRight') {
        setLightboxIdx((i) => (i === null ? null : (i + 1) % SCHOOL_WORLD_PHOTOS.length));
      }
      if (e.key === 'ArrowLeft') {
        setLightboxIdx((i) =>
          i === null ? null : (i - 1 + SCHOOL_WORLD_PHOTOS.length) % SCHOOL_WORLD_PHOTOS.length,
        );
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [lightboxIdx]);

  const activePhoto = lightboxIdx !== null ? SCHOOL_WORLD_PHOTOS[lightboxIdx] : null;

  return (
    <div className="bg-[#0B0B0B] text-white min-h-screen">
      {/* Page Header & Category Filter Tabs */}
      <section className="max-w-[1440px] mx-auto px-5 sm:px-10 pt-10 pb-10 border-b border-white/10">
        <button
          type="button"
          onClick={() => navigate('/studio')}
          className="inline-flex items-center gap-2 text-xs tracking-[0.16em] uppercase text-white/60 hover:text-[#FF4D00] transition-colors cursor-pointer mb-6"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Studio</span>
        </button>

        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <p className="text-xs tracking-[0.22em] uppercase text-[#FF4D00]">
              VOSCOMO Archive · Direct Download Gallery
            </p>
            <h1 className="voscomo-headline mt-3 font-display font-extrabold text-[clamp(1.9rem,4.6vw,3.45rem)] tracking-tight uppercase lg:whitespace-nowrap">
              School World
            </h1>
          </div>
          <p className="text-sm sm:text-base text-[#EAEAEA]/75 max-w-xl leading-relaxed">
            Student photography, school reels, and digital design artwork gathered in one open
            archive. Tap any photo to inspect full-screen, or use the Download button to save
            full-resolution files directly to your phone or computer.
          </p>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
          <div
            className="flex flex-wrap gap-2"
            role="tablist"
            aria-label="School World media categories"
          >
            {SCHOOL_WORLD_TABS.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setActiveTab(tab.id);
                    setLightboxIdx(null);
                  }}
                  className={`px-4 py-2.5 min-h-[42px] text-xs font-medium tracking-[0.12em] uppercase border transition-colors cursor-pointer whitespace-nowrap inline-flex items-center gap-2 ${
                    active
                      ? 'bg-[#FF4D00] border-[#FF4D00] text-white'
                      : 'border-white/15 text-white/75 hover:border-white/40 hover:text-white'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`font-mono text-[10px] tabular-nums ${
                      active ? 'text-white/90' : 'text-white/45'
                    }`}
                  >
                    {counts[tab.id]}
                  </span>
                </button>
              );
            })}
          </div>

          <p className="text-xs font-mono uppercase tracking-[0.14em] text-white/50 tabular-nums">
            {SCHOOL_WORLD_PHOTOS.length} Photos · {SCHOOL_WORLD_VIDEOS.length} Videos ·{' '}
            {SCHOOL_WORLD_DESIGNS.length} Designs
          </p>
        </div>
      </section>

      <div className="max-w-[1440px] mx-auto px-5 sm:px-10 py-12 pb-24 space-y-20">
        {/* Photos Section */}
        {showPhotos && (
          <section aria-labelledby="school-world-photos-heading" data-testid="school-world-photos">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-6 mb-8 border-b border-white/10">
              <div className="flex items-center gap-3">
                <ImageIcon className="w-5 h-5 text-[#FF4D00] shrink-0" />
                <div>
                  <p className="text-[11px] tracking-[0.2em] uppercase text-white/50">
                    Category 01
                  </p>
                  <h2
                    id="school-world-photos-heading"
                    className="font-display font-bold text-2xl sm:text-3xl tracking-tight text-white uppercase"
                  >
                    Photos
                  </h2>
                </div>
              </div>
              <p className="text-xs font-mono text-white/55 tabular-nums uppercase tracking-[0.14em]">
                {SCHOOL_WORLD_PHOTOS.length} Full-Resolution Frames
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {SCHOOL_WORLD_PHOTOS.map((photo, idx) => (
                <article
                  key={photo.id}
                  data-testid="school-world-photo-card"
                  className="border border-white/15 bg-[#111113] flex flex-col overflow-hidden group"
                >
                  <button
                    type="button"
                    onClick={() => setLightboxIdx(idx)}
                    className="relative block w-full aspect-[3/4] overflow-hidden bg-[#141414] text-left cursor-pointer focus-visible:outline-2"
                    aria-label={`View full size photo: ${photo.title}`}
                  >
                    <EditorialImage
                      src={photo.thumbnailUrl}
                      alt={`${photo.title} — ${photo.caption}`}
                      priority={false}
                      className="w-full h-full object-cover object-top transition-transform duration-700 group-hover:scale-[1.03]"
                    />
                    <span className="sr-only">Open fullscreen preview</span>
                  </button>

                  <div className="p-4 flex-1 flex flex-col justify-between gap-4">
                    <div>
                      <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-white/50 tabular-nums">
                        <span>{String(idx + 1).padStart(2, '0')} · Photo</span>
                        <span>{photo.resolutionLabel}</span>
                      </div>
                      <h3 className="mt-1.5 font-display font-bold text-base text-white group-hover:text-[#FF4D00] transition-colors">
                        {photo.title}
                      </h3>
                      <p className="mt-1 text-xs text-white/70 leading-relaxed">{photo.caption}</p>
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
          </section>
        )}

        {/* Videos Section */}
        {showVideos && (
          <section aria-labelledby="school-world-videos-heading" data-testid="school-world-videos">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-6 mb-8 border-b border-white/10">
              <div className="flex items-center gap-3">
                <Film className="w-5 h-5 text-[#FF4D00] shrink-0" />
                <div>
                  <p className="text-[11px] tracking-[0.2em] uppercase text-white/50">
                    Category 02
                  </p>
                  <h2
                    id="school-world-videos-heading"
                    className="font-display font-bold text-2xl sm:text-3xl tracking-tight text-white uppercase"
                  >
                    Videos
                  </h2>
                </div>
              </div>
              <p className="text-xs font-mono text-white/55 tabular-nums uppercase tracking-[0.14em]">
                {SCHOOL_WORLD_VIDEOS.length} {SCHOOL_WORLD_VIDEOS.length === 1 ? 'Clip' : 'Clips'}
              </p>
            </div>

            {SCHOOL_WORLD_VIDEOS.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {SCHOOL_WORLD_VIDEOS.map((video) => {
                  const embed = resolveVideoEmbed(video.videoUrl, { autoplay: true });
                  const isActivated = Boolean(activeEmbedIds[video.id]);
                  return (
                  <article
                    key={video.id}
                    className="border border-white/15 bg-[#111113] flex flex-col overflow-hidden"
                  >
                    <div className="aspect-video bg-[#141414] overflow-hidden relative">
                      {embed.kind === 'iframe' ? (
                        isActivated ? (
                          <iframe
                            src={embed.embedUrl}
                            title={video.title}
                            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                            allowFullScreen
                            loading="lazy"
                            referrerPolicy="strict-origin-when-cross-origin"
                            className="w-full h-full border-0"
                          />
                        ) : (
                          <button
                            type="button"
                            onClick={() =>
                              setActiveEmbedIds((prev) => ({ ...prev, [video.id]: true }))
                            }
                            aria-label={`Play video: ${video.title}`}
                            className="w-full h-full relative flex items-center justify-center bg-[#141414] cursor-pointer group"
                          >
                            {video.posterUrl && (
                              <img
                                src={video.posterUrl}
                                alt={video.title}
                                loading="lazy"
                                decoding="async"
                                className="absolute inset-0 w-full h-full object-cover"
                              />
                            )}
                            <span className="relative z-10 w-14 h-14 rounded-full bg-[#FF4D00] group-hover:bg-[#D94E1F] text-white flex items-center justify-center transition-colors">
                              <Play className="w-5 h-5 fill-current ml-0.5" />
                            </span>
                          </button>
                        )
                      ) : (
                        <video
                          src={embed.kind === 'video' ? embed.src : video.videoUrl}
                          poster={video.posterUrl}
                          controls
                          playsInline
                          preload="metadata"
                          className="w-full h-full object-contain bg-black"
                        />
                      )}
                    </div>
                    <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                      <div>
                        <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-white/50 tabular-nums">
                          <span>Video · {video.year}</span>
                          {video.duration && <span>{video.duration}</span>}
                        </div>
                        <h3 className="mt-1.5 font-display font-bold text-lg text-white">
                          {video.title}
                        </h3>
                        <p className="mt-1.5 text-xs text-white/70 leading-relaxed">
                          {video.caption}
                        </p>
                      </div>
                      <a
                        href={video.videoUrl}
                        download={video.downloadFilename}
                        aria-label={`Download video ${video.title}`}
                        className="w-full sm:w-auto sm:self-start min-h-[44px] px-5 py-2.5 bg-[#FF4D00] hover:bg-[#D94E1F] text-white text-xs font-semibold tracking-[0.14em] uppercase inline-flex items-center justify-center gap-2 transition-colors"
                      >
                        <Download className="w-4 h-4 shrink-0" />
                        <span>Download Video</span>
                      </a>
                    </div>
                  </article>
                  );
                })}
              </div>
            ) : (
              <div className="border border-dashed border-white/20 bg-[#111113] px-6 py-12 sm:py-14 flex flex-col items-center justify-center text-center">
                <Film className="w-8 h-8 text-[#FF4D00] mb-4" />
                <h3 className="font-display font-bold text-lg sm:text-xl text-white uppercase tracking-tight">
                  School Videos Coming Soon
                </h3>
                <p className="mt-2 text-sm text-white/65 max-w-md leading-relaxed">
                  This section is ready for embedded video playback and one-tap{' '}
                  <span className="text-white">Download Video</span> links. New clips will appear
                  here as soon as they are uploaded.
                </p>
              </div>
            )}
          </section>
        )}

        {/* Digital Design Section */}
        {showDesign && (
          <section aria-labelledby="school-world-design-heading" data-testid="school-world-design">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-6 mb-8 border-b border-white/10">
              <div className="flex items-center gap-3">
                <Palette className="w-5 h-5 text-[#FF4D00] shrink-0" />
                <div>
                  <p className="text-[11px] tracking-[0.2em] uppercase text-white/50">
                    Category 03
                  </p>
                  <h2
                    id="school-world-design-heading"
                    className="font-display font-bold text-2xl sm:text-3xl tracking-tight text-white uppercase"
                  >
                    Digital Design
                  </h2>
                </div>
              </div>
              <p className="text-xs font-mono text-white/55 tabular-nums uppercase tracking-[0.14em]">
                {SCHOOL_WORLD_DESIGNS.length}{' '}
                {SCHOOL_WORLD_DESIGNS.length === 1 ? 'Design' : 'Designs'}
              </p>
            </div>

            {SCHOOL_WORLD_DESIGNS.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {SCHOOL_WORLD_DESIGNS.map((design) => (
                  <article
                    key={design.id}
                    className="border border-white/15 bg-[#111113] flex flex-col overflow-hidden group"
                  >
                    <div className="aspect-[4/5] bg-[#141414] overflow-hidden">
                      <EditorialImage
                        src={design.thumbnailUrl || design.imageUrl}
                        alt={design.title}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                      />
                    </div>
                    <div className="p-4 flex-1 flex flex-col justify-between gap-4">
                      <div>
                        <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-white/50 tabular-nums">
                          <span>Design · {design.year}</span>
                          {design.formatLabel && <span>{design.formatLabel}</span>}
                        </div>
                        <h3 className="mt-1.5 font-display font-bold text-base text-white">
                          {design.title}
                        </h3>
                        <p className="mt-1 text-xs text-white/70 leading-relaxed">
                          {design.caption}
                        </p>
                      </div>
                      <a
                        href={design.imageUrl}
                        download={design.downloadFilename}
                        aria-label={`Download ${design.title}`}
                        className="w-full min-h-[44px] px-4 py-2.5 bg-[#FF4D00] hover:bg-[#D94E1F] text-white text-xs font-semibold tracking-[0.14em] uppercase inline-flex items-center justify-center gap-2 transition-colors"
                      >
                        <Download className="w-4 h-4 shrink-0" />
                        <span>Download</span>
                      </a>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="border border-dashed border-white/20 bg-[#111113] px-6 py-12 sm:py-14 flex flex-col items-center justify-center text-center">
                <Palette className="w-8 h-8 text-[#FF4D00] mb-4" />
                <h3 className="font-display font-bold text-lg sm:text-xl text-white uppercase tracking-tight">
                  Digital Designs Coming Soon
                </h3>
                <p className="mt-2 text-sm text-white/65 max-w-md leading-relaxed">
                  Posters, flyers, and custom school graphics will be displayed here with direct
                  download buttons once added.
                </p>
              </div>
            )}
          </section>
        )}
      </div>

      {/* Fullscreen Lightbox rendered into body portal */}
      {activePhoto &&
        lightboxIdx !== null &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`Preview: ${activePhoto.title}`}
            className="fixed inset-0 z-[90] bg-black/95 backdrop-blur-sm text-white flex flex-col justify-between p-4 sm:p-8"
          >
            <div className="flex items-center justify-between gap-4">
              <div className="text-xs tracking-[0.18em] uppercase text-white/75 tabular-nums">
                Photo {String(lightboxIdx + 1).padStart(2, '0')} /{' '}
                {String(SCHOOL_WORLD_PHOTOS.length).padStart(2, '0')} · {activePhoto.resolutionLabel}
              </div>
              <button
                type="button"
                onClick={() => setLightboxIdx(null)}
                aria-label="Close photo preview"
                className="w-11 h-11 border border-white/25 hover:border-[#FF4D00] flex items-center justify-center text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="my-4 flex-1 min-h-0 flex items-center justify-center overflow-hidden">
              <img
                src={activePhoto.imageUrl}
                alt={activePhoto.title}
                loading="lazy"
                decoding="async"
                className="max-h-full max-w-full object-contain"
              />
            </div>

            <div className="border-t border-white/15 pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="font-display font-bold text-lg sm:text-xl text-white">
                  {activePhoto.title}
                </h3>
                <p className="text-xs text-white/65 mt-1">{activePhoto.caption}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <a
                  href={activePhoto.imageUrl}
                  download={activePhoto.downloadFilename}
                  className="px-4 py-2.5 min-h-[42px] bg-[#FF4D00] hover:bg-[#D94E1F] text-white text-xs font-semibold uppercase tracking-[0.14em] inline-flex items-center gap-2 transition-colors"
                >
                  <Download className="w-4 h-4 shrink-0" />
                  <span>Download</span>
                </a>
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIdx(
                      (lightboxIdx - 1 + SCHOOL_WORLD_PHOTOS.length) % SCHOOL_WORLD_PHOTOS.length,
                    )
                  }
                  aria-label="Previous photo"
                  className="px-4 py-2.5 min-h-[42px] border border-white/20 hover:border-white text-xs uppercase tracking-wider cursor-pointer inline-flex items-center gap-1.5"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Prev</span>
                </button>
                <button
                  type="button"
                  onClick={() => setLightboxIdx((lightboxIdx + 1) % SCHOOL_WORLD_PHOTOS.length)}
                  aria-label="Next photo"
                  className="px-4 py-2.5 min-h-[42px] border border-white/20 hover:border-white text-xs uppercase tracking-wider cursor-pointer inline-flex items-center gap-1.5"
                >
                  <span>Next</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
};
