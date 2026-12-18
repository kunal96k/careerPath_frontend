import { AlertCircle, ArrowRight, CheckCircle2, FileCheck2 } from 'lucide-react';
import type { DashboardStudent } from '../../data/dashboardMockData';
import { getProfileReadinessDisplay } from '../../utils/dashboardHelpers';

interface ProfileCompletionCardProps {
  student: DashboardStudent;
  onCompleteProfile: () => void;
}

export function ProfileCompletionCard({
  student,
  onCompleteProfile,
}: ProfileCompletionCardProps) {
  const {
    percentage: completion,
    isComplete,
    buttonLabel,
    subtitleSuffix,
  } = getProfileReadinessDisplay(student.profileCompletion);

  return (
    <section
      aria-label="Profile readiness"
      className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)] flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4"
    >
      <div className="flex-1 min-w-0 space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="font-display text-sm sm:text-base font-semibold text-slate-900">
              Profile Readiness
            </h3>
            <p className="mt-0.5 text-xs sm:text-sm text-slate-600">
              Your profile is{' '}
              <span className={`font-semibold ${isComplete ? 'text-emerald-700' : 'text-indigo-700'}`}>
                {completion}% complete
              </span>
              . {subtitleSuffix}
            </p>
          </div>
          <span
            className={`font-mono text-sm font-bold tabular-nums shrink-0 ${
              isComplete ? 'text-emerald-700' : 'text-indigo-700'
            }`}
          >
            {completion}%
          </span>
        </div>

        <div
          role="progressbar"
          aria-label="Student profile completion percentage"
          aria-valuenow={completion}
          aria-valuemin={0}
          aria-valuemax={100}
          className="h-2 w-full overflow-hidden rounded-full bg-slate-100"
        >
          <div
            className={`h-full rounded-full transition-all duration-300 ${
              isComplete ? 'bg-emerald-600' : 'bg-indigo-600'
            }`}
            style={{ width: `${completion}%` }}
          />
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-500">
          {student.resumeFileName ? (
            <span className="inline-flex items-center gap-1.5 text-emerald-700 font-medium">
              <FileCheck2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Resume uploaded · {student.resumeFileName}</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-amber-700 font-medium">
              <AlertCircle className="h-3.5 w-3.5 shrink-0 text-amber-500" aria-hidden="true" />
              <span>Resume not uploaded yet</span>
            </span>
          )}
          {isComplete && student.missingProfileItems.length === 0 && (
            <span className="inline-flex items-center gap-1.5 text-emerald-700 font-medium">
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Placement ready profile</span>
            </span>
          )}
          {student.missingProfileItems.length > 0 && (
            <span className="inline-flex items-center gap-1.5 text-slate-500">
              <AlertCircle className="h-3.5 w-3.5 shrink-0 text-amber-500" aria-hidden="true" />
              <span>Missing: {student.missingProfileItems.join(' · ')}</span>
            </span>
          )}
        </div>
      </div>

      <button
        type="button"
        onClick={onCompleteProfile}
        className="w-full lg:w-auto inline-flex items-center justify-center gap-2 min-h-[42px] rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 transition-colors cursor-pointer shrink-0"
      >
        <span>{buttonLabel}</span>
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </button>
    </section>
  );
}
