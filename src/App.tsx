import React, { useCallback, useEffect, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { ALL_QUESTIONS, getBankMeta, getQuestionKey, getQuestionsByBank } from './data/banks';
import {
  buildSession,
  createInitialState,
  evaluateSession,
  loadState,
  saveState,
} from './utils/storage';
import { Navbar } from './components/Navbar';
import { HomePage } from './pages/HomePage';
import { BankSetupPage } from './pages/BankSetupPage';
import { QuizPage } from './pages/QuizPage';
import { ResultsPage } from './pages/ResultsPage';
import { LibraryPage } from './pages/LibraryPage';
import { DashboardPage } from './pages/DashboardPage';
import { SettingsPage } from './pages/SettingsPage';
import type {
  AppRoute,
  AppSettings,
  CountOption,
  PersistedState,
  QuizMode,
  TypeFilter,
} from './types';

function routeToHash(route: AppRoute): string {
  switch (route.page) {
    case 'home':
      return '#/';
    case 'bank':
      return `#/bank/${route.bankId}`;
    case 'quiz':
      return '#/quiz';
    case 'results':
      return '#/results';
    case 'library':
      return '#/library';
    case 'dashboard':
      return '#/dashboard';
    case 'settings':
      return '#/settings';
  }
}

function hashToRoute(hash: string): AppRoute {
  const clean = hash.replace(/^#/, '') || '/';
  const bankMatch = clean.match(/^\/bank\/([1-4])$/);
  if (bankMatch) return { page: 'bank', bankId: Number(bankMatch[1]) };
  if (clean === '/quiz') return { page: 'quiz' };
  if (clean === '/results') return { page: 'results' };
  if (clean === '/library') return { page: 'library' };
  if (clean === '/dashboard') return { page: 'dashboard' };
  if (clean === '/settings') return { page: 'settings' };
  return { page: 'home' };
}

export default function App() {
  const [state, setState] = useState<PersistedState>(() => loadState());
  const [route, setRoute] = useState<AppRoute>(() =>
    hashToRoute(typeof window !== 'undefined' ? window.location.hash : '#/')
  );

  // Sync theme class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (state.settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.settings.theme]);

  // Persist to localStorage
  useEffect(() => {
    saveState(state);
  }, [state]);

  // Sync browser back/forward hash navigation
  useEffect(() => {
    const onHash = () => setRoute(hashToRoute(window.location.hash));
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const navigate = useCallback((next: AppRoute) => {
    setRoute(next);
    window.location.hash = routeToHash(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleUpdateSettings = useCallback((patch: Partial<AppSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  }, []);

  const handleStartQuiz = useCallback(
    (config: {
      bankId: number;
      mode: QuizMode;
      count: CountOption;
      typeFilter: TypeFilter;
      shuffleQuestions: boolean;
      shuffleOptions: boolean;
    }) => {
      const bank = getBankMeta(config.bankId);
      let pool = getQuestionsByBank(config.bankId);
      if (config.typeFilter !== 'all') {
        pool = pool.filter((q) => q.type === config.typeFilter);
      }
      const session = buildSession({
        titleAr: bank.titleAr,
        bankId: config.bankId,
        questions: pool,
        mode: config.mode,
        shuffleQuestions: config.shuffleQuestions,
        shuffleOptions: config.shuffleOptions,
      });
      if (config.count !== 'all' && session.items.length > config.count) {
        session.items = session.items.slice(0, config.count);
        session.durationSeconds = config.mode === 'exam' ? session.items.length * 60 : 0;
        session.remainingSeconds = session.durationSeconds;
      }
      setState((prev) => ({ ...prev, activeSession: session }));
      navigate({ page: 'quiz' });
    },
    [navigate]
  );

  const handleStartAllStudy = useCallback(() => {
    const session = buildSession({
      titleAr: 'مذاكرة شاملة لجميع البنوك (40 سؤالاً)',
      bankId: 'all',
      questions: ALL_QUESTIONS,
      mode: 'study',
      shuffleQuestions: true,
      shuffleOptions: state.settings.defaultShuffle,
    });
    session.items = session.items.slice(0, 40);
    setState((prev) => ({ ...prev, activeSession: session }));
    navigate({ page: 'quiz' });
  }, [navigate, state.settings.defaultShuffle]);

  const handleRetryAllMistakes = useCallback(() => {
    const pool = ALL_QUESTIONS.filter((q) => {
      const st = state.questionStats[getQuestionKey(q)];
      return st && !st.lastCorrect;
    });
    if (pool.length === 0) return;
    const session = buildSession({
      titleAr: `مراجعة الأخطاء (${pool.length} سؤالاً)`,
      bankId: 'mistakes',
      questions: pool,
      mode: 'study',
      shuffleQuestions: state.settings.defaultShuffle,
      shuffleOptions: state.settings.defaultShuffle,
    });
    setState((prev) => ({ ...prev, activeSession: session }));
    navigate({ page: 'quiz' });
  }, [navigate, state.questionStats, state.settings.defaultShuffle]);

  const handleAnswer = useCallback((itemKey: string, displayIndex: number) => {
    setState((prev) => {
      if (!prev.activeSession || prev.activeSession.submitted) return prev;
      const item = prev.activeSession.items.find((i) => i.key === itemKey);
      if (!item) return prev;
      const alreadyAnswered = prev.activeSession.answers[itemKey] !== undefined;
      if (prev.activeSession.mode === 'study' && alreadyAnswered) return prev;

      const updatedAnswers = {
        ...prev.activeSession.answers,
        [itemKey]: displayIndex,
      };
      return {
        ...prev,
        activeSession: {
          ...prev.activeSession,
          answers: updatedAnswers,
        },
      };
    });
  }, []);

  const handleToggleFlag = useCallback((itemKey: string) => {
    setState((prev) => {
      if (!prev.activeSession) return prev;
      const exists = prev.activeSession.flagged.includes(itemKey);
      const flagged = exists
        ? prev.activeSession.flagged.filter((k) => k !== itemKey)
        : [...prev.activeSession.flagged, itemKey];
      return {
        ...prev,
        activeSession: { ...prev.activeSession, flagged },
      };
    });
  }, []);

  const handleJump = useCallback((index: number) => {
    setState((prev) => {
      if (!prev.activeSession) return prev;
      const bounded = Math.max(0, Math.min(prev.activeSession.items.length - 1, index));
      return {
        ...prev,
        activeSession: { ...prev.activeSession, currentIndex: bounded },
      };
    });
  }, []);

  const handleTickTimer = useCallback((remainingSeconds: number) => {
    setState((prev) => {
      if (!prev.activeSession || prev.activeSession.submitted) return prev;
      return {
        ...prev,
        activeSession: { ...prev.activeSession, remainingSeconds },
      };
    });
  }, []);

  const handleSubmitSession = useCallback(() => {
    setState((prev) => {
      if (!prev.activeSession || prev.activeSession.submitted) return prev;
      const finished = {
        ...prev.activeSession,
        submitted: true,
        submittedAt: Date.now(),
      };
      const summary = evaluateSession(finished);

      // Update per-question stats
      const nextStats = { ...prev.questionStats };
      for (const item of finished.items) {
        const chosen = finished.answers[item.key];
        const isCorrect = chosen !== undefined && chosen === item.correctDisplayIndex;
        const old = nextStats[item.key] ?? {
          attempts: 0,
          correct: 0,
          wrong: 0,
          lastAnsweredAt: 0,
          lastCorrect: false,
        };
        nextStats[item.key] = {
          attempts: old.attempts + 1,
          correct: old.correct + (isCorrect ? 1 : 0),
          wrong: old.wrong + (isCorrect ? 0 : 1),
          lastAnsweredAt: Date.now(),
          lastCorrect: isCorrect,
        };
      }

      return {
        ...prev,
        activeSession: null,
        lastResult: { session: finished, summary },
        history: [summary, ...prev.history].slice(0, 50),
        questionStats: nextStats,
      };
    });
    navigate({ page: 'results' });
  }, [navigate]);

  const handleRetryMistakesFromResults = useCallback(() => {
    if (!state.lastResult) return;
    const { session } = state.lastResult;
    const wrongQuestions = session.items
      .filter((it) => {
        const ch = session.answers[it.key];
        return ch === undefined || ch !== it.correctDisplayIndex;
      })
      .map((it) => it.question);
    if (wrongQuestions.length === 0) return;

    const nextSession = buildSession({
      titleAr: `إعادة حل الأخطاء (${wrongQuestions.length} سؤالاً)`,
      bankId: 'mistakes',
      questions: wrongQuestions,
      mode: 'study',
      shuffleQuestions: state.settings.defaultShuffle,
      shuffleOptions: state.settings.defaultShuffle,
    });
    setState((prev) => ({ ...prev, activeSession: nextSession }));
    navigate({ page: 'quiz' });
  }, [navigate, state.lastResult, state.settings.defaultShuffle]);

  const handleRetryAllFromResults = useCallback(() => {
    if (!state.lastResult) return;
    const { session } = state.lastResult;
    const nextSession = buildSession({
      titleAr: session.titleAr,
      bankId: session.bankId,
      questions: session.items.map((i) => i.question),
      mode: session.mode,
      shuffleQuestions: session.shuffleQuestions,
      shuffleOptions: session.shuffleOptions,
    });
    setState((prev) => ({ ...prev, activeSession: nextSession }));
    navigate({ page: 'quiz' });
  }, [navigate, state.lastResult]);

  const handleDiscardSession = useCallback(() => {
    setState((prev) => ({ ...prev, activeSession: null }));
  }, []);

  const handleResetProgress = useCallback(() => {
    setState((prev) => {
      const fresh = createInitialState();
      return {
        ...fresh,
        settings: prev.settings,
      };
    });
  }, []);

  const hasActiveSession = !!(state.activeSession && !state.activeSession.submitted);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar
        route={route}
        onNavigate={navigate}
        theme={state.settings.theme}
        onToggleTheme={() =>
          handleUpdateSettings({
            theme: state.settings.theme === 'dark' ? 'light' : 'dark',
          })
        }
        hasActiveSession={hasActiveSession}
      />

      <main className="flex-1 px-4 pt-6 md:px-6">
        <div className="mx-auto max-w-6xl">
          <AnimatePresence mode="wait">
            {route.page === 'home' && (
              <HomePage
                key="home"
                state={state}
                onNavigate={navigate}
                onStartAllStudy={handleStartAllStudy}
                onRetryAllMistakes={handleRetryAllMistakes}
                onDiscardSession={handleDiscardSession}
              />
            )}

            {route.page === 'bank' && (
              <BankSetupPage
                key={`bank-${route.bankId}`}
                bankId={route.bankId}
                state={state}
                onNavigate={navigate}
                onStartQuiz={handleStartQuiz}
              />
            )}

            {route.page === 'quiz' &&
              (state.activeSession ? (
                <QuizPage
                  key={state.activeSession.id}
                  session={state.activeSession}
                  animationsEnabled={state.settings.animations}
                  onAnswer={handleAnswer}
                  onToggleFlag={handleToggleFlag}
                  onJump={handleJump}
                  onTickTimer={handleTickTimer}
                  onSubmit={handleSubmitSession}
                  onNavigate={navigate}
                />
              ) : (
                <HomePage
                  key="home-fallback"
                  state={state}
                  onNavigate={navigate}
                  onStartAllStudy={handleStartAllStudy}
                  onRetryAllMistakes={handleRetryAllMistakes}
                  onDiscardSession={handleDiscardSession}
                />
              ))}

            {route.page === 'results' &&
              (state.lastResult ? (
                <ResultsPage
                  key={state.lastResult.summary.id}
                  session={state.lastResult.session}
                  summary={state.lastResult.summary}
                  animationsEnabled={state.settings.animations}
                  onRetryMistakes={handleRetryMistakesFromResults}
                  onRetryAll={handleRetryAllFromResults}
                  onNavigate={navigate}
                />
              ) : (
                <DashboardPage
                  key="dashboard-fallback"
                  state={state}
                  onNavigate={navigate}
                  onRetryAllMistakes={handleRetryAllMistakes}
                />
              ))}

            {route.page === 'library' && (
              <LibraryPage
                key="library"
                state={state}
                initialBankFilter={route.bankFilter}
                initialMissedOnly={route.missedOnly}
              />
            )}

            {route.page === 'dashboard' && (
              <DashboardPage
                key="dashboard"
                state={state}
                onNavigate={navigate}
                onRetryAllMistakes={handleRetryAllMistakes}
              />
            )}

            {route.page === 'settings' && (
              <SettingsPage
                key="settings"
                state={state}
                onUpdateSettings={handleUpdateSettings}
                onResetProgress={handleResetProgress}
              />
            )}
          </AnimatePresence>
        </div>
      </main>

      <footer className="hidden md:block py-6 text-center text-xs font-medium text-slate-500 dark:text-slate-400">
        CS433 Interactive Question Bank — Selected Topics in Artificial Intelligence · Tanta University
      </footer>
    </div>
  );
}
