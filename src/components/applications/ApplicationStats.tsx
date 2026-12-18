import { Award, Briefcase, CalendarClock, Clock } from 'lucide-react';
import type { DerivedApplicationStats } from '../../utils/applicationsFilter';

interface ApplicationStatsProps {
  stats: DerivedApplicationStats;
}

export function ApplicationStats({ stats }: ApplicationStatsProps) {
  const cards = [
    {
      id: 'total-applied',
      label: 'Total Applied',
      value: stats.totalApplied,
      subtext: 'All tracked submissions',
      icon: Briefcase,
      iconBox: 'bg-indigo-50 text-indigo-600 border-indigo-200/70',
    },
    {
      id: 'under-review',
      label: 'Under Review',
      value: stats.underReview,
      subtext: 'Recruiter screening active',
      icon: Clock,
      iconBox: 'bg-amber-50 text-amber-600 border-amber-200/70',
    },
    {
      id: 'interviews-scheduled',
      label: 'Interviews Scheduled',
      value: stats.interviewsScheduled,
      subtext: 'Upcoming interview rounds',
      icon: CalendarClock,
      iconBox: 'bg-sky-50 text-sky-600 border-sky-200/70',
    },
    {
      id: 'offers-received',
      label: 'Offers Received',
      value: stats.offersReceived,
      subtext: 'Formal offers issued',
      icon: Award,
      iconBox: 'bg-emerald-50 text-emerald-600 border-emerald-200/70',
    },
  ] as const;

  return (
    <section aria-label="Application summary statistics">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.id}
              data-testid={`app-stat-${card.id}`}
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
