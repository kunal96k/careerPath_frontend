import type {
  AdminAnnouncementRecord,
  AnnouncementCategory,
  AnnouncementStatus,
  AudienceType,
} from '../data/adminAnnouncementsMockData';
import type { AdminStudentRecord } from '../data/adminStudentsMockData';
import { sanitizeCsvCell, validateSafeTextField } from './inputSecurity';

export const ANNOUNCEMENTS_REFERENCE_ISO = '2026-12-06T12:00';
export const ANNOUNCEMENTS_REFERENCE_DATE = '2026-12-06';

export interface AnnouncementSummaryStats {
  total: number;
  published: number;
  drafts: number;
  scheduled: number;
}

export type AnnouncementDateRange = 'All' | 'Last 7 Days' | 'Last 30 Days' | 'This Year';
export type AnnouncementSortOption = 'newest' | 'oldest';

export interface AnnouncementFilterCriteria {
  search: string;
  category: 'All' | AnnouncementCategory;
  status: 'All' | AnnouncementStatus;
  audienceType: 'All' | AudienceType;
  dateRange: AnnouncementDateRange;
  creator: 'All' | string;
  sortBy: AnnouncementSortOption;
}

/**
 * Computes effective announcement lifecycle status relative to a reference timestamp.
 * - Draft and Archived stay as-is.
 * - Scheduled becomes Published once publishDateTime <= referenceIso (unless expired).
 * - Published becomes Expired once expiryDateTime < referenceIso.
 */
export function resolveEffectiveAnnouncementStatus(
  ann: Pick<AdminAnnouncementRecord, 'status' | 'publishDateTime' | 'expiryDateTime'>,
  referenceIso = ANNOUNCEMENTS_REFERENCE_ISO
): AnnouncementStatus {
  if (ann.status === 'Draft' || ann.status === 'Archived') return ann.status;
  if (ann.expiryDateTime && ann.expiryDateTime < referenceIso) {
    return 'Expired';
  }
  if (ann.status === 'Scheduled') {
    if (ann.publishDateTime && ann.publishDateTime <= referenceIso) {
      return 'Published';
    }
    return 'Scheduled';
  }
  return ann.status;
}

/**
 * Checks whether an announcement should be visible to a specific student.
 * Enforces strict rules: Draft, Scheduled (future), Expired, and Archived are never visible;
 * Published announcements are visible ONLY to their selected target audience.
 */
export function isAnnouncementVisibleToStudent(
  ann: AdminAnnouncementRecord,
  student: Pick<AdminStudentRecord, 'id' | 'course' | 'batch'>,
  referenceIso = ANNOUNCEMENTS_REFERENCE_ISO
): boolean {
  const effective = resolveEffectiveAnnouncementStatus(ann, referenceIso);
  if (effective !== 'Published') return false;

  if (ann.audienceType === 'All Students') return true;
  if (ann.audienceType === 'Selected Courses') {
    return ann.targetCourses.includes(student.course);
  }
  if (ann.audienceType === 'Selected Batches') {
    return ann.targetBatches.includes(student.batch);
  }
  if (ann.audienceType === 'Selected Students') {
    return ann.targetStudentIds.includes(student.id);
  }
  return false;
}

/**
 * Estimates how many students match the configured target audience.
 */
export function estimateTargetAudienceCount(
  audience: {
    audienceType: AudienceType;
    targetCourses: string[];
    targetBatches: string[];
    targetStudentIds: string[];
  },
  students: AdminStudentRecord[]
): number {
  if (audience.audienceType === 'All Students') return students.length;
  if (audience.audienceType === 'Selected Courses') {
    if (audience.targetCourses.length === 0) return 0;
    return students.filter((s) => audience.targetCourses.includes(s.course)).length;
  }
  if (audience.audienceType === 'Selected Batches') {
    if (audience.targetBatches.length === 0) return 0;
    return students.filter((s) => audience.targetBatches.includes(s.batch)).length;
  }
  if (audience.audienceType === 'Selected Students') {
    const validIds = new Set(students.map((s) => s.id));
    return audience.targetStudentIds.filter((id) => validIds.has(id)).length;
  }
  return 0;
}

