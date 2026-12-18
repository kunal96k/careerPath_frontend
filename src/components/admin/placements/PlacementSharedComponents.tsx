import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  Clock,
  Download,
  FileCheck2,
  FileText,
  UserCheck,
  XCircle,
  type LucideIcon,
} from 'lucide-react';
import {
  JOINING_STATUS_OPTIONS,
  type AdminPlacementRecord,
  type JoiningStatus,
  type PlacementDocument,
  type PlacementStatus,
} from '../../../data/adminPlacementsMockData';
import { PLACEMENTS_REFERENCE_DATE } from '../../../utils/adminPlacementsHelpers';
import { formatIsoDateDisplay } from '../../../utils/adminStudentsHelpers';
import { validateSafeTextField } from '../../../utils/inputSecurity';
import { Modal } from '../../common/Modal';
import { PrimaryButton } from '../../common/PrimaryButton';
import { downloadTextFile } from '../students/StudentSharedComponents';

export interface PlacementStatItem {
  id: string;
  label: string;
  value: string | number;
  caption: string;
  icon: LucideIcon;
  tone: 'blue' | 'emerald' | 'amber' | 'rose' | 'indigo' | 'slate';
}

const STAT_TONE_CLASSES: Record<PlacementStatItem['tone'], string> = {
  blue: 'bg-blue-50 text-[#2563EB]',
  emerald: 'bg-emerald-50 text-emerald-700',
  amber: 'bg-amber-50 text-amber-700',
  rose: 'bg-rose-50 text-rose-700',
  indigo: 'bg-indigo-50 text-indigo-700',
  slate: 'bg-slate-100 text-slate-700',
};

export function PlacementsStatGrid({
  items,
  columns = 6,
  ariaLabel,
}: {
  items: PlacementStatItem[];
  columns?: 4 | 6;
  ariaLabel: string;
}) {
  const gridClass =
    columns === 6
      ? 'grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3.5'
      : 'grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4';

  return (
    <section aria-label={ariaLabel} className={`grid ${gridClass}`}>
      {items.map((item) => {
        const Icon = item.icon;
        const formatted =
          typeof item.value === 'number' ? item.value.toLocaleString() : item.value;
        return (
          <article
            key={item.id}
            className="rounded-2xl border border-slate-200/90 bg-white p-3.5 sm:p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)] flex flex-col justify-between gap-2.5"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="text-xs font-medium text-slate-500 leading-snug">{item.label}</p>
                <p className="mt-1.5 font-mono text-base sm:text-lg xl:text-xl font-bold text-slate-900 tabular-nums leading-none whitespace-nowrap">
                  {formatted}
                </p>
              </div>
              <span
                className={`inline-flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-xl ${STAT_TONE_CLASSES[item.tone]}`}
                aria-hidden="true"
              >
                <Icon className="h-4 w-4 sm:h-4.5 sm:w-4.5" />
              </span>
            </div>
            <p className="text-[11px] text-slate-500 truncate">{item.caption}</p>
          </article>
        );
      })}
    </section>
  );
}

