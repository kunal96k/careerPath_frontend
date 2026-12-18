import React, { useEffect, useRef } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Clock,
  FileCheck2,
  FileWarning,
  Info,
  Lock,
  RefreshCw,
  ShieldCheck,
  ShieldX,
  UserCheck,
  UserX,
} from 'lucide-react';
import type {
  StudentAccountStatus,
  StudentVerificationStatus,
} from '../../../data/adminStudentsMockData';
import { useNotification } from '../../../hooks/useNotification';
import { Modal } from '../../common/Modal';
import { PrimaryButton } from '../../common/PrimaryButton';

export interface StatStripItem {
  id: string;
  label: string;
  value: number;
  caption: string;
  icon: React.ComponentType<{ className?: string; 'aria-hidden'?: boolean }>;
  tone: 'blue' | 'emerald' | 'amber' | 'rose' | 'indigo' | 'slate';
}

const STAT_TONE_CLASSES: Record<StatStripItem['tone'], string> = {
  blue: 'bg-blue-50 text-[#2563EB] dark:bg-blue-500/15 dark:text-blue-300',
  emerald: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300',
  amber: 'bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300',
  rose: 'bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300',
  indigo: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300',
  slate: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
};

export function StudentsPageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 rounded-2xl border border-slate-200/90 bg-white px-5 py-4 sm:px-6 sm:py-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
      <div className="min-w-0">
        <h2 className="font-display text-lg sm:text-xl font-bold text-slate-900 tracking-tight leading-snug">
          {title}
        </h2>
        <p className="mt-0.5 text-xs sm:text-sm text-slate-500 leading-relaxed">{description}</p>
      </div>
      {actions && (
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">{actions}</div>
      )}
    </div>
  );
}

export function StudentStatsStrip({
  items,
  ariaLabel = 'Student summary statistics',
}: {
  items: StatStripItem[];
  ariaLabel?: string;
}) {
  return (
    <section aria-label={ariaLabel} className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <article
            key={item.id}
            className="rounded-2xl border border-slate-200/90 bg-white p-4 sm:p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] flex flex-col justify-between gap-3"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-medium text-slate-500 truncate">{item.label}</p>
                <p className="mt-1.5 font-mono text-2xl font-bold text-slate-900 tabular-nums leading-none">
                  {item.value.toLocaleString()}
                </p>
              </div>
              <span
                className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${STAT_TONE_CLASSES[item.tone]}`}
                aria-hidden="true"
              >
                <Icon className="h-5 w-5" />
              </span>
            </div>
            <p className="text-[11px] text-slate-500 truncate">{item.caption}</p>
          </article>
        );
      })}
    </section>
  );
}

export function StudentAvatar({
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
  size?: 'sm' | 'md' | 'lg' | 'xl';
}) {
  const sizeClass =
    size === 'sm'
      ? 'h-8 w-8 rounded-lg text-[11px]'
      : size === 'lg'
        ? 'h-12 w-12 rounded-xl text-sm'
        : size === 'xl'
          ? 'h-16 w-16 rounded-2xl text-lg'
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

export function AccountStatusBadge({
  status,
  accountLocked = false,
}: {
  status: StudentAccountStatus;
  accountLocked?: boolean;
}) {
  if (accountLocked) {
    return (
      <span className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap border bg-rose-50 text-rose-700 border-rose-200/80 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/30">
        <Lock className="h-3 w-3 shrink-0" aria-hidden="true" />
        <span>Locked</span>
      </span>
    );
  }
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

export function VerificationStatusBadge({ status }: { status: StudentVerificationStatus }) {
  const config: Record<
    StudentVerificationStatus,
    { classes: string; Icon: typeof ShieldCheck }
  > = {
    Verified: {
      classes: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
      Icon: ShieldCheck,
    },
    Pending: {
      classes: 'bg-amber-50 text-amber-800 border-amber-200/80',
      Icon: Clock,
    },
    'Under Review': {
      classes: 'bg-blue-50 text-blue-700 border-blue-200/80',
      Icon: Info,
    },
    Rejected: {
      classes: 'bg-rose-50 text-rose-700 border-rose-200/80',
      Icon: ShieldX,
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

export function ResumeAvailabilityBadge({ available }: { available: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap border ${
        available
          ? 'bg-emerald-50 text-emerald-700 border-emerald-200/80'
          : 'bg-rose-50 text-rose-700 border-rose-200/80'
      }`}
    >
      {available ? (
        <FileCheck2 className="h-3 w-3 shrink-0" aria-hidden="true" />
      ) : (
        <FileWarning className="h-3 w-3 shrink-0" aria-hidden="true" />
      )}
      <span>{available ? 'Available' : 'Missing Resume'}</span>
    </span>
  );
}

