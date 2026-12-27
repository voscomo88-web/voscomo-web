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
    accent: '#FF4D00',
    desc: 'Commercial cinema, architectural films, brand reels, and DaVinci Resolve finishing.',
  },
  {
    index: '02',
    title: 'VOSCOMO Still',
    route: '/still' as const,
    accent: '#00D4FF',
    desc: 'Editorial portraiture, property photography, hospitality estates, and colour studies.',
  },
  {
    index: '03',
    title: 'VOSCOMO Design',
    route: '/design' as const,
    accent: '#7B2FFF',
    desc: 'Brand identities, campaign key visuals, posters, and modern digital experiences.',
  },
  {
    index: '04',
    title: 'Creative Direction',
    route: '/creative-direction' as const,
    accent: '#F5A623',
    desc: 'Concept architecture, visual worlds, moodboards, and cohesive production leadership.',
  },
];

export const AboutPage: React.FC = () => {
  const { navigate, navigateToWork, openInquiryDrawer } = useVoscomoRouter();

  return (
    <div className="relative z-10 bg-transparent text-[#0B0B0B] min-h-screen">
      {/* Studio Overview Header */}
      <section className="max-w-[1440px] mx-auto px-5 sm:px-10 pt-10 pb-16 sm:pt-14 sm:pb-20 border-b border-black/10">
        <button
          type="button"
          onClick={() => navigate('/')}
          className="inline-flex items-center gap-2 text-xs tracking-[0.16em] uppercase text-[#0B0B0B]/65 hover:text-[var(--page-accent)] transition-colors cursor-pointer mb-6"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Home</span>
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-7">
            <p className="voscomo-hero-reveal text-xs font-medium tracking-[0.22em] uppercase voscomo-accent-text">
              About VOSCOMO
            </p>
            <h1 className="voscomo-hero-reveal-delay-1 voscomo-headline mt-3 font-display font-extrabold text-[clamp(1.65rem,3vw,2.65rem)] leading-[1.1] tracking-[-0.02em]">
              An independent visual studio shaping cinema, photography, and digital design with
              clarity.
            </h1>
            <p className="voscomo-hero-reveal-delay-2 mt-5 text-sm sm:text-base text-[#0B0B0B]/78 max-w-2xl leading-relaxed">
              From commercial motion pieces and architectural stills to brand visuals and digital
              flagships, VOSCOMO pairs disciplined composition with deliberate colour and calm,
              modern presentation.
            </p>

            <div className="mt-8 pt-6 border-t border-black/15 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
              <span className="font-display font-bold text-lg text-[#0B0B0B]">Ian Munene</span>
              <span aria-hidden="true" className="hidden sm:inline text-black/25">
                —
              </span>
              <span className="text-xs font-medium tracking-[0.16em] uppercase text-[#0B0B0B]/65">
                Founder &amp; Creative Director
              </span>
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => navigateToWork('all')}
                className="inline-flex items-center gap-2.5 px-6 py-3.5 min-h-[46px] bg-[#0B0B0B] text-white hover:bg-[var(--page-accent)] text-xs font-semibold tracking-[0.15em] uppercase transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>Explore Portfolio</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => openInquiryDrawer('creative-direction', 'Studio Introduction')}
                className="inline-flex items-center gap-2.5 px-6 py-3.5 min-h-[46px] border border-black/25 hover:border-[var(--page-accent)] hover:text-[var(--page-accent)] text-xs font-semibold tracking-[0.15em] uppercase transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>Work With Us</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 grid grid-cols-2 gap-4">
            <DynamicReveal variant="curtain" className="aspect-[3/4] overflow-hidden bg-[#141414] border border-black/10">
              <EditorialImage
                src={VOSCOMO_ASSETS.statueReference}
                alt="Classical marble study illuminating sculptural proportion"
                priority
                className="w-full h-full object-cover transition-transform duration-700 hover:scale-[1.04]"
              />
            </DynamicReveal>
            <DynamicReveal
              variant="curtain"
              delayMs={120}
              className="aspect-[3/4] overflow-hidden bg-[#141414] border border-black/10 mt-6"
            >
              <EditorialImage
                src={VOSCOMO_ASSETS.stillArchitecture}
                alt="Travertine architectural light geometry"
                priority
                className="w-full h-full object-cover transition-transform duration-700 hover:scale-[1.04]"
              />
            </DynamicReveal>
          </div>
        </div>
      </section>

      {/* Creative Philosophy + Workflow */}
      <section className="bg-white/75 backdrop-blur-sm border-b border-black/10 py-16 sm:py-20">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-10 space-y-12">
          <DynamicReveal className="max-w-4xl">
            <p className="text-xs tracking-[0.22em] uppercase voscomo-accent-text">
              Creative Philosophy
            </p>
            <h2 className="voscomo-headline mt-3 font-display font-bold text-3xl sm:text-5xl leading-[1.08] tracking-tight">
              Beyond capturing a frame. Restraint, intention, and craft that holds up over time.
            </h2>
            <p className="mt-5 text-sm sm:text-base text-[#0B0B0B]/75 max-w-2xl leading-relaxed">
              Every project moves through clear direction, disciplined production, and careful
              finishing—stripping away visual noise so the story, subject, and brand stand out with
              authority.
            </p>
          </DynamicReveal>

          <DynamicReveal delayMs={80}>
            <StudioWorkflowStrip theme="light" />
          </DynamicReveal>
        </div>
      </section>

      {/* Dedicated Division Directory */}
      <section className="max-w-[1440px] mx-auto px-5 sm:px-10 py-16 sm:py-20">
        <DynamicReveal>
          <p className="text-xs tracking-[0.22em] uppercase voscomo-accent-text">
            Four Dedicated Divisions
          </p>
          <h2 className="voscomo-headline mt-2 font-display font-bold text-2xl sm:text-4xl tracking-tight">
            Explore Each Practice on Its Own Page
          </h2>
        </DynamicReveal>

        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {STUDIO_DIVISIONS.map((div, idx) => (
            <DynamicReveal key={div.route} delayMs={idx * 70}>
              <button
                type="button"
                onClick={() => navigate(div.route)}
                className="voscomo-dynamic-card w-full h-full text-left border border-black/15 bg-white/85 p-6 flex flex-col justify-between gap-6 cursor-pointer group"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs text-[#0B0B0B]/55">{div.index}</span>
                    <span
                      className="w-7 h-1.5"
                      style={{ backgroundColor: div.accent }}
                      aria-hidden="true"
                    />
                  </div>
                  <h3 className="mt-5 font-display font-bold text-xl text-[#0B0B0B] group-hover:text-[var(--page-accent)] transition-colors">
                    {div.title}
                  </h3>
                  <p className="mt-2 text-sm text-[#0B0B0B]/70 leading-relaxed">{div.desc}</p>
                </div>
                <span className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.14em] uppercase text-[#0B0B0B] group-hover:text-[var(--page-accent)] transition-colors">
                  <span>Open Page</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                </span>
              </button>
            </DynamicReveal>
          ))}
        </div>
      </section>
    </div>
  );
};
