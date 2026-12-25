import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
} from 'react';
import { Route, Router, Switch, useLocation } from 'wouter';
import { useT } from '../i18n/index.ts';
import { ErrorBoundary, RouteErrorFallback } from './ErrorBoundary.tsx';
import { Footer } from './Footer.tsx';
import { useHashRoute } from './hashRoute.ts';
import { HomePage } from './home/HomePage.tsx';
import { NotFoundPage } from './pages/NotFoundPage.tsx';
import { Sidebar } from './Sidebar.tsx';
import { StorageNotice } from './StorageNotice.tsx';
import { useDocumentTitle } from './useDocumentTitle.ts';

const PlayPage = lazy(() => import('./pages/PlayPage.tsx').then((m) => ({ default: m.PlayPage })));
// Notation (VexFlow and its font) is only downloaded when the Read route is opened.
const ReadPage = lazy(() => import('./pages/ReadPage.tsx').then((m) => ({ default: m.ReadPage })));
const EarPage = lazy(() => import('./pages/EarPage.tsx').then((m) => ({ default: m.EarPage })));
const HarmonyPage = lazy(() =>
  import('./harmony/HarmonyPage.tsx').then((m) => ({ default: m.HarmonyPage })),
);
// A progression is practised as a piece: Verovio, loaded by the score itself.
const ProgressionPage = lazy(() =>
  import('./harmony/ProgressionPage.tsx').then((m) => ({ default: m.ProgressionPage })),
);
// Pieces load Verovio on their own, later still (ui/notation/verovio.ts).
const PiecesPage = lazy(() =>
  import('./pieces/PiecesPage.tsx').then((m) => ({ default: m.PiecesPage })),
);
const PiecePage = lazy(() =>
  import('./pieces/PiecePage.tsx').then((m) => ({ default: m.PiecePage })),
);
// Scales draw with Verovio too, loaded by the page itself.
const ScalesPage = lazy(() =>
  import('./scales/ScalesPage.tsx').then((m) => ({ default: m.ScalesPage })),
);
// The lessons load their own texts, per lesson and language (ui/learn/lessons/).
const LearnPage = lazy(() =>
  import('./learn/LearnPage.tsx').then((m) => ({ default: m.LearnPage })),
);
const LessonPage = lazy(() =>
  import('./learn/LessonPage.tsx').then((m) => ({ default: m.LessonPage })),
);
// The glossary loads its texts per group and language (ui/learn/terms/).
const TermsPage = lazy(() =>
  import('./learn/TermsPage.tsx').then((m) => ({ default: m.TermsPage })),
);
const TermPage = lazy(() => import('./learn/TermsPage.tsx').then((m) => ({ default: m.TermPage })));
const MetronomePage = lazy(() =>
  import('./metronome/MetronomePage.tsx').then((m) => ({ default: m.MetronomePage })),
);
const ProgressPage = lazy(() =>
  import('./pages/ProgressPage.tsx').then((m) => ({ default: m.ProgressPage })),
);
const SettingsPage = lazy(() =>
  import('./pages/SettingsPage.tsx').then((m) => ({ default: m.SettingsPage })),
);
const AboutPage = lazy(() =>
  import('./pages/AboutPage.tsx').then((m) => ({ default: m.AboutPage })),
);
// The first visit's two questions (docs/START.md): only whoever presses Start loads them.
const StartPage = lazy(() =>
  import('./start/StartPage.tsx').then((m) => ({ default: m.StartPage })),
);

// Assignments (docs/ASSIGNMENTS.md): the checklist's rules and the link's codec load with them.
const AssignmentsPage = lazy(() =>
  import('./assignments/AssignmentsPage.tsx').then((m) => ({ default: m.AssignmentsPage })),
);
const AssignmentPage = lazy(() =>
  import('./assignments/AssignmentPage.tsx').then((m) => ({ default: m.AssignmentPage })),
);
const AssignmentEditPage = lazy(() =>
  import('./assignments/AssignmentEditPage.tsx').then((m) => ({ default: m.AssignmentEditPage })),
);
const AssignmentOpenPage = lazy(() =>
  import('./assignments/AssignmentOpenPage.tsx').then((m) => ({ default: m.AssignmentOpenPage })),
);
// Quick jump searches pieces, lessons and glossary terms, so load it only when opened.
const QuickJump = lazy(() => import('./QuickJump.tsx'));

