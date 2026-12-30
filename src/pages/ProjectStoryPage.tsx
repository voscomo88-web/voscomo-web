import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Download,
  Play,
  X,
} from 'lucide-react';
import { useStudioData } from '../context/StudioDataContext';
import { useVoscomoRouter } from '../context/RouterContext';
import { EditorialImage } from '../components/interactions/InteractivePrimitives';
import {
  findProjectStoryById,
  getRelatedProjects,
  WORK_DIVISION_META,
} from '../lib/projectStories';
import { resolveVideoEmbed } from '../lib/videoEmbed';
import { trackVoscomoEvent } from '../lib/analytics';

interface ProjectStoryPageProps {
  projectId: string;
}

interface StoryLightboxItem {
  url: string;
  title: string;
  filename: string;
}

const StoryVideoBlock: React.FC<{ url: string; poster?: string; title: string }> = ({
  url,
  poster,
  title,
}) => {
  const [activated, setActivated] = useState(false);
  const resolved = resolveVideoEmbed(url, { autoplay: true });

  if (resolved.kind === 'invalid') return null;

  if (resolved.kind === 'iframe') {
    if (!activated) {
      return (
        <button
          type="button"
          onClick={() => setActivated(true)}
          aria-label={`Play video for ${title}`}
          className="relative w-full aspect-video bg-[#141414] border border-white/15 overflow-hidden group cursor-pointer block"
        >
          {poster ? (
            <img
              src={poster}
              alt={title}
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover opacity-80 group-hover:scale-[1.02] transition-transform duration-500"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-xs uppercase tracking-[0.2em] text-white/45">
              {resolved.provider.toUpperCase()} Video
            </div>
          )}
          <span className="absolute inset-0 flex items-center justify-center bg-black/35 group-hover:bg-black/50 transition-colors">
            <span className="w-16 h-16 rounded-full bg-white text-[#0B0B0B] flex items-center justify-center">
              <Play className="w-6 h-6 fill-current ml-0.5" />
            </span>
          </span>
        </button>
      );
    }

    return (
      <div className="w-full aspect-video bg-black border border-white/15 overflow-hidden">
        <iframe
          src={resolved.embedUrl}
          title={title}
          className="w-full h-full"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      </div>
    );
  }

  return (
    <div className="w-full aspect-video bg-black border border-white/15 overflow-hidden">
      <video
        src={resolved.src}
        poster={poster || undefined}
        controls
        playsInline
        preload="metadata"
        className="w-full h-full object-contain"
      />
    </div>
  );
};

