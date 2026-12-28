import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import {
  CheckCircle2,
  XCircle,
  Flag,
  ChevronRight,
  ChevronLeft,
  Clock,
  Map,
  Send,
  BookOpen,
  Keyboard,
  X,
} from 'lucide-react';
import { getBankMeta } from '../data/banks';
import { formatTime } from '../utils/storage';
import { PageShell } from '../components/MotionWrap';
import type { AppRoute, QuizSession } from '../types';

interface QuizPageProps {
  session: QuizSession;
  animationsEnabled: boolean;
  onAnswer: (itemKey: string, displayIndex: number) => void;
  onToggleFlag: (itemKey: string) => void;
  onJump: (index: number) => void;
  onTickTimer: (remainingSeconds: number) => void;
  onSubmit: () => void;
  onNavigate: (route: AppRoute) => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

export const QuizPage: React.FC<QuizPageProps> = ({
  session,
  animationsEnabled,
  onAnswer,
  onToggleFlag,
  onJump,
  onTickTimer,
  onSubmit,
  onNavigate,
}) => {
  const [mapOpen, setMapOpen] = useState(false);
  const [confirmSubmit, setConfirmSubmit] = useState(false);
  const autoSubmittedRef = useRef(false);

  const item = session.items[session.currentIndex];
  const bankMeta = getBankMeta(item.question.bank);
  const chosenDisplayIndex = session.answers[item.key];
  const isAnswered = chosenDisplayIndex !== undefined;
  const isFlagged = session.flagged.includes(item.key);
  const isStudy = session.mode === 'study';
  const showCorrection = isStudy && isAnswered;
  const isLast = session.currentIndex === session.items.length - 1;

  // Counters
  const answeredCount = Object.keys(session.answers).length;
  const correctCount = session.items.reduce((acc, it) => {
    const ch = session.answers[it.key];
    return acc + (ch !== undefined && ch === it.correctDisplayIndex ? 1 : 0);
  }, 0);
  const wrongCount = answeredCount - correctCount;
  const progressPct = Math.round(((session.currentIndex + 1) / session.items.length) * 100);

  // Countdown timer disabled per user request
  /*
  useEffect(() => {
    if (session.mode !== 'exam' || session.submitted) return;
    if (session.remainingSeconds <= 0) {
      if (!autoSubmittedRef.current) {
        autoSubmittedRef.current = true;
        onSubmit();
      }
      return;
    }
    const timer = window.setInterval(() => {
      onTickTimer(Math.max(0, session.remainingSeconds - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [session.mode, session.remainingSeconds, session.submitted, onSubmit, onTickTimer]);
  */

  // Keyboard shortcuts: 1-4 choose, Enter next, ArrowLeft/ArrowRight navigate, F flag
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (confirmSubmit) {
        if (e.key === 'Escape') setConfirmSubmit(false);
        return;
      }

      if (e.key >= '1' && e.key <= '4') {
        const idx = Number(e.key) - 1;
        if (idx < item.optionOrder.length) {
          if (isStudy && isAnswered) return;
          e.preventDefault();
          handleSelectOption(idx);
        }
      } else if (e.key === 'Enter') {
        if (isLast) {
          e.preventDefault();
          setConfirmSubmit(true);
        } else {
          e.preventDefault();
          onJump(session.currentIndex + 1);
        }
      } else if (e.key === 'ArrowLeft') {
        // RTL: left moves forward to next question
        if (!isLast) {
          e.preventDefault();
          onJump(session.currentIndex + 1);
        }
      } else if (e.key === 'ArrowRight') {
        // RTL: right moves backward to previous question
        if (session.currentIndex > 0) {
          e.preventDefault();
          onJump(session.currentIndex - 1);
        }
      } else if (e.key.toLowerCase() === 'f') {
        e.preventDefault();
        onToggleFlag(item.key);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  });

  const handleSelectOption = (displayIndex: number) => {
    if (isStudy && isAnswered) return;
    onAnswer(item.key, displayIndex);
    if (isStudy && displayIndex === item.correctDisplayIndex && animationsEnabled) {
      confetti({
        particleCount: 28,
        spread: 55,
        origin: { y: 0.65 },
        colors: ['#7C3AED', '#EC4899', '#3B82F6', '#10B981'],
        disableForReducedMotion: true,
      });
    }
  };

  const timeWarning = session.mode === 'exam' && session.remainingSeconds <= 60;

