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
    heading: 'Motion, Photography & Digital Design',
    description:
      'Every curated study and live studio release—open any piece to read its complete editorial Project Story.',
  },
  {
    id: 'videography',
    index: '01',
    label: 'VOSCOMO Motion',
    heading: '01 — VOSCOMO Motion',
    description:
      'Videography, commercial productions, business adverts, and visual storytelling shaped with deliberate pacing and grade.',
    divisionRoute: '/motion',
    divisionLabel: 'Open Dedicated Motion Showcase',
  },
  {
    id: 'photography',
    index: '02',
    label: 'VOSCOMO Photography',
    heading: '02 — VOSCOMO Photography',
    description:
      'Portrait, architecture, business, hospitality, and editorial imagery composed around light and calm proportion.',
    divisionRoute: '/still',
    divisionLabel: 'Open Dedicated Photography Archive',
  },
  {
    id: 'digitalDesign',
    index: '03',
    label: 'VOSCOMO Digital Design',
    heading: '03 — VOSCOMO Digital Design',
    description:
      'Digital artwork, promotional graphics, brand visuals, and editorial systems built for unmistakable recall.',
    divisionRoute: '/design',
    divisionLabel: 'Open Dedicated Design Archive',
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
    <div className="relative z-10 bg-transparent text-white min-h-screen">
      {/* Header Band */}
      <section className="max-w-[1440px] mx-auto px-5 sm:px-10 pt-14 pb-10 sm:pt-20 sm:pb-12 border-b border-white/10">
        <p className="voscomo-hero-reveal text-xs font-medium tracking-[0.22em] uppercase voscomo-accent-text">
          VOSCOMO Work
        </p>
        <div className="mt-4 flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <div className="max-w-3xl">
            <h1 className="voscomo-hero-reveal-delay-1 voscomo-headline font-display font-extrabold text-[clamp(1.85rem,4vw,3rem)] leading-[1.06] tracking-[-0.022em]">
              {activeMeta.heading}
            </h1>
            <p className="voscomo-hero-reveal-delay-2 mt-4 text-sm sm:text-base text-[#EAEAEA]/75 leading-relaxed max-w-2xl">
              {activeMeta.description}
            </p>
          </div>

          {activeMeta.divisionRoute && (
            <button
              type="button"
              onClick={() => navigate(activeMeta.divisionRoute!)}
              className="self-start lg:self-end inline-flex items-center gap-2 px-5 py-3 min-h-[44px] border border-white/20 hover:border-[var(--page-accent)] hover:text-[var(--page-accent)] text-xs font-semibold tracking-[0.14em] uppercase transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>{activeMeta.divisionLabel}</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div aria-hidden="true" className="mt-8 h-1 w-full voscomo-spectrum-bar rounded-full" />

        {/* Clean Three-Division Filter Bar (Zero-Pill Discipline) */}
        <div
          className="mt-6 pt-4 flex flex-wrap gap-2.5"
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
                className={`inline-flex items-center gap-2.5 px-4 py-2.5 min-h-[42px] text-xs font-medium tracking-[0.13em] uppercase border transition-all cursor-pointer whitespace-nowrap ${
                  active
                    ? 'border-transparent text-white'
                    : 'border-white/15 text-white/75 hover:border-[var(--page-accent)] hover:text-white'
                }`}
                style={active ? { background: 'var(--page-gradient)' } : undefined}
              >
                {filter.id !== 'all' && (
                  <span className="font-mono text-[10px] opacity-75">{filter.index}</span>
                )}
                <span>{filter.label}</span>
                <span className="font-mono text-[10px] opacity-70 tabular-nums">
                  {counts[filter.id]}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Unified Editorial Project Grid */}
      <section className="max-w-[1440px] mx-auto px-5 sm:px-10 py-14 sm:py-16">
        <div
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8"
          data-testid="work-gallery-grid"
        >
          {visibleProjects.map((project, idx) => {
            const divisionMeta = WORK_DIVISION_META[project.division];
            const hasImage = Boolean(project.imageUrl);
            const hasVideo = Boolean(project.videoUrl);

            return (
              <DynamicReveal key={project.id} delayMs={Math.min(idx % 3, 2) * 65}>
              <article
                className="voscomo-dynamic-card h-full border border-white/15 bg-[#121216]/92 overflow-hidden flex flex-col group"
              >
                <button
                  type="button"
                  onClick={() => navigateToProject(project.id)}
                  aria-label={`Open Project Story: ${project.title}`}
                  className="block w-full aspect-[16/10] bg-[#141414] overflow-hidden relative text-left cursor-pointer"
                >
                  {hasImage ? (
                    <EditorialImage
                      src={project.imageUrl}
                      alt={project.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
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
                    <div className="w-full h-full flex items-center justify-center text-xs uppercase tracking-[0.2em] text-white/40">
                      VOSCOMO
                    </div>
                  )}

                  {hasVideo && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-0 flex items-center justify-center bg-black/30 group-hover:bg-black/45 transition-colors"
                    >
                      <span className="w-12 h-12 rounded-full bg-[#0B0B0B]/85 border border-white/75 flex items-center justify-center text-white group-hover:bg-[#FF4D00] group-hover:border-[#FF4D00] transition-colors">
                        <Play className="w-5 h-5 fill-current ml-0.5" />
                      </span>
                    </span>
                  )}
                </button>

                <div className="p-6 flex-1 flex flex-col justify-between gap-5">
                  <div>
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] font-mono uppercase tracking-[0.12em] text-white/55">
                      <span className="text-[#FF4D00]">{divisionMeta.shortLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span>{project.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{project.year}</span>
                    </div>

                    <h2 className="mt-2.5 font-display font-bold text-lg sm:text-xl text-white leading-snug">
                      <button
                        type="button"
                        onClick={() => navigateToProject(project.id)}
                        className="text-left hover:text-[#FF4D00] transition-colors cursor-pointer"
                      >
                        {project.title}
                      </button>
                    </h2>

                    <p className="mt-2.5 text-sm text-[#EAEAEA]/70 leading-relaxed line-clamp-3">
                      {project.description}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-white/10 flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => navigateToProject(project.id)}
                      className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.14em] uppercase voscomo-accent-text hover:text-white transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <span>View Project Story</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>

                    {project.isConcept && (
                      <span className="text-[10px] font-mono uppercase tracking-[0.12em] text-white/45">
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

      {/* Quiet Bottom Commission CTA */}
      <section className="border-t border-white/10 bg-[#111115]/85 backdrop-blur-sm">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-10 py-14 sm:py-16 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <p className="text-xs tracking-[0.22em] uppercase voscomo-accent-text">
              Commission VOSCOMO
            </p>
            <h2 className="mt-2 font-display font-bold text-2xl sm:text-3xl tracking-tight">
              Planning a film, photographic commission, or visual identity?
            </h2>
          </div>
          <button
            type="button"
            onClick={() =>
              openInquiryDrawer(
                workFilter === 'all' ? 'general' : WORK_DIVISION_META[workFilter].inquiryService,
              )
            }
            className="self-start md:self-center inline-flex items-center gap-2.5 px-7 py-3.5 min-h-[46px] text-white text-xs font-semibold tracking-[0.16em] uppercase transition-transform hover:-translate-y-0.5 cursor-pointer whitespace-nowrap"
            style={{ background: 'var(--page-gradient)' }}
          >
            <span>Start a Project</span>
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </div>
      </section>
    </div>
  );
};
