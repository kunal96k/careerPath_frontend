import React, { useEffect, useState } from 'react';
import {
  Briefcase,
  Building2,
  Calendar,
  Download,
  Edit3,
  ExternalLink,
  Eye,
  FileText,
  History,
  IndianRupee,
  Lock,
  UserCheck,
} from 'lucide-react';
import type { AdminManagedApplication } from '../../../data/adminApplicationsMockData';
import type { CompanyRecord } from '../../../data/adminCompaniesMockData';
import type {
  AdminPlacementRecord,
  PlacementDocument,
} from '../../../data/adminPlacementsMockData';
import type { AdminStudentRecord } from '../../../data/adminStudentsMockData';
import { formatCompensationDisplay } from '../../../utils/adminPlacementsHelpers';
import { formatIsoDateDisplay } from '../../../utils/adminStudentsHelpers';
import { getSafeExternalUrl } from '../../../utils/inputSecurity';
import { Modal } from '../../common/Modal';
import { PrimaryButton } from '../../common/PrimaryButton';
import { CompanyLogoAvatar } from '../companies/CompanySharedComponents';
import { StudentAvatar } from '../students/StudentSharedComponents';
import {
  JoiningStatusBadge,
  PlacementStatusBadge,
} from './PlacementSharedComponents';

export type PlacementDetailsTab = 'overview' | 'compensation' | 'documents' | 'history';

interface PlacementDetailsModalProps {
  placement: AdminPlacementRecord | null;
  student?: AdminStudentRecord;
  company?: CompanyRecord;
  primaryContactName?: string;
  application?: AdminManagedApplication;
  isOpen: boolean;
  initialTab?: PlacementDetailsTab;
  onClose: () => void;
  onViewStudentProfile: (student: AdminStudentRecord) => void;
  onViewCompany: () => void;
  onEditPlacement: (placement: AdminPlacementRecord) => void;
  onUpdateJoiningStatus: (placement: AdminPlacementRecord) => void;
  onDownloadRecord: (placement: AdminPlacementRecord) => void;
  onPreviewDocument: (placement: AdminPlacementRecord, doc: PlacementDocument) => void;
}

