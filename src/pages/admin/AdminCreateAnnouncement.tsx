import React, { useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  Bell,
  Bold,
  CalendarClock,
  CheckCircle2,
  Eye,
  FileText,
  Image as ImageIcon,
  List,
  Mail,
  Megaphone,
  Paperclip,
  Pin,
  Save,
  Search,
  Send,
  Trash2,
  Upload,
  Users,
  X,
} from 'lucide-react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { StudentAnnouncementPreviewCard } from '../../components/admin/announcements/AnnouncementSharedComponents';
import {
  ConfirmDialog,
  StudentsPageHeader,
  ToastBanner,
} from '../../components/admin/students/StudentSharedComponents';
import { Modal } from '../../components/common/Modal';
import { PrimaryButton } from '../../components/common/PrimaryButton';
import {
  useAdminAnnouncements,
  type SaveAnnouncementPayload,
} from '../../context/AdminAnnouncementsContext';
import { useAdminStudents } from '../../context/AdminStudentsContext';
import {
  ANNOUNCEMENT_CATEGORIES,
  AUDIENCE_TYPE_OPTIONS,
  type AnnouncementAttachment,
  type AnnouncementCategory,
  type AnnouncementStatus,
  type AudienceType,
} from '../../data/adminAnnouncementsMockData';
import {
  ANNOUNCEMENTS_REFERENCE_DATE,
  ANNOUNCEMENTS_REFERENCE_ISO,
  estimateTargetAudienceCount,
  formatAudienceLabel,
  validateAnnouncementAttachment,
  validateAnnouncementForm,
} from '../../utils/adminAnnouncementsHelpers';

