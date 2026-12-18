import { Award, Briefcase, CalendarClock, Clock } from 'lucide-react';
import type { StatMetric } from '../../data/dashboardMockData';

interface DashboardStatsProps {
  stats: StatMetric[];
}

const STAT_META = {
  applications: {
    icon: Briefcase,
    iconBox: 'bg-indigo-50 text-indigo-600 border-indigo-200/70',
  },
  review: {
    icon: Clock,
    iconBox: 'bg-amber-50 text-amber-600 border-amber-200/70',
  },
  interviews: {
    icon: CalendarClock,
    iconBox: 'bg-sky-50 text-sky-600 border-sky-200/70',
  },
  offers: {
    icon: Award,
    iconBox: 'bg-emerald-50 text-emerald-600 border-emerald-200/70',
  },
} as const;

export function DashboardStats({ stats }: DashboardStatsProps) {
  return (
    <section aria-label="Placement statistics">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {stats.map((stat) => {
          const meta = STAT_META[stat.id];
          const Icon = meta.icon;
          return (
            <div
              key={stat.id}
              className="rounded-2xl border border-slate-200/90 bg-white p-4 sm:p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-medium text-slate-600 leading-snug">{stat.label}</p>
                <span
                  className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border ${meta.iconBox}`}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>
              <div>
                <p className="font-mono text-2xl sm:text-[26px] font-bold text-slate-900 tabular-nums leading-none">
                  {stat.value}
                </p>
                <p className="mt-1.5 text-[11px] sm:text-xs text-slate-500 truncate">
                  {stat.supportingText}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