export function formatAudienceLabel(ann: Pick<
  AdminAnnouncementRecord,
  'audienceType' | 'targetCourses' | 'targetBatches' | 'targetStudentIds'
>): string {
  if (ann.audienceType === 'All Students') return 'All Students';
  if (ann.audienceType === 'Selected Courses') {
    if (ann.targetCourses.length === 0) return 'Selected Courses';
    if (ann.targetCourses.length === 1) return ann.targetCourses[0];
    return `${ann.targetCourses.length} Courses`;
  }
  if (ann.audienceType === 'Selected Batches') {
    if (ann.targetBatches.length === 0) return 'Selected Batches';
    if (ann.targetBatches.length === 1) return ann.targetBatches[0];
    return `${ann.targetBatches.length} Batches`;
  }
  return `${ann.targetStudentIds.length} Selected Student${
    ann.targetStudentIds.length === 1 ? '' : 's'
  }`;
}

export function computeAnnouncementStats(
  announcements: AdminAnnouncementRecord[],
  referenceIso = ANNOUNCEMENTS_REFERENCE_ISO
): AnnouncementSummaryStats {
  let published = 0;
  let drafts = 0;
  let scheduled = 0;

  for (const item of announcements) {
    const eff = resolveEffectiveAnnouncementStatus(item, referenceIso);
    if (eff === 'Published') published += 1;
    else if (eff === 'Draft') drafts += 1;
    else if (eff === 'Scheduled') scheduled += 1;
  }

  return {
    total: announcements.length,
    published,
    drafts,
    scheduled,
  };
}

export function filterAndSortAnnouncements(
  announcements: AdminAnnouncementRecord[],
  criteria: AnnouncementFilterCriteria,
  referenceIso = ANNOUNCEMENTS_REFERENCE_ISO
): AdminAnnouncementRecord[] {
  const q = criteria.search.trim().toLowerCase();
  const refMs = new Date(`${ANNOUNCEMENTS_REFERENCE_DATE}T00:00:00Z`).getTime();

  const filtered = announcements.filter((item) => {
    const effStatus = resolveEffectiveAnnouncementStatus(item, referenceIso);
    if (criteria.category !== 'All' && item.category !== criteria.category) return false;
    if (criteria.status !== 'All' && effStatus !== criteria.status) return false;
    if (criteria.audienceType !== 'All' && item.audienceType !== criteria.audienceType) {
      return false;
    }
    if (criteria.creator !== 'All' && item.createdBy !== criteria.creator) return false;

    if (criteria.dateRange !== 'All') {
      const pubDate = (item.publishDateTime || item.createdDate).slice(0, 10);
      const itemMs = new Date(`${pubDate}T00:00:00Z`).getTime();
      const diffDays = Number.isNaN(itemMs) ? 999 : Math.abs((refMs - itemMs) / 86400000);
      if (criteria.dateRange === 'Last 7 Days' && diffDays > 7) return false;
      if (criteria.dateRange === 'Last 30 Days' && diffDays > 30) return false;
      if (criteria.dateRange === 'This Year' && !pubDate.startsWith('2026')) return false;
    }

    if (q) {
      const hay = [
        item.code,
        item.title,
        item.shortDescription,
        item.content,
        item.category,
        item.createdBy,
        formatAudienceLabel(item),
      ]
        .join(' ')
        .toLowerCase();
      if (!hay.includes(q)) return false;
    }

    return true;
  });

  return [...filtered].sort((a, b) => {
    const dateA = a.publishDateTime || `${a.createdDate}T00:00`;
    const dateB = b.publishDateTime || `${b.createdDate}T00:00`;
    if (criteria.sortBy === 'oldest') return dateA.localeCompare(dateB);
    return dateB.localeCompare(dateA);
  });
}

export interface AnnouncementFormInput {
  title: string;
  category: string;
  shortDescription: string;
  content: string;
  audienceType: AudienceType;
  targetCourses: string[];
  targetBatches: string[];
  targetStudentIds: string[];
  publishMode: 'immediate' | 'scheduled';
  publishDateTime: string;
  expiryDateTime: string;
}

