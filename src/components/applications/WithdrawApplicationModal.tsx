import { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import type { StudentApplication } from '../../data/applicationsMockData';
import { canWithdrawApplication } from '../../utils/applicationsFilter';
import {
  LINE_LIMITS,
  sanitizePlainText,
  validateSafeTextField,
  WORD_LIMITS,
} from '../../utils/inputSecurity';
import { AutoResizeTextarea } from '../common/AutoResizeTextarea';
import { Modal } from '../common/Modal';
import { PrimaryButton } from '../common/PrimaryButton';

interface WithdrawApplicationModalProps {
  application: StudentApplication | null;
  onClose: () => void;
  onConfirmWithdrawal: (applicationId: string, reason: string) => Promise<boolean> | boolean;
}

export function WithdrawApplicationModal({
  application,
  onClose,
  onConfirmWithdrawal,
}: WithdrawApplicationModalProps) {
  const [reason, setReason] = useState('');
  const [reasonError, setReasonError] = useState<string | undefined>();
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (application) {
      setReason('');
      setReasonError(undefined);
      setSubmitted(false);
      setIsSubmitting(false);
    }
  }, [application?.id]);

  const check = application ? canWithdrawApplication(application) : { allowed: false };

  const handleConfirm = async () => {
    if (!application || !check.allowed || isSubmitting) return;
    const validationErr = validateSafeTextField(reason, {
      label: 'Reason for withdrawal',
      maxWords: WORD_LIMITS.withdrawalReason,
      maxLines: LINE_LIMITS.withdrawalReason,
    });
    if (validationErr) {
      setReasonError(validationErr);
      return;
    }

    try {
      setIsSubmitting(true);
      const ok = await onConfirmWithdrawal(
        application.id,
        sanitizePlainText(reason, { multiline: true })
      );
      if (ok) {
        setSubmitted(true);
      }
    } catch (err) {
      setReasonError(err instanceof Error ? err.message : 'Unable to withdraw application.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={Boolean(application)}
      onClose={onClose}
      title={submitted ? 'Application Withdrawn' : 'Withdraw Application?'}
      subtitle={
        application ? `${application.company} · ${application.designation}` : undefined
      }
      maxWidthClass="max-w-md"
      footer={
        submitted ? (
          <PrimaryButton
            type="button"
            fullWidth={false}
            onClick={onClose}
            className="w-full sm:w-auto"
          >
            Done
          </PrimaryButton>
        ) : (
          <div className="w-full flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2.5">
            <PrimaryButton
              type="button"
              variant="secondary"
              fullWidth={false}
              onClick={onClose}
              className="w-full sm:w-auto"
            >
              Cancel
            </PrimaryButton>
            <button
              type="button"
              onClick={handleConfirm}
              disabled={!check.allowed}
              className="w-full sm:w-auto inline-flex items-center justify-center min-h-[42px] rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              Confirm Withdrawal
            </button>
          </div>
        )
      }
    >
      {application &&
        (submitted ? (
          <div className="py-2 text-center space-y-3">
            <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-600">
              <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
            </div>
            <div className="space-y-1">
              <p className="font-display text-base font-semibold text-slate-900">
                Withdrawal recorded
              </p>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Your application for <strong>{application.designation}</strong> at{' '}
                <strong>{application.company}</strong> has been marked as Withdrawn and added to
                your timeline.
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-start gap-3 rounded-xl border border-amber-200/80 bg-amber-50/70 p-3.5 text-xs sm:text-sm text-amber-950">
              <AlertTriangle
                className="h-4.5 w-4.5 text-amber-600 shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <div className="space-y-1">
                <p className="font-semibold">
                  Are you sure you want to withdraw your application for this position?
                </p>
                <p className="text-xs text-amber-900/90 leading-relaxed">
                  Withdrawing removes your candidacy from further stages for this opening. This
                  action updates your application timeline and cannot be undone.
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 px-3.5 py-2.5 text-xs space-y-0.5">
              <p className="font-semibold text-slate-900">{application.designation}</p>
              <p className="text-slate-600">
                {application.company} · <span className="font-mono">{application.id}</span>
              </p>
            </div>

            {!check.allowed && check.reason ? (
              <p className="text-xs font-medium text-rose-600">{check.reason}</p>
            ) : (
              <AutoResizeTextarea
                id="withdrawal-reason-input"
                label="Reason for withdrawal"
                optionalLabel="optional"
                minRows={3}
                maxWords={WORD_LIMITS.withdrawalReason}
                maxLines={LINE_LIMITS.withdrawalReason}
                value={reason}
                onValueChange={(val) => {
                  setReason(val);
                  if (reasonError) setReasonError(undefined);
                }}
                placeholder="e.g., Accepted another placement opportunity or schedule conflict..."
                error={reasonError}
              />
            )}
          </div>
        ))}
    </Modal>
  );
}