export const ProjectStoryPage: React.FC<ProjectStoryPageProps> = ({ projectId }) => {
  const { projects, isLoading } = useStudioData();
  const { navigateToWork, navigateToProject, openInquiryDrawer } = useVoscomoRouter();
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const project = useMemo(
    () => findProjectStoryById(projects, projectId),
    [projects, projectId],
  );

  const related = useMemo(
    () => (project ? getRelatedProjects(projects, project, 3) : []),
    [projects, project],
  );

  const galleryImages = useMemo<StoryLightboxItem[]>(() => {
    if (!project) return [];
    const items: StoryLightboxItem[] = [];
    if (project.imageUrl) {
      items.push({
        url: project.imageUrl,
        title: `${project.title} — Cover Plate`,
        filename: `${project.id}-cover.jpg`,
      });
    }
    if (Array.isArray(project.additionalImages)) {
      project.additionalImages.forEach((url, idx) => {
        if (url) {
          items.push({
            url,
            title: `${project.title} — Plate ${String(idx + 2).padStart(2, '0')}`,
            filename: `${project.id}-plate-${idx + 2}.jpg`,
          });
        }
      });
    }
    return items;
  }, [project]);

  const videos = useMemo<string[]>(() => {
    if (!project) return [];
    const list: string[] = [];
    if (project.videoUrl) list.push(project.videoUrl);
    if (Array.isArray(project.additionalVideos)) {
      for (const v of project.additionalVideos) {
        if (v && !list.includes(v)) list.push(v);
      }
    }
    return list;
  }, [project]);

  useEffect(() => {
    if (!project) {
      document.title = 'Project Not Found — VOSCOMO Work';
      return;
    }
    document.title = `${project.title} — VOSCOMO Project Story`;
    const descEl = document.head.querySelector('meta[name="description"]');
    if (descEl) descEl.setAttribute('content', project.description);
    const ogTitle = document.head.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute('content', `${project.title} — VOSCOMO Project Story`);
    const ogDesc = document.head.querySelector('meta[property="og:description"]');
    if (ogDesc) ogDesc.setAttribute('content', project.description);
    trackVoscomoEvent('portfolio_project_open', {
      project_id: project.id,
      division: project.division,
      category: project.category,
    });
  }, [project]);

  useEffect(() => {
    if (lightboxIndex === null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxIndex(null);
      } else if (e.key === 'ArrowRight' && galleryImages.length > 1) {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + 1) % galleryImages.length,
        );
      } else if (e.key === 'ArrowLeft' && galleryImages.length > 1) {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev - 1 + galleryImages.length) % galleryImages.length,
        );
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [lightboxIndex, galleryImages.length]);

  if (!project) {
    return (
      <div className="bg-[#0B0B0B] text-white min-h-[70vh] flex items-center justify-center px-5 py-24">
        <div className="max-w-lg text-center">
          <p className="text-xs tracking-[0.22em] uppercase text-[var(--page-accent)]">
            {isLoading ? 'Loading Story' : 'Project Not Found'}
          </p>
          <h1 className="mt-4 font-display font-bold text-3xl sm:text-4xl">
            {isLoading ? 'Fetching project archive...' : 'This project story is unavailable.'}
          </h1>
          <p className="mt-4 text-sm text-[#EAEAEA]/70 leading-relaxed">
            Return to VOSCOMO Work to browse active Motion, Photography, and Digital Design stories.
          </p>
          <button
            type="button"
            onClick={() => navigateToWork('all')}
            className="mt-8 inline-flex items-center gap-2.5 px-6 py-3 min-h-[44px] voscomo-btn-primary text-xs font-semibold tracking-[0.16em] uppercase transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to VOSCOMO Work</span>
          </button>
        </div>
      </div>
    );
  }

  const divisionMeta = WORK_DIVISION_META[project.division];
  const extraImages = galleryImages.slice(1);
  const activeLightbox = lightboxIndex !== null ? galleryImages[lightboxIndex] : null;

  return (
    <article
      className="relative z-10 bg-transparent text-white min-h-screen"
      data-testid="project-story-page"
    >
      {/* Editorial Story Header */}
      <section className="max-w-[1440px] mx-auto px-5 sm:px-10 pt-10 pb-10 sm:pt-14 sm:pb-14 border-b border-white/10">
        <button
          type="button"
          onClick={() =>
            navigateToWork(
              project.division === 'creativeDirection' ? 'all' : project.division,
            )
          }
          className="inline-flex items-center gap-2 text-xs font-medium tracking-[0.16em] uppercase text-white/65 hover:text-[var(--page-accent)] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to {divisionMeta.title}</span>
        </button>

        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          <div className="lg:col-span-9">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-mono uppercase tracking-[0.16em] text-white/60">
              <span className="text-[var(--page-accent)]">
                {divisionMeta.index} · {divisionMeta.title}
              </span>
              <span aria-hidden="true">/</span>
              <span>{project.category}</span>
              <span aria-hidden="true">/</span>
              <span className="tabular-nums">{project.year}</span>
              {project.isConcept && (
                <>
                  <span aria-hidden="true">/</span>
                  <span>Concept Study</span>
                </>
              )}
            </div>
            <h1 className="voscomo-headline mt-4 font-display font-extrabold text-[clamp(1.65rem,3.6vw,2.75rem)] leading-[1.08] tracking-[-0.02em]">
              {project.title}
            </h1>
          </div>

          <div className="lg:col-span-3 flex lg:justify-end">
            <button
              type="button"
              onClick={() =>
                openInquiryDrawer(divisionMeta.inquiryService, `Inquiry about: ${project.title}`)
              }
              className="inline-flex items-center gap-2.5 px-6 py-3 min-h-[44px] voscomo-btn-primary text-xs font-semibold tracking-[0.16em] uppercase transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>Enquire About This</span>
              <ArrowUpRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* Cover Visual */}
      <section className="max-w-[1440px] mx-auto px-5 sm:px-10 py-10 sm:py-14">
        {project.imageUrl ? (
          <div className="relative bg-[#141414] border border-white/10 overflow-hidden">
            <button
              type="button"
              onClick={() => setLightboxIndex(0)}
              aria-label={`Inspect cover image for ${project.title}`}
              className="block w-full max-h-[78vh] overflow-hidden cursor-pointer"
            >
              <img
                src={project.imageUrl}
                alt={project.title}
                loading="eager"
                fetchPriority="high"
                decoding="async"
                className="w-full h-auto max-h-[78vh] object-contain mx-auto"
              />
            </button>
            <div className="absolute bottom-4 right-4">
              <a
                href={project.imageUrl}
                download={`${project.id}-cover.jpg`}
                className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] bg-[#0B0B0B]/90 hover:opacity-85 border border-white/25 text-white text-xs font-medium uppercase tracking-[0.14em] transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download</span>
              </a>
            </div>
          </div>
        ) : videos.length > 0 ? (
          <StoryVideoBlock url={videos[0]} title={project.title} />
        ) : null}
      </section>

      {/* Narrative, Creative Direction Notes & Selected Details */}
      <section className="max-w-[1440px] mx-auto px-5 sm:px-10 pb-16 sm:pb-20 border-b border-white/10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-7 space-y-10">
            <div>
              <p className="text-xs tracking-[0.22em] uppercase text-[var(--page-accent)]">
                Project Overview
              </p>
              <p className="mt-4 text-base sm:text-lg text-[#EAEAEA]/90 leading-relaxed">
                {project.description}
              </p>
            </div>

            {project.directionNotes && (
              <div className="pt-8 border-t border-white/10">
                <p className="text-xs tracking-[0.22em] uppercase text-white/55">
                  Creative Direction Notes
                </p>
                <p className="mt-3 text-sm sm:text-base text-[#EAEAEA]/80 leading-relaxed">
                  {project.directionNotes}
                </p>
              </div>
            )}

            {project.caseStudy && (
              <div className="pt-8 border-t border-white/10 grid grid-cols-1 sm:grid-cols-3 gap-6">
                <div>
                  <p className="text-[11px] font-mono uppercase tracking-[0.16em] text-[var(--page-accent)]">
                    Brief
                  </p>
                  <p className="mt-2 text-sm text-[#EAEAEA]/80 leading-relaxed">
                    {project.caseStudy.problem}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-mono uppercase tracking-[0.16em] text-[var(--page-accent)]">
                    Approach
                  </p>
                  <p className="mt-2 text-sm text-[#EAEAEA]/80 leading-relaxed">
                    {project.caseStudy.approach}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-mono uppercase tracking-[0.16em] text-[var(--page-accent)]">
                    Outcome
                  </p>
                  <p className="mt-2 text-sm text-[#EAEAEA]/80 leading-relaxed">
                    {project.caseStudy.result}
                  </p>
                </div>
              </div>
            )}
          </div>

          <aside className="lg:col-span-5 lg:border-l lg:border-white/10 lg:pl-10 space-y-6">
            <h2 className="text-xs tracking-[0.22em] uppercase text-white/55">
              Selected Details
            </h2>

            <dl className="divide-y divide-white/10 text-sm">
              <div className="py-3.5 flex justify-between gap-4">
                <dt className="text-white/50">Division</dt>
                <dd className="text-right font-medium">{divisionMeta.title}</dd>
              </div>
              <div className="py-3.5 flex justify-between gap-4">
                <dt className="text-white/50">Category</dt>
                <dd className="text-right">{project.category}</dd>
              </div>
              <div className="py-3.5 flex justify-between gap-4">
                <dt className="text-white/50">Year</dt>
                <dd className="text-right font-mono tabular-nums">{project.year}</dd>
              </div>
              {project.duration && (
                <div className="py-3.5 flex justify-between gap-4">
                  <dt className="text-white/50">Runtime</dt>
                  <dd className="text-right font-mono tabular-nums">{project.duration}</dd>
                </div>
              )}
              {project.client && (
                <div className="py-3.5 flex justify-between gap-4">
                  <dt className="text-white/50">Client</dt>
                  <dd className="text-right">{project.client}</dd>
                </div>
              )}
              {project.location && (
                <div className="py-3.5 flex justify-between gap-4">
                  <dt className="text-white/50">Location</dt>
                  <dd className="text-right">{project.location}</dd>
                </div>
              )}
              {project.services?.length > 0 && (
                <div className="py-3.5 flex justify-between gap-4">
                  <dt className="text-white/50 shrink-0">Scope</dt>
                  <dd className="text-right text-[#EAEAEA]/85">{project.services.join(', ')}</dd>
                </div>
              )}
              {project.deliverables && project.deliverables.length > 0 && (
                <div className="py-3.5 flex justify-between gap-4">
                  <dt className="text-white/50 shrink-0">Deliverables</dt>
                  <dd className="text-right text-[#EAEAEA]/85">
                    {project.deliverables.join(', ')}
                  </dd>
                </div>
              )}
              {project.cameraMeta && (
                <div className="py-3.5 flex justify-between gap-4">
                  <dt className="text-white/50 shrink-0">Capture</dt>
                  <dd className="text-right text-[#EAEAEA]/85">
                    {project.cameraMeta.camera} · {project.cameraMeta.lens}
                    <div className="text-xs font-mono text-white/55 mt-0.5">
                      {project.cameraMeta.settings}
                    </div>
                  </dd>
                </div>
              )}
            </dl>

            <div className="pt-4">
              <button
                type="button"
                onClick={() =>
                  openInquiryDrawer(
                    divisionMeta.inquiryService,
                    `Commission inquiry referencing: ${project.title}`,
                  )
                }
                className="w-full py-3.5 min-h-[46px] bg-white text-[#0B0B0B] hover:opacity-85 text-xs font-semibold tracking-[0.16em] uppercase transition-colors cursor-pointer"
              >
                Start a Similar Project
              </button>
            </div>
          </aside>
        </div>
      </section>

      {/* Embedded Videos (when cover is an image and videos exist, or multiple videos) */}
      {videos.length > 0 && (project.imageUrl || videos.length > 1) && (
        <section className="max-w-[1440px] mx-auto px-5 sm:px-10 py-14 sm:py-16 border-b border-white/10">
          <p className="text-xs tracking-[0.22em] uppercase text-[var(--page-accent)] mb-6">
            Featured Motion
          </p>
          <div className="space-y-8">
            {(project.imageUrl ? videos : videos.slice(1)).map((videoUrl, idx) => (
              <StoryVideoBlock
                key={`${project.id}-vid-${idx}`}
                url={videoUrl}
                poster={project.imageUrl || undefined}
                title={`${project.title} Video ${idx + 1}`}
              />
            ))}
          </div>
        </section>
      )}

      {/* Additional Photographs Grid */}
      {extraImages.length > 0 && (
        <section className="max-w-[1440px] mx-auto px-5 sm:px-10 py-14 sm:py-16 border-b border-white/10">
          <p className="text-xs tracking-[0.22em] uppercase text-[var(--page-accent)] mb-6">
            Additional Plates
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {extraImages.map((item, idx) => (
              <button
                key={`${item.url}-${idx}`}
                type="button"
                onClick={() => setLightboxIndex(idx + 1)}
                className="block w-full aspect-[16/10] bg-[#141414] border border-white/10 overflow-hidden group cursor-pointer"
              >
                <EditorialImage
                  src={item.url}
                  alt={item.title}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Related Stories */}
      {related.length > 0 && (
        <section className="max-w-[1440px] mx-auto px-5 sm:px-10 py-14 sm:py-16">
          <div className="flex items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs tracking-[0.22em] uppercase text-white/55">
                Continue Exploring
              </p>
              <h2 className="mt-2 font-display font-bold text-2xl sm:text-3xl">
                More from {divisionMeta.title}
              </h2>
            </div>
            <button
              type="button"
              onClick={() =>
                navigateToWork(
                  project.division === 'creativeDirection' ? 'all' : project.division,
                )
              }
              className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-[0.14em] uppercase text-[var(--page-accent)] hover:text-white transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>All Work</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {related.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => navigateToProject(item.id)}
                className="border border-white/15 bg-[#121214] overflow-hidden text-left group cursor-pointer flex flex-col"
              >
                <div className="aspect-[16/10] bg-[#141414] overflow-hidden w-full">
                  {item.imageUrl ? (
                    <EditorialImage
                      src={item.imageUrl}
                      alt={item.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-xs uppercase tracking-widest text-white/40">
                      VOSCOMO
                    </div>
                  )}
                </div>
                <div className="p-5">
                  <p className="text-[11px] font-mono uppercase tracking-[0.12em] text-white/55">
                    {item.category} · {item.year}
                  </p>
                  <h3 className="mt-2 font-display font-bold text-base text-white group-hover:text-[var(--page-accent)] transition-colors">
                    {item.title}
                  </h3>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Fullscreen Dark Lightbox */}
      {activeLightbox &&
        lightboxIndex !== null &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={activeLightbox.title}
            className="fixed inset-0 z-[90] bg-black/95 text-white flex flex-col justify-between p-4 sm:p-8"
            onClick={(e) => {
              if (e.target === e.currentTarget) setLightboxIndex(null);
            }}
          >
            <div className="flex items-center justify-between gap-4 pb-3 border-b border-white/10">
              <div className="text-xs tracking-[0.16em] uppercase text-white/75 tabular-nums truncate">
                {String(lightboxIndex + 1).padStart(2, '0')} /{' '}
                {String(galleryImages.length).padStart(2, '0')} · {activeLightbox.title}
              </div>
              <button
                type="button"
                onClick={() => setLightboxIndex(null)}
                aria-label="Close lightbox"
                className="w-11 h-11 shrink-0 border border-white/25 hover:border-[var(--page-accent)] flex items-center justify-center text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="my-4 flex-1 min-h-0 flex items-center justify-center overflow-hidden bg-[#141414]/60">
              <img
                src={activeLightbox.url}
                alt={activeLightbox.title}
                referrerPolicy="no-referrer"
                loading="eager"
                decoding="async"
                className="max-h-full max-w-full object-contain"
              />
            </div>

            <div className="border-t border-white/15 pt-4 flex flex-wrap items-center justify-end gap-2.5">
              <a
                href={activeLightbox.url}
                download={activeLightbox.filename}
                className="px-4 py-2.5 min-h-[44px] voscomo-btn-primary text-xs font-semibold uppercase tracking-[0.14em] inline-flex items-center gap-2 transition-colors"
              >
                <Download className="w-4 h-4 shrink-0" />
                <span>Download</span>
              </a>
              {galleryImages.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIndex(
                        (prev) =>
                          prev === null
                            ? null
                            : (prev - 1 + galleryImages.length) % galleryImages.length,
                      )
                    }
                    className="px-4 py-2.5 min-h-[44px] border border-white/25 hover:border-white text-xs uppercase tracking-wider cursor-pointer inline-flex items-center gap-1.5"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Prev</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIndex((prev) =>
                        prev === null ? null : (prev + 1) % galleryImages.length,
                      )
                    }
                    className="px-4 py-2.5 min-h-[44px] border border-white/25 hover:border-white text-xs uppercase tracking-wider cursor-pointer inline-flex items-center gap-1.5"
                  >
                    <span>Next</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </>
              )}
            </div>
          </div>,
          document.body,
        )}
    </article>
  );
};
