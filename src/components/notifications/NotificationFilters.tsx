import type { NotificationFilterTab } from '../../data/notificationsMockData';
import type { DerivedNotificationStats } from '../../utils/notificationsFilter';

interface NotificationFiltersProps {
  activeTab: NotificationFilterTab;
  onSelectTab: (tab: NotificationFilterTab) => void;
  stats: DerivedNotificationStats;
}

export function NotificationFilters({
  activeTab,
  onSelectTab,
  stats,
}: NotificationFiltersProps) {
  const tabs: { value: NotificationFilterTab; label: string; count: number }[] = [
    { value: 'all', label: 'All', count: stats.total },
    { value: 'unread', label: 'Unread', count: stats.unread },
    { value: 'job', label: 'Job Alerts', count: stats.categoryCounts.job },
    { value: 'application', label: 'Applications', count: stats.categoryCounts.application },
    { value: 'interview', label: 'Interviews', count: stats.categoryCounts.interview },
    { value: 'placement', label: 'Placements', count: stats.categoryCounts.placement },
    {
      value: 'announcement',
      label: 'Institute Announcements',
      count: stats.categoryCounts.announcement,
    },
  ];

  return (
    <div
      role="tablist"
      aria-label="Filter notifications by category"
      className="inline-flex flex-wrap w-fit max-w-full items-center gap-1.5 rounded-2xl border border-slate-200/90 bg-white p-1.5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
    >
      {tabs.map((tab) => {
        const isSelected = activeTab === tab.value;
        return (
          <button
            key={tab.value}
            type="button"
            role="tab"
            aria-selected={isSelected}
            onClick={() => onSelectTab(tab.value)}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 sm:py-2 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
              isSelected
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            <span>{tab.label}</span>
            <span
              className={`font-mono text-[11px] tabular-nums ${
                isSelected ? 'text-indigo-100' : 'text-slate-400'
              }`}
            >
              {tab.count}
            </span>
          </button>
        );
      })}
    </div>
  );
}
