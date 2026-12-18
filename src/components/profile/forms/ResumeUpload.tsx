import React, { useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, FileUp } from 'lucide-react';
import type { ProfileResumeData } from '../../../data/studentProfileMockData';
import { validateResumeFile } from '../../../utils/profileHelpers';

interface ResumeUploadProps {
  hasExistingResume: boolean;
  onUploadComplete?: (resume: ProfileResumeData) => void;
  onUploadFile?: (file: File) => Promise<void>;
}

export function ResumeUpload({ hasExistingResume, onUploadFile }: ResumeUploadProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const processFile = async (file: File) => {
    setErrorMsg(null);
    setSuccessMsg(null);

    const validation = validateResumeFile({
      name: file.name,
      type: file.type,
      size: file.size,
    });

    if (!validation.valid) {
      setErrorMsg(validation.error ?? 'Invalid resume file.');
      return;
    }

    if (!onUploadFile) {
      setErrorMsg('Resume upload service is unavailable.');
      return;
    }

    setUploadProgress(35);
    try {
      await onUploadFile(file);
      setUploadProgress(100);
      setSuccessMsg(`"${file.name}" uploaded successfully.`);
      window.setTimeout(() => setUploadProgress(null), 350);
    } catch (err) {
      setUploadProgress(null);
      setErrorMsg(err instanceof Error ? err.message : 'Failed to upload resume.');
    }
  };

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) processFile(file);
    event.target.value = '';
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer.files?.[0];
    if (file) processFile(file);
  };

  return (
    <div className="space-y-3">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={`rounded-xl border border-dashed p-5 text-center transition-colors ${
          isDragging
            ? 'border-indigo-500 bg-indigo-50/60'
            : 'border-slate-300 bg-slate-50/70 hover:border-slate-400'
        }`}
      >
        <input
          ref={inputRef}
          id="profile-resume-upload-input"
          type="file"
          accept=".pdf,application/pdf"
          onChange={handleInputChange}
          className="sr-only"
          aria-label="Upload PDF resume"
        />

        <div className="mx-auto inline-flex h-10 w-10 items-center justify-center rounded-xl border border-indigo-200/80 bg-indigo-50 text-indigo-600">
          <FileUp className="h-5 w-5" aria-hidden="true" />
        </div>

        <p className="mt-2.5 text-sm font-semibold text-slate-900">
          {hasExistingResume ? 'Replace your active resume (PDF)' : 'Upload your latest resume (PDF)'}
        </p>
        <p className="mt-1 text-xs text-slate-500">
          PDF format only · Maximum file size 5 MB
        </p>

        <div className="mt-3.5">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="inline-flex items-center justify-center gap-1.5 min-h-[40px] rounded-xl bg-indigo-600 px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-indigo-700 transition-colors cursor-pointer"
          >
            <FileUp className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{hasExistingResume ? 'Choose New PDF' : 'Upload PDF Resume'}</span>
          </button>
        </div>

        {uploadProgress !== null && (
          <div className="mt-4 max-w-xs mx-auto space-y-1.5" role="status">
            <div className="flex items-center justify-between text-[11px] font-mono text-indigo-700 tabular-nums">
              <span>Uploading resume...</span>
              <span>{uploadProgress}%</span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-indigo-100 overflow-hidden">
              <div
                className="h-full rounded-full bg-indigo-600 transition-[width] duration-150"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50/80 px-3.5 py-2.5 text-xs text-rose-800"
        >
          <AlertCircle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" aria-hidden="true" />
          <p className="font-medium leading-relaxed">{errorMsg}</p>
        </div>
      )}

      {successMsg && (
        <div
          role="status"
          className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50/80 px-3.5 py-2.5 text-xs text-emerald-900"
        >
          <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
          <p className="font-medium leading-relaxed">{successMsg}</p>
        </div>
      )}
    </div>
  );
}
