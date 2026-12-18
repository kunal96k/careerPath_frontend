import React from 'react';
import {
  AlertCircle,
  Briefcase,
  Calendar,
  ExternalLink,
  Eye,
  GraduationCap,
  MapPin,
} from 'lucide-react';
import type { CompanyRecord } from '../../../data/adminCompaniesMockData';
import type { AdminJobRecord } from '../../../data/adminJobsMockData';
import {
  formatJobSalaryDisplay,
  getTodayJobIsoDate,
  resolveEffectiveJobStatus,
} from '../../../utils/adminJobsHelpers';
import { formatIsoDateDisplay } from '../../../utils/adminStudentsHelpers';
import { getSafeExternalUrl } from '../../../utils/inputSecurity';
import { Modal } from '../../common/Modal';
import { PrimaryButton } from '../../common/PrimaryButton';
import { CompanyLogoAvatar } from '../companies/CompanySharedComponents';

interface StudentJobPreviewModalProps {
  job: AdminJobRecord | null;
  company?: CompanyRecord;
  isOpen: boolean;
  onClose: () => void;
}

/**
 * Mirrors the exact visual structure and information hierarchy of the Student Dashboard
 * JobDetailsModal (`src/components/jobs/JobDetailsModal.tsx`) in read-only preview mode.
 */
