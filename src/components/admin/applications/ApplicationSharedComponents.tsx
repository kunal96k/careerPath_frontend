import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Award,
  Calendar,
  CheckCircle2,
  Clock,
  Download,
  FileText,
  Gift,
  ListChecks,
  Lock,
  Mail,
  Phone,
  ShieldAlert,
  ShieldCheck,
  UserCheck,
  XCircle,
} from 'lucide-react';
import type {
  AdminApplicationStatus,
  AdminManagedApplication,
  ApplicationEligibilityStatus,
  ApplicationInterviewRound,
  OfferResponseStatus,
  RejectionCategory,
  ShortcutInterviewMode,
} from '../../../data/adminApplicationsMockData';
import type { ScheduleInterviewRoundPayload } from '../../../utils/adminApplicationsApi';
import {
  DEFAULT_VIRTUAL_PLATFORM,
  ROUND_SUGGESTIONS,
  SHORTCUT_INTERVIEW_MODE_OPTIONS,
  buildModeLogisticsDefaults,
  isInterviewRoundOpen,
  validateShortcutInterviewInput,
} from '../../../utils/interviewRoundHelpers';
import { REJECTION_CATEGORIES } from '../../../data/adminApplicationsMockData';
import type { CompanyRecord } from '../../../data/adminCompaniesMockData';
import type { AdminJobRecord } from '../../../data/adminJobsMockData';
import type { AdminStudentRecord } from '../../../data/adminStudentsMockData';
import {
  APPLICATIONS_REFERENCE_DATE,
  buildSubmittedResumeDownloadText,
  validateInternalRemark,
  validateOfferInput,
  validateRejectionInput,
} from '../../../utils/adminApplicationsHelpers';
import {
  calculateStudentProfileCompletion,
  formatFileSize,
  formatIsoDateDisplay,
} from '../../../utils/adminStudentsHelpers';
import { Modal } from '../../common/Modal';
import { PrimaryButton } from '../../common/PrimaryButton';
import { useAuth } from '../../../context/AuthContext';
import { downloadAuthenticatedFile, fetchAuthenticatedBlobUrl } from '../../../utils/studentApi';
import {
  StudentAvatar,
  VerificationStatusBadge,
  downloadTextFile,
} from '../students/StudentSharedComponents';
import { StudentProfileResumeSheet } from '../students/StudentProfileResumeSheet';

export function ApplicationStatusBadge({ status }: { status: AdminApplicationStatus }) {
  const styles: Record<
    AdminApplicationStatus,
    { classes: string; Icon: typeof CheckCircle2 }
  > = {
    Applied: {
      classes: 'bg-sky-50 text-sky-700 border-sky-200/80',
      Icon: Clock,
    },
    'Under Review': {
      classes: 'bg-amber-50 text-amber-800 border-amber-200/80',
      Icon: AlertCircle,
    },
    Shortlisted: {
      classes: 'bg-indigo-50 text-indigo-700 border-indigo-200/80',
      Icon: ListChecks,
    },
    Selected: {
      classes: 'bg-violet-50 text-violet-700 border-violet-200/80',
      Icon: Award,
    },
    Offered: {
      classes: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
      Icon: Gift,
    },
    Rejected: {
      classes: 'bg-rose-50 text-rose-700 border-rose-200/80',
      Icon: XCircle,
    },
    Withdrawn: {
      classes: 'bg-slate-100 text-slate-600 border-slate-200/90',
      Icon: AlertTriangle,
    },
  };

  const { classes, Icon } = styles[status];
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap border ${classes}`}
    >
      <Icon className="h-3 w-3 shrink-0" aria-hidden="true" />
      <span>{status}</span>
    </span>
  );
}

export function OfferResponseBadge({ status }: { status: OfferResponseStatus }) {
  const styles: Record<OfferResponseStatus, string> = {
    Accepted: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
    Pending: 'bg-amber-50 text-amber-800 border-amber-200/80',
    Declined: 'bg-rose-50 text-rose-700 border-rose-200/80',
  };
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap border ${styles[status]}`}
    >
      {status === 'Accepted' && <CheckCircle2 className="h-3 w-3 shrink-0" aria-hidden="true" />}
      {status === 'Pending' && <Clock className="h-3 w-3 shrink-0" aria-hidden="true" />}
      {status === 'Declined' && <XCircle className="h-3 w-3 shrink-0" aria-hidden="true" />}
      <span>{status}</span>
    </span>
  );
}