export function TablePagination({
  currentPage,
  totalPages,
  totalItems,
  startIndex,
  endIndex,
  pageSize,
  onPageChange,
  onPageSizeChange,
}: {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  startIndex: number;
  endIndex: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
}) {
  const safeTotalPages = Math.max(1, totalPages);
  const safePage = Math.min(Math.max(1, currentPage), safeTotalPages);
  const pageTokens: Array<number | 'ellipsis-left' | 'ellipsis-right'> = [];
  if (safeTotalPages <= 7) {
    for (let p = 1; p <= safeTotalPages; p += 1) pageTokens.push(p);
  } else {
    pageTokens.push(1);
    const windowStart = Math.max(2, safePage - 1);
    const windowEnd = Math.min(safeTotalPages - 1, safePage + 1);
    if (windowStart > 2) pageTokens.push('ellipsis-left');
    for (let p = windowStart; p <= windowEnd; p += 1) pageTokens.push(p);
    if (windowEnd < safeTotalPages - 1) pageTokens.push('ellipsis-right');
    pageTokens.push(safeTotalPages);
  }

  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-t border-slate-200/80 px-4 sm:px-5 py-3.5 bg-slate-50/40">
      <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
        <span className="font-mono tabular-nums">
          Showing <strong className="text-slate-900">{startIndex}</strong>–
          <strong className="text-slate-900">{endIndex}</strong> of{' '}
          <strong className="text-slate-900">{totalItems}</strong>
        </span>
        <label className="inline-flex items-center gap-1.5 text-xs text-slate-500">
          <span>Rows:</span>
          <select
            aria-label="Rows per page"
            value={pageSize}
            onChange={(e) => onPageSizeChange(Number(e.target.value))}
            className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 cursor-pointer"
          >
            <option value={5}>5</option>
            <option value={10}>10</option>
            <option value={15}>15</option>
            <option value={20}>20</option>
            <option value={50}>50</option>
          </select>
        </label>
      </div>

      <div className="flex flex-wrap items-center gap-1.5 self-end sm:self-auto">
        <button
          type="button"
          onClick={() => onPageChange(safePage - 1)}
          disabled={safePage <= 1}
          aria-label="Previous page"
          className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
        >
          <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Prev</span>
        </button>

        {pageTokens.map((token) =>
          typeof token === 'string' ? (
            <span
              key={token}
              className="inline-flex h-8 min-w-[26px] items-center justify-center text-xs text-slate-400"
              aria-hidden="true"
            >
              …
            </span>
          ) : (
            <button
              key={token}
              type="button"
              onClick={() => onPageChange(token)}
              aria-current={token === safePage ? 'page' : undefined}
              className={`inline-flex h-8 min-w-[32px] items-center justify-center rounded-lg px-2 font-mono text-xs font-semibold tabular-nums transition-colors cursor-pointer ${
                token === safePage
                  ? 'bg-[#2563EB] text-white'
                  : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              {token}
            </button>
          )
        )}

        <button
          type="button"
          onClick={() => onPageChange(safePage + 1)}
          disabled={safePage >= safeTotalPages}
          aria-label="Next page"
          className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
        >
          <span>Next</span>
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

export function ToastBanner({
  toast,
  onDismiss,
}: {
  toast: { type: 'success' | 'error' | 'warning' | 'info'; message: string; title?: string } | null;
  onDismiss: () => void;
}) {
  const notify = useNotification();
  const lastDispatchedRef = useRef<typeof toast>(null);
  const onDismissRef = useRef(onDismiss);
  onDismissRef.current = onDismiss;

  useEffect(() => {
    if (!toast) {
      lastDispatchedRef.current = null;
      return;
    }
    if (lastDispatchedRef.current === toast) {
      return;
    }
    lastDispatchedRef.current = toast;

    const payload = toast.title
      ? { title: toast.title, message: toast.message }
      : toast.message;

    if (toast.type === 'error') {
      notify.error(payload);
    } else if (toast.type === 'warning') {
      notify.warning(payload);
    } else if (toast.type === 'info') {
      notify.info(payload);
    } else {
      notify.success(payload);
    }

    onDismissRef.current();
  }, [toast, notify]);

  return null;
}

export function ConfirmDialog({
  isOpen,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  tone = 'primary',
  children,
  confirmDisabled = false,
}: {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: 'danger' | 'warning' | 'primary';
  children?: React.ReactNode;
  confirmDisabled?: boolean;
}) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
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
            {cancelLabel}
          </PrimaryButton>
          <button
            type="button"
            disabled={confirmDisabled}
            onClick={onConfirm}
            className={`inline-flex items-center justify-center min-h-[40px] rounded-xl px-4 py-2 text-sm font-semibold text-white whitespace-nowrap transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed w-full sm:w-auto ${
              tone === 'danger'
                ? 'bg-rose-600 hover:bg-rose-700'
                : tone === 'warning'
                  ? 'bg-amber-600 hover:bg-amber-700'
                  : 'bg-[#2563EB] hover:bg-[#1D4ED8]'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      }
    >
      <div className="space-y-3.5">
        <div className="flex items-start gap-3">
          <span
            className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
              tone === 'danger'
                ? 'bg-rose-50 text-rose-600'
                : tone === 'warning'
                  ? 'bg-amber-50 text-amber-600'
                  : 'bg-blue-50 text-[#2563EB]'
            }`}
            aria-hidden="true"
          >
            {tone === 'danger' ? (
              <AlertTriangle className="h-4.5 w-4.5" />
            ) : (
              <Info className="h-4.5 w-4.5" />
            )}
          </span>
          <p className="text-sm text-slate-600 leading-relaxed pt-0.5">{description}</p>
        </div>
        {children}
      </div>
    </Modal>
  );
}

export function TableLoadingSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div aria-busy="true" aria-label="Loading records" className="divide-y divide-slate-100 p-4 space-y-2">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex items-center justify-between gap-4 py-3 animate-pulse">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <div className="h-9 w-9 rounded-xl bg-slate-200/80 shrink-0" />
            <div className="space-y-2 flex-1 max-w-xs">
              <div className="h-3.5 w-3/4 rounded bg-slate-200/80" />
              <div className="h-2.5 w-1/2 rounded bg-slate-100" />
            </div>
          </div>
          <div className="hidden md:block h-3.5 w-24 rounded bg-slate-200/70" />
          <div className="hidden lg:block h-3.5 w-32 rounded bg-slate-100" />
          <div className="h-6 w-20 rounded-md bg-slate-200/70" />
        </div>
      ))}
    </div>
  );
}

export function TableErrorState({
  title = 'Unable to load student records',
  description = 'A temporary issue interrupted loading the student list. Retry to restore the latest cohort records.',
  onRetry,
}: {
  title?: string;
  description?: string;
  onRetry: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-10 px-5">
      <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-rose-50 text-rose-600 mb-3">
        <AlertCircle className="h-5 w-5" aria-hidden="true" />
      </span>
      <p className="font-display text-sm font-semibold text-slate-900">{title}</p>
      <p className="mt-1 text-xs text-slate-500 max-w-sm leading-relaxed">{description}</p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-4 inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
      >
        <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Retry Loading</span>
      </button>
    </div>
  );
}

export function downloadTextFile(filename: string, content: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
