import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowRight, Pause, Play, X } from 'lucide-react';
import { VOSCOMO_ASSETS } from '../../lib/media';
import { resolveVideoEmbed } from '../../lib/videoEmbed';

/**
 * Optional external YouTube or Vimeo showreel URL (HTTPS).
 * When empty, the theater modal plays an interactive multi-chapter studio reel
 * across curated VOSCOMO Motion frames with play/pause and chapter scrubbing.
 */
export const VOSCOMO_SHOWREEL_EMBED_URL = '';

interface ReelChapter {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  imageUrl: string;
  durationSec: number;
}

const SHOWREEL_CHAPTERS: ReelChapter[] = [
  {
    id: 'arch-dusk',
    index: '01',
    title: 'Architectural Dusk Cinema',
    subtitle: 'Natural twilight balance, sweeping gimbal framing & sound-led pacing.',
    imageUrl: VOSCOMO_ASSETS.heroCinema,
    durationSec: 5,
  },
  {
    id: 'band-rig',
    index: '02',
    title: 'Live Performance & Sound',
    subtitle: 'Multi-camera motion coverage engineered for energy and intimacy.',
    imageUrl: VOSCOMO_ASSETS.motionGallery.acousticBandCinemaRig,
    durationSec: 5,
  },
  {
    id: 'color-suite',
    index: '03',
    title: 'DaVinci Color & Post Suite',
    subtitle: 'Frame-accurate editorial cutting, custom film emulation & sound mix.',
    imageUrl: VOSCOMO_ASSETS.motionGallery.resolveNarrativeTimeline,
    durationSec: 5,
  },
  {
    id: 'ronin-walk',
    index: '04',
    title: 'Commercial & Hospitality Motion',
    subtitle: 'Stabilized property walkthroughs crafted to hold attention on every screen.',
    imageUrl: VOSCOMO_ASSETS.motionGallery.roninGimbalWalkthrough,
    durationSec: 5,
  },
];

interface ShowreelModalProps {
  open: boolean;
  onClose: () => void;
  onExploreMotion: () => void;
  onStartProject: () => void;
  embedUrl?: string;
}

