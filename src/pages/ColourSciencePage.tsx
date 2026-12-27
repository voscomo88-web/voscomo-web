import React from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, SlidersHorizontal } from 'lucide-react';
import { useVoscomoRouter } from '../context/RouterContext';
import { BeforeAfterSlider } from '../components/interactions/BeforeAfterSlider';
import { DynamicReveal } from '../components/interactions/DynamicReveal';

const PIPELINE_STAGES = [
  {
    index: '01',
    title: 'Neutral Log Normalize',
    detail:
      'Every camera profile begins from an unclipped, honest baseline preserving full shadow density and highlight roll-off.',
  },
  {
    index: '02',
    title: 'Contrast & Sculpted Light',
    detail:
      'Restrained filmic curves shape atmosphere and spatial depth so architecture and portraits carry authority.',
  },
  {
    index: '03',
    title: 'Skin & Material Separation',
    detail:
      'Precision tonal keys protect natural human skin while enriching stone, wood, fabric, and practical tungsten.',
  },
  {
    index: '04',
    title: 'Cross-Device Master Match',
    detail:
      'Every master is balanced across OLED displays, reference monitors, and print proofings so mood remains unbroken.',
  },
];

const DIVISION_PALETTES = [
  {
    title: 'VOSCOMO Motion',
    route: '/motion' as const,
    note: 'Cinema ember, deep obsidian shadows, and amber highlight bloom.',
    colors: ['#0B0B0B', '#FF4D00', '#FF2E63', '#FFAA00'],
  },
  {
    title: 'VOSCOMO Still',
    route: '/still' as const,
    note: 'Glacial cyan, slate blue, and architectural neutral highlights.',
    colors: ['#0B0B0B', '#06B6D4', '#3B82F6', '#A5F3FC'],
  },
  {
    title: 'VOSCOMO Design',
    route: '/design' as const,
    note: 'Electric indigo, spectral magenta, and crisp sky accents.',
    colors: ['#0B0B0B', '#6366F1', '#D946EF', '#38BDF8'],
  },
];

