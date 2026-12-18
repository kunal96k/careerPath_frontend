import { CalendarDays, ChevronRight } from 'lucide-react';
import type { DashboardStudent } from '../../data/dashboardMockData';

interface WelcomeSectionProps {
  student: DashboardStudent;
  onOpenQuickProfile: () => void;
}

export function WelcomeSection({ student, onOpenQuickProfile }: WelcomeSectionProps) {
  return (
    <section
      aria-label="Student greeting"
      className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
    >
      <div className="space-y-1.5 min-w-0">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-medium text-slate-500">
          <span className="inline-flex items-center gap-1.5">
            <CalendarDays className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
            Friday, December 4, 2026
          </span>
          <span aria-hidden="true" className="text-slate-300">
            ·
          </span>
          <span className="text-indigo-700 font-semibold">{student.cohort}</span>
        </div>
        <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
          Good Morning, {student.firstName}!
        </h2>
        <p className="text-sm text-slate-600 leading-relaxed">
          Welcome back! Let&apos;s take another step towards your dream career.
        </p>
        <p className="text-xs text-slate-500">
          Small daily steps build extraordinary careers — you have 2 interviews ahead.
        </p>
      </div>

      <button
        type="button"
        onClick={onOpenQuickProfile}
        aria-label="Open student quick profile summary"
        className="self-start sm:self-center inline-flex items-center gap-3 rounded-xl border border-slate-200/90 bg-slate-50/70 px-3.5 py-2.5 hover:bg-slate-100/70 transition-colors cursor-pointer shrink-0"
      >
        {student.avatarUrl?.trim() ? (
          <img
            src={student.avatarUrl}
            alt={student.fullName}
            className="h-10 w-10 rounded-xl object-cover border border-slate-200 shrink-0"
          />
        ) : (
          <span
            aria-hidden="true"
            className="h-10 w-10 rounded-xl bg-indigo-50 text-indigo-700 border border-indigo-200/80 inline-flex items-center justify-center font-mono text-xs font-bold shrink-0"
          >
            {(student.fullName?.trim().split(/\s+/).map((p) => p[0]).slice(0, 2).join('') || 'ST').toUpperCase()}
          </span>
        )}
        <div className="text-left">
          <p className="text-xs font-semibold text-slate-900">{student.fullName}</p>
          <p className="font-mono text-[11px] text-slate-500">{student.studentId}</p>
        </div>
        <ChevronRight className="h-4 w-4 text-slate-400" aria-hidden="true" />
      </button>
    </section>
  );
}
