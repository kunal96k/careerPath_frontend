import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle2, FileText, Upload } from 'lucide-react';
import type { DashboardStudent } from '../../data/dashboardMockData';
import type { JobListing } from '../../data/jobsMockData';
import {
  LINE_LIMITS,
  sanitizePlainText,
  validateSafeTextField,
  WORD_LIMITS,
} from '../../utils/inputSecurity';
import { AutoResizeTextarea } from '../common/AutoResizeTextarea';
import { Modal } from '../common/Modal';
import { PrimaryButton } from '../common/PrimaryButton';
import { CompanyLogoAvatar } from '../admin/companies/CompanySharedComponents';

interface ApplyJobModalProps {
  job: JobListing | null;
  student: DashboardStudent;
  onClose: () => void;
  onConfirmApplication: (
    job: JobListing,
    payload: { resumeFileName: string; message: string }
  ) => Promise<boolean> | boolean;
}

export function ApplyJobModal({
  job,
  student,
  onClose,
  onConfirmApplication,
}: ApplyJobModalProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedResume, setSelectedResume] = useState(student.resumeFileName);
  const [message, setMessage] = useState('');
  const [messageError, setMessageError] = useState<string | undefined>();
  const [submitError, setSubmitError] = useState<string | undefined>();
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (job) {
      setSelectedResume(student.resumeFileName);
      setMessage('');
      setMessageError(undefined);
      setSubmitError(undefined);
      setSubmitting(false);
      setSubmitted(false);
    }
  }, [job, student.resumeFileName]);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedResume(sanitizePlainText(file.name));
    }
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!job || submitting) return;

    const noteErr = validateSafeTextField(message, {
      label: 'Application note',
      maxWords: WORD_LIMITS.applicationNote,
      maxLines: LINE_LIMITS.applicationNote,
    });
    if (noteErr) {
      setMessageError(noteErr);
      return;
    }

    setSubmitError(undefined);
    setSubmitting(true);
    try {
      const ok = await onConfirmApplication(job, {
        resumeFileName: sanitizePlainText(selectedResume),
        message: sanitizePlainText(message, { multiline: true }),
      });
      if (ok) {
        setSubmitted(true);
      } else {
        setSubmitError('Unable to submit application for this job.');
      }
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'Unable to submit application. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={Boolean(job)}
      onClose={onClose}
      title={submitted ? 'Application Submitted' : 'Apply for Position'}
      subtitle={job && !submitted ? `${job.designation} at ${job.company}` : undefined}
      maxWidthClass="max-w-lg"
      footer={
        submitted ? (
          <PrimaryButton type="button" fullWidth={false} onClick={onClose}>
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
            <PrimaryButton
              type="submit"
              form="apply-job-form"
              fullWidth={false}
              isLoading={submitting}
              className="w-full sm:w-auto"
            >
              Confirm Application
            </PrimaryButton>
          </div>
        )
      }
    >
      {job && submitted ? (
        <div className="space-y-4 py-2">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 border border-emerald-200/80">
            <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
          </div>

          <div className="space-y-1.5">
            <h3 className="font-display text-lg font-bold text-slate-900">
              Your application has been sent!
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              You have successfully applied for{' '}
              <span className="font-semibold text-slate-900">{job.designation}</span> at{' '}
              <span className="font-semibold text-slate-900">{job.company}</span> using{' '}
              <span className="font-medium text-slate-800">{selectedResume}</span>. Your
              dashboard application count has been updated.
            </p>
          </div>
        </div>
      ) : (
        job && (
          <form id="apply-job-form" onSubmit={handleSubmit} className="space-y-4">
            {submitError && (
              <div
                role="alert"
                className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700"
              >
                {submitError}
              </div>
            )}
            {/* Role Summary */}
            <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3.5 flex items-center gap-3">
              <CompanyLogoAvatar
                name={job.company}
                initials={job.companyInitials}
                logoTint={job.companyTint}
                logoUrl={job.companyLogoUrl}
                size="md"
              />
              <div className="min-w-0">
                <p className="text-sm font-bold text-slate-900 truncate">{job.designation}</p>
                <p className="text-xs text-slate-600 truncate">
                  {job.company} · {job.location} · {job.salaryPackage}
                </p>
              </div>
            </div>

            {/* Candidate Details */}
            <dl className="divide-y divide-slate-100 text-xs">
              <div className="py-2 flex items-center justify-between gap-4">
                <dt className="text-slate-500 font-medium">Student Name</dt>
                <dd className="font-semibold text-slate-900">{student.fullName}</dd>
              </div>
              <div className="py-2 flex items-center justify-between gap-4">
                <dt className="text-slate-500 font-medium">Registered Email</dt>
                <dd className="font-medium text-slate-900 truncate">{student.email}</dd>
              </div>
              <div className="py-2 flex items-center justify-between gap-4">
                <dt className="text-slate-500 font-medium">Mobile Number</dt>
                <dd className="font-mono tabular-nums font-medium text-slate-900">
                  {student.mobile}
                </dd>
              </div>
            </dl>

            {/* Resume Selection & Upload/Replace */}
            <div className="space-y-2 pt-2 border-t border-slate-100">
              <p className="text-xs font-semibold text-slate-800">Selected Resume</p>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 rounded-xl border border-slate-200 bg-white p-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <FileText className="h-4 w-4 text-indigo-600 shrink-0" aria-hidden="true" />
                  <span className="text-xs font-semibold text-slate-900 truncate">
                    {selectedResume}
                  </span>
                </div>

                <div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,.doc,.docx"
                    onChange={handleFileChange}
                    className="sr-only"
                    aria-label="Upload replacement resume"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 min-h-[34px] rounded-lg border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Replace Resume</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Optional Application Message */}
            <AutoResizeTextarea
              id="apply-short-message"
              label="Short Application Note"
              optionalLabel="Optional"
              minRows={3}
              maxWords={WORD_LIMITS.applicationNote}
              maxLines={LINE_LIMITS.applicationNote}
              value={message}
              onValueChange={(val) => {
                setMessage(val);
                if (messageError) setMessageError(undefined);
              }}
              placeholder="Highlight relevant project work, availability, or key skills for the recruiter..."
              error={messageError}
            />
          </form>
        )
      )}
    </Modal>
  );
}
