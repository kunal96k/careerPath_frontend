import test from 'node:test';
import assert from 'node:assert/strict';
import { INITIAL_STUDENT_APPLICATIONS } from '../data/applicationsMockData';
import { JOBS_CATALOG } from '../data/jobsMockData';
import {
  buildApplicationFromJob,
  canWithdrawApplication,
  computeApplicationStats,
  countActiveApplicationFilters,
  filterAndSortApplications,
  INITIAL_APPLICATION_FILTERS,
  withdrawApplicationRecord,
} from './applicationsFilter';

test('computeApplicationStats derives accurate counts directly from application records', () => {
  const stats = computeApplicationStats(INITIAL_STUDENT_APPLICATIONS);
  assert.equal(stats.totalApplied, 12);
  assert.equal(stats.underReview, 4);
  assert.equal(stats.interviewsScheduled, 2);
  assert.equal(stats.offersReceived, 1);
  assert.equal(stats.statusCounts['Applied'], 1);
  assert.equal(stats.statusCounts['Shortlisted'], 1);
  assert.equal(stats.statusCounts['Interview Completed'], 1);
  assert.equal(stats.statusCounts['Selected'], 1);
  assert.equal(stats.statusCounts['Rejected'], 1);
  assert.equal(stats.statusCounts['Withdrawn'], 0);
});

test('filterAndSortApplications filters by search query, status tab, and advanced filters', () => {
  const byCompany = filterAndSortApplications(
    INITIAL_STUDENT_APPLICATIONS,
    'TechNova',
    'All',
    INITIAL_APPLICATION_FILTERS,
    'recent-applied'
  );
  assert.equal(byCompany.length, 1);
  assert.equal(byCompany[0].id, 'APP-2026-1042');

  const byLocation = filterAndSortApplications(
    INITIAL_STUDENT_APPLICATIONS,
    'Hyderabad',
    'All',
    INITIAL_APPLICATION_FILTERS,
    'recent-applied'
  );
  assert.equal(byLocation.length, 2);

  const scheduledOnly = filterAndSortApplications(
    INITIAL_STUDENT_APPLICATIONS,
    '',
    'Interview Scheduled',
    INITIAL_APPLICATION_FILTERS,
    'recent-applied'
  );
  assert.equal(scheduledOnly.length, 2);

  const internshipsOnly = filterAndSortApplications(
    INITIAL_STUDENT_APPLICATIONS,
    '',
    'All',
    {
      ...INITIAL_APPLICATION_FILTERS,
      employmentTypes: ['Internship'],
      appliedDateRange: 'Last 14 days',
    },
    'recent-applied'
  );
  assert.equal(internshipsOnly.length, 2);
  assert.equal(
    countActiveApplicationFilters({
      ...INITIAL_APPLICATION_FILTERS,
      employmentTypes: ['Internship'],
      appliedDateRange: 'Last 14 days',
    }),
    2
  );
});

test('filterAndSortApplications sorts by recent-applied, oldest-applied, recent-updated, and company name', () => {
  const recentApplied = filterAndSortApplications(
    INITIAL_STUDENT_APPLICATIONS,
    '',
    'All',
    INITIAL_APPLICATION_FILTERS,
    'recent-applied'
  );
  assert.equal(recentApplied[0].company, 'Orbital Systems');

  const oldestApplied = filterAndSortApplications(
    INITIAL_STUDENT_APPLICATIONS,
    '',
    'All',
    INITIAL_APPLICATION_FILTERS,
    'oldest-applied'
  );
  assert.equal(oldestApplied[0].company, 'Veridian Software');

  const recentUpdated = filterAndSortApplications(
    INITIAL_STUDENT_APPLICATIONS,
    '',
    'All',
    INITIAL_APPLICATION_FILTERS,
    'recent-updated'
  );
  assert.equal(recentUpdated[0].company, 'TechNova');

  const companyAsc = filterAndSortApplications(
    INITIAL_STUDENT_APPLICATIONS,
    '',
    'All',
    INITIAL_APPLICATION_FILTERS,
    'company-asc'
  );
  assert.equal(companyAsc[0].company, 'BrightByte');
});

test('canWithdrawApplication and withdrawApplicationRecord enforce terminal status guards and append timeline event', () => {
  const reviewApp = INITIAL_STUDENT_APPLICATIONS.find((a) => a.status === 'Under Review');
  const offeredApp = INITIAL_STUDENT_APPLICATIONS.find((a) => a.status === 'Offered');
  const rejectedApp = INITIAL_STUDENT_APPLICATIONS.find((a) => a.status === 'Rejected');

  assert.ok(reviewApp && offeredApp && rejectedApp);
  assert.equal(canWithdrawApplication(reviewApp).allowed, true);
  assert.equal(canWithdrawApplication(offeredApp).allowed, false);
  assert.equal(canWithdrawApplication(rejectedApp).allowed, false);

  const withdrawn = withdrawApplicationRecord(reviewApp, 'Accepted another placement drive');
  assert.equal(withdrawn.status, 'Withdrawn');
  assert.equal(withdrawn.withdrawalAllowed, false);
  assert.equal(canWithdrawApplication(withdrawn).allowed, false);
  assert.equal(withdrawn.timeline.length, reviewApp.timeline.length + 1);
  assert.equal(withdrawn.timeline[withdrawn.timeline.length - 1].stage, 'Withdrawn');
  assert.equal(withdrawn.timeline[withdrawn.timeline.length - 1].state, 'terminal');

  // Recomputing stats reflects withdrawal immediately
  const updatedList = INITIAL_STUDENT_APPLICATIONS.map((item) =>
    item.id === reviewApp.id ? withdrawn : item
  );
  const nextStats = computeApplicationStats(updatedList);
  assert.equal(nextStats.underReview, 3);
  assert.equal(nextStats.statusCounts['Withdrawn'], 1);
});

test('buildApplicationFromJob creates an Applied record with initial submitted timeline event', () => {
  const job = JOBS_CATALOG[0];
  const created = buildApplicationFromJob(job, 'Kunal_Patil_Resume_2026.pdf', 'Excited to apply!', 1055);
  assert.equal(created.id, 'APP-2026-1055');
  assert.equal(created.status, 'Applied');
  assert.equal(created.withdrawalAllowed, true);
  assert.equal(created.timeline.length, 1);
  assert.equal(created.timeline[0].title, 'Application Submitted');
});
