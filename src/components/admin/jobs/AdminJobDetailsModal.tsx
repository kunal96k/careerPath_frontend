import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Briefcase,
  Calendar,
  CheckCircle2,
  ClipboardList,
  Edit3,
  Eye,
  FileText,
  GraduationCap,
  PauseCircle,
  Send,
  Settings2,
  XCircle,
} from 'lucide-react';
import type { CompanyRecord } from '../../../data/adminCompaniesMockData';
import type { AdminJobRecord } from '../../../data/adminJobsMockData';
import {
  formatJobSalaryDisplay,
  getTodayJobIsoDate,
  resolveEffectiveJobStatus,
} from '../../../utils/adminJobsHelpers';
import { formatIsoDateDisplay } from '../../../utils/adminStudentsHelpers';
import { Modal } from '../../common/Modal';
import { PrimaryButton } from '../../common/PrimaryButton';
import { CompanyLogoAvatar } from '../companies/CompanySharedComponents';
import { JobStatusBadge } from './JobSharedComponents';

type JobDetailsTab = 'overview' | 'description' | 'eligibility' | 'application' | 'publishing';

interface AdminJobDetailsModalProps {
  job: AdminJobRecord | null;
  company?: CompanyRecord;
  isOpen: boolean;
  onClose: () => void;
  onEdit: (job: AdminJobRecord) => void;
  onPreviewStudentView: (job: AdminJobRecord) => void;
  onPublish?: (job: AdminJobRecord) => void;
  onPause?: (job: AdminJobRecord) => void;
  onCloseJob?: (job: AdminJobRecord) => void;
}

