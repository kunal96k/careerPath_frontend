import React, { useState } from 'react';
import {
  Award,
  Download,
  Edit3,
  ExternalLink,
  Eye,
  Plus,
  Trash2,
  Trophy,
} from 'lucide-react';
import type {
  ProfileAchievement,
  ProfileCertification,
} from '../../../data/studentProfileMockData';
import {
  getSafeExternalUrl,
  LINE_LIMITS,
  sanitizePlainText,
  validateSafeTextField,
  WORD_LIMITS,
} from '../../../utils/inputSecurity';
import { formatMonthYear } from '../../../utils/profileHelpers';
import { AutoResizeTextarea } from '../../common/AutoResizeTextarea';
import { Modal } from '../../common/Modal';
import { PrimaryButton } from '../../common/PrimaryButton';
import { CertificationModal } from '../modals/CertificationModal';
import { DeleteConfirmationModal } from '../modals/DeleteConfirmationModal';

interface CertificationsSectionProps {
  certifications: ProfileCertification[];
  achievements: ProfileAchievement[];
  onAddCertification: (record: Omit<ProfileCertification, 'id'> & { certificateFile?: File }) => void;
  onUpdateCertification: (id: string, record: Omit<ProfileCertification, 'id'> & { certificateFile?: File }) => void;
  onDeleteCertification: (id: string) => void;
  onDownloadCertificateFile?: (cert: ProfileCertification) => Promise<void>;
  onAddAchievement: (record: Omit<ProfileAchievement, 'id'>) => void;
  onUpdateAchievement: (id: string, record: Omit<ProfileAchievement, 'id'>) => void;
  onDeleteAchievement: (id: string) => void;
  onNotifyStatus: (message: string) => void;
}

