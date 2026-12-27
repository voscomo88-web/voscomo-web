import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Maximize2,
  Pause,
  Play,
  Volume2,
  VolumeX,
  ArrowUpRight,
} from 'lucide-react';
import { useStudioData } from '../context/StudioDataContext';
import { useVoscomoRouter } from '../context/RouterContext';
import type { PortfolioProject } from '../data/portfolioData';
import { EditorialImage } from '../components/interactions/InteractivePrimitives';

const MOTION_CATEGORIES = [
  'All',
  'Video Editing',
  'Commercial Films',
  'Luxury Properties',
  'Brand Films',
  'Corporate Productions',
  'Creative Films',
  'Selected Occasions',
] as const;

export const MotionPage: React.FC = () => {
  const { projects } = useStudioData();
  const { navigate, openInquiryDrawer } = useVoscomoRouter();
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [selectedFilm, setSelectedFilm] = useState<PortfolioProject | null>(
    () => projects.videography[0] ?? null,
  );
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [progress, setProgress] = useState(0);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const playerBoxRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { All: projects.videography.length };
    for (const f of projects.videography) {
      counts[f.category] = (counts[f.category] ?? 0) + 1;
    }
    return counts;
  }, [projects.videography]);

  const films = useMemo(() => {
    const list = projects.videography;
    if (activeCategory === 'All') return list;
    return list.filter((f) => f.category === activeCategory);
  }, [projects.videography, activeCategory]);

  const currentFilm = useMemo(() => {
    if (selectedFilm && films.some((f) => f.id === selectedFilm.id)) {
      return selectedFilm;
    }
    return films[0] ?? projects.videography[0] ?? null;
  }, [selectedFilm, films, projects.videography]);

  // Simulated studio preview reel progression when no external MP4/HLS videoUrl is provided yet
  useEffect(() => {
    if (!currentFilm || currentFilm.videoUrl || !isPlaying) return;
    const timer = window.setInterval(() => {
      setProgress((prev) => (prev >= 100 ? 0 : prev + 0.8));
    }, 100);
    return () => window.clearInterval(timer);
  }, [currentFilm, isPlaying]);

  const handleTogglePlay = () => {
    if (currentFilm?.videoUrl && videoRef.current) {
      if (videoRef.current.paused) {
        void videoRef.current.play();
        setIsPlaying(true);
      } else {
        videoRef.current.pause();
        setIsPlaying(false);
      }
      return;
    }
    setIsPlaying((prev) => !prev);
  };

  const handleToggleMute = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    if (videoRef.current) {
      videoRef.current.muted = nextMuted;
    }
  };

  const handleFullscreen = () => {
    const el = playerBoxRef.current;
    if (!el) return;
    if (document.fullscreenElement) {
      void document.exitFullscreen();
    } else if (el.requestFullscreen) {
      void el.requestFullscreen();
    }
  };

  const handleSelectFilm = (film: PortfolioProject) => {
    setSelectedFilm(film);
    setProgress(0);
    setIsPlaying(true);
  };

  return (
    <div className="relative z-10 bg-transparent text-white min-h-screen">
      {/* Division Header */}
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
              01 · Division Showcase
            </p>
            <h1 className="voscomo-headline mt-3 font-display font-extrabold text-[clamp(1.85rem,7.2vw,3.75rem)] tracking-tight">
              VOSCOMO MOTION
            </h1>
          </div>
          <p className="text-sm sm:text-base text-[#EAEAEA]/75 max-w-xl leading-relaxed">
            Cinematic videography, precision video editing, DaVinci Resolve grading, luxury
            property films, and commercial productions composed for deliberate pacing.
          </p>
        </div>

        {/* Category Filter Bar */}
        <div
          className="mt-8 flex flex-wrap gap-2"
          role="tablist"
          aria-label="Motion film categories"
        >
          {MOTION_CATEGORIES.map((cat) => {
            const active = activeCategory === cat;
            const count = categoryCounts[cat] ?? 0;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setActiveCategory(cat);
                  setProgress(0);
                }}
                className={`px-4 py-2 min-h-[40px] text-xs font-medium tracking-[0.12em] uppercase border transition-colors cursor-pointer whitespace-nowrap inline-flex items-center gap-2 ${
                  active
                    ? 'bg-white border-white text-[#0B0B0B] font-semibold'
                    : 'bg-transparent border-white/15 text-white/75 hover:border-white/40 hover:text-white'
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
      </section>

      {/* Active Cinema Stage Player */}
      {currentFilm && (
        <section className="max-w-[1440px] mx-auto px-5 sm:px-10 py-10">
          <div
            ref={playerBoxRef}
            className={`relative bg-black border border-white/15 overflow-hidden ${
              currentFilm.aspect === 'portrait'
                ? 'aspect-[4/5] sm:aspect-video'
                : 'min-h-[260px] aspect-video'
            }`}
            data-testid="motion-cinema-player"
          >
            {currentFilm.videoUrl ? (
              <video
                ref={videoRef}
                src={currentFilm.videoUrl}
                poster={currentFilm.imageUrl || undefined}
                muted={isMuted}
                playsInline
                preload="metadata"
                onTimeUpdate={(e) => {
                  const vid = e.currentTarget;
                  if (vid.duration) {
                    setProgress((vid.currentTime / vid.duration) * 100);
                  }
                }}
                onEnded={() => setIsPlaying(false)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="relative w-full h-full overflow-hidden bg-black">
                {currentFilm.aspect === 'portrait' && (
                  <img
                    src={currentFilm.imageUrl}
                    alt=""
                    aria-hidden="true"
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    decoding="async"
                    className="absolute inset-0 w-full h-full object-cover opacity-25 blur-2xl scale-110 pointer-events-none"
                  />
                )}
                <img
                  src={currentFilm.imageUrl}
                  alt={currentFilm.title}
                  referrerPolicy="no-referrer"
                  decoding="async"
                  className={`relative z-10 w-full h-full transition-transform duration-300 ${
                    currentFilm.aspect === 'portrait' ? 'object-contain' : 'object-cover'
                  }`}
                  style={{
                    transform: isPlaying
                      ? `scale(${1.02 + (progress / 100) * 0.06}) translateX(${Math.sin(progress * 0.06) * 1.2}%)`
                      : 'scale(1)',
                  }}
                />
                <div className="absolute inset-0 z-10 bg-gradient-to-t from-black/85 via-black/15 to-black/35 pointer-events-none" />
              </div>
            )}

            {/* Player Overlay Metadata + Controls */}
            <div className="absolute inset-x-0 bottom-0 z-20 p-4 sm:p-8 bg-gradient-to-t from-black via-black/85 to-transparent">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 sm:gap-4 mb-3 sm:mb-4">
                <div>
                  <p className="text-xs tracking-[0.18em] uppercase text-[var(--page-accent)]">
                    {currentFilm.category} · {currentFilm.isConcept ? 'Concept Film Study' : 'Master Reel'}
                  </p>
                  <h2 className="mt-1 font-display font-bold text-lg sm:text-3xl leading-tight">
                    {currentFilm.title}
                  </h2>
                  <p className="mt-1 text-xs sm:text-sm text-white/75 max-w-2xl line-clamp-2 sm:line-clamp-none">
                    {currentFilm.directionNotes}
                  </p>
                </div>
                <div className="text-xs font-mono text-white/60 tabular-nums whitespace-nowrap">
                  {currentFilm.duration || '01:30'} · {isMuted ? 'MUTED' : 'AUDIO ACTIVE'}
                </div>
              </div>

              {/* Scrubber Bar */}
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={handleTogglePlay}
                  aria-label={isPlaying ? 'Pause reel' : 'Play reel'}
                  className="w-10 h-10 bg-white text-[#0B0B0B] hover:opacity-85 flex items-center justify-center transition-colors cursor-pointer shrink-0"
                >
                  {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
                </button>

                <input
                  type="range"
                  min={0}
                  max={100}
                  value={progress}
                  aria-label="Seek timeline"
                  onChange={(e) => {
                    const next = Number(e.target.value);
                    setProgress(next);
                    if (videoRef.current && videoRef.current.duration) {
                      videoRef.current.currentTime = (next / 100) * videoRef.current.duration;
                    }
                  }}
                  className="flex-1 accent-[var(--page-accent)] cursor-pointer"
                />

                <button
                  type="button"
                  onClick={handleToggleMute}
                  aria-label={isMuted ? 'Unmute audio' : 'Mute audio'}
                  className="w-10 h-10 border border-white/20 hover:border-white flex items-center justify-center cursor-pointer shrink-0"
                >
                  {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4 text-[var(--page-accent)]" />}
                </button>

                <button
                  type="button"
                  onClick={handleFullscreen}
                  aria-label="Toggle fullscreen"
                  className="w-10 h-10 border border-white/20 hover:border-white flex items-center justify-center cursor-pointer shrink-0"
                >
                  <Maximize2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Film Archive Grid */}
      <section className="max-w-[1440px] mx-auto px-5 sm:px-10 pb-20">
        <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-8">
          <h2 className="font-display font-bold text-xl">
            Selected Reels ({films.length})
          </h2>
          <button
            type="button"
            onClick={() => openInquiryDrawer('videography', currentFilm?.title)}
            className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.15em] uppercase text-[var(--page-accent)] hover:text-white transition-colors cursor-pointer"
          >
            <span>Commission a Film</span>
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {films.map((film, idx) => {
            const isActive = currentFilm?.id === film.id;
            const isHovered = hoveredId === film.id;
            const isPortrait = film.aspect === 'portrait';
            return (
              <article
                key={film.id}
                onMouseEnter={() => setHoveredId(film.id)}
                onMouseLeave={() => setHoveredId(null)}
                className={`border transition-colors flex flex-col ${
                  isActive ? 'border-[var(--page-accent)] bg-[#141416]' : 'border-white/15 bg-[#101012]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => handleSelectFilm(film)}
                  className="relative aspect-[16/10] overflow-hidden bg-[#141414] text-left cursor-pointer group"
                >
                  {!film.imageUrl && film.videoUrl ? (
                    <video
                      src={`${film.videoUrl}#t=0.3`}
                      muted
                      playsInline
                      preload="metadata"
                      className={`relative z-10 w-full h-full object-cover transition-transform duration-700 ${
                        isHovered ? 'scale-105' : 'scale-100'
                      }`}
                    />
                  ) : (
                    <>
                      {isPortrait && (
                        <img
                          src={film.imageUrl}
                          alt=""
                          aria-hidden="true"
                          referrerPolicy="no-referrer"
                          loading="lazy"
                          decoding="async"
                          className="absolute inset-0 w-full h-full object-cover opacity-25 blur-xl scale-110 pointer-events-none"
                        />
                      )}
                      <EditorialImage
                        src={film.imageUrl}
                        alt={film.title}
                        priority={false}
                        className={`relative z-10 w-full h-full transition-transform duration-700 ${
                          isPortrait ? 'object-contain' : 'object-cover'
                        } ${isHovered ? 'scale-105' : 'scale-100'}`}
                      />
                    </>
                  )}
                  <div className="absolute inset-0 z-10 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                  <span className="absolute bottom-3 left-4 z-20 text-xs font-mono tracking-wider text-white/80 tabular-nums">
                    {film.duration || '01:30'}
                  </span>
                  <span className="absolute bottom-3 right-4 z-20 w-9 h-9 bg-white/90 text-[#0B0B0B] group-hover:opacity-90 flex items-center justify-center transition-colors">
                    <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                  </span>
                </button>

                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="text-xs text-white/55 flex items-center gap-2">
                      <span>{film.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{film.isConcept ? 'Concept Study' : 'Studio Reel'}</span>
                    </div>
                    <h3 className="mt-2 font-display font-bold text-lg">{film.title}</h3>
                    <p className="mt-2 text-xs text-white/70 leading-relaxed">
                      {film.description}
                    </p>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
};