export function AdminJobDetailsModal({
  job,
  company,
  isOpen,
  onClose,
  onEdit,
  onPreviewStudentView,
  onPublish,
  onPause,
  onCloseJob,
}: AdminJobDetailsModalProps) {
  const [activeTab, setActiveTab] = useState<JobDetailsTab>('overview');

  useEffect(() => {
    if (isOpen) setActiveTab('overview');
  }, [isOpen, job?.id]);

  if (!job) return null;

  const effectiveStatus = resolveEffectiveJobStatus(job, getTodayJobIsoDate());
  const companyName = company?.name ?? 'Unknown Company';

  const tabs: Array<{ id: JobDetailsTab; label: string; Icon: typeof Briefcase }> = [
    { id: 'overview', label: 'Overview', Icon: Briefcase },
    { id: 'description', label: 'Description', Icon: FileText },
    { id: 'eligibility', label: 'Eligibility', Icon: GraduationCap },
    { id: 'application', label: 'Application Info', Icon: ClipboardList },
    { id: 'publishing', label: 'Publishing Info', Icon: Settings2 },
  ];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={job.title}
      subtitle={`${companyName} · ${job.jobCode}`}
      maxWidthClass="max-w-4xl"
      fullScreenMobile
      footer={
        <div className="w-full flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onPreviewStudentView(job)}
              className="inline-flex items-center gap-1.5 min-h-[38px] rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <Eye className="h-3.5 w-3.5 text-[#2563EB]" aria-hidden="true" />
              <span>Preview Student View</span>
            </button>
            {(effectiveStatus === 'Draft' || effectiveStatus === 'Paused') && onPublish && (
              <button
                type="button"
                onClick={() => onPublish(job)}
                className="inline-flex items-center gap-1.5 min-h-[38px] rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-700 hover:bg-emerald-100 cursor-pointer"
              >
                <Send className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Publish Job</span>
              </button>
            )}
            {effectiveStatus === 'Published' && onPause && (
              <button
                type="button"
                onClick={() => onPause(job)}
                className="inline-flex items-center gap-1.5 min-h-[38px] rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2 text-xs font-semibold text-amber-800 hover:bg-amber-100 cursor-pointer"
              >
                <PauseCircle className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Pause</span>
              </button>
            )}
            {(effectiveStatus === 'Published' || effectiveStatus === 'Paused') && onCloseJob && (
              <button
                type="button"
                onClick={() => onCloseJob(job)}
                className="inline-flex items-center gap-1.5 min-h-[38px] rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                <XCircle className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                <span>Close Job</span>
              </button>
            )}
          </div>

          <div className="flex items-center justify-end gap-2">
            <PrimaryButton
              type="button"
              variant="secondary"
              fullWidth={false}
              onClick={onClose}
              className="min-h-[38px]"
            >
              Close
            </PrimaryButton>
            <PrimaryButton
              type="button"
              variant="brand"
              fullWidth={false}
              leftIcon={<Edit3 className="h-3.5 w-3.5" aria-hidden="true" />}
              onClick={() => {
                onClose();
                onEdit(job);
              }}
              className="min-h-[38px]"
            >
              Edit Job
            </PrimaryButton>
          </div>
        </div>
      }
    >
      <div className="space-y-5">
        {/* Identity Strip */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50/70 p-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <CompanyLogoAvatar
              name={companyName}
              initials={company?.initials ?? 'CO'}
              logoTint={company?.logoTint ?? 'bg-blue-50 text-[#2563EB]'}
              logoUrl={company?.logoUrl}
              size="lg"
            />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-display text-base font-bold text-slate-900 truncate">
                  {job.title}
                </h3>
                <JobStatusBadge status={effectiveStatus} />
                {job.featured && (
                  <span className="inline-flex items-center rounded-md border border-blue-200 bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-[#2563EB]">
                    Featured
                  </span>
                )}
              </div>
              <p className="mt-0.5 text-xs text-slate-500 truncate">
                {companyName} · {job.department || job.category} · {job.location} ({job.workMode})
              </p>
            </div>
          </div>
          <div className="text-left sm:text-right shrink-0">
            <p className="font-mono text-sm font-bold text-slate-900 tabular-nums">
              {formatJobSalaryDisplay(job)}
            </p>
            <p className="text-[11px] text-slate-500 font-mono tabular-nums">
              {job.openPositions} openings · {job.applicationsCount} applications
            </p>
          </div>
        </div>

        {effectiveStatus === 'Expired' && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800"
          >
            <AlertTriangle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <p className="font-semibold">Expired Job Opportunity</p>
              <p className="mt-0.5 text-rose-700">
                {job.expiryReason ||
                  `Application deadline (${formatIsoDateDisplay(job.applicationDeadline)}) has passed. This job is hidden from active student job feeds while preserving all ${job.applicationsCount} historical applications.`}
              </p>
            </div>
          </div>
        )}

        {/* Section Tabs */}
        <div
          role="tablist"
          aria-label="Job details sections"
          className="flex items-center gap-1 overflow-x-auto border-b border-slate-200 pb-px"
        >
          {tabs.map((tab) => {
            const Icon = tab.Icon;
            const selected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold whitespace-nowrap border-b-2 transition-colors cursor-pointer shrink-0 ${
                  selected
                    ? 'border-[#2563EB] text-[#2563EB]'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
            <div className="rounded-xl border border-slate-200/80 bg-white px-3.5 py-3">
              <dt className="text-slate-500 font-medium">Company</dt>
              <dd className="mt-1 font-semibold text-slate-900">{companyName}</dd>
            </div>
            <div className="rounded-xl border border-slate-200/80 bg-white px-3.5 py-3">
              <dt className="text-slate-500 font-medium">Location &amp; Work Mode</dt>
              <dd className="mt-1 font-semibold text-slate-900">
                {job.location} · {job.workMode}
              </dd>
            </div>
            <div className="rounded-xl border border-slate-200/80 bg-white px-3.5 py-3">
              <dt className="text-slate-500 font-medium">Employment Type</dt>
              <dd className="mt-1 font-semibold text-slate-900">{job.employmentType}</dd>
            </div>
            <div className="rounded-xl border border-slate-200/80 bg-white px-3.5 py-3">
              <dt className="text-slate-500 font-medium">Salary / CTC</dt>
              <dd className="mt-1 font-mono font-semibold text-slate-900 tabular-nums">
                {formatJobSalaryDisplay(job)}
              </dd>
            </div>
            <div className="rounded-xl border border-slate-200/80 bg-white px-3.5 py-3">
              <dt className="text-slate-500 font-medium">Number of Openings</dt>
              <dd className="mt-1 font-mono font-semibold text-slate-900 tabular-nums">
                {job.openPositions}
              </dd>
            </div>
            <div className="rounded-xl border border-slate-200/80 bg-white px-3.5 py-3">
              <dt className="text-slate-500 font-medium">Current Status</dt>
              <dd className="mt-1">
                <JobStatusBadge status={effectiveStatus} />
              </dd>
            </div>
            {job.benefits.length > 0 && (
              <div className="rounded-xl border border-slate-200/80 bg-white px-3.5 py-3 sm:col-span-2 lg:col-span-3">
                <dt className="text-slate-500 font-medium">Benefits &amp; Additional Compensation</dt>
                <dd className="mt-1 text-slate-800">
                  {job.benefits.join(' · ')}
                  {job.additionalCompensation ? ` — ${job.additionalCompensation}` : ''}
                </dd>
              </div>
            )}
          </dl>
        )}

        {/* Description Tab */}
        {activeTab === 'description' && (
          <div className="space-y-4 text-xs sm:text-sm">
            <div className="space-y-1">
              <h4 className="font-semibold text-slate-900">Job Summary</h4>
              <p className="text-slate-600 leading-relaxed">{job.summary}</p>
            </div>
            <div className="space-y-1 pt-3 border-t border-slate-100">
              <h4 className="font-semibold text-slate-900">Full Description</h4>
              <p className="text-slate-600 leading-relaxed whitespace-pre-line">{job.description}</p>
            </div>
            {job.responsibilities.length > 0 && (
              <div className="space-y-1.5 pt-3 border-t border-slate-100">
                <h4 className="font-semibold text-slate-900">Key Responsibilities</h4>
                <ul className="list-disc pl-5 space-y-1 text-slate-600">
                  {job.responsibilities.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </div>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-slate-100">
              <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5">
                <h4 className="text-xs font-semibold text-slate-900">Required Skills</h4>
                <p className="mt-1 text-xs text-slate-700 leading-relaxed">
                  {job.requiredSkills.length > 0 ? job.requiredSkills.join(' · ') : 'None specified'}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5">
                <h4 className="text-xs font-semibold text-slate-900">Preferred Skills</h4>
                <p className="mt-1 text-xs text-slate-700 leading-relaxed">
                  {job.preferredSkills.length > 0 ? job.preferredSkills.join(' · ') : 'None specified'}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Eligibility Tab */}
        {activeTab === 'eligibility' && (
          <div className="space-y-4 text-xs">
            {(job.eligibleCourses.length > 0 || job.eligibleBatches.length > 0) ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {job.eligibleCourses.length > 0 && (
                  <div className="rounded-xl border border-slate-200/80 bg-white p-3.5">
                    <p className="text-slate-500 font-medium">Eligible Courses</p>
                    <ul className="mt-1.5 space-y-1 font-semibold text-slate-900">
                      {job.eligibleCourses.map((c) => (
                        <li key={c} className="flex items-center gap-1.5">
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" aria-hidden="true" />
                          <span>{c}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {job.eligibleBatches.length > 0 && (
                  <div className="rounded-xl border border-slate-200/80 bg-white p-3.5">
                    <p className="text-slate-500 font-medium">Eligible Batches</p>
                    <ul className="mt-1.5 space-y-1 font-semibold text-slate-900">
                      {job.eligibleBatches.map((b) => (
                        <li key={b} className="flex items-center gap-1.5">
                          <CheckCircle2 className="h-3.5 w-3.5 text-[#2563EB] shrink-0" aria-hidden="true" />
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ) : (
              <div className="rounded-xl border border-blue-200/80 bg-blue-50/60 px-3.5 py-2.5 text-blue-900">
                Visible exclusively to students explicitly assigned by the Placement Cell.
              </div>
            )}

            <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              <div className="rounded-xl border border-slate-200/80 bg-white px-3.5 py-3">
                <dt className="text-slate-500 font-medium">Qualification</dt>
                <dd className="mt-1 font-semibold text-slate-900">
                  {job.minimumQualification || '—'}
                </dd>
              </div>
              <div className="rounded-xl border border-slate-200/80 bg-white px-3.5 py-3">
                <dt className="text-slate-500 font-medium">Min. Percentage / CGPA</dt>
                <dd className="mt-1 font-semibold text-slate-900">{job.minimumScore || 'Not specified'}</dd>
              </div>
              <div className="rounded-xl border border-slate-200/80 bg-white px-3.5 py-3">
                <dt className="text-slate-500 font-medium">Experience Level</dt>
                <dd className="mt-1 font-semibold text-slate-900">{job.experienceLevel}</dd>
              </div>
            </dl>

            {job.additionalEligibilityInstructions && (
              <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5">
                <p className="font-semibold text-slate-800">Additional Eligibility Instructions</p>
                <p className="mt-1 text-slate-600 leading-relaxed">
                  {job.additionalEligibilityInstructions}
                </p>
              </div>
            )}
          </div>
        )}

        {/* Application Information Tab */}
        {activeTab === 'application' && (
          <div className="space-y-4 text-xs">
            <dl className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="rounded-xl border border-slate-200/80 bg-white px-3.5 py-3">
                <dt className="text-slate-500 font-medium flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                  <span>Application Start Date</span>
                </dt>
                <dd className="mt-1 font-mono font-semibold text-slate-900 tabular-nums">
                  {job.applicationStartDate ? formatIsoDateDisplay(job.applicationStartDate) : '—'}
                </dd>
              </div>
              <div className="rounded-xl border border-slate-200/80 bg-white px-3.5 py-3">
                <dt className="text-slate-500 font-medium flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                  <span>Application Deadline</span>
                </dt>
                <dd className="mt-1 font-mono font-semibold text-slate-900 tabular-nums">
                  {job.applicationDeadline ? formatIsoDateDisplay(job.applicationDeadline) : '—'}
                </dd>
              </div>
              <div className="rounded-xl border border-slate-200/80 bg-white px-3.5 py-3">
                <dt className="text-slate-500 font-medium">Total Applications</dt>
                <dd className="mt-1 font-mono text-base font-bold text-[#2563EB] tabular-nums">
                  {job.applicationsCount}
                </dd>
              </div>
            </dl>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="rounded-xl border border-slate-200/80 bg-white p-3.5">
                <p className="font-semibold text-slate-900">Selection Process</p>
                {job.selectionProcess.length > 0 ? (
                  <ol className="mt-2 space-y-1 text-slate-600">
                    {job.selectionProcess.map((step, i) => (
                      <li key={i}>
                        <span className="font-mono font-semibold text-slate-500 mr-1.5">
                          0{i + 1}.
                        </span>
                        {step}
                      </li>
                    ))}
                  </ol>
                ) : (
                  <p className="mt-1 text-slate-400">Not defined</p>
                )}
              </div>
              <div className="rounded-xl border border-slate-200/80 bg-white p-3.5">
                <p className="font-semibold text-slate-900">Required Documents</p>
                {job.requiredDocuments.length > 0 ? (
                  <ul className="mt-2 list-disc pl-4 space-y-1 text-slate-600">
                    {job.requiredDocuments.map((doc, i) => (
                      <li key={i}>{doc}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-1 text-slate-400">Standard CareerPath resume</p>
                )}
              </div>
            </div>

            {job.applicationInstructions && (
              <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5">
                <p className="font-semibold text-slate-800">Application Instructions</p>
                <p className="mt-1 text-slate-600 leading-relaxed">{job.applicationInstructions}</p>
              </div>
            )}
          </div>
        )}

        {/* Publishing Information Tab */}
        {activeTab === 'publishing' && (
          <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
            <div className="rounded-xl border border-slate-200/80 bg-white px-3.5 py-3">
              <dt className="text-slate-500 font-medium">Created Date</dt>
              <dd className="mt-1 font-mono font-semibold text-slate-900 tabular-nums">
                {formatIsoDateDisplay(job.createdDate)}
              </dd>
            </div>
            <div className="rounded-xl border border-slate-200/80 bg-white px-3.5 py-3">
              <dt className="text-slate-500 font-medium">Last Updated</dt>
              <dd className="mt-1 font-mono font-semibold text-slate-900 tabular-nums">
                {formatIsoDateDisplay(job.lastUpdated)}
              </dd>
            </div>
            <div className="rounded-xl border border-slate-200/80 bg-white px-3.5 py-3">
              <dt className="text-slate-500 font-medium">Published Date</dt>
              <dd className="mt-1 font-mono font-semibold text-slate-900 tabular-nums">
                {job.publishedDate ? formatIsoDateDisplay(job.publishedDate) : 'Not yet published'}
              </dd>
            </div>
            <div className="rounded-xl border border-slate-200/80 bg-white px-3.5 py-3">
              <dt className="text-slate-500 font-medium">Created By</dt>
              <dd className="mt-1 font-semibold text-slate-900">{job.createdBy}</dd>
            </div>
            <div className="rounded-xl border border-slate-200/80 bg-white px-3.5 py-3">
              <dt className="text-slate-500 font-medium">Current Visibility</dt>
              <dd className="mt-1 font-semibold text-slate-900">{job.visibility}</dd>
            </div>
            <div className="rounded-xl border border-slate-200/80 bg-white px-3.5 py-3">
              <dt className="text-slate-500 font-medium">Application Intake</dt>
              <dd className="mt-1 font-semibold text-slate-900">
                {effectiveStatus === 'Published' && job.applicationsEnabled
                  ? 'Accepting Applications'
                  : 'Intake Closed / Paused'}
              </dd>
            </div>
          </dl>
        )}
      </div>
    </Modal>
  );
}
