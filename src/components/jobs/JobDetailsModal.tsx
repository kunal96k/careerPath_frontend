import {
  AlertCircle,
  Briefcase,
  Building2,
  Calendar,
  CheckCircle2,
  ExternalLink,
  GraduationCap,
  MapPin,
  Users,
} from 'lucide-react';
import type { JobListing } from '../../data/jobsMockData';
import { getSafeExternalUrl } from '../../utils/inputSecurity';
import { canApplyToJob } from '../../utils/jobsFilter';
import { Modal } from '../common/Modal';
import { PrimaryButton } from '../common/PrimaryButton';
import { CompanyLogoAvatar } from '../admin/companies/CompanySharedComponents';

interface JobDetailsModalProps {
  job: JobListing | null;
  isApplied: boolean;
  onClose: () => void;
  onApplyClick: (job: JobListing) => void;
}

export function JobDetailsModal({
  job,
  isApplied,
  onClose,
  onApplyClick,
}: JobDetailsModalProps) {
  const eligibility = job
    ? canApplyToJob(job, isApplied ? [job.id] : [])
    : { allowed: false };

  return (
    <Modal
      isOpen={Boolean(job)}
      onClose={onClose}
      title={job ? job.designation : 'Job Details'}
      subtitle={job ? `${job.company} · ${job.location} (${job.workMode})` : undefined}
      maxWidthClass="max-w-3xl"
      fullScreenMobile
      footer={
        job ? (
          <div className="w-full flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-2.5">
            <PrimaryButton
              type="button"
              variant="secondary"
              fullWidth={false}
              onClick={onClose}
              className="w-full sm:w-auto"
            >
              Close
            </PrimaryButton>

            {isApplied ? (
              <span className="inline-flex items-center justify-center gap-1.5 min-h-[44px] rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-2 text-sm font-semibold text-emerald-700">
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                <span>Already Applied</span>
              </span>
            ) : (
              <PrimaryButton
                type="button"
                fullWidth={false}
                disabled={!eligibility.allowed}
                onClick={() => onApplyClick(job)}
                className="w-full sm:w-auto"
              >
                {!job.isOpen
                  ? 'Applications Closed'
                  : !job.eligible
                    ? 'Not Eligible'
                    : 'Apply Now'}
              </PrimaryButton>
            )}
          </div>
        ) : undefined
      }
    >
      {job && (
        <div className="space-y-5">
          {/* Company Header & Key Specs */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-slate-100">
            <div className="flex items-center gap-3 min-w-0">
              <CompanyLogoAvatar
                name={job.company}
                initials={job.companyInitials}
                logoTint={job.companyTint}
                logoUrl={job.companyLogoUrl}
                size="lg"
              />
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-display text-base font-bold text-slate-900">
                    {job.company}
                  </p>
                  {job.companyType && (
                    <span className="inline-flex items-center rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                      {job.companyType}
                    </span>
                  )}
                </div>
                {(() => {
                  const safeCompanyUrl = getSafeExternalUrl(job.companyWebsite);
                  if (!safeCompanyUrl) return null;
                  return (
                    <a
                      href={safeCompanyUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:underline underline-offset-2"
                    >
                      <span>{safeCompanyUrl.replace(/^https?:\/\//, '')}</span>
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
                  );
                })()}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span
                className={`inline-flex items-center rounded-md border px-2 py-1 font-semibold ${
                  job.isOpen
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                    : 'border-slate-200 bg-slate-100 text-slate-600'
                }`}
              >
                {job.isOpen ? 'Open for Applications' : 'Closed'}
              </span>
            </div>
          </div>

          {!isApplied && (!job.isOpen || !job.eligible) && (
            <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50/70 px-3.5 py-3 text-xs text-amber-900 leading-relaxed">
              <AlertCircle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{eligibility.reason}</span>
            </div>
          )}

          {/* Core Job Metadata Grid */}
          <dl className="grid grid-cols-2 sm:grid-cols-4 gap-3 rounded-xl bg-slate-50 border border-slate-200/80 p-3.5 text-xs">
            <div className="space-y-0.5">
              <dt className="text-slate-500 flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                <span>Location</span>
              </dt>
              <dd className="font-semibold text-slate-900">
                {job.location} · {job.workMode}
              </dd>
            </div>
            <div className="space-y-0.5">
              <dt className="text-slate-500 flex items-center gap-1">
                <Briefcase className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                <span>Job Type</span>
              </dt>
              <dd className="font-semibold text-slate-900">{job.employmentType}</dd>
            </div>
            <div className="space-y-0.5">
              <dt className="text-slate-500">Package</dt>
              <dd className="font-mono tabular-nums font-semibold text-slate-900">
                {job.salaryPackage}
              </dd>
            </div>
            <div className="space-y-0.5">
              <dt className="text-slate-500 flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                <span>Deadline</span>
              </dt>
              <dd className="font-mono tabular-nums font-semibold text-slate-900">
                {job.deadline}
              </dd>
            </div>
          </dl>

          {/* Company Information & Full Address */}
          <section className="space-y-3">
            <h3 className="font-display text-sm font-bold text-slate-900">
              About {job.company}
            </h3>
            {job.companyAbout && (
              <p className="text-sm text-slate-600 leading-relaxed">{job.companyAbout}</p>
            )}

            <dl className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="rounded-xl border border-slate-200/80 bg-white px-3.5 py-3">
                <dt className="text-slate-500 font-medium flex items-center gap-1.5">
                  <Building2 className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                  <span>Industry</span>
                </dt>
                <dd className="mt-1 font-semibold text-slate-900">
                  {job.companyIndustry || 'Not specified'}
                </dd>
              </div>
              <div className="rounded-xl border border-slate-200/80 bg-white px-3.5 py-3">
                <dt className="text-slate-500 font-medium flex items-center gap-1.5">
                  <Users className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                  <span>Company Size</span>
                </dt>
                <dd className="mt-1 font-semibold text-slate-900">
                  {job.companySize || 'Not specified'}
                </dd>
              </div>
              <div className="rounded-xl border border-slate-200/80 bg-white px-3.5 py-3">
                <dt className="text-slate-500 font-medium flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                  <span>Year Established</span>
                </dt>
                <dd className="mt-1 font-mono font-semibold text-slate-900 tabular-nums">
                  {job.companyYearEstablished || '—'}
                </dd>
              </div>
            </dl>

            {(job.companyFullAddress || job.location) && (
              <div className="rounded-xl border border-slate-200/80 bg-slate-50/60 px-3.5 py-3 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                <div className="flex items-start gap-2 min-w-0">
                  <MapPin className="h-4 w-4 text-slate-400 shrink-0 mt-0.5" aria-hidden="true" />
                  <div className="min-w-0">
                    <p className="text-slate-500 font-medium">Company Address</p>
                    <p className="mt-0.5 font-medium text-slate-900 leading-relaxed">
                      {job.companyFullAddress || job.location}
                    </p>
                  </div>
                </div>
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                    `${job.company} ${job.companyFullAddress || job.location}`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex shrink-0 self-start sm:self-center items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-[#2563EB] hover:bg-blue-50 whitespace-nowrap"
                >
                  <MapPin className="h-3 w-3" aria-hidden="true" />
                  <span>View on Map</span>
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              </div>
            )}
          </section>

          {/* Job Description */}
          {job.description && (
            <section className="space-y-1.5 pt-4 border-t border-slate-100">
              <h3 className="font-display text-sm font-bold text-slate-900">
                Job Description
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                {job.description}
              </p>
            </section>
          )}

          {/* Roles and Responsibilities */}
          {job.responsibilities.length > 0 && (
            <section className="space-y-2 pt-4 border-t border-slate-100">
              <h3 className="font-display text-sm font-bold text-slate-900">
                Roles &amp; Responsibilities
              </h3>
              <ul className="space-y-1.5 list-disc pl-5 text-sm text-slate-600 leading-relaxed">
                {job.responsibilities.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>
          )}

          {/* Skills, Experience & Education */}
          <section className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-slate-100 text-sm">
            <div className="space-y-1">
              <h3 className="font-display text-sm font-bold text-slate-900">
                Required Technical Skills
              </h3>
              <p className="text-slate-700 font-medium leading-relaxed">
                {job.skills.length > 0 ? job.skills.join(' · ') : 'Not specified'}
              </p>
            </div>

            <div className="space-y-1">
              <h3 className="font-display text-sm font-bold text-slate-900 flex items-center gap-1.5">
                <GraduationCap className="h-4 w-4 text-indigo-600" aria-hidden="true" />
                <span>Education &amp; Experience</span>
              </h3>
              <p className="text-slate-700">{job.educationLabel}</p>
              <p className="text-xs text-slate-500">
                Experience required: {job.experienceRequired}
              </p>
            </div>
          </section>

          {/* Eligibility Criteria */}
          {job.eligibilityCriteria.length > 0 && (
            <section className="space-y-2 pt-4 border-t border-slate-100">
              <h3 className="font-display text-sm font-bold text-slate-900">
                Eligibility Criteria
              </h3>
              <ul className="space-y-1.5 list-disc pl-5 text-sm text-slate-600 leading-relaxed">
                {job.eligibilityCriteria.map((criterion) => (
                  <li key={criterion}>{criterion}</li>
                ))}
              </ul>
            </section>
          )}

          {/* Selection Process */}
          {job.selectionProcess.length > 0 && (
            <section className="space-y-2 pt-4 border-t border-slate-100">
              <h3 className="font-display text-sm font-bold text-slate-900">
                Selection Process
              </h3>
              <ol className="space-y-1.5 text-sm text-slate-600">
                {job.selectionProcess.map((step, index) => (
                  <li key={step} className="flex items-start gap-2.5">
                    <span className="font-mono text-xs font-semibold text-indigo-700 mt-0.5 tabular-nums">
                      0{index + 1}.
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </section>
          )}
        </div>
      )}
    </Modal>
  );
}
