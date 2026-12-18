import test from 'node:test';
import assert from 'node:assert/strict';
import { SEEDED_ADMIN_APPLICATIONS } from '../data/adminApplicationsMockData';
import { SEEDED_ADMIN_COMPANIES } from '../data/adminCompaniesMockData';
import { SEEDED_ADMIN_JOBS } from '../data/adminJobsMockData';
import { INITIAL_ADMIN_STUDENTS } from '../data/adminStudentsMockData';
import {
  APPLICATIONS_REFERENCE_DATE,
  canTransitionApplicationStatus,
  computeAllApplicationsStats,
  computeAppliedStats,
  computeOfferedStats,
  computeRejectedStats,
  computeStageCohortStats,
  computeUnderReviewStats,
  exportApplicationsToCsv,
  filterAndSortApplications,
  getAllowedNextStatuses,
  getCurrentMonthDateRange,
  validateOfferInput,
  validateRejectionInput,
} from './adminApplicationsHelpers';

const lookups = {
  studentsById: new Map(INITIAL_ADMIN_STUDENTS.map((s) => [s.id, s])),
  jobsById: new Map(SEEDED_ADMIN_JOBS.map((j) => [j.id, j])),
  companiesById: new Map(SEEDED_ADMIN_COMPANIES.map((c) => [c.id, c])),
};

test('status transition rules enforce strict recruitment lifecycle and prevent invalid jumps', () => {
  assert.deepEqual(getAllowedNextStatuses('Applied'), ['Under Review', 'Rejected']);
  assert.deepEqual(getAllowedNextStatuses('Under Review'), ['Shortlisted', 'Rejected']);
  assert.deepEqual(getAllowedNextStatuses('Shortlisted'), ['Selected', 'Rejected']);
  assert.deepEqual(getAllowedNextStatuses('Selected'), ['Offered', 'Rejected']);
  assert.deepEqual(getAllowedNextStatuses('Offered'), []);

  assert.equal(canTransitionApplicationStatus('Applied', 'Under Review'), true);
  assert.equal(canTransitionApplicationStatus('Applied', 'Offered'), false);
  assert.equal(canTransitionApplicationStatus('Offered', 'Selected'), false);
  assert.equal(
    canTransitionApplicationStatus('Rejected', 'Under Review', { authorizedOverride: true }),
    true
  );
});

test('computeAllApplicationsStats computes accurate counts across all 6 overview metrics', () => {
  const stats = computeAllApplicationsStats(SEEDED_ADMIN_APPLICATIONS);
  assert.equal(stats.total, 18);
  assert.equal(stats.applied, 4);
  assert.equal(stats.underReview, 3);
  assert.equal(stats.shortlisted, 3);
  assert.equal(stats.selected, 3);
  assert.equal(stats.offered, 3);
});

test('Applied, Under Review, Shortlisted, Selected, Offered, and Rejected stats are accurate', () => {
  const applied = computeAppliedStats(SEEDED_ADMIN_APPLICATIONS, APPLICATIONS_REFERENCE_DATE);
  assert.equal(applied.totalApplied, 4);
  assert.equal(applied.receivedToday, 2);
  assert.equal(applied.receivedThisWeek, 4);

  const review = computeUnderReviewStats(SEEDED_ADMIN_APPLICATIONS, APPLICATIONS_REFERENCE_DATE);
  assert.equal(review.totalUnderReview, 3);
  assert.equal(review.pendingReview, 2);
  assert.equal(review.recentlyUpdated, 3);

  const shortlisted = computeStageCohortStats(SEEDED_ADMIN_APPLICATIONS, 'Shortlisted');
  assert.equal(shortlisted.total, 3);
  assert.equal(shortlisted.companiesCount, 3);
  assert.equal(shortlisted.jobsCount, 3);

  const selected = computeStageCohortStats(SEEDED_ADMIN_APPLICATIONS, 'Selected');
  assert.equal(selected.total, 3);
  assert.equal(selected.companiesCount, 3);

  const offered = computeOfferedStats(SEEDED_ADMIN_APPLICATIONS);
  assert.equal(offered.totalOffers, 3);
  assert.equal(offered.accepted, 1);
  assert.equal(offered.pendingResponse, 1);
  assert.equal(offered.declined, 1);

  const rejected = computeRejectedStats(SEEDED_ADMIN_APPLICATIONS, APPLICATIONS_REFERENCE_DATE);
  assert.equal(rejected.totalRejected, 2);
  assert.equal(rejected.rejectedThisMonth, 2);
  assert.equal(rejected.companiesCount, 2);
});