export function App() {
  return (
    <Router hook={useHashRoute}>
      <Shell />
    </Router>
  );
}

function Shell() {
  useDocumentTitle();
  const t = useT();
  const [location] = useLocation();
  const mainRef = useRef<HTMLElement>(null);
  const [jumpOpen, setJumpOpen] = useState(false);
  const [jumpMounted, setJumpMounted] = useState(false);

  const openJump = useCallback(() => {
    setJumpMounted(true);
    setJumpOpen(true);
  }, []);

  const resetJumpOnError = useCallback(() => {
    setJumpOpen(false);
    setJumpMounted(false);
  }, []);

  const skipToMain = useCallback((event: ReactMouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    const main = mainRef.current ?? document.getElementById('main');
    if (!main) return;
    main.focus();
    main.scrollIntoView?.({ block: 'start' });
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented) return;
      if (!(event.metaKey || event.ctrlKey) || event.altKey) return;
      if (event.key.toLowerCase() !== 'k') return;
      event.preventDefault();
      setJumpMounted(true);
      setJumpOpen((was) => !was);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <div className="shell">
      <a href="#main" className="skip-link" onClick={skipToMain}>
        {t('nav.skip')}
      </a>
      <Sidebar onOpenJump={openJump} />
      <div className="shell-page">
        <main className="main" id="main" ref={mainRef} tabIndex={-1}>
          <StorageNotice />
          <ErrorBoundary resetKey={location} fallback={<RouteErrorFallback />}>
            <Suspense fallback={null}>
              <Switch>
                <Route path="/" component={HomePage} />
                <Route path="/start" component={StartPage} />
                <Route path="/learn" component={LearnPage} />
                {/* Before a lesson's route, which would take "terms" for a lesson. */}
                <Route path="/learn/terms" component={TermsPage} />
                <Route path="/learn/terms/:slug">
                  {({ slug }) => <TermPage key={slug} slug={slug} />}
                </Route>
                <Route path="/learn/:slug">
                  {({ slug }) => <LessonPage key={slug} slug={slug} />}
                </Route>
                <Route path="/play" component={PlayPage} />
                <Route path="/read" component={ReadPage} />
                <Route path="/ear" component={EarPage} />
                <Route path="/harmony" component={HarmonyPage} />
                <Route path="/harmony/progressions/:progression/:key/:pattern">
                  {({ progression, key, pattern }) => (
                    <ProgressionPage
                      key={`${progression}/${key}/${pattern}`}
                      progression={progression}
                      keyName={key}
                      pattern={pattern}
                    />
                  )}
                </Route>
                <Route path="/scales" component={ScalesPage} />
                <Route path="/pieces" component={PiecesPage} />
                <Route path="/pieces/:id">{({ id }) => <PiecePage key={id} id={id} />}</Route>
                <Route path="/metronome" component={MetronomePage} />
                <Route path="/progress" component={ProgressPage} />
                <Route path="/assignments" component={AssignmentsPage} />
                <Route path="/assignments/new">{() => <AssignmentEditPage />}</Route>
                <Route path="/assignments/open/:data">
                  {({ data }) => <AssignmentOpenPage key={data} data={data} />}
                </Route>
                <Route path="/assignments/:id/edit">
                  {({ id }) => <AssignmentEditPage key={id} id={id} />}
                </Route>
                <Route path="/assignments/:id">
                  {({ id }) => <AssignmentPage key={id} id={id} />}
                </Route>
                <Route path="/settings" component={SettingsPage} />
                <Route path="/about" component={AboutPage} />
                <Route component={NotFoundPage} />
              </Switch>
            </Suspense>
          </ErrorBoundary>
        </main>
        <Footer />
      </div>
      <ErrorBoundary resetKey={location} fallback={null} onError={resetJumpOnError}>
        <Suspense fallback={null}>
          {jumpMounted && <QuickJump open={jumpOpen} onClose={() => setJumpOpen(false)} />}
        </Suspense>
      </ErrorBoundary>
    </div>
  );
}
