import questionsRaw from './questions.json';
import type { BankMeta, Question } from '../types';

export const ALL_QUESTIONS: Question[] = questionsRaw as Question[];

export function getQuestionKey(q: Pick<Question, 'bank' | 'id'>): string {
  return `${q.bank}:${q.id}`;
}

export const BANKS: BankMeta[] = [
  {
    id: 1,
    slug: 'deep-learning-foundations',
    titleAr: 'التعلم العميق I: الأساسيات',
    titleEn: 'Deep Learning I: Foundations',
    subtitleAr: 'الشبكات العصبية، دوال التنشيط، الانتشار الخلفي، التحسين والـ Dropout',
    weekLabel: 'الأسبوع 4 · البنك 1',
    sourceFile: 'document1.pdf',
    gradient: 'from-violet-600 via-purple-600 to-fuchsia-600',
    softBg: 'bg-violet-500/10 dark:bg-violet-500/15',
    borderAccent: 'border-violet-500/30',
    textAccent: 'text-violet-700 dark:text-violet-300',
    barColor: 'from-violet-500 to-fuchsia-500',
    iconName: 'brain',
  },
  {
    id: 2,
    slug: 'whole-book-one-lecture',
    titleAr: 'الكتاب كاملاً في محاضرة واحدة',
    titleEn: 'The Whole Book in One Lecture: AI',
    subtitleAr: 'الوكلاء الأذكياء، البحث A*، المنطق، شبكات بايز، نظرية الألعاب و Q-learning',
    weekLabel: 'الأسبوع 0 · البنك 2',
    sourceFile: 'document2.pdf',
    gradient: 'from-blue-600 via-indigo-600 to-cyan-500',
    softBg: 'bg-blue-500/10 dark:bg-blue-500/15',
    borderAccent: 'border-blue-500/30',
    textAccent: 'text-blue-700 dark:text-blue-300',
    barColor: 'from-blue-500 to-cyan-400',
    iconName: 'book',
  },
  {
    id: 3,
    slug: 'intro-what-is-ai',
    titleAr: 'مقدمة: ما هو الذكاء الاصطناعي؟',
    titleEn: 'Week 1: Introduction – What Is AI?',
    subtitleAr: 'المداخل الأربعة للذكاء الاصطناعي، اختبار تورنج، محاذاة القيم والتاريخ',
    weekLabel: 'الأسبوع 1 · البنك 3',
    sourceFile: 'document3.pdf',
    gradient: 'from-pink-600 via-rose-500 to-orange-500',
    softBg: 'bg-pink-500/10 dark:bg-pink-500/15',
    borderAccent: 'border-pink-500/30',
    textAccent: 'text-pink-700 dark:text-pink-300',
    barColor: 'from-pink-500 to-rose-400',
    iconName: 'compass',
  },
  {
    id: 4,
    slug: 'deep-learning-architectures',
    titleAr: 'التعلم العميق II: المعماريات',
    titleEn: 'Week 5: Deep Learning II: Architectures',
    subtitleAr: 'الشبكات الالتفافية CNN، المتكررة RNN و LSTM، المحولات Transformers و GANs',
    weekLabel: 'الأسبوع 5 · البنك 4',
    sourceFile: 'document4.pdf',
    gradient: 'from-indigo-600 via-teal-600 to-emerald-500',
    softBg: 'bg-teal-500/10 dark:bg-teal-500/15',
    borderAccent: 'border-teal-500/30',
    textAccent: 'text-teal-700 dark:text-teal-300',
    barColor: 'from-indigo-500 to-emerald-400',
    iconName: 'layers',
  },
];

export function getBankMeta(bankId: number): BankMeta {
  return BANKS.find((b) => b.id === bankId) ?? BANKS[0];
}

export function getQuestionsByBank(bankId: number): Question[] {
  return ALL_QUESTIONS.filter((q) => q.bank === bankId);
}

export function getGradeInfo(percentage: number): {
  labelAr: string;
  colorClass: string;
  badgeBg: string;
} {
  if (percentage >= 90) {
    return {
      labelAr: 'ممتاز',
      colorClass: 'text-emerald-600 dark:text-emerald-400',
      badgeBg: 'bg-emerald-500/15 border-emerald-500/30 text-emerald-700 dark:text-emerald-300',
    };
  }
  if (percentage >= 80) {
    return {
      labelAr: 'جيد جداً',
      colorClass: 'text-blue-600 dark:text-blue-400',
      badgeBg: 'bg-blue-500/15 border-blue-500/30 text-blue-700 dark:text-blue-300',
    };
  }
  if (percentage >= 70) {
    return {
      labelAr: 'جيد',
      colorClass: 'text-violet-600 dark:text-violet-400',
      badgeBg: 'bg-violet-500/15 border-violet-500/30 text-violet-700 dark:text-violet-300',
    };
  }
  if (percentage >= 50) {
    return {
      labelAr: 'مقبول',
      colorClass: 'text-amber-600 dark:text-amber-400',
      badgeBg: 'bg-amber-500/15 border-amber-500/30 text-amber-700 dark:text-amber-300',
    };
  }
  return {
    labelAr: 'يحتاج مراجعة',
    colorClass: 'text-rose-600 dark:text-rose-400',
    badgeBg: 'bg-rose-500/15 border-rose-500/30 text-rose-700 dark:text-rose-300',
  };
}
