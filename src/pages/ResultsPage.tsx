import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import {
  RotateCcw,
  Home,
  CheckCircle2,
  XCircle,
  BookOpen,
  Clock,
  Award,
  RefreshCw,
} from 'lucide-react';
import { getBankMeta, getGradeInfo } from '../data/banks';
import { formatDurationAr } from '../utils/storage';
import { CircularScore } from '../components/CircularScore';
import { PageShell } from '../components/MotionWrap';
import type { AppRoute, QuizSession, SessionSummary } from '../types';

interface ResultsPageProps {
  session: QuizSession;
  summary: SessionSummary;
  animationsEnabled: boolean;
  onRetryMistakes: () => void;
  onRetryAll: () => void;
  onNavigate: (route: AppRoute) => void;
}

export const ResultsPage: React.FC<ResultsPageProps> = ({
  session,
  summary,
  animationsEnabled,
  onRetryMistakes,
  onRetryAll,
  onNavigate,
}) => {
  const grade = getGradeInfo(summary.percentage);

  useEffect(() => {
    if (animationsEnabled && summary.percentage >= 80) {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.4 },
        colors: ['#7C3AED', '#EC4899', '#3B82F6', '#10B981'],
        disableForReducedMotion: true,
      });
    }
  }, [animationsEnabled, summary.percentage, summary.id]);

  const mistakes = session.items.filter((item) => {
    const ch = session.answers[item.key];
    return ch === undefined || ch !== item.correctDisplayIndex;
  });

  const bankEntries = Object.entries(summary.byBank).map(([bId, stats]) => ({
    bank: getBankMeta(Number(bId)),
    ...stats,
    pct: Math.round((stats.correct / stats.total) * 100),
  }));

  return (
    <PageShell animationsEnabled={animationsEnabled} className="max-w-4xl mx-auto space-y-6 pb-28 md:pb-12">
      {/* Score Summary Card */}
      <section className="glass-strong rounded-4xl p-6 sm:p-10 text-center space-y-6 relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 inset-x-0 mx-auto w-96 h-48 bg-gradient-to-b from-violet-500/20 via-pink-500/15 to-transparent blur-3xl"
        />

        <div className="relative z-10 inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-bold border bg-white/70 dark:bg-slate-800/60 border-white/70 dark:border-white/10">
          <Award className="w-4 h-4 text-violet-600 dark:text-violet-400" />
          <span>{summary.titleAr}</span>
        </div>

        <div className="relative z-10 flex justify-center">
          <CircularScore
            percentage={summary.percentage}
            label={grade.labelAr}
            sublabel={`${summary.correct} من ${summary.total}`}
            animationsEnabled={animationsEnabled}
          />
        </div>

        <div className="relative z-10 flex justify-center">
          <span className={`inline-flex items-center gap-1.5 rounded-full px-5 py-1.5 text-sm font-extrabold border ${grade.badgeBg}`}>
            التقدير: {grade.labelAr}
          </span>
        </div>

        <div className="relative z-10 grid grid-cols-3 gap-3 max-w-md mx-auto">
          <div className="rounded-2xl bg-emerald-500/10 border border-emerald-500/25 p-3">
            <div className="text-2xl font-black text-emerald-700 dark:text-emerald-300 font-en" dir="ltr">
              {summary.correct}
            </div>
            <div className="text-xs font-bold text-emerald-700/80 dark:text-emerald-300/80">
              صحيح
            </div>
          </div>
          <div className="rounded-2xl bg-rose-500/10 border border-rose-500/25 p-3">
            <div className="text-2xl font-black text-rose-700 dark:text-rose-300 font-en" dir="ltr">
              {summary.wrong + summary.unanswered}
            </div>
            <div className="text-xs font-bold text-rose-700/80 dark:text-rose-300/80">
              خطأ / متروك
            </div>
          </div>
          <div className="rounded-2xl bg-blue-500/10 border border-blue-500/25 p-3">
            <div className="text-sm sm:text-base font-black text-blue-700 dark:text-blue-300 flex items-center justify-center gap-1 pt-1">
              <Clock className="w-4 h-4 shrink-0" />
              <span>{formatDurationAr(summary.durationUsedSeconds)}</span>
            </div>
            <div className="text-xs font-bold text-blue-700/80 dark:text-blue-300/80 mt-0.5">
              المدة
            </div>
          </div>
        </div>

        <div className="relative z-10 flex flex-wrap items-center justify-center gap-3 pt-2">
          {mistakes.length > 0 && (
            <button type="button" onClick={onRetryMistakes} className="btn-primary text-sm">
              <RotateCcw className="w-4 h-4" />
              <span>أعد حل الأخطاء فقط ({mistakes.length})</span>
            </button>
          )}
          <button type="button" onClick={onRetryAll} className="btn-secondary text-sm">
            <RefreshCw className="w-4 h-4 text-violet-600 dark:text-violet-400" />
            <span>إعادة المحاولة كاملة</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate({ page: 'home' })}
            className="btn-secondary text-sm"
          >
            <Home className="w-4 h-4" />
            <span>الرئيسية</span>
          </button>
        </div>
      </section>

      {/* Per-Bank Breakdown */}
      <section className="glass rounded-4xl p-6 sm:p-8 space-y-5">
        <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
          تحليل الأداء حسب البنك
        </h2>
        <div className="space-y-4">
          {bankEntries.map(({ bank, total, correct, pct }) => (
            <div key={bank.id} className="space-y-1.5">
              <div className="flex items-center justify-between text-sm font-bold">
                <span className="text-slate-800 dark:text-slate-100">{bank.titleAr}</span>
                <span className="font-en text-slate-600 dark:text-slate-300" dir="ltr">
                  {correct}/{total} ({pct}%)
                </span>
              </div>
              <div className="h-3 rounded-full bg-slate-200/80 dark:bg-slate-700/70 overflow-hidden">
                <div
                  className={`h-full rounded-full bg-gradient-to-l ${bank.barColor} transition-all duration-700`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Mistakes List */}
      <section className="space-y-4">
        <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
          {mistakes.length > 0
            ? `الأسئلة التي أخطأت فيها (${mistakes.length})`
            : 'عمل رائع! لم ترتكب أي خطأ في هذه الجلسة'}
        </h2>

        {mistakes.length === 0 ? (
          <div className="glass rounded-4xl p-8 text-center">
            <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto mb-3" />
            <p className="font-bold text-slate-800 dark:text-slate-100">
              أجبت عن جميع الأسئلة بشكل صحيح تماماً!
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {mistakes.map((item) => {
              const bank = getBankMeta(item.question.bank);
              const chosenDisplay = session.answers[item.key];
              const chosenOrigText =
                chosenDisplay !== undefined
                  ? item.question.options[item.optionOrder[chosenDisplay]]
                  : null;
              const correctText = item.question.options[item.question.correctIndex];

              return (
                <article key={item.key} className="glass rounded-3xl p-5 sm:p-6 space-y-4">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span
                      className={`rounded-xl px-2.5 py-1 text-xs font-bold font-en ${bank.softBg} ${bank.textAccent} border ${bank.borderAccent}`}
                      dir="ltr"
                    >
                      Bank {item.question.bank} · {item.question.id}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-rose-600 dark:text-rose-400">
                      <XCircle className="w-4 h-4" />
                      <span>{chosenOrigText ? 'إجابة خاطئة' : 'لم يُجب عنه'}</span>
                    </span>
                  </div>

                  <div dir="ltr" lang="en" className="font-en text-left space-y-3">
                    <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-relaxed">
                      {item.question.question}
                    </h3>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm">
                      <div className="rounded-2xl bg-rose-500/10 border border-rose-500/30 p-3">
                        <div className="text-[11px] font-bold text-rose-700 dark:text-rose-300 mb-1">
                          Your answer
                        </div>
                        <div className="font-medium text-rose-950 dark:text-rose-100">
                          {chosenOrigText ?? 'Unanswered'}
                        </div>
                      </div>
                      <div className="rounded-2xl bg-emerald-500/10 border border-emerald-500/30 p-3">
                        <div className="text-[11px] font-bold text-emerald-700 dark:text-emerald-300 mb-1">
                          Correct answer
                        </div>
                        <div className="font-medium text-emerald-950 dark:text-emerald-100">
                          {correctText}
                        </div>
                      </div>
                    </div>

                    <div className="rounded-2xl bg-white/60 dark:bg-slate-800/50 p-3.5 text-sm text-slate-700 dark:text-slate-200 leading-relaxed space-y-2">
                      <p>{item.question.explanation}</p>
                      <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-violet-700 dark:text-violet-300">
                        <BookOpen className="w-3.5 h-3.5 shrink-0" />
                        <span>{item.question.reference}</span>
                      </div>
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
