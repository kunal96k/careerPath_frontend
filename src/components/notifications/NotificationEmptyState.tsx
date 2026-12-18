import { BellOff, CheckCircle2, Inbox, RotateCcw, SearchX } from 'lucide-react';
import { PrimaryButton } from '../common/PrimaryButton';

export type NotificationEmptyMode =
  | 'no-notifications'
  | 'no-unread'
  | 'no-search'
  | 'empty-category';

interface NotificationEmptyStateProps {
  mode: NotificationEmptyMode;
  searchQuery?: string;
  onReset?: () => void;
}

export function NotificationEmptyState({
  mode,
  searchQuery,
  onReset,
}: NotificationEmptyStateProps) {
  const config = (() => {
    switch (mode) {
      case 'no-notifications':
        return {
          icon: BellOff,
          iconBox: 'bg-indigo-50 border-indigo-200/80 text-indigo-600',
          title: "You're All Caught Up!",
          description:
            "You don't have any notifications right now. We'll let you know when something important happens.",
          ctaLabel: null,
        };
      case 'no-unread':
        return {
          icon: CheckCircle2,
          iconBox: 'bg-emerald-50 border-emerald-200/80 text-emerald-600',
          title: "Great! You've read all your notifications.",
          description:
            'Every update across your applications, interviews, and announcements has been reviewed.',
          ctaLabel: 'View All Notifications',
        };
      case 'no-search':
        return {
          icon: SearchX,
          iconBox: 'bg-slate-100 border-slate-200/80 text-slate-500',
          title: 'No matching notifications found.',
          description: searchQuery
            ? `No notifications matched "${searchQuery}". Try a different keyword or clear active filters.`
            : 'No notifications matched your current date range or search filters.',
          ctaLabel: 'Clear Filters',
        };
      case 'empty-category':
        return {
          icon: Inbox,
          iconBox: 'bg-slate-100 border-slate-200/80 text-slate-500',
          title: 'No notifications available in this category yet.',
          description:
            'New alerts and updates for this category will appear here automatically as your placement journey progresses.',
          ctaLabel: 'View All Notifications',
        };
    }
  })();

  const Icon = config.icon;

  return (
    <div className="rounded-2xl border border-slate-200/90 bg-white px-6 py-12 text-center shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
      <div
        className={`mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl border ${config.iconBox}`}
      >
        <Icon className="h-5 w-5" aria-hidden="true" />
      </div>
      <h3 className="mt-4 font-display text-base sm:text-lg font-semibold text-slate-900">
        {config.title}
      </h3>
      <p className="mt-1.5 mx-auto max-w-md text-xs sm:text-sm text-slate-500 leading-relaxed">
        {config.description}
      </p>
      {config.ctaLabel && onReset && (
        <div className="mt-5 flex justify-center">
          <PrimaryButton
            type="button"
            variant="secondary"
            fullWidth={false}
            onClick={onReset}
            leftIcon={<RotateCcw className="h-4 w-4" />}
          >
            {config.ctaLabel}
          </PrimaryButton>
        </div>
      )}
    </div>
  );
}
