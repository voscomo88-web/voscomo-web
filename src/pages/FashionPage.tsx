import React, { useState } from 'react';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { useVoscomoRouter } from '../context/RouterContext';
import {
  FASHION_COLLECTION_SYSTEM,
  FASHION_PILLARS,
  FASHION_VISUAL_PLATES,
} from '../data/fashion';
import { VOSCOMO_ASSETS } from '../lib/media';
import { EditorialImage } from '../components/interactions/InteractivePrimitives';

export const FashionPage: React.FC = () => {
  const { navigate, openInquiryDrawer } = useVoscomoRouter();
  const [selectedCollectionIdx, setSelectedCollectionIdx] = useState(0);

  return (
    <div className="relative z-10 bg-[#F4F4F4]/78 text-[#0B0B0B] min-h-screen">
      {/* Editorial Fashion House Hero */}
      <section className="max-w-[1440px] mx-auto px-5 sm:px-10 pt-10 pb-16 border-b border-black/15">
        <button
          type="button"
          onClick={() => navigate('/universe')}
          className="inline-flex items-center gap-2 text-xs tracking-[0.16em] uppercase text-[#0B0B0B]/60 hover:text-[var(--page-accent)] transition-colors cursor-pointer mb-8"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Universe</span>
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-between">
            <div>
              <p className="text-xs font-semibold tracking-[0.22em] uppercase text-[var(--page-accent)]">
                VOSCOMO Fashion · An Upcoming Venture
              </p>
              <h1 className="voscomo-headline mt-4 font-display font-extrabold text-[clamp(1.7rem,6.6vw,3.75rem)] leading-[1.02] tracking-tight">
                IDENTITY, EXPRESSED THROUGH FORM.
              </h1>
              <p className="mt-6 text-base text-[#0B0B0B]/80 max-w-xl leading-relaxed">
                An editorial foundation for VOSCOMO’s future clothing house. No garments, pricing,
                or inventory are released yet—this space defines the architectural collection
                framework ahead of physical debut.
              </p>
            </div>

            <div className="mt-10 pt-8 border-t border-black/15">
              <p className="text-xs uppercase tracking-[0.18em] text-[#0B0B0B]/60 mb-3">
                Planned Creative Scope
              </p>
              <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs font-medium text-[#0B0B0B]/85">
                {FASHION_PILLARS.map((pillar, i) => (
                  <span key={pillar}>
                    {pillar}
                    {i < FASHION_PILLARS.length - 1 ? ' ·' : ''}
                  </span>
                ))}
              </div>
              <div className="mt-7">
                <button
                  type="button"
                  onClick={() =>
                    openInquiryDrawer('creative-direction', 'VOSCOMO Fashion — Future Venture Inquiry')
                  }
                  className="inline-flex items-center gap-2.5 px-6 py-3.5 min-h-[44px] bg-[#0B0B0B] hover:opacity-85 text-white text-xs font-semibold tracking-[0.16em] uppercase transition-colors cursor-pointer"
                >
                  <span>Register Future Release Interest</span>
                  <ArrowUpRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="aspect-[3/4] max-h-[640px] w-full overflow-hidden bg-[#0B0B0B]">
              <EditorialImage
                src={VOSCOMO_ASSETS.fashionEditorial}
                alt="VOSCOMO Fashion architectural tailoring study"
                className="w-full h-full object-cover object-top"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Architectural Collection Numbering System */}
      <section className="bg-[#0B0B0B] text-white py-20">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-white/15">
            <div>
              <p className="text-xs tracking-[0.2em] uppercase text-[var(--page-accent)]">
                Collection Architecture
              </p>
              <h2 className="mt-2 font-display font-bold text-3xl">
                Future VOSCOMO Collection System
              </h2>
            </div>
            <span className="text-xs uppercase tracking-[0.16em] text-white/60">
              An Upcoming Venture · Commerce Inactive
            </span>
          </div>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
            {FASHION_COLLECTION_SYSTEM.map((col, idx) => {
              const active = idx === selectedCollectionIdx;
              return (
                <button
                  key={col.code}
                  type="button"
                  onClick={() => setSelectedCollectionIdx(idx)}
                  className={`p-7 border text-left transition-colors cursor-pointer flex flex-col justify-between ${
                    active
                      ? 'border-[var(--page-accent)] bg-[#151518]'
                      : 'border-white/15 bg-[#101012] hover:border-white/40'
                  }`}
                >
                  <div>
                    <p className="font-mono text-xs tracking-widest text-[var(--page-accent)]">
                      {col.code}
                    </p>
                    <h3 className="mt-2 font-display font-bold text-xl">{col.title}</h3>
                    <p className="mt-1 text-xs text-white/55">{col.status}</p>
                    <p className="mt-4 text-sm text-white/75 leading-relaxed">{col.summary}</p>
                  </div>
                  <div className="mt-6 pt-4 border-t border-white/10 text-xs text-white/60">
                    {col.focusAreas.join(' · ')}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Lookbook Direction Plates */}
      <section className="max-w-[1440px] mx-auto px-5 sm:px-10 py-20">
        <div className="mb-10">
          <p className="text-xs tracking-[0.2em] uppercase text-[#0B0B0B]/60">
            Visual Direction Studies
          </p>
          <h2 className="mt-2 font-display font-bold text-3xl">
            Lookbook &amp; Silhouette Grammar
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {FASHION_VISUAL_PLATES.map((plate) => (
            <figure key={plate.id} className="bg-white border border-black/10 overflow-hidden">
              <div className="aspect-[4/3] overflow-hidden bg-[#0B0B0B]">
                <EditorialImage
                  src={plate.imageUrl}
                  alt={plate.title}
                  className="w-full h-full object-cover object-top"
                />
              </div>
              <figcaption className="p-6">
                <h3 className="font-display font-bold text-lg">{plate.title}</h3>
                <p className="mt-2 text-sm text-[#0B0B0B]/70">{plate.caption}</p>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>
    </div>
  );
};
