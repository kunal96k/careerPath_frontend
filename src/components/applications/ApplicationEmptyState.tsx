import { Award, Briefcase, CalendarClock, FileSearch, RotateCcw } from 'lucide-react';
import { PrimaryButton } from '../common/PrimaryButton';

export type ApplicationEmptyMode =
  | 'no-applications'
  | 'no-search'
  | 'no-interviews'
  | 'no-offers'
  | 'no-filters';

interface ApplicationEmptyStateProps {
  mode: ApplicationEmptyMode;
  searchQuery?: string;
  activeStatusLabel?: string;
  onExploreJobs?: () => void;
  onReset?: () => void;
}

export function ApplicationEmptyState({
  mode,
  searchQuery,
  activeStatusLabel,
  onExploreJobs,
  onReset,
}: ApplicationEmptyStateProps) {
  const config = (() => {
    switch (mode) {
      case 'no-applications':
        return {
          icon: Briefcase,
          title: "You haven't applied to any jobs yet.",
          description:
            'Explore available opportunities and take your first step towards your career.',
          ctaLabel: 'Explore Jobs',
          onAction: onExploreJobs,
        };
      case 'no-search':
        return {
          icon: FileSearch,
          title: 'No matching applications found.',
          description: searchQuery
            ? `No applications matched "${searchQuery}". Try searching by a different company, role, or city.`
            : 'No applications match your current search terms.',
          ctaLabel: 'Clear Search & Filters',
          onAction: onReset,
        };
      case 'no-interviews':
        return {
          icon: CalendarClock,
          title: "You don't have any scheduled interviews right now.",
          description:
            'When a recruiter schedules an interview round, the date, time, and joining details will appear here.',
          ctaLabel: 'View All Applications',
          onAction: onReset,
        };
      case 'no-offers':
        return {
          icon: Award,
          title: 'Your offers will appear here once a company selects you.',
          description:
            'Keep tracking your active applications and preparing for upcoming interview rounds.',
          ctaLabel: 'View All Applications',
          onAction: onReset,
        };
      case 'no-filters':
        return {
          icon: FileSearch,
          title: 'No matching applications found.',
          description: activeStatusLabel
            ? `There are currently no applications in "${activeStatusLabel}" matching your filters.`
            : 'Try clearing one or more active filters to view your applications.',
          ctaLabel: 'Reset Filters',
          onAction: onReset,
        };
    }
  })();

  const Icon = config.icon;

  return (
    <div className="rounded-2xl border border-slate-200/90 bg-white px-6 py-12 text-center shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
      <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 border border-slate-200/80 text-slate-500">
        <Icon className="h-5 w-5" aria-hidden="true" />
      </div>
      <h3 className="mt-4 font-display text-base sm:text-lg font-semibold text-slate-900">
        {config.title}
      </h3>
      <p className="mt-1.5 mx-auto max-w-md text-xs sm:text-sm text-slate-500 leading-relaxed">
        {config.description}
      </p>
      {config.onAction && (
        <div className="mt-5 flex justify-center">
          <PrimaryButton
            type="button"
            variant={mode === 'no-applications' ? 'primary' : 'secondary'}
            fullWidth={false}
            onClick={config.onAction}
            leftIcon={
              mode === 'no-applications' ? (
                <Briefcase className="h-4 w-4" />
              ) : (
                <RotateCcw className="h-4 w-4" />
              )
            }
          >
            {config.ctaLabel}
          </PrimaryButton>
        </div>
      )}
    </div>
  );
}
