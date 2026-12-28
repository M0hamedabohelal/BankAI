import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpenCheck,
  Shuffle,
  Filter,
  Play,
  CheckCircle2,
  ListChecks,
  HelpCircle,
} from 'lucide-react';
import { getBankMeta, getQuestionKey, getQuestionsByBank } from '../data/banks';
import { BankIcon } from '../components/BankIcon';
import { PageShell } from '../components/MotionWrap';
import type {
  AppRoute,
  CountOption,
  PersistedState,
  QuizMode,
  TypeFilter,
} from '../types';

interface BankSetupPageProps {
  bankId: number;
  state: PersistedState;
  onNavigate: (route: AppRoute) => void;
  onStartQuiz: (config: {
    bankId: number;
    mode: QuizMode;
    count: CountOption;
    typeFilter: TypeFilter;
    shuffleQuestions: boolean;
    shuffleOptions: boolean;
  }) => void;
}

export const BankSetupPage: React.FC<BankSetupPageProps> = ({
  bankId,
  state,
  onNavigate,
  onStartQuiz,
}) => {
  const bank = getBankMeta(bankId);
  const allBankQuestions = useMemo(() => getQuestionsByBank(bankId), [bankId]);

  const [count, setCount] = useState<CountOption>('all');
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('all');
  const [shuffleQuestions, setShuffleQuestions] = useState<boolean>(
    state.settings.defaultShuffle
  );
  const [shuffleOptions, setShuffleOptions] = useState<boolean>(
    state.settings.defaultShuffle
  );

  const availableCount = useMemo(() => {
    if (typeFilter === 'all') return allBankQuestions.length;
    return allBankQuestions.filter((q) => q.type === typeFilter).length;
  }, [allBankQuestions, typeFilter]);

  const effectiveCount =
    count === 'all' ? availableCount : Math.min(count, availableCount);

  const masteredCount = allBankQuestions.filter(
    (q) => state.questionStats[getQuestionKey(q)]?.lastCorrect === true
  ).length;
  const bankPct = Math.round((masteredCount / allBankQuestions.length) * 100);

  const mcqCount = allBankQuestions.filter((q) => q.type === 'mcq').length;
  const tfCount = allBankQuestions.filter((q) => q.type === 'tf').length;

  return (
    <PageShell
      animationsEnabled={state.settings.animations}
      className="max-w-4xl mx-auto space-y-6 pb-28 md:pb-12"
    >
      <button
        type="button"
        onClick={() => onNavigate({ page: 'home' })}
        className="btn-secondary text-sm px-4 py-2"
      >
        <ArrowRight className="w-4 h-4" />
        <span>العودة إلى الرئيسية</span>
      </button>

      {/* Bank Header Card */}
      <section className="glass-strong rounded-4xl p-6 sm:p-8 relative overflow-hidden">
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute -top-20 -left-20 w-64 h-64 rounded-full bg-gradient-to-br ${bank.gradient} opacity-15 blur-3xl`}
        />
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center gap-5">
          <div
            className={`w-16 h-16 rounded-3xl bg-gradient-to-br ${bank.gradient} text-white flex items-center justify-center shadow-lg shrink-0`}
          >
            <BankIcon name={bank.iconName} className="w-8 h-8" />
          </div>
          <div className="flex-1">
            <span
              className={`inline-block rounded-full px-3 py-1 text-xs font-bold border ${bank.softBg} ${bank.borderAccent} ${bank.textAccent} mb-2`}
            >
              {bank.weekLabel}
            </span>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
              {bank.titleAr}
            </h1>
            <p
              className="font-en text-sm font-medium text-slate-500 dark:text-slate-400 mt-1 text-right"
              dir="ltr"
            >
              {bank.titleEn}
            </p>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-2">
              {bank.subtitleAr}
            </p>
          </div>
        </div>

        <div className="relative z-10 mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="rounded-2xl bg-white/70 dark:bg-slate-800/60 p-3 text-center border border-white/60 dark:border-white/10">
            <div className="text-xl font-black font-en text-slate-900 dark:text-white" dir="ltr">
              {allBankQuestions.length}
            </div>
            <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              إجمالي الأسئلة
            </div>
          </div>
          <div className="rounded-2xl bg-white/70 dark:bg-slate-800/60 p-3 text-center border border-white/60 dark:border-white/10">
            <div className="text-xl font-black font-en text-slate-900 dark:text-white" dir="ltr">
              {mcqCount}
            </div>
            <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              اختيار من متعدد
            </div>
          </div>
          <div className="rounded-2xl bg-white/70 dark:bg-slate-800/60 p-3 text-center border border-white/60 dark:border-white/10">
            <div className="text-xl font-black font-en text-slate-900 dark:text-white" dir="ltr">
              {tfCount}
            </div>
            <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              صح أو خطأ
            </div>
          </div>
          <div className="rounded-2xl bg-white/70 dark:bg-slate-800/60 p-3 text-center border border-white/60 dark:border-white/10">
            <div className={`text-xl font-black font-en ${bank.textAccent}`} dir="ltr">
              {bankPct}%
            </div>
            <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              إتقانك الحالي
            </div>
          </div>
        </div>
      </section>

      {/* Session Configuration */}
      <section className="glass rounded-4xl p-6 sm:p-8 space-y-7">
        <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
          إعدادات الجلسة
        </h2>

        {/* Mode Selection */}
        <div className="space-y-3">
          <label className="text-sm font-bold text-slate-700 dark:text-slate-200 block">
            اختر وضع التدريب
          </label>
          <div className="rounded-3xl p-5 text-right border-2 border-violet-600 bg-violet-500/10 dark:bg-violet-500/20 shadow-md flex items-start gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-violet-600 text-white flex items-center justify-center shrink-0">
              <BookOpenCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <span>وضع المذاكرة (Study)</span>
                <CheckCircle2 className="w-4 h-4 text-violet-600 dark:text-violet-400" />
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                تصحيح فوري بعد كل إجابة مع عرض الشرح الإنجليزي ومرجع المحاضرة بدون مؤقت.
              </p>
            </div>
          </div>
        </div>

        {/* Filter by Question Type */}
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-700 dark:text-slate-200">
            <Filter className="w-4 h-4 text-violet-600 dark:text-violet-400" />
            <span>نوع الأسئلة</span>
          </div>
          <div className="grid grid-cols-3 gap-2.5">
            {(
              [
                { value: 'all', label: 'الكل', icon: ListChecks, sub: `${allBankQuestions.length}` },
                { value: 'mcq', label: 'اختيار من متعدد', icon: HelpCircle, sub: `${mcqCount}` },
                { value: 'tf', label: 'صح أو خطأ', icon: CheckCircle2, sub: `${tfCount}` },
              ] as const
            ).map((opt) => {
              const Icon = opt.icon;
              const active = typeFilter === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setTypeFilter(opt.value)}
                  aria-pressed={active}
                  className={`rounded-2xl px-3 py-3 text-center border-2 transition-all font-bold text-xs sm:text-sm flex flex-col items-center gap-1 ${
                    active
                      ? 'border-blue-600 bg-blue-500/15 text-blue-700 dark:text-blue-300'
                      : 'border-white/60 dark:border-white/10 bg-white/50 dark:bg-slate-800/40 text-slate-700 dark:text-slate-200 hover:bg-white/80'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{opt.label}</span>
                  <span className="text-[11px] opacity-75 font-en" dir="ltr">
                    ({opt.sub})
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Question Count */}
        <div className="space-y-3">
          <label className="text-sm font-bold text-slate-700 dark:text-slate-200 block">
            عدد الأسئلة
          </label>
          <div className="grid grid-cols-4 gap-2.5">
            {([10, 20, 40, 'all'] as CountOption[]).map((opt) => {
              const active = count === opt;
              const label = opt === 'all' ? 'الكل' : `${opt}`;
              return (
                <button
                  key={String(opt)}
                  type="button"
                  onClick={() => setCount(opt)}
                  aria-pressed={active}
                  className={`rounded-2xl py-3 font-extrabold text-sm border-2 transition-transform active:scale-[0.98] ${
                    active
                      ? 'border-violet-600 bg-gradient-to-l from-violet-600 to-blue-600 text-white shadow-md'
                      : 'border-white/60 dark:border-white/10 bg-white/60 dark:bg-slate-800/50 text-slate-800 dark:text-slate-100 hover:bg-white/90'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Shuffle Toggles */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <button
            type="button"
            role="switch"
            aria-checked={shuffleQuestions}
            onClick={() => setShuffleQuestions((v) => !v)}
            className="rounded-2xl p-4 bg-white/60 dark:bg-slate-800/50 border border-white/60 dark:border-white/10 flex items-center justify-between gap-3 text-right"
          >
            <div className="flex items-center gap-3">
              <Shuffle className="w-5 h-5 text-violet-600 dark:text-violet-400" />
              <div>
                <div className="text-sm font-bold text-slate-900 dark:text-white">
                  خلط ترتيب الأسئلة
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  تقديم الأسئلة بترتيب عشوائي
                </div>
              </div>
            </div>
            <div
              className={`w-12 h-7 rounded-full p-1 transition-colors shrink-0 ${
                shuffleQuestions ? 'bg-violet-600' : 'bg-slate-300 dark:bg-slate-600'
              }`}
            >
              <div
                className={`w-5 h-5 rounded-full bg-white shadow transition-transform ${
                  shuffleQuestions ? '-translate-x-5' : 'translate-x-0'
                }`}
              />
            </div>
          </button>

          <button
            type="button"
            role="switch"
            aria-checked={shuffleOptions}
            onClick={() => setShuffleOptions((v) => !v)}
            className="rounded-2xl p-4 bg-white/60 dark:bg-slate-800/50 border border-white/60 dark:border-white/10 flex items-center justify-between gap-3 text-right"
          >
            <div className="flex items-center gap-3">
              <Shuffle className="w-5 h-5 text-pink-600 dark:text-pink-400" />
              <div>
                <div className="text-sm font-bold text-slate-900 dark:text-white">
                  خلط ترتيب الاختيارات
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  مع الحفاظ على الإجابة الصحيحة
                </div>
              </div>
            </div>
            <div
              className={`w-12 h-7 rounded-full p-1 transition-colors shrink-0 ${
                shuffleOptions ? 'bg-pink-600' : 'bg-slate-300 dark:bg-slate-600'
              }`}
            >
              <div
                className={`w-5 h-5 rounded-full bg-white shadow transition-transform ${
                  shuffleOptions ? '-translate-x-5' : 'translate-x-0'
                }`}
              />
            </div>
          </button>
        </div>

        {/* Summary & Start */}
        <div className="pt-4 border-t border-slate-200/70 dark:border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="text-sm text-slate-600 dark:text-slate-300">
            ستبدأ جلسة من{' '}
            <strong className="text-slate-900 dark:text-white">{effectiveCount} سؤال</strong>
          </div>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => onNavigate({ page: 'library', bankFilter: bankId })}
              className="btn-secondary text-sm"
            >
              تصفح أسئلة البنك
            </button>
            <button
              type="button"
              onClick={() =>
                onStartQuiz({
                  bankId,
                  mode: 'study',
                  count,
                  typeFilter,
                  shuffleQuestions,
                  shuffleOptions,
                })
              }
              className="btn-primary text-sm px-7 py-3"
            >
              <Play className="w-4 h-4" />
              <span>ابدأ الآن</span>
            </button>
          </div>
        </div>
      </section>
    </PageShell>
  );
};
