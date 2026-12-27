import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowLeft, ArrowRight, ArrowUpRight, Camera, Download, X } from 'lucide-react';
import { useStudioData } from '../context/StudioDataContext';
import { useVoscomoRouter } from '../context/RouterContext';
import { EditorialImage } from '../components/interactions/InteractivePrimitives';
import { BeforeAfterSlider } from '../components/interactions/BeforeAfterSlider';

const STILL_CATEGORIES = [
  'All',
  'Luxury Property',
  'Editorial',
  'Hospitality & Estates',
  'Commercial',
] as const;

export const StillPage: React.FC = () => {
  const { projects } = useStudioData();
  const { navigate, openInquiryDrawer } = useVoscomoRouter();
  const [category, setCategory] = useState<string>('All');
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { All: projects.photography.length };
    for (const p of projects.photography) {
      counts[p.category] = (counts[p.category] ?? 0) + 1;
    }
    return counts;
  }, [projects.photography]);

  const plates = useMemo(() => {
    const list = projects.photography;
    if (category === 'All') return list;
    return list.filter((p) => p.category === category);
  }, [projects.photography, category]);

  useEffect(() => {
    if (lightboxIdx === null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIdx(null);
      if (e.key === 'ArrowRight') setLightboxIdx((i) => (i === null ? null : (i + 1) % plates.length));
      if (e.key === 'ArrowLeft')
        setLightboxIdx((i) => (i === null ? null : (i - 1 + plates.length) % plates.length));
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [lightboxIdx, plates.length]);

  const activePlate = lightboxIdx !== null ? plates[lightboxIdx] : null;

  return (
    <div className="relative z-10 bg-transparent text-white min-h-screen">
      <section className="max-w-[1440px] mx-auto px-5 sm:px-10 pt-10 pb-10 border-b border-white/10">
        <button
          type="button"
          onClick={() => navigate('/studio')}
          className="inline-flex items-center gap-2 text-xs tracking-[0.16em] uppercase text-white/60 hover:text-[var(--page-accent)] transition-colors cursor-pointer mb-6"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Studio</span>
        </button>

        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <p className="text-xs tracking-[0.22em] uppercase text-[var(--page-accent)]">
              02 · Division Showcase
            </p>
            <h1 className="voscomo-headline mt-3 font-display font-extrabold text-[clamp(1.85rem,7.2vw,3.75rem)] tracking-tight">
              VOSCOMO STILL
            </h1>
          </div>
          <p className="text-sm sm:text-base text-[#EAEAEA]/75 max-w-xl leading-relaxed">
            Medium-format architectural photography, editorial portraiture, hospitality destinations,
            and commercial image production calibrated for tonal permanence.
          </p>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Photography categories">
            {STILL_CATEGORIES.map((cat) => {
              const active = category === cat;
              const count = categoryCounts[cat] ?? 0;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setCategory(cat);
                    setLightboxIdx(null);
                  }}
                  className={`px-4 py-2 min-h-[40px] text-xs font-medium tracking-[0.12em] uppercase border transition-colors cursor-pointer whitespace-nowrap inline-flex items-center gap-2 ${
                    active
                      ? 'bg-white border-white text-[#0B0B0B] font-semibold'
                      : 'border-white/15 text-white/75 hover:border-white/40 hover:text-white'
                  }`}
                >
                  <span>{cat}</span>
                  <span className={`font-mono text-[10px] tabular-nums ${active ? 'text-[#0B0B0B]/70' : 'text-white/45'}`}>
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => openInquiryDrawer('photography')}
            className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.15em] uppercase text-[var(--page-accent)] hover:text-white transition-colors cursor-pointer"
          >
            <span>Book Photography</span>
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* Interactive Before & After Photo & Color-Grading Slider */}
      <section className="max-w-[1440px] mx-auto px-5 sm:px-10 pt-12 pb-8 border-b border-white/10">
        <BeforeAfterSlider theme="dark" />
      </section>

      {/* Masonry Photography Gallery */}
      <section className="max-w-[1440px] mx-auto px-5 sm:px-10 py-12 pb-24">
        <div className="columns-1 md:columns-2 lg:columns-3 gap-6 space-y-6">
          {plates.map((plate, idx) => (
            <article
              key={plate.id}
              className="break-inside-avoid border border-white/15 bg-[#111113] overflow-hidden group"
            >
              <button
                type="button"
                onClick={() => setLightboxIdx(idx)}
                className="block w-full text-left cursor-pointer focus-visible:outline-2"
                aria-label={`Open lightbox for ${plate.title}`}
              >
                <div
                  className={`overflow-hidden bg-[#141414] ${
                    plate.aspect === 'portrait' ? 'aspect-[3/4]' : 'aspect-[4/3]'
                  }`}
                >
                  {plate.videoUrl && !plate.imageUrl ? (
                    <video
                      src={`${plate.videoUrl}#t=0.3`}
                      muted
                      playsInline
                      preload="metadata"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <EditorialImage
                      src={plate.imageUrl}
                      alt={plate.title}
                      priority={false}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                    />
                  )}
                </div>
                <div className="p-5">
                  <div className="flex items-center justify-between gap-2 text-xs text-white/55">
                    <span>
                      {plate.category} · {plate.isConcept ? 'Concept Plate' : 'Studio Production'}
                    </span>
                    <span className="font-mono tabular-nums">{plate.year}</span>
                  </div>
                  <h2 className="mt-2 font-display font-bold text-lg text-white group-hover:text-[var(--page-accent)] transition-colors">
                    {plate.title}
                  </h2>
                  <p className="mt-2 text-xs text-white/70 leading-relaxed">
                    {plate.description}
                  </p>
                  {plate.cameraMeta && (
                    <div className="mt-4 pt-3 border-t border-white/10 flex items-center gap-2 text-[11px] font-mono text-white/50 tabular-nums">
                      <Camera className="w-3.5 h-3.5 text-[var(--page-accent)] shrink-0" />
                      <span className="truncate">
                        {plate.cameraMeta.lens} · {plate.cameraMeta.settings}
                      </span>
                    </div>
                  )}
                </div>
              </button>
            </article>
          ))}
        </div>
      </section>

      {/* Fullscreen Lightbox rendered into body portal to escape route transition transform context */}
      {activePlate &&
        lightboxIdx !== null &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`Lightbox: ${activePlate.title}`}
            className="fixed inset-0 z-[90] bg-black/95 backdrop-blur-sm text-white flex flex-col justify-between p-5 sm:p-8"
          >
            <div className="flex items-center justify-between gap-4">
              <div className="text-xs tracking-[0.18em] uppercase text-white/75 tabular-nums">
                Plate {(lightboxIdx + 1).toString().padStart(2, '0')} /{' '}
                {plates.length.toString().padStart(2, '0')} · {activePlate.category}
              </div>
              <button
                type="button"
                onClick={() => setLightboxIdx(null)}
                aria-label="Close lightbox"
                className="w-11 h-11 border border-white/25 hover:border-[var(--page-accent)] flex items-center justify-center text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="my-4 flex-1 min-h-0 flex items-center justify-center overflow-hidden">
              {activePlate.videoUrl ? (
                <video
                  src={activePlate.videoUrl}
                  poster={activePlate.imageUrl || undefined}
                  controls
                  playsInline
                  preload="metadata"
                  className="max-h-full max-w-full object-contain"
                />
              ) : (
                <img
                  src={activePlate.imageUrl}
                  alt={activePlate.title}
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  decoding="async"
                  className="max-h-full max-w-full object-contain"
                />
              )}
            </div>

            <div className="border-t border-white/15 pt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="font-display font-bold text-xl text-white">{activePlate.title}</h3>
                <p className="text-xs text-white/65 mt-1">
                  {activePlate.directionNotes}
                  {activePlate.cameraMeta ? ` — ${activePlate.cameraMeta.camera} · ${activePlate.cameraMeta.settings}` : ''}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <a
                  href={activePlate.videoUrl || activePlate.imageUrl}
                  download={`${activePlate.id}.jpg`}
                  className="px-4 py-2.5 min-h-[42px] voscomo-btn-primary text-xs font-semibold uppercase tracking-[0.14em] inline-flex items-center gap-2 transition-colors"
                >
                  <Download className="w-3.5 h-3.5 shrink-0" />
                  <span>Download</span>
                </a>
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIdx((lightboxIdx - 1 + plates.length) % plates.length)
                  }
                  aria-label="Previous plate"
                  className="px-4 py-2.5 min-h-[42px] border border-white/20 hover:border-white text-xs uppercase tracking-wider cursor-pointer inline-flex items-center gap-1.5"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Prev</span>
                </button>
                <button
                  type="button"
                  onClick={() => setLightboxIdx((lightboxIdx + 1) % plates.length)}
                  aria-label="Next plate"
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