export function PlacementStatusBadge({ status }: { status: PlacementStatus }) {
  const config: Record<PlacementStatus, { classes: string; Icon: LucideIcon }> = {
    'Offer Accepted': {
      classes: 'bg-blue-50 text-[#2563EB] border-blue-200/80',
      Icon: FileCheck2,
    },
    'Placement Confirmed': {
      classes: 'bg-indigo-50 text-indigo-700 border-indigo-200/80',
      Icon: Award,
    },
    Joined: {
      classes: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
      Icon: CheckCircle2,
    },
    'Joining Pending': {
      classes: 'bg-amber-50 text-amber-800 border-amber-200/80',
      Icon: Clock,
    },
    'Not Joined': {
      classes: 'bg-slate-100 text-slate-700 border-slate-200/90',
      Icon: XCircle,
    },
    'Placement Cancelled': {
      classes: 'bg-rose-50 text-rose-700 border-rose-200/80',
      Icon: XCircle,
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

export function JoiningStatusBadge({ status }: { status: JoiningStatus }) {
  const config: Record<JoiningStatus, { classes: string; Icon: LucideIcon }> = {
    Joined: {
      classes: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
      Icon: UserCheck,
    },
    Pending: {
      classes: 'bg-amber-50 text-amber-800 border-amber-200/80',
      Icon: Clock,
    },
    'Not Joined': {
      classes: 'bg-rose-50 text-rose-700 border-rose-200/80',
      Icon: XCircle,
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
 * Update Joining Status Modal — enforces date sequence validation and separates Offer Acceptance from Joining.
 */
export function UpdateJoiningStatusModal({
  placement,
  studentName,
  companyName,
  onClose,
  onConfirm,
}: {
  placement: AdminPlacementRecord | null;
  studentName: string;
  companyName: string;
  onClose: () => void;
  onConfirm: (joiningStatus: JoiningStatus, actualJoiningDate?: string, note?: string) => void;
}) {
  const [joiningStatus, setJoiningStatus] = useState<JoiningStatus>('Pending');
  const [actualJoiningDate, setActualJoiningDate] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (placement) {
      setJoiningStatus(placement.joiningStatus);
      setActualJoiningDate(placement.actualJoiningDate ?? PLACEMENTS_REFERENCE_DATE);
      setNote('');
      setError(null);
    }
  }, [placement]);

  if (!placement) return null;

  const handleSave = () => {
    if (joiningStatus === 'Joined') {
      if (!actualJoiningDate) {
        setError('Please enter the actual joining date.');
        return;
      }
      if (placement.offerDate && actualJoiningDate < placement.offerDate) {
        setError(
          `Actual joining date cannot be earlier than the offer date (${formatIsoDateDisplay(placement.offerDate)}).`
        );
        return;
      }
    }
    if (note.trim()) {
      const nErr = validateSafeTextField(note, {
        label: 'Joining note',
        required: false,
        maxWords: 80,
        maxLines: 5,
      });
      if (nErr) {
        setError(nErr);
        return;
      }
    }
    onConfirm(
      joiningStatus,
      joiningStatus === 'Joined' ? actualJoiningDate : undefined,
      note.trim() || undefined
    );
  };

  return (
    <Modal
      isOpen={Boolean(placement)}
      onClose={onClose}
      title="Update Joining Status"
      subtitle={`${studentName} · ${companyName} (${placement.placementCode})`}
      maxWidthClass="max-w-md"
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
            leftIcon={<UserCheck className="h-3.5 w-3.5" aria-hidden="true" />}
            onClick={handleSave}
            className="min-h-[40px] w-full sm:w-auto"
          >
            Save Joining Status
          </PrimaryButton>
        </div>
      }
    >
      <div className="space-y-4 text-xs">
        <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 px-3.5 py-2.5">
          <p className="text-slate-500">
            Offer Date: <strong className="font-mono text-slate-800">{formatIsoDateDisplay(placement.offerDate)}</strong>
            {placement.expectedJoiningDate && (
              <>
                {' '}
                · Expected Joining:{' '}
                <strong className="font-mono text-slate-800">
                  {formatIsoDateDisplay(placement.expectedJoiningDate)}
                </strong>
              </>
            )}
          </p>
        </div>

        <div>
          <label htmlFor="upd-joining-status" className="block font-semibold text-slate-700 mb-1">
            Joining Status
          </label>
          <select
            id="upd-joining-status"
            value={joiningStatus}
            onChange={(e) => {
              setJoiningStatus(e.target.value as JoiningStatus);
              setError(null);
            }}
            className="w-full min-h-[38px] rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 cursor-pointer"
          >
            {JOINING_STATUS_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>

        {joiningStatus === 'Joined' && (
          <div>
            <label htmlFor="upd-actual-join-date" className="block font-semibold text-slate-700 mb-1">
              Actual Joining Date <span className="text-rose-600">*</span>
            </label>
            <input
              id="upd-actual-join-date"
              type="date"
              min={placement.offerDate}
              value={actualJoiningDate}
              onChange={(e) => {
                setActualJoiningDate(e.target.value);
                setError(null);
              }}
              className="w-full min-h-[38px] rounded-xl border border-slate-200 bg-white px-3 py-1.5 font-mono text-xs"
            />
          </div>
        )}

        <div>
          <label htmlFor="upd-joining-note" className="block font-semibold text-slate-700 mb-1">
            Verification Note (Optional)
          </label>
          <textarea
            id="upd-joining-note"
            rows={2}
            value={note}
            onChange={(e) => {
              setNote(e.target.value);
              setError(null);
            }}
            placeholder="e.g., Confirmed via HR onboarding mail or joining confirmation document..."
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
          />
        </div>

        {error && (
          <p role="alert" className="text-rose-600 font-medium">
            {error}
          </p>
        )}
      </div>
    </Modal>
  );
}

/**
 * Cancel Placement Modal — requires a reason and preserves the record in Placement Records.
 */
export function CancelPlacementModal({
  placement,
  studentName,
  companyName,
  onClose,
  onConfirmCancel,
}: {
  placement: AdminPlacementRecord | null;
  studentName: string;
  companyName: string;
  onClose: () => void;
  onConfirmCancel: (reason: string) => void;
}) {
  const [reason, setReason] = useState('');
  const [error, setError] = useState<string | undefined>(undefined);

  useEffect(() => {
    if (placement) {
      setReason('');
      setError(undefined);
    }
  }, [placement]);

  if (!placement) return null;

  const handleConfirm = () => {
    const err = validateSafeTextField(reason, {
      label: 'Cancellation reason',
      required: true,
      minLength: 5,
      maxWords: 80,
      maxLines: 5,
    });
    if (err) {
      setError(err);
      return;
    }
    onConfirmCancel(reason.trim());
  };

  return (
    <Modal
      isOpen={Boolean(placement)}
      onClose={onClose}
      title="Cancel Placement Record"
      subtitle={`${studentName} · ${companyName} (${placement.placementCode})`}
      maxWidthClass="max-w-md"
      footer={
        <div className="w-full flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2">
          <PrimaryButton
            type="button"
            variant="secondary"
            fullWidth={false}
            onClick={onClose}
            className="min-h-[40px] w-full sm:w-auto"
          >
            Keep Active
          </PrimaryButton>
          <button
            type="button"
            onClick={handleConfirm}
            className="inline-flex items-center justify-center gap-1.5 min-h-[40px] rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700 cursor-pointer w-full sm:w-auto"
          >
            <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Confirm Cancellation</span>
          </button>
        </div>
      }
    >
      <div className="space-y-4 text-xs">
        <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-rose-900">
          <AlertTriangle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" aria-hidden="true" />
          <p>
            Cancelling removes this student from active <strong>Placed Students</strong> and sets
            status to <strong>Placement Cancelled</strong>. The historical record is preserved in{' '}
            <strong>Placement Records</strong> for audit traceability.
          </p>
        </div>

        <div>
          <label htmlFor="cancel-plc-reason" className="block font-semibold text-slate-700 mb-1">
            Cancellation Reason <span className="text-rose-600">*</span>
          </label>
          <textarea
            id="cancel-plc-reason"
            rows={3}
            value={reason}
            onChange={(e) => {
              setReason(e.target.value);
              setError(undefined);
            }}
            placeholder="Explain why the placement is being cancelled (e.g., offer rescinded, candidate withdrew)..."
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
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
 * Document Preview & Download Modal for Offer Letters / Appointment Letters / Joining Confirmations.
 */
export function PlacementDocumentPreviewModal({
  document: doc,
  placement,
  studentName,
  companyName,
  onClose,
  onDownloaded,
}: {
  document: PlacementDocument | null;
  placement: AdminPlacementRecord | null;
  studentName: string;
  companyName: string;
  onClose: () => void;
  onDownloaded: (fileName: string) => void;
}) {
  if (!doc || !placement) return null;

  const handleDownload = () => {
    const content = [
      `${doc.category.toUpperCase()} — VERIFIED PLACEMENT DOCUMENT`,
      `================================================`,
      `File Name:      ${doc.fileName}`,
      `Placement Code: ${placement.placementCode}`,
      `Student:        ${studentName}`,
      `Company:        ${companyName}`,
      `Designation:    ${placement.designation}`,
      `Uploaded Date:  ${doc.uploadedDate} by ${doc.uploadedBy}`,
      `Academic Year:  ${placement.academicYear}`,
    ].join('\n');
    downloadTextFile(doc.fileName, content, 'application/octet-stream');
    onDownloaded(doc.fileName);
  };

  return (
    <Modal
      isOpen={Boolean(doc)}
      onClose={onClose}
      title={doc.category}
      subtitle={`${doc.fileName} · ${doc.fileType} (${doc.fileSizeKb} KB)`}
      maxWidthClass="max-w-lg"
      footer={
        <div className="w-full flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2">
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
            onClick={handleDownload}
            className="min-h-[38px]"
          >
            Download Document
          </PrimaryButton>
        </div>
      }
    >
      <div className="space-y-4 text-xs">
        <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-5 space-y-3">
          <div className="flex items-center gap-3 border-b border-slate-200/80 pb-3">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-[#2563EB]">
              <FileText className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="font-display text-sm font-bold text-slate-900 truncate">
                {doc.fileName}
              </p>
              <p className="text-[11px] text-slate-500">
                Uploaded {formatIsoDateDisplay(doc.uploadedDate)} by {doc.uploadedBy}
              </p>
            </div>
          </div>

          <dl className="grid grid-cols-2 gap-2.5">
            <div>
              <dt className="text-slate-500">Candidate</dt>
              <dd className="mt-0.5 font-semibold text-slate-900">{studentName}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Hiring Partner</dt>
              <dd className="mt-0.5 font-semibold text-slate-900">{companyName}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Designation</dt>
              <dd className="mt-0.5 font-medium text-slate-800">{placement.designation}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Placement Code</dt>
              <dd className="mt-0.5 font-mono font-semibold text-slate-800">
                {placement.placementCode}
              </dd>
            </div>
          </dl>

          <p className="rounded-lg border border-emerald-200/80 bg-emerald-50/70 px-3 py-2 text-[11px] text-emerald-800">
            Verified placement cell copy stored in CareerPath document archive.
          </p>
        </div>
      </div>
    </Modal>
  );
}
