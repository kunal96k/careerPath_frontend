import { CalendarDays, Plus } from 'lucide-react';
import { PrimaryButton } from '../common/PrimaryButton';

interface AdminWelcomeBannerProps {
  onAddNewJob: () => void;
}

export function AdminWelcomeBanner({ onAddNewJob }: AdminWelcomeBannerProps) {
  const formattedDate = new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date());

  return (
    <section
      aria-label="Admin welcome overview"
      className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
    >
      <div className="space-y-1.5 min-w-0">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-medium text-slate-500">
          <span className="inline-flex items-center gap-1.5">
            <CalendarDays className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
            <span>{formattedDate}</span>
          </span>
          <span aria-hidden="true" className="text-slate-300">
            ·
          </span>
          <span className="text-indigo-700 font-semibold">TechnoKraft Placement Cycle 2026–27</span>
        </div>

        <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
          Welcome back, Admin!
        </h2>
        <p className="text-sm text-slate-600 leading-relaxed max-w-2xl">
          Here&apos;s what&apos;s happening with your institute&apos;s career and placement activities.
        </p>
      </div>

      <div className="flex items-center gap-2.5 shrink-0">
        <PrimaryButton
          type="button"
          variant="brand"
          fullWidth={false}
          leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
          onClick={onAddNewJob}
          className="min-h-[42px] px-4 py-2 text-xs sm:text-sm"
        >
          Add New Job
        </PrimaryButton>
      </div>
    </section>
  );
}
