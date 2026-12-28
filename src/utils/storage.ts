import type {
  AppSettings,
  PersistedState,
  Question,
  QuizMode,
  QuizSession,
  SessionItem,
  SessionSummary,
} from '../types';
import { getQuestionKey } from '../data/banks';

const STORAGE_KEY = 'cs433_question_bank_state_v1';

export const DEFAULT_SETTINGS: AppSettings = {
  theme: 'light',
  defaultShuffle: true,
  animations: true,
};

export function createInitialState(): PersistedState {
  const prefersDark =
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-color-scheme: dark)').matches;
  return {
    settings: {
      ...DEFAULT_SETTINGS,
      theme: prefersDark ? 'dark' : 'light',
    },
    activeSession: null,
    lastResult: null,
    history: [],
    questionStats: {},
  };
}

function sanitizeSession(raw: unknown): QuizSession | null {
  if (!raw || typeof raw !== 'object') return null;
  const s = raw as Partial<QuizSession>;
  if (!Array.isArray(s.items) || s.items.length === 0) return null;
  const validItems = s.items.filter(
    (it) =>
      it &&
      typeof it.key === 'string' &&
      it.question &&
      Array.isArray(it.question.options) &&
      Array.isArray(it.optionOrder) &&
      typeof it.correctDisplayIndex === 'number'
  );
  if (validItems.length === 0) return null;
  const idx =
    typeof s.currentIndex === 'number'
      ? Math.max(0, Math.min(validItems.length - 1, s.currentIndex))
      : 0;
  return {
    id: typeof s.id === 'string' ? s.id : `sess_${Date.now()}`,
    titleAr: typeof s.titleAr === 'string' ? s.titleAr : 'جلسة محفوظة',
    bankId: s.bankId ?? 'all',
    mode: s.mode === 'exam' ? 'exam' : 'study',
    shuffleQuestions: Boolean(s.shuffleQuestions),
    shuffleOptions: Boolean(s.shuffleOptions),
    items: validItems,
    currentIndex: idx,
    answers: s.answers && typeof s.answers === 'object' ? s.answers : {},
    flagged: Array.isArray(s.flagged) ? s.flagged : [],
    startedAt: typeof s.startedAt === 'number' ? s.startedAt : Date.now(),
    durationSeconds: typeof s.durationSeconds === 'number' ? s.durationSeconds : 0,
    remainingSeconds: typeof s.remainingSeconds === 'number' ? Math.max(0, s.remainingSeconds) : 0,
    submitted: Boolean(s.submitted),
    submittedAt: typeof s.submittedAt === 'number' ? s.submittedAt : undefined,
  };
}

export function loadState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    const activeSession = sanitizeSession(parsed.activeSession);
    const lastResultSession = sanitizeSession(parsed.lastResult?.session);
    const lastResult =
      lastResultSession && parsed.lastResult?.summary
        ? { session: lastResultSession, summary: parsed.lastResult.summary }
        : null;
    return {
      settings: { ...DEFAULT_SETTINGS, ...(parsed.settings ?? {}) },
      activeSession,
      lastResult,
      history: Array.isArray(parsed.history) ? parsed.history : [],
      questionStats:
        parsed.questionStats && typeof parsed.questionStats === 'object'
          ? parsed.questionStats
          : {},
    };
  } catch {
    return createInitialState();
  }
}

export function saveState(state: PersistedState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function buildSession(params: {
  titleAr: string;
  bankId: number | 'all' | 'mistakes';
  questions: Question[];
  mode: QuizMode;
  shuffleQuestions: boolean;
  shuffleOptions: boolean;
}): QuizSession {
  const orderedQuestions = params.shuffleQuestions
    ? shuffleArray(params.questions)
    : [...params.questions];

  const items: SessionItem[] = orderedQuestions.map((q) => {
    const indices = q.options.map((_, i) => i);
    // Keep True/False in standard order (True first, False second) for clarity
    const shouldShuffleOpts = params.shuffleOptions && q.type === 'mcq';
    const optionOrder = shouldShuffleOpts ? shuffleArray(indices) : indices;
    const correctDisplayIndex = optionOrder.indexOf(q.correctIndex);
    return {
      key: getQuestionKey(q),
      question: q,
      optionOrder,
      correctDisplayIndex,
    };
  });

  const durationSeconds = 0; // Timer removed per user request

  return {
    id: `sess_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    titleAr: params.titleAr,
    bankId: params.bankId,
    mode: params.mode,
    shuffleQuestions: params.shuffleQuestions,
    shuffleOptions: params.shuffleOptions,
    items,
    currentIndex: 0,
    answers: {},
    flagged: [],
    startedAt: Date.now(),
    durationSeconds: 0,
    remainingSeconds: 0,
    submitted: false,
  };
}

export function evaluateSession(session: QuizSession): SessionSummary {
  let correct = 0;
  let wrong = 0;
  let unanswered = 0;
  const byBank: Record<number, { total: number; correct: number }> = {};
  const mistakeKeys: string[] = [];

  for (const item of session.items) {
    const b = item.question.bank;
    if (!byBank[b]) byBank[b] = { total: 0, correct: 0 };
    byBank[b].total += 1;

    const chosen = session.answers[item.key];
    if (chosen === undefined) {
      unanswered += 1;
      mistakeKeys.push(item.key);
    } else if (chosen === item.correctDisplayIndex) {
      correct += 1;
      byBank[b].correct += 1;
    } else {
      wrong += 1;
      mistakeKeys.push(item.key);
    }
  }

  const total = session.items.length;
  const percentage = total > 0 ? Math.round((correct / total) * 100) : 0;
  const durationUsedSeconds =
    session.mode === 'exam'
      ? Math.max(0, session.durationSeconds - session.remainingSeconds)
      : Math.max(1, Math.round((Date.now() - session.startedAt) / 1000));

  return {
    id: session.id,
    titleAr: session.titleAr,
    bankId: session.bankId,
    mode: session.mode,
    total,
    correct,
    wrong,
    unanswered,
    percentage,
    completedAt: Date.now(),
    durationUsedSeconds,
    byBank,
    mistakeKeys,
  };
}

export function formatTime(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function formatDurationAr(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  if (mins === 0) return `${secs} ثانية`;
  if (secs === 0) return `${mins} دقيقة`;
  return `${mins} د ${secs} ث`;
}
