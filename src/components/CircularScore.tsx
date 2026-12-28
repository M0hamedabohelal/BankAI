import React from 'react';
import { motion } from 'framer-motion';

export const CircularScore: React.FC<{
  percentage: number;
  size?: number;
  strokeWidth?: number;
  label?: string;
  sublabel?: string;
  animationsEnabled?: boolean;
}> = ({
  percentage,
  size = 180,
  strokeWidth = 14,
  label,
  sublabel,
  animationsEnabled = true,
}) => {
  const safePct = Math.max(0, Math.min(100, percentage));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (safePct / 100) * circumference;

  const gradId = `scoreGrad-${size}-${Math.round(safePct)}`;

  return (
    <div
      className="relative inline-flex items-center justify-center"
      style={{ width: size, height: size }}
      role="img"
      aria-label={`النتيجة ${safePct}%`}
    >
      <svg width={size} height={size} className="-rotate-90">
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#7C3AED" />
            <stop offset="50%" stopColor="#EC4899" />
            <stop offset="100%" stopColor="#3B82F6" />
          </linearGradient>
        </defs>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          className="text-slate-200/80 dark:text-slate-700/70"
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={`url(#${gradId})`}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: animationsEnabled ? circumference : offset }}
          animate={{ strokeDashoffset: offset }}
          transition={
            animationsEnabled
              ? { duration: 1.0, ease: [0.22, 1, 0.36, 1] }
              : { duration: 0 }
          }
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="text-4xl font-black gradient-text font-en" dir="ltr">
          {safePct}%
        </span>
        {label && (
          <span className="mt-1 text-sm font-bold text-slate-700 dark:text-slate-200">
            {label}
          </span>
        )}
        {sublabel && (
          <span className="text-xs text-slate-500 dark:text-slate-400">
            {sublabel}
          </span>
        )}
      </div>
    </div>
  );
};
