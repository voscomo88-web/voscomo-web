import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowLeft, X } from 'lucide-react';
import { useStudioData } from '../context/StudioDataContext';
import { useVoscomoRouter } from '../context/RouterContext';
import type { JournalEntry } from '../data/journal';
import { EditorialImage } from '../components/interactions/InteractivePrimitives';

const JOURNAL_CATEGORIES = [
  'All',
  'Creative Insights',
  'Photography Stories',
  'Design Principles',
  'Fashion Development',
  'Behind-the-Scenes',
] as const;

export const JournalPage: React.FC = () => {
  const { journal } = useStudioData();
  const { navigate } = useVoscomoRouter();
  const [category, setCategory] = useState<string>('All');
  const [activeEntry, setActiveEntry] = useState<JournalEntry | null>(null);

  const entries = useMemo(() => {
    if (category === 'All') return journal;
    return journal.filter((e) => e.category === category);
  }, [journal, category]);

  useEffect(() => {
    if (!activeEntry) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveEntry(null);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [activeEntry]);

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
              Editorial Publishing System
            </p>
            <h1 className="voscomo-headline mt-3 font-display font-extrabold text-[clamp(1.85rem,7.2vw,3.75rem)] tracking-tight">
              VOSCOMO JOURNAL
            </h1>
          </div>
          <p className="text-sm sm:text-base text-[#0B0B0B]/75 max-w-xl leading-relaxed">
            Production breakdowns, visual essays, and studio principles. Initial entries are marked
            as sample editorial dispatches until commissioned notes are added.
          </p>
        </div>

        <div className="mt-8 flex flex-wrap gap-2" role="tablist" aria-label="Journal categories">
          {JOURNAL_CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setCategory(cat)}
                className={`px-3.5 py-2 min-h-[40px] text-xs font-medium tracking-[0.12em] uppercase border transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[#0B0B0B] border-[#0B0B0B] text-white'
                    : 'border-black/15 text-[#0B0B0B]/75 hover:border-black'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </section>

      <section className="max-w-[1440px] mx-auto px-5 sm:px-10 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {entries.map((entry) => (
            <article
              key={entry.id}
              className="bg-white border border-black/10 overflow-hidden flex flex-col justify-between"
            >
              <div>
                <div className="aspect-[16/10] overflow-hidden bg-[#0B0B0B]">
                  <EditorialImage
                    src={entry.imageUrl}
                    alt={entry.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-6 sm:p-8">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#0B0B0B]/60">
                    <span>{entry.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{entry.date}</span>
                    <span aria-hidden="true">·</span>
                    <span>{entry.readTime}</span>
                    {entry.isSample && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-[var(--page-accent)]">Sample Editorial Entry</span>
                      </>
                    )}
                  </div>
                  <h2 className="mt-3 font-display font-bold text-2xl leading-snug">
                    {entry.title}
                  </h2>
                  <p className="mt-3 text-sm text-[#0B0B0B]/75 leading-relaxed">
                    {entry.excerpt}
                  </p>
                </div>
              </div>

              <div className="px-6 sm:px-8 pb-6">
                <button
                  type="button"
                  onClick={() => setActiveEntry(entry)}
                  className="text-xs font-semibold tracking-[0.16em] uppercase text-[#0B0B0B] hover:text-[var(--page-accent)] underline underline-offset-4 cursor-pointer"
                >
                  Read Monograph
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Full Monograph Reader Modal */}
      {activeEntry &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={activeEntry.title}
            className="fixed inset-0 z-[90] bg-black/85 flex items-center justify-center p-5"
            onClick={(e) => {
              if (e.target === e.currentTarget) setActiveEntry(null);
            }}
          >
            <article className="w-full max-w-2xl bg-[#F4F4F4] text-[#0B0B0B] p-6 sm:p-10 max-h-[90vh] overflow-y-auto border border-black/15">
              <div className="flex items-start justify-between gap-4 pb-5 border-b border-black/15">
                <div>
                  <p className="text-xs tracking-[0.16em] uppercase text-[var(--page-accent)]">
                    {activeEntry.category} · {activeEntry.date}
                  </p>
                  <h2 className="mt-2 font-display font-bold text-2xl sm:text-3xl leading-tight">
                    {activeEntry.title}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveEntry(null)}
                  aria-label="Close journal entry"
                  className="w-10 h-10 border border-black/20 flex items-center justify-center hover:border-[var(--page-accent)] cursor-pointer shrink-0"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="mt-6 aspect-[16/9] overflow-hidden bg-[#0B0B0B]">
                <EditorialImage
                  src={activeEntry.imageUrl}
                  alt={activeEntry.title}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="mt-6 space-y-4 text-sm sm:text-base text-[#0B0B0B]/85 leading-relaxed">
                {activeEntry.body.map((para, idx) => (
                  <p key={idx}>{para}</p>
                ))}
              </div>
            </article>
          </div>,
          document.body,
        )}
    </div>
  );
};