  return (
    <PageShell animationsEnabled={animationsEnabled} className="max-w-5xl mx-auto space-y-5 pb-28 md:pb-12">
      {/* Top Status Bar */}
      <div className="glass rounded-3xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span
              className={`rounded-xl px-2.5 py-1 text-xs font-bold text-white bg-gradient-to-l ${bankMeta.gradient} shrink-0`}
            >
              {session.mode === 'exam' ? 'اختبار' : 'مذاكرة'}
            </span>
            <h1 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white truncate">
              {session.titleAr}
            </h1>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {isStudy && (
              <div className="flex items-center gap-2 text-xs font-bold">
                <span className="inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{correctCount} صحيح</span>
                </span>
                <span className="inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-500/25">
                  <XCircle className="w-3.5 h-3.5" />
                  <span>{wrongCount} خطأ</span>
                </span>
              </div>
            )}

            {/* Timer removed per user request */}

            <button
              type="button"
              onClick={() => setMapOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold glass hover:bg-white/90 dark:hover:bg-slate-800/80 transition-colors"
            >
              <Map className="w-4 h-4 text-violet-600 dark:text-violet-400" />
              <span>الخريطة ({answeredCount}/{session.items.length})</span>
            </button>
          </div>
        </div>

        {/* Animated Progress Bar */}
        <div className="space-y-1">
          <div className="h-2.5 rounded-full bg-slate-200/80 dark:bg-slate-700/70 overflow-hidden">
            <motion.div
              className="h-full rounded-full bg-gradient-to-l from-violet-600 via-pink-500 to-blue-600"
              initial={false}
              animate={{ width: `${progressPct}%` }}
              transition={animationsEnabled ? { duration: 0.35 } : { duration: 0 }}
            />
          </div>
          <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500 dark:text-slate-400">
            <span>
              السؤال {session.currentIndex + 1} من {session.items.length}
            </span>
            <span className="hidden sm:inline-flex items-center gap-1">
              <Keyboard className="w-3.5 h-3.5" />
              اختصارات: 1–{item.optionOrder.length} للاختيار · Enter للتالي · الأسهم للتنقل · F للتحديد
            </span>
            <span className="font-en" dir="ltr">
              {progressPct}%
            </span>
          </div>
        </div>
      </div>

      {/* Main Question Card */}
      <motion.article
        key={item.key}
        initial={animationsEnabled ? { opacity: 0, x: -14 } : false}
        animate={{ opacity: 1, x: 0 }}
        transition={animationsEnabled ? { duration: 0.22 } : { duration: 0 }}
        className="glass-strong rounded-4xl p-6 sm:p-8 space-y-6"
      >
          {/* Question Header */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 flex-wrap">
              <span
                className={`rounded-xl px-2.5 py-1 text-xs font-bold font-en ${bankMeta.softBg} ${bankMeta.textAccent} border ${bankMeta.borderAccent}`}
                dir="ltr"
              >
                Bank {item.question.bank} · {item.question.id}
              </span>
              <span className="rounded-xl px-2.5 py-1 text-xs font-bold bg-slate-100/90 dark:bg-slate-800/80 text-slate-700 dark:text-slate-200">
                {item.question.type === 'mcq' ? 'اختيار من متعدد' : 'صح أو خطأ'}
              </span>
            </div>

            <button
              type="button"
              onClick={() => onToggleFlag(item.key)}
              aria-pressed={isFlagged}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold border transition-all ${
                isFlagged
                  ? 'bg-amber-500/20 text-amber-700 dark:text-amber-300 border-amber-500/40'
                  : 'glass text-slate-600 dark:text-slate-300 hover:bg-white/90'
              }`}
            >
              <Flag className="w-3.5 h-3.5" />
              <span>{isFlagged ? 'مُعلّم للمراجعة' : 'علّم للمراجعة'}</span>
            </button>
          </div>

          {/* Question Text (English LTR) */}
          <div dir="ltr" lang="en" className="font-en text-left">
            <h2 className="text-xl sm:text-2xl font-bold leading-relaxed text-slate-900 dark:text-white">
              {item.question.question}
            </h2>
          </div>

          {/* Options (English LTR) */}
          <div dir="ltr" lang="en" className="font-en space-y-3" role="radiogroup" aria-label="Answer options">
            {item.optionOrder.map((origIdx, displayIdx) => {
              const optionText = item.question.options[origIdx];
              const isSelected = chosenDisplayIndex === displayIdx;
              const isCorrectOption = displayIdx === item.correctDisplayIndex;

              let stateStyle =
                'border-white/70 dark:border-white/10 bg-white/65 dark:bg-slate-800/50 hover:bg-white/95 dark:hover:bg-slate-800/80 hover:border-violet-400/60 text-slate-800 dark:text-slate-100';
              let badgeStyle =
                'bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200';
              let statusBadge: React.ReactNode = null;

              if (showCorrection) {
                if (isCorrectOption) {
                  stateStyle =
                    'border-emerald-500 bg-emerald-500/15 dark:bg-emerald-500/20 text-emerald-950 dark:text-emerald-50 ring-2 ring-emerald-500/25';
                  badgeStyle = 'bg-emerald-600 text-white';
                  statusBadge = (
                    <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 text-white px-2 py-0.5 text-[11px] font-bold font-ar shrink-0" dir="rtl">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>إجابة صحيحة</span>
                    </span>
                  );
                } else if (isSelected && !isCorrectOption) {
                  stateStyle =
                    'border-rose-500 bg-rose-500/15 dark:bg-rose-500/20 text-rose-950 dark:text-rose-50 ring-2 ring-rose-500/25';
                  badgeStyle = 'bg-rose-600 text-white';
                  statusBadge = (
                    <span className="inline-flex items-center gap-1 rounded-lg bg-rose-600 text-white px-2 py-0.5 text-[11px] font-bold font-ar shrink-0" dir="rtl">
                      <XCircle className="w-3.5 h-3.5" />
                      <span>إجابتك خاطئة</span>
                    </span>
                  );
                } else {
                  stateStyle =
                    'border-white/40 dark:border-white/5 bg-white/35 dark:bg-slate-800/25 text-slate-500 dark:text-slate-400';
                }
              } else if (isSelected) {
                stateStyle =
                  'border-violet-600 bg-violet-500/15 dark:bg-violet-500/25 text-slate-900 dark:text-white ring-2 ring-violet-500/25';
                badgeStyle = 'bg-violet-600 text-white';
              }

              return (
                <button
                  key={displayIdx}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  disabled={showCorrection}
                  onClick={() => handleSelectOption(displayIdx)}
                  className={`w-full rounded-2xl border-2 px-4 py-3.5 sm:px-5 sm:py-4 text-left flex items-center justify-between gap-3 transition-all duration-200 ${stateStyle} ${
                    showCorrection ? 'cursor-default' : 'active:scale-[0.99]'
                  }`}
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <span
                      className={`w-8 h-8 rounded-xl flex items-center justify-center text-sm font-bold shrink-0 transition-colors ${badgeStyle}`}
                    >
                      {item.question.type === 'mcq' ? OPTION_LETTERS[displayIdx] : displayIdx + 1}
                    </span>
                    <span className="text-sm sm:text-base font-medium leading-snug">
                      {optionText}
                    </span>
                  </div>
                  {statusBadge}
                </button>
              );
            })}
          </div>

          {/* Instant Explanation in Study Mode */}
          {showCorrection && (
            <motion.div
              initial={animationsEnabled ? { opacity: 0, y: 10 } : false}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
              className={`rounded-3xl p-5 border-2 space-y-2.5 ${
                chosenDisplayIndex === item.correctDisplayIndex
                  ? 'bg-emerald-500/10 border-emerald-500/30'
                  : 'bg-rose-500/10 border-rose-500/30'
              }`}
            >
              <div className="flex items-center gap-2 font-extrabold text-sm">
                {chosenDisplayIndex === item.correctDisplayIndex ? (
                  <>
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                    <span className="text-emerald-700 dark:text-emerald-300">
                      أحسنت! إجابتك صحيحة
                    </span>
                  </>
                ) : (
                  <>
                    <XCircle className="w-5 h-5 text-rose-600 dark:text-rose-400" />
                    <span className="text-rose-700 dark:text-rose-300">
                      إجابة غير صحيحة — راجع الشرح التالي
                    </span>
                  </>
                )}
              </div>

              <div dir="ltr" lang="en" className="font-en text-left space-y-2">
                <p className="text-sm text-slate-800 dark:text-slate-100 leading-relaxed">
                  {item.question.explanation}
                </p>
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-violet-700 dark:text-violet-300 bg-white/60 dark:bg-slate-900/40 rounded-xl px-3 py-1.5">
                  <BookOpen className="w-3.5 h-3.5 shrink-0" />
                  <span>{item.question.reference}</span>
                </div>
              </div>
            </motion.div>
          )}
        </motion.article>

      {/* Bottom Controls */}
      <div className="glass rounded-3xl p-3.5 sm:p-4 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => onJump(Math.max(0, session.currentIndex - 1))}
          disabled={session.currentIndex === 0}
          className="btn-secondary text-sm px-4 py-2.5 disabled:opacity-40"
        >
          <ChevronRight className="w-4 h-4" />
          <span>السابق</span>
        </button>

        <button
          type="button"
          onClick={() => setConfirmSubmit(true)}
          className="inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-bold bg-pink-500/15 text-pink-700 dark:text-pink-300 border border-pink-500/30 hover:bg-pink-500/25 transition-colors"
        >
          <Send className="w-4 h-4" />
          <span>إنهاء وتسليم</span>
        </button>

        {isLast ? (
          <button
            type="button"
            onClick={() => setConfirmSubmit(true)}
            className="btn-primary text-sm px-5 py-2.5"
          >
            <span>عرض النتيجة</span>
            <ChevronLeft className="w-4 h-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => onJump(session.currentIndex + 1)}
            className="btn-primary text-sm px-5 py-2.5"
          >
            <span>التالي</span>
            <ChevronLeft className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Question Map Modal */}
      <AnimatePresence>
        {mapOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              className="glass-strong rounded-4xl p-6 w-full max-w-lg max-h-[80vh] overflow-y-auto space-y-5"
              role="dialog"
              aria-modal="true"
              aria-label="خريطة الأسئلة"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
                  خريطة الأسئلة ({answeredCount}/{session.items.length})
                </h3>
                <button
                  type="button"
                  onClick={() => setMapOpen(false)}
                  aria-label="إغلاق الخريطة"
                  className="w-9 h-9 rounded-xl glass flex items-center justify-center"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex flex-wrap gap-3 text-xs font-semibold text-slate-600 dark:text-slate-300">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded bg-violet-600" />
                  الحالي
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded bg-emerald-500" />
                  {isStudy ? 'صحيح' : 'مُجاب'}
                </span>
                {isStudy && (
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded bg-rose-500" />
                    خطأ
                  </span>
                )}
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded bg-amber-400" />
                  مُعلّم للمراجعة
                </span>
              </div>

              <div className="grid grid-cols-6 sm:grid-cols-8 gap-2">
                {session.items.map((it, idx) => {
                  const ans = session.answers[it.key];
                  const flg = session.flagged.includes(it.key);
                  const current = idx === session.currentIndex;

                  let cls =
                    'bg-white/70 dark:bg-slate-800/70 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-white/10';
                  if (current) {
                    cls = 'bg-violet-600 text-white ring-2 ring-violet-400';
                  } else if (ans !== undefined) {
                    if (isStudy) {
                      cls =
                        ans === it.correctDisplayIndex
                          ? 'bg-emerald-500 text-white'
                          : 'bg-rose-500 text-white';
                    } else {
                      cls = 'bg-emerald-500 text-white';
                    }
                  }

                  return (
                    <button
                      key={it.key}
                      type="button"
                      onClick={() => {
                        onJump(idx);
                        setMapOpen(false);
                      }}
                      className={`relative h-10 rounded-xl font-bold text-xs font-en transition-transform hover:scale-105 ${cls}`}
                    >
                      {idx + 1}
                      {flg && (
                        <span
                          className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-amber-400 border-2 border-white dark:border-slate-900"
                          aria-label="مُعلّم"
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Confirm Submit Modal */}
      <AnimatePresence>
        {confirmSubmit && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              className="glass-strong rounded-4xl p-6 w-full max-w-md space-y-5 text-center"
              role="dialog"
              aria-modal="true"
              aria-label="تأكيد تسليم الجلسة"
            >
              <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">
                هل أنت متأكد من إنهاء الجلسة؟
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                أجبت عن <strong>{answeredCount}</strong> من أصل{' '}
                <strong>{session.items.length}</strong> سؤال.
                {answeredCount < session.items.length && (
                  <span className="block mt-1 text-amber-600 dark:text-amber-400 font-semibold">
                    تبقّى {session.items.length - answeredCount} سؤال لم تُجب عنه وسيُحسب ضمن الأخطاء.
                  </span>
                )}
              </p>
              <div className="flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setConfirmSubmit(false)}
                  className="btn-secondary text-sm flex-1"
                >
                  متابعة الحل
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setConfirmSubmit(false);
                    onSubmit();
                  }}
                  className="btn-primary text-sm flex-1"
                >
                  تأكيد التسليم
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Subtle return home link */}
      <div className="text-center">
        <button
          type="button"
          onClick={() => onNavigate({ page: 'home' })}
          className="text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-violet-600 dark:hover:text-violet-400 transition-colors"
        >
          العودة للرئيسية (سيتم حفظ تقدمك تلقائياً)
        </button>
      </div>
    </PageShell>
  );
};
