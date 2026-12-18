import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildDashboardStatCards,
  buildOverviewMetrics,
  mapStatusDistribution,
  toRecentAdminApplicationRecord,
} from './adminDashboardApi';
import type { AdminManagedApplication } from '../data/adminApplicationsMockData';

const SAMPLE_METRICS = {
  totalStudents: 1250,
  activeStudents: 1180,
  verifiedStudents: 990,
  activeJobs: 42,
  totalJobs: 65,
  activeHiringPartners: 34,
  totalCompanies: 48,
  totalApplications: 2840,
  awaitingReview: 640,
  shortlisted: 310,
  interviewScheduled: 215,
  selected: 140,
  offered: 195,
  placedStudents: 185,
  seekingPlacement: 1065,
  activeInterviews: 88,
  averagePackageLpa: '7.4 LPA',
};

test('buildDashboardStatCards and buildOverviewMetrics map real DB aggregates without mocks', () => {
  const cards = buildDashboardStatCards(SAMPLE_METRICS);
  assert.equal(cards.length, 6);
  assert.equal(cards[0].value, 1250);
  assert.equal(cards[5].label, 'Placed Students');
  assert.equal(cards[5].value, 185);

  const overview = buildOverviewMetrics(SAMPLE_METRICS);
  assert.equal(overview.totalStudents, 1250);
  assert.equal(overview.placedStudents, 185);
  assert.equal(overview.seekingPlacement, 1065);
  assert.equal(overview.activeHiringPartners, 34);
  assert.equal(overview.averagePackageLpa, '7.4 LPA');
});

test('mapStatusDistribution preserves exact 7 canonical buckets', () => {
  const dist = mapStatusDistribution([
    { status: 'Applied', count: 12 },
    { status: 'Offered', count: 4 },
  ]);
  assert.equal(dist.length, 7);
  assert.equal(dist[0].status, 'Applied');
  assert.equal(dist[0].count, 12);
  assert.equal(dist[5].status, 'Offered');
  assert.equal(dist[5].count, 4);
  assert.equal(dist[6].count, 0);
});

test('toRecentAdminApplicationRecord resolves lookup fields and interview override', () => {
  const app: AdminManagedApplication = {
    id: '51',
    applicationCode: 'APP-2026-0051',
    studentRecordId: '10',
    jobId: '20',
    companyId: '30',
    appliedDate: '2026-12-10',
    lastUpdated: '2026-12-12',
    lastUpdatedDisplay: '12 Dec 2026',
    status: 'Shortlisted',
    reviewSubStatus: 'Reviewed',
    eligibilityStatus: 'Eligible',
    eligibilitySummary: 'All criteria matched',
    placementStatus: 'Not Placed',
    coverLetter: 'Excited to contribute.',
    screeningAnswers: [],
    submittedResume: {
      version: 1,
      fileName: 'Resume.pdf',
      fileType: 'PDF',
      fileSizeKb: 140,
      submittedDate: '2026-12-10',
      summary: 'Java dev',
      skillsSnapshot: ['Java'],
    },
    history: [],
    internalNotes: [],
    interviewRounds: [
      {
        id: 'r1',
        roundNumber: 1,
        roundName: 'Technical Round',
        scheduledDate: '2026-12-18',
        startTime: '11:00',
        endTime: '12:00',
        mode: 'Virtual',
        status: 'Scheduled',
        outcome: 'Pending',
        rescheduleCount: 0,
      },
    ],
  };

  const mapped = toRecentAdminApplicationRecord(
    app,
    {
      studentsById: new Map([
        ['10', { fullName: 'Riya Deshmukh', initials: 'RD', studentId: 'TK-2026-0010', course: 'Java', batch: 'B1', email: 'riya@example.com' }],
      ]),
      companiesById: new Map([['30', { name: 'TechNova' }]]),
      jobsById: new Map([['20', { title: 'Java Developer', location: 'Pune', salaryMin: '5', salaryMax: '7', salaryPeriod: 'Per Annum (LPA)' }]]),
    },
    (d) => d
  );

  assert.equal(mapped.studentName, 'Riya Deshmukh');
  assert.equal(mapped.company, 'TechNova');
  assert.equal(mapped.jobRole, 'Java Developer');
  assert.equal(mapped.status, 'Interview Scheduled');
  assert.equal(mapped.packageRange, '5–7 LPA');
});
