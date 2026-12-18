import {
  Briefcase,
  CalendarClock,
  FileText,
  GraduationCap,
  ListChecks,
  TrendingUp,
  Users,
} from 'lucide-react';
import type { AdminStatCard, AdminStatId } from '../../data/adminDashboardMockData';

interface AdminStatsGridProps {
  stats: AdminStatCard[];
}

const ADMIN_STAT_META: Record<
  AdminStatId,
  {
    icon: typeof Users;
    iconBox: string;
  }
> = {
  'total-students': {
    icon: Users,
    iconBox: 'bg-blue-50 text-blue-600 border-blue-200/80',
  },
  'active-jobs': {
    icon: Briefcase,
    iconBox: 'bg-indigo-50 text-indigo-600 border-indigo-200/80',
  },
  'total-applications': {
    icon: FileText,
    iconBox: 'bg-sky-50 text-sky-600 border-sky-200/80',
  },
  'shortlisted-students': {
    icon: ListChecks,
    iconBox: 'bg-purple-50 text-purple-600 border-purple-200/80',
  },
  'upcoming-interviews': {
    icon: CalendarClock,
    iconBox: 'bg-amber-50 text-amber-600 border-amber-200/80',
  },
  'placed-students': {
    icon: GraduationCap,
    iconBox: 'bg-emerald-50 text-emerald-600 border-emerald-200/80',
  },
};

export function AdminStatsGrid({ stats }: AdminStatsGridProps) {
  return (
    <section aria-label="Institute placement statistics">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-4">
        {stats.map((stat) => {
          const meta = ADMIN_STAT_META[stat.id];
          const Icon = meta.icon;

          return (
            <article
              key={stat.id}
              data-testid={`admin-stat-${stat.id}`}
              className="rounded-2xl border border-slate-200/90 bg-white p-4 sm:p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] flex flex-col justify-between gap-3.5"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-slate-600 leading-snug">
                    {stat.label}
                  </p>
                  <p className="mt-2 font-mono text-2xl sm:text-[28px] font-bold text-slate-900 tabular-nums leading-none">
                    {stat.formattedValue}
                  </p>
                </div>

                <span
                  className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${meta.iconBox}`}
                >
                  <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                </span>
              </div>

              <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-slate-100 text-[11px] sm:text-xs">
                <span className="text-slate-500 truncate">{stat.description}</span>
                <span className="inline-flex items-center gap-1 font-mono font-medium text-emerald-700 whitespace-nowrap shrink-0">
                  <TrendingUp className="h-3 w-3 shrink-0" aria-hidden="true" />
                  <span>{stat.trend}</span>
                </span>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
