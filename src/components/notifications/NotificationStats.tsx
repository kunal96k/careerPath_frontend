import { Bell, BellDot, Briefcase, CalendarClock } from 'lucide-react';
import type { DerivedNotificationStats } from '../../utils/notificationsFilter';

interface NotificationStatsProps {
  stats: DerivedNotificationStats;
}

export function NotificationStats({ stats }: NotificationStatsProps) {
  const cards = [
    {
      id: 'total',
      label: 'Total Notifications',
      value: stats.total,
      subtext: 'All portal activity',
      icon: Bell,
      iconBox: 'bg-indigo-50 text-indigo-600 border-indigo-200/70',
    },
    {
      id: 'unread',
      label: 'Unread',
      value: stats.unread,
      subtext: stats.unread > 0 ? 'Pending review' : 'All caught up',
      icon: BellDot,
      iconBox: 'bg-blue-50 text-blue-600 border-blue-200/70',
    },
    {
      id: 'jobs',
      label: 'Job Updates',
      value: stats.jobUpdates,
      subtext: 'Matching openings',
      icon: Briefcase,
      iconBox: 'bg-emerald-50 text-emerald-600 border-emerald-200/70',
    },
    {
      id: 'interviews',
      label: 'Interview Updates',
      value: stats.interviewUpdates,
      subtext: 'Schedules & notes',
      icon: CalendarClock,
      iconBox: 'bg-amber-50 text-amber-600 border-amber-200/70',
    },
  ] as const;

  return (
    <section aria-label="Notification summary statistics">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.id}
              data-testid={`notif-stat-${card.id}`}
              className="rounded-2xl border border-slate-200/90 bg-white p-4 sm:p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] space-y-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-medium text-slate-600 leading-snug">{card.label}</p>
                <span
                  className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border ${card.iconBox}`}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>
              <div>
                <p className="font-mono text-2xl sm:text-[26px] font-bold text-slate-900 tabular-nums leading-none">
                  {card.value}
                </p>
                <p className="mt-1.5 text-[11px] sm:text-xs text-slate-500 truncate">
                  {card.subtext}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
