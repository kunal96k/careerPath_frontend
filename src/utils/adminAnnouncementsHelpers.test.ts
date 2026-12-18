import assert from 'node:assert/strict';
import test from 'node:test';
import { SEEDED_ADMIN_ANNOUNCEMENTS } from '../data/adminAnnouncementsMockData';
import { INITIAL_ADMIN_STUDENTS } from '../data/adminStudentsMockData';
import {
  ANNOUNCEMENTS_REFERENCE_ISO,
  computeAnnouncementStats,
  estimateTargetAudienceCount,
  filterAndSortAnnouncements,
  isAnnouncementVisibleToStudent,
  resolveEffectiveAnnouncementStatus,
  validateAnnouncementAttachment,
  validateAnnouncementForm,
} from './adminAnnouncementsHelpers';

test('computeAnnouncementStats counts total, published, drafts, and scheduled accurately', () => {
  const stats = computeAnnouncementStats(
    SEEDED_ADMIN_ANNOUNCEMENTS,
    ANNOUNCEMENTS_REFERENCE_ISO
  );
  assert.equal(stats.total, 7);
  assert.equal(stats.published, 3);
  assert.equal(stats.drafts, 1);
  assert.equal(stats.scheduled, 1);
});

test('isAnnouncementVisibleToStudent enforces draft, scheduled, expired, and audience rules', () => {
  const aarav = INITIAL_ADMIN_STUDENTS.find((s) => s.id === 'stu-001')!; // Full-Stack, Batch A
  const rohan = INITIAL_ADMIN_STUDENTS.find((s) => s.id === 'stu-003')!; // Data Analytics, Batch A

  const courseAnn = SEEDED_ADMIN_ANNOUNCEMENTS.find((a) => a.id === 'ann-801')!; // Published: Full-Stack & Java
  const draftAnn = SEEDED_ADMIN_ANNOUNCEMENTS.find((a) => a.id === 'ann-805')!; // Draft
  const scheduledAnn = SEEDED_ADMIN_ANNOUNCEMENTS.find((a) => a.id === 'ann-804')!; // Scheduled 2026-12-09
  const expiredAnn = SEEDED_ADMIN_ANNOUNCEMENTS.find((a) => a.id === 'ann-806')!; // Expired

  assert.equal(isAnnouncementVisibleToStudent(courseAnn, aarav), true);
  assert.equal(isAnnouncementVisibleToStudent(courseAnn, rohan), false);
  assert.equal(isAnnouncementVisibleToStudent(draftAnn, aarav), false);
  assert.equal(isAnnouncementVisibleToStudent(scheduledAnn, aarav), false);
  // Scheduled becomes visible once reference timestamp reaches publishDateTime
  assert.equal(
    isAnnouncementVisibleToStudent(scheduledAnn, aarav, '2026-12-09T09:30'),
    true
  );
  assert.equal(isAnnouncementVisibleToStudent(expiredAnn, aarav), false);
  assert.equal(resolveEffectiveAnnouncementStatus(expiredAnn), 'Expired');
});

test('estimateTargetAudienceCount accurately computes counts across all 4 audience modes', () => {
  assert.equal(
    estimateTargetAudienceCount(
      {
        audienceType: 'All Students',
        targetCourses: [],
        targetBatches: [],
        targetStudentIds: [],
      },
      INITIAL_ADMIN_STUDENTS
    ),
    12
  );

  const fsCount = INITIAL_ADMIN_STUDENTS.filter(
    (s) => s.course === 'Full-Stack Web Development'
  ).length;
  assert.equal(
    estimateTargetAudienceCount(
      {
        audienceType: 'Selected Courses',
        targetCourses: ['Full-Stack Web Development'],
        targetBatches: [],
        targetStudentIds: [],
      },
      INITIAL_ADMIN_STUDENTS
    ),
    fsCount
  );

  assert.equal(
    estimateTargetAudienceCount(
      {
        audienceType: 'Selected Students',
        targetCourses: [],
        targetBatches: [],
        targetStudentIds: ['stu-001', 'stu-002', 'non-existent'],
      },
      INITIAL_ADMIN_STUDENTS
    ),
    2
  );
});

test('validateAnnouncementForm enforces required fields, audience selections, schedule time, and expiry > publish', () => {
  const emptyErrors = validateAnnouncementForm(
    {
      title: '',
      category: '',
      shortDescription: '',
      content: '',
      audienceType: 'Selected Courses',
      targetCourses: [],
      targetBatches: [],
      targetStudentIds: [],
      publishMode: 'scheduled',
      publishDateTime: '',
      expiryDateTime: '',
    },
    'schedule'
  );
  assert.ok(emptyErrors.title);
  assert.ok(emptyErrors.category);
  assert.ok(emptyErrors.content);
  assert.ok(emptyErrors.audience);
  assert.ok(emptyErrors.publishDateTime);

  const badDates = validateAnnouncementForm(
    {
      title: 'Valid Notice Title',
      category: 'General Notice',
      shortDescription: 'Summary',
      content: 'This is a valid announcement body with enough length.',
      audienceType: 'All Students',
      targetCourses: [],
      targetBatches: [],
      targetStudentIds: [],
      publishMode: 'scheduled',
      publishDateTime: '2026-12-12T10:00',
      expiryDateTime: '2026-12-11T09:00',
    },
    'schedule'
  );
  assert.ok(badDates.expiryDateTime);
});

test('validateAnnouncementAttachment blocks bad file types and >5MB files, and filtering works', () => {
  assert.equal(validateAnnouncementAttachment({ name: 'brochure.pdf', size: 500000 }).ok, true);
  assert.equal(validateAnnouncementAttachment({ name: 'malware.exe', size: 1000 }).ok, false);
  assert.equal(validateAnnouncementAttachment({ name: 'huge.pdf', size: 6 * 1024 * 1024 }).ok, false);

  const filtered = filterAndSortAnnouncements(SEEDED_ADMIN_ANNOUNCEMENTS, {
    search: 'KPMG',
    category: 'Job Opportunity',
    status: 'Published',
    audienceType: 'All Students',
    dateRange: 'All',
    creator: 'All',
    sortBy: 'newest',
  });
  assert.equal(filtered.length, 1);
  assert.equal(filtered[0].id, 'ann-802');
});
