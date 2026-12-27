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
      'Every camera profile begins from a balanced, unclipped baseline preserving full shadow detail and highlight roll-off before creative decisions begin.',
    swatch: '#00D4FF',
  },
  {
    index: '02',
    title: 'Contrast & Sculpted Light',
    detail:
      'Filmic S-curves shape depth and obsidian density so architecture, portraits, and commercial products hold sculptural presence on any screen.',
    swatch: '#7B2FFF',
  },
  {
    index: '03',
    title: 'Skin & Material Separation',
    detail:
      'Selective hue and luminance keys keep human skin tones natural while enriching bronze, stone, twilight blue, and signature burnt-orange accents.',
    swatch: '#FF2E7E',
  },
  {
    index: '04',
    title: 'Cross-Device Print & Cinema Match',
    detail:
      'Final deliverables are calibrated for OLED phones, broadcast displays, and editorial web presentation so the colour mood never drifts.',
    swatch: '#FFB800',
  },
];

const DIVISION_PALETTES = [
  {
    title: 'Motion · Cinema Flame',
    route: '/motion' as const,
    note: 'Rich obsidian shadows, warm tungsten practicals, controlled highlight glow.',
    colors: ['#0B0B0B', '#FF4D00', '#E6004C', '#FF8C00'],
  },
  {
    title: 'Still · Silver Cyan',
    route: '/still' as const,
    note: 'Clean architectural neutrals, glacial twilight blues, restrained gold highlights.',
    colors: ['#101418', '#00D4FF', '#00C896', '#FFB800'],
  },
  {
    title: 'Design · Ultraviolet Pulse',
    route: '/design' as const,
    note: 'High-contrast ink planes, electric violet energy, crisp typographic hierarchy.',
    colors: ['#0B0B0B', '#2E6EFF', '#7B2FFF', '#FF2E7E'],
  },
];

