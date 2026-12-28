import React, { useState } from 'react';
import {
  Sun,
  Moon,
  Shuffle,
  Sparkles,
  Trash2,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import { PageShell } from '../components/MotionWrap';
import type { AppSettings, PersistedState } from '../types';

interface SettingsPageProps {
  state: PersistedState;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onResetProgress: () => void;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({
  state,
  onUpdateSettings,
  onResetProgress,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);
  const [resetDone, setResetDone] = useState(false);

  const { settings } = state;

  const handleConfirmReset = () => {
    onResetProgress();
    setConfirmReset(false);
    setResetDone(true);
    window.setTimeout(() => setResetDone(false), 3000);
  };

  return (
    <PageShell
      animationsEnabled={settings.animations}
      className="max-w-3xl mx-auto space-y-6 pb-28 md:pb-12"
    >
      <section className="glass-strong rounded-4xl p-6 sm:p-8 space-y-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
            الإعدادات
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
            خصّص مظهر المنصة وسلوك الجلسات الافتراضي
          </p>
        </div>

        <div className="space-y-3.5">
          {/* Theme */}
          <div className="rounded-3xl bg-white/65 dark:bg-slate-800/50 border border-white/60 dark:border-white/10 p-4 sm:p-5 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-violet-600 to-blue-600 text-white flex items-center justify-center shrink-0">
                {settings.theme === 'dark' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
              </div>
              <div>
                <h2 className="font-bold text-slate-900 dark:text-white">المظهر (داكن / فاتح)</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  الحالي: {settings.theme === 'dark' ? 'الوضع الداكن' : 'الوضع الفاتح'}
                </p>
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.theme === 'dark'}
              aria-label="تبديل الوضع الداكن"
              onClick={() =>
                onUpdateSettings({ theme: settings.theme === 'dark' ? 'light' : 'dark' })
              }
              className={`w-14 h-8 rounded-full p-1 transition-colors shrink-0 ${
                settings.theme === 'dark' ? 'bg-violet-600' : 'bg-slate-300'
              }`}
            >
              <div
                className={`w-6 h-6 rounded-full bg-white shadow transition-transform ${
                  settings.theme === 'dark' ? '-translate-x-6' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {/* Default Shuffle */}
          <div className="rounded-3xl bg-white/65 dark:bg-slate-800/50 border border-white/60 dark:border-white/10 p-4 sm:p-5 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-pink-500 to-rose-500 text-white flex items-center justify-center shrink-0">
                <Shuffle className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-bold text-slate-900 dark:text-white">الخلط الافتراضي للأسئلة والاختيارات</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  يُطبّق تلقائياً عند فتح صفحة إعداد أي بنك أو بدء مذاكرة شاملة
                </p>
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.defaultShuffle}
              aria-label="تبديل الخلط الافتراضي"
              onClick={() => onUpdateSettings({ defaultShuffle: !settings.defaultShuffle })}
              className={`w-14 h-8 rounded-full p-1 transition-colors shrink-0 ${
                settings.defaultShuffle ? 'bg-pink-600' : 'bg-slate-300 dark:bg-slate-600'
              }`}
            >
              <div
                className={`w-6 h-6 rounded-full bg-white shadow transition-transform ${
                  settings.defaultShuffle ? '-translate-x-6' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {/* Animations */}
          <div className="rounded-3xl bg-white/65 dark:bg-slate-800/50 border border-white/60 dark:border-white/10 p-4 sm:p-5 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-blue-600 to-cyan-500 text-white flex items-center justify-center shrink-0">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-bold text-slate-900 dark:text-white">الحركات والاحتفالات البصرية</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  تفعيل الانتقالات السلسة والاحتفال عند الإجابات الصحيحة والدرجات المرتفعة
                </p>
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.animations}
              aria-label="تبديل الحركات البصرية"
              onClick={() => onUpdateSettings({ animations: !settings.animations })}
              className={`w-14 h-8 rounded-full p-1 transition-colors shrink-0 ${
                settings.animations ? 'bg-blue-600' : 'bg-slate-300 dark:bg-slate-600'
              }`}
            >
              <div
                className={`w-6 h-6 rounded-full bg-white shadow transition-transform ${
                  settings.animations ? '-translate-x-6' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>
      </section>

      {/* Reset Progress */}
      <section className="glass rounded-4xl p-6 sm:p-8 border border-rose-500/25 space-y-4">
        <div className="flex items-start gap-3">
          <AlertTriangle className="w-6 h-6 text-rose-500 shrink-0 mt-0.5" />
          <div>
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
              إعادة تعيين التقدم
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
              سيتم حذف جميع الجلسات المحفوظة ({state.history.length} جلسة)، وسجل الأخطاء، ونسب الإتقان من هذا المتصفح. لا يؤثر ذلك على الأسئلة نفسها.
            </p>
          </div>
        </div>

        {resetDone && (
          <div className="rounded-2xl bg-emerald-500/15 border border-emerald-500/30 px-4 py-3 text-sm font-bold text-emerald-700 dark:text-emerald-300 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            <span>تم إعادة تعيين جميع بيانات التقدم بنجاح.</span>
          </div>
        )}

        {!confirmReset ? (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="inline-flex items-center gap-2 rounded-2xl px-5 py-2.5 text-sm font-bold bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-500/30 hover:bg-rose-500/25 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
            <span>إعادة تعيين التقدم</span>
          </button>
        ) : (
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={handleConfirmReset}
              className="inline-flex items-center gap-2 rounded-2xl px-5 py-2.5 text-sm font-bold bg-rose-600 text-white hover:bg-rose-700 transition-colors"
            >
              <Trash2 className="w-4 h-4" />
              <span>نعم، امسح كل التقدم</span>
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="btn-secondary text-sm px-4 py-2.5"
            >
              إلغاء
            </button>
          </div>
        )}
      </section>
    </PageShell>
  );
};
