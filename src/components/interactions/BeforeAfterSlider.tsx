import React, { useCallback, useRef, useState } from 'react';
import { MoveHorizontal } from 'lucide-react';
import { VOSCOMO_ASSETS } from '../../lib/media';

export interface GradeComparisonPreset {
  id: string;
  label: string;
  subtitle: string;
  imageUrl: string;
  beforeLabel: string;
  afterLabel: string;
  beforeFilter: string;
  afterFilter: string;
}

export const GRADE_PRESETS: GradeComparisonPreset[] = [
  {
    id: 'golden-terrace',
    label: 'Golden Terrace',
    subtitle: 'Editorial warmth, lifted shadows & filmic contrast calibration.',
    imageUrl: VOSCOMO_ASSETS.stillGallery.terraceGoldenHour,
    beforeLabel: 'Raw Flat Log',
    afterLabel: 'VOSCOMO Grade',
    beforeFilter: 'saturate(0.32) contrast(0.76) brightness(1.04) sepia(0.06)',
    afterFilter: 'saturate(1.18) contrast(1.14) brightness(0.98)',
  },
  {
    id: 'alpine-editorial',
    label: 'Alpine Editorial',
    subtitle: 'Controlled highlights, deep shadow density & crisp neutral tone.',
    imageUrl: VOSCOMO_ASSETS.stillGallery.alpineGfxGrade,
    beforeLabel: 'Raw Capture',
    afterLabel: 'VOSCOMO Grade',
    beforeFilter: 'saturate(0.28) contrast(0.72) brightness(1.06)',
    afterFilter: 'saturate(1.16) contrast(1.18) brightness(0.96)',
  },
  {
    id: 'slate-chiaroscuro',
    label: 'Chiaroscuro Portrait',
    subtitle: 'Skin-tone balance, sculptural key shaping & rich obsidian blacks.',
    imageUrl: VOSCOMO_ASSETS.stillGallery.slateChiaroscuroGrade,
    beforeLabel: 'Unedited RAW',
    afterLabel: 'VOSCOMO Grade',
    beforeFilter: 'saturate(0.35) contrast(0.78) brightness(1.05)',
    afterFilter: 'saturate(1.12) contrast(1.22) brightness(0.94)',
  },
];

interface BeforeAfterSliderProps {
  presets?: GradeComparisonPreset[];
  theme?: 'dark' | 'light';
  heading?: string;
  eyebrow?: string;
}

