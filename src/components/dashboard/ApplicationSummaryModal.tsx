import { CalendarDays, MapPin } from 'lucide-react';
import type { ApplicationRecord } from '../../data/dashboardMockData';
import { Modal } from '../common/Modal';
import { PrimaryButton } from '../common/PrimaryButton';
import { StatusBadge } from '../common/StatusBadge';

interface ApplicationSummaryModalProps {
  application: ApplicationRecord | null;
  onClose: () => void;
}

export function ApplicationSummaryModal({
  application,
  onClose,
}: ApplicationSummaryModalProps) {
  return (
    <Modal
      isOpen={Boolean(application)}
      onClose={onClose}
      title={application ? application.designation : 'Application Summary'}
      subtitle={application ? application.company : undefined}
      maxWidthClass="max-w-md"
      footer={
        <PrimaryButton type="button" fullWidth={false} onClick={onClose}>
          Close
        </PrimaryButton>
      }
    >
      {application && (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <span className="font-mono text-xs text-slate-500">{application.id}</span>
            <StatusBadge status={application.status} />
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
              {application.location}
            </span>
            <span className="inline-flex items-center gap-1.5 font-mono">
              <CalendarDays className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
              Applied {application.appliedDate}
            </span>
          </div>

          <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 space-y-1">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Latest Recruitment Update
            </p>
            <p className="text-sm text-slate-700 leading-relaxed">{application.stageNote}</p>
            <p className="pt-1 font-mono text-[11px] text-slate-400">
              Updated {application.lastUpdatedDate}
            </p>
          </div>
        </div>
      )}
    </Modal>
  );
}
