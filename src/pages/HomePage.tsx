import React, { useState } from 'react';
import { ArrowRight, ArrowUpRight, Play } from 'lucide-react';
import { useVoscomoRouter } from '../context/RouterContext';
import { VOSCOMO_ASSETS } from '../lib/media';
import { EditorialImage } from '../components/interactions/InteractivePrimitives';
import { DynamicReveal } from '../components/interactions/DynamicReveal';
import { ShowreelModal } from '../components/modals/ShowreelModal';
import type { VoscomoRoute } from '../lib/navigation';

interface ServiceCategory {
  index: string;
  title: string;
  description: string;
  cta: string;
  route: VoscomoRoute;
  imageUrl: string;
  imageAlt: string;
  imageWidth: number;
  imageHeight: number;
  objectPosition: string;
}

const CORE_SERVICES: ServiceCategory[] = [
  {
    index: '01',
    title: 'Motion & Cinema',
    description:
      'Cinematic filmmaking, commercial visuals, creative video production, and refined motion storytelling.',
    cta: 'Explore Motion',
    route: '/motion',
    imageUrl: '/assets/aistudio/39dfabba34a76db6d79c2eefb55c7b23__1__35a1c9ce.jpg',
    imageAlt: 'High-energy monochrome film production crew with cinema dolly rig, steadicam, and studio lighting',
    imageWidth: 735,
    imageHeight: 599,
    objectPosition: 'object-center',
  },
  {
    index: '02',
    title: 'Photography',
    description:
      'Editorial photography, architectural imagery, business visuals, and premium still production.',
    cta: 'Explore Photography',
    route: '/still',
    imageUrl: '/assets/aistudio/e8752285d43ce02fc1704eeb7635a853_c076022f.jpg',
    imageAlt: 'Monochrome editorial photography studio featuring curved cyclorama, softbox lighting, tethered monitor, and wardrobe rack',
    imageWidth: 736,
    imageHeight: 1104,
    objectPosition: 'object-[center_56%]',
  },
  {
    index: '03',
    title: 'Digital Design',
    description:
      'Digital identities, visual communication, and sophisticated creative design.',
    cta: 'Explore Design',
    route: '/design',
    imageUrl: '/assets/aistudio/be52113ccfbc60d973bf7b842f1a375b_fa31e5b0.jpg',
    imageAlt: 'Dual-monitor digital design workstation showing Figma layouts, typography, and cobalt blue editorial poster work',
    imageWidth: 736,
    imageHeight: 1308,
    objectPosition: 'object-[center_56%]',
  },
];

