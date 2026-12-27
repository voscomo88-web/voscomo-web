import React from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { useVoscomoRouter } from '../context/RouterContext';
import { VOSCOMO_ASSETS } from '../lib/media';
import { EditorialImage } from '../components/interactions/InteractivePrimitives';

export const UniversePage: React.FC = () => {
  const { navigate, openInquiryDrawer } = useVoscomoRouter();

  return (
    <div className="relative z-10 bg-transparent text-white min-h-screen">
      <section className="max-w-[1440px] mx-auto px-5 sm:px-10 pt-10 pb-14 border-b border-white/10">
        <button
          type="button"
          onClick={() => navigate('/studio')}
          className="inline-flex items-center gap-2 text-xs tracking-[0.16em] uppercase text-white/60 hover:text-[var(--page-accent)] transition-colors cursor-pointer mb-6"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Studio</span>
        </button>

        <p className="text-xs tracking-[0.22em] uppercase text-[var(--page-accent)]">
          Expandable Brand Ecosystem
        </p>
        <h1 className="voscomo-headline mt-3 font-display font-extrabold text-[clamp(1.75rem,6.8vw,3.75rem)] tracking-tight max-w-4xl">
          THE VOSCOMO UNIVERSE
        </h1>
        <p className="mt-5 text-sm sm:text-base text-[#EAEAEA]/75 max-w-2xl leading-relaxed">
          VOSCOMO is architected as a long-term creative identity—led today by VOSCOMO Creative
          Studio while establishing clear structural foundations for future ventures.
        </p>
      </section>

      {/* Pillar A: VOSCOMO Creative Studio */}
      <section className="max-w-[1440px] mx-auto px-5 sm:px-10 py-14 border-b border-white/10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6">
            <p className="text-xs font-mono tracking-[0.2em] uppercase text-[var(--page-accent)]">
              A · Active Primary Focus
            </p>
            <h2 className="mt-3 font-display font-bold text-3xl sm:text-4xl">
              VOSCOMO CREATIVE STUDIO
            </h2>
            <p className="mt-4 text-sm sm:text-base text-white/75 leading-relaxed">
              The commercial and artistic engine of VOSCOMO—uniting Motion, Still, Design, and
              Creative Direction for luxury real estate, hospitality, corporate leaders, and product
              brands.
            </p>
            <div className="mt-6 grid grid-cols-2 gap-3">
              {(
                [
                  { label: '01 · Motion', route: '/motion' },
                  { label: '02 · Still', route: '/still' },
                  { label: '03 · Design', route: '/design' },
                  { label: '04 · Creative Direction', route: '/creative-direction' },
                ] as const
              ).map((div) => (
                <button
                  key={div.route}
                  type="button"
                  onClick={() => navigate(div.route)}
                  className="p-4 border border-white/15 hover:border-[var(--page-accent)] text-left text-xs font-semibold tracking-[0.14em] uppercase transition-colors cursor-pointer flex items-center justify-between"
                >
                  <span>{div.label}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[var(--page-accent)]" />
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6 aspect-[16/10] overflow-hidden bg-black border border-white/15">
            <EditorialImage
              src={VOSCOMO_ASSETS.heroCinema}
              alt="VOSCOMO Creative Studio Production"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Pillar B: VOSCOMO Fashion */}
      <section className="max-w-[1440px] mx-auto px-5 sm:px-10 py-14 border-b border-white/10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 lg:order-2">
            <p className="text-xs font-mono tracking-[0.2em] uppercase text-[var(--page-accent)]">
              B · Upcoming Venture
            </p>
            <h2 className="mt-3 font-display font-bold text-3xl sm:text-4xl">
              VOSCOMO FASHION
            </h2>
            <p className="mt-4 text-sm sm:text-base text-white/75 leading-relaxed">
              A long-term expansion into sculptural garments, premium streetwear, editorial
              lookbooks, and limited releases—currently structured conceptually before physical
              launch.
            </p>
            <div className="mt-7">
              <button
                type="button"
                onClick={() => navigate('/fashion')}
                className="inline-flex items-center gap-3 px-6 py-3.5 min-h-[44px] bg-white text-[#0B0B0B] hover:opacity-85 text-xs font-semibold tracking-[0.16em] uppercase transition-colors cursor-pointer"
              >
                <span>Enter VOSCOMO Fashion</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 lg:order-1 aspect-[16/10] overflow-hidden bg-black border border-white/15">
            <EditorialImage
              src={VOSCOMO_ASSETS.fashionEditorial}
              alt="VOSCOMO Fashion Upcoming Venture Study"
              className="w-full h-full object-cover object-top"
            />
          </div>
        </div>
      </section>

      {/* Pillar C: Future Creative Ventures */}
      <section className="max-w-[1440px] mx-auto px-5 sm:px-10 py-16">
        <div className="border border-white/15 bg-[#121214] p-8 sm:p-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-8">
              <p className="text-xs font-mono tracking-[0.2em] uppercase text-white/55">
                C · Expandable Architecture
              </p>
              <h2 className="mt-3 font-display font-bold text-2xl sm:text-3xl">
                FUTURE CREATIVE VENTURES
              </h2>
              <p className="mt-3 text-sm sm:text-base text-white/75 leading-relaxed max-w-2xl">
                This platform is engineered so new creative mediums, spatial exhibitions,
                publications, and partnerships can be introduced natively without redesigning the
                VOSCOMO identity.
              </p>
            </div>
            <div className="lg:col-span-4 lg:text-right flex flex-wrap lg:justify-end gap-3">
              <button
                type="button"
                onClick={() => navigate('/journal')}
                className="px-5 py-3 min-h-[44px] border border-white/25 hover:border-white text-xs font-semibold tracking-[0.15em] uppercase cursor-pointer"
              >
                Read Brand Journal
              </button>
              <button
                type="button"
                onClick={() => openInquiryDrawer('general', 'VOSCOMO Universe Partnership')}
                className="inline-flex items-center gap-2 px-5 py-3 min-h-[44px] voscomo-btn-primary text-xs font-semibold tracking-[0.15em] uppercase cursor-pointer"
              >
                <span>Collaborate</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
