import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import {
  getProjectStoryId,
  getProjectStoryPath,
  normalizeAppPath,
  normalizeRoute,
  resolveTransitionDirection,
  VOSCOMO_ROUTES,
  type TransitionDirection,
  type VoscomoRoute,
} from '../lib/navigation';
import { resolvePageColorTheme, type PageColorTheme } from '../lib/pageThemes';
import type { ServiceInquiryType } from '../lib/contact';

export type WorkFilterKey = 'all' | 'videography' | 'photography' | 'digitalDesign';

interface RouterContextValue {
  route: VoscomoRoute;
  pathname: string;
  projectStoryId: string | null;
  pageTheme: PageColorTheme;
  workFilter: WorkFilterKey;
  setWorkFilter: (filter: WorkFilterKey) => void;
  direction: TransitionDirection;
  transitionKey: number;
  navigate: (to: VoscomoRoute) => void;
  navigateToWork: (filter?: WorkFilterKey) => void;
  navigateToProject: (projectId: string) => void;
  navigateToSection: (sectionId: string) => void;
  inquiryOpen: boolean;
  inquiryService: ServiceInquiryType;
  inquiryContextNote: string;
  openInquiryDrawer: (service?: ServiceInquiryType, contextNote?: string) => void;
  closeInquiryDrawer: () => void;
}

const RouterContext = createContext<RouterContextValue | null>(null);

