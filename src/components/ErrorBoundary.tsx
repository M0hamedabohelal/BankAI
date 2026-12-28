import React from 'react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  State
> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error?.message || 'حدث خطأ غير متوقع أثناء عرض الصفحة.',
    };
  }

  componentDidCatch(error: Error) {
    console.error('CS433 App ErrorBoundary caught:', error);
  }

  handleClearAndReload = () => {
    try {
      localStorage.removeItem('cs433_question_bank_state_v1');
    } catch {
      // ignore
    }
    window.location.hash = '#/';
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div
          dir="rtl"
          className="min-h-screen flex items-center justify-center p-6 font-ar"
        >
          <div className="glass-strong rounded-3xl p-8 max-w-md w-full text-center space-y-4">
            <h1 className="text-xl font-extrabold text-slate-900 dark:text-white">
              حدث خطأ غير متوقع
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300 font-en" dir="ltr">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={this.handleClearAndReload}
              className="btn-primary text-sm w-full"
            >
              إعادة تحميل الصفحة
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
