import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { collection, limit, onSnapshot, orderBy, query, type Timestamp } from 'firebase/firestore';
import { portfolioData, type DivisionKey, type PortfolioProject } from '../data/portfolioData';
import { initialJournalEntries, type JournalEntry } from '../data/journal';
import {
  db,
  handleFirestoreError,
  isFirebaseConfigComplete,
  OperationType,
  testFirestoreConnection,
} from '../lib/firebase';
import {
  MEDIA_COLLECTION,
  mediaPostToPortfolioProject,
  sortMediaPostsNewestFirst,
  type MediaPost,
} from '../lib/mediaPosts';
import { isSafeGalleryStoragePath } from '../lib/security';
import { sanitizeHttpsMediaUrl, sanitizePlainText } from '../lib/validation';

interface StudioDataContextValue {
  projects: Record<DivisionKey, PortfolioProject[]>;
  curatedProjects: Record<DivisionKey, PortfolioProject[]>;
  mediaPosts: MediaPost[];
  journal: JournalEntry[];
  isLoading: boolean;
  isFirebaseReady: boolean;
  refreshContent: () => Promise<void>;
}

const StudioDataContext = createContext<StudioDataContextValue | null>(null);

function extractTimestampMs(rawCreatedAt: unknown, fallbackMs: unknown): number {
  if (rawCreatedAt && typeof (rawCreatedAt as Timestamp).toMillis === 'function') {
    return (rawCreatedAt as Timestamp).toMillis();
  }
  if (typeof fallbackMs === 'number' && Number.isFinite(fallbackMs)) {
    return fallbackMs;
  }
  return Date.now();
}

export const StudioDataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [curatedProjects, setCuratedProjects] =
    useState<Record<DivisionKey, PortfolioProject[]>>(portfolioData);
  const [mediaPosts, setMediaPosts] = useState<MediaPost[]>([]);
  const [journal, setJournal] = useState<JournalEntry[]>(initialJournalEntries);
  const [isLoading, setIsLoading] = useState(false);

  const isFirebaseReady = isFirebaseConfigComplete() && Boolean(db);

  const refreshContent = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/content');
      if (res.ok) {
        const data = (await res.json()) as {
          projects?: Record<DivisionKey, PortfolioProject[]>;
          journal?: JournalEntry[];
        };
        if (data.projects) setCuratedProjects(data.projects);
        if (data.journal) setJournal(data.journal);
      }
    } catch {
      // Keep local seed data if server unreachable
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshContent();
  }, [refreshContent]);

  useEffect(() => {
    if (!db) return;

    void testFirestoreConnection();

    const feedQuery = query(
      collection(db, MEDIA_COLLECTION),
      orderBy('createdAt', 'desc'),
      limit(50),
    );

    const unsubscribe = onSnapshot(
      feedQuery,
      (snapshot) => {
        const loaded: MediaPost[] = [];
        for (const docSnap of snapshot.docs) {
          const data = docSnap.data();
          if (data.published === false) continue;
          const safeMediaUrl = sanitizeHttpsMediaUrl(data.mediaUrl);
          if (!safeMediaUrl) continue;
          const mediaType = data.mediaType === 'video' ? 'video' : 'image';
          const division: DivisionKey =
            data.division === 'videography' ||
            data.division === 'photography' ||
            data.division === 'digitalDesign' ||
            data.division === 'creativeDirection'
              ? data.division
              : mediaType === 'video'
                ? 'videography'
                : 'photography';

          loaded.push({
            id: docSnap.id,
            mediaType,
            mediaUrl: safeMediaUrl,
            storagePath: isSafeGalleryStoragePath(data.storagePath) ? data.storagePath : '',
            caption: sanitizePlainText(data.caption, 1500),
            title: typeof data.title === 'string' ? sanitizePlainText(data.title, 140) || undefined : undefined,
            division,
            category: sanitizePlainText(data.category, 80),
            aspect:
              data.aspect === 'portrait' || data.aspect === 'square' || data.aspect === 'landscape'
                ? data.aspect
                : 'landscape',
            authorUid: typeof data.authorUid === 'string' ? data.authorUid.slice(0, 128) : '',
            createdAtMs: extractTimestampMs(data.createdAt, data.createdAtMs),
            published: data.published !== false,
          });
        }
        setMediaPosts(sortMediaPostsNewestFirst(loaded));
      },
      (error) => {
        const message = error?.message ?? '';
        if (message.toLowerCase().includes('permission')) {
          handleFirestoreError(error, OperationType.LIST, MEDIA_COLLECTION);
        } else {
          console.error('Firestore media feed listener error:', error);
        }
      },
    );

    return () => unsubscribe();
  }, []);

  // Merge newest-first Firestore uploads ahead of curated division catalogs
  const projects = useMemo<Record<DivisionKey, PortfolioProject[]>>(() => {
    if (mediaPosts.length === 0) return curatedProjects;

    const byDivision: Record<DivisionKey, PortfolioProject[]> = {
      videography: [],
      photography: [],
      digitalDesign: [],
      creativeDirection: [],
    };

    for (const post of mediaPosts) {
      byDivision[post.division].push(mediaPostToPortfolioProject(post));
    }

    return {
      videography: [...byDivision.videography, ...curatedProjects.videography],
      photography: [...byDivision.photography, ...curatedProjects.photography],
      digitalDesign: [...byDivision.digitalDesign, ...curatedProjects.digitalDesign],
      creativeDirection: [
        ...byDivision.creativeDirection,
        ...curatedProjects.creativeDirection,
      ],
    };
  }, [curatedProjects, mediaPosts]);

  return (
    <StudioDataContext.Provider
      value={{
        projects,
        curatedProjects,
        mediaPosts,
        journal,
        isLoading,
        isFirebaseReady,
        refreshContent,
      }}
    >
      {children}
    </StudioDataContext.Provider>
  );
};

export function useStudioData(): StudioDataContextValue {
  const ctx = useContext(StudioDataContext);
  if (!ctx) throw new Error('useStudioData must be used inside StudioDataProvider');
  return ctx;
}