export const ColourSciencePage: React.FC = () => {
  const { navigate, navigateToWork, openInquiryDrawer } = useVoscomoRouter();

  return (
    <div className="bg-transparent text-white min-h-screen">
      {/* Header Band — Prism Violet & Rose Theme */}
      <section className="max-w-[1440px] mx-auto px-5 sm:px-10 pt-10 pb-12 sm:pt-14 sm:pb-16 border-b border-white/12">
        <button
          type="button"
          onClick={() => navigate('/')}
          className="inline-flex items-center gap-2 text-[11px] tracking-[0.18em] uppercase text-white/60 hover:text-[var(--page-accent)] transition-colors cursor-pointer mb-8"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Home</span>
        </button>

        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <div className="max-w-3xl">
            <p className="voscomo-hero-reveal inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.24em] uppercase text-[var(--page-accent)]">
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>VOSCOMO Colour Science</span>
            </p>
            <h1 className="voscomo-hero-reveal-delay-1 voscomo-headline mt-3.5 font-display font-extrabold text-[clamp(1.9rem,3.8vw,3.1rem)] leading-[1.04] tracking-[-0.022em]">
              Dynamic Colour, Calibrated with{' '}
              <span className="voscomo-accent-gradient-text">Precision.</span>
            </h1>
            <p className="voscomo-hero-reveal-delay-2 mt-4 text-sm sm:text-lg text-white/72 max-w-2xl leading-relaxed">
              Tone is the silent emotion beneath every frame. Compare raw captures with finished
              VOSCOMO calibration below.
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigateToWork('photography')}
            className="self-start lg:self-end inline-flex items-center gap-2.5 px-5 py-3 min-h-[44px] border border-white/25 hover:border-white/60 text-[11px] font-semibold tracking-[0.16em] uppercase text-white transition-colors cursor-pointer whitespace-nowrap"
          >
            <span>Explore Graded Archive</span>
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* Interactive Grading Slider */}
      <section className="max-w-[1440px] mx-auto px-5 sm:px-10 py-14 sm:py-20">
        <DynamicReveal>
          <div className="border border-white/15 bg-[#121216]/90 p-5 sm:p-10">
            <BeforeAfterSlider
              theme="dark"
              eyebrow="Interactive Lab · Drag or Tap to Compare"
              heading="Raw Flat Capture vs. VOSCOMO Final Grade"
            />
          </div>
        </DynamicReveal>
      </section>

      {/* 4-Stage Pipeline */}
      <section className="border-t border-white/12 bg-[#111114]/85">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-10 py-16 sm:py-24">
          <DynamicReveal>
            <p className="text-[11px] font-semibold tracking-[0.24em] uppercase text-[var(--page-accent)]">
              Grading Pipeline
            </p>
            <h2 className="voscomo-headline mt-2.5 font-display font-bold text-2xl sm:text-4xl tracking-[-0.02em]">
              Four steps from raw footage to final master
            </h2>
          </DynamicReveal>

          <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {PIPELINE_STAGES.map((stage, idx) => (
              <DynamicReveal key={stage.index} delayMs={idx * 70}>
                <article className="h-full border border-white/12 bg-[#15151A]/90 p-7 flex flex-col justify-between gap-6">
                  <div>
                    <span className="font-mono text-[11px] tracking-[0.2em] text-[var(--page-accent)]">
                      {stage.index}
                    </span>
                    <h3 className="mt-5 font-display font-semibold text-lg text-white">
                      {stage.title}
                    </h3>
                    <p className="mt-3 text-sm text-white/68 leading-relaxed">{stage.detail}</p>
                  </div>
                  <div className="h-[1px] w-full bg-white/15" aria-hidden="true" />
                </article>
              </DynamicReveal>
            ))}
          </div>
        </div>
      </section>

      {/* Division Colour Swatches */}
      <section className="border-t border-white/12">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-10 py-16 sm:py-24">
          <DynamicReveal>
            <p className="text-[11px] font-semibold tracking-[0.24em] uppercase text-[var(--page-accent)]">
              Dynamic Palettes
            </p>
            <h2 className="voscomo-headline mt-2.5 font-display font-bold text-2xl sm:text-4xl tracking-[-0.02em]">
              Each discipline inhabits its own colour spectrum
            </h2>
          </DynamicReveal>

          <div className="mt-12 grid grid-cols-1 lg:grid-cols-3 gap-6">
            {DIVISION_PALETTES.map((item, idx) => (
              <DynamicReveal key={item.route} delayMs={idx * 80}>
                <button
                  type="button"
                  onClick={() => navigate(item.route)}
                  className="voscomo-dynamic-card w-full h-full text-left border border-white/14 bg-[#141418]/90 p-6 sm:p-7 flex flex-col justify-between gap-7 cursor-pointer"
                >
                  <div>
                    <div className="grid grid-cols-4 h-12 w-full overflow-hidden border border-white/15">
                      {item.colors.map((hex) => (
                        <div key={hex} style={{ backgroundColor: hex }} />
                      ))}
                    </div>
                    <h3 className="mt-6 font-display font-semibold text-xl text-white">
                      {item.title}
                    </h3>
                    <p className="mt-2.5 text-sm text-white/68 leading-relaxed">{item.note}</p>
                  </div>
                  <span className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.16em] uppercase text-[var(--page-accent)]">
                    <span>Open Showcase</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </button>
              </DynamicReveal>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="border-t border-white/12 bg-[#111114]/90">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-10 py-16 flex flex-col md:flex-row md:items-center justify-between gap-8">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.24em] uppercase text-[var(--page-accent)]">
              Post-Production &amp; Grading
            </p>
            <h2 className="mt-2.5 font-display font-bold text-2xl sm:text-3xl tracking-tight">
              Need cohesive cinema colour grading or campaign retouching?
            </h2>
          </div>
          <button
            type="button"
            onClick={() => openInquiryDrawer('videography', 'Colour Grading & Post-Production')}
            className="voscomo-btn-primary self-start md:self-center inline-flex items-center gap-2.5 px-7 py-3.5 min-h-[46px] text-[11px] font-semibold tracking-[0.18em] uppercase cursor-pointer whitespace-nowrap"
          >
            <span>Commission a Grade</span>
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </div>
      </section>
    </div>
  );
};
