import React, { Suspense, lazy, useEffect, useState } from 'react';
import { RouterProvider, useVoscomoRouter } from './context/RouterContext';
import { StudioDataProvider } from './context/StudioDataContext';
import { IntroAudioProvider, useIntroAudio } from './context/IntroAudioContext';
import { Navbar } from './components/navigation/Navbar';
import { MobileQuickBar } from './components/navigation/MobileQuickBar';
import { Footer } from './components/footer/Footer';
import { InquiryDrawer } from './components/contact/InquiryDrawer';
import { VoscomoTransition } from './components/transitions/VoscomoTransition';
import { HomePage } from './pages/HomePage';

const StatueIntro = lazy(() =>
  import('./components/statue-intro/StatueIntro').then((m) => ({ default: m.StatueIntro })),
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
const SchoolWorldPage = lazy(() =>
  import('./pages/SchoolWorldPage').then((m) => ({ default: m.SchoolWorldPage })),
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
      <div className="voscomo-loader-bar h-full w-1/2 bg-[#FF4D00]" />
    </div>
    <span className="mt-3 text-[10px] tracking-[0.22em] uppercase text-white/50">
      Loading 3D Experience
    </span>
  </div>
);

const RouteLoadingFallback: React.FC = () => (
  <div className="min-h-[60vh] bg-[#0B0B0B] flex flex-col items-center justify-center px-6">
    <div className="w-28 h-[2px] bg-white/15 overflow-hidden">
      <div className="voscomo-loader-bar h-full w-1/2 bg-[#FF4D00]" />
    </div>
  </div>
);

function shouldSkipIntroOnLoad(): boolean {
  if (typeof window === 'undefined') return true;
  const params = new URLSearchParams(window.location.search);
  if (params.get('intro') === '1') return false;
  if (params.get('autostart') === '1') return true;
  // Direct deep links into division pages bypass the intro immediately
  const path = window.location.pathname.replace(/\/+$/, '') || '/';
  if (path !== '/' && path !== '/studio') return true;
  try {
    return window.localStorage.getItem('voscomo_intro_seen') === '1';
  } catch {
    return false;
  }
}

interface FlagshipShellProps {
  showIntro: boolean;
  setShowIntro: React.Dispatch<React.SetStateAction<boolean>>;
}

const FlagshipShell: React.FC<FlagshipShellProps> = ({ showIntro, setShowIntro }) => {
  const { route, direction, transitionKey } = useVoscomoRouter();
  const { replay: replayMusic } = useIntroAudio();

  useEffect(() => {
    document.body.dataset.voscomoState = showIntro ? 'intro' : 'studio';
    document.body.dataset.voscomoRoute = route;
  }, [showIntro, route]);

  const renderPage = () => {
    switch (route) {
      case '/':
      case '/studio':
        return <HomePage />;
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
      case '/school-world':
        return <SchoolWorldPage />;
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
          <StatueIntro onComplete={() => setShowIntro(false)} />
        </Suspense>
      )}

      <div className="min-h-screen flex flex-col bg-[#0B0B0B]">
        <Navbar />
        <main className="flex-1">
          <VoscomoTransition transitionKey={transitionKey} direction={direction}>
            <Suspense fallback={<RouteLoadingFallback />}>{renderPage()}</Suspense>
          </VoscomoTransition>
        </main>
        <Footer
          onReplayIntro={() => {
            replayMusic();
            setShowIntro(true);
          }}
        />
      </div>

      {!showIntro && <MobileQuickBar />}
      <InquiryDrawer />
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
