import React from 'react';
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  Clock,
  Download,
  FileCheck2,
  FileText,
  FileWarning,
  Handshake,
  History,
  MinusCircle,
  PauseCircle,
  Sparkles,
  UserCheck,
  UserX,
} from 'lucide-react';
import type {
  AgreementStatus,
  CompanyContactStatus,
  CompanyContactType,
  CompanyRecord,
  CompanyStatus,
  HiringPartnershipStatus,
} from '../../../data/adminCompaniesMockData';
import {
  buildAgreementDownloadContent,
  getTodayIsoDate,
  isAgreementExpired,
} from '../../../utils/adminCompaniesHelpers';
import { formatFileSize, formatIsoDateDisplay } from '../../../utils/adminStudentsHelpers';
import { Modal } from '../../common/Modal';
import { PrimaryButton } from '../../common/PrimaryButton';
import { downloadTextFile } from '../students/StudentSharedComponents';

export function CompanyLogoAvatar({
  name,
  initials,
  logoTint,
  logoUrl,
  size = 'md',
}: {
  name: string;
  initials: string;
  logoTint: string;
  logoUrl?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
}) {
  const sizeClass =
    size === 'xs'
      ? 'h-6 w-6 rounded-md text-[10px]'
      : size === 'sm'
        ? 'h-8 w-8 rounded-lg text-[11px]'
        : size === 'lg'
          ? 'h-12 w-12 rounded-xl text-sm'
          : size === 'xl'
            ? 'h-14 w-14 rounded-2xl text-base'
            : 'h-9 w-9 rounded-xl text-xs';

  if (logoUrl?.trim()) {
    return (
      <img
        src={logoUrl}
        alt={`${name} logo`}
        referrerPolicy="no-referrer"
        className={`${sizeClass} shrink-0 object-cover border border-slate-200/80 bg-white`}
      />
    );
  }

  return (
    <span
      aria-hidden="true"
      className={`${sizeClass} ${logoTint} shrink-0 inline-flex items-center justify-center font-mono font-bold border border-black/5`}
    >
      {initials}
    </span>
  );
}

export function RecruiterAvatar({
  fullName,
  initials,
  avatarTint,
  avatarUrl,
  size = 'md',
}: {
  fullName: string;
  initials: string;
  avatarTint: string;
  avatarUrl?: string;
  size?: 'sm' | 'md' | 'lg';
}) {
  const sizeClass =
    size === 'sm'
      ? 'h-8 w-8 rounded-lg text-[11px]'
      : size === 'lg'
        ? 'h-12 w-12 rounded-xl text-sm'
        : 'h-9 w-9 rounded-xl text-xs';

  if (avatarUrl?.trim()) {
    return (
      <img
        src={avatarUrl}
        alt={fullName}
        referrerPolicy="no-referrer"
        className={`${sizeClass} shrink-0 object-cover border border-slate-200/80 bg-slate-100`}
      />
    );
  }

  return (
    <span
      aria-hidden="true"
      className={`${sizeClass} ${avatarTint} shrink-0 inline-flex items-center justify-center font-mono font-bold border border-black/5`}
    >
      {initials}
    </span>
  );
}

