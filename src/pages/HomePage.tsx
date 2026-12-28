import React from 'react';
import { motion } from 'framer-motion';
import {
  Play,
  RotateCcw,
  CheckCircle2,
  BookOpen,
  Layers,
  Trophy,
  ArrowLeft,
  AlertCircle,
  Clock,
  GraduationCap,
} from 'lucide-react';
import { ALL_QUESTIONS, BANKS, getQuestionKey, getQuestionsByBank } from '../data/banks';
import { BankIcon } from '../components/BankIcon';
import { PageShell } from '../components/MotionWrap';
import type { AppRoute, PersistedState } from '../types';

interface HomePageProps {
  state: PersistedState;
  onNavigate: (route: AppRoute) => void;
  onStartAllStudy: () => void;
  onRetryAllMistakes: () => void;
  onDiscardSession: () => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  state,
  onNavigate,
  onStartAllStudy,
  onRetryAllMistakes,
  onDiscardSession,
}) => {
  const animations = state.settings.animations;

  // Overall mastery: percentage of the 160 questions whose latest attempt was correct
  const masteredCount = ALL_QUESTIONS.filter(
    (q) => state.questionStats[getQuestionKey(q)]?.lastCorrect === true
  ).length;
  const masteryPct = Math.round((masteredCount / ALL_QUESTIONS.length) * 100);

  const missedKeys = ALL_QUESTIONS.filter((q) => {
    const st = state.questionStats[getQuestionKey(q)];
    return st && !st.lastCorrect;
  });

  const activeSession = state.activeSession && !state.activeSession.submitted
    ? state.activeSession
    : null;
  const answeredInActive = activeSession
    ? Object.keys(activeSession.answers).length
    : 0;

  return (
    <PageShell animationsEnabled={animations} className="space-y-8 pb-28 md:pb-12">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-4xl glass-strong p-6 sm:p-8 md:p-12">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -left-24 w-72 h-72 rounded-full bg-gradient-to-br from-violet-500/30 via-pink-500/20 to-transparent blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -right-24 w-72 h-72 rounded-full bg-gradient-to-tl from-blue-500/30 via-cyan-400/20 to-transparent blur-3xl"
        />

        <div className="relative z-10 max-w-3xl">
          <div className="inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-bold bg-violet-500/10 dark:bg-violet-500/20 text-violet-700 dark:text-violet-300 border border-violet-500/25 mb-5">
            <GraduationCap className="w-4 h-4" />
            <span>جامعة طنطا — كلية الحاسبات والمعلومات</span>
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-black leading-[1.2] text-slate-900 dark:text-white">
            بنك الأسئلة التفاعلي لمقرر{' '}
            <span className="gradient-text font-en" dir="ltr">
              CS433
            </span>
          </h1>

          <p className="mt-4 text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
            منصة مراجعة وتدريب شاملة لمقرر{' '}
            <span className="font-en font-semibold text-slate-800 dark:text-slate-100" dir="ltr">
              Selected Topics in Artificial Intelligence
            </span>
            . تضم 160 سؤالاً مستخرجاً ومطابقاً حرفياً من بنوك الأسئلة الأربعة مع الشرح الإنجليزي ومراجع المحاضرات.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onStartAllStudy}
              className="btn-primary"
            >
              <Play className="w-5 h-5" />
              <span>ابدأ المذاكرة (Study)</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate({ page: 'library' })}
              className="btn-secondary"
            >
              <BookOpen className="w-5 h-5 text-violet-600 dark:text-violet-400" />
              <span>تصفح مكتبة الأسئلة</span>
            </button>
            {missedKeys.length > 0 && (
              <button
                type="button"
                onClick={onRetryAllMistakes}
                className="inline-flex items-center justify-center gap-2 rounded-2xl px-5 py-2.5 font-bold bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-500/30 hover:bg-rose-500/25 transition-all"
              >
                <RotateCcw className="w-4 h-4" />
                <span>راجع أخطاءك ({missedKeys.length})</span>
              </button>
            )}
          </div>
        </div>

        {/* Quick Stats Strip */}
        <div className="relative z-10 mt-9 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-3xl bg-white/70 dark:bg-slate-800/55 border border-white/70 dark:border-white/10 p-4 flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-violet-600 to-purple-500 text-white flex items-center justify-center shadow-md shadow-violet-500/20">
              <BookOpen className="w-6 h-6" />
            </div>
            <div>
              <div className="text-2xl font-black text-slate-900 dark:text-white font-en" dir="ltr">
                {ALL_QUESTIONS.length}
              </div>
              <div className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                سؤالاً معتمداً ومُتحققاً منه
              </div>
            </div>
          </div>

          <div className="rounded-3xl bg-white/70 dark:bg-slate-800/55 border border-white/70 dark:border-white/10 p-4 flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-pink-500 to-rose-500 text-white flex items-center justify-center shadow-md shadow-pink-500/20">
              <Layers className="w-6 h-6" />
            </div>
            <div>
              <div className="text-2xl font-black text-slate-900 dark:text-white font-en" dir="ltr">
                {BANKS.length}
              </div>
              <div className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                بنوك أسئلة (30 اختيار + 10 صح/خطأ)
              </div>
            </div>
          </div>

          <div className="rounded-3xl bg-white/70 dark:bg-slate-800/55 border border-white/70 dark:border-white/10 p-4 flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-600 to-cyan-500 text-white flex items-center justify-center shadow-md shadow-blue-500/20">
              <Trophy className="w-6 h-6" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-black text-slate-900 dark:text-white font-en" dir="ltr">
                  {masteryPct}%
                </span>
                <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  ({masteredCount}/{ALL_QUESTIONS.length})
                </span>
              </div>
              <div className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                نسبة الإتقان الكلية
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Continue Where You Left Off */}
      {activeSession && (
        <section
          aria-label="متابعة الجلسة المحفوظة"
          className="glass rounded-3xl p-5 sm:p-6 border-2 border-violet-500/30 flex flex-col md:flex-row md:items-center justify-between gap-4"
        >
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-500 text-white flex items-center justify-center shrink-0 shadow-md">
              <Clock className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                متابعة من حيث توقفت
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-0.5">
                {activeSession.titleAr} — وضع المذاكرة · أجبت عن{' '}
                <strong className="text-violet-700 dark:text-violet-300">
                  {answeredInActive}
                </strong>{' '}
                من {activeSession.items.length} سؤال
              </p>
              <div className="mt-2.5 w-full max-w-xs h-2 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-l from-emerald-500 to-teal-400 transition-all duration-500"
                  style={{
                    width: `${Math.round((answeredInActive / activeSession.items.length) * 100)}%`,
                  }}
                />
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate({ page: 'quiz' })}
              className="btn-primary px-5 py-2.5 text-sm"
            >
              <Play className="w-4 h-4" />
              <span>استكمال الجلسة</span>
            </button>
            <button
              type="button"
              onClick={onDiscardSession}
              className="btn-secondary px-4 py-2.5 text-sm text-rose-600 dark:text-rose-400"
            >
              <span>إنهاء</span>
            </button>
          </div>
        </section>
      )}

      {/* Banks Grid */}
      <section className="space-y-4">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">
              بنوك الأسئلة الأربعة
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              اختر البنك لتهيئة جلسة المذاكرة
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {BANKS.map((bank, idx) => {
            const bankQuestions = getQuestionsByBank(bank.id);
            const bankMastered = bankQuestions.filter(
              (q) => state.questionStats[getQuestionKey(q)]?.lastCorrect === true
            ).length;
            const bankAttempted = bankQuestions.filter(
              (q) => !!state.questionStats[getQuestionKey(q)]
            ).length;
            const bankPct = Math.round((bankMastered / bankQuestions.length) * 100);
            const mcqCount = bankQuestions.filter((q) => q.type === 'mcq').length;
            const tfCount = bankQuestions.filter((q) => q.type === 'tf').length;

            return (
              <motion.article
                key={bank.id}
                initial={animations ? { opacity: 0, y: 18 } : false}
                animate={{ opacity: 1, y: 0 }}
                transition={animations ? { delay: idx * 0.06, duration: 0.35 } : { duration: 0 }}
                className="group glass rounded-4xl p-6 flex flex-col justify-between gap-5 hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300"
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div
                      className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${bank.gradient} text-white flex items-center justify-center shadow-lg shrink-0 transition-transform duration-300 group-hover:scale-105`}
                    >
                      <BankIcon name={bank.iconName} className="w-7 h-7" />
                    </div>
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-bold border ${bank.softBg} ${bank.borderAccent} ${bank.textAccent}`}
                    >
                      {bank.weekLabel}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">
                      {bank.titleAr}
                    </h3>
                    <p
                      className="font-en text-xs font-semibold text-slate-500 dark:text-slate-400 mt-1 text-right"
                      dir="ltr"
                    >
                      {bank.titleEn}
                    </p>
                    <p className="text-sm text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">
                      {bank.subtitleAr}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
                    <span className="inline-flex items-center gap-1 rounded-xl bg-slate-100/80 dark:bg-slate-800/70 px-2.5 py-1">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                      {bankQuestions.length} سؤال
                    </span>
                    <span className="rounded-xl bg-slate-100/80 dark:bg-slate-800/70 px-2.5 py-1">
                      {mcqCount} اختيار من متعدد
                    </span>
                    <span className="rounded-xl bg-slate-100/80 dark:bg-slate-800/70 px-2.5 py-1">
                      {tfCount} صح / خطأ
                    </span>
                  </div>
                </div>

                <div className="space-y-3 pt-2 border-t border-slate-200/60 dark:border-white/10">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="text-slate-600 dark:text-slate-300">
                      نسبة الإتقان ({bankMastered}/{bankQuestions.length})
                    </span>
                    <span className={`font-en ${bank.textAccent}`} dir="ltr">
                      {bankPct}%
                    </span>
                  </div>
                  <div className="h-2.5 rounded-full bg-slate-200/80 dark:bg-slate-700/70 overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${bankPct}%` }}
                      transition={animations ? { duration: 0.7, delay: 0.1 + idx * 0.05 } : { duration: 0 }}
                      className={`h-full rounded-full bg-gradient-to-l ${bank.barColor}`}
                    />
                  </div>
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      {bankAttempted > 0
                        ? `تم التدريب على ${bankAttempted} سؤال`
                        : 'لم تبدأ هذا البنك بعد'}
                    </span>
                    <button
                      type="button"
                      onClick={() => onNavigate({ page: 'bank', bankId: bank.id })}
                      className={`inline-flex items-center gap-1.5 rounded-2xl px-4 py-2 text-sm font-bold text-white bg-gradient-to-l ${bank.gradient} shadow-md hover:brightness-110 active:scale-[0.98] transition-all`}
                    >
                      <span>ابدأ</span>
                      <ArrowLeft className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      </section>

      {/* Transparent data note about Arabic explanations */}
      <section className="glass rounded-3xl p-4 sm:p-5 flex items-start gap-3 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
        <AlertCircle className="w-5 h-5 text-blue-500 shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong className="text-slate-800 dark:text-slate-100">ملاحظة حول دقة البيانات:</strong>{' '}
          تم التحقق من مطابقة جميع الأسئلة الـ 160 (40 سؤالاً لكل بنك) مع مفاتيح الإجابة الرسمية دون أي تعارض (0 mismatches). ونظراً لأن طبقة النص العربي في ملفات الـ PDF الأصلية تحتوي على تشويه في الترميز، اعتمدنا الشرح الإنجليزي الأصلي حرفياً دون أي تأليف أو إعادة صياغة.
        </p>
      </section>
    </PageShell>
  );
};
