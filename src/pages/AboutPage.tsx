import React from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { useVoscomoRouter } from '../context/RouterContext';
import { VOSCOMO_ASSETS } from '../lib/media';
import { EditorialImage } from '../components/interactions/InteractivePrimitives';
import { DynamicReveal } from '../components/interactions/DynamicReveal';
import { StudioWorkflowStrip } from '../components/trust/StudioWorkflowAndFaq';

const STUDIO_DIVISIONS = [
  {
    index: '01',
    title: 'VOSCOMO Motion',
    route: '/motion' as const,
    desc: 'Commercial cinema, architectural films, brand reels, and DaVinci Resolve finishing.',
  },
  {
    index: '02',
    title: 'VOSCOMO Still',
    route: '/still' as const,
    desc: 'Editorial portraiture, property photography, hospitality estates, and quiet light studies.',
  },
  {
    index: '03',
    title: 'VOSCOMO Design',
    route: '/design' as const,
    desc: 'Brand identities, campaign key visuals, posters, and avant-garde digital experiences.',
  },
  {
    index: '04',
    title: 'Creative Direction',
    route: '/creative-direction' as const,
    desc: 'Concept architecture, visual worlds, moodboards, and cohesive production leadership.',
  },
];

export const AboutPage: React.FC = () => {
  const { navigate, navigateToWork, openInquiryDrawer } = useVoscomoRouter();

  return (
    <div className="bg-transparent text-white min-h-screen">
      {/* Studio Overview Header — Emerald & Warm Gold Theme */}
      <section className="max-w-[1440px] mx-auto px-5 sm:px-10 pt-10 pb-16 sm:pt-14 sm:pb-24 border-b border-white/12">
        <button
          type="button"
          onClick={() => navigate('/')}
          className="inline-flex items-center gap-2 text-[11px] tracking-[0.18em] uppercase text-white/60 hover:text-[var(--page-accent)] transition-colors cursor-pointer mb-8"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Home</span>
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7">
            <p className="voscomo-hero-reveal text-[11px] font-semibold tracking-[0.26em] uppercase text-[var(--page-accent)]">
              About VOSCOMO · Studio Philosophy
            </p>
            <h1 className="voscomo-hero-reveal-delay-1 voscomo-headline mt-4 font-display font-extrabold text-[clamp(1.85rem,3.5vw,3rem)] leading-[1.06] tracking-[-0.022em]">
              An independent creative house shaping cinema, photography, and digital design with{' '}
              <span className="voscomo-accent-gradient-text">lasting clarity.</span>
            </h1>
            <p className="voscomo-hero-reveal-delay-2 mt-5 text-sm sm:text-base text-white/72 max-w-2xl leading-relaxed">
              From commercial motion pieces and architectural stills to brand visuals and digital
              flagships, VOSCOMO pairs disciplined composition with bold tone and confident
              presentation.
            </p>

            <div className="mt-9 pt-7 border-t border-white/14 flex flex-col sm:flex-row sm:items-baseline gap-1.5 sm:gap-4">
              <span className="font-display font-bold text-xl sm:text-2xl text-white">
                Ian Munene
              </span>
              <span aria-hidden="true" className="hidden sm:inline text-white/30">
                —
              </span>
              <span className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[var(--page-accent)]">
                Founder &amp; Creative Director
              </span>
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => navigateToWork('all')}
                className="voscomo-btn-primary inline-flex items-center gap-2.5 px-7 py-3.5 min-h-[46px] text-[11px] font-semibold tracking-[0.18em] uppercase cursor-pointer whitespace-nowrap"
              >
                <span>Explore Portfolio</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => openInquiryDrawer('creative-direction', 'Studio Introduction')}
                className="inline-flex items-center gap-2.5 px-6 py-3.5 min-h-[46px] border border-white/25 hover:border-white/60 text-[11px] font-semibold tracking-[0.16em] uppercase text-white transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>Work With Us</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 grid grid-cols-2 gap-4">
            <DynamicReveal
              variant="curtain"
              className="aspect-[3/4] overflow-hidden bg-[#141414] border border-white/14"
            >
              <EditorialImage
                src={VOSCOMO_ASSETS.statueReference}
                alt="Classical marble study illuminating sculptural proportion"
                priority
                className="w-full h-full object-cover"
              />
            </DynamicReveal>
            <DynamicReveal
              variant="curtain"
              delayMs={120}
              className="aspect-[3/4] overflow-hidden bg-[#141414] border border-white/14 mt-7"
            >
              <EditorialImage
                src={VOSCOMO_ASSETS.stillArchitecture}
                alt="Architectural light geometry"
                priority
                className="w-full h-full object-cover"
              />
            </DynamicReveal>
          </div>
        </div>
      </section>

      {/* Creative Philosophy + Workflow */}
      <section className="bg-[#111114]/85 border-b border-white/12 py-16 sm:py-24">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-10 space-y-14">
          <DynamicReveal className="max-w-4xl">
            <p className="text-[11px] font-semibold tracking-[0.24em] uppercase text-[var(--page-accent)]">
              Creative Philosophy
            </p>
            <h2 className="voscomo-headline mt-3 font-display font-bold text-2xl sm:text-4xl leading-[1.15] text-white">
              “Beyond capturing a frame—restraint, intention, and craft that holds its impact over
              time.”
            </h2>
            <p className="mt-6 text-sm sm:text-base text-white/70 max-w-2xl leading-relaxed">
              Every project moves through clear direction, disciplined production, and meticulous
              finishing—stripping away visual noise so the story, subject, and brand remain vivid
              long after the screen dims.
            </p>
          </DynamicReveal>

          <DynamicReveal delayMs={80}>
            <StudioWorkflowStrip theme="dark" />
          </DynamicReveal>
        </div>
      </section>

      {/* Division Directory */}
      <section className="max-w-[1440px] mx-auto px-5 sm:px-10 py-16 sm:py-24">
        <DynamicReveal>
          <p className="text-[11px] font-semibold tracking-[0.24em] uppercase text-[var(--page-accent)]">
            Four Practices
          </p>
          <h2 className="voscomo-headline mt-2.5 font-display font-bold text-2xl sm:text-4xl tracking-[-0.02em]">
            Explore Each Practice on Its Own Page
          </h2>
        </DynamicReveal>

        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {STUDIO_DIVISIONS.map((div, idx) => (
            <DynamicReveal key={div.route} delayMs={idx * 70}>
              <button
                type="button"
                onClick={() => navigate(div.route)}
                className="voscomo-dynamic-card w-full h-full text-left border border-white/14 bg-[#141418]/90 hover:bg-[#1A1A20] p-7 flex flex-col justify-between gap-7 cursor-pointer transition-colors"
              >
                <div>
                  <span className="font-mono text-[11px] tracking-[0.2em] text-[var(--page-accent)]">
                    {div.index}
                  </span>
                  <h3 className="mt-5 font-display font-semibold text-xl text-white">
                    {div.title}
                  </h3>
                  <p className="mt-2.5 text-sm text-white/68 leading-relaxed">{div.desc}</p>
                </div>
                <span className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.16em] uppercase text-[var(--page-accent)]">
                  <span>Open Page</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </button>
            </DynamicReveal>
          ))}
        </div>
      </section>
    </div>
  );
};