export function PlacementDetailsModal({
  placement,
  student,
  company,
  primaryContactName,
  application,
  isOpen,
  initialTab = 'overview',
  onClose,
  onViewStudentProfile,
  onViewCompany,
  onEditPlacement,
  onUpdateJoiningStatus,
  onDownloadRecord,
  onPreviewDocument,
}: PlacementDetailsModalProps) {
  const [activeTab, setActiveTab] = useState<PlacementDetailsTab>(initialTab);

  useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab);
    }
  }, [isOpen, placement?.id, initialTab]);

  if (!placement) return null;

  const studentName = student?.fullName ?? 'Unknown Student';
  const companyName = company?.name ?? 'Unknown Company';
  const safeWebsite = company?.website ? getSafeExternalUrl(company.website) : null;

  // Section E: Only display timeline events supported by actual dates!
  const timelineEvents: Array<{ label: string; isoDate: string; detail: string }> = [];
  if (application?.appliedDate) {
    timelineEvents.push({
      label: 'Application Submitted',
      isoDate: application.appliedDate,
      detail: `Linked application ${application.applicationCode}`,
    });
  }
  if (application?.selectedDate) {
    timelineEvents.push({
      label: 'Candidate Selected',
      isoDate: application.selectedDate,
      detail: 'Cleared hiring partner selection rounds',
    });
  }
  if (placement.offerDate) {
    timelineEvents.push({
      label: 'Offer Issued',
      isoDate: placement.offerDate,
      detail: `${placement.designation} (${formatCompensationDisplay(placement)})`,
    });
  }
  if (placement.offerAcceptanceDate) {
    timelineEvents.push({
      label: 'Offer Accepted',
      isoDate: placement.offerAcceptanceDate,
      detail: 'Student accepted official offer terms',
    });
  }
  if (placement.placementDate) {
    timelineEvents.push({
      label: 'Placement Confirmed',
      isoDate: placement.placementDate,
      detail: `Verified by ${placement.updatedBy}`,
    });
  }
  if (placement.expectedJoiningDate) {
    timelineEvents.push({
      label: 'Expected Joining Date',
      isoDate: placement.expectedJoiningDate,
      detail: `${placement.workLocation || 'Partner Campus'} (${placement.workMode})`,
    });
  }
  if (placement.actualJoiningDate) {
    timelineEvents.push({
      label: 'Actual Joining Date',
      isoDate: placement.actualJoiningDate,
      detail: 'Candidate onboarded and joining verified',
    });
  }

  const tabs: Array<{ id: PlacementDetailsTab; label: string; Icon: typeof Briefcase }> = [
    { id: 'overview', label: 'Student & Role', Icon: Briefcase },
    { id: 'compensation', label: 'Compensation & Timeline', Icon: IndianRupee },
    { id: 'documents', label: `Documents (${placement.documents.length})`, Icon: FileText },
    { id: 'history', label: `History (${placement.history.length})`, Icon: History },
  ];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`${studentName} — ${placement.designation}`}
      subtitle={`${placement.placementCode} · ${companyName} · AY ${placement.academicYear}`}
      maxWidthClass="max-w-4xl"
      fullScreenMobile
      footer={
        <div className="w-full flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onClose();
                onEditPlacement(placement);
              }}
              className="inline-flex items-center gap-1.5 min-h-[38px] rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Edit Placement</span>
            </button>
            {placement.placementStatus !== 'Placement Cancelled' && (
              <button
                type="button"
                onClick={() => onUpdateJoiningStatus(placement)}
                className="inline-flex items-center gap-1.5 min-h-[38px] rounded-xl border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-semibold text-[#2563EB] hover:bg-blue-100 cursor-pointer"
              >
                <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Update Joining Status</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => onDownloadRecord(placement)}
              className="inline-flex items-center gap-1.5 min-h-[38px] rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Download Summary</span>
            </button>
          </div>
          <PrimaryButton
            type="button"
            variant="secondary"
            fullWidth={false}
            onClick={onClose}
            className="min-h-[38px]"
          >
            Close
          </PrimaryButton>
        </div>
      }
    >
      <div className="space-y-5 text-xs">
        {/* Top Banner */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50/75 p-4">
          <div className="flex items-center gap-3 min-w-0">
            <StudentAvatar
              fullName={studentName}
              initials={student?.initials ?? 'ST'}
              avatarTint={student?.avatarTint ?? 'bg-blue-50 text-[#2563EB]'}
              avatarUrl={student?.avatarUrl}
              size="lg"
            />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-display text-base font-bold text-slate-900 truncate">
                  {studentName}
                </h3>
                <PlacementStatusBadge status={placement.placementStatus} />
                <JoiningStatusBadge status={placement.joiningStatus} />
                {placement.isArchived && (
                  <span className="inline-flex items-center rounded-md border border-slate-200 bg-slate-100 px-2 py-0.5 text-[10.5px] font-semibold text-slate-600">
                    Archived
                  </span>
                )}
              </div>
              <p className="mt-0.5 text-slate-500 truncate">
                {student?.studentId} · {placement.designation} at{' '}
                <strong className="text-slate-800">{companyName}</strong>
              </p>
            </div>
          </div>
          <div className="text-left sm:text-right shrink-0">
            <p className="font-mono text-base font-bold text-[#2563EB] tabular-nums">
              {formatCompensationDisplay(placement)}
            </p>
            <p className="text-[11px] text-slate-500">
              {placement.salaryType} · AY {placement.academicYear}
            </p>
          </div>
        </div>

        {/* Tab Strip */}
        <div
          role="tablist"
          aria-label="Placement details sections"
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

        {/* Tab 1: Sections A, B, C */}
        {activeTab === 'overview' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {/* A. Student Information */}
              <section className="rounded-xl border border-slate-200/80 bg-white p-4 space-y-3">
                <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-2">
                  <h4 className="font-display text-sm font-bold text-slate-900">
                    A. Student Information
                  </h4>
                  {student && (
                    <button
                      type="button"
                      onClick={() => onViewStudentProfile(student)}
                      className="text-xs font-semibold text-[#2563EB] hover:underline cursor-pointer"
                    >
                      View Student Profile
                    </button>
                  )}
                </div>
                <dl className="grid grid-cols-2 gap-2.5">
                  <div>
                    <dt className="text-slate-500">Full Name</dt>
                    <dd className="mt-0.5 font-semibold text-slate-900">{studentName}</dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">Student ID</dt>
                    <dd className="mt-0.5 font-mono font-semibold text-slate-900">
                      {student?.studentId ?? '—'}
                    </dd>
                  </div>
                  <div className="col-span-2">
                    <dt className="text-slate-500">Email &amp; Mobile</dt>
                    <dd className="mt-0.5 text-slate-800 break-all">
                      {student?.email ?? '—'} ·{' '}
                      <span className="font-mono">{student?.mobile ?? '—'}</span>
                    </dd>
                  </div>
                  <div className="col-span-2">
                    <dt className="text-slate-500">Course &amp; Batch</dt>
                    <dd className="mt-0.5 font-medium text-slate-800">
                      {student?.course} · {student?.batch}
                    </dd>
                  </div>
                </dl>
              </section>

              {/* B. Company Information */}
              <section className="rounded-xl border border-slate-200/80 bg-white p-4 space-y-3">
                <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-2">
                  <h4 className="font-display text-sm font-bold text-slate-900">
                    B. Company Information
                  </h4>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onViewCompany();
                    }}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] hover:underline cursor-pointer"
                  >
                    <Building2 className="h-3 w-3" aria-hidden="true" />
                    <span>View Company</span>
                  </button>
                </div>
                <div className="flex items-center gap-2.5">
                  <CompanyLogoAvatar
                    name={companyName}
                    initials={company?.initials ?? 'CO'}
                    logoTint={company?.logoTint ?? 'bg-blue-50 text-[#2563EB]'}
                    logoUrl={company?.logoUrl}
                    size="sm"
                  />
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-900 truncate">{companyName}</p>
                    <p className="text-[11px] text-slate-500 truncate">
                      {company?.industry ?? 'Hiring Partner'} · {company?.address?.city ?? 'India'}
                    </p>
                  </div>
                </div>
                <dl className="grid grid-cols-2 gap-2.5">
                  <div>
                    <dt className="text-slate-500">Website</dt>
                    <dd className="mt-0.5 truncate">
                      {safeWebsite ? (
                        <a
                          href={safeWebsite}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-medium text-[#2563EB] hover:underline"
                        >
                          <span className="truncate">{company?.website}</span>
                          <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                        </a>
                      ) : (
                        <span className="text-slate-600">—</span>
                      )}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">Recruiter Contact</dt>
                    <dd className="mt-0.5 font-medium text-slate-800 truncate">
                      {primaryContactName || 'Campus HR Desk'}
                    </dd>
                  </div>
                </dl>
              </section>
            </div>

            {/* C. Employment Information */}
            <section className="rounded-xl border border-slate-200/80 bg-white p-4 space-y-3">
              <h4 className="font-display text-sm font-bold text-slate-900 border-b border-slate-100 pb-2">
                C. Employment Information
              </h4>
              <dl className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div>
                  <dt className="text-slate-500">Job Title</dt>
                  <dd className="mt-0.5 font-semibold text-slate-900">{placement.jobTitle}</dd>
                </div>
                <div>
                  <dt className="text-slate-500">Designation</dt>
                  <dd className="mt-0.5 font-semibold text-slate-900">{placement.designation}</dd>
                </div>
                <div>
                  <dt className="text-slate-500">Department</dt>
                  <dd className="mt-0.5 font-medium text-slate-800">
                    {placement.department || '—'}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500">Employment Type</dt>
                  <dd className="mt-0.5 font-medium text-slate-800">{placement.employmentType}</dd>
                </div>
                <div>
                  <dt className="text-slate-500">Work Mode</dt>
                  <dd className="mt-0.5 font-medium text-slate-800">{placement.workMode}</dd>
                </div>
                <div>
                  <dt className="text-slate-500">Work Location</dt>
                  <dd className="mt-0.5 font-medium text-slate-800">
                    {placement.workLocation || '—'}
                  </dd>
                </div>
              </dl>

              {(placement.internalRemarks || placement.verificationNotes) && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-100">
                  <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3">
                    <p className="font-semibold text-slate-800">Verification Notes</p>
                    <p className="mt-1 text-slate-600 leading-relaxed">
                      {placement.verificationNotes || '—'}
                    </p>
                  </div>
                  <div className="rounded-xl border border-amber-200/80 bg-amber-50/60 p-3">
                    <p className="font-semibold text-amber-900 flex items-center gap-1">
                      <Lock className="h-3.5 w-3.5 text-amber-700" aria-hidden="true" />
                      <span>Internal Remarks</span>
                    </p>
                    <p className="mt-1 text-amber-900/90 leading-relaxed">
                      {placement.internalRemarks || '—'}
                    </p>
                  </div>
                </div>
              )}
            </section>
          </div>
        )}

        {/* Tab 2: Sections D & E */}
        {activeTab === 'compensation' && (
          <div className="space-y-4">
            {/* D. Compensation Details */}
            <section className="rounded-xl border border-slate-200/80 bg-white p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2">
                <h4 className="font-display text-sm font-bold text-slate-900">
                  D. Compensation Details
                </h4>
                <span className="inline-flex items-center gap-1 rounded-md bg-amber-50 border border-amber-200/80 px-2 py-0.5 text-[10.5px] font-semibold text-amber-800">
                  <Lock className="h-3 w-3" aria-hidden="true" />
                  <span>Confidential Admin View</span>
                </span>
              </div>
              <dl className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <dt className="text-slate-500">Salary Type</dt>
                  <dd className="mt-0.5 font-semibold text-slate-900">{placement.salaryType}</dd>
                </div>
                <div>
                  <dt className="text-slate-500">
                    {placement.salaryType === 'Annual CTC' ? 'Annual CTC' : 'Compensation'}
                  </dt>
                  <dd className="mt-0.5 font-mono font-bold text-[#2563EB]">
                    {formatCompensationDisplay(placement)}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500">Fixed Component</dt>
                  <dd className="mt-0.5 font-mono font-semibold text-slate-800">
                    {placement.fixedComponentLpa !== undefined
                      ? `₹${placement.fixedComponentLpa.toFixed(1)} LPA`
                      : '—'}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500">Variable Component</dt>
                  <dd className="mt-0.5 font-mono font-semibold text-slate-800">
                    {placement.variableComponentLpa !== undefined
                      ? `₹${placement.variableComponentLpa.toFixed(1)} LPA`
                      : '—'}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500">Currency</dt>
                  <dd className="mt-0.5 font-medium text-slate-800">{placement.currency}</dd>
                </div>
                <div className="col-span-2 sm:col-span-3">
                  <dt className="text-slate-500">Additional Benefits</dt>
                  <dd className="mt-0.5 text-slate-700">
                    {placement.additionalBenefits || 'Standard partner benefits'}
                  </dd>
                </div>
              </dl>
              {placement.compensationRemarks && (
                <p className="text-[11px] text-slate-500 pt-2 border-t border-slate-100">
                  <strong>Remarks:</strong> {placement.compensationRemarks}
                </p>
              )}
            </section>

            {/* E. Placement Timeline */}
            <section className="rounded-xl border border-slate-200/80 bg-white p-4 space-y-3">
              <h4 className="font-display text-sm font-bold text-slate-900 border-b border-slate-100 pb-2 flex items-center gap-1.5">
                <Calendar className="h-4 w-4 text-[#2563EB]" aria-hidden="true" />
                <span>E. Placement Timeline</span>
              </h4>
              <ol className="relative border-l-2 border-slate-200 ml-3 pl-5 space-y-3">
                {timelineEvents.map((ev, idx) => (
                  <li key={`${ev.label}-${idx}`} className="relative">
                    <span
                      aria-hidden="true"
                      className="absolute -left-[27px] top-1 inline-flex h-4 w-4 items-center justify-center rounded-full border-2 border-[#2563EB] bg-white"
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-[#2563EB]" />
                    </span>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-semibold text-slate-900">{ev.label}</p>
                      <span className="font-mono text-[11px] font-semibold text-slate-600">
                        {formatIsoDateDisplay(ev.isoDate)}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-0.5">{ev.detail}</p>
                  </li>
                ))}
              </ol>
            </section>
          </div>
        )}

        {/* Tab 3: Section F. Documents */}
        {activeTab === 'documents' && (
          <div className="space-y-3">
            {placement.documents.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 p-8 text-center space-y-1.5">
                <p className="font-display text-sm font-bold text-slate-800">
                  No Placement Documents Uploaded
                </p>
                <p className="text-slate-500">
                  Use Edit Placement to attach Offer Letter, Appointment Letter, or Joining
                  Confirmation PDFs.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {placement.documents.map((doc) => (
                  <article
                    key={doc.id}
                    className="rounded-xl border border-slate-200/80 bg-white p-4 flex flex-col justify-between gap-3"
                  >
                    <div className="flex items-start gap-3">
                      <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#2563EB]">
                        <FileText className="h-4.5 w-4.5" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-[11px] font-semibold text-[#2563EB]">{doc.category}</p>
                        <p className="font-semibold text-slate-900 truncate">{doc.fileName}</p>
                        <p className="font-mono text-[10.5px] text-slate-500 mt-0.5">
                          {doc.fileType} · {doc.fileSizeKb} KB ·{' '}
                          {formatIsoDateDisplay(doc.uploadedDate)}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                      <button
                        type="button"
                        onClick={() => onPreviewDocument(placement, doc)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-[#2563EB] hover:bg-blue-50 cursor-pointer"
                      >
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Preview &amp; Download</span>
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 4: Section G. Placement History */}
        {activeTab === 'history' && (
          <div className="space-y-4">
            <dl className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="rounded-xl border border-slate-200/80 bg-white p-3">
                <dt className="text-slate-500">Created Date</dt>
                <dd className="mt-0.5 font-mono font-semibold text-slate-900">
                  {formatIsoDateDisplay(placement.createdDate)}
                </dd>
              </div>
              <div className="rounded-xl border border-slate-200/80 bg-white p-3">
                <dt className="text-slate-500">Last Updated By</dt>
                <dd className="mt-0.5 font-semibold text-slate-900">{placement.updatedBy}</dd>
              </div>
              <div className="rounded-xl border border-slate-200/80 bg-white p-3">
                <dt className="text-slate-500">Last Updated</dt>
                <dd className="mt-0.5 font-mono font-semibold text-slate-900">
                  {formatIsoDateDisplay(placement.lastUpdated)}
                </dd>
              </div>
            </dl>

            <ol className="relative border-l-2 border-slate-200 ml-3 pl-5 space-y-3.5">
              {placement.history.map((entry) => (
                <li key={entry.id} className="relative">
                  <span
                    aria-hidden="true"
                    className={`absolute -left-[27px] top-1 inline-flex h-4 w-4 items-center justify-center rounded-full border-2 bg-white ${
                      entry.eventType === 'Cancelled'
                        ? 'border-rose-500'
                        : entry.eventType === 'Archived'
                          ? 'border-slate-500'
                          : 'border-[#2563EB]'
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        entry.eventType === 'Cancelled'
                          ? 'bg-rose-500'
                          : entry.eventType === 'Archived'
                            ? 'bg-slate-500'
                            : 'bg-[#2563EB]'
                      }`}
                    />
                  </span>
                  <div className="rounded-xl border border-slate-200/80 bg-white p-3.5 space-y-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-semibold text-slate-900">{entry.eventType}</span>
                      <span className="font-mono text-[11px] text-slate-500">
                        {entry.timestamp}
                      </span>
                    </div>
                    <p className="text-slate-700">{entry.summary}</p>
                    {entry.note && (
                      <p className="text-[11px] text-slate-600">
                        <strong>Note:</strong> {entry.note}
                      </p>
                    )}
                    <p className="text-[11px] text-slate-400">By {entry.actor}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        )}
      </div>
    </Modal>
  );
}
