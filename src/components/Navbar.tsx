import React from 'react';
import {
  Home,
  Library,
  LayoutDashboard,
  Settings,
  Sun,
  Moon,
  Sparkles,
  PlayCircle,
} from 'lucide-react';
import type { AppRoute } from '../types';

interface NavbarProps {
  route: AppRoute;
  onNavigate: (route: AppRoute) => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  hasActiveSession: boolean;
}

const NAV_ITEMS: {
  page: AppRoute['page'];
  label: string;
  icon: React.FC<{ className?: string }>;
  route: AppRoute;
}[] = [
  { page: 'home', label: 'الرئيسية', icon: Home, route: { page: 'home' } },
  { page: 'library', label: 'المكتبة', icon: Library, route: { page: 'library' } },
  { page: 'dashboard', label: 'التقدم', icon: LayoutDashboard, route: { page: 'dashboard' } },
  { page: 'settings', label: 'الإعدادات', icon: Settings, route: { page: 'settings' } },
];

export const Navbar: React.FC<NavbarProps> = ({
  route,
  onNavigate,
  theme,
  onToggleTheme,
  hasActiveSession,
}) => {
  const isNavActive = (page: AppRoute['page']) => {
    if (route.page === page) return true;
    if (page === 'home' && (route.page === 'bank' || route.page === 'quiz' || route.page === 'results')) {
      return false;
    }
    return false;
  };

  return (
    <>
      {/* Desktop / Tablet Top Bar */}
      <header className="sticky top-0 z-40 px-4 pt-3 md:px-6">
        <div className="mx-auto max-w-6xl glass-strong rounded-3xl px-4 py-2.5 md:px-6 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => onNavigate({ page: 'home' })}
            className="flex items-center gap-3 text-right group focus-visible:outline-violet-500"
            aria-label="العودة إلى الرئيسية"
          >
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-violet-600 via-pink-500 to-blue-600 flex items-center justify-center text-white shadow-md shadow-violet-500/25 transition-transform duration-200 group-hover:scale-105">
              <Sparkles className="w-5 h-5" />
            </div>
            <div className="leading-tight">
              <div className="font-extrabold text-sm md:text-base text-slate-900 dark:text-white flex items-center gap-1.5">
                <span className="font-en" dir="ltr">CS433</span>
                <span className="hidden sm:inline text-slate-500 dark:text-slate-400 font-semibold">|</span>
                <span className="hidden sm:inline">بنك الأسئلة التفاعلي</span>
              </div>
              <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                جامعة طنطا — الذكاء الاصطناعي
              </div>
            </div>
          </button>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1.5" aria-label="التنقل الرئيسي">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = isNavActive(item.page);
              return (
                <button
                  key={item.page}
                  type="button"
                  onClick={() => onNavigate(item.route)}
                  aria-current={active ? 'page' : undefined}
                  className={`inline-flex items-center gap-2 rounded-2xl px-4 py-2 text-sm font-bold transition-all duration-200 ${
                    active
                      ? 'bg-gradient-to-l from-violet-600 via-pink-500 to-blue-600 text-white shadow-md shadow-violet-500/20'
                      : 'text-slate-700 dark:text-slate-200 hover:bg-white/70 dark:hover:bg-slate-800/70'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Right controls */}
          <div className="flex items-center gap-2">
            {hasActiveSession && route.page !== 'quiz' && (
              <button
                type="button"
                onClick={() => onNavigate({ page: 'quiz' })}
                className="hidden sm:inline-flex items-center gap-1.5 rounded-2xl px-3.5 py-2 text-xs font-bold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 hover:bg-emerald-500/25 transition-colors"
              >
                <PlayCircle className="w-4 h-4" />
                <span>متابعة الجلسة</span>
              </button>
            )}
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'التبديل إلى الوضع الفاتح' : 'التبديل إلى الوضع الداكن'}
              className="w-10 h-10 rounded-2xl glass flex items-center justify-center text-slate-700 dark:text-slate-200 hover:scale-105 transition-transform"
            >
              {theme === 'dark' ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5 text-violet-600" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Floating Bottom Navigation */}
      <nav
        className="md:hidden fixed bottom-3 inset-x-3 z-40 glass-strong rounded-3xl px-2 py-1.5 flex items-center justify-around shadow-xl"
        aria-label="التنقل على الهاتف"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = isNavActive(item.page);
          return (
            <button
              key={item.page}
              type="button"
              onClick={() => onNavigate(item.route)}
              aria-current={active ? 'page' : undefined}
              className={`flex flex-col items-center justify-center gap-0.5 rounded-2xl px-3.5 py-1.5 text-[11px] font-bold transition-all ${
                active
                  ? 'bg-gradient-to-l from-violet-600 via-pink-500 to-blue-600 text-white shadow-md'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
};
