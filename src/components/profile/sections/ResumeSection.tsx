import { useState } from 'react';
import { Download, Eye, FileText, Info, Trash2 } from 'lucide-react';
import type {
  ProfilePersonalInfo,
  ProfileResumeData,
} from '../../../data/studentProfileMockData';
import { Modal } from '../../common/Modal';
import { PrimaryButton } from '../../common/PrimaryButton';
import { ResumeUpload } from '../forms/ResumeUpload';
import { DeleteConfirmationModal } from '../modals/DeleteConfirmationModal';

interface ResumeSectionProps {
  resume: ProfileResumeData | null;
  personal: ProfilePersonalInfo;
  onUploadResume?: (resume: ProfileResumeData) => void;
  onUploadResumeFile?: (file: File) => Promise<void>;
  onDeleteResume: () => void;
  onDownloadResume: () => void;
}

export function ResumeSection({
  resume,
  personal,
  onUploadResume,
  onUploadResumeFile,
  onDeleteResume,
  onDownloadResume,
}: ResumeSectionProps) {
  const [previewOpen, setPreviewOpen] = useState(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);

  return (
    <section
      id="section-resume"
      aria-label="Resume management"
      className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)] space-y-5 scroll-mt-24"
    >
      <div className="flex items-start gap-3 min-w-0">
        <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-indigo-200/80 bg-indigo-50 text-indigo-600">
          <FileText className="h-4.5 w-4.5" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h3 className="font-display text-base sm:text-lg font-bold text-slate-900">
            Resume Management
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            Upload your latest resume to help our placement team connect you with suitable
            opportunities.
          </p>
        </div>
      </div>

      {/* Current Resume Card */}
      {resume ? (
        <div
          data-testid="active-resume-card"
          className="rounded-xl border border-slate-200/90 bg-slate-50/70 p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
        >
          <div className="flex items-start gap-3.5 min-w-0">
            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-rose-200/80 bg-rose-50 text-rose-600 font-mono text-xs font-bold">
              PDF
            </span>
            <div className="min-w-0 space-y-0.5">
              <p className="text-sm font-bold text-slate-900 break-all">{resume.fileName}</p>
              <p className="font-mono text-xs text-slate-500 tabular-nums">
                {resume.fileFormat} · {resume.fileSize} · Uploaded {resume.uploadedAt}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setPreviewOpen(true)}
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 min-h-[38px] rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Eye className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
              <span>Preview</span>
            </button>

            <button
              type="button"
              onClick={onDownloadResume}
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 min-h-[38px] rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Download className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
              <span>Download</span>
            </button>

            <button
              type="button"
              onClick={() => setDeleteConfirmOpen(true)}
              aria-label="Delete resume"
              className="inline-flex items-center justify-center gap-1.5 min-h-[38px] rounded-xl border border-rose-200 bg-white px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Delete</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="rounded-xl border border-amber-200/80 bg-amber-50/70 px-4 py-3 text-xs text-amber-900">
          No active profile resume uploaded. Upload a PDF resume below to complete your placement
          profile.
        </div>
      )}

      {/* Upload / Replace Dropzone */}
      <ResumeUpload
        hasExistingResume={Boolean(resume)}
        onUploadComplete={onUploadResume}
        onUploadFile={onUploadResumeFile}
      />

      {/* Version Preservation Note */}
      <div className="flex items-start gap-2 rounded-xl border border-slate-200/70 bg-slate-50/60 px-3.5 py-2.5 text-xs text-slate-600 leading-relaxed">
        <Info className="h-4 w-4 text-indigo-600 shrink-0 mt-0.5" aria-hidden="true" />
        <p>
          Previously submitted job applications always preserve the exact resume version attached at
          the time of submission, even if you replace or delete your main profile resume later.
        </p>
      </div>

      {/* Resume Preview Modal */}
      <Modal
        isOpen={previewOpen && Boolean(resume)}
        onClose={() => setPreviewOpen(false)}
        title="Resume Preview"
        subtitle={resume ? `${resume.fileName} · ${resume.fileSize} · ${resume.fileFormat}` : undefined}
        maxWidthClass="max-w-2xl"
        fullScreenMobile
        footer={
          <div className="w-full flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2">
            <PrimaryButton
              type="button"
              variant="secondary"
              fullWidth={false}
              onClick={() => setPreviewOpen(false)}
              className="w-full sm:w-auto"
            >
              Close
            </PrimaryButton>
            <PrimaryButton
              type="button"
              fullWidth={false}
              onClick={onDownloadResume}
              leftIcon={<Download className="h-4 w-4" />}
              className="w-full sm:w-auto"
            >
              Download PDF
            </PrimaryButton>
          </div>
        }
      >
        {resume && (
          <div className="space-y-4">
            {resume.objectUrl ? (
              <iframe
                src={resume.objectUrl}
                title="Uploaded PDF Resume Preview"
                className="w-full h-[460px] rounded-xl border border-slate-200 bg-slate-50"
              />
            ) : (
              <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4 shadow-xs">
                <div className="border-b border-slate-200 pb-3">
                  <h4 className="font-display text-lg font-bold text-slate-900">
                    {personal.fullName}
                  </h4>
                  <p className="text-xs text-slate-600 mt-0.5">{resume.headline}</p>
                  <p className="mt-1 font-mono text-[11px] text-slate-500">
                    {personal.registeredEmail} · {personal.primaryMobile} · {personal.city},{' '}
                    {personal.state}
                  </p>
                </div>

                <div className="space-y-1.5">
                  <p className="text-xs font-semibold text-slate-500">Profile Summary</p>
                  <p className="text-sm text-slate-700 leading-relaxed">{resume.summary}</p>
                </div>

                <div className="rounded-lg bg-slate-50 border border-slate-200/80 px-3.5 py-2.5 text-xs text-slate-600 font-mono">
                  Document: {resume.fileName} · Format: {resume.fileFormat} · Size:{' '}
                  {resume.fileSize} · Uploaded: {resume.uploadedAt}
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>

      <DeleteConfirmationModal
        isOpen={deleteConfirmOpen}
        title="Delete Profile Resume?"
        itemName={resume?.fileName ?? 'Current Resume'}
        description="Are you sure you want to delete your main profile resume? Resumes already submitted with past job applications will remain preserved."
        onConfirm={() => {
          onDeleteResume();
          setDeleteConfirmOpen(false);
        }}
        onCancel={() => setDeleteConfirmOpen(false)}
      />
    </section>
  );
}
