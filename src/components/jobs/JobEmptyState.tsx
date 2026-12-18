import { Briefcase, SearchX, SlidersHorizontal } from 'lucide-react';
import { PrimaryButton } from '../common/PrimaryButton';

interface JobEmptyStateProps {
  mode: 'no-jobs' | 'no-search' | 'no-filters';
  searchQuery?: string;
  onReset: () => void;
}

export function JobEmptyState({ mode, searchQuery, onReset }: JobEmptyStateProps) {
  const content = {
    'no-jobs': {
      icon: Briefcase,
      title: 'No jobs assigned to you yet',
      description:
        'Only jobs assigned to you by the TechnoKraft Placement Cell appear here. Check back once your coordinator assigns new opportunities.',
      actionLabel: '',
    },
    'no-search': {
      icon: SearchX,
      title: `No results found for "${searchQuery}"`,
      description:
        'Try searching with a broader job title, company name, city, or technical skill such as Java or React.',
      actionLabel: 'Clear Search',
    },
    'no-filters': {
      icon: SlidersHorizontal,
      title: 'No jobs match your selected filters',
      description:
        'Adjust or clear your active filter selections to see all available opportunities for your cohort.',
      actionLabel: 'Clear All Filters',
    },
  }[mode];

  const Icon = content.icon;

  return (
    <div className="rounded-2xl border border-slate-200/90 bg-white py-12 px-6 text-center flex flex-col items-center justify-center">
      <div
        className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500 mb-3.5"
        aria-hidden="true"
      >
        <Icon className="h-5 w-5" />
      </div>
      <h3 className="font-display text-base font-bold text-slate-900">{content.title}</h3>
      <p className="mt-1.5 text-sm text-slate-500 max-w-md leading-relaxed">
        {content.description}
      </p>
      {content.actionLabel && (
        <div className="mt-5">
          <PrimaryButton
            type="button"
            variant="secondary"
            fullWidth={false}
            onClick={onReset}
          >
            {content.actionLabel}
          </PrimaryButton>
        </div>
      )}
    </div>
  );
}

export function JobSkeletonList() {
  return (
    <div className="space-y-4" aria-label="Loading job opportunities" aria-busy="true">
      {[1, 2, 3].map((item) => (
        <div
          key={item}
          className="rounded-2xl border border-slate-200/90 bg-white p-5 space-y-4 animate-pulse"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3.5">
              <div className="h-11 w-11 rounded-xl bg-slate-200" />
              <div className="space-y-2">
                <div className="h-4 w-44 rounded bg-slate-200" />
                <div className="h-3 w-28 rounded bg-slate-100" />
              </div>
            </div>
            <div className="h-6 w-14 rounded-md bg-slate-100" />
          </div>
          <div className="h-3 w-3/4 rounded bg-slate-100" />
          <div className="h-3 w-1/2 rounded bg-slate-100" />
          <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
            <div className="h-3 w-36 rounded bg-slate-100" />
            <div className="flex gap-2">
              <div className="h-9 w-24 rounded-xl bg-slate-100" />
              <div className="h-9 w-24 rounded-xl bg-slate-200" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