test('Offered applications preserve separation from student placement status', () => {
  const offeredApps = SEEDED_ADMIN_APPLICATIONS.filter((a) => a.status === 'Offered');
  assert.equal(offeredApps.length, 3);
  for (const app of offeredApps) {
    assert.equal(app.placementStatus, 'Not Placed');
  }
});

test('filterAndSortApplications supports search, multi-facet filters, and sorting', () => {
  const byStudentId = filterAndSortApplications(
    SEEDED_ADMIN_APPLICATIONS,
    lookups,
    {
      search: 'TK-2026-0412',
      status: 'All',
      companyId: 'All',
      jobId: 'All',
      course: 'All',
      batch: 'All',
      dateRange: 'All',
      eligibility: 'All',
      sortBy: 'newest',
    },
    APPLICATIONS_REFERENCE_DATE
  );
  assert.equal(byStudentId.length, 2);

  const todayOnly = filterAndSortApplications(
    SEEDED_ADMIN_APPLICATIONS,
    lookups,
    {
      search: '',
      status: 'Applied',
      companyId: 'All',
      jobId: 'All',
      course: 'All',
      batch: 'All',
      dateRange: 'Today',
      eligibility: 'All',
      sortBy: 'student-asc',
    },
    APPLICATIONS_REFERENCE_DATE
  );
  assert.equal(todayOnly.length, 2);
  assert.equal(todayOnly[0].id, 'app-502'); // Aditya Sanjay Chavan before Ananya Verma
});

test('validateRejectionInput requires category and enforces reason for Other', () => {
  const emptyErrs = validateRejectionInput({ category: '', reason: '', internalRemark: '' });
  assert.ok(emptyErrs.category);

  const otherErrs = validateRejectionInput({ category: 'Other', reason: '', internalRemark: '' });
  assert.ok(otherErrs.reason);

  const valid = validateRejectionInput({
    category: 'Skills Mismatch',
    reason: 'Needs stronger Spring Boot lab work.',
    internalRemark: 'Assign mentor mock.',
  });
  assert.equal(Object.keys(valid).length, 0);
});

test('validateOfferInput requires designation, keeps CTC/issue date optional, and validates deadline >= issue date', () => {
  const bad = validateOfferInput({
    offeredDesignation: '',
    offeredCtc: '',
    offerIssueDate: '2026-12-10',
    offerResponseDeadline: '2026-12-08',
  });
  assert.ok(bad.offeredDesignation);
  assert.equal(bad.offeredCtc, undefined);
  assert.ok(bad.offerResponseDeadline);

  const minimal = validateOfferInput({
    offeredDesignation: 'Backend Java Developer',
    offeredCtc: '',
    offerIssueDate: '',
    offerResponseDeadline: '',
  });
  assert.equal(Object.keys(minimal).length, 0);

  const good = validateOfferInput({
    offeredDesignation: 'Backend Java Developer',
    offeredCtc: '7.4 LPA',
    offerIssueDate: '2026-12-06',
    offerResponseDeadline: '2026-12-14',
  });
  assert.equal(Object.keys(good).length, 0);
});

test('exportApplicationsToCsv includes headers and preserves submitted resume filename', () => {
  const csv = exportApplicationsToCsv(SEEDED_ADMIN_APPLICATIONS.slice(0, 2), lookups);
  const lines = csv.split('\n');
  assert.equal(lines.length, 3);
  assert.ok(lines[0].includes('Application ID,Student Name,Student ID'));
  assert.ok(lines[1].includes('Ananya_Verma_FullStack_v2.pdf'));
});

test('getCurrentMonthDateRange computes month bounds and custom dateFrom/dateTo filters cleanly', () => {
  assert.deepEqual(getCurrentMonthDateRange('2026-12-14'), {
    dateFrom: '2026-12-01',
    dateTo: '2026-12-31',
  });
  assert.deepEqual(getCurrentMonthDateRange('2024-02-10'), {
    dateFrom: '2024-02-01',
    dateTo: '2024-02-29',
  });

  const decMonthOnly = filterAndSortApplications(
    SEEDED_ADMIN_APPLICATIONS,
    lookups,
    {
      search: '',
      status: 'All',
      companyId: 'All',
      jobId: 'All',
      course: 'All',
      batch: 'All',
      dateRange: 'All',
      dateFrom: '2026-12-05',
      dateTo: '2026-12-06',
      eligibility: 'All',
      sortBy: 'newest',
    },
    APPLICATIONS_REFERENCE_DATE
  );
  assert.ok(decMonthOnly.length > 0);
  assert.ok(decMonthOnly.every((a) => a.appliedDate >= '2026-12-05' && a.appliedDate <= '2026-12-06'));
});
