import React from 'react';

interface EmptyStateProps {
  icon: React.ReactNode;
  title: string;
  description: string;
}

export function EmptyState({ icon, title, description }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-8 px-4">
      <div
        className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-500 mb-3"
        aria-hidden="true"
      >
        {icon}
      </div>
      <p className="font-display text-sm font-semibold text-slate-900">{title}</p>
      <p className="mt-1 text-xs text-slate-500 max-w-xs leading-relaxed">{description}</p>
    </div>
  );
}
