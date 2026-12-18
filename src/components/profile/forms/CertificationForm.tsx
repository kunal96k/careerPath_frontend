import React, { useState } from 'react';
import { Upload } from 'lucide-react';
import type { ProfileCertification } from '../../../data/studentProfileMockData';
import { getSafeExternalUrl, sanitizePlainText } from '../../../utils/inputSecurity';
import { formatFileSize, validateCertificationRecord } from '../../../utils/profileHelpers';

interface CertificationFormProps {
  formId: string;
  initialValue?: ProfileCertification | null;
  onSubmit: (data: Omit<ProfileCertification, 'id'> & { certificateFile?: File }) => void;
}

const INPUT_CLASS =
  'w-full min-h-[42px] rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/20';
const LABEL_CLASS = 'block text-xs font-semibold text-slate-700 mb-1.5';

export function CertificationForm({ formId, initialValue, onSubmit }: CertificationFormProps) {
  const [name, setName] = useState(initialValue?.name ?? '');
  const [issuingOrganization, setIssuingOrganization] = useState(
    initialValue?.issuingOrganization ?? ''
  );
  const [issueDate, setIssueDate] = useState(initialValue?.issueDate ?? '');
  const [expirationDate, setExpirationDate] = useState(initialValue?.expirationDate ?? '');
  const [credentialId, setCredentialId] = useState(initialValue?.credentialId ?? '');
  const [credentialUrl, setCredentialUrl] = useState(initialValue?.credentialUrl ?? '');
  const [certificateFileName, setCertificateFileName] = useState(
    initialValue?.certificateFileName ?? ''
  );
  const [certificateFileSize, setCertificateFileSize] = useState(
    initialValue?.certificateFileSize ?? ''
  );
  const [selectedFile, setSelectedFile] = useState<File | undefined>(undefined);

  const [errors, setErrors] = useState<
    Partial<Record<keyof Omit<ProfileCertification, 'id'>, string>>
  >({});

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const payload: Omit<ProfileCertification, 'id'> = {
      name: name.trim(),
      issuingOrganization: issuingOrganization.trim(),
      issueDate: issueDate.trim(),
      expirationDate: expirationDate.trim() || undefined,
      credentialId: credentialId.trim() || undefined,
      credentialUrl: credentialUrl.trim() || undefined,
      certificateFileName: certificateFileName || undefined,
      certificateFileSize: certificateFileSize || undefined,
    };

    const validationErrors = validateCertificationRecord(payload);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    onSubmit({
      ...payload,
      name: sanitizePlainText(payload.name),
      issuingOrganization: sanitizePlainText(payload.issuingOrganization),
      credentialId: payload.credentialId ? sanitizePlainText(payload.credentialId) : undefined,
      credentialUrl: getSafeExternalUrl(payload.credentialUrl),
      certificateFileName: payload.certificateFileName
        ? sanitizePlainText(payload.certificateFileName)
        : undefined,
      certificateFile: selectedFile,
    });
  };

  return (
    <form id={formId} onSubmit={handleSubmit} noValidate className="space-y-4">
      <div>
        <label htmlFor="cert-name" className={LABEL_CLASS}>
          Certification Name *
        </label>
        <input
          id="cert-name"
          type="text"
          maxLength={120}
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
          }}
          placeholder="e.g., Oracle Certified Associate, Java SE"
          className={INPUT_CLASS}
        />
        {errors.name && (
          <p className="mt-1 text-xs text-rose-600" role="alert">
            {errors.name}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="cert-org" className={LABEL_CLASS}>
          Issuing Organization *
        </label>
        <input
          id="cert-org"
          type="text"
          maxLength={100}
          value={issuingOrganization}
          onChange={(e) => {
            setIssuingOrganization(e.target.value);
            if (errors.issuingOrganization) {
              setErrors((prev) => ({ ...prev, issuingOrganization: undefined }));
            }
          }}
          placeholder="e.g., Oracle University / AWS / TechnoKraft"
          className={INPUT_CLASS}
        />
        {errors.issuingOrganization && (
          <p className="mt-1 text-xs text-rose-600" role="alert">
            {errors.issuingOrganization}
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div>
          <label htmlFor="cert-issue-date" className={LABEL_CLASS}>
            Issue Date *
          </label>
          <input
            id="cert-issue-date"
            type="month"
            value={issueDate}
            onChange={(e) => {
              setIssueDate(e.target.value);
              if (errors.issueDate) setErrors((prev) => ({ ...prev, issueDate: undefined }));
            }}
            className={`${INPUT_CLASS} font-mono`}
          />
          {errors.issueDate && (
            <p className="mt-1 text-xs text-rose-600" role="alert">
              {errors.issueDate}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="cert-exp-date" className={LABEL_CLASS}>
            Expiration Date (Optional)
          </label>
          <input
            id="cert-exp-date"
            type="month"
            value={expirationDate}
            onChange={(e) => setExpirationDate(e.target.value)}
            className={`${INPUT_CLASS} font-mono`}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div>
          <label htmlFor="cert-cred-id" className={LABEL_CLASS}>
            Credential ID (Optional)
          </label>
          <input
            id="cert-cred-id"
            type="text"
            maxLength={60}
            value={credentialId}
            onChange={(e) => {
              setCredentialId(e.target.value);
              if (errors.credentialId) {
                setErrors((prev) => ({ ...prev, credentialId: undefined }));
              }
            }}
            placeholder="e.g., CERT-2026-4412"
            className={`${INPUT_CLASS} font-mono`}
          />
          {errors.credentialId && (
            <p className="mt-1 text-xs text-rose-600" role="alert">
              {errors.credentialId}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="cert-cred-url" className={LABEL_CLASS}>
            Credential URL (Optional)
          </label>
          <input
            id="cert-cred-url"
            type="url"
            maxLength={250}
            value={credentialUrl}
            onChange={(e) => {
              setCredentialUrl(e.target.value);
              if (errors.credentialUrl) {
                setErrors((prev) => ({ ...prev, credentialUrl: undefined }));
              }
            }}
            placeholder="https://verify.example.com/..."
            className={INPUT_CLASS}
          />
          {errors.credentialUrl && (
            <p className="mt-1 text-xs text-rose-600" role="alert">
              {errors.credentialUrl}
            </p>
          )}
        </div>
      </div>

      <div>
        <label htmlFor="cert-file-upload" className={LABEL_CLASS}>
          Certificate File Upload (PDF / Image)
        </label>
        <div className="flex items-center justify-between gap-3 rounded-xl border border-dashed border-slate-300 bg-slate-50/70 px-3.5 py-2.5">
          <span className="text-xs text-slate-600 truncate">
            {certificateFileName
              ? `${certificateFileName}${certificateFileSize ? ` · ${certificateFileSize}` : ''}`
              : 'No certificate file uploaded'}
          </span>
          <label
            htmlFor="cert-file-upload"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer shrink-0"
          >
            <Upload className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
            <span>Upload File</span>
          </label>
          <input
            id="cert-file-upload"
            type="file"
            accept=".pdf,image/*"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) {
                setSelectedFile(file);
                setCertificateFileName(sanitizePlainText(file.name));
                setCertificateFileSize(formatFileSize(file.size));
              }
            }}
            className="sr-only"
          />
        </div>
      </div>
    </form>
  );
}
