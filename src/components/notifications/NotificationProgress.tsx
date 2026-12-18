import React from 'react';
import type { FloatingToastType } from './notificationUtils';

interface NotificationProgressProps {
  type: FloatingToastType;
  duration: number;
  paused: boolean;
  /** Changing this key restarts the progress animation cleanly (e.g., on loading -> success). */
  animationKey: string;
}

const PROGRESS_BAR_CLASS: Record<FloatingToastType, string> = {
  success: 'bg-emerald-500',
  error: 'bg-rose-500',
  warning: 'bg-amber-500',
  info: 'bg-[#2563EB]',
  loading: 'bg-[#4F46E5]',
  custom: 'bg-[#4F46E5]',
};

export function NotificationProgress({
  type,
  duration,
  paused,
  animationKey,
}: NotificationProgressProps) {
  if (duration <= 0) {
    if (type === 'loading') {
      return (
        <div
          aria-hidden="true"
          className="h-[2px] w-full bg-indigo-100/80 dark:bg-indigo-950/70 overflow-hidden"
        >
          <div className="h-full w-2/5 rounded-full bg-[#4F46E5] cp-toast-indeterminate" />
        </div>
      );
    }
    return null;
  }

  return (
    <div
      aria-hidden="true"
      className="h-[2px] w-full bg-slate-100/90 dark:bg-slate-800/80 overflow-hidden"
    >
      <div
        key={animationKey}
        className={`h-full w-full origin-left cp-toast-progress opacity-80 ${PROGRESS_BAR_CLASS[type]}`}
        style={{
          animationDuration: `${duration}ms`,
          animationPlayState: paused ? 'paused' : 'running',
        }}
      />
    </div>
  );
}
