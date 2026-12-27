import React, { useState } from 'react';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { useStudioData } from '../context/StudioDataContext';
import { useVoscomoRouter } from '../context/RouterContext';
import { ASSET_ARCHITECTURE_NOTES, VOSCOMO_ASSETS } from '../lib/media';
import { EditorialImage } from '../components/interactions/InteractivePrimitives';

const DIRECTION_PHASES = [
  {
    code: '01',
    title: 'Creative Concepts & Visual Thesis',
    detail:
      'Translating business positioning, architectural heritage, or campaign goals into a single governing visual idea before production begins.',
    imageUrl: VOSCOMO_ASSETS.statueReference,
  },
  {
    code: '02',
    title: 'Moodboards & Material References',
    detail:
      'Curating physical stone, textile, lighting, and typographic references so cinema, still photography, and digital surfaces speak the exact same language.',
    imageUrl: VOSCOMO_ASSETS.directionMoodboard,
  },
  {
    code: '03',
    title: 'Production Planning & Art Direction',
    detail:
      'Sun-path scheduling, set geometry, framing blueprints, and wardrobe direction coordinated across every crew discipline.',
    imageUrl: VOSCOMO_ASSETS.heroCinema,
  },
  {
    code: '04',
    title: 'Final Cross-Medium Execution',
    detail:
      'Unifying final color science, sound tone, and editorial layout into one cohesive flagship release.',
    imageUrl: VOSCOMO_ASSETS.designMonograph,
  },
];

export const CreativeDirectionPage: React.FC = () => {
  const { projects } = useStudioData();
  const { navigate, openInquiryDrawer } = useVoscomoRouter();
  const [selectedPhase, setSelectedPhase] = useState(0);

  const active = DIRECTION_PHASES[selectedPhase];

  return (
    <div className="relative z-10 bg-transparent text-white min-h-screen">
      <section className="max-w-[1440px] mx-auto px-5 sm:px-10 pt-10 pb-12 border-b border-white/10">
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
              04 · Division Showcase
            </p>
            <h1 className="voscomo-headline mt-3 font-display font-extrabold text-[clamp(1.7rem,6.5vw,3.75rem)] tracking-tight">
              CREATIVE DIRECTION
            </h1>
          </div>
          <p className="text-sm sm:text-base text-[#EAEAEA]/75 max-w-xl leading-relaxed">
            How an idea evolves from raw strategic intent into an orchestrated cinema, still, and
            design experience.
          </p>
        </div>
      </section>

      {/* Interactive Concept-to-Execution Board */}
      <section className="max-w-[1440px] mx-auto px-5 sm:px-10 py-14 border-b border-white/10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5 space-y-3">
            {DIRECTION_PHASES.map((phase, idx) => {
              const isSelected = idx === selectedPhase;
              return (
                <button
                  key={phase.code}
                  type="button"
                  onClick={() => setSelectedPhase(idx)}
                  className={`w-full text-left p-5 border transition-colors cursor-pointer ${
                    isSelected
                      ? 'border-[var(--page-accent)] bg-[#161618]'
                      : 'border-white/15 bg-transparent hover:border-white/35'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-xs text-[var(--page-accent)] tabular-nums">
                      {phase.code}
                    </span>
                    <h2 className="font-display font-bold text-lg">{phase.title}</h2>
                  </div>
                  <p className="mt-2 text-xs sm:text-sm text-white/70 leading-relaxed">
                    {phase.detail}
                  </p>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-7">
            <div className="aspect-[4/3] bg-[#141416] border border-white/15 overflow-hidden">
              <EditorialImage
                src={active.imageUrl}
                alt={active.title}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-4 text-xs text-white/60">
              <span>
                Stage {active.code} · {active.title}
              </span>
              <button
                type="button"
                onClick={() => openInquiryDrawer('creative-direction', active.title)}
                className="inline-flex items-center gap-2 text-[var(--page-accent)] hover:text-white font-semibold uppercase tracking-wider cursor-pointer"
              >
                <span>Commission Creative Direction</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Direction Studies */}
      <section className="max-w-[1440px] mx-auto px-5 sm:px-10 py-14 border-b border-white/10">
        <h2 className="font-display font-bold text-2xl mb-8">Direction Case Studies</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {projects.creativeDirection.map((item) => (
            <article key={item.id} className="border border-white/15 bg-[#121214] overflow-hidden">
              <div className="aspect-[16/9] overflow-hidden bg-black">
                <EditorialImage
                  src={item.imageUrl}
                  alt={item.title}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-6">
                <p className="text-xs text-[var(--page-accent)]">
                  {item.category} · {item.isConcept ? 'Concept Blueprint' : 'Executed'}
                </p>
                <h3 className="mt-2 font-display font-bold text-xl">{item.title}</h3>
                <p className="mt-2 text-sm text-white/75">{item.description}</p>
                <p className="mt-3 text-xs text-white/55">{item.directionNotes}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Technical & 3D Asset Transparency Note */}
      <section className="max-w-[1440px] mx-auto px-5 sm:px-10 py-14">
        <div className="border border-white/15 bg-[#121214] p-6 sm:p-8">
          <p className="text-xs tracking-[0.18em] uppercase text-[var(--page-accent)]">
            Technical &amp; 3D Asset Pipeline
          </p>
          <h2 className="mt-2 font-display font-bold text-xl">
            Replaceable 3D Sculpture &amp; Studio Media Architecture
          </h2>
          <p className="mt-3 text-sm text-white/75 max-w-3xl leading-relaxed">
            {ASSET_ARCHITECTURE_NOTES.recommendedModelWorkflow}
          </p>
          <ul className="mt-4 space-y-1.5 text-xs text-white/60 list-disc pl-5">
            {ASSET_ARCHITECTURE_NOTES.missingExternalAssets.map((note) => (
              <li key={note}>{note}</li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
};