export const BeforeAfterSlider: React.FC<BeforeAfterSliderProps> = ({
  presets = GRADE_PRESETS,
  theme = 'dark',
  heading = 'Color Grading & Retouching Proof',
  eyebrow = 'Interactive Comparison · Before & After',
}) => {
  const [activePresetIdx, setActivePresetIdx] = useState(0);
  const [splitPct, setSplitPct] = useState(52);
  const [isDragging, setIsDragging] = useState(false);
  const trackRef = useRef<HTMLDivElement | null>(null);

  const preset = presets[activePresetIdx] ?? presets[0];

  const updateFromClientX = useCallback((clientX: number) => {
    const node = trackRef.current;
    if (!node) return;
    const rect = node.getBoundingClientRect();
    if (rect.width <= 0) return;
    const rawPct = ((clientX - rect.left) / rect.width) * 100;
    const clamped = Math.max(4, Math.min(96, rawPct));
    setSplitPct(Math.round(clamped * 10) / 10);
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    updateFromClientX(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    updateFromClientX(e.clientX);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    setIsDragging(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setSplitPct((p) => Math.max(4, p - 4));
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      setSplitPct((p) => Math.min(96, p + 4));
    } else if (e.key === 'Home') {
      e.preventDefault();
      setSplitPct(4);
    } else if (e.key === 'End') {
      e.preventDefault();
      setSplitPct(96);
    }
  };

  const isDark = theme === 'dark';

  return (
    <div
      className={isDark ? 'text-white' : 'text-[#0B0B0B]'}
      data-testid="before-after-section"
    >
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
        <div>
          <p className="text-xs tracking-[0.22em] uppercase text-[var(--page-accent)]">{eyebrow}</p>
          <h2 className="voscomo-headline mt-2.5 font-display font-bold text-2xl sm:text-4xl tracking-tight">
            {heading}
          </h2>
          <p
            className={`mt-2.5 text-sm sm:text-base max-w-xl leading-relaxed ${
              isDark ? 'text-white/70' : 'text-[#0B0B0B]/70'
            }`}
          >
            {preset.subtitle} Drag the handle across the frame to compare the flat camera capture
            with the final VOSCOMO grade.
          </p>
        </div>

        {/* Preset Selector Tabs */}
        <div
          className="flex flex-wrap gap-2"
          role="tablist"
          aria-label="Color grading comparison presets"
        >
          {presets.map((item, idx) => {
            const active = idx === activePresetIdx;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setActivePresetIdx(idx);
                  setSplitPct(52);
                }}
                className={`px-3.5 py-2 min-h-[40px] text-xs font-medium tracking-[0.1em] uppercase border transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? isDark
                      ? 'bg-white border-white text-[#0B0B0B] font-semibold'
                      : 'bg-[#0B0B0B] border-[#0B0B0B] text-white font-semibold'
                    : isDark
                      ? 'border-white/20 text-white/75 hover:border-white/50 hover:text-white'
                      : 'border-black/20 text-[#0B0B0B]/75 hover:border-[#0B0B0B] hover:text-[#0B0B0B]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Draggable Comparison Frame */}
      <div
        ref={trackRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        role="slider"
        tabIndex={0}
        aria-label={`Before and after color grading slider for ${preset.label}`}
        aria-valuemin={4}
        aria-valuemax={96}
        aria-valuenow={Math.round(splitPct)}
        onKeyDown={handleKeyDown}
        data-testid="before-after-slider"
        data-split={Math.round(splitPct)}
        className={`relative w-full aspect-[16/10] sm:aspect-[16/9] max-h-[600px] overflow-hidden select-none touch-none bg-[#0B0B0B] cursor-ew-resize border ${
          isDark ? 'border-white/15' : 'border-black/15'
        }`}
      >
        {/* Base Layer: Graded ("After") */}
        <img
          src={preset.imageUrl}
          alt={`${preset.label} — final VOSCOMO color-graded image`}
          loading="lazy"
          decoding="async"
          draggable={false}
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover pointer-events-none"
          style={{ filter: preset.afterFilter }}
        />

        {/* Clipped Overlay Layer: Raw ("Before") */}
        <div
          className="absolute inset-0 pointer-events-none overflow-hidden"
          style={{ clipPath: `inset(0 ${100 - splitPct}% 0 0)` }}
        >
          <img
            src={preset.imageUrl}
            alt={`${preset.label} — unedited flat camera capture`}
            loading="lazy"
            decoding="async"
            draggable={false}
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover pointer-events-none"
            style={{ filter: preset.beforeFilter }}
          />
        </div>

        {/* Contrast Corner Scrims for Labels */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-black/70 to-transparent pointer-events-none"
        />

        {/* Before / After Labels */}
        <div className="absolute top-3.5 left-3.5 sm:top-5 sm:left-5 pointer-events-none">
          <span className="text-[11px] font-mono uppercase tracking-[0.16em] text-white/90">
            {preset.beforeLabel}
          </span>
        </div>
        <div className="absolute top-3.5 right-3.5 sm:top-5 sm:right-5 pointer-events-none">
          <span className="text-[11px] font-mono uppercase tracking-[0.16em] text-[var(--page-accent)]">
            {preset.afterLabel}
          </span>
        </div>

        {/* Divider Line & Draggable Handle */}
        <div
          aria-hidden="true"
          className="absolute inset-y-0 w-[2px] bg-white pointer-events-none"
          style={{ left: `${splitPct}%`, transform: 'translateX(-50%)' }}
        >
          <div
            className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-11 h-11 rounded-full border-2 border-white flex items-center justify-center transition-transform duration-150 ${
              isDragging ? 'bg-white text-[#0B0B0B] scale-110' : 'bg-[#0B0B0B]/90 text-white'
            }`}
          >
            <MoveHorizontal className="w-4 h-4" />
          </div>
        </div>

        {/* Subtle Bottom Readout */}
        <div className="absolute bottom-3.5 left-3.5 right-3.5 sm:bottom-5 sm:left-5 sm:right-5 flex items-center justify-between text-[11px] font-mono text-white/90 pointer-events-none">
          <span className="bg-black/75 px-2.5 py-1">Drag or use arrow keys</span>
          <span className="bg-black/75 px-2.5 py-1 tabular-nums">{Math.round(splitPct)}%</span>
        </div>
      </div>
    </div>
  );
};