export function CertificationsSection({
  certifications,
  achievements,
  onAddCertification,
  onUpdateCertification,
  onDeleteCertification,
  onDownloadCertificateFile,
  onAddAchievement,
  onUpdateAchievement,
  onDeleteAchievement,
  onNotifyStatus,
}: CertificationsSectionProps) {
  const [certModalOpen, setCertModalOpen] = useState(false);
  const [editingCert, setEditingCert] = useState<ProfileCertification | null>(null);
  const [viewingCert, setViewingCert] = useState<ProfileCertification | null>(null);
  const [deleteCertTarget, setDeleteCertTarget] = useState<ProfileCertification | null>(null);

  const [achModalOpen, setAchModalOpen] = useState(false);
  const [editingAch, setEditingAch] = useState<ProfileAchievement | null>(null);
  const [deleteAchTarget, setDeleteAchTarget] = useState<ProfileAchievement | null>(null);

  // Achievement form state inside modal
  const [achTitle, setAchTitle] = useState('');
  const [achDesc, setAchDesc] = useState('');
  const [achDate, setAchDate] = useState('');
  const [achFile, setAchFile] = useState('');
  const [achError, setAchError] = useState<string | null>(null);

  const openAddAch = () => {
    setEditingAch(null);
    setAchTitle('');
    setAchDesc('');
    setAchDate('');
    setAchFile('');
    setAchError(null);
    setAchModalOpen(true);
  };

  const openEditAch = (item: ProfileAchievement) => {
    setEditingAch(item);
    setAchTitle(item.title);
    setAchDesc(item.description);
    setAchDate(item.date);
    setAchFile(item.supportingFileName ?? '');
    setAchError(null);
    setAchModalOpen(true);
  };

  const handleAchSubmit = (event: React.FormEvent) => {
    event.preventDefault();

    const titleErr = validateSafeTextField(achTitle, {
      label: 'Achievement title',
      required: true,
      maxLength: 100,
      maxWords: WORD_LIMITS.shortText,
    });
    if (titleErr) {
      setAchError(titleErr);
      return;
    }

    if (!achDate.trim()) {
      setAchError('Achievement date is required.');
      return;
    }

    const descErr = validateSafeTextField(achDesc, {
      label: 'Description',
      required: true,
      maxLength: 700,
      maxWords: WORD_LIMITS.achievementDescription,
      maxLines: LINE_LIMITS.achievementDescription,
    });
    if (descErr) {
      setAchError(descErr);
      return;
    }

    const safeFile = achFile ? sanitizePlainText(achFile) : '';
    const payload: Omit<ProfileAchievement, 'id'> = {
      title: sanitizePlainText(achTitle),
      description: sanitizePlainText(achDesc, { multiline: true }),
      date: achDate.trim(),
      supportingFileName: safeFile || undefined,
    };
    if (editingAch) {
      onUpdateAchievement(editingAch.id, payload);
    } else {
      onAddAchievement(payload);
    }
    setAchModalOpen(false);
  };

  const handleDownloadCertificate = async (cert: ProfileCertification) => {
    const hasUploadedFile = Boolean((cert as { certificateFileUrl?: string }).certificateFileUrl);
    if (hasUploadedFile && onDownloadCertificateFile) {
      await onDownloadCertificateFile(cert);
      onNotifyStatus(`Downloaded certificate file for "${cert.name}".`);
      return;
    }
    onNotifyStatus('No uploaded certificate file is attached to this record.');
  };

  return (
    <section
      id="section-certifications"
      aria-label="Certifications and achievements"
      className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)] space-y-6 scroll-mt-24"
    >
      {/* Certifications Header */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-indigo-200/80 bg-indigo-50 text-indigo-600">
              <Award className="h-4.5 w-4.5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h3 className="font-display text-base sm:text-lg font-bold text-slate-900">
                Certifications &amp; Achievements
              </h3>
              <p className="text-xs sm:text-sm text-slate-500">
                Verified technical credentials, course certificates, and honors.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setEditingCert(null);
              setCertModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 min-h-[38px] rounded-xl border border-indigo-200 bg-indigo-50/70 px-3.5 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100/70 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Plus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Add Certification</span>
          </button>
        </div>

        {certifications.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {certifications.map((cert) => (
              <article
                key={cert.id}
                data-testid={`certification-card-${cert.id}`}
                className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-4 flex flex-col justify-between gap-3"
              >
                <div className="space-y-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h4 className="font-display text-sm sm:text-[15px] font-bold text-slate-900 leading-snug break-words">
                        {cert.name}
                      </h4>
                      <p className="text-xs font-medium text-slate-600 mt-0.5">
                        {cert.issuingOrganization}
                      </p>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingCert(cert);
                          setCertModalOpen(true);
                        }}
                        aria-label={`Edit ${cert.name}`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-white hover:text-indigo-600 transition-colors cursor-pointer"
                      >
                        <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteCertTarget(cert)}
                        aria-label={`Delete ${cert.name}`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-rose-50 hover:text-rose-600 transition-colors cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  <p className="font-mono text-[11px] text-slate-500 tabular-nums">
                    Issued {formatMonthYear(cert.issueDate)}
                    {cert.expirationDate ? ` · Expires ${formatMonthYear(cert.expirationDate)}` : ''}
                  </p>
                  {cert.credentialId && (
                    <p className="font-mono text-[11px] text-slate-600">
                      ID: {cert.credentialId}
                    </p>
                  )}
                </div>

                <div className="pt-2.5 border-t border-slate-200/70 flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setViewingCert(cert)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-700 hover:text-indigo-800 cursor-pointer whitespace-nowrap"
                  >
                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>View Certificate</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDownloadCertificate(cert)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer whitespace-nowrap"
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Download</span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/50 px-5 py-6 text-center">
            <p className="text-sm font-semibold text-slate-800">No certifications listed yet</p>
            <p className="mt-1 text-xs text-slate-500">
              Add technical certificates to strengthen recruiter confidence.
            </p>
          </div>
        )}
      </div>

      {/* Achievements Subsection */}
      <div className="pt-5 border-t border-slate-100 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Trophy className="h-4 w-4 text-amber-600" aria-hidden="true" />
            <h4 className="font-display text-sm font-bold text-slate-900">
              Achievements <span className="font-normal text-slate-400">(Optional)</span>
            </h4>
          </div>

          <button
            type="button"
            onClick={openAddAch}
            className="inline-flex items-center gap-1 min-h-[34px] rounded-xl border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Plus className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
            <span>Add Achievement</span>
          </button>
        </div>

        {achievements.length > 0 ? (
          <div className="space-y-2.5">
            {achievements.map((ach) => (
              <div
                key={ach.id}
                className="rounded-xl border border-slate-200/80 bg-white px-4 py-3.5 flex items-start justify-between gap-3"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                    <p className="text-sm font-semibold text-slate-900 break-words">{ach.title}</p>
                    <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                      {formatMonthYear(ach.date)}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">{ach.description}</p>
                  {ach.supportingFileName && (
                    <p className="font-mono text-[11px] text-indigo-700">
                      Attachment: {ach.supportingFileName}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => openEditAch(ach)}
                    aria-label={`Edit ${ach.title}`}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-indigo-600 transition-colors cursor-pointer"
                  >
                    <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteAchTarget(ach)}
                    aria-label={`Delete ${ach.title}`}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-rose-50 hover:text-rose-600 transition-colors cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-slate-500">
            Hackathon wins, scholarship awards, or coding contest ranks can be added here.
          </p>
        )}
      </div>

      {/* View Certificate Modal */}
      <Modal
        isOpen={Boolean(viewingCert)}
        onClose={() => setViewingCert(null)}
        title="Certificate Preview"
        subtitle={viewingCert?.issuingOrganization}
        maxWidthClass="max-w-lg"
        fullScreenMobile
        footer={
          viewingCert ? (
            <div className="w-full flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2">
              <PrimaryButton
                type="button"
                variant="secondary"
                fullWidth={false}
                onClick={() => setViewingCert(null)}
                className="w-full sm:w-auto"
              >
                Close
              </PrimaryButton>
              <PrimaryButton
                type="button"
                fullWidth={false}
                onClick={() => handleDownloadCertificate(viewingCert)}
                leftIcon={<Download className="h-4 w-4" />}
                className="w-full sm:w-auto"
              >
                Download Certificate
              </PrimaryButton>
            </div>
          ) : undefined
        }
      >
        {viewingCert && (
          <div className="space-y-4">
            <div className="rounded-xl border border-indigo-200/80 bg-indigo-50/40 p-5 text-center space-y-2">
              <div className="mx-auto inline-flex h-11 w-11 items-center justify-center rounded-xl bg-white border border-indigo-200 text-indigo-600">
                <Award className="h-5 w-5" aria-hidden="true" />
              </div>
              <p className="text-[11px] font-semibold text-indigo-700">Certificate of Completion</p>
              <h4 className="font-display text-lg font-bold text-slate-900">{viewingCert.name}</h4>
              <p className="text-xs text-slate-600">
                Issued by <span className="font-semibold text-slate-800">{viewingCert.issuingOrganization}</span>
              </p>
            </div>

            <dl className="rounded-xl border border-slate-200/80 divide-y divide-slate-100 text-xs sm:text-sm">
              <div className="flex items-center justify-between gap-3 px-4 py-3">
                <dt className="text-slate-500">Issue Date</dt>
                <dd className="font-mono font-semibold text-slate-900 tabular-nums">
                  {formatMonthYear(viewingCert.issueDate)}
                </dd>
              </div>
              {viewingCert.expirationDate && (
                <div className="flex items-center justify-between gap-3 px-4 py-3">
                  <dt className="text-slate-500">Expiration Date</dt>
                  <dd className="font-mono text-slate-800 tabular-nums">
                    {formatMonthYear(viewingCert.expirationDate)}
                  </dd>
                </div>
              )}
              {viewingCert.credentialId && (
                <div className="flex items-center justify-between gap-3 px-4 py-3">
                  <dt className="text-slate-500">Credential ID</dt>
                  <dd className="font-mono text-slate-900">{viewingCert.credentialId}</dd>
                </div>
              )}
              {viewingCert.certificateFileName && (
                <div className="flex items-center justify-between gap-3 px-4 py-3">
                  <dt className="text-slate-500">Uploaded File</dt>
                  <dd className="font-mono text-xs text-slate-800 truncate">
                    {viewingCert.certificateFileName}
                  </dd>
                </div>
              )}
            </dl>

            {(() => {
              const safeCredentialUrl = getSafeExternalUrl(viewingCert.credentialUrl);
              if (!safeCredentialUrl) return null;
              return (
                <a
                  href={safeCredentialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-700 hover:underline"
                >
                  <span>Open External Verification Link</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              );
            })()}
          </div>
        )}
      </Modal>

      {/* Achievement Add/Edit Modal */}
      <Modal
        isOpen={achModalOpen}
        onClose={() => setAchModalOpen(false)}
        title={editingAch ? 'Edit Achievement' : 'Add Achievement'}
        subtitle="Record hackathons, academic awards, or competition recognitions."
        maxWidthClass="max-w-lg"
        fullScreenMobile
        footer={
          <div className="w-full flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2">
            <PrimaryButton
              type="button"
              variant="secondary"
              fullWidth={false}
              onClick={() => setAchModalOpen(false)}
              className="w-full sm:w-auto"
            >
              Cancel
            </PrimaryButton>
            <PrimaryButton
              type="submit"
              form="achievement-modal-form"
              fullWidth={false}
              className="w-full sm:w-auto"
            >
              Save Achievement
            </PrimaryButton>
          </div>
        }
      >
        <form id="achievement-modal-form" onSubmit={handleAchSubmit} className="space-y-4">
          <div>
            <label htmlFor="ach-title" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Achievement Title *
            </label>
            <input
              id="ach-title"
              type="text"
              maxLength={100}
              value={achTitle}
              onChange={(e) => {
                setAchTitle(e.target.value);
                if (achError) setAchError(null);
              }}
              placeholder="e.g., 1st Place — Campus Coding Sprint"
              className="w-full min-h-[42px] rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <div>
            <label htmlFor="ach-date" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Achievement Date *
            </label>
            <input
              id="ach-date"
              type="month"
              value={achDate}
              onChange={(e) => {
                setAchDate(e.target.value);
                if (achError) setAchError(null);
              }}
              className="w-full min-h-[42px] rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-mono text-slate-900 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <AutoResizeTextarea
            id="ach-desc"
            label="Description"
            requiredMark
            minRows={3}
            maxWords={WORD_LIMITS.achievementDescription}
            maxLines={LINE_LIMITS.achievementDescription}
            value={achDesc}
            onValueChange={(val) => {
              setAchDesc(val);
              if (achError) setAchError(null);
            }}
            placeholder="Describe the recognition and your contribution..."
          />

          <div>
            <label htmlFor="ach-file" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Supporting Document / Image (Optional)
            </label>
            <input
              id="ach-file"
              type="file"
              accept=".pdf,image/*"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) setAchFile(sanitizePlainText(file.name));
              }}
              className="w-full text-xs text-slate-600 file:mr-3 file:rounded-lg file:border file:border-slate-200 file:bg-slate-50 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-slate-700"
            />
            {achFile && <p className="mt-1 font-mono text-[11px] text-indigo-700">{achFile}</p>}
          </div>

          {achError && (
            <p className="text-xs text-rose-600 font-medium" role="alert">
              {achError}
            </p>
          )}
        </form>
      </Modal>

      <CertificationModal
        isOpen={certModalOpen}
        editingRecord={editingCert}
        onSave={(data) => {
          if (editingCert) onUpdateCertification(editingCert.id, data);
          else onAddCertification(data);
        }}
        onClose={() => setCertModalOpen(false)}
      />

      <DeleteConfirmationModal
        isOpen={Boolean(deleteCertTarget)}
        title="Delete Certification?"
        itemName={deleteCertTarget?.name ?? ''}
        onConfirm={() => {
          if (deleteCertTarget) onDeleteCertification(deleteCertTarget.id);
          setDeleteCertTarget(null);
        }}
        onCancel={() => setDeleteCertTarget(null)}
      />

      <DeleteConfirmationModal
        isOpen={Boolean(deleteAchTarget)}
        title="Delete Achievement?"
        itemName={deleteAchTarget?.title ?? ''}
        onConfirm={() => {
          if (deleteAchTarget) onDeleteAchievement(deleteAchTarget.id);
          setDeleteAchTarget(null);
        }}
        onCancel={() => setDeleteAchTarget(null)}
      />
    </section>
  );
}
