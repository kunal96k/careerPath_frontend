import { AlertCircle, ArrowRight, CheckCircle2, Circle, Sparkles } from 'lucide-react';
import type { ProfileSectionId } from '../../data/studentProfileMockData';
import type { ProfileCompletionSummary } from '../../utils/profileHelpers';

interface ProfileCompletionProps {
  completion: ProfileCompletionSummary;
  onJumpToSection: (sectionId: ProfileSectionId) => void;
}

export function ProfileCompletion({ completion, onJumpToSection }: ProfileCompletionProps) {
  const radius = 32;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (completion.percentage / 100) * circumference;

  return (
    <section
      aria-label="Profile completion status"
      data-testid="profile-completion-card"
      className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)] space-y-5"
    >
      {/* Top Row: Circular Gauge + Horizontal Progress + Headline */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-5">
        <div className="relative inline-flex h-20 w-20 shrink-0 items-center justify-center">
          <svg className="h-20 w-20 -rotate-90" viewBox="0 0 80 80" aria-hidden="true">
            <circle
              cx="40"
              cy="40"
              r={radius}
              fill="none"
              stroke="currentColor"
              strokeWidth="7"
              className="text-slate-100"
            />
            <circle
              cx="40"
              cy="40"
              r={radius}
              fill="none"
              stroke="currentColor"
              strokeWidth="7"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              className="text-indigo-600 transition-[stroke-dashoffset] duration-300"
            />
          </svg>
          <span
            data-testid="profile-completion-percent"
            className="absolute font-mono text-base font-bold text-slate-900 tabular-nums"
          >
            {completion.percentage}%
          </span>
        </div>

        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-base font-bold text-slate-900">
                Profile Completion
              </h3>
              <p className="text-xs sm:text-sm text-slate-600">
                {completion.percentage === 100
                  ? 'All core career sections are complete and ready for campus recruiters.'
                  : `${completion.pendingCount} required section${completion.pendingCount > 1 ? 's' : ''} remaining to reach 100% readiness.`}
              </p>
            </div>
            <span className="font-mono text-xs font-medium text-slate-500 tabular-nums">
              {completion.completedCount} completed · {completion.pendingCount} pending
            </span>
          </div>

          <div
            role="progressbar"
            aria-label="Overall student profile completion"
            aria-valuenow={completion.percentage}
            aria-valuemin={0}
            aria-valuemax={100}
            className="h-2 w-full rounded-full bg-slate-100 overflow-hidden"
          >
            <div
              className="h-full rounded-full bg-indigo-600 transition-[width] duration-300"
              style={{ width: `${completion.percentage}%` }}
            />
          </div>
        </div>
      </div>

      {/* Section Status Checklist */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-2.5">
        {completion.sections.map((section) => {
          const isCompleted = section.status === 'completed';
          const isOptional = section.status === 'optional';
          return (
            <button
              key={section.id}
              type="button"
              onClick={() => onJumpToSection(section.id)}
              className="flex items-center justify-between gap-2.5 rounded-xl border border-slate-200/80 bg-slate-50/60 px-3.5 py-2.5 text-left hover:bg-slate-50 hover:border-slate-300 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                {isCompleted ? (
                  <CheckCircle2
                    className="h-4 w-4 text-emerald-600 shrink-0"
                    aria-hidden="true"
                  />
                ) : isOptional ? (
                  <Circle className="h-4 w-4 text-slate-400 shrink-0" aria-hidden="true" />
                ) : (
                  <AlertCircle className="h-4 w-4 text-amber-600 shrink-0" aria-hidden="true" />
                )}
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-slate-900 truncate">{section.label}</p>
                  <p
                    className={`text-[11px] truncate ${
                      isCompleted
                        ? 'text-emerald-700'
                        : isOptional
                          ? 'text-slate-500'
                          : 'text-amber-700 font-medium'
                    }`}
                  >
                    {section.detail}
                  </p>
                </div>
              </div>
              <ArrowRight className="h-3.5 w-3.5 text-slate-400 shrink-0" aria-hidden="true" />
            </button>
          );
        })}
      </div>

      {/* Recommendations */}
      {completion.recommendations.length > 0 && (
        <div className="border-t border-slate-100 pt-3.5 space-y-1.5">
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700">
            <Sparkles className="h-3.5 w-3.5 text-indigo-600" aria-hidden="true" />
            Recommendations to strengthen your profile
          </p>
          <ul className="space-y-1 text-xs text-slate-600 list-disc pl-5">
            {completion.recommendations.map((rec) => (
              <li key={rec} className="leading-relaxed">
                {rec}
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
