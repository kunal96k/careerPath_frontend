import { Award, Building2, Calendar, CheckCircle2, MapPin } from 'lucide-react';
import { Modal } from '../common/Modal';
import type { StudentPlacementDto } from '../../utils/assignmentApi';
import { formatIsoDateDisplay } from '../../utils/adminStudentsHelpers';

interface StudentPlacementDetailsModalProps {
  isOpen: boolean;
  placements: StudentPlacementDto[];
  isLoading?: boolean;
  onClose: () => void;
}

function formatCompensation(p: StudentPlacementDto): string {
  if (p.salaryType === 'Monthly Stipend' && typeof p.monthlyAmount === 'number' && p.monthlyAmount > 0) {
    return `${p.currency || 'INR'} ${p.monthlyAmount.toLocaleString()}/month`;
  }
  if (typeof p.annualCtcLpa === 'number' && p.annualCtcLpa > 0) {
    return `${p.annualCtcLpa.toFixed(1)} LPA`;
  }
  return 'Disclosed in Offer';
}

export function StudentPlacementDetailsModal({
  isOpen,
  placements,
  isLoading = false,
  onClose,
}: StudentPlacementDetailsModalProps) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Placement & Offer Details"
      subtitle="Verified placement records recorded by the Training & Placement Cell"
      maxWidthClass="max-w-2xl"
      footer={
        <div className="flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 cursor-pointer"
          >
            Close
          </button>
        </div>
      }
    >
      {isLoading ? (
        <div className="py-10 text-center text-sm text-slate-500">
          Loading your placement records…
        </div>
      ) : placements.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/60 p-8 text-center space-y-2">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-[#2563EB]">
            <Award className="h-5 w-5" aria-hidden="true" />
          </div>
          <p className="text-sm font-semibold text-slate-900">No Placement Record Yet</p>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Once you receive and confirm an official job offer through a TechnoKraft placement drive,
            full joining and package details will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {placements.map((record) => (
            <article
              key={record.id}
              className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 space-y-3 shadow-xs"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-200/80 font-display text-sm font-bold ${record.companyLogoTint}`}
                  >
                    {record.companyInitials}
                  </div>
                  <div>
                    <p className="font-mono text-[11px] font-semibold text-slate-400">
                      {record.placementCode} · AY {record.academicYear}
                    </p>
                    <h3 className="font-display text-base font-semibold text-slate-900">
                      {record.designation || record.jobTitle}
                    </h3>
                    <p className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 mt-0.5">
                      <Building2 className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                      <span>{record.companyName}</span>
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                    <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                    <span>{record.placementStatus}</span>
                  </span>
                  <span className="inline-flex items-center rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11px] font-medium text-slate-700">
                    Joining: {record.joiningStatus}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 text-xs">
                <div>
                  <p className="text-[11px] text-slate-500">Compensation</p>
                  <p className="font-mono font-semibold text-slate-900 mt-0.5">
                    {formatCompensation(record)}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-slate-500">Employment & Mode</p>
                  <p className="font-medium text-slate-800 mt-0.5">
                    {record.employmentType} · {record.workMode}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-slate-500">Work Location</p>
                  <p className="inline-flex items-center gap-1 font-medium text-slate-800 mt-0.5">
                    <MapPin className="h-3 w-3 text-slate-400 shrink-0" aria-hidden="true" />
                    <span>{record.workLocation || 'To be confirmed'}</span>
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-[11.5px] text-slate-600">
                <span className="inline-flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                  Offer Date: <strong className="text-slate-800">{formatIsoDateDisplay(record.offerDate)}</strong>
                </span>
                {record.expectedJoiningDate && (
                  <span>
                    Expected Joining:{' '}
                    <strong className="text-slate-800">
                      {formatIsoDateDisplay(record.expectedJoiningDate)}
                    </strong>
                  </span>
                )}
                {record.actualJoiningDate && (
                  <span>
                    Joined On:{' '}
                    <strong className="text-emerald-700">
                      {formatIsoDateDisplay(record.actualJoiningDate)}
                    </strong>
                  </span>
                )}
              </div>

              {record.additionalBenefits && (
                <p className="text-xs text-slate-600 border-t border-slate-100 pt-2">
                  <span className="font-semibold text-slate-700">Benefits:</span>{' '}
                  {record.additionalBenefits}
                </p>
              )}
            </article>
          ))}
        </div>
      )}
    </Modal>
  );
}
