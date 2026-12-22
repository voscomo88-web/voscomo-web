import React, { useEffect, useState } from 'react';
import { RouterProvider, useVoscomoRouter } from './context/RouterContext';
import { StudioDataProvider } from './context/StudioDataContext';
import { IntroAudioProvider, useIntroAudio } from './context/IntroAudioContext';
import { StatueIntro } from './components/statue-intro/StatueIntro';
import { Navbar } from './components/navigation/Navbar';
import { Footer } from './components/footer/Footer';
import { InquiryDrawer } from './components/contact/InquiryDrawer';
import { VoscomoTransition } from './components/transitions/VoscomoTransition';
import { HomePage } from './pages/HomePage';
import { MotionPage } from './pages/MotionPage';
import { StillPage } from './pages/StillPage';
import { DesignPage } from './pages/DesignPage';
import { CreativeDirectionPage } from './pages/CreativeDirectionPage';
import { UniversePage } from './pages/UniversePage';
import { FashionPage } from './pages/FashionPage';
import { JournalPage } from './pages/JournalPage';
import { ContactPage } from './pages/ContactPage';
import { AdminPage } from './pages/AdminPage';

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
      {showIntro && <StatueIntro onComplete={() => setShowIntro(false)} />}

      <div className="min-h-screen flex flex-col bg-[#0B0B0B]">
        <Navbar />
        <main className="flex-1">
          <VoscomoTransition transitionKey={transitionKey} direction={direction}>
            {renderPage()}
          </VoscomoTransition>
        </main>
        <Footer
          onReplayIntro={() => {
            replayMusic();
            setShowIntro(true);
          }}
        />
      </div>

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
