import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowLeft, ArrowRight, ArrowUpRight, Download, Monitor, Smartphone, BookOpen, Maximize2, X } from 'lucide-react';
import { useStudioData } from '../context/StudioDataContext';
import { useVoscomoRouter } from '../context/RouterContext';
import { EditorialImage } from '../components/interactions/InteractivePrimitives';

const DESIGN_CATEGORIES = [
  'All',
  'Visual Identity',
  'Digital Advertising',
  'Graphic Design',
  'Brand Applications',
  'Editorial Layouts',
  'UI/UX Concepts',
] as const;

type MockupFrame = 'desktop' | 'monograph' | 'mobile';

export const DesignPage: React.FC = () => {
  const { projects } = useStudioData();
  const { navigate, openInquiryDrawer } = useVoscomoRouter();
  const [category, setCategory] = useState<string>('All');
  const [mockupFrame, setMockupFrame] = useState<MockupFrame>('desktop');
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { All: projects.digitalDesign.length };
    for (const d of projects.digitalDesign) {
      counts[d.category] = (counts[d.category] ?? 0) + 1;
    }
    return counts;
  }, [projects.digitalDesign]);

  const items = useMemo(() => {
    const list = projects.digitalDesign;
    if (category === 'All') return list;
    return list.filter((d) => d.category === category);
  }, [projects.digitalDesign, category]);

  useEffect(() => {
    if (lightboxIdx === null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIdx(null);
      if (e.key === 'ArrowRight') setLightboxIdx((i) => (i === null ? null : (i + 1) % items.length));
      if (e.key === 'ArrowLeft')
        setLightboxIdx((i) => (i === null ? null : (i - 1 + items.length) % items.length));
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [lightboxIdx, items.length]);

  const activeStudy = lightboxIdx !== null ? items[lightboxIdx] : null;

  return (
    <div className="relative z-10 bg-transparent text-[#0B0B0B] min-h-screen">
      <section className="max-w-[1440px] mx-auto px-5 sm:px-10 pt-10 pb-10 border-b border-black/15">
        <button
          type="button"
          onClick={() => navigate('/studio')}
          className="inline-flex items-center gap-2 text-xs tracking-[0.16em] uppercase text-[#0B0B0B]/60 hover:text-[var(--page-accent)] transition-colors cursor-pointer mb-6"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Studio</span>
        </button>

        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <p className="text-xs tracking-[0.22em] uppercase text-[var(--page-accent)]">
              03 · Division Showcase
            </p>
            <h1 className="voscomo-headline mt-3 font-display font-extrabold text-[clamp(1.85rem,7.2vw,3.75rem)] tracking-tight">
              VOSCOMO DESIGN
            </h1>
          </div>
          <p className="text-sm sm:text-base text-[#0B0B0B]/75 max-w-xl leading-relaxed">
            Visual identity systems, digital advertising creatives, editorial layouts, and
            bespoke UI/UX architecture built with Swiss grid restraint.
          </p>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Design categories">
            {DESIGN_CATEGORIES.map((cat) => {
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
                  className={`px-3.5 py-2 min-h-[40px] text-xs font-medium tracking-[0.12em] uppercase border transition-colors cursor-pointer whitespace-nowrap inline-flex items-center gap-2 ${
                    active
                      ? 'bg-[#0B0B0B] border-[#0B0B0B] text-white'
                      : 'border-black/15 text-[#0B0B0B]/75 hover:border-black'
                  }`}
                >
                  <span>{cat}</span>
                  <span className={`font-mono text-[10px] tabular-nums ${active ? 'text-white/80' : 'text-[#0B0B0B]/45'}`}>
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Interactive Mockup Preview Mode Switcher */}
          <div className="flex items-center gap-1 border border-black/15 p-1 bg-white">
            <button
              type="button"
              onClick={() => setMockupFrame('desktop')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs uppercase tracking-wider cursor-pointer ${
                mockupFrame === 'desktop' ? 'bg-[#0B0B0B] text-white' : 'text-[#0B0B0B]/70'
              }`}
            >
              <Monitor className="w-3.5 h-3.5" />
              <span>Desktop</span>
            </button>
            <button
              type="button"
              onClick={() => setMockupFrame('monograph')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs uppercase tracking-wider cursor-pointer ${
                mockupFrame === 'monograph' ? 'bg-[#0B0B0B] text-white' : 'text-[#0B0B0B]/70'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Print</span>
            </button>
            <button
              type="button"
              onClick={() => setMockupFrame('mobile')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs uppercase tracking-wider cursor-pointer ${
                mockupFrame === 'mobile' ? 'bg-[#0B0B0B] text-white' : 'text-[#0B0B0B]/70'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>Mobile</span>
            </button>
          </div>
        </div>
      </section>

      {/* Case Studies */}
      <section className="max-w-[1440px] mx-auto px-5 sm:px-10 py-14 space-y-16">
        {items.length === 0 ? (
          <div className="py-16 text-center border border-black/15 bg-white">
            <p className="font-display font-bold text-xl">
              No archived projects under {category} yet.
            </p>
            <button
              type="button"
              onClick={() => setCategory('All')}
              className="mt-4 px-5 py-2.5 bg-[#0B0B0B] text-white text-xs uppercase tracking-widest cursor-pointer"
            >
              View All Design Studies
            </button>
          </div>
        ) : (
          items.map((study, idx) => {
            const isPortrait = study.aspect === 'portrait';
            return (
              <article
                key={study.id}
                className="grid grid-cols-1 lg:grid-cols-12 gap-10 pb-16 border-b border-black/15 last:border-b-0 items-center"
              >
                {/* Realistic Mockup Container */}
                <div className="lg:col-span-7 bg-[#0B0B0B] p-6 sm:p-10 flex items-center justify-center min-h-[360px] relative group">
                  <button
                    type="button"
                    onClick={() => setLightboxIdx(idx)}
                    aria-label={`Inspect ${study.title} fullscreen`}
                    className="w-full flex items-center justify-center cursor-pointer focus-visible:outline-2 text-left"
                  >
                    {mockupFrame === 'desktop' && (
                      <div
                        className={`border border-white/20 bg-[#141416] shadow-2xl overflow-hidden ${
                          isPortrait ? 'w-full max-w-[440px]' : 'w-full'
                        }`}
                      >
                        <div className="h-7 px-3 border-b border-white/10 flex items-center justify-between text-[10px] font-mono text-white/45">
                          <span>VOSCOMO · {(idx + 1).toString().padStart(2, '0')}</span>
                          <span>{isPortrait ? '1080 × 1350' : '1440 × 900'}</span>
                        </div>
                        <div className={isPortrait ? 'aspect-[4/5] bg-[#141414] overflow-hidden' : 'aspect-[16/10] bg-[#141414] overflow-hidden'}>
                          <EditorialImage
                            src={study.imageUrl}
                            alt={study.title}
                            priority={false}
                            className={`w-full h-full transition-transform duration-700 group-hover:scale-[1.02] ${
                              isPortrait ? 'object-contain' : 'object-cover'
                            }`}
                          />
                        </div>
                      </div>
                    )}

                    {mockupFrame === 'monograph' && (
                      <div className={`w-full bg-[#F4F4F4] p-4 shadow-2xl ${isPortrait ? 'max-w-[420px]' : 'max-w-lg'}`}>
                        <div className={`overflow-hidden border border-black/15 bg-black ${isPortrait ? 'aspect-[4/5]' : 'aspect-[4/3]'}`}>
                          <EditorialImage
                            src={study.imageUrl}
                            alt={study.title}
                            priority={false}
                            className={`w-full h-full ${isPortrait ? 'object-contain' : 'object-cover'}`}
                          />
                        </div>
                        <div className="mt-3 flex items-center justify-between text-[11px] font-mono text-[#0B0B0B]/70">
                          <span>EDITION · {study.year}</span>
                          <span>SWISS GRID SPEC</span>
                        </div>
                      </div>
                    )}

                    {mockupFrame === 'mobile' && (
                      <div className="w-[260px] border-4 border-white/25 rounded-[24px] overflow-hidden bg-black shadow-2xl">
                        <div className="aspect-[9/16] overflow-hidden flex items-center justify-center">
                          <EditorialImage
                            src={study.imageUrl}
                            alt={study.title}
                            priority={false}
                            className={`w-full h-full ${isPortrait ? 'object-contain' : 'object-cover'}`}
                          />
                        </div>
                      </div>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => setLightboxIdx(idx)}
                    aria-label={`Expand ${study.title}`}
                    className="absolute top-3 right-3 px-2.5 py-1.5 bg-black/75 border border-white/15 hover:border-[var(--page-accent)] text-white/80 hover:text-white text-[10px] font-mono tracking-widest uppercase inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <Maximize2 className="w-3 h-3" />
                    <span>Expand</span>
                  </button>
                </div>

                {/* Case Study Problem / Approach / Result */}
                <div className="lg:col-span-5">
                  <div className="text-xs text-[#0B0B0B]/60 flex items-center gap-2">
                    <span>{study.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{study.isConcept ? 'Concept Case Study' : 'Client & Studio System'}</span>
                  </div>
                  <h2 className="mt-2 font-display font-bold text-2xl sm:text-3xl tracking-tight">
                    {study.title}
                  </h2>
                  <p className="mt-3 text-sm text-[#0B0B0B]/80 leading-relaxed">
                    {study.description}
                  </p>

                  {study.caseStudy && (
                    <div className="mt-6 space-y-4 border-t border-black/15 pt-5 text-sm">
                      <div>
                        <span className="text-xs font-semibold tracking-[0.16em] uppercase text-[var(--page-accent)]">
                          Problem
                        </span>
                        <p className="mt-1 text-[#0B0B0B]/80">{study.caseStudy.problem}</p>
                      </div>
                      <div>
                        <span className="text-xs font-semibold tracking-[0.16em] uppercase text-[#0B0B0B]">
                          Creative Approach
                        </span>
                        <p className="mt-1 text-[#0B0B0B]/80">{study.caseStudy.approach}</p>
                      </div>
                      <div>
                        <span className="text-xs font-semibold tracking-[0.16em] uppercase text-[#0B0B0B]">
                          Result
                        </span>
                        <p className="mt-1 text-[#0B0B0B]/80">{study.caseStudy.result}</p>
                      </div>
                    </div>
                  )}

                  <div className="mt-7">
                    <button
                      type="button"
                      onClick={() => openInquiryDrawer('digital-design', study.title)}
                      className="inline-flex items-center gap-2 px-5 py-3 min-h-[44px] bg-[#0B0B0B] hover:opacity-85 text-white text-xs font-semibold tracking-[0.15em] uppercase transition-colors cursor-pointer"
                    >
                      <span>Discuss a Design System</span>
                      <ArrowUpRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })
        )}
      </section>

      {/* Fullscreen Lightbox rendered into body portal */}
      {activeStudy &&
        lightboxIdx !== null &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`Lightbox: ${activeStudy.title}`}
            className="fixed inset-0 z-[90] bg-black/95 backdrop-blur-sm text-white flex flex-col justify-between p-5 sm:p-8"
          >
            <div className="flex items-center justify-between gap-4">
              <div className="text-xs tracking-[0.18em] uppercase text-white/75 tabular-nums">
                System {(lightboxIdx + 1).toString().padStart(2, '0')} /{' '}
                {items.length.toString().padStart(2, '0')} · {activeStudy.category}
              </div>
              <button
                type="button"
                onClick={() => setLightboxIdx(null)}
                aria-label="Close design lightbox"
                className="w-11 h-11 border border-white/25 hover:border-[var(--page-accent)] flex items-center justify-center text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="my-4 flex-1 min-h-0 flex items-center justify-center overflow-hidden">
              {activeStudy.videoUrl ? (
                <video
                  src={activeStudy.videoUrl}
                  poster={activeStudy.imageUrl || undefined}
                  controls
                  playsInline
                  preload="metadata"
                  className="max-h-full max-w-full object-contain"
                />
              ) : (
                <img
                  src={activeStudy.imageUrl}
                  alt={activeStudy.title}
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  decoding="async"
                  className="max-h-full max-w-full object-contain"
                />
              )}
            </div>

            <div className="border-t border-white/15 pt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="font-display font-bold text-xl text-white">{activeStudy.title}</h3>
                <p className="text-xs text-white/65 mt-1">{activeStudy.directionNotes}</p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <a
                  href={activeStudy.videoUrl || activeStudy.imageUrl}
                  download={`${activeStudy.id}.png`}
                  className="px-4 py-2.5 min-h-[42px] voscomo-btn-primary text-xs font-semibold uppercase tracking-[0.14em] inline-flex items-center gap-2 transition-colors"
                >
                  <Download className="w-3.5 h-3.5 shrink-0" />
                  <span>Download</span>
                </a>
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIdx((lightboxIdx - 1 + items.length) % items.length)
                  }
                  aria-label="Previous design study"
                  className="px-4 py-2.5 min-h-[42px] border border-white/20 hover:border-white text-xs uppercase tracking-wider cursor-pointer inline-flex items-center gap-1.5"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Prev</span>
                </button>
                <button
                  type="button"
                  onClick={() => setLightboxIdx((lightboxIdx + 1) % items.length)}
                  aria-label="Next design study"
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

