import React, { useEffect, useState } from 'react';
import {
  Archive,
  Copy,
  Download,
  Edit3,
  Eye,
  FileText,
  History,
  Pin,
  Send,
  Undo2,
  Users,
} from 'lucide-react';
import type { AdminAnnouncementRecord } from '../../../data/adminAnnouncementsMockData';
import type { AdminStudentRecord } from '../../../data/adminStudentsMockData';
import {
  estimateTargetAudienceCount,
  formatAnnouncementDateTime,
  formatAudienceLabel,
  resolveEffectiveAnnouncementStatus,
} from '../../../utils/adminAnnouncementsHelpers';
import { formatIsoDateDisplay } from '../../../utils/adminStudentsHelpers';
import { Modal } from '../../common/Modal';
import { PrimaryButton } from '../../common/PrimaryButton';
import { downloadTextFile } from '../students/StudentSharedComponents';
import {
  AnnouncementCategoryBadge,
  AnnouncementStatusBadge,
  FormattedAnnouncementBody,
  StudentAnnouncementPreviewCard,
} from './AnnouncementSharedComponents';

export type AnnouncementDetailsTab = 'details' | 'preview' | 'history';

export function AnnouncementDetailsModal({
  announcement,
  students,
  isOpen,
  initialTab = 'details',
  onClose,
  onEdit,
  onPublish,
  onUnpublish,
  onDuplicate,
  onArchive,
}: {
  announcement: AdminAnnouncementRecord | null;
  students: AdminStudentRecord[];
  isOpen: boolean;
  initialTab?: AnnouncementDetailsTab;
  onClose: () => void;
  onEdit: (ann: AdminAnnouncementRecord) => void;
  onPublish: (ann: AdminAnnouncementRecord) => void;
  onUnpublish: (ann: AdminAnnouncementRecord) => void;
  onDuplicate: (ann: AdminAnnouncementRecord) => void;
  onArchive: (ann: AdminAnnouncementRecord) => void;
}) {
  const [activeTab, setActiveTab] = useState<AnnouncementDetailsTab>(initialTab);

  useEffect(() => {
    if (isOpen) setActiveTab(initialTab);
  }, [isOpen, announcement?.id, initialTab]);

  if (!announcement) return null;

  const effectiveStatus = resolveEffectiveAnnouncementStatus(announcement);
  const estimatedRecipients = estimateTargetAudienceCount(announcement, students);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={announcement.title}
      subtitle={`${announcement.code} · ${announcement.category}`}
      maxWidthClass="max-w-3xl"
      footer={
        <div className="w-full flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onClose();
                onEdit(announcement);
              }}
              className="inline-flex items-center gap-1.5 min-h-[36px] rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <Edit3 className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
              <span>Edit</span>
            </button>
            <button
              type="button"
              onClick={() => onDuplicate(announcement)}
              className="inline-flex items-center gap-1.5 min-h-[36px] rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <Copy className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
              <span>Duplicate</span>
            </button>
            {effectiveStatus !== 'Archived' && (
              <button
                type="button"
                onClick={() => onArchive(announcement)}
                className="inline-flex items-center gap-1.5 min-h-[36px] rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                <Archive className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                <span>Archive</span>
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {effectiveStatus === 'Published' ? (
              <button
                type="button"
                onClick={() => onUnpublish(announcement)}
                className="inline-flex items-center gap-1.5 min-h-[36px] rounded-xl border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800 hover:bg-amber-100 cursor-pointer"
              >
                <Undo2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Unpublish</span>
              </button>
            ) : effectiveStatus !== 'Archived' ? (
              <PrimaryButton
                type="button"
                variant="brand"
                fullWidth={false}
                leftIcon={<Send className="h-3.5 w-3.5" aria-hidden="true" />}
                onClick={() => onPublish(announcement)}
                className="min-h-[36px] text-xs"
              >
                Publish Now
              </PrimaryButton>
            ) : null}
            <PrimaryButton
              type="button"
              variant="secondary"
              fullWidth={false}
              onClick={onClose}
              className="min-h-[36px] text-xs"
            >
              Close
            </PrimaryButton>
          </div>
        </div>
      }
    >
      <div className="space-y-4">
        {/* Status & Meta Banner */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-slate-50/70 px-3.5 py-2.5 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <AnnouncementCategoryBadge category={announcement.category} />
            <AnnouncementStatusBadge status={effectiveStatus} />
            {announcement.isPinned && (
              <span className="inline-flex items-center gap-1 rounded-md border border-rose-200 bg-rose-50 px-2 py-0.5 text-[11px] font-semibold text-rose-700">
                <Pin className="h-3 w-3" aria-hidden="true" />
                <span>Pinned</span>
              </span>
            )}
          </div>
          <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
            <Users className="h-3.5 w-3.5 text-[#2563EB]" aria-hidden="true" />
            <span>
              {formatAudienceLabel(announcement)} ({estimatedRecipients} students)
            </span>
          </span>
        </div>

        {/* Tabs */}
        <div
          role="tablist"
          aria-label="Announcement view tabs"
          className="inline-flex items-center gap-1 rounded-xl bg-slate-100 p-1"
        >
          {(
            [
              { id: 'details' as const, label: 'Announcement Details', Icon: FileText },
              { id: 'preview' as const, label: 'Student Preview', Icon: Eye },
              {
                id: 'history' as const,
                label: `History (${announcement.history.length})`,
                Icon: History,
              },
            ]
          ).map(({ id, label, Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(id)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-white text-slate-900 shadow-2xs font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>

        {activeTab === 'details' && (
          <div className="space-y-4">
            {announcement.featuredImageUrl && (
              <div className="rounded-xl overflow-hidden border border-slate-200/80 max-h-56 bg-slate-100">
                <img
                  src={announcement.featuredImageUrl}
                  alt={announcement.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            )}

            <div className="rounded-xl border border-slate-200/80 bg-white p-4 space-y-2.5">
              {announcement.shortDescription && (
                <p className="text-xs font-semibold text-slate-600 bg-slate-50/80 rounded-lg px-3 py-2 border border-slate-100">
                  {announcement.shortDescription}
                </p>
              )}
              <FormattedAnnouncementBody content={announcement.content} />
            </div>

            {announcement.attachments.length > 0 && (
              <div className="rounded-xl border border-slate-200/80 bg-white p-4 space-y-2.5">
                <h4 className="font-display text-xs font-bold uppercase tracking-wide text-slate-500">
                  Attachments ({announcement.attachments.length})
                </h4>
                <ul className="divide-y divide-slate-100">
                  {announcement.attachments.map((att) => (
                    <li
                      key={att.id}
                      className="py-2 flex items-center justify-between gap-3 text-xs"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <FileText
                          className="h-4 w-4 text-[#2563EB] shrink-0"
                          aria-hidden="true"
                        />
                        <div className="min-w-0">
                          <p className="font-semibold text-slate-800 truncate">{att.fileName}</p>
                          <p className="text-[11px] text-slate-500">
                            {att.fileType} · {att.fileSizeKb} KB · Uploaded{' '}
                            {formatIsoDateDisplay(att.uploadedDate)}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          downloadTextFile(
                            att.fileName,
                            `CareerPath Announcement Attachment: ${att.fileName}\nAnnouncement: ${announcement.title}`,
                            'application/octet-stream'
                          )
                        }
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer shrink-0"
                      >
                        <Download className="h-3 w-3" aria-hidden="true" />
                        <span>Download</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <dl className="grid grid-cols-2 sm:grid-cols-3 gap-3 rounded-xl border border-slate-200/80 bg-slate-50/50 p-4 text-xs">
              <div>
                <dt className="text-slate-500">Target Audience</dt>
                <dd className="mt-0.5 font-semibold text-slate-900">
                  {formatAudienceLabel(announcement)}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Created By</dt>
                <dd className="mt-0.5 font-semibold text-slate-900">
                  {announcement.createdBy}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Published By</dt>
                <dd className="mt-0.5 font-medium text-slate-800">
                  {announcement.publishedBy || 'Not yet published'}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Publish Date &amp; Time</dt>
                <dd className="mt-0.5 font-mono text-slate-800">
                  {formatAnnouncementDateTime(announcement.publishDateTime)}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Expiry Date &amp; Time</dt>
                <dd className="mt-0.5 font-mono text-slate-800">
                  {formatAnnouncementDateTime(announcement.expiryDateTime)}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Notifications</dt>
                <dd className="mt-0.5 font-medium text-slate-800">
                  {announcement.sendInAppNotification ? 'In-App' : ''}
                  {announcement.sendInAppNotification && announcement.sendEmailNotification
                    ? ' + '
                    : ''}
                  {announcement.sendEmailNotification ? 'Email' : ''}
                  {!announcement.sendInAppNotification && !announcement.sendEmailNotification
                    ? 'Disabled'
                    : ''}
                </dd>
              </div>
            </dl>
          </div>
        )}

        {activeTab === 'preview' && (
          <StudentAnnouncementPreviewCard
            announcement={announcement}
            estimatedRecipients={estimatedRecipients}
          />
        )}

        {activeTab === 'history' && (
          <div className="rounded-xl border border-slate-200/80 bg-white p-4">
            <ol className="space-y-3">
              {[...announcement.history].reverse().map((entry) => (
                <li
                  key={entry.id}
                  className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3 last:border-none last:pb-0 text-xs"
                >
                  <div>
                    <p className="font-semibold text-slate-900">
                      {entry.action}{' '}
                      <span className="font-normal text-slate-500">by {entry.actor}</span>
                    </p>
                    <p className="mt-0.5 text-slate-600">{entry.summary}</p>
                  </div>
                  <span className="font-mono text-[11px] text-slate-500 whitespace-nowrap shrink-0">
                    {entry.timestamp}
                  </span>
                </li>
              ))}
            </ol>
          </div>
        )}
      </div>
    </Modal>
  );
}