export const RouterProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [pathname, setPathname] = useState<string>(() =>
    typeof window !== 'undefined' ? normalizeAppPath(window.location.pathname) : '/studio',
  );
  const [workFilter, setWorkFilter] = useState<WorkFilterKey>('all');
  const [direction, setDirection] = useState<TransitionDirection>('none');
  const [transitionKey, setTransitionKey] = useState(0);
  const [inquiryOpen, setInquiryOpen] = useState(false);
  const [inquiryService, setInquiryService] = useState<ServiceInquiryType>('general');
  const [inquiryContextNote, setInquiryContextNote] = useState('');
  const pathnameRef = useRef(pathname);
  pathnameRef.current = pathname;

  const route = normalizeRoute(pathname);
  const projectStoryId = getProjectStoryId(pathname);
  const pageTheme = resolvePageColorTheme(route, projectStoryId);

  // Sync dynamic page color palette CSS custom properties globally on route change
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--page-accent', pageTheme.accent);
    root.style.setProperty('--page-accent-2', pageTheme.accent2);
    root.style.setProperty('--page-accent-3', pageTheme.accent3);
    root.style.setProperty('--page-glow-1', pageTheme.glow1);
    root.style.setProperty('--page-glow-2', pageTheme.glow2);
    root.style.setProperty('--page-glow-3', pageTheme.glow3);
    root.style.setProperty('--page-gradient', pageTheme.gradient);
  }, [pageTheme]);

  useEffect(() => {
    const meta = VOSCOMO_ROUTES[route];
    if (!meta) return;

    // ProjectStoryPage updates document.title and description once project resolves
    if (!projectStoryId) {
      document.title = meta.title;
    }

    const canonicalPath = projectStoryId ? pathname : route === '/' ? '/' : route;
    const canonicalUrl = `${window.location.origin}${canonicalPath}`;

    const setMetaTag = (attr: 'name' | 'property', key: string, value: string) => {
      let el = document.head.querySelector(`meta[${attr}="${key}"]`);
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attr, key);
        document.head.appendChild(el);
      }
      el.setAttribute('content', value);
    };

    if (!projectStoryId) {
      setMetaTag('name', 'description', meta.description);
      setMetaTag('property', 'og:title', meta.title);
      setMetaTag('property', 'og:description', meta.description);
      setMetaTag('name', 'twitter:title', meta.title);
      setMetaTag('name', 'twitter:description', meta.description);
    }

    setMetaTag(
      'name',
      'robots',
      meta.robots === 'index, follow'
        ? 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'
        : meta.robots,
    );
    setMetaTag('property', 'og:url', canonicalUrl);

    let canonical = document.head.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', canonicalUrl);
  }, [route, pathname, projectStoryId]);

  useEffect(() => {
    const handlePopState = () => {
      const next = normalizeAppPath(window.location.pathname);
      const dir = resolveTransitionDirection(pathnameRef.current, next);
      setDirection(dir);
      setTransitionKey((k) => k + 1);
      setPathname(next);
      if (!window.location.hash) {
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
    };
    window.addEventListener('popstate', handlePopState);
    const initialRoute = normalizeRoute(pathnameRef.current);
    if (window.location.hash && (initialRoute === '/' || initialRoute === '/studio')) {
      const targetId = window.location.hash.replace(/^#/, '');
      window.setTimeout(() => {
        document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 150);
    }
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const pushAppPath = useCallback((rawTarget: string) => {
    const target = normalizeAppPath(rawTarget);
    const current = pathnameRef.current;
    if (target === current) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    const dir = resolveTransitionDirection(current, target);
    window.history.pushState({ route: target }, '', target);
    setDirection(dir);
    setTransitionKey((k) => k + 1);
    setPathname(target);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const navigate = useCallback(
    (to: VoscomoRoute) => {
      pushAppPath(to);
    },
    [pushAppPath],
  );

  const navigateToWork = useCallback(
    (filter: WorkFilterKey = 'all') => {
      setWorkFilter(filter);
      pushAppPath('/work');
    },
    [pushAppPath],
  );

  const navigateToProject = useCallback(
    (id: string) => {
      pushAppPath(getProjectStoryPath(id));
    },
    [pushAppPath],
  );

  const navigateToSection = useCallback(
    (sectionId: string) => {
      const cleanId = sectionId.replace(/^#/, '');
      // Route primary flagship sections to their own dedicated full pages
      if (cleanId === 'colour-science' || cleanId === 'color-science') {
        pushAppPath('/colour-science');
        return;
      }
      if (cleanId === 'about' || cleanId === 'philosophy') {
        pushAppPath('/about');
        return;
      }
      if (cleanId === 'contact') {
        pushAppPath('/contact');
        return;
      }
      if (cleanId === 'work') {
        pushAppPath('/work');
        return;
      }

      const scrollToTarget = () => {
        const targetEl = document.getElementById(cleanId);
        if (targetEl) {
          targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
          return true;
        }
        return false;
      };

      const currentRoute = normalizeRoute(pathnameRef.current);
      if (currentRoute === '/' || currentRoute === '/studio') {
        if (!scrollToTarget()) {
          window.setTimeout(scrollToTarget, 120);
        }
        if (window.location.hash !== `#${cleanId}`) {
          window.history.replaceState({ route: currentRoute }, '', `${currentRoute}#${cleanId}`);
        }
        return;
      }

      const dir = resolveTransitionDirection(pathnameRef.current, '/');
      window.history.pushState({ route: '/' }, '', `/#${cleanId}`);
      setDirection(dir);
      setTransitionKey((k) => k + 1);
      setPathname('/');

      let attempts = 0;
      const tryScroll = () => {
        if (scrollToTarget() || attempts >= 10) return;
        attempts += 1;
        window.setTimeout(tryScroll, 80);
      };
      window.setTimeout(tryScroll, 80);
    },
    [pushAppPath],
  );

  // Navigate directly to the dedicated full /contact page instead of opening a side drawer
  const openInquiryDrawer = useCallback(
    (service: ServiceInquiryType = 'general', contextNote = '') => {
      setInquiryService(service);
      setInquiryContextNote(contextNote);
      setInquiryOpen(false);
      pushAppPath('/contact');
    },
    [pushAppPath],
  );

  const closeInquiryDrawer = useCallback(() => {
    setInquiryOpen(false);
  }, []);

  return (
    <RouterContext.Provider
      value={{
        route,
        pathname,
        projectStoryId,
        pageTheme,
        workFilter,
        setWorkFilter,
        direction,
        transitionKey,
        navigate,
        navigateToWork,
        navigateToProject,
        navigateToSection,
        inquiryOpen,
        inquiryService,
        inquiryContextNote,
        openInquiryDrawer,
        closeInquiryDrawer,
      }}
    >
      {children}
    </RouterContext.Provider>
  );
};

export function useVoscomoRouter(): RouterContextValue {
  const ctx = useContext(RouterContext);
  if (!ctx) throw new Error('useVoscomoRouter must be used inside RouterProvider');
  return ctx;
}
