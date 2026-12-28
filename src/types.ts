export type QuestionType = 'mcq' | 'tf';

export interface Question {
  bank: number;
  id: string;
  type: QuestionType;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  reference: string;
}

export interface BankMeta {
  id: number;
  slug: string;
  titleAr: string;
  titleEn: string;
  subtitleAr: string;
  weekLabel: string;
  sourceFile: string;
  gradient: string;
  softBg: string;
  borderAccent: string;
  textAccent: string;
  barColor: string;
  iconName: 'brain' | 'book' | 'compass' | 'layers';
}

export type QuizMode = 'study' | 'exam';
export type TypeFilter = 'all' | 'mcq' | 'tf';
export type CountOption = 10 | 20 | 40 | 'all';

export interface SessionItem {
  key: string; // e.g., "1:A1"
  question: Question;
  /** Shuffled option order mapping display index -> original option index */
  optionOrder: number[];
  /** Display index of the correct answer after shuffling */
  correctDisplayIndex: number;
}

export interface QuizSession {
  id: string;
  titleAr: string;
  bankId: number | 'all' | 'mistakes';
  mode: QuizMode;
  shuffleQuestions: boolean;
  shuffleOptions: boolean;
  items: SessionItem[];
  currentIndex: number;
  /** Map from item.key to chosen display index */
  answers: Record<string, number>;
  /** Keys flagged for review */
  flagged: string[];
  startedAt: number;
  /** Duration in seconds for Exam mode */
  durationSeconds: number;
  /** Remaining seconds persisted on refresh */
  remainingSeconds: number;
  submitted: boolean;
  submittedAt?: number;
}

export interface SessionSummary {
  id: string;
  titleAr: string;
  bankId: number | 'all' | 'mistakes';
  mode: QuizMode;
  total: number;
  correct: number;
  wrong: number;
  unanswered: number;
  percentage: number;
  completedAt: number;
  durationUsedSeconds: number;
  byBank: Record<number, { total: number; correct: number }>;
  mistakeKeys: string[];
}

export interface QuestionStat {
  attempts: number;
  correct: number;
  wrong: number;
  lastAnsweredAt: number;
  lastCorrect: boolean;
}

export interface AppSettings {
  theme: 'light' | 'dark';
  defaultShuffle: boolean;
  animations: boolean;
}

export interface PersistedState {
  settings: AppSettings;
  activeSession: QuizSession | null;
  lastResult: {
    session: QuizSession;
    summary: SessionSummary;
  } | null;
  history: SessionSummary[];
  questionStats: Record<string, QuestionStat>;
}

export type AppRoute =
  | { page: 'home' }
  | { page: 'bank'; bankId: number }
  | { page: 'quiz' }
  | { page: 'results' }
  | { page: 'library'; bankFilter?: number | 'all'; missedOnly?: boolean }
  | { page: 'dashboard' }
  | { page: 'settings' };
