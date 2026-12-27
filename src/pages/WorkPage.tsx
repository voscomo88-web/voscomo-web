import React, { useMemo } from 'react';
import { ArrowRight, ArrowUpRight, Play } from 'lucide-react';
import { useStudioData } from '../context/StudioDataContext';
import { useVoscomoRouter, type WorkFilterKey } from '../context/RouterContext';
import { EditorialImage } from '../components/interactions/InteractivePrimitives';
import { DynamicReveal } from '../components/interactions/DynamicReveal';
import { collectAllPrimaryWork, WORK_DIVISION_META } from '../lib/projectStories';
import type { PortfolioProject } from '../data/portfolioData';

interface WorkFilterOption {
  id: WorkFilterKey;
  index: string;
  label: string;
  heading: string;
  description: string;
  divisionRoute?: '/motion' | '/still' | '/design';
  divisionLabel?: string;
}

const WORK_FILTERS: WorkFilterOption[] = [
  {
    id: 'all',
    index: 'ALL',
    label: 'All Work',
    heading: 'Selected Archive & Stories',
    description:
      'Every curated study and live studio release—open any piece to experience its full editorial narrative.',
  },
  {
    id: 'videography',
    index: '01',
    label: 'Motion',
    heading: 'VOSCOMO Motion',
    description:
      'Commercial cinema, architectural films, and narrative storytelling shaped with deliberate pacing and grade.',
    divisionRoute: '/motion',
    divisionLabel: 'Dedicated Motion Showcase',
  },
  {
    id: 'photography',
    index: '02',
    label: 'Photography',
    heading: 'VOSCOMO Photography',
    description:
      'Portrait, architectural, hospitality, and editorial plates composed around light and quiet proportion.',
    divisionRoute: '/still',
    divisionLabel: 'Dedicated Photography Archive',
  },
  {
    id: 'digitalDesign',
    index: '03',
    label: 'Digital Design',
    heading: 'VOSCOMO Design',
    description:
      'Digital artwork, identity systems, and typographic campaigns crafted for lasting recall.',
    divisionRoute: '/design',
    divisionLabel: 'Dedicated Design Archive',
  },
];

