import { FileCheck2, GraduationCap, Mail, ShieldCheck } from 'lucide-react';
import type { DashboardStudent } from '../../data/dashboardMockData';
import { Modal } from '../common/Modal';
import { PrimaryButton } from '../common/PrimaryButton';

interface QuickProfileModalProps {
  isOpen: boolean;
  student: DashboardStudent;
  onClose: () => void;
}

export function QuickProfileModal({ isOpen, student, onClose }: QuickProfileModalProps) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Student Quick Summary"
      subtitle="Registered institute placement profile"
      maxWidthClass="max-w-md"
      footer={
        <PrimaryButton type="button" fullWidth={false} onClick={onClose}>
          Close
        </PrimaryButton>
      }
    >
      <div className="space-y-4">
        <div className="flex items-center gap-3.5">
          {student.avatarUrl?.trim() ? (
            <img
              src={student.avatarUrl}
              alt={student.fullName}
              className="h-14 w-14 rounded-2xl object-cover border border-slate-200 shrink-0"
            />
          ) : (
            <span
              aria-hidden="true"
              className="h-14 w-14 rounded-2xl bg-indigo-50 text-indigo-700 border border-indigo-200/80 inline-flex items-center justify-center font-mono text-base font-bold shrink-0"
            >
              {(student.fullName?.trim().split(/\s+/).map((p) => p[0]).slice(0, 2).join('') || 'ST').toUpperCase()}
            </span>
          )}
          <div className="min-w-0">
            <h3 className="font-display text-base font-semibold text-slate-900 truncate">
              {student.fullName}
            </h3>
            <p className="font-mono text-xs text-indigo-700">{student.studentId}</p>
            <p className="text-xs text-slate-500">{student.cohort}</p>
          </div>
        </div>

        <dl className="rounded-xl border border-slate-200/80 bg-slate-50/70 divide-y divide-slate-200/70 text-xs">
          <div className="flex items-center justify-between gap-3 px-3.5 py-2.5">
            <dt className="inline-flex items-center gap-1.5 text-slate-500">
              <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
              Program
            </dt>
            <dd className="font-medium text-slate-900 text-right">{student.program}</dd>
          </div>
          <div className="flex items-center justify-between gap-3 px-3.5 py-2.5">
            <dt className="inline-flex items-center gap-1.5 text-slate-500">
              <Mail className="h-3.5 w-3.5" aria-hidden="true" />
              Email
            </dt>
            <dd className="font-medium text-slate-900 truncate">{student.email}</dd>
          </div>
          <div className="flex items-center justify-between gap-3 px-3.5 py-2.5">
            <dt className="inline-flex items-center gap-1.5 text-slate-500">
              <FileCheck2 className="h-3.5 w-3.5" aria-hidden="true" />
              Resume
            </dt>
            <dd className="font-mono font-medium text-slate-900 truncate">
              {student.resumeFileName}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-3 px-3.5 py-2.5">
            <dt className="inline-flex items-center gap-1.5 text-slate-500">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
              Status
            </dt>
            <dd className="font-semibold text-emerald-700">Verified Placement Candidate</dd>
          </div>
        </dl>
      </div>
    </Modal>
  );
}
