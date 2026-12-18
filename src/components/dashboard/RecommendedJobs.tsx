import { ArrowRight, CalendarDays, MapPin } from 'lucide-react';
import type { RecommendedJobPreview } from '../../data/dashboardMockData';
import { CompanyLogoAvatar } from '../admin/companies/CompanySharedComponents';

interface RecommendedJobsProps {
  jobs: RecommendedJobPreview[];
  onViewAllJobs: () => void;
  onSelectJob: (job: RecommendedJobPreview) => void;
}

export function RecommendedJobs({ jobs, onViewAllJobs, onSelectJob }: RecommendedJobsProps) {
  return (
    <section
      aria-label="Recommended opportunities preview"
      className="rounded-2xl border border-slate-200/90 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.03)] overflow-hidden"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-slate-200/80 px-5 py-4">
        <div>
          <h3 className="font-display text-base font-semibold text-slate-900">
            Recommended Opportunities
          </h3>
          <p className="text-xs text-slate-500">
            Curated campus roles matching your Full-Stack cohort profile.
          </p>
        </div>
        <button
          type="button"
          onClick={onViewAllJobs}
          className="self-start sm:self-auto inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700 cursor-pointer"
        >
          <span>View All Jobs</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>

      <ul className="divide-y divide-slate-100">
        {jobs.map((job) => (
          <li key={job.id}>
            <button
              type="button"
              onClick={() => onSelectJob(job)}
              className="w-full flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-4 text-left hover:bg-slate-50/80 transition-colors cursor-pointer"
            >
              <div className="flex items-start gap-3 min-w-0">
                <CompanyLogoAvatar
                  name={job.company}
                  initials={job.companyInitials}
                  logoTint={job.companyTint}
                  logoUrl={job.companyLogoUrl}
                  size="md"
                />
                <div className="min-w-0 space-y-1">
                  <div>
                    <p className="text-sm font-semibold text-slate-900 truncate">
                      {job.designation}
                    </p>
                    <p className="text-xs text-slate-600 truncate">{job.company}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                      {job.location}
                    </span>
                    <span aria-hidden="true" className="text-slate-300">
                      ·
                    </span>
                    <span>{job.employmentType}</span>
                    <span aria-hidden="true" className="text-slate-300">
                      ·
                    </span>
                    <span className="font-mono font-medium text-slate-800">{job.packageRange}</span>
                  </div>
                  <p className="text-xs text-slate-500 truncate">
                    Skills: {job.skills.join(' · ')}
                  </p>
                </div>
              </div>

              <div className="flex sm:flex-col items-center sm:items-end justify-between gap-1.5 shrink-0 pl-13 sm:pl-0">
                <span className="inline-flex items-center gap-1 font-mono text-[11px] text-slate-500">
                  <CalendarDays className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                  Due {job.deadline}
                </span>
                <span className="text-xs font-semibold text-indigo-600">Preview Role</span>
              </div>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