export const ColourSciencePage: React.FC = () => {
  const { navigate, navigateToWork, openInquiryDrawer } = useVoscomoRouter();

  return (
    <div className="relative z-10 bg-transparent text-white min-h-screen">
      {/* Header Band */}
      <section className="max-w-[1440px] mx-auto px-5 sm:px-10 pt-10 pb-12 sm:pt-14 sm:pb-16 border-b border-white/10">
        <button
          type="button"
          onClick={() => navigate('/')}
          className="inline-flex items-center gap-2 text-xs tracking-[0.16em] uppercase text-white/65 hover:text-[var(--page-accent)] transition-colors cursor-pointer mb-6"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Home</span>
        </button>

        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <div className="max-w-4xl">
            <p className="voscomo-hero-reveal inline-flex items-center gap-2 text-xs font-medium tracking-[0.22em] uppercase voscomo-accent-text">
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>VOSCOMO Colour Science</span>
            </p>
            <h1 className="voscomo-hero-reveal-delay-1 voscomo-headline mt-3 font-display font-extrabold text-[clamp(1.75rem,3.4vw,2.75rem)] leading-[1.08] tracking-[-0.022em]">
              Deliberate Colour. Calibrated Across Every Frame.
            </h1>
            <p className="voscomo-hero-reveal-delay-2 mt-4 text-sm sm:text-base text-[#EAEAEA]/78 max-w-2xl leading-relaxed">
              Colour is not an afterthought filter—it is the emotional architecture of a film,
              photograph, or campaign. Drag the interactive slider below to compare raw ungraded
              captures with finished VOSCOMO colour calibration.
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigateToWork('photography')}
            className="self-start lg:self-end inline-flex items-center gap-2.5 px-5 py-3 min-h-[44px] border border-white/25 hover:border-[var(--page-accent)] hover:text-[var(--page-accent)] text-xs font-semibold tracking-[0.14em] uppercase transition-colors cursor-pointer whitespace-nowrap"
          >
            <span>Explore Graded Archive</span>
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </div>

        {/* Live Chromatic Spectrum Strip */}
        <div
          aria-hidden="true"
          className="mt-10 h-1.5 w-full voscomo-spectrum-bar rounded-full opacity-90"
        />
      </section>

      {/* Interactive Grading Slider */}
      <section className="max-w-[1440px] mx-auto px-5 sm:px-10 py-14 sm:py-20">
        <DynamicReveal>
          <div className="border border-white/15 bg-[#0B0B0B]/80 backdrop-blur-sm p-5 sm:p-10">
            <BeforeAfterSlider
              theme="dark"
              eyebrow="Interactive Lab · Drag or Tap to Compare"
              heading="Raw Flat Capture vs. VOSCOMO Final Grade"
            />
          </div>
        </DynamicReveal>
      </section>

      {/* 4-Stage Pipeline */}
      <section className="border-t border-white/10 bg-[#0B0B0B]/55">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-10 py-16 sm:py-20">
          <DynamicReveal>
            <p className="text-xs tracking-[0.22em] uppercase voscomo-accent-text">
              Grading Pipeline
            </p>
            <h2 className="voscomo-headline mt-2 font-display font-bold text-2xl sm:text-4xl tracking-tight">
              Four Steps From Log Footage to Final Master
            </h2>
          </DynamicReveal>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {PIPELINE_STAGES.map((stage, idx) => (
              <DynamicReveal key={stage.index} delayMs={idx * 70}>
                <article className="voscomo-dynamic-card h-full border border-white/15 bg-[#121216]/90 p-6 flex flex-col justify-between gap-6">
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs tracking-[0.18em] text-white/55">
                        {stage.index}
                      </span>
                      <span
                        className="w-6 h-1.5"
                        style={{ backgroundColor: stage.swatch }}
                        aria-hidden="true"
                      />
                    </div>
                    <h3 className="mt-5 font-display font-bold text-lg text-white">
                      {stage.title}
                    </h3>
                    <p className="mt-2.5 text-sm text-[#EAEAEA]/72 leading-relaxed">
                      {stage.detail}
                    </p>
                  </div>
                  <div
                    className="h-[2px] w-full opacity-70"
                    style={{
                      background: `linear-gradient(90deg, ${stage.swatch}, transparent)`,
                    }}
                  />
                </article>
              </DynamicReveal>
            ))}
          </div>
        </div>
      </section>

      {/* Division Colour Signatures */}
      <section className="border-t border-white/10">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-10 py-16 sm:py-20">
          <DynamicReveal>
            <p className="text-xs tracking-[0.22em] uppercase voscomo-accent-text">
              Living Palettes
            </p>
            <h2 className="voscomo-headline mt-2 font-display font-bold text-2xl sm:text-4xl tracking-tight">
              Each Division Carries Its Own Colour Atmosphere
            </h2>
          </DynamicReveal>

          <div className="mt-10 grid grid-cols-1 lg:grid-cols-3 gap-6">
            {DIVISION_PALETTES.map((item, idx) => (
              <DynamicReveal key={item.route} delayMs={idx * 80}>
                <button
                  type="button"
                  onClick={() => navigate(item.route)}
                  className="voscomo-dynamic-card w-full h-full text-left border border-white/15 bg-[#111116]/90 p-6 flex flex-col justify-between gap-6 cursor-pointer group"
                >
                  <div>
                    <div className="grid grid-cols-4 h-12 w-full overflow-hidden border border-white/10">
                      {item.colors.map((hex) => (
                        <div key={hex} style={{ backgroundColor: hex }} />
                      ))}
                    </div>
                    <h3 className="mt-5 font-display font-bold text-xl text-white group-hover:text-[var(--page-accent)] transition-colors">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm text-[#EAEAEA]/70 leading-relaxed">{item.note}</p>
                  </div>
                  <span className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.14em] uppercase voscomo-accent-text">
                    <span>Enter Division Page</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                  </span>
                </button>
              </DynamicReveal>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="border-t border-white/10 bg-[#0B0B0B]/70">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-10 py-14 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <p className="text-xs tracking-[0.22em] uppercase voscomo-accent-text">
              Post-Production &amp; Grading
            </p>
            <h2 className="mt-2 font-display font-bold text-2xl sm:text-3xl tracking-tight">
              Need cohesive cinema colour grading or campaign retouching?
            </h2>
          </div>
          <button
            type="button"
            onClick={() => openInquiryDrawer('videography', 'Colour Grading & Post-Production')}
            className="self-start md:self-center inline-flex items-center gap-2.5 px-7 py-3.5 min-h-[46px] text-white text-xs font-semibold tracking-[0.16em] uppercase transition-transform hover:-translate-y-0.5 cursor-pointer whitespace-nowrap"
            style={{ background: 'var(--page-gradient)' }}
          >
            <span>Commission a Grade</span>
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </div>
      </section>
    </div>
  );
};