export const ShowreelModal: React.FC<ShowreelModalProps> = ({
  open,
  onClose,
  onExploreMotion,
  onStartProject,
  embedUrl = VOSCOMO_SHOWREEL_EMBED_URL,
}) => {
  const [chapterIdx, setChapterIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [progress, setProgress] = useState(0);

  const resolvedEmbed = resolveVideoEmbed(embedUrl, { autoplay: true });
  const isExternalEmbed = resolvedEmbed.kind === 'iframe' || resolvedEmbed.kind === 'video';

  useEffect(() => {
    if (!open) return;
    setChapterIdx(0);
    setProgress(0);
    setIsPlaying(true);

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (!isExternalEmbed) {
        if (e.key === ' ') {
          e.preventDefault();
          setIsPlaying((p) => !p);
        }
        if (e.key === 'ArrowRight') {
          setChapterIdx((i) => (i + 1) % SHOWREEL_CHAPTERS.length);
          setProgress(0);
        }
        if (e.key === 'ArrowLeft') {
          setChapterIdx((i) => (i - 1 + SHOWREEL_CHAPTERS.length) % SHOWREEL_CHAPTERS.length);
          setProgress(0);
        }
      }
    };

    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose, isExternalEmbed]);

  useEffect(() => {
    if (!open || !isPlaying || isExternalEmbed) return;
    const chapter = SHOWREEL_CHAPTERS[chapterIdx];
    const stepMs = 100;
    const increment = (stepMs / (chapter.durationSec * 1000)) * 100;

    const timer = window.setInterval(() => {
      setProgress((prev) => {
        if (prev + increment >= 100) {
          setChapterIdx((i) => (i + 1) % SHOWREEL_CHAPTERS.length);
          return 0;
        }
        return prev + increment;
      });
    }, stepMs);

    return () => window.clearInterval(timer);
  }, [open, isPlaying, isExternalEmbed, chapterIdx]);

  if (!open || typeof document === 'undefined') return null;

  const chapter = SHOWREEL_CHAPTERS[chapterIdx];

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="VOSCOMO Theater Showreel"
      data-testid="showreel-theater-modal"
      className="fixed inset-0 z-[95] bg-black/95 flex items-center justify-center p-3 sm:p-6 md:p-10"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="voscomo-modal-enter w-full max-w-5xl bg-[#0B0B0B] border border-white/15 text-white flex flex-col max-h-[94vh] overflow-hidden">
        {/* Top Theater Bar */}
        <div className="flex items-center justify-between gap-4 px-4 sm:px-6 py-4 border-b border-white/10 shrink-0">
          <div className="min-w-0">
            <p className="text-[11px] font-mono tracking-[0.2em] uppercase text-[var(--page-accent)]">
              VOSCOMO Motion · Theater Mode
            </p>
            <h3 className="font-display font-bold text-lg sm:text-xl mt-0.5 truncate">
              {isExternalEmbed ? 'Official Studio Showreel' : chapter.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close showreel modal"
            className="w-11 h-11 shrink-0 border border-white/25 hover:border-[var(--page-accent)] flex items-center justify-center text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Theater Stage */}
        <div className="relative aspect-video bg-black overflow-hidden shrink-0">
          {resolvedEmbed.kind === 'iframe' ? (
            <iframe
              src={resolvedEmbed.embedUrl}
              title="VOSCOMO Studio Showreel"
              allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
              className="w-full h-full border-0"
            />
          ) : resolvedEmbed.kind === 'video' ? (
            <video
              src={resolvedEmbed.src}
              controls
              autoPlay
              playsInline
              className="w-full h-full object-contain bg-black"
            />
          ) : (
            <>
              <img
                key={chapter.id}
                src={chapter.imageUrl}
                alt={chapter.title}
                decoding="async"
                className="voscomo-cinema-chapter-enter w-full h-full object-cover transition-transform duration-300 ease-linear"
                style={{
                  transform: isPlaying
                    ? `scale(${1.02 + (progress / 100) * 0.08})`
                    : 'scale(1.02)',
                }}
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-black/35 pointer-events-none"
              />

              {/* Centered Play/Pause affordance */}
              <button
                type="button"
                onClick={() => setIsPlaying((p) => !p)}
                aria-label={isPlaying ? 'Pause showreel' : 'Play showreel'}
                className="absolute inset-0 w-full h-full flex items-center justify-center group cursor-pointer"
              >
                <span
                  className={`w-16 h-16 rounded-full border border-white/70 bg-black/50 flex items-center justify-center transition-opacity duration-200 ${
                    isPlaying ? 'opacity-0 group-hover:opacity-100' : 'opacity-100'
                  }`}
                >
                  {isPlaying ? (
                    <Pause className="w-6 h-6 text-white" />
                  ) : (
                    <Play className="w-6 h-6 text-white fill-white ml-0.5" />
                  )}
                </span>
              </button>

              {/* Bottom Caption & Timeline Scrubber */}
              <div className="absolute inset-x-0 bottom-0 p-4 sm:p-6 pointer-events-none">
                <p className="text-xs font-mono tracking-[0.18em] uppercase text-[var(--page-accent)] tabular-nums">
                  Chapter {chapter.index} / {String(SHOWREEL_CHAPTERS.length).padStart(2, '0')}
                </p>
                <p className="mt-1 text-sm sm:text-base text-white/90 max-w-2xl">
                  {chapter.subtitle}
                </p>

                <div className="mt-4 h-[3px] w-full bg-white/20 overflow-hidden">
                  <div
                    className="h-full w-full bg-white origin-left transition-transform duration-100 ease-linear"
                    style={{ transform: `scaleX(${Math.min(1, progress / 100)})` }}
                  />
                </div>
              </div>
            </>
          )}
        </div>

        {/* Chapter Switcher + Actions */}
        <div className="p-4 sm:p-6 space-y-4 overflow-y-auto">
          {!isExternalEmbed && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {SHOWREEL_CHAPTERS.map((item, idx) => {
                const active = idx === chapterIdx;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setChapterIdx(idx);
                      setProgress(0);
                      setIsPlaying(true);
                    }}
                    className={`p-3 text-left border transition-colors cursor-pointer ${
                      active
                        ? 'border-[var(--page-accent)] bg-[#181615]'
                        : 'border-white/15 bg-[#121214] hover:border-white/40'
                    }`}
                  >
                    <span
                      className={`block font-mono text-[10px] tabular-nums ${
                        active ? 'text-[var(--page-accent)]' : 'text-white/50'
                      }`}
                    >
                      {item.index}
                    </span>
                    <span className="mt-1 block text-xs font-medium text-white truncate">
                      {item.title}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/10">
            <p className="text-xs text-white/55">
              {isExternalEmbed
                ? 'Press Escape to exit theater mode.'
                : 'Press Space to play/pause, arrow keys to skip chapters, or Escape to close.'}
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onExploreMotion();
                }}
                className="px-4 py-2.5 min-h-[42px] border border-white/25 hover:border-white text-xs font-semibold tracking-[0.14em] uppercase transition-colors cursor-pointer whitespace-nowrap"
              >
                Full Motion Archive
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onStartProject();
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[42px] bg-white text-[#0B0B0B] hover:opacity-88 text-xs font-semibold tracking-[0.14em] uppercase transition-opacity cursor-pointer whitespace-nowrap"
              >
                <span>Book a Shoot</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
};
