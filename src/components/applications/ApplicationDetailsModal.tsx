import {
  Briefcase,
  Building2,
  CalendarDays,
  FileText,
  GitCommitVertical,
  Globe,
  MapPin,
  MessageSquare,
} from 'lucide-react';
import type { StudentApplication } from '../../data/applicationsMockData';
import { Modal } from '../common/Modal';
import { PrimaryButton } from '../common/PrimaryButton';
import { StatusBadge } from '../common/StatusBadge';
import { CompanyLogoAvatar } from '../admin/companies/CompanySharedComponents';
import { OfferDetailsCard } from './OfferDetailsCard';

interface ApplicationDetailsModalProps {
  application: StudentApplication | null;
  onClose: () => void;
  onViewTimeline: (application: StudentApplication) => void;
}

export function ApplicationDetailsModal({
  application,
  onClose,
  onViewTimeline,
}: ApplicationDetailsModalProps) {
  return (
    <Modal
      isOpen={Boolean(application)}
      onClose={onClose}
      title={application ? application.designation : 'Application Details'}
      subtitle={
        application
          ? `${application.company} · ${application.id}`
          : undefined
      }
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
            Close
          </PrimaryButton>
          {application && (
            <PrimaryButton
              type="button"
              fullWidth={false}
              onClick={() => onViewTimeline(application)}
              leftIcon={<GitCommitVertical className="h-4 w-4" />}
              className="w-full sm:w-auto"
            >
              View Application Timeline
            </PrimaryButton>
          )}
        </div>
      }
    >
      {application && (
        <div className="space-y-5">
          {/* A. Company Details */}
          <section className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-4 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Company Details
            </h3>
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
              <div className="flex items-start gap-3 min-w-0">
                <CompanyLogoAvatar
                  name={application.company}
                  initials={application.companyInitials}
                  logoTint={application.companyTint}
                  logoUrl={application.companyLogoUrl}
                  size="lg"
                />
                <div className="min-w-0 space-y-1">
                  <p className="font-display text-base font-semibold text-slate-900">
                    {application.company}
                  </p>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                      {application.companyLocation}
                    </span>
                    {application.companyWebsite && (
                      <span className="inline-flex items-center gap-1 font-mono text-[11px] text-indigo-700 break-words min-w-0">
                        <Globe className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span className="truncate">
                          {application.companyWebsite.replace(/^https?:\/\//, '')}
                        </span>
                      </span>
                    )}
                  </div>
                </div>
              </div>
              <div className="self-start shrink-0">
                <StatusBadge status={application.status} />
              </div>
            </div>
          </section>

          {/* Offer / Selection Highlight if applicable */}
          {application.offer &&
            (application.status === 'Selected' || application.status === 'Offered') && (
              <OfferDetailsCard
                company={application.company}
                designation={application.designation}
                offer={application.offer}
              />
            )}

          {/* B. Job Information */}
          <section className="space-y-3">
            <h3 className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <Briefcase className="h-3.5 w-3.5" aria-hidden="true" />
              Job Information
            </h3>
            <div className="rounded-xl border border-slate-200/80 bg-white p-4 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <p className="text-slate-500">Job Title</p>
                  <p className="mt-0.5 font-semibold text-slate-900">{application.designation}</p>
                </div>
                <div>
                  <p className="text-slate-500">Compensation / Package</p>
                  <p className="mt-0.5 font-mono font-semibold text-slate-900">
                    {application.salaryPackage}
                  </p>
                </div>
                <div>
                  <p className="text-slate-500">Employment Type &amp; Work Mode</p>
                  <p className="mt-0.5 font-medium text-slate-800">
                    {application.employmentType} · {application.workMode}
                  </p>
                </div>
                <div>
                  <p className="text-slate-500">Job Category</p>
                  <p className="mt-0.5 font-medium text-slate-800">{application.jobCategory}</p>
                </div>
              </div>

              <div className="border-t border-slate-100 pt-3">
                <p className="text-xs font-medium text-slate-500">Role Summary</p>
                <p className="mt-1 text-xs sm:text-sm text-slate-700 leading-relaxed">
                  {application.jobDescriptionSummary}
                </p>
              </div>

              <div className="border-t border-slate-100 pt-3">
                <p className="text-xs font-medium text-slate-500">Required Skills</p>
                <p className="mt-1 text-xs sm:text-sm font-medium text-slate-800">
                  {application.skills.join(' · ')}
                </p>
              </div>
            </div>
          </section>

          {/* C. Application Information */}
          <section className="space-y-3">
            <h3 className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <FileText className="h-3.5 w-3.5" aria-hidden="true" />
              Application Information
            </h3>
            <dl className="rounded-xl border border-slate-200/80 bg-white divide-y divide-slate-100 text-xs">
              <div className="flex items-center justify-between gap-3 px-4 py-2.5">
                <dt className="text-slate-500">Application ID</dt>
                <dd className="font-mono font-semibold text-slate-900">{application.id}</dd>
              </div>
              <div className="flex items-center justify-between gap-3 px-4 py-2.5">
                <dt className="inline-flex items-center gap-1.5 text-slate-500">
                  <CalendarDays className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                  Applied Date
                </dt>
                <dd className="font-mono font-medium text-slate-800">{application.appliedDate}</dd>
              </div>
              <div className="flex items-center justify-between gap-3 px-4 py-2.5">
                <dt className="text-slate-500">Last Updated</dt>
                <dd className="font-mono font-medium text-slate-800">
                  {application.lastUpdatedDate}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3 px-4 py-2.5">
                <dt className="text-slate-500">Submitted Resume</dt>
                <dd className="font-mono font-medium text-indigo-700 truncate">
                  {application.resumeFileName}
                </dd>
              </div>
              {application.applicationMessage && (
                <div className="px-4 py-3 space-y-1">
                  <dt className="inline-flex items-center gap-1.5 text-slate-500">
                    <MessageSquare className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                    Application Note
                  </dt>
                  <dd className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                    &ldquo;{application.applicationMessage}&rdquo;
                  </dd>
                </div>
              )}
            </dl>
          </section>

          {/* D. Recruitment Information */}
          <section className="space-y-3">
            <h3 className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <Building2 className="h-3.5 w-3.5" aria-hidden="true" />
              Recruitment Information
            </h3>
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 space-y-3 text-xs sm:text-sm">
              <div>
                <p className="text-xs font-medium text-slate-500">Current Recruitment Stage</p>
                <p className="mt-0.5 font-semibold text-slate-900">{application.currentStage}</p>
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500">HR Remarks</p>
                <p className="mt-0.5 text-slate-700 leading-relaxed">{application.hrRemarks}</p>
              </div>
              {application.nextAction && (
                <div className="rounded-lg border border-indigo-200/70 bg-indigo-50/60 px-3.5 py-2.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
                    Next Action
                  </p>
                  <p className="mt-0.5 text-xs sm:text-sm text-indigo-950 dark:text-indigo-100 leading-relaxed">
                    {application.nextAction}
                  </p>
                </div>
              )}
            </div>
          </section>
        </div>
      )}
    </Modal>
  );
}