export const WorkPage: React.FC = () => {
  const { projects } = useStudioData();
  const { workFilter, setWorkFilter, navigate, navigateToProject, openInquiryDrawer } =
    useVoscomoRouter();

  const activeMeta = useMemo(
    () => WORK_FILTERS.find((f) => f.id === workFilter) ?? WORK_FILTERS[0],
    [workFilter],
  );

  const visibleProjects = useMemo<PortfolioProject[]>(() => {
    if (workFilter === 'all') return collectAllPrimaryWork(projects);
    return (projects[workFilter] ?? []).filter((p) => p.published !== false);
  }, [projects, workFilter]);

  const counts = useMemo(
    () => ({
      all: collectAllPrimaryWork(projects).length,
      videography: (projects.videography ?? []).filter((p) => p.published !== false).length,
      photography: (projects.photography ?? []).filter((p) => p.published !== false).length,
      digitalDesign: (projects.digitalDesign ?? []).filter((p) => p.published !== false).length,
    }),
    [projects],
  );

  return (
    <div className="bg-transparent text-white min-h-screen">
      {/* Header Band — Cobalt & Cyan Dynamic Theme */}
      <section className="max-w-[1440px] mx-auto px-5 sm:px-10 pt-14 pb-10 sm:pt-20 sm:pb-12 border-b border-white/12">
        <p className="voscomo-hero-reveal text-[11px] font-semibold tracking-[0.26em] uppercase text-[var(--page-accent)]">
          VOSCOMO Work · Portfolio Archive
        </p>
        <div className="mt-4 flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <div className="max-w-3xl">
            <h1 className="voscomo-hero-reveal-delay-1 voscomo-headline font-display font-extrabold text-[clamp(2rem,4.2vw,3.3rem)] leading-[1.03] tracking-[-0.024em]">
              <span className="voscomo-accent-gradient-text">{activeMeta.heading}</span>
            </h1>
            <p className="voscomo-hero-reveal-delay-2 mt-4 text-sm sm:text-base text-white/70 leading-relaxed max-w-2xl">
              {activeMeta.description}
            </p>
          </div>

          {activeMeta.divisionRoute && (
            <button
              type="button"
              onClick={() => navigate(activeMeta.divisionRoute!)}
              className="self-start lg:self-end inline-flex items-center gap-2 px-5 py-3 min-h-[42px] border border-white/20 hover:border-white/60 text-[11px] font-semibold tracking-[0.16em] uppercase text-white transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>{activeMeta.divisionLabel}</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Dynamic Accent Filter Tabs */}
        <div
          className="mt-10 pt-6 border-t border-white/12 flex flex-wrap gap-3"
          role="tablist"
          aria-label="Filter VOSCOMO Work by division"
        >
          {WORK_FILTERS.map((filter) => {
            const active = workFilter === filter.id;
            return (
              <button
                key={filter.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setWorkFilter(filter.id)}
                className={`inline-flex items-center gap-2.5 px-4 py-2.5 min-h-[40px] text-[11px] font-semibold tracking-[0.15em] uppercase border transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-white text-[#0B0B0B] border-white'
                    : 'border-white/20 text-white/70 hover:border-white/50 hover:text-white'
                }`}
              >
                {filter.id !== 'all' && (
                  <span className="font-mono text-[10px] opacity-80">{filter.index}</span>
                )}
                <span>{filter.label}</span>
                <span className="font-mono text-[10px] opacity-80 tabular-nums">
                  {counts[filter.id]}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Project Grid */}
      <section className="max-w-[1440px] mx-auto px-5 sm:px-10 py-14 sm:py-20">
        <div
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7"
          data-testid="work-gallery-grid"
        >
          {visibleProjects.map((project, idx) => {
            const divisionMeta = WORK_DIVISION_META[project.division];
            const hasImage = Boolean(project.imageUrl);
            const hasVideo = Boolean(project.videoUrl);

            return (
              <DynamicReveal key={project.id} delayMs={Math.min(idx % 3, 2) * 65}>
                <article className="voscomo-dynamic-card h-full border border-white/12 bg-[#121216]/90 flex flex-col">
                  <button
                    type="button"
                    onClick={() => navigateToProject(project.id)}
                    aria-label={`Open Project Story: ${project.title}`}
                    className="block w-full aspect-[16/10] bg-[#111113] overflow-hidden relative text-left cursor-pointer"
                  >
                    {hasImage ? (
                      <EditorialImage
                        src={project.imageUrl}
                        alt={project.title}
                        className="w-full h-full object-cover"
                      />
                    ) : hasVideo ? (
                      <video
                        src={`${project.videoUrl}#t=0.3`}
                        muted
                        playsInline
                        preload="metadata"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-xs uppercase tracking-[0.2em] text-white/35">
                        VOSCOMO
                      </div>
                    )}

                    {hasVideo && (
                      <span
                        aria-hidden="true"
                        className="absolute inset-0 flex items-center justify-center bg-black/28"
                      >
                        <span className="w-11 h-11 rounded-full bg-black/80 border border-[var(--page-accent)] flex items-center justify-center text-white">
                          <Play className="w-4 h-4 fill-current ml-0.5" />
                        </span>
                      </span>
                    )}
                  </button>

                  <div className="p-6 flex-1 flex flex-col justify-between gap-5">
                    <div>
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[10px] font-mono uppercase tracking-[0.15em] text-white/55">
                        <span className="text-[var(--page-accent)]">{divisionMeta.shortLabel}</span>
                        <span aria-hidden="true">·</span>
                        <span>{project.category}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{project.year}</span>
                      </div>

                      <h2 className="mt-3 font-display font-semibold text-lg sm:text-xl text-white leading-snug">
                        <button
                          type="button"
                          onClick={() => navigateToProject(project.id)}
                          className="text-left hover:text-[var(--page-accent)] transition-colors cursor-pointer"
                        >
                          {project.title}
                        </button>
                      </h2>

                      <p className="mt-2.5 text-sm text-white/68 leading-relaxed line-clamp-3">
                        {project.description}
                      </p>
                    </div>

                    <div className="pt-4 border-t border-white/10 flex items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => navigateToProject(project.id)}
                        className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.16em] uppercase text-white/85 hover:text-[var(--page-accent)] transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <span>View Project Story</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>

                      {project.isConcept && (
                        <span className="text-[10px] font-mono uppercase tracking-[0.14em] text-white/45">
                          Study
                        </span>
                      )}
                    </div>
                  </div>
                </article>
              </DynamicReveal>
            );
          })}
        </div>
      </section>

      {/* Bottom Commission CTA */}
      <section className="border-t border-white/12 bg-[#111115]/90">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-10 py-16 flex flex-col md:flex-row md:items-center justify-between gap-8">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.24em] uppercase text-[var(--page-accent)]">
              Commission VOSCOMO
            </p>
            <h2 className="mt-2.5 font-display font-bold text-2xl sm:text-3xl tracking-tight">
              Planning a film, portrait series, or identity?
            </h2>
          </div>
          <button
            type="button"
            onClick={() =>
              openInquiryDrawer(
                workFilter === 'all' ? 'general' : WORK_DIVISION_META[workFilter].inquiryService,
              )
            }
            className="voscomo-btn-primary self-start md:self-center inline-flex items-center gap-2.5 px-7 py-3.5 min-h-[46px] text-[11px] font-semibold tracking-[0.18em] uppercase cursor-pointer whitespace-nowrap"
          >
            <span>Start a Project</span>
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </div>
      </section>
    </div>
  );
};