export function validateAnnouncementForm(
  input: AnnouncementFormInput,
  mode: 'draft' | 'publish' | 'schedule',
  referenceIso = ANNOUNCEMENTS_REFERENCE_ISO
): Record<string, string> {
  const errors: Record<string, string> = {};

  const titleErr = validateSafeTextField(input.title, {
    label: 'Announcement title',
    required: true,
    minLength: 4,
    maxLength: 140,
  });
  if (titleErr) errors.title = titleErr;

  if (!input.category) {
    errors.category = 'Please select an announcement category.';
  }

  const contentErr = validateSafeTextField(input.content, {
    label: 'Announcement content',
    required: true,
    minLength: 10,
    maxWords: 800,
    maxLines: 40,
  });
  if (contentErr) errors.content = contentErr;

  if (input.shortDescription.trim()) {
    const descErr = validateSafeTextField(input.shortDescription, {
      label: 'Short description',
      required: false,
      maxLength: 240,
    });
    if (descErr) errors.shortDescription = descErr;
  }

  // Audience validation
  if (input.audienceType === 'Selected Courses' && input.targetCourses.length === 0) {
    errors.audience = 'Select at least one course for Selected Courses audience.';
  } else if (input.audienceType === 'Selected Batches' && input.targetBatches.length === 0) {
    errors.audience = 'Select at least one batch for Selected Batches audience.';
  } else if (input.audienceType === 'Selected Students' && input.targetStudentIds.length === 0) {
    errors.audience = 'Select at least one student for Selected Students audience.';
  }

  // Publication & scheduling date validation
  if (mode === 'schedule' || input.publishMode === 'scheduled') {
    if (!input.publishDateTime) {
      errors.publishDateTime = 'Scheduled publication date and time are required.';
    } else if (mode === 'schedule' && input.publishDateTime <= referenceIso) {
      errors.publishDateTime = 'Scheduled publication date/time must be in the future.';
    }
  }

  const effectivePublishIso =
    input.publishMode === 'scheduled' && input.publishDateTime
      ? input.publishDateTime
      : input.publishDateTime || referenceIso;

  if (input.expiryDateTime && effectivePublishIso && input.expiryDateTime <= effectivePublishIso) {
    errors.expiryDateTime = 'Expiry date/time must be later than the publication date/time.';
  }

  return errors;
}

export function validateAnnouncementAttachment(file: {
  name: string;
  size: number;
}): { ok: boolean; error?: string; fileType?: 'PDF' | 'DOC' | 'DOCX' | 'PNG' | 'JPG' } {
  const ext = file.name.split('.').pop()?.toUpperCase() ?? '';
  const norm = ext === 'JPEG' ? 'JPG' : ext;
  const allowed: Array<'PDF' | 'DOC' | 'DOCX' | 'PNG' | 'JPG'> = [
    'PDF',
    'DOC',
    'DOCX',
    'PNG',
    'JPG',
  ];
  if (!allowed.includes(norm as 'PDF')) {
    return {
      ok: false,
      error: 'Unsupported attachment format. Upload PDF, DOC, DOCX, PNG, or JPG files only.',
    };
  }
  if (file.size > 5 * 1024 * 1024) {
    return { ok: false, error: 'Attachment size must not exceed 5 MB.' };
  }
  return { ok: true, fileType: norm as 'PDF' | 'DOC' | 'DOCX' | 'PNG' | 'JPG' };
}

export function formatAnnouncementDateTime(isoDateTime?: string): string {
  if (!isoDateTime) return '—';
  const [datePart, timePart] = isoDateTime.split('T');
  const parsed = new Date(`${datePart}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return isoDateTime;
  const dateStr = parsed.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
  if (!timePart) return dateStr;
  const [hRaw, mRaw] = timePart.split(':');
  const h = Number(hRaw);
  if (Number.isNaN(h)) return dateStr;
  const suffix = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 || 12;
  return `${dateStr}, ${String(h12).padStart(2, '0')}:${mRaw ?? '00'} ${suffix}`;
}

export function exportAnnouncementsToCsv(
  announcements: AdminAnnouncementRecord[]
): string {
  const header = [
    'Code',
    'Title',
    'Category',
    'Target Audience',
    'Created By',
    'Created Date',
    'Publish Date',
    'Expiry Date',
    'Status',
    'Pinned',
  ].join(',');

  const rows = announcements.map((a) =>
    [
      a.code,
      a.title,
      a.category,
      formatAudienceLabel(a),
      a.createdBy,
      a.createdDate,
      a.publishDateTime,
      a.expiryDateTime || '—',
      resolveEffectiveAnnouncementStatus(a),
      a.isPinned ? 'Yes' : 'No',
    ]
      .map(sanitizeCsvCell)
      .join(',')
  );

  return [header, ...rows].join('\n');
}