export function StudentJobPreviewModal({
  job,
  company,
  isOpen,
  onClose,
}: StudentJobPreviewModalProps) {
  if (!job) return null;

  const effectiveStatus = resolveEffectiveJobStatus(job, getTodayJobIsoDate());
  const isOpenForStudents = effectiveStatus === 'Published' && job.applicationsEnabled;
  const companyName = company?.name ?? 'Selected Company';
  const safeWebsite = getSafeExternalUrl(company?.website);
  const salaryLabel = formatJobSalaryDisplay(job);

  const eligibilityLines: string[] = [
    job.minimumQualification ? `Minimum Qualification: ${job.minimumQualification}` : '',
    job.minimumScore ? `Minimum Score / CGPA: ${job.minimumScore}` : '',
    job.additionalEligibilityInstructions || '',
    'Visible to students assigned by the Placement Cell.',
  ].filter(Boolean);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={job.title || 'Untitled Job Opening'}
      subtitle={`${companyName} · ${job.location || 'Location TBD'} (${job.workMode})`}
      maxWidthClass="max-w-2xl"
      fullScreenMobile
      footer={
        <div className="w-full flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-2.5">
          <PrimaryButton
            type="button"
            variant="secondary"
            fullWidth={false}
            onClick={onClose}
            className="w-full sm:w-auto"
          >
            Close Preview
          </PrimaryButton>
          <PrimaryButton
            type="button"
            fullWidth={false}
            disabled
            className="w-full sm:w-auto opacity-75"
          >
            {isOpenForStudents ? 'Apply Now (Student Preview Only)' : 'Applications Closed (Preview)'}
          </PrimaryButton>
        </div>
      }
    >
      <div className="space-y-5">
        {/* Preview-Only Notice */}
        <div className="flex items-center gap-2 rounded-xl border border-blue-200 bg-blue-50/70 px-3.5 py-2.5 text-xs text-blue-900">
          <Eye className="h-4 w-4 text-[#2563EB] shrink-0" aria-hidden="true" />
          <span>
            <strong>Student-Facing Preview:</strong> This shows exactly how eligible students will
            see this job listing in their Jobs portal. Actions are disabled in preview mode.
          </span>
        </div>

        {/* Company Header & Key Specs (mirrors Student JobDetailsModal) */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-slate-100">
          <div className="flex items-center gap-3 min-w-0">
            <CompanyLogoAvatar
              name={companyName}
              initials={company?.initials ?? 'CO'}
              logoTint={company?.logoTint ?? 'bg-blue-50 text-[#2563EB]'}
              logoUrl={company?.logoUrl}
              size="lg"
            />
            <div className="min-w-0">
              <p className="font-display text-base font-bold text-slate-900 truncate">
                {companyName}
              </p>
              {safeWebsite && (
                <a
                  href={safeWebsite}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:underline underline-offset-2"
                >
                  <span>{safeWebsite.replace(/^https?:\/\//, '')}</span>
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span
              className={`inline-flex items-center rounded-md border px-2 py-1 font-semibold ${
                isOpenForStudents
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                  : 'border-slate-200 bg-slate-100 text-slate-600'
              }`}
            >
              {isOpenForStudents ? 'Open for Applications' : effectiveStatus}
            </span>
          </div>
        </div>

        {!isOpenForStudents && (
          <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50/70 px-3.5 py-3 text-xs text-amber-900 leading-relaxed">
            <AlertCircle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              This job is currently <strong>{effectiveStatus}</strong> and will not accept student
              applications until it is published with a valid deadline.
            </span>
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
              {job.location || 'TBD'} · {job.workMode}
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
            <dd className="font-mono tabular-nums font-semibold text-slate-900">{salaryLabel}</dd>
          </div>
          <div className="space-y-0.5">
            <dt className="text-slate-500 flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
              <span>Deadline</span>
            </dt>
            <dd className="font-mono tabular-nums font-semibold text-slate-900">
              {job.applicationDeadline ? formatIsoDateDisplay(job.applicationDeadline) : 'TBD'}
            </dd>
          </div>
        </dl>

        {/* Company Information */}
        {company?.description && (
          <section className="space-y-1.5">
            <h3 className="font-display text-sm font-bold text-slate-900">About {companyName}</h3>
            <p className="text-sm text-slate-600 leading-relaxed">{company.description}</p>
          </section>
        )}

        {/* Job Description */}
        <section className="space-y-1.5 pt-4 border-t border-slate-100">
          <h3 className="font-display text-sm font-bold text-slate-900">Job Description</h3>
          {job.summary && (
            <p className="text-sm font-medium text-slate-800 leading-relaxed">{job.summary}</p>
          )}
          <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">
            {job.description || 'Full job description will appear here.'}
          </p>
        </section>

        {/* Roles & Responsibilities */}
        {job.responsibilities.length > 0 && (
          <section className="space-y-2 pt-4 border-t border-slate-100">
            <h3 className="font-display text-sm font-bold text-slate-900">
              Roles &amp; Responsibilities
            </h3>
            <ul className="space-y-1.5 list-disc pl-5 text-sm text-slate-600 leading-relaxed">
              {job.responsibilities.map((item, idx) => (
                <li key={idx}>{item}</li>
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
              {job.requiredSkills.length > 0 ? job.requiredSkills.join(' · ') : 'Not specified'}
            </p>
            {job.preferredSkills.length > 0 && (
              <p className="text-xs text-slate-500 mt-1">
                Preferred: {job.preferredSkills.join(' · ')}
              </p>
            )}
          </div>

          <div className="space-y-1">
            <h3 className="font-display text-sm font-bold text-slate-900 flex items-center gap-1.5">
              <GraduationCap className="h-4 w-4 text-indigo-600" aria-hidden="true" />
              <span>Education &amp; Experience</span>
            </h3>
            <p className="text-slate-700">
              {job.educationalRequirements || job.requiredQualifications || 'Graduate'}
            </p>
            <p className="text-xs text-slate-500">
              Experience: {job.experienceRequirements || job.experienceLevel}
            </p>
          </div>
        </section>

        {/* Eligibility Criteria */}
        <section className="space-y-2 pt-4 border-t border-slate-100">
          <h3 className="font-display text-sm font-bold text-slate-900">Eligibility Criteria</h3>
          <ul className="space-y-1.5 list-disc pl-5 text-sm text-slate-600 leading-relaxed">
            {eligibilityLines.map((criterion, idx) => (
              <li key={idx}>{criterion}</li>
            ))}
          </ul>
        </section>

        {/* Selection Process */}
        {job.selectionProcess.length > 0 && (
          <section className="space-y-2 pt-4 border-t border-slate-100">
            <h3 className="font-display text-sm font-bold text-slate-900">Selection Process</h3>
            <ol className="space-y-1.5 text-sm text-slate-600">
              {job.selectionProcess.map((step, index) => (
                <li key={index} className="flex items-start gap-2.5">
                  <span className="font-mono text-xs font-semibold text-indigo-700 mt-0.5 tabular-nums">
                    {String(index + 1).padStart(2, '0')}.
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </section>
        )}

        {/* Application Instructions */}
        {job.applicationInstructions && (
          <section className="space-y-1.5 pt-4 border-t border-slate-100">
            <h3 className="font-display text-sm font-bold text-slate-900">
              Application Instructions
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">{job.applicationInstructions}</p>
          </section>
        )}
      </div>
    </Modal>
  );
}
