import React from 'react';
import {
  Trophy,
  Target,
  History,
  AlertTriangle,
  RotateCcw,
  CheckCircle2,
  Clock,
  BookOpen,
} from 'lucide-react';
import {
  ALL_QUESTIONS,
  BANKS,
  getBankMeta,
  getGradeInfo,
  getQuestionKey,
  getQuestionsByBank,
} from '../data/banks';
import { formatDurationAr } from '../utils/storage';
import { PageShell } from '../components/MotionWrap';
import type { AppRoute, PersistedState } from '../types';

interface DashboardPageProps {
  state: PersistedState;
  onNavigate: (route: AppRoute) => void;
  onRetryAllMistakes: () => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  state,
  onNavigate,
  onRetryAllMistakes,
}) => {
  const totalAttempts = Object.values(state.questionStats).reduce(
    (s, q) => s + q.attempts,
    0
  );
  const totalCorrect = Object.values(state.questionStats).reduce(
    (s, q) => s + q.correct,
    0
  );
  const accuracyPct =
    totalAttempts > 0 ? Math.round((totalCorrect / totalAttempts) * 100) : 0;

  const masteredCount = ALL_QUESTIONS.filter(
    (q) => state.questionStats[getQuestionKey(q)]?.lastCorrect === true
  ).length;
  const masteryPct = Math.round((masteredCount / ALL_QUESTIONS.length) * 100);

  // Repeatedly missed questions sorted by wrong count descending
  const repeatedlyMissed = ALL_QUESTIONS.map((q) => ({
    q,
    stat: state.questionStats[getQuestionKey(q)],
  }))
    .filter((entry) => entry.stat && entry.stat.wrong > 0)
    .sort((a, b) => (b.stat?.wrong ?? 0) - (a.stat?.wrong ?? 0))
    .slice(0, 12);

  return (
    <PageShell
      animationsEnabled={state.settings.animations}
      className="max-w-5xl mx-auto space-y-6 pb-28 md:pb-12"
    >
      <section className="glass-strong rounded-4xl p-6 sm:p-8 space-y-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
            لوحة التقدم والإحصائيات
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
            تابع إتقانك عبر البنوك الأربعة، وسجل جلساتك، والأسئلة التي تتكرر فيها أخطاؤك
          </p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          <div className="rounded-3xl bg-white/70 dark:bg-slate-800/55 border border-white/70 dark:border-white/10 p-4">
            <Trophy className="w-6 h-6 text-violet-600 dark:text-violet-400 mb-2" />
            <div className="text-2xl font-black font-en text-slate-900 dark:text-white" dir="ltr">
              {masteryPct}%
            </div>
            <div className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              نسبة الإتقان ({masteredCount}/160)
            </div>
          </div>

          <div className="rounded-3xl bg-white/70 dark:bg-slate-800/55 border border-white/70 dark:border-white/10 p-4">
            <Target className="w-6 h-6 text-emerald-600 dark:text-emerald-400 mb-2" />
            <div className="text-2xl font-black font-en text-slate-900 dark:text-white" dir="ltr">
              {accuracyPct}%
            </div>
            <div className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              دقة الإجابات ({totalCorrect}/{totalAttempts})
            </div>
          </div>

          <div className="rounded-3xl bg-white/70 dark:bg-slate-800/55 border border-white/70 dark:border-white/10 p-4">
            <History className="w-6 h-6 text-blue-600 dark:text-blue-400 mb-2" />
            <div className="text-2xl font-black font-en text-slate-900 dark:text-white" dir="ltr">
              {state.history.length}
            </div>
            <div className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              جلسات مكتملة
            </div>
          </div>

          <div className="rounded-3xl bg-white/70 dark:bg-slate-800/55 border border-white/70 dark:border-white/10 p-4">
            <AlertTriangle className="w-6 h-6 text-rose-600 dark:text-rose-400 mb-2" />
            <div className="text-2xl font-black font-en text-slate-900 dark:text-white" dir="ltr">
              {repeatedlyMissed.length}
            </div>
            <div className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              أسئلة تحتاج مراجعة
            </div>
          </div>
        </div>
      </section>

      {/* Mastery per Bank */}
      <section className="glass rounded-4xl p-6 sm:p-8 space-y-5">
        <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
          الإتقان حسب كل بنك
        </h2>
        <div className="space-y-4">
          {BANKS.map((bank) => {
            const qs = getQuestionsByBank(bank.id);
            const mastered = qs.filter(
              (q) => state.questionStats[getQuestionKey(q)]?.lastCorrect === true
            ).length;
            const attempted = qs.filter(
              (q) => !!state.questionStats[getQuestionKey(q)]
            ).length;
            const pct = Math.round((mastered / qs.length) * 100);
            return (
              <div key={bank.id} className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2 text-sm font-bold">
                  <button
                    type="button"
                    onClick={() => onNavigate({ page: 'bank', bankId: bank.id })}
                    className="text-slate-800 dark:text-slate-100 hover:text-violet-600 dark:hover:text-violet-400 transition-colors text-right"
                  >
                    {bank.titleAr}
                  </button>
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    متقن {mastered}/{qs.length} · تم حله {attempted}/{qs.length} ·{' '}
                    <span className={`font-en font-extrabold ${bank.textAccent}`} dir="ltr">
                      {pct}%
                    </span>
                  </span>
                </div>
                <div className="h-3 rounded-full bg-slate-200/80 dark:bg-slate-700/70 overflow-hidden">
                  <div
                    className={`h-full rounded-full bg-gradient-to-l ${bank.barColor} transition-all duration-700`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Recent Sessions */}
      <section className="glass rounded-4xl p-6 sm:p-8 space-y-5">
        <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
          أحدث الجلسات
        </h2>
        {state.history.length === 0 ? (
          <div className="rounded-3xl bg-white/50 dark:bg-slate-800/40 p-8 text-center space-y-3">
            <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
              لم تكمل أي جلسة بعد. ابدأ بأحد البنوك لتسجيل نتائجك هنا.
            </p>
            <button
              type="button"
              onClick={() => onNavigate({ page: 'home' })}
              className="btn-primary text-sm"
            >
              تصفح البنوك
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {state.history.slice(0, 10).map((s) => {
              const grade = getGradeInfo(s.percentage);
              return (
                <div
                  key={s.id}
                  className="rounded-2xl bg-white/65 dark:bg-slate-800/50 border border-white/60 dark:border-white/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <div className="font-bold text-slate-900 dark:text-white text-sm sm:text-base">
                      {s.titleAr}
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-2.5 text-xs text-slate-500 dark:text-slate-400">
                      <span>{s.mode === 'exam' ? 'وضع الاختبار' : 'وضع المذاكرة'}</span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        {formatDurationAr(s.durationUsedSeconds)}
                      </span>
                      <span>
                        {new Date(s.completedAt).toLocaleDateString('ar-EG', {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`rounded-full px-3 py-1 text-xs font-bold border ${grade.badgeBg}`}>
                      {grade.labelAr}
                    </span>
                    <div className="text-left font-en" dir="ltr">
                      <div className="text-lg font-black text-slate-900 dark:text-white leading-none">
                        {s.percentage}%
                      </div>
                      <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                        {s.correct}/{s.total}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Frequently Missed Questions */}
      <section className="glass rounded-4xl p-6 sm:p-8 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
            الأسئلة التي يتكرر فيها الخطأ
          </h2>
          {repeatedlyMissed.length > 0 && (
            <button
              type="button"
              onClick={onRetryAllMistakes}
              className="btn-primary text-xs sm:text-sm px-4 py-2"
            >
              <RotateCcw className="w-4 h-4" />
              <span>تدرّب على الأخطاء الآن</span>
            </button>
          )}
        </div>

        {repeatedlyMissed.length === 0 ? (
          <div className="rounded-3xl bg-white/50 dark:bg-slate-800/40 p-6 text-center flex items-center justify-center gap-2 text-sm font-semibold text-emerald-700 dark:text-emerald-300">
            <CheckCircle2 className="w-5 h-5" />
            <span>لا توجد أخطاء متكررة مسجلة حالياً!</span>
          </div>
        ) : (
          <div className="space-y-3">
            {repeatedlyMissed.map(({ q, stat }) => {
              const bank = getBankMeta(q.bank);
              return (
                <article
                  key={getQuestionKey(q)}
                  className="rounded-2xl bg-white/65 dark:bg-slate-800/50 border border-white/60 dark:border-white/10 p-4 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span
                      className={`rounded-lg px-2 py-0.5 text-[11px] font-bold font-en ${bank.softBg} ${bank.textAccent}`}
                      dir="ltr"
                    >
                      Bank {q.bank} · {q.id}
                    </span>
                    <span className="rounded-lg px-2 py-0.5 text-[11px] font-bold bg-rose-500/15 text-rose-700 dark:text-rose-300">
                      عدد الأخطاء: {stat?.wrong ?? 0}
                    </span>
                  </div>
                  <div dir="ltr" lang="en" className="font-en text-left space-y-1.5">
                    <p className="text-sm font-bold text-slate-900 dark:text-white">
                      {q.question}
                    </p>
                    <p className="text-xs text-emerald-700 dark:text-emerald-300 font-semibold">
                      Correct: {q.options[q.correctIndex]}
                    </p>
                    <div className="inline-flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400">
                      <BookOpen className="w-3 h-3" />
                      <span>{q.reference}</span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </PageShell>
  );
};
