import {
  Award,
  Briefcase,
  Building2,
  CalendarPlus,
  FileSearch,
  UserPlus,
} from 'lucide-react';
import type {
  AdminQuickAction,
  AdminQuickActionId,
} from '../../data/adminDashboardMockData';

interface AdminQuickActionsProps {
  actions: AdminQuickAction[];
  onSelectAction: (action: AdminQuickAction) => void;
}

const ACTION_META: Record<
  AdminQuickActionId,
  { icon: typeof UserPlus; iconClass: string }
> = {
  'add-student': {
    icon: UserPlus,
    iconClass: 'bg-blue-50 text-blue-600 border-blue-200/80',
  },
  'add-company': {
    icon: Building2,
    iconClass: 'bg-indigo-50 text-indigo-600 border-indigo-200/80',
  },
  'create-job': {
    icon: Briefcase,
    iconClass: 'bg-sky-50 text-sky-600 border-sky-200/80',
  },
  'view-applications': {
    icon: FileSearch,
    iconClass: 'bg-purple-50 text-purple-600 border-purple-200/80',
  },
  'schedule-interview': {
    icon: CalendarPlus,
    iconClass: 'bg-amber-50 text-amber-600 border-amber-200/80',
  },
  'update-placement': {
    icon: Award,
    iconClass: 'bg-emerald-50 text-emerald-600 border-emerald-200/80',
  },
};

export function AdminQuickActions({ actions, onSelectAction }: AdminQuickActionsProps) {
  return (
    <section
      aria-label="Quick administrative actions"
      className="rounded-2xl border border-slate-200/90 bg-white p-4 sm:p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] space-y-3.5"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
        <h3 className="font-display text-sm sm:text-base font-semibold text-slate-900">
          Quick Actions
        </h3>
        <p className="text-xs text-slate-500">
          Common placement desk tasks in one click.
        </p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-2.5">
        {actions.map((action) => {
          const meta = ACTION_META[action.id];
          const Icon = meta.icon;

          return (
            <button
              key={action.id}
              type="button"
              onClick={() => onSelectAction(action)}
              className="group flex flex-col items-start gap-2.5 rounded-xl border border-slate-200/80 bg-slate-50/50 p-3 text-left hover:bg-indigo-50/40 hover:border-indigo-200 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            >
              <span
                className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border ${meta.iconClass}`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
              </span>
              <div className="min-w-0 w-full">
                <span className="block text-xs font-semibold text-slate-900 group-hover:text-indigo-700 transition-colors truncate">
                  {action.label}
                </span>
                <span className="mt-0.5 block text-[11px] text-slate-500 truncate">
                  {action.caption}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