export const HomePage: React.FC = () => {
  const { navigate, navigateToWork, openInquiryDrawer } = useVoscomoRouter();
  const [showreelOpen, setShowreelOpen] = useState(false);

  return (
    <div className="bg-[#0B0B0B] text-[#F4F2EF]">
      {/* SECTION B — FLAGSHIP HERO */}
      <section
        id="hero"
        aria-labelledby="hero-heading"
        className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-10 pt-5 pb-14 sm:pt-8 sm:pb-16 lg:py-16"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 sm:gap-10 lg:gap-12 xl:gap-16 items-stretch">
          {/* Focal Visual — leads on mobile so first screen captures cinema immediately */}
          <div className="lg:col-span-7 lg:order-2 flex flex-col">
            <figure className="h-full flex flex-col">
              <div className="relative w-full aspect-[16/10] lg:aspect-auto lg:h-full lg:min-h-[460px] xl:min-h-[520px] bg-[#121212] overflow-hidden border border-white/10">
                <EditorialImage
                  src="/src/assets/images/voscomo_studio_hero_v2_1798485888205.jpg"
                  alt="High-angle editorial studio production with diverse creative crew, model in red on a white cyclorama, softbox lighting, and tethered monitors"
                  title="VOSCOMO Studio Production"
                  priority
                  width={1264}
                  height={848}
                  className="w-full h-full object-cover object-center"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#0B0B0B]/45 via-transparent to-transparent pointer-events-none"
                />
              </div>
              <figcaption className="mt-2.5 flex items-center justify-between text-[11px] text-[#D9D9D9]/65 tracking-[0.04em]">
                <span>Cinema · Photography · Digital Design</span>
              </figcaption>
            </figure>
          </div>

          {/* Typographic Hierarchy & SECTION C — PRIMARY ACTIONS */}
          <div className="lg:col-span-5 lg:order-1 flex flex-col justify-center">
            <p className="text-[11px] font-medium tracking-[0.2em] uppercase text-[#D9D9D9]/75">
              VOSCOMO Creative Studio
            </p>

            <h1
              id="hero-heading"
              className="voscomo-headline mt-3.5 sm:mt-5 font-display font-bold text-[clamp(2rem,4.3vw,3.75rem)] leading-[1.03] tracking-[-0.03em] text-[#F4F2EF]"
            >
              We create what the eye remembers
              <span className="text-[#FF4D00]" aria-hidden="true">
                .
              </span>
            </h1>

            <p className="mt-4 sm:mt-5 text-[15px] sm:text-base text-[#D9D9D9]/80 leading-[1.6] max-w-[38ch] text-balance">
              High-tier cinema, elite photography, avant-garde digital design.
            </p>

            {/* Primary & Secondary Actions — clear visual hierarchy */}
            <div className="mt-7 sm:mt-9 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-5">
              <button
                type="button"
                onClick={() => navigateToWork('all')}
                className="voscomo-btn-primary inline-flex items-center justify-center gap-2.5 px-6 py-3.5 min-h-[46px] text-[11px] font-semibold tracking-[0.16em] uppercase cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>Explore Our Work</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => setShowreelOpen(true)}
                className="inline-flex items-center justify-center gap-2.5 px-5 py-3 min-h-[46px] border border-white/20 hover:border-white/55 text-[11px] font-medium tracking-[0.16em] uppercase text-[#F4F2EF]/90 hover:text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Play className="w-3 h-3 fill-current text-[#FF4D00]" />
                <span>Watch Showreel</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION D — FEATURED CINEMATIC WORK */}
      <section
        id="featured-work"
        aria-labelledby="featured-heading"
        className="bg-[#121212] border-y border-white/10 py-14 sm:py-20 lg:py-24"
      >
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-10">
          <DynamicReveal variant="fade">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-6 sm:pb-8">
              <div>
                <p className="text-[11px] font-medium tracking-[0.18em] uppercase text-[#D9D9D9]/70">
                  Featured Work <span aria-hidden="true">·</span> Showreel Preview
                </p>
                <h2
                  id="featured-heading"
                  className="voscomo-headline mt-2 font-display font-bold text-2xl sm:text-3xl lg:text-4xl tracking-[-0.025em] text-[#F4F2EF]"
                >
                  Architectural Light &amp; Motion
                </h2>
              </div>

              <button
                type="button"
                onClick={() => navigateToWork('all')}
                className="self-start sm:self-end inline-flex items-center gap-2 text-[11px] font-medium tracking-[0.16em] uppercase text-[#D9D9D9]/80 hover:text-white border-b border-white/20 hover:border-white/70 pb-1 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>View Full Archive</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </DynamicReveal>

          <DynamicReveal variant="scale" delayMs={60}>
            <button
              type="button"
              onClick={() => setShowreelOpen(true)}
              aria-label="Play VOSCOMO Showreel: Architectural Light and Motion"
              className="group relative block w-full aspect-[16/10] sm:aspect-[16/9] max-h-[620px] bg-[#0B0B0B] overflow-hidden border border-white/12 cursor-pointer text-left focus-visible:outline-2"
            >
              <EditorialImage
                src={VOSCOMO_ASSETS.stillArchitecture}
                alt="Warm travertine and walnut architectural atrium carved by diagonal daylight"
                title="Architectural Light & Motion"
                width={1200}
                height={896}
                className="w-full h-full object-cover object-center transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.02]"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#0B0B0B]/92 via-[#0B0B0B]/42 to-transparent pointer-events-none"
              />
              <div className="absolute inset-x-0 bottom-0 p-5 sm:p-8 lg:p-10 flex items-end justify-between gap-4">
                <div className="min-w-0 max-w-lg">
                  <p className="text-[11px] font-mono tracking-[0.14em] uppercase text-[#F4F2EF]/85 whitespace-nowrap">
                    Showreel <span aria-hidden="true">·</span> 4 Chapters
                  </p>
                  <p className="mt-1 font-display font-semibold text-lg sm:text-2xl text-[#FFFFFF] leading-tight">
                    Selected Cinema &amp; Atmosphere
                  </p>
                </div>

                <span className="shrink-0 inline-flex items-center justify-center w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-[#FFFFFF] text-[#0B0B0B] transition-opacity duration-200 group-hover:opacity-90">
                  <Play className="w-4 h-4 sm:w-5 sm:h-5 fill-current ml-0.5" />
                </span>
              </div>
            </button>
          </DynamicReveal>
        </div>
      </section>

      {/* SECTION E — SERVICES */}
      <section
        id="services"
        aria-labelledby="services-heading"
        className="bg-[#0B0B0B] py-14 sm:py-20 lg:py-24"
      >
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-10">
          <DynamicReveal variant="fade">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-8 sm:pb-12">
              <div>
                <p className="text-[11px] font-medium tracking-[0.18em] uppercase text-[#D9D9D9]/70">
                  Capabilities
                </p>
                <h2
                  id="services-heading"
                  className="voscomo-headline mt-2 font-display font-bold text-2xl sm:text-3xl lg:text-4xl tracking-[-0.025em] text-[#F4F2EF]"
                >
                  Core Creative Disciplines
                </h2>
              </div>
              <p className="text-sm text-[#D9D9D9]/75 max-w-sm leading-relaxed">
                Three focused practices built to give every frame, still, and digital presence
                lasting weight.
              </p>
            </div>
          </DynamicReveal>

          {/* Compact horizontal rows on mobile, refined Swiss 3-column grid on desktop */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-0 md:gap-8 lg:gap-10 border-t border-white/12 md:border-t-0">
            {CORE_SERVICES.map((service, idx) => (
              <DynamicReveal key={service.route} delayMs={idx * 60}>
                <button
                  type="button"
                  onClick={() => navigate(service.route)}
                  className="group w-full h-full text-left py-5 md:py-0 border-b border-white/12 md:border-b-0 flex flex-row md:flex-col gap-4 sm:gap-5 md:gap-0 cursor-pointer transition-colors"
                >
                  {/* Image frame — compact square on mobile, balanced 4:3 editorial plate on desktop */}
                  <div className="w-24 h-24 sm:w-28 sm:h-28 md:w-full md:h-auto md:aspect-[4/3] shrink-0 bg-[#121212] overflow-hidden border border-white/10">
                    <EditorialImage
                      src={service.imageUrl}
                      alt={service.imageAlt}
                      title={service.title}
                      width={service.imageWidth}
                      height={service.imageHeight}
                      className={`w-full h-full object-cover ${service.objectPosition} transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]`}
                    />
                  </div>

                  {/* Copy block */}
                  <div className="flex-1 min-w-0 flex flex-col justify-between md:pt-5">
                    <div>
                      <div className="flex items-center justify-between gap-3">
                        <span className="font-mono text-[11px] font-medium tracking-[0.14em] tabular-nums text-[#FF4D00]">
                          {service.index}
                        </span>
                        <ArrowUpRight className="w-4 h-4 text-[#D9D9D9]/55 group-hover:text-white transition-colors shrink-0 md:hidden" />
                      </div>
                      <h3 className="mt-1 md:mt-2.5 font-display font-bold text-lg sm:text-xl text-[#F4F2EF] group-hover:text-white transition-colors leading-snug">
                        {service.title}
                      </h3>
                      <p className="mt-1.5 md:mt-2.5 text-[13px] sm:text-sm text-[#D9D9D9]/75 leading-relaxed">
                        {service.description}
                      </p>
                    </div>

                    <span className="hidden md:inline-flex items-center gap-2 mt-5 pt-4 border-t border-white/10 text-[11px] font-medium tracking-[0.16em] uppercase text-[#F4F2EF]/85 group-hover:text-white transition-colors self-start whitespace-nowrap">
                      <span>{service.cta}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </button>
              </DynamicReveal>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION F — BRAND STATEMENT */}
      <section
        aria-labelledby="statement-heading"
        className="bg-[#121212] border-y border-white/10 py-14 sm:py-20 lg:py-24"
      >
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-10">
          <DynamicReveal variant="fade" className="max-w-3xl">
            <p className="text-[11px] font-medium tracking-[0.18em] uppercase text-[#D9D9D9]/70">
              Brand Statement
            </p>
            <h2
              id="statement-heading"
              className="voscomo-headline mt-4 font-display font-semibold text-[clamp(1.4rem,3vw,2.35rem)] leading-[1.24] tracking-[-0.02em] text-[#F4F2EF]"
            >
              Intentional cinema, disciplined light, and timeless composition — created so your
              audience remembers what they felt long after the screen fades.
            </h2>
            <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3 text-xs text-[#D9D9D9]/75">
              <span>Ian Munene · Founder &amp; Creative Director</span>
              <button
                type="button"
                onClick={() => navigate('/about')}
                className="inline-flex items-center gap-1.5 text-[11px] font-medium tracking-[0.16em] uppercase text-[#F4F2EF] hover:text-[#FF4D00] border-b border-white/25 hover:border-[#FF4D00] pb-0.5 transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>About the Studio</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </DynamicReveal>
        </div>
      </section>

      {/* SECTION G — FINAL BOOKING CTA */}
      <section
        id="booking-cta"
        aria-labelledby="booking-heading"
        className="bg-[#0B0B0B] py-16 sm:py-22 lg:py-28"
      >
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-10 flex flex-col lg:flex-row lg:items-end justify-between gap-8 lg:gap-12">
          <DynamicReveal variant="fade" className="max-w-2xl">
            <h2
              id="booking-heading"
              className="voscomo-headline font-display font-bold text-[clamp(1.9rem,4vw,3.4rem)] leading-[1.06] tracking-[-0.028em] text-[#F4F2EF]"
            >
              Let&apos;s create something that lasts
              <span className="text-[#FF4D00]" aria-hidden="true">
                .
              </span>
            </h2>
            <p className="mt-4 text-[15px] sm:text-base text-[#D9D9D9]/80 leading-relaxed max-w-lg">
              Have a project in mind? Let&apos;s bring your vision to life.
            </p>
          </DynamicReveal>

          <DynamicReveal variant="fade" delayMs={60}>
            <button
              type="button"
              onClick={() => openInquiryDrawer('general')}
              className="voscomo-btn-primary inline-flex items-center justify-center gap-3 px-7 py-4 min-h-[48px] text-[11px] font-semibold tracking-[0.16em] uppercase cursor-pointer whitespace-nowrap shrink-0 w-full sm:w-auto"
            >
              <span>Start a Project</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </DynamicReveal>
        </div>
      </section>

      {/* Real Multi-Chapter Theater Showreel Modal */}
      <ShowreelModal
        open={showreelOpen}
        onClose={() => setShowreelOpen(false)}
        onExploreMotion={() => navigateToWork('videography')}
        onStartProject={() => openInquiryDrawer('videography')}
      />
    </div>
  );
};
