import React, { useMemo, useState } from 'react';
import {
  Search,
  Eye,
  EyeOff,
  CheckCircle2,
  BookOpen,
  XCircle,
  Filter,
} from 'lucide-react';
import { ALL_QUESTIONS, BANKS, getBankMeta, getQuestionKey } from '../data/banks';
import { PageShell } from '../components/MotionWrap';
import type { PersistedState, TypeFilter } from '../types';

interface LibraryPageProps {
  state: PersistedState;
  initialBankFilter?: number | 'all';
  initialMissedOnly?: boolean;
}

const LETTERS = ['a', 'b', 'c', 'd'];

export const LibraryPage: React.FC<LibraryPageProps> = ({
  state,
  initialBankFilter = 'all',
  initialMissedOnly = false,
}) => {
  const [query, setQuery] = useState('');
  const [bankFilter, setBankFilter] = useState<number | 'all'>(initialBankFilter);
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('all');
  const [missedOnly, setMissedOnly] = useState<boolean>(initialMissedOnly);
  const [revealedKeys, setRevealedKeys] = useState<Record<string, boolean>>({});
  const [expandAll, setExpandAll] = useState(false);

  const filtered = useMemo(() => {
    const qLower = query.trim().toLowerCase();
    return ALL_QUESTIONS.filter((item) => {
      if (bankFilter !== 'all' && item.bank !== bankFilter) return false;
      if (typeFilter !== 'all' && item.type !== typeFilter) return false;
      if (missedOnly) {
        const st = state.questionStats[getQuestionKey(item)];
        if (!st || st.wrong === 0) return false;
      }
      if (qLower) {
        const hay = [
          item.id,
          item.question,
          item.explanation,
          item.reference,
          ...item.options,
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(qLower)) return false;
      }
      return true;
    });
  }, [query, bankFilter, typeFilter, missedOnly, state.questionStats]);

  const toggleReveal = (key: string) => {
    setRevealedKeys((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <PageShell
      animationsEnabled={state.settings.animations}
      className="max-w-5xl mx-auto space-y-6 pb-28 md:pb-12"
    >
      <section className="glass-strong rounded-4xl p-6 sm:p-8 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
              مكتبة الأسئلة الشاملة
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
              ابحث وتصفح جميع الأسئلة الـ {ALL_QUESTIONS.length} واكشف الإجابة والشرح عند الطلب
            </p>
          </div>
          <button
            type="button"
            onClick={() => setExpandAll((v) => !v)}
            className="btn-secondary text-xs sm:text-sm px-4 py-2 shrink-0"
          >
            {expandAll ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            <span>{expandAll ? 'إخفاء جميع الإجابات' : 'إظهار جميع الإجابات'}</span>
          </button>
        </div>

        {/* Search Input */}
        <div className="relative">
          <Search className="w-5 h-5 text-slate-400 absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ابحث بالكلمة المفتاحية بالإنجليزية (مثل: ReLU, A*, Turing, CNN, A8)..."
            aria-label="ابحث في الأسئلة"
            className="w-full rounded-2xl bg-white/80 dark:bg-slate-800/70 border border-white/80 dark:border-white/10 pr-12 pl-4 py-3.5 text-sm font-medium text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-violet-500 transition-colors"
          />
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-500 dark:text-slate-400 ml-1">
            <Filter className="w-3.5 h-3.5" />
            تصفية:
          </span>

          <select
            value={bankFilter === 'all' ? 'all' : String(bankFilter)}
            onChange={(e) =>
              setBankFilter(e.target.value === 'all' ? 'all' : Number(e.target.value))
            }
            aria-label="تصفية حسب البنك"
            className="rounded-xl bg-white/80 dark:bg-slate-800/70 border border-white/70 dark:border-white/10 px-3 py-2 text-xs font-bold text-slate-800 dark:text-slate-100"
          >
            <option value="all">جميع البنوك (4)</option>
            {BANKS.map((b) => (
              <option key={b.id} value={b.id}>
                بنك {b.id}: {b.titleAr}
              </option>
            ))}
          </select>

          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as TypeFilter)}
            aria-label="تصفية حسب النوع"
            className="rounded-xl bg-white/80 dark:bg-slate-800/70 border border-white/70 dark:border-white/10 px-3 py-2 text-xs font-bold text-slate-800 dark:text-slate-100"
          >
            <option value="all">كل الأنواع</option>
            <option value="mcq">اختيار من متعدد (MCQ)</option>
            <option value="tf">صح أو خطأ (T/F)</option>
          </select>

          <button
            type="button"
            onClick={() => setMissedOnly((v) => !v)}
            aria-pressed={missedOnly}
            className={`rounded-xl px-3.5 py-2 text-xs font-bold border transition-colors ${
              missedOnly
                ? 'bg-rose-500/20 text-rose-700 dark:text-rose-300 border-rose-500/40'
                : 'bg-white/60 dark:bg-slate-800/50 text-slate-700 dark:text-slate-200 border-white/70 dark:border-white/10'
            }`}
          >
            الأخطاء السابقة فقط
          </button>

          <span className="mr-auto text-xs font-bold text-slate-500 dark:text-slate-400">
            النتائج: <strong className="text-violet-700 dark:text-violet-300">{filtered.length}</strong> سؤال
          </span>
        </div>
      </section>

      {/* Questions List */}
      {filtered.length === 0 ? (
        <div className="glass rounded-4xl p-12 text-center space-y-2">
          <p className="text-lg font-extrabold text-slate-800 dark:text-slate-100">
            لا توجد أسئلة مطابقة لبحثك
          </p>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            جرّب تعديل كلمة البحث أو إزالة بعض المرشحات.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((q) => {
            const key = getQuestionKey(q);
            const bank = getBankMeta(q.bank);
            const stat = state.questionStats[key];
            const isRevealed = expandAll || !!revealedKeys[key];

            return (
              <article key={key} className="glass rounded-3xl p-5 sm:p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span
                      className={`rounded-xl px-2.5 py-1 text-xs font-bold font-en ${bank.softBg} ${bank.textAccent} border ${bank.borderAccent}`}
                      dir="ltr"
                    >
                      Bank {q.bank} · {q.id}
                    </span>
                    <span className="rounded-xl px-2.5 py-1 text-xs font-bold bg-slate-100/80 dark:bg-slate-800/80 text-slate-700 dark:text-slate-200">
                      {q.type === 'mcq' ? 'اختيار من متعدد' : 'صح أو خطأ'}
                    </span>
                    {stat && (
                      <span
                        className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1 text-xs font-bold ${
                          stat.lastCorrect
                            ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                            : 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                        }`}
                      >
                        {stat.lastCorrect ? (
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        ) : (
                          <XCircle className="w-3.5 h-3.5" />
                        )}
                        <span>
                          {stat.correct}✓ / {stat.wrong}✗
                        </span>
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleReveal(key)}
                    aria-expanded={isRevealed}
                    className="inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold bg-violet-500/15 text-violet-700 dark:text-violet-300 border border-violet-500/25 hover:bg-violet-500/25 transition-colors"
                  >
                    {isRevealed ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    <span>{isRevealed ? 'إخفاء الإجابة' : 'إظهار الإجابة'}</span>
                  </button>
                </div>

                <div dir="ltr" lang="en" className="font-en text-left space-y-3">
                  <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-relaxed">
                    {q.question}
                  </h2>

                  <ul className="space-y-1.5 text-sm">
                    {q.options.map((opt, idx) => {
                      const isCorrect = idx === q.correctIndex;
                      return (
                        <li
                          key={idx}
                          className={`rounded-xl px-3.5 py-2 border flex items-center justify-between gap-2 ${
                            isRevealed && isCorrect
                              ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-950 dark:text-emerald-100 font-semibold'
                              : 'bg-white/50 dark:bg-slate-800/40 border-white/60 dark:border-white/10 text-slate-700 dark:text-slate-200'
                          }`}
                        >
                          <span>
                            {q.type === 'mcq' && (
                              <strong className="mr-2 text-slate-500 dark:text-slate-400">
                                ({LETTERS[idx]})
                              </strong>
                            )}
                            {opt}
                          </span>
                          {isRevealed && isCorrect && (
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                          )}
                        </li>
                      );
                    })}
                  </ul>

                  {isRevealed && (
                    <div className="rounded-2xl bg-violet-500/10 dark:bg-violet-500/15 border border-violet-500/25 p-4 space-y-2 text-sm text-slate-800 dark:text-slate-100 leading-relaxed">
                      <p>{q.explanation}</p>
                      <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-violet-700 dark:text-violet-300">
                        <BookOpen className="w-3.5 h-3.5 shrink-0" />
                        <span>{q.reference}</span>
                      </div>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </PageShell>
  );
};
