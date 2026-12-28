import React, { Suspense, lazy, useEffect, useState } from 'react';
import { RouterProvider, useVoscomoRouter } from './context/RouterContext';
import { StudioDataProvider } from './context/StudioDataContext';
import { IntroAudioProvider, useIntroAudio } from './context/IntroAudioContext';
import { Navbar } from './components/navigation/Navbar';
import { MobileQuickBar } from './components/navigation/MobileQuickBar';
import { Footer } from './components/footer/Footer';
import { VoscomoTransition } from './components/transitions/VoscomoTransition';
import { DynamicColorAtmosphere } from './components/branding/DynamicColorAtmosphere';
import { HomePage } from './pages/HomePage';

const StatueIntro = lazy(() =>
  import('./components/statue-intro/StatueIntro').then((m) => ({ default: m.StatueIntro })),
);
const WorkPage = lazy(() =>
  import('./pages/WorkPage').then((m) => ({ default: m.WorkPage })),
);
const ProjectStoryPage = lazy(() =>
  import('./pages/ProjectStoryPage').then((m) => ({ default: m.ProjectStoryPage })),
);
const ColourSciencePage = lazy(() =>
  import('./pages/ColourSciencePage').then((m) => ({ default: m.ColourSciencePage })),
);
const AboutPage = lazy(() =>
  import('./pages/AboutPage').then((m) => ({ default: m.AboutPage })),
);
const MotionPage = lazy(() =>
  import('./pages/MotionPage').then((m) => ({ default: m.MotionPage })),
);
const StillPage = lazy(() =>
  import('./pages/StillPage').then((m) => ({ default: m.StillPage })),
);
const DesignPage = lazy(() =>
  import('./pages/DesignPage').then((m) => ({ default: m.DesignPage })),
);
const CreativeDirectionPage = lazy(() =>
  import('./pages/CreativeDirectionPage').then((m) => ({ default: m.CreativeDirectionPage })),
);
const UniversePage = lazy(() =>
  import('./pages/UniversePage').then((m) => ({ default: m.UniversePage })),
);
const FashionPage = lazy(() =>
  import('./pages/FashionPage').then((m) => ({ default: m.FashionPage })),
);
const JournalPage = lazy(() =>
  import('./pages/JournalPage').then((m) => ({ default: m.JournalPage })),
);
const ContactPage = lazy(() =>
  import('./pages/ContactPage').then((m) => ({ default: m.ContactPage })),
);
const AdminPage = lazy(() =>
  import('./pages/AdminPage').then((m) => ({ default: m.AdminPage })),
);

const IntroShellFallback: React.FC = () => (
  <div
    className="fixed inset-0 z-50 bg-[#020203] flex flex-col items-center justify-center px-6"
    data-testid="intro-3d-loader"
    aria-live="polite"
  >
    <span className="font-display font-extrabold uppercase text-white tracking-[0.26em] text-lg sm:text-xl">
      VOSCOMO
    </span>
    <div className="mt-5 w-36 sm:w-44 h-[2px] bg-white/15 overflow-hidden">
      <div className="voscomo-loader-bar h-full w-1/2 bg-white/80" />
    </div>
    <span className="mt-3 text-[10px] tracking-[0.22em] uppercase text-white/50">
      Loading 3D Experience
    </span>
  </div>
);

const RouteLoadingFallback: React.FC = () => (
  <div className="min-h-[60vh] bg-transparent flex flex-col items-center justify-center px-6">
    <div className="w-28 h-[2px] bg-white/15 overflow-hidden">
      <div className="voscomo-loader-bar h-full w-1/2 bg-white/75" />
    </div>
  </div>
);

function shouldSkipIntroOnLoad(): boolean {
  if (typeof window === 'undefined') return true;
  const params = new URLSearchParams(window.location.search);
  if (params.get('intro') === '1') return false;
  // Direct deep links into dedicated pages open immediately
  const path = window.location.pathname.replace(/\/+$/, '') || '/';
  return path !== '/' && path !== '/studio';
}

interface FlagshipShellProps {
  showIntro: boolean;
  setShowIntro: React.Dispatch<React.SetStateAction<boolean>>;
}

const FlagshipShell: React.FC<FlagshipShellProps> = ({ showIntro, setShowIntro }) => {
  const {
    route,
    projectStoryId,
    pageTheme,
    direction,
    transitionPhase,
    transitionKey,
    triggerEntranceWave,
  } = useVoscomoRouter();
  const { stop: stopMusic, replay: replayMusic } = useIntroAudio();

  useEffect(() => {
    document.body.dataset.voscomoState = showIntro ? 'intro' : 'studio';
    document.body.dataset.voscomoRoute = projectStoryId ? `/work/${projectStoryId}` : route;
  }, [showIntro, route, projectStoryId]);

  // Ensure intro soundtrack only plays while the intro experience is active
  useEffect(() => {
    if (!showIntro) {
      stopMusic();
    }
  }, [showIntro, route, projectStoryId, stopMusic]);

  const renderPage = () => {
    if (projectStoryId) {
      return <ProjectStoryPage projectId={projectStoryId} />;
    }
    switch (route) {
      case '/':
      case '/studio':
        return <HomePage />;
      case '/work':
        return <WorkPage />;
      case '/colour-science':
        return <ColourSciencePage />;
      case '/about':
        return <AboutPage />;
      case '/motion':
        return <MotionPage />;
      case '/still':
        return <StillPage />;
      case '/design':
        return <DesignPage />;
      case '/creative-direction':
        return <CreativeDirectionPage />;
      case '/universe':
        return <UniversePage />;
      case '/fashion':
        return <FashionPage />;
      case '/journal':
        return <JournalPage />;
      case '/contact':
        return <ContactPage />;
      case '/admin':
        return <AdminPage />;
      default:
        return <HomePage />;
    }
  };

  return (
    <>
      {showIntro && (
        <Suspense fallback={<IntroShellFallback />}>
          <StatueIntro
            onComplete={() => {
              stopMusic();
              window.scrollTo({ top: 0, behavior: 'auto' });
              triggerEntranceWave();
              setShowIntro(false);
            }}
          />
        </Suspense>
      )}

      <div className="relative min-h-screen flex flex-col bg-[#0B0B0B] text-white">
        <DynamicColorAtmosphere theme={pageTheme} />
        <Navbar />
        <main className="relative z-10 flex-1">
          <VoscomoTransition
            transitionKey={transitionKey}
            direction={direction}
            transitionPhase={transitionPhase}
            theme={pageTheme}
          >
            <Suspense fallback={<RouteLoadingFallback />}>{renderPage()}</Suspense>
          </VoscomoTransition>
        </main>
        <div className="relative z-10">
          <Footer
            onReplayIntro={() => {
              replayMusic();
              setShowIntro(true);
            }}
          />
        </div>
      </div>

      {!showIntro && <MobileQuickBar />}
    </>
  );
};

export default function App() {
  const [initialShowIntro] = useState<boolean>(() => !shouldSkipIntroOnLoad());
  const [showIntro, setShowIntro] = useState<boolean>(initialShowIntro);

  return (
    <StudioDataProvider>
      <RouterProvider>
        <IntroAudioProvider autoStartOnMount={initialShowIntro}>
          <FlagshipShell showIntro={showIntro} setShowIntro={setShowIntro} />
        </IntroAudioProvider>
      </RouterProvider>
    </StudioDataProvider>
  );
}