export function EligibilityBadge({ status }: { status: ApplicationEligibilityStatus }) {
  const config: Record<
    ApplicationEligibilityStatus,
    { classes: string; Icon: typeof ShieldCheck }
  > = {
    Eligible: {
      classes: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
      Icon: ShieldCheck,
    },
    'Needs Verification': {
      classes: 'bg-amber-50 text-amber-800 border-amber-200/80',
      Icon: ShieldAlert,
    },
    'Not Eligible': {
      classes: 'bg-rose-50 text-rose-700 border-rose-200/80',
      Icon: AlertTriangle,
    },
  };
  const { classes, Icon } = config[status];
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap border ${classes}`}
    >
      <Icon className="h-3 w-3 shrink-0" aria-hidden="true" />
      <span>{status}</span>
    </span>
  );
}

/**
 * Immutable preview & download modal for the exact resume submitted with an application.
 */
export function SubmittedResumeModal({
  application,
  student,
  job,
  company,
  onClose,
  onDownloaded,
}: {
  application: AdminManagedApplication | null;
  student?: AdminStudentRecord;
  job?: AdminJobRecord;
  company?: CompanyRecord;
  onClose: () => void;
  onDownloaded?: (fileName: string) => void;
}) {
  const { adminToken } = useAuth();
  const [activeTab, setActiveTab] = useState<'profile' | 'pdf'>('profile');
  const [previewObjectUrl, setPreviewObjectUrl] = useState<string | null>(null);
  const [loadingPdf, setLoadingPdf] = useState(false);

  const snap = application?.submittedResume;

  useEffect(() => {
    let activeUrl: string | null = null;
    let cancelled = false;
    setPreviewObjectUrl(null);
    setActiveTab('profile');

    if (application && snap?.previewUrl && adminToken) {
      setLoadingPdf(true);
      void fetchAuthenticatedBlobUrl(snap.previewUrl, adminToken)
        .then((url) => {
          if (cancelled) {
            URL.revokeObjectURL(url);
            return;
          }
          activeUrl = url;
          setPreviewObjectUrl(url);
        })
        .catch(() => {
          if (!cancelled) setPreviewObjectUrl(null);
        })
        .finally(() => {
          if (!cancelled) setLoadingPdf(false);
        });
    } else {
      setLoadingPdf(false);
    }

    return () => {
      cancelled = true;
      if (activeUrl) URL.revokeObjectURL(activeUrl);
    };
  }, [application?.id, snap?.previewUrl, adminToken]);

  if (!application || !snap) return null;

  const handleDownload = async () => {
    if (snap.downloadUrl && adminToken) {
      try {
        await downloadAuthenticatedFile(snap.downloadUrl, snap.fileName, adminToken);
        onDownloaded?.(snap.fileName);
        return;
      } catch {
        // Fallback to metadata text if underlying storage file is missing
      }
    }
    downloadTextFile(
      snap.fileName,
      buildSubmittedResumeDownloadText(application, student, job, company),
      'application/octet-stream'
    );
    onDownloaded?.(snap.fileName);
  };

  const hasNewerProfileResume =
    Boolean(student?.resume) && student!.resume!.fileName !== snap.fileName;

  return (
    <Modal
      isOpen={Boolean(application)}
      onClose={onClose}
      title="Submitted Application Resume"
      subtitle={`${snap.fileName} · ${snap.fileType} · ${formatFileSize(snap.fileSizeKb)} · v${snap.version}`}
      maxWidthClass="max-w-3xl"
      fullScreenMobile
      footer={
        <div className="w-full flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-2.5">
          <span className="text-[11px] text-slate-500">
            Submitted on {formatIsoDateDisplay(snap.submittedDate)} · Application{' '}
            {application.applicationCode}
          </span>
          <div className="flex items-center gap-2">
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
              leftIcon={<Download className="h-3.5 w-3.5" aria-hidden="true" />}
              onClick={() => void handleDownload()}
              className="min-h-[38px]"
            >
              Download Submitted Resume
            </PrimaryButton>
          </div>
        </div>
      }
    >
      <div className="space-y-4">
        <div className="flex items-start gap-2.5 rounded-xl border border-indigo-200/80 bg-indigo-50/70 px-3.5 py-2.5 text-xs text-indigo-900">
          <Lock className="h-4 w-4 text-indigo-600 shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <p className="font-semibold">Locked Submission Version (v{snap.version})</p>
            <p className="mt-0.5 text-indigo-800">
              This is the exact resume attached when the student applied for{' '}
              <strong>{job?.title ?? 'this role'}</strong>.
              {hasNewerProfileResume
                ? ` Note: The student has since uploaded a newer profile resume (${student?.resume?.fileName}), which does not overwrite this submission.`
                : ' Future updates to the student profile resume will never replace this copy.'}
            </p>
          </div>
        </div>

        {(previewObjectUrl || loadingPdf) && (
          <div
            role="tablist"
            aria-label="Submitted resume view"
            className="flex items-center gap-1 border-b border-slate-200 pb-px text-xs"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'profile'}
              onClick={() => setActiveTab('profile')}
              className={`px-3.5 py-2 font-semibold border-b-2 transition-colors cursor-pointer ${
                activeTab === 'profile'
                  ? 'border-[#2563EB] text-[#2563EB]'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              Full Profile Resume Data
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'pdf'}
              onClick={() => setActiveTab('pdf')}
              className={`px-3.5 py-2 font-semibold border-b-2 transition-colors cursor-pointer ${
                activeTab === 'pdf'
                  ? 'border-[#2563EB] text-[#2563EB]'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              Uploaded Resume File ({snap.fileType})
            </button>
          </div>
        )}

        {activeTab === 'pdf' && previewObjectUrl ? (
          <iframe
            src={previewObjectUrl}
            title={`Submitted resume preview for ${student?.fullName ?? application.applicationCode}`}
            className="w-full h-[460px] rounded-xl border border-slate-200 bg-slate-50"
          />
        ) : (
          <StudentProfileResumeSheet
            student={student}
            submittedSummary={snap.summary}
            skillsSnapshot={snap.skillsSnapshot}
          />
        )}
      </div>
    </Modal>
  );
}

/**
 * Quick Student Profile preview modal opened directly from Applications rows or Details view.
 */
export function StudentQuickProfileModal({
  student,
  onClose,
  onOpenFullProfiles,
}: {
  student: AdminStudentRecord | null;
  onClose: () => void;
  onOpenFullProfiles: () => void;
}) {
  if (!student) return null;
  const completion = calculateStudentProfileCompletion(student);

  return (
    <Modal
      isOpen={Boolean(student)}
      onClose={onClose}
      title="Student Profile Summary"
      subtitle={`${student.fullName} · ${student.studentId}`}
      maxWidthClass="max-w-xl"
      footer={
        <div className="w-full flex items-center justify-end gap-2">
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
            leftIcon={<UserCheck className="h-3.5 w-3.5" aria-hidden="true" />}
            onClick={() => {
              onClose();
              onOpenFullProfiles();
            }}
            className="min-h-[38px]"
          >
            Open Student Profiles
          </PrimaryButton>
        </div>
      }
    >
      <div className="space-y-4 text-xs">
        <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50/70 p-4">
          <div className="flex items-center gap-3 min-w-0">
            <StudentAvatar
              fullName={student.fullName}
              initials={student.initials}
              avatarTint={student.avatarTint}
              avatarUrl={student.avatarUrl}
              size="lg"
            />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-display text-sm font-bold text-slate-900 truncate">
                  {student.fullName}
                </h3>
                <VerificationStatusBadge status={student.verificationStatus} />
              </div>
              <p className="mt-0.5 text-slate-600 truncate">
                {student.course} · {student.batch}
              </p>
            </div>
          </div>
          <div className="text-right shrink-0">
            <p className="font-mono text-lg font-bold text-[#2563EB] tabular-nums">
              {completion}%
            </p>
            <p className="text-[10.5px] text-slate-500">Profile Complete</p>
          </div>
        </div>

        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="rounded-xl border border-slate-200/80 bg-white p-3">
            <dt className="text-slate-500 flex items-center gap-1">
              <Mail className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
              <span>Email</span>
            </dt>
            <dd className="mt-1 font-medium text-slate-900 break-all">{student.email}</dd>
          </div>
          <div className="rounded-xl border border-slate-200/80 bg-white p-3">
            <dt className="text-slate-500 flex items-center gap-1">
              <Phone className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
              <span>Mobile</span>
            </dt>
            <dd className="mt-1 font-mono font-medium text-slate-900">{student.mobile}</dd>
          </div>
          <div className="rounded-xl border border-slate-200/80 bg-white p-3">
            <dt className="text-slate-500">Qualification</dt>
            <dd className="mt-1 font-semibold text-slate-900">{student.qualification}</dd>
          </div>
          <div className="rounded-xl border border-slate-200/80 bg-white p-3">
            <dt className="text-slate-500">Location</dt>
            <dd className="mt-1 font-semibold text-slate-900">
              {student.city}, {student.state}
            </dd>
          </div>
        </dl>

        <div className="rounded-xl border border-slate-200/80 bg-white p-3.5">
          <p className="font-semibold text-slate-900">Skills</p>
          <p className="mt-1 text-slate-600 leading-relaxed">
            {[
              ...student.skills.technical,
              ...student.skills.languages,
              ...student.skills.frameworksAndTools,
            ]
              .slice(0, 10)
              .join(' · ') || 'No skills added yet'}
          </p>
        </div>
      </div>
    </Modal>
  );
}

/**
 * Rejection modal requiring a reason category, optional details & internal remark, and confirmation.
 */
export function RejectApplicationModal({
  isOpen,
  studentName,
  jobTitle,
  onClose,
  onConfirmReject,
}: {
  isOpen: boolean;
  studentName: string;
  jobTitle: string;
  onClose: () => void;
  onConfirmReject: (data: {
    category: RejectionCategory;
    reason: string;
    internalRemark: string;
  }) => void;
}) {
  const [category, setCategory] = useState<RejectionCategory | ''>('');
  const [reason, setReason] = useState('');
  const [internalRemark, setInternalRemark] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (isOpen) {
      setCategory('');
      setReason('');
      setInternalRemark('');
      setErrors({});
    }
  }, [isOpen]);

  const handleSubmit = () => {
    const nextErrors = validateRejectionInput({ category, reason, internalRemark });
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }
    onConfirmReject({
      category: category as RejectionCategory,
      reason: reason.trim(),
      internalRemark: internalRemark.trim(),
    });
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Reject Application"
      subtitle={`${studentName} · ${jobTitle}`}
      maxWidthClass="max-w-lg"
      footer={
        <div className="w-full flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2">
          <PrimaryButton
            type="button"
            variant="secondary"
            fullWidth={false}
            onClick={onClose}
            className="min-h-[40px] w-full sm:w-auto"
          >
            Cancel
          </PrimaryButton>
          <button
            type="button"
            onClick={handleSubmit}
            className="inline-flex items-center justify-center gap-1.5 min-h-[40px] rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700 cursor-pointer w-full sm:w-auto"
          >
            <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Confirm Rejection</span>
          </button>
        </div>
      }
    >
      <div className="space-y-4 text-xs">
        <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-rose-800">
          <AlertTriangle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" aria-hidden="true" />
          <p>
            Rejecting this application updates its status to <strong>Rejected</strong>, records your
            name and timestamp in history, and notifies the student.
          </p>
        </div>

        <div>
          <label
            htmlFor="reject-category"
            className="block text-xs font-semibold text-slate-700 mb-1.5"
          >
            Rejection Reason Category <span className="text-rose-600">*</span>
          </label>
          <select
            id="reject-category"
            value={category}
            onChange={(e) => {
              setCategory(e.target.value as RejectionCategory | '');
              setErrors((prev) => ({ ...prev, category: '' }));
            }}
            aria-invalid={Boolean(errors.category)}
            className={`w-full min-h-[40px] rounded-xl border bg-white px-3 py-2 text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 cursor-pointer ${
              errors.category
                ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/20'
                : 'border-slate-200 focus:border-[#2563EB] focus:ring-[#2563EB]/20'
            }`}
          >
            <option value="">Select rejection category...</option>
            {REJECTION_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
          {errors.category && (
            <p role="alert" className="mt-1 text-xs text-rose-600">
              {errors.category}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="reject-reason"
            className="block text-xs font-semibold text-slate-700 mb-1.5"
          >
            Rejection Explanation {category === 'Other' && <span className="text-rose-600">*</span>}
          </label>
          <textarea
            id="reject-reason"
            rows={2}
            value={reason}
            onChange={(e) => {
              setReason(e.target.value);
              setErrors((prev) => ({ ...prev, reason: '' }));
            }}
            placeholder="Provide constructive reason recorded in application history..."
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
          />
          {errors.reason && (
            <p role="alert" className="mt-1 text-xs text-rose-600">
              {errors.reason}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="reject-internal-note"
            className="block text-xs font-semibold text-slate-700 mb-1.5"
          >
            Optional Internal Remark (Hidden from Student)
          </label>
          <textarea
            id="reject-internal-note"
            rows={2}
            value={internalRemark}
            onChange={(e) => setInternalRemark(e.target.value)}
            placeholder="Coaching notes or internal placement coordinator remarks..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#2563EB] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
          />
        </div>
      </div>
    </Modal>
  );
}

/**
 * Modal for marking a Selected application as Offered (recording CTC, designation, dates, offer letter).
 */
export function IssueOfferModal({
  isOpen,
  studentName,
  defaultDesignation,
  defaultCtc,
  onClose,
  onConfirmOffer,
}: {
  isOpen: boolean;
  studentName: string;
  defaultDesignation: string;
  defaultCtc: string;
  onClose: () => void;
  onConfirmOffer: (data: {
    offeredDesignation: string;
    offeredCtc: string;
    offerIssueDate: string;
    offerResponseDeadline: string;
    offerLetterFileName?: string;
    offerLetterFile?: File;
    offerNotes?: string;
  }) => void;
}) {
  const [offeredDesignation, setOfferedDesignation] = useState(defaultDesignation);
  const [offeredCtc, setOfferedCtc] = useState(defaultCtc);
  const [offerIssueDate, setOfferIssueDate] = useState('');
  const [offerResponseDeadline, setOfferResponseDeadline] = useState('');
  const [offerLetterFile, setOfferLetterFile] = useState<File | null>(null);
  const [offerNotes, setOfferNotes] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (isOpen) {
      setOfferedDesignation(defaultDesignation);
      setOfferedCtc(defaultCtc);
      setOfferIssueDate('');
      setOfferResponseDeadline('');
      setOfferLetterFile(null);
      setOfferNotes('');
      setErrors({});
    }
  }, [isOpen, defaultDesignation, defaultCtc]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    if (!file) {
      setOfferLetterFile(null);
      setErrors((prev) => ({ ...prev, offerLetterFile: '' }));
      return;
    }
    if (!file.name.toLowerCase().endsWith('.pdf') && file.type !== 'application/pdf') {
      setErrors((prev) => ({
        ...prev,
        offerLetterFile: 'Only PDF files (.pdf) are allowed for offer letters.',
      }));
      e.target.value = '';
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setErrors((prev) => ({
        ...prev,
        offerLetterFile: 'Offer letter PDF must be 5 MB or smaller.',
      }));
      e.target.value = '';
      return;
    }
    setErrors((prev) => ({ ...prev, offerLetterFile: '' }));
    setOfferLetterFile(file);
  };

  const handleSubmit = () => {
    const nextErrors = validateOfferInput({
      offeredDesignation,
      offeredCtc,
      offerIssueDate,
      offerResponseDeadline,
    });
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }
    onConfirmOffer({
      offeredDesignation: offeredDesignation.trim(),
      offeredCtc: offeredCtc.trim(),
      offerIssueDate,
      offerResponseDeadline,
      offerLetterFileName: offerLetterFile?.name || undefined,
      offerLetterFile: offerLetterFile ?? undefined,
      offerNotes: offerNotes.trim() || undefined,
    });
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Issue Employment Offer"
      subtitle={`Mark ${studentName} as Offered`}
      maxWidthClass="max-w-lg"
      footer={
        <div className="w-full flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2">
          <PrimaryButton
            type="button"
            variant="secondary"
            fullWidth={false}
            onClick={onClose}
            className="min-h-[40px] w-full sm:w-auto"
          >
            Cancel
          </PrimaryButton>
          <PrimaryButton
            type="button"
            variant="brand"
            fullWidth={false}
            leftIcon={<Gift className="h-3.5 w-3.5" aria-hidden="true" />}
            onClick={handleSubmit}
            className="min-h-[40px] w-full sm:w-auto"
          >
            Confirm &amp; Mark Offered
          </PrimaryButton>
        </div>
      }
    >
      <div className="space-y-4 text-xs">
        <div className="rounded-xl border border-blue-200 bg-blue-50/70 px-3.5 py-2.5 text-blue-900">
          Issuing an offer sets Application Status to <strong>Offered</strong> with Offer Response{' '}
          <strong>Pending</strong>. Final placement status remains tracked separately in Placements.
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label
              htmlFor="offer-designation"
              className="block text-xs font-semibold text-slate-700 mb-1"
            >
              Offered Designation <span className="text-rose-600">*</span>
            </label>
            <input
              id="offer-designation"
              type="text"
              value={offeredDesignation}
              onChange={(e) => setOfferedDesignation(e.target.value)}
              className="w-full min-h-[38px] rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-900 focus:border-[#2563EB] focus:outline-none"
            />
            {errors.offeredDesignation && (
              <p role="alert" className="mt-1 text-rose-600">
                {errors.offeredDesignation}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="offer-ctc" className="block text-xs font-semibold text-slate-700 mb-1">
              Offered CTC / Stipend <span className="font-normal text-slate-400">(Optional)</span>
            </label>
            <input
              id="offer-ctc"
              type="text"
              value={offeredCtc}
              onChange={(e) => setOfferedCtc(e.target.value)}
              placeholder="e.g. 7.4 LPA"
              className="w-full min-h-[38px] rounded-xl border border-slate-200 bg-white px-3 py-1.5 font-mono text-xs text-slate-900 focus:border-[#2563EB] focus:outline-none"
            />
            {errors.offeredCtc && (
              <p role="alert" className="mt-1 text-rose-600">
                {errors.offeredCtc}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="offer-issue-date"
              className="block text-xs font-semibold text-slate-700 mb-1"
            >
              Offer Issue Date <span className="font-normal text-slate-400">(Optional)</span>
            </label>
            <input
              id="offer-issue-date"
              type="date"
              value={offerIssueDate}
              onChange={(e) => setOfferIssueDate(e.target.value)}
              className="w-full min-h-[38px] rounded-xl border border-slate-200 bg-white px-3 py-1.5 font-mono text-xs text-slate-900 focus:border-[#2563EB] focus:outline-none"
            />
            {errors.offerIssueDate && (
              <p role="alert" className="mt-1 text-rose-600">
                {errors.offerIssueDate}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="offer-deadline"
              className="block text-xs font-semibold text-slate-700 mb-1"
            >
              Response Deadline
            </label>
            <input
              id="offer-deadline"
              type="date"
              value={offerResponseDeadline}
              onChange={(e) => setOfferResponseDeadline(e.target.value)}
              className="w-full min-h-[38px] rounded-xl border border-slate-200 bg-white px-3 py-1.5 font-mono text-xs text-slate-900 focus:border-[#2563EB] focus:outline-none"
            />
            {errors.offerResponseDeadline && (
              <p role="alert" className="mt-1 text-rose-600">
                {errors.offerResponseDeadline}
              </p>
            )}
          </div>
        </div>

        <div>
          <label
            htmlFor="offer-letter-file"
            className="block text-xs font-semibold text-slate-700 mb-1"
          >
            Offer Letter Document <span className="font-normal text-slate-400">(Optional PDF, max 5 MB)</span>
          </label>
          <input
            id="offer-letter-file"
            type="file"
            accept=".pdf,application/pdf"
            onChange={handleFileChange}
            className="block w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700 file:mr-3 file:rounded-lg file:border-0 file:bg-blue-50 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-[#2563EB] hover:file:bg-blue-100 cursor-pointer"
          />
          {offerLetterFile && (
            <div className="mt-1.5 flex items-center justify-between gap-2 rounded-lg border border-emerald-200 bg-emerald-50/70 px-2.5 py-1.5 text-[11px] text-emerald-900">
              <span className="truncate font-medium">
                {offerLetterFile.name} ({Math.max(1, Math.round(offerLetterFile.size / 1024))} KB)
              </span>
              <button
                type="button"
                onClick={() => setOfferLetterFile(null)}
                className="font-semibold text-rose-600 hover:underline shrink-0 cursor-pointer"
              >
                Remove
              </button>
            </div>
          )}
          {errors.offerLetterFile && (
            <p role="alert" className="mt-1 text-rose-600">
              {errors.offerLetterFile}
            </p>
          )}
          <p className="mt-1 text-[11px] text-slate-500">
            Optional record-keeping copy — upload if shared by the student from the third-party hiring company.
          </p>
        </div>

        <div>
          <label htmlFor="offer-notes" className="block text-xs font-semibold text-slate-700 mb-1">
            Internal Offer Notes
          </label>
          <textarea
            id="offer-notes"
            rows={2}
            value={offerNotes}
            onChange={(e) => setOfferNotes(e.target.value)}
            placeholder="Bond terms, joining month, or HR coordinator instructions..."
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-[#2563EB] focus:outline-none"
          />
        </div>
      </div>
    </Modal>
  );
}

/**
 * Quick Add Internal Remark modal (private admin note, never visible to students).
 */
export function AddInternalRemarkModal({
  isOpen,
  studentName,
  applicationCode,
  onClose,
  onSaveRemark,
}: {
  isOpen: boolean;
  studentName: string;
  applicationCode: string;
  onClose: () => void;
  onSaveRemark: (text: string) => void;
}) {
  const [text, setText] = useState('');
  const [error, setError] = useState<string | undefined>(undefined);

  useEffect(() => {
    if (isOpen) {
      setText('');
      setError(undefined);
    }
  }, [isOpen]);

  const handleSave = () => {
    const err = validateInternalRemark(text);
    if (err) {
      setError(err);
      return;
    }
    onSaveRemark(text.trim());
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Add Internal Remark"
      subtitle={`${studentName} · ${applicationCode}`}
      maxWidthClass="max-w-md"
      footer={
        <div className="w-full flex items-center justify-end gap-2">
          <PrimaryButton
            type="button"
            variant="secondary"
            fullWidth={false}
            onClick={onClose}
            className="min-h-[38px]"
          >
            Cancel
          </PrimaryButton>
          <PrimaryButton
            type="button"
            variant="brand"
            fullWidth={false}
            onClick={handleSave}
            className="min-h-[38px]"
          >
            Save Internal Note
          </PrimaryButton>
        </div>
      }
    >
      <div className="space-y-3 text-xs">
        <div className="flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50/70 px-3 py-2 text-amber-900">
          <Lock className="h-3.5 w-3.5 text-amber-700 shrink-0" aria-hidden="true" />
          <span>Internal notes are visible only to placement staff and hidden from students.</span>
        </div>

        <div>
          <label
            htmlFor="quick-internal-remark"
            className="block text-xs font-semibold text-slate-700 mb-1.5"
          >
            Coordinator Remark <span className="text-rose-600">*</span>
          </label>
          <textarea
            id="quick-internal-remark"
            rows={3}
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              setError(undefined);
            }}
            placeholder="Record interview readiness, panel feedback, or follow-up items..."
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-[#2563EB] focus:outline-none"
          />
          {error && (
            <p role="alert" className="mt-1 text-rose-600">
              {error}
            </p>
          )}
        </div>
      </div>
    </Modal>
  );
}

/**
 * Real-time Schedule Interview Shortcut modal supporting multi-round tracks, Selected candidates,
 * and 4 logistics modes (Virtual with optional Teams/link, On-Campus Company DB address,
 * On Technokraft Office prefilled address, and Other Venue).
 */
export function ScheduleInterviewShortcutModal({
  isOpen,
  studentName,
  companyName,
  company,
  jobTitle,
  applicationStatus,
  existingRounds = [],
  onClose,
  onSchedule,
}: {
  isOpen: boolean;
  studentName: string;
  companyName: string;
  company?: CompanyRecord;
  jobTitle: string;
  applicationStatus?: AdminApplicationStatus;
  existingRounds?: ApplicationInterviewRound[];
  onClose: () => void;
  onSchedule: (payload: ScheduleInterviewRoundPayload) => Promise<{ ok: boolean; error?: string }>;
}) {
  const nextRoundNumber = existingRounds.length + 1;
  const openPriorRounds = existingRounds.filter((r) => isInterviewRoundOpen(r.status));

  const [roundName, setRoundName] = useState('Technical Interview Round 1');
  const [date, setDate] = useState(APPLICATIONS_REFERENCE_DATE);
  const [startTime, setStartTime] = useState('10:30');
  const [endTime, setEndTime] = useState('11:15');
  const [mode, setMode] = useState<ShortcutInterviewMode>('Virtual');
  const [platformName, setPlatformName] = useState(DEFAULT_VIRTUAL_PLATFORM);
  const [meetingLink, setMeetingLink] = useState('');
  const [venueName, setVenueName] = useState('');
  const [venueAddress, setVenueAddress] = useState('');
  const [instructions, setInstructions] = useState('');
  const [autoCompletePriorRound, setAutoCompletePriorRound] = useState(false);
  const [allowConflictOverride, setAllowConflictOverride] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const defaultRound =
      nextRoundNumber === 1
        ? 'Technical Interview Round 1'
        : nextRoundNumber === 2
          ? 'Technical Interview Round 2'
          : `HR / Final Interview Round ${nextRoundNumber}`;
    setRoundName(defaultRound);
    setDate(APPLICATIONS_REFERENCE_DATE);
    setStartTime('10:30');
    setEndTime('11:15');
    setMode('Virtual');
    setPlatformName(DEFAULT_VIRTUAL_PLATFORM);
    setMeetingLink('');
    setVenueName('');
    setVenueAddress('');
    setInstructions('');
    setAutoCompletePriorRound(openPriorRounds.length > 0);
    setAllowConflictOverride(false);
    setError(null);
    setIsSubmitting(false);
  }, [isOpen, nextRoundNumber, openPriorRounds.length]);

  const handleModeChange = (nextMode: ShortcutInterviewMode) => {
    setMode(nextMode);
    const defaults = buildModeLogisticsDefaults(nextMode, company);
    setPlatformName(defaults.platformName);
    setMeetingLink(defaults.meetingLink);
    setVenueName(defaults.venueName);
    setVenueAddress(defaults.venueAddress);
    setError(null);
  };

  const handleSubmit = async () => {
    const err = validateShortcutInterviewInput({
      roundName,
      scheduledDate: date,
      startTime,
      endTime,
      mode,
      meetingLink,
      venueName,
      venueAddress,
    });
    if (err) {
      setError(err);
      return;
    }

    setIsSubmitting(true);
    setError(null);
    try {
      const res = await onSchedule({
        roundName: roundName.trim(),
        scheduledDate: date,
        startTime,
        endTime: endTime || undefined,
        mode,
        platformName: mode === 'Virtual' ? platformName.trim() : undefined,
        meetingLink: mode === 'Virtual' ? meetingLink.trim() : undefined,
        venueName: mode !== 'Virtual' ? venueName.trim() : undefined,
        venueAddress: mode !== 'Virtual' ? venueAddress.trim() : undefined,
        instructions: instructions.trim() || undefined,
        autoCompletePriorRound,
        allowConflictOverride,
      });
      if (!res.ok) {
        setError(res.error ?? 'Unable to schedule interview round.');
        return;
      }
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Schedule Interview Shortcut"
      subtitle={`${studentName} · ${jobTitle} (${companyName})`}
      maxWidthClass="max-w-lg"
      footer={
        <div className="w-full flex items-center justify-end gap-2">
          <PrimaryButton
            type="button"
            variant="secondary"
            fullWidth={false}
            onClick={onClose}
            className="min-h-[38px]"
          >
            Cancel
          </PrimaryButton>
          <PrimaryButton
            type="button"
            variant="brand"
            fullWidth={false}
            leftIcon={<Calendar className="h-3.5 w-3.5" aria-hidden="true" />}
            disabled={isSubmitting}
            onClick={() => void handleSubmit()}
            className="min-h-[38px]"
          >
            {isSubmitting ? 'Scheduling...' : `Schedule Round ${nextRoundNumber}`}
          </PrimaryButton>
        </div>
      }
    >
      <div className="space-y-3.5 text-xs">
        {/* Corner-case & multi-round banners */}
        {applicationStatus === 'Selected' && (
          <div className="flex items-start gap-2 rounded-xl border border-violet-200 bg-violet-50/80 px-3 py-2.5 text-violet-900">
            <AlertTriangle className="h-4 w-4 text-violet-700 shrink-0 mt-0.5" aria-hidden="true" />
            <p>
              <strong>Selected Candidate · Multi-Round Mode:</strong> Scheduling Round{' '}
              {nextRoundNumber} adds an interview round to this application and notifies the student
              without losing their Selected milestone.
            </p>
          </div>
        )}

        {existingRounds.length > 0 && (
          <div className="rounded-xl border border-slate-200 bg-slate-50/80 px-3 py-2.5 space-y-1.5">
            <p className="font-semibold text-slate-800">
              Previous Rounds ({existingRounds.length})
            </p>
            <ul className="space-y-1 text-[11px] text-slate-600">
              {existingRounds.map((r) => (
                <li key={r.id} className="flex flex-wrap items-center justify-between gap-2">
                  <span>
                    Round {r.roundNumber}: <strong>{r.roundName}</strong> ({r.mode})
                  </span>
                  <span className="font-mono text-slate-500">
                    {formatIsoDateDisplay(r.scheduledDate)} · {r.status}
                  </span>
                </li>
              ))}
            </ul>
            {openPriorRounds.length > 0 && (
              <label className="pt-1 flex items-center gap-2 font-medium text-indigo-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={autoCompletePriorRound}
                  onChange={(e) => setAutoCompletePriorRound(e.target.checked)}
                  className="rounded border-indigo-300"
                />
                <span>
                  Automatically mark active Round {openPriorRounds[0].roundNumber} as Completed &amp;
                  Cleared
                </span>
              </label>
            )}
          </div>
        )}

        <div>
          <label htmlFor="shortcut-round" className="block font-semibold text-slate-700 mb-1">
            Interview Round (Round {nextRoundNumber}) <span className="text-rose-600">*</span>
          </label>
          <input
            id="shortcut-round"
            list="shortcut-round-suggestions"
            type="text"
            value={roundName}
            onChange={(e) => {
              setRoundName(e.target.value);
              setError(null);
            }}
            className="w-full min-h-[38px] rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs"
          />
          <datalist id="shortcut-round-suggestions">
            {ROUND_SUGGESTIONS.map((item) => (
              <option key={item} value={item} />
            ))}
          </datalist>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label htmlFor="shortcut-date" className="block font-semibold text-slate-700 mb-1">
              Date <span className="text-rose-600">*</span>
            </label>
            <input
              id="shortcut-date"
              type="date"
              value={date}
              onChange={(e) => {
                setDate(e.target.value);
                setError(null);
              }}
              className="w-full min-h-[38px] rounded-xl border border-slate-200 bg-white px-3 py-1.5 font-mono text-xs"
            />
          </div>
          <div>
            <label htmlFor="shortcut-time" className="block font-semibold text-slate-700 mb-1">
              Start Time <span className="text-rose-600">*</span>
            </label>
            <input
              id="shortcut-time"
              type="time"
              value={startTime}
              onChange={(e) => {
                setStartTime(e.target.value);
                setError(null);
              }}
              className="w-full min-h-[38px] rounded-xl border border-slate-200 bg-white px-3 py-1.5 font-mono text-xs"
            />
          </div>
          <div>
            <label htmlFor="shortcut-end-time" className="block font-semibold text-slate-700 mb-1">
              End Time
            </label>
            <input
              id="shortcut-end-time"
              type="time"
              value={endTime}
              onChange={(e) => {
                setEndTime(e.target.value);
                setError(null);
              }}
              className="w-full min-h-[38px] rounded-xl border border-slate-200 bg-white px-3 py-1.5 font-mono text-xs"
            />
          </div>
        </div>

        <div>
          <label htmlFor="shortcut-mode" className="block font-semibold text-slate-700 mb-1">
            Mode <span className="text-rose-600">*</span>
          </label>
          <select
            id="shortcut-mode"
            value={mode}
            onChange={(e) => handleModeChange(e.target.value as ShortcutInterviewMode)}
            className="w-full min-h-[38px] rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs cursor-pointer"
          >
            {SHORTCUT_INTERVIEW_MODE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        {/* Mode-specific fields */}
        {mode === 'Virtual' && (
          <div className="rounded-xl border border-sky-200/80 bg-sky-50/50 p-3.5 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="shortcut-platform"
                  className="block font-semibold text-slate-700 mb-1"
                >
                  Platform Name <span className="font-normal text-slate-400">(Optional)</span>
                </label>
                <input
                  id="shortcut-platform"
                  type="text"
                  value={platformName}
                  onChange={(e) => setPlatformName(e.target.value)}
                  placeholder="Microsoft Teams"
                  className="w-full min-h-[38px] rounded-xl border border-sky-200 bg-white px-3 py-1.5 text-xs"
                />
              </div>
              <div>
                <label
                  htmlFor="shortcut-meeting-link"
                  className="block font-semibold text-slate-700 mb-1"
                >
                  Meeting Link <span className="font-normal text-slate-400">(Optional)</span>
                </label>
                <input
                  id="shortcut-meeting-link"
                  type="url"
                  value={meetingLink}
                  onChange={(e) => {
                    setMeetingLink(e.target.value);
                    setError(null);
                  }}
                  placeholder="https://teams.microsoft.com/l/meetup-join/..."
                  className="w-full min-h-[38px] rounded-xl border border-sky-200 bg-white px-3 py-1.5 text-xs"
                />
              </div>
            </div>
            <p className="text-[11px] text-slate-500">
              Both Platform Name and Meeting Link are optional. Leave the link blank if it will be
              shared later.
            </p>
          </div>
        )}

        {(mode === 'On-Campus (Company)' || mode === 'On Technokraft Office') && (
          <div className="rounded-xl border border-indigo-200/80 bg-indigo-50/40 p-3.5 space-y-2.5">
            <div>
              <label
                htmlFor="shortcut-venue-label"
                className="block font-semibold text-slate-700 mb-1"
              >
                {mode === 'On-Campus (Company)' ? 'Company Name' : 'Office Venue'}
              </label>
              <input
                id="shortcut-venue-label"
                type="text"
                value={venueName}
                onChange={(e) => setVenueName(e.target.value)}
                className="w-full min-h-[36px] rounded-xl border border-indigo-200 bg-white px-3 py-1.5 text-xs"
              />
            </div>
            <div>
              <label
                htmlFor="shortcut-venue-address"
                className="block font-semibold text-slate-700 mb-1"
              >
                {mode === 'On-Campus (Company)'
                  ? 'Company Address (Prefilled from Database)'
                  : 'TechnoKraft Office Address'}{' '}
                <span className="text-rose-600">*</span>
              </label>
              <textarea
                id="shortcut-venue-address"
                rows={2}
                value={venueAddress}
                onChange={(e) => {
                  setVenueAddress(e.target.value);
                  setError(null);
                }}
                placeholder={
                  mode === 'On-Campus (Company)'
                    ? 'Enter company campus / office address...'
                    : 'TechnoKraft office address...'
                }
                className="w-full rounded-xl border border-indigo-200 bg-white px-3 py-2 text-xs"
              />
              {mode === 'On-Campus (Company)' && !venueAddress.trim() && (
                <p className="mt-1 text-[11px] text-amber-700">
                  No saved address found on this company record in database — enter the interview
                  address above.
                </p>
              )}
            </div>
          </div>
        )}

        {mode === 'Other Venue' && (
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 space-y-2.5">
            <div>
              <label
                htmlFor="shortcut-other-name"
                className="block font-semibold text-slate-700 mb-1"
              >
                Venue Name <span className="text-rose-600">*</span>
              </label>
              <input
                id="shortcut-other-name"
                type="text"
                value={venueName}
                onChange={(e) => {
                  setVenueName(e.target.value);
                  setError(null);
                }}
                placeholder="e.g., Partner Training Center / Convention Hall"
                className="w-full min-h-[38px] rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs"
              />
            </div>
            <div>
              <label
                htmlFor="shortcut-other-address"
                className="block font-semibold text-slate-700 mb-1"
              >
                Venue Address <span className="text-rose-600">*</span>
              </label>
              <textarea
                id="shortcut-other-address"
                rows={2}
                value={venueAddress}
                onChange={(e) => {
                  setVenueAddress(e.target.value);
                  setError(null);
                }}
                placeholder="Building, street, landmark, city, PIN code..."
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
              />
            </div>
          </div>
        )}

        <div>
          <label
            htmlFor="shortcut-instructions"
            className="block font-semibold text-slate-700 mb-1"
          >
            Instructions for Student <span className="font-normal text-slate-400">(Optional)</span>
          </label>
          <textarea
            id="shortcut-instructions"
            rows={2}
            value={instructions}
            onChange={(e) => setInstructions(e.target.value)}
            placeholder="Carry resume copies, ID proof, laptop, or join 10 minutes early..."
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
          />
        </div>

        <label className="flex items-center gap-2 text-[11px] font-medium text-slate-600 cursor-pointer">
          <input
            type="checkbox"
            checked={allowConflictOverride}
            onChange={(e) => setAllowConflictOverride(e.target.checked)}
            className="rounded border-slate-300"
          />
          <span>Allow scheduling even if candidate has an overlapping interview slot</span>
        </label>

        {error && (
          <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-rose-700 font-medium">
            {error}
          </p>
        )}
      </div>
    </Modal>
  );
}
