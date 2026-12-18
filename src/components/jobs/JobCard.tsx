import {
  AlertCircle,
  Briefcase,
  Calendar,
  CheckCircle2,
  Clock,
  Lock,
  MapPin,
} from 'lucide-react';
import type { JobListing } from '../../data/jobsMockData';
import { canApplyToJob } from '../../utils/jobsFilter';
import { CompanyLogoAvatar } from '../admin/companies/CompanySharedComponents';

interface JobCardProps {
  job: JobListing;
  isApplied: boolean;
  onViewDetails: (job: JobListing) => void;
  onApply: (job: JobListing) => void;
}

export function JobCard({
  job,
  isApplied,
  onViewDetails,
  onApply,
}: JobCardProps) {
  const eligibility = canApplyToJob(job, isApplied ? [job.id] : []);

  return (
    <article className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] hover:border-slate-300/90 transition-colors flex flex-col justify-between gap-4">
      <div className="space-y-3.5">
        {/* Top Row: Company Logo + Title + Single Quiet State Cue */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3.5 min-w-0">
            <div className="mt-0.5 shrink-0">
              <CompanyLogoAvatar
                name={job.company}
                initials={job.companyInitials}
                logoTint={job.companyTint}
                logoUrl={job.companyLogoUrl}
                size="lg"
              />
            </div>

            <div className="min-w-0">
              <h3 className="font-display text-base font-bold text-slate-900 leading-snug">
                {job.designation}
              </h3>
              <p className="text-xs font-medium text-slate-600 mt-0.5">
                {job.company}
              </p>
            </div>
          </div>

          <div className="shrink-0">
            {isApplied ? (
              <span className="inline-flex items-center gap-1 rounded-md border border-emerald-200/80 bg-emerald-50 px-2 py-1 text-xs font-semibold text-emerald-700 whitespace-nowrap">
                <CheckCircle2 className="h-3 w-3 shrink-0" aria-hidden="true" />
                <span>Applied</span>
              </span>
            ) : !job.isOpen ? (
              <span className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-600 whitespace-nowrap">
                <Lock className="h-3 w-3 shrink-0" aria-hidden="true" />
                <span>Closed</span>
              </span>
            ) : job.isNew ? (
              <span className="inline-flex items-center rounded-md border border-indigo-200/80 bg-indigo-50 px-2 py-1 text-xs font-semibold text-indigo-700 whitespace-nowrap">
                New
              </span>
            ) : null}
          </div>
        </div>

        {/* Clean Unboxed Key Metadata */}
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-xs text-slate-600">
          <span className="inline-flex items-center gap-1">
            <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0" aria-hidden="true" />
            <span>{job.location}</span>
          </span>
          <span aria-hidden="true" className="text-slate-300">
            ·
          </span>
          <span className="inline-flex items-center gap-1">
            <Briefcase className="h-3.5 w-3.5 text-slate-400 shrink-0" aria-hidden="true" />
            <span>{job.employmentType}</span>
          </span>
          <span aria-hidden="true" className="text-slate-300">
            ·
          </span>
          <span>{job.workMode}</span>
          <span aria-hidden="true" className="text-slate-300">
            ·
          </span>
          <span className="font-mono tabular-nums font-semibold text-slate-900">
            {job.salaryPackage}
          </span>
          <span aria-hidden="true" className="text-slate-300">
            ·
          </span>
          <span>Exp: {job.experienceRequired}</span>
        </div>

        {/* Required Technical Skills */}
        <p className="text-xs text-slate-600 leading-relaxed">
          <span className="font-semibold text-slate-800">Skills:</span>{' '}
          {job.skills.join(' · ')}
        </p>

        {/* Eligibility / Closed Notice */}
        {!isApplied && (!job.isOpen || !job.eligible) && (
          <p className="flex items-start gap-1.5 rounded-xl bg-slate-50 border border-slate-200/80 px-3 py-2 text-xs text-slate-600 leading-relaxed">
            <AlertCircle
              className={`h-3.5 w-3.5 shrink-0 mt-0.5 ${
                !job.isOpen ? 'text-slate-500' : 'text-amber-600'
              }`}
              aria-hidden="true"
            />
            <span>{eligibility.reason}</span>
          </p>
        )}
      </div>

      {/* Footer Dates & Actions */}
      <div className="pt-3.5 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-mono tabular-nums text-slate-500">
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3 w-3 text-slate-400 shrink-0" aria-hidden="true" />
            <span>Posted {job.postedDate}</span>
          </span>
          <span aria-hidden="true" className="text-slate-300">
            ·
          </span>
          <span
            className={`inline-flex items-center gap-1 ${
              !job.isOpen ? 'text-slate-500' : 'text-slate-700 font-medium'
            }`}
          >
            <Calendar className="h-3 w-3 text-slate-400 shrink-0" aria-hidden="true" />
            <span>{job.isOpen ? `Apply by ${job.deadline}` : `Closed ${job.deadline}`}</span>
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onViewDetails(job)}
            aria-label={`View details for ${job.designation} at ${job.company}`}
            className="flex-1 sm:flex-none inline-flex items-center justify-center min-h-[40px] rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            View Details
          </button>

          <button
            type="button"
            disabled={!eligibility.allowed}
            onClick={() => onApply(job)}
            aria-label={
              isApplied
                ? `Already applied for ${job.designation} at ${job.company}`
                : `Apply now for ${job.designation} at ${job.company}`
            }
            className={`flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 min-h-[40px] rounded-xl px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
              isApplied
                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 cursor-default'
                : eligibility.allowed
                  ? 'bg-indigo-600 text-white hover:bg-indigo-700 cursor-pointer'
                  : 'bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed'
            }`}
          >
            {isApplied ? (
              <>
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Applied</span>
              </>
            ) : !job.isOpen ? (
              <span>Closed</span>
            ) : !job.eligible ? (
              <span>Ineligible</span>
            ) : (
              <span>Apply Now</span>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