export function AdminCreateAnnouncement() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const editId = searchParams.get('edit');

  const { getAnnouncementById, addAnnouncement, updateAnnouncement } =
    useAdminAnnouncements();
  const { students } = useAdminStudents();

  const existing = editId ? getAnnouncementById(editId) : undefined;
  const isEditMode = Boolean(existing);
  const wasAlreadyPublished = existing?.status === 'Published';

  const [title, setTitle] = useState(existing?.title ?? '');
  const [category, setCategory] = useState<AnnouncementCategory | ''>(
    existing?.category ?? 'Placement Update'
  );
  const [shortDescription, setShortDescription] = useState(
    existing?.shortDescription ?? ''
  );
  const [content, setContent] = useState(existing?.content ?? '');
  const [featuredImageUrl, setFeaturedImageUrl] = useState(
    existing?.featuredImageUrl ?? ''
  );
  const [attachments, setAttachments] = useState<AnnouncementAttachment[]>(
    existing?.attachments ?? []
  );
  const [attachmentError, setAttachmentError] = useState<string | null>(null);

  const [audienceType, setAudienceType] = useState<AudienceType>(
    existing?.audienceType ?? 'All Students'
  );
  const [targetCourses, setTargetCourses] = useState<string[]>(
    existing?.targetCourses ?? []
  );
  const [targetBatches, setTargetBatches] = useState<string[]>(
    existing?.targetBatches ?? []
  );
  const [targetStudentIds, setTargetStudentIds] = useState<string[]>(
    existing?.targetStudentIds ?? []
  );
  const [studentSearch, setStudentSearch] = useState('');

  const [publishMode, setPublishMode] = useState<'immediate' | 'scheduled'>(
    existing?.publishMode ?? 'immediate'
  );
  const [publishDateTime, setPublishDateTime] = useState(
    existing?.publishDateTime ?? '2026-12-08T10:00'
  );
  const [expiryDateTime, setExpiryDateTime] = useState(
    existing?.expiryDateTime ?? ''
  );
  const [isPinned, setIsPinned] = useState(existing?.isPinned ?? false);
  const [commentsEnabled, setCommentsEnabled] = useState(
    existing?.commentsEnabled ?? false
  );

  const [sendInAppNotification, setSendInAppNotification] = useState(
    existing?.sendInAppNotification ?? true
  );
  const [sendEmailNotification, setSendEmailNotification] = useState(
    existing?.sendEmailNotification ?? false
  );
  const [notifyTargetAudience, setNotifyTargetAudience] = useState(
    existing?.notifyTargetAudience ?? true
  );
  const [resendNotificationOnEdit, setResendNotificationOnEdit] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isDirty, setIsDirty] = useState(false);
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [showCancelDialog, setShowCancelDialog] = useState(false);
  const [pendingBroadcastIntent, setPendingBroadcastIntent] = useState<
    'publish' | 'schedule' | null
  >(null);
  const [toast, setToast] = useState<{
    type: 'success' | 'error' | 'info';
    message: string;
  } | null>(null);

  const contentRef = useRef<HTMLTextAreaElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const estimatedAudienceCount = useMemo(
    () =>
      estimateTargetAudienceCount(
        { audienceType, targetCourses, targetBatches, targetStudentIds },
        students
      ),
    [audienceType, targetCourses, targetBatches, targetStudentIds, students]
  );

  const availableCourses = useMemo(
    () =>
      Array.from(
        new Set(students.map((s) => (s.course ?? '').trim()).filter(Boolean))
      ).sort((a, b) => a.localeCompare(b)),
    [students]
  );

  const availableBatches = useMemo(
    () =>
      Array.from(
        new Set(students.map((s) => (s.batch ?? '').trim()).filter(Boolean))
      ).sort((a, b) => a.localeCompare(b)),
    [students]
  );

  const filteredStudentsForPicker = useMemo(() => {
    const q = studentSearch.trim().toLowerCase();
    if (!q) return students;
    return students.filter(
      (s) =>
        s.fullName.toLowerCase().includes(q) ||
        s.studentId.toLowerCase().includes(q) ||
        s.course.toLowerCase().includes(q) ||
        s.batch.toLowerCase().includes(q)
    );
  }, [students, studentSearch]);

  const markDirty = () => {
    if (!isDirty) setIsDirty(true);
  };

  const clearFieldError = (field: string) => {
    setErrors((prev: Record<string, string>) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const insertFormatting = (mode: 'bold' | 'bullet' | 'paragraph') => {
    const el = contentRef.current;
    const start = el ? el.selectionStart : content.length;
    const end = el ? el.selectionEnd : content.length;
    const selected = content.slice(start, end);

    let replacement = '';
    if (mode === 'bold') {
      replacement = `**${selected || 'Important highlight'}**`;
    } else if (mode === 'bullet') {
      const prefix = start > 0 && content[start - 1] !== '\n' ? '\n' : '';
      replacement = `${prefix}- ${selected || 'Key detail or eligibility point'}`;
    } else {
      replacement = `\n\n${selected}`;
    }

    const updated = `${content.slice(0, start)}${replacement}${content.slice(end)}`;
    setContent(updated);
    markDirty();
    clearFieldError('content');
    requestAnimationFrame(() => {
      if (el) {
        el.focus();
        const cursorPos = start + replacement.length;
        el.setSelectionRange(cursorPos, cursorPos);
      }
    });
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;

    setAttachmentError(null);
    const added: AnnouncementAttachment[] = [];
    for (const file of files) {
      const check = validateAnnouncementAttachment({ name: file.name, size: file.size });
      if (!check.ok) {
        setAttachmentError(check.error ?? 'Unsupported file attachment.');
        continue;
      }
      added.push({
        id: `att-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        fileName: file.name,
        fileType: check.fileType ?? 'PDF',
        fileSizeKb: Math.max(1, Math.round(file.size / 1024)),
        uploadedDate: ANNOUNCEMENTS_REFERENCE_DATE,
      });
    }

    if (added.length > 0) {
      setAttachments((prev) => [...prev, ...added]);
      markDirty();
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const toggleCourse = (course: string) => {
    markDirty();
    clearFieldError('audience');
    setTargetCourses((prev) =>
      prev.includes(course) ? prev.filter((c) => c !== course) : [...prev, course]
    );
  };

  const toggleBatch = (batch: string) => {
    markDirty();
    clearFieldError('audience');
    setTargetBatches((prev) =>
      prev.includes(batch) ? prev.filter((b) => b !== batch) : [...prev, batch]
    );
  };

  const toggleStudent = (studentId: string) => {
    markDirty();
    clearFieldError('audience');
    setTargetStudentIds((prev) =>
      prev.includes(studentId)
        ? prev.filter((id) => id !== studentId)
        : [...prev, studentId]
    );
  };

  const commitSave = async (intent: 'draft' | 'publish' | 'schedule') => {
    if (isSubmitting) return;
    const resolvedStatus: AnnouncementStatus =
      intent === 'draft'
        ? 'Draft'
        : intent === 'schedule'
          ? 'Scheduled'
          : 'Published';

    const resolvedMode: 'immediate' | 'scheduled' =
      intent === 'schedule' ? 'scheduled' : 'immediate';

    const payload: SaveAnnouncementPayload = {
      title: title.trim(),
      category: (category || 'General Notice') as AnnouncementCategory,
      shortDescription: shortDescription.trim(),
      content: content.trim(),
      featuredImageUrl: featuredImageUrl.trim() || undefined,
      attachments,
      audienceType,
      targetCourses,
      targetBatches,
      targetStudentIds,
      status: resolvedStatus,
      publishMode: resolvedMode,
      publishDateTime:
        resolvedMode === 'immediate' && resolvedStatus === 'Published'
          ? ANNOUNCEMENTS_REFERENCE_ISO
          : publishDateTime,
      expiryDateTime: expiryDateTime.trim() || undefined,
      isPinned,
      commentsEnabled,
      sendInAppNotification,
      sendEmailNotification,
      notifyTargetAudience,
      resendNotificationOnEdit: wasAlreadyPublished ? resendNotificationOnEdit : false,
    };

    setIsSubmitting(true);
    try {
      const outcome =
        isEditMode && existing
          ? await updateAnnouncement(existing.id, payload)
          : await addAnnouncement(payload);

      if (!outcome.ok) {
        setToast({
          type: 'error',
          message: outcome.error ?? 'Unable to save announcement. Please try again.',
        });
        return;
      }

      navigate('/admin/announcements', {
        state: {
          flash:
            intent === 'draft'
              ? `Saved "${payload.title}" as Draft.`
              : intent === 'schedule'
                ? `Scheduled "${payload.title}" for ${publishDateTime.replace('T', ' ')}.`
                : isEditMode
                  ? `Updated published announcement "${payload.title}".`
                  : `Published "${payload.title}" to ${formatAudienceLabel(payload)} (${estimatedAudienceCount} students).`,
        },
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleIntentSubmit = (intent: 'draft' | 'publish' | 'schedule') => {
    const effectiveMode: 'immediate' | 'scheduled' =
      intent === 'schedule' ? 'scheduled' : publishMode;

    const validation = validateAnnouncementForm(
      {
        title,
        category,
        shortDescription,
        content,
        audienceType,
        targetCourses,
        targetBatches,
        targetStudentIds,
        publishMode: effectiveMode,
        publishDateTime,
        expiryDateTime,
      },
      intent
    );

    if (Object.keys(validation).length > 0) {
      setErrors(validation);
      setToast({
        type: 'error',
        message: 'Please review and resolve the highlighted validation errors before continuing.',
      });
      return;
    }

    // Accidental-publication safeguard when broadcasting to ALL students
    if (
      (intent === 'publish' || intent === 'schedule') &&
      audienceType === 'All Students'
    ) {
      setPendingBroadcastIntent(intent);
      return;
    }

    commitSave(intent);
  };

  const handleCancelClick = () => {
    if (isDirty) {
      setShowCancelDialog(true);
    } else {
      navigate('/admin/announcements');
    }
  };

  const previewRecord = {
    title,
    category: (category || 'General Notice') as AnnouncementCategory,
    shortDescription,
    content,
    featuredImageUrl: featuredImageUrl.trim() || undefined,
    attachments,
    audienceType,
    targetCourses,
    targetBatches,
    targetStudentIds,
    publishDateTime:
      publishMode === 'scheduled' ? publishDateTime : ANNOUNCEMENTS_REFERENCE_ISO,
    expiryDateTime: expiryDateTime || undefined,
    isPinned,
    createdBy: existing?.createdBy ?? 'Kunal Patil',
    sendInAppNotification,
    sendEmailNotification,
  };

  return (
    <AdminLayout
      pageTitle={isEditMode ? 'Edit Announcement' : 'Create Announcement'}
      breadcrumbLabel="Announcements"
    >
      <div className="space-y-5">
        <StudentsPageHeader
          title={isEditMode ? 'Edit Announcement' : 'Create Announcement'}
          description={
            isEditMode
              ? `Editing ${existing?.code} — update details, target students, or publication schedule.`
              : 'Compose and publish notices, placement drives, interview schedules, or workshop alerts to students.'
          }
          actions={
            <PrimaryButton
              type="button"
              variant="secondary"
              fullWidth={false}
              leftIcon={<ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />}
              onClick={handleCancelClick}
              className="min-h-[38px]"
            >
              Back to Announcements
            </PrimaryButton>
          }
        />

        <ToastBanner toast={toast} onDismiss={() => setToast(null)} />

        <form
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            handleIntentSubmit(publishMode === 'scheduled' ? 'schedule' : 'publish');
          }}
          className="space-y-5"
        >
          {/* SECTION A: ANNOUNCEMENT INFORMATION */}
          <section className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)] space-y-4">
            <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-[#2563EB]">
                <Megaphone className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <h3 className="font-display text-sm sm:text-base font-bold text-slate-900">
                  A. Announcement Information
                </h3>
                <p className="text-xs text-slate-500">
                  Write a clear headline, category, structured body, and optional attachments.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2">
                <label
                  htmlFor="ann-title"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  Announcement Title <span className="text-rose-600">*</span>
                </label>
                <input
                  id="ann-title"
                  type="text"
                  value={title}
                  onChange={(e) => {
                    setTitle(e.target.value);
                    markDirty();
                    clearFieldError('title');
                  }}
                  placeholder="e.g. Infosys Campus Drive — Shortlist & Technical Round Schedule"
                  className={`w-full min-h-[40px] rounded-xl border bg-white px-3.5 py-2 text-xs sm:text-sm text-slate-900 focus:outline-none ${
                    errors.title
                      ? 'border-rose-400 focus:border-rose-500'
                      : 'border-slate-200 focus:border-[#2563EB]'
                  }`}
                />
                {errors.title && (
                  <p role="alert" className="mt-1 text-xs text-rose-600">
                    {errors.title}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="ann-category"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  Announcement Category <span className="text-rose-600">*</span>
                </label>
                <select
                  id="ann-category"
                  value={category}
                  onChange={(e) => {
                    setCategory(e.target.value as AnnouncementCategory);
                    markDirty();
                    clearFieldError('category');
                  }}
                  className={`w-full min-h-[40px] rounded-xl border bg-white px-3 py-2 text-xs sm:text-sm text-slate-900 focus:outline-none cursor-pointer ${
                    errors.category
                      ? 'border-rose-400 focus:border-rose-500'
                      : 'border-slate-200 focus:border-[#2563EB]'
                  }`}
                >
                  <option value="">Select category</option>
                  {ANNOUNCEMENT_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
                {errors.category && (
                  <p role="alert" className="mt-1 text-xs text-rose-600">
                    {errors.category}
                  </p>
                )}
              </div>
            </div>

            <div>
              <label
                htmlFor="ann-summary"
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                Short Description / Summary
              </label>
              <input
                id="ann-summary"
                type="text"
                maxLength={180}
                value={shortDescription}
                onChange={(e) => {
                  setShortDescription(e.target.value);
                  markDirty();
                }}
                placeholder="One-line summary displayed in announcement lists and student notification previews."
                className="w-full min-h-[40px] rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs sm:text-sm text-slate-900 focus:border-[#2563EB] focus:outline-none"
              />
            </div>

            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                <label
                  htmlFor="ann-content"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Announcement Content <span className="text-rose-600">*</span>
                </label>
                <div className="flex items-center gap-1" role="toolbar" aria-label="Formatting toolbar">
                  <button
                    type="button"
                    onClick={() => insertFormatting('bold')}
                    title="Insert bold text"
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
                  >
                    <Bold className="h-3 w-3" aria-hidden="true" />
                    <span>Bold</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => insertFormatting('bullet')}
                    title="Insert bullet list item"
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
                  >
                    <List className="h-3 w-3" aria-hidden="true" />
                    <span>Bullet List</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => insertFormatting('paragraph')}
                    title="Insert paragraph break"
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
                  >
                    <span>¶ Break</span>
                  </button>
                </div>
              </div>
              <textarea
                ref={contentRef}
                id="ann-content"
                rows={6}
                value={content}
                onChange={(e) => {
                  setContent(e.target.value);
                  markDirty();
                  clearFieldError('content');
                }}
                placeholder="Write complete announcement instructions, schedule timings, venue/link, and eligibility details. Use **bold** or - bullet points."
                className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-xs sm:text-sm text-slate-900 leading-relaxed focus:outline-none ${
                  errors.content
                    ? 'border-rose-400 focus:border-rose-500'
                    : 'border-slate-200 focus:border-[#2563EB]'
                }`}
              />
              {errors.content && (
                <p role="alert" className="mt-1 text-xs text-rose-600">
                  {errors.content}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
              <div>
                <label
                  htmlFor="ann-image"
                  className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 mb-1"
                >
                  <ImageIcon className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                  <span>Featured Banner Image URL (Optional)</span>
                </label>
                <input
                  id="ann-image"
                  type="url"
                  value={featuredImageUrl}
                  onChange={(e) => {
                    setFeaturedImageUrl(e.target.value);
                    markDirty();
                  }}
                  placeholder="https://example.com/placement-drive-banner.png"
                  className="w-full min-h-[38px] rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-900 focus:border-[#2563EB] focus:outline-none"
                />
              </div>

              <div>
                <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 mb-1">
                  <Paperclip className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                  <span>Attachments (PDF, DOC, DOCX, PNG, JPG · Max 5 MB)</span>
                </label>
                <div className="flex items-center gap-2">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,.doc,.docx,.png,.jpg,.jpeg"
                    multiple
                    onChange={handleFileUpload}
                    className="hidden"
                    id="ann-file-upload"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-dashed border-slate-300 bg-slate-50/80 px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-[#2563EB] hover:text-[#2563EB] cursor-pointer"
                  >
                    <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Upload Attachment</span>
                  </button>
                  <span className="text-[11px] text-slate-500">
                    {attachments.length} file{attachments.length === 1 ? '' : 's'} attached
                  </span>
                </div>
                {attachmentError && (
                  <p role="alert" className="mt-1 text-xs text-rose-600">
                    {attachmentError}
                  </p>
                )}
              </div>
            </div>

            {attachments.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {attachments.map((att) => (
                  <span
                    key={att.id}
                    className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-700"
                  >
                    <FileText className="h-3.5 w-3.5 text-[#2563EB]" aria-hidden="true" />
                    <span className="font-medium truncate max-w-[200px]">{att.fileName}</span>
                    <span className="font-mono text-[10px] text-slate-500">
                      {att.fileSizeKb} KB
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setAttachments((prev) => prev.filter((a) => a.id !== att.id));
                        markDirty();
                      }}
                      aria-label={`Remove ${att.fileName}`}
                      className="text-slate-400 hover:text-rose-600 cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </section>

          {/* SECTION B: TARGET AUDIENCE */}
          <section className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)] space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                  <Users className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="font-display text-sm sm:text-base font-bold text-slate-900">
                    B. Target Audience
                  </h3>
                  <p className="text-xs text-slate-500">
                    Choose exactly which students will see this announcement on their dashboard.
                  </p>
                </div>
              </div>
              <div className="rounded-xl border border-blue-200/80 bg-blue-50/70 px-3 py-1.5 text-xs">
                <span className="text-slate-600">Estimated Reach: </span>
                <span
                  data-testid="estimated-audience-count"
                  className="font-mono font-bold text-[#2563EB] tabular-nums"
                >
                  {estimatedAudienceCount} student{estimatedAudienceCount === 1 ? '' : 's'}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              {AUDIENCE_TYPE_OPTIONS.map((type: AudienceType) => {
                const active = audienceType === type;
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => {
                      setAudienceType(type);
                      markDirty();
                      clearFieldError('audience');
                    }}
                    className={`rounded-xl border px-3.5 py-2.5 text-left transition-colors cursor-pointer ${
                      active
                        ? 'border-[#2563EB] bg-blue-50/70 text-[#172554]'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <p className="text-xs font-bold">{type}</p>
                    <p className="mt-0.5 text-[11px] text-slate-500">
                      {type === 'All Students'
                        ? `All ${students.length} institute students`
                        : type === 'Selected Courses'
                          ? 'Target specific courses'
                          : type === 'Selected Batches'
                            ? 'Target specific batches'
                            : 'Pick individual students'}
                    </p>
                  </button>
                );
              })}
            </div>

            {audienceType === 'All Students' && (
              <div className="flex items-start gap-2.5 rounded-xl border border-amber-200/90 bg-amber-50/70 px-3.5 py-2.5 text-xs text-amber-900">
                <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="font-semibold">Institute-Wide Broadcast Notice</p>
                  <p className="mt-0.5 text-amber-800">
                    Publishing with <strong>All Students</strong> selected will notify all{' '}
                    <strong>{students.length}</strong> registered students. A confirmation check
                    will appear before publishing.
                  </p>
                </div>
              </div>
            )}

            {audienceType === 'Selected Courses' && (
              <div className="space-y-2">
                <p className="text-xs font-semibold text-slate-700">
                  Select Courses ({targetCourses.length} selected)
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                  {availableCourses.length === 0 ? (
                    <p className="col-span-full text-xs text-slate-500">
                      No courses found in database yet.
                    </p>
                  ) : availableCourses.map((course) => {
                    const checked = targetCourses.includes(course);
                    const courseCount = students.filter((s) => s.course === course).length;
                    return (
                      <label
                        key={course}
                        className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-xs cursor-pointer ${
                          checked
                            ? 'border-[#2563EB] bg-blue-50/60 text-slate-900 font-semibold'
                            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        <span className="flex items-center gap-2 min-w-0">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleCourse(course)}
                            className="h-3.5 w-3.5 rounded accent-[#2563EB]"
                          />
                          <span className="truncate">{course}</span>
                        </span>
                        <span className="font-mono text-[11px] text-slate-500 shrink-0">
                          {courseCount}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>
            )}

            {audienceType === 'Selected Batches' && (
              <div className="space-y-2">
                <p className="text-xs font-semibold text-slate-700">
                  Select Batches ({targetBatches.length} selected)
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                  {availableBatches.length === 0 ? (
                    <p className="col-span-full text-xs text-slate-500">
                      No batches found in database yet.
                    </p>
                  ) : availableBatches.map((batch) => {
                    const checked = targetBatches.includes(batch);
                    const batchCount = students.filter((s) => s.batch === batch).length;
                    return (
                      <label
                        key={batch}
                        className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-xs cursor-pointer ${
                          checked
                            ? 'border-[#2563EB] bg-blue-50/60 text-slate-900 font-semibold'
                            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        <span className="flex items-center gap-2 min-w-0">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleBatch(batch)}
                            className="h-3.5 w-3.5 rounded accent-[#2563EB]"
                          />
                          <span className="truncate">{batch}</span>
                        </span>
                        <span className="font-mono text-[11px] text-slate-500 shrink-0">
                          {batchCount}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>
            )}

            {audienceType === 'Selected Students' && (
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="relative flex-1 min-w-[220px] max-w-md">
                    <Search
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400"
                      aria-hidden="true"
                    />
                    <input
                      type="text"
                      value={studentSearch}
                      onChange={(e) => setStudentSearch(e.target.value)}
                      placeholder="Search student by name, ID, course, or batch..."
                      className="w-full min-h-[36px] rounded-xl border border-slate-200 bg-white pl-8 pr-3 py-1.5 text-xs focus:border-[#2563EB] focus:outline-none"
                    />
                  </div>
                  {targetStudentIds.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setTargetStudentIds([])}
                      className="text-xs font-semibold text-rose-600 hover:underline cursor-pointer"
                    >
                      Clear selection ({targetStudentIds.length})
                    </button>
                  )}
                </div>
                <div className="max-h-52 overflow-y-auto rounded-xl border border-slate-200 divide-y divide-slate-100">
                  {filteredStudentsForPicker.map((stu) => {
                    const checked = targetStudentIds.includes(stu.id);
                    return (
                      <label
                        key={stu.id}
                        className={`flex items-center justify-between gap-3 px-3 py-2 text-xs cursor-pointer ${
                          checked ? 'bg-blue-50/50' : 'hover:bg-slate-50/70'
                        }`}
                      >
                        <span className="flex items-center gap-2.5 min-w-0">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleStudent(stu.id)}
                            className="h-3.5 w-3.5 rounded accent-[#2563EB]"
                          />
                          <span className="min-w-0">
                            <span className="font-semibold text-slate-900 block truncate">
                              {stu.fullName}
                            </span>
                            <span className="text-[11px] text-slate-500 block truncate">
                              {stu.course} · {stu.batch}
                            </span>
                          </span>
                        </span>
                        <span className="font-mono text-[11px] text-slate-500 shrink-0">
                          {stu.studentId}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>
            )}

            {errors.audience && (
              <p role="alert" className="text-xs text-rose-600 font-medium">
                {errors.audience}
              </p>
            )}
          </section>

          {/* SECTION C & D GRID */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* SECTION C: PUBLICATION SETTINGS */}
            <section className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)] space-y-4">
              <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
                  <CalendarClock className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="font-display text-sm sm:text-base font-bold text-slate-900">
                    C. Publication Settings
                  </h3>
                  <p className="text-xs text-slate-500">
                    Control publish timing, expiry visibility, and importance pinning.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setPublishMode('immediate');
                    markDirty();
                    clearFieldError('publishDateTime');
                  }}
                  className={`rounded-xl border px-3 py-2.5 text-left text-xs cursor-pointer ${
                    publishMode === 'immediate'
                      ? 'border-[#2563EB] bg-blue-50/70 text-[#172554]'
                      : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <p className="font-bold">Publish Immediately</p>
                  <p className="mt-0.5 text-[11px] text-slate-500">Live right after publish</p>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPublishMode('scheduled');
                    markDirty();
                  }}
                  className={`rounded-xl border px-3 py-2.5 text-left text-xs cursor-pointer ${
                    publishMode === 'scheduled'
                      ? 'border-[#2563EB] bg-blue-50/70 text-[#172554]'
                      : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <p className="font-bold">Schedule Publication</p>
                  <p className="mt-0.5 text-[11px] text-slate-500">Auto-publish on date/time</p>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="ann-pub-dt"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Publication Date &amp; Time{' '}
                    {publishMode === 'scheduled' && <span className="text-rose-600">*</span>}
                  </label>
                  <input
                    id="ann-pub-dt"
                    type="datetime-local"
                    disabled={publishMode === 'immediate'}
                    value={publishMode === 'immediate' ? ANNOUNCEMENTS_REFERENCE_ISO : publishDateTime}
                    onChange={(e) => {
                      setPublishDateTime(e.target.value);
                      markDirty();
                      clearFieldError('publishDateTime');
                      clearFieldError('expiryDateTime');
                    }}
                    className={`w-full min-h-[38px] rounded-xl border px-3 py-1.5 font-mono text-xs focus:outline-none ${
                      publishMode === 'immediate'
                        ? 'border-slate-200 bg-slate-50 text-slate-400 cursor-not-allowed'
                        : errors.publishDateTime
                          ? 'border-rose-400 bg-white'
                          : 'border-slate-200 bg-white focus:border-[#2563EB]'
                    }`}
                  />
                  {errors.publishDateTime && (
                    <p role="alert" className="mt-1 text-xs text-rose-600">
                      {errors.publishDateTime}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="ann-exp-dt"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Expiry Date &amp; Time (Optional)
                  </label>
                  <input
                    id="ann-exp-dt"
                    type="datetime-local"
                    value={expiryDateTime}
                    onChange={(e) => {
                      setExpiryDateTime(e.target.value);
                      markDirty();
                      clearFieldError('expiryDateTime');
                    }}
                    className={`w-full min-h-[38px] rounded-xl border bg-white px-3 py-1.5 font-mono text-xs focus:outline-none ${
                      errors.expiryDateTime
                        ? 'border-rose-400 focus:border-rose-500'
                        : 'border-slate-200 focus:border-[#2563EB]'
                    }`}
                  />
                  {errors.expiryDateTime && (
                    <p role="alert" className="mt-1 text-xs text-rose-600">
                      {errors.expiryDateTime}
                    </p>
                  )}
                </div>
              </div>

              <div className="space-y-2.5 pt-1">
                <label className="flex items-start gap-2.5 rounded-xl border border-slate-200/80 bg-slate-50/50 px-3 py-2.5 text-xs cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isPinned}
                    onChange={(e) => {
                      setIsPinned(e.target.checked);
                      markDirty();
                    }}
                    className="mt-0.5 h-3.5 w-3.5 rounded accent-[#2563EB]"
                  />
                  <span>
                    <span className="font-semibold text-slate-800 inline-flex items-center gap-1">
                      <Pin className="h-3 w-3 text-rose-600" aria-hidden="true" />
                      Pin Announcement as Important
                    </span>
                    <span className="block text-[11px] text-slate-500">
                      Highlights this announcement at the top of the student notice feed.
                    </span>
                  </span>
                </label>

                <label className="flex items-start gap-2.5 rounded-xl border border-slate-200/80 bg-slate-50/50 px-3 py-2.5 text-xs cursor-pointer">
                  <input
                    type="checkbox"
                    checked={commentsEnabled}
                    onChange={(e) => {
                      setCommentsEnabled(e.target.checked);
                      markDirty();
                    }}
                    className="mt-0.5 h-3.5 w-3.5 rounded accent-[#2563EB]"
                  />
                  <span>
                    <span className="font-semibold text-slate-800 block">
                      Allow Student Clarification Comments
                    </span>
                    <span className="block text-[11px] text-slate-500">
                      Optional — students can post quick questions under this announcement.
                    </span>
                  </span>
                </label>
              </div>
            </section>

            {/* SECTION D: NOTIFICATION SETTINGS */}
            <section className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)] space-y-4">
              <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-700">
                  <Bell className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="font-display text-sm sm:text-base font-bold text-slate-900">
                    D. Notification Settings
                  </h3>
                  <p className="text-xs text-slate-500">
                    Configure student alerts and preview the notification card before publishing.
                  </p>
                </div>
              </div>

              <div className="space-y-2.5 text-xs">
                <label className="flex items-center justify-between gap-3 rounded-xl border border-slate-200/80 px-3 py-2.5 cursor-pointer">
                  <span className="flex items-center gap-2 font-semibold text-slate-800">
                    <Bell className="h-3.5 w-3.5 text-[#2563EB]" aria-hidden="true" />
                    <span>Send In-App Notification</span>
                  </span>
                  <input
                    type="checkbox"
                    checked={sendInAppNotification}
                    onChange={(e) => {
                      setSendInAppNotification(e.target.checked);
                      markDirty();
                    }}
                    className="h-4 w-4 rounded accent-[#2563EB]"
                  />
                </label>

                <label className="flex items-center justify-between gap-3 rounded-xl border border-slate-200/80 px-3 py-2.5 cursor-pointer">
                  <span className="flex items-center gap-2 font-semibold text-slate-800">
                    <Mail className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                    <span>Send Email Notification (Digest)</span>
                  </span>
                  <input
                    type="checkbox"
                    checked={sendEmailNotification}
                    onChange={(e) => {
                      setSendEmailNotification(e.target.checked);
                      markDirty();
                    }}
                    className="h-4 w-4 rounded accent-[#2563EB]"
                  />
                </label>

                <label className="flex items-center justify-between gap-3 rounded-xl border border-slate-200/80 px-3 py-2.5 cursor-pointer">
                  <span className="font-semibold text-slate-800">
                    Notify Target Audience Automatically on Publish
                  </span>
                  <input
                    type="checkbox"
                    checked={notifyTargetAudience}
                    onChange={(e) => {
                      setNotifyTargetAudience(e.target.checked);
                      markDirty();
                    }}
                    className="h-4 w-4 rounded accent-[#2563EB]"
                  />
                </label>

                {wasAlreadyPublished && (
                  <label className="flex items-start gap-2.5 rounded-xl border border-indigo-200 bg-indigo-50/70 px-3 py-2.5 text-indigo-900 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={resendNotificationOnEdit}
                      onChange={(e) => setResendNotificationOnEdit(e.target.checked)}
                      className="mt-0.5 h-3.5 w-3.5 rounded accent-[#2563EB]"
                    />
                    <span>
                      <span className="font-semibold block">
                        Resend notification after editing this published announcement
                      </span>
                      <span className="text-[11px] text-indigo-800">
                        Left unchecked by default to prevent duplicate student notifications on
                        minor edits.
                      </span>
                    </span>
                  </label>
                )}
              </div>

              {/* Live Notification Preview */}
              <div className="rounded-xl border border-slate-200/90 bg-slate-50/80 p-3.5 space-y-2">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                  Live Student Notification Preview
                </p>
                <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-3">
                  <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-[#2563EB]">
                    <Megaphone className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-bold text-slate-900 truncate">
                        {isPinned ? '[Important] ' : ''}
                        {title.trim() || 'Announcement headline preview...'}
                      </p>
                      <span className="text-[10px] font-semibold text-[#2563EB] shrink-0">
                        Just now
                      </span>
                    </div>
                    <p className="mt-0.5 text-[11px] text-slate-600 line-clamp-2">
                      {shortDescription.trim() ||
                        content.trim().slice(0, 120) ||
                        'Student notification summary will display here once you enter content.'}
                    </p>
                  </div>
                </div>
              </div>
            </section>
          </div>

          {/* SECTION E: FORM ACTIONS */}
          <section className="rounded-2xl border border-slate-200/90 bg-white px-5 py-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <PrimaryButton
                type="button"
                variant="secondary"
                fullWidth={false}
                onClick={handleCancelClick}
                className="min-h-[40px]"
              >
                Cancel
              </PrimaryButton>
              <PrimaryButton
                type="button"
                variant="secondary"
                fullWidth={false}
                leftIcon={<Eye className="h-3.5 w-3.5" aria-hidden="true" />}
                onClick={() => setShowPreviewModal(true)}
                className="min-h-[40px]"
              >
                Preview Announcement
              </PrimaryButton>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <PrimaryButton
                type="button"
                variant="secondary"
                fullWidth={false}
                leftIcon={<Save className="h-3.5 w-3.5" aria-hidden="true" />}
                onClick={() => handleIntentSubmit('draft')}
                className="min-h-[40px]"
              >
                Save as Draft
              </PrimaryButton>
              {publishMode === 'scheduled' ? (
                <PrimaryButton
                  type="button"
                  variant="brand"
                  fullWidth={false}
                  leftIcon={<CalendarClock className="h-3.5 w-3.5" aria-hidden="true" />}
                  onClick={() => handleIntentSubmit('schedule')}
                  className="min-h-[40px]"
                >
                  Schedule Announcement
                </PrimaryButton>
              ) : (
                <PrimaryButton
                  type="button"
                  variant="brand"
                  fullWidth={false}
                  leftIcon={<Send className="h-3.5 w-3.5" aria-hidden="true" />}
                  onClick={() => handleIntentSubmit('publish')}
                  className="min-h-[40px]"
                >
                  {isEditMode && wasAlreadyPublished
                    ? 'Update Published Announcement'
                    : 'Publish Announcement'}
                </PrimaryButton>
              )}
            </div>
          </section>
        </form>
      </div>

      {/* Student-Facing Preview Modal */}
      <Modal
        isOpen={showPreviewModal}
        onClose={() => setShowPreviewModal(false)}
        title="Student-Facing Announcement Preview"
        subtitle="Verify layout, attachments, and notification card before publishing"
        maxWidthClass="max-w-2xl"
        fullScreenMobile
        footer={
          <div className="w-full flex items-center justify-end gap-2">
            <PrimaryButton
              type="button"
              variant="secondary"
              fullWidth={false}
              onClick={() => setShowPreviewModal(false)}
              className="min-h-[38px]"
            >
              Close Preview
            </PrimaryButton>
            <PrimaryButton
              type="button"
              variant="brand"
              fullWidth={false}
              leftIcon={<CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />}
              onClick={() => {
                setShowPreviewModal(false);
                handleIntentSubmit(publishMode === 'scheduled' ? 'schedule' : 'publish');
              }}
              className="min-h-[38px]"
            >
              {publishMode === 'scheduled' ? 'Schedule Now' : 'Publish Now'}
            </PrimaryButton>
          </div>
        }
      >
        <StudentAnnouncementPreviewCard
          announcement={previewRecord}
          estimatedRecipients={estimatedAudienceCount}
        />
      </Modal>

      {/* Broadcast All Students Safeguard Confirmation */}
      <ConfirmDialog
        isOpen={Boolean(pendingBroadcastIntent)}
        onClose={() => setPendingBroadcastIntent(null)}
        onConfirm={() => {
          const intent = pendingBroadcastIntent;
          setPendingBroadcastIntent(null);
          if (intent) commitSave(intent);
        }}
        title={
          pendingBroadcastIntent === 'schedule'
            ? 'Confirm Institute-Wide Scheduled Broadcast'
            : 'Confirm Broadcast to All Students'
        }
        description={`This announcement targets All Students (${estimatedAudienceCount} registered students). Confirm that the details, dates, and attachments are accurate before proceeding.`}
        confirmLabel={
          pendingBroadcastIntent === 'schedule'
            ? 'Confirm & Schedule'
            : 'Confirm & Publish'
        }
        tone="primary"
      />

      {/* Unsaved Changes Cancel Confirmation */}
      <ConfirmDialog
        isOpen={showCancelDialog}
        onClose={() => setShowCancelDialog(false)}
        onConfirm={() => {
          setShowCancelDialog(false);
          navigate('/admin/announcements');
        }}
        title="Discard Unsaved Announcement?"
        description="You have unsaved changes in this announcement form. Leave without saving or save as a draft first?"
        confirmLabel="Discard Changes"
        tone="danger"
      />
    </AdminLayout>
  );
}