export function CompanyStatusBadge({ status }: { status: CompanyStatus }) {
  const config: Record<CompanyStatus, { classes: string; Icon: typeof CheckCircle2 }> = {
    Active: {
      classes: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
      Icon: CheckCircle2,
    },
    Inactive: {
      classes: 'bg-slate-100 text-slate-600 border-slate-200/90',
      Icon: MinusCircle,
    },
    'On Hold': {
      classes: 'bg-amber-50 text-amber-800 border-amber-200/80',
      Icon: PauseCircle,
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

export function PartnershipStatusBadge({ status }: { status: HiringPartnershipStatus }) {
  const config: Record<
    HiringPartnershipStatus,
    { classes: string; Icon: typeof Handshake; shortLabel: string }
  > = {
    'Active Partner': {
      classes: 'bg-blue-50 text-[#2563EB] border-blue-200/80',
      Icon: Handshake,
      shortLabel: 'Active Partner',
    },
    'Potential Partner': {
      classes: 'bg-indigo-50 text-indigo-700 border-indigo-200/80',
      Icon: Sparkles,
      shortLabel: 'Potential',
    },
    'Past Partner': {
      classes: 'bg-slate-100 text-slate-600 border-slate-200/90',
      Icon: History,
      shortLabel: 'Past Partner',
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

export function AgreementStatusBadge({
  status,
  expiredOverride = false,
}: {
  status: AgreementStatus;
  expiredOverride?: boolean;
}) {
  const effectiveStatus: AgreementStatus = expiredOverride ? 'Expired' : status;
  const config: Record<AgreementStatus, { classes: string; Icon: typeof FileCheck2 }> = {
    Active: {
      classes: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
      Icon: FileCheck2,
    },
    Pending: {
      classes: 'bg-amber-50 text-amber-800 border-amber-200/80',
      Icon: Clock,
    },
    Expired: {
      classes: 'bg-rose-50 text-rose-700 border-rose-200/80',
      Icon: AlertTriangle,
    },
    'Not Available': {
      classes: 'bg-slate-100 text-slate-600 border-slate-200/90',
      Icon: FileWarning,
    },
  };

  const { classes, Icon } = config[effectiveStatus];
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap border ${classes}`}
    >
      <Icon className="h-3 w-3 shrink-0" aria-hidden="true" />
      <span>{effectiveStatus}</span>
    </span>
  );
}

export function ContactStatusBadge({ status }: { status: CompanyContactStatus }) {
  const isActive = status === 'Active';
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap border ${
        isActive
          ? 'bg-emerald-50 text-emerald-700 border-emerald-200/80'
          : 'bg-slate-100 text-slate-600 border-slate-200/90'
      }`}
    >
      {isActive ? (
        <UserCheck className="h-3 w-3 shrink-0" aria-hidden="true" />
      ) : (
        <UserX className="h-3 w-3 shrink-0" aria-hidden="true" />
      )}
      <span>{status}</span>
    </span>
  );
}

export function ContactTypeBadge({ type }: { type: CompanyContactType }) {
  const isPrimary = type === 'Primary Recruiter';
  return (
    <span
      className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap border ${
        isPrimary
          ? 'bg-blue-50 text-[#2563EB] border-blue-200/80'
          : 'bg-slate-50 text-slate-700 border-slate-200/90'
      }`}
    >
      {type}
    </span>
  );
}

export function CompanyAgreementPreviewModal({
  company,
  isOpen,
  onClose,
  onDownload,
  previewUrl,
  isLoadingPreview = false,
}: {
  company: CompanyRecord | null;
  isOpen: boolean;
  onClose: () => void;
  onDownload?: () => void;
  previewUrl?: string | null;
  isLoadingPreview?: boolean;
}) {
  if (!company) return null;
  const doc = company.agreement.document;
  const expired = isAgreementExpired(company.agreement, getTodayIsoDate());

  const handleDownload = () => {
    if (onDownload) {
      onDownload();
      return;
    }
    const filename = doc?.fileName
      ? doc.fileName.replace(/\.pdf$/i, '.txt')
      : `${company.name.replace(/\s+/g, '_')}_Agreement_Summary.txt`;
    downloadTextFile(filename, buildAgreementDownloadContent(company), 'text/plain;charset=utf-8');
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Agreement Document Preview"
      subtitle={`${company.name} · ${doc?.fileName ?? 'No document uploaded'}`}
      maxWidthClass="max-w-2xl"
      fullScreenMobile
      footer={
        <div className="w-full flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-2.5">
          <span className="text-xs text-slate-500 font-mono tabular-nums">
            {doc
              ? `${formatFileSize(doc.fileSizeBytes)} · Uploaded ${formatIsoDateDisplay(doc.uploadedDate)}`
              : 'No file attached'}
          </span>
          <div className="flex items-center gap-2">
            <PrimaryButton
              type="button"
              variant="secondary"
              fullWidth={false}
              onClick={onClose}
              className="min-h-[40px]"
            >
              Close
            </PrimaryButton>
            {doc && (
              <PrimaryButton
                type="button"
                variant="brand"
                fullWidth={false}
                onClick={handleDownload}
                className="min-h-[40px]"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>Download Agreement</span>
              </PrimaryButton>
            )}
          </div>
        </div>
      }
    >
      <div className="space-y-4">
        {expired && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-xs text-rose-800"
          >
            <AlertTriangle className="h-4 w-4 shrink-0 text-rose-600 mt-0.5" aria-hidden="true" />
            <div>
              <p className="font-semibold">Agreement Expired</p>
              <p className="mt-0.5 text-rose-700">
                This placement agreement expired on{' '}
                <span className="font-mono font-semibold">
                  {company.agreement.endDate ? formatIsoDateDisplay(company.agreement.endDate) : 'record date'}
                </span>
                . Initiate renewal and upload the updated MOU before scheduling upcoming drives.
              </p>
            </div>
          </div>
        )}

        <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 space-y-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
          <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
            <div className="flex items-center gap-3 min-w-0">
              <CompanyLogoAvatar
                name={company.name}
                initials={company.initials}
                logoTint={company.logoTint}
                logoUrl={company.logoUrl}
                size="lg"
              />
              <div className="min-w-0">
                <p className="text-[11px] font-semibold text-indigo-700">
                  TechnoKraft Placement Cell · Formal Agreement Record
                </p>
                <h3 className="font-display text-base font-bold text-slate-900 truncate mt-0.5">
                  {company.name}
                </h3>
                <p className="text-xs text-slate-500">
                  {company.industry} · {company.address.city}, {company.address.state}
                </p>
              </div>
            </div>
            <AgreementStatusBadge status={company.agreement.status} expiredOverride={expired} />
          </div>

          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="rounded-lg bg-slate-50 px-3.5 py-2.5 border border-slate-100">
              <dt className="text-slate-500 font-medium">Document File</dt>
              <dd className="mt-1 font-mono font-semibold text-slate-900 break-all flex items-center gap-1.5">
                <FileText className="h-3.5 w-3.5 text-[#2563EB] shrink-0" aria-hidden="true" />
                <span>{doc?.fileName ?? 'Not uploaded'}</span>
              </dd>
            </div>
            <div className="rounded-lg bg-slate-50 px-3.5 py-2.5 border border-slate-100">
              <dt className="text-slate-500 font-medium">Uploaded By</dt>
              <dd className="mt-1 font-medium text-slate-900">
                {doc ? `${doc.uploadedBy} · ${formatIsoDateDisplay(doc.uploadedDate)}` : '—'}
              </dd>
            </div>
            <div className="rounded-lg bg-slate-50 px-3.5 py-2.5 border border-slate-100">
              <dt className="text-slate-500 font-medium">Agreement Start Date</dt>
              <dd className="mt-1 font-mono font-semibold text-slate-900 tabular-nums">
                {company.agreement.startDate ? formatIsoDateDisplay(company.agreement.startDate) : 'Not specified'}
              </dd>
            </div>
            <div className="rounded-lg bg-slate-50 px-3.5 py-2.5 border border-slate-100">
              <dt className="text-slate-500 font-medium">Agreement Expiry Date</dt>
              <dd className={`mt-1 font-mono font-semibold tabular-nums ${expired ? 'text-rose-700' : 'text-slate-900'}`}>
                {company.agreement.endDate ? formatIsoDateDisplay(company.agreement.endDate) : 'Not specified'}
              </dd>
            </div>
          </dl>

          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-slate-800 flex items-center gap-1.5">
              <Building2 className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
              <span>Agreement Scope Summary</span>
            </p>
            <p className="text-xs text-slate-600 leading-relaxed">
              {doc?.summaryText ||
                'Standard institutional placement partnership agreement defining campus drive eligibility, interview timelines, and offer letter issuance terms.'}
            </p>
          </div>

          {company.agreement.internalRemarks && (
            <div className="rounded-lg border border-slate-200/80 bg-slate-50/70 px-3.5 py-2.5">
              <p className="text-[11px] font-semibold text-slate-700">Internal Placement Cell Remarks</p>
              <p className="mt-0.5 text-xs text-slate-600 leading-relaxed">
                {company.agreement.internalRemarks}
              </p>
            </div>
          )}

          {isLoadingPreview && (
            <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-6 text-center text-xs text-slate-500">
              Loading agreement PDF preview...
            </div>
          )}

          {!isLoadingPreview && previewUrl && (
            <div className="rounded-xl border border-slate-200 overflow-hidden bg-slate-50">
              <iframe
                src={previewUrl}
                title={`${company.name} agreement PDF preview`}
                className="w-full h-[380px] border-0"
              />
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
}
