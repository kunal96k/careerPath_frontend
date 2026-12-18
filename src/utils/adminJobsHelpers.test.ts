import test from 'node:test';
import assert from 'node:assert/strict';
import { SEEDED_ADMIN_COMPANIES } from '../data/adminCompaniesMockData';
import { SEEDED_ADMIN_JOBS } from '../data/adminJobsMockData';
import {
  computeActiveJobsStats,
  computeAllJobsStats,
  computeExpiredJobsStats,
  exportJobsToCsv,
  filterAndSortActiveJobs,
  filterAndSortAllJobs,
  filterAndSortExpiredJobs,
  formatJobSalaryDisplay,
  getTodayJobIsoDate,
  isDeadlineApproaching,
  isJobActiveForStudents,
  resolveEffectiveJobStatus,
  validateJobForm,
  validateReopenDeadline,
} from './adminJobsHelpers';

test('resolveEffectiveJobStatus automatically expires Published jobs whose deadline has passed', () => {
  const zohoPastDeadline = SEEDED_ADMIN_JOBS.find((j) => j.id === 'job-307')!;
  assert.equal(zohoPastDeadline.status, 'Published');
  assert.equal(resolveEffectiveJobStatus(zohoPastDeadline, '2026-12-06'), 'Expired');
  assert.equal(isJobActiveForStudents(zohoPastDeadline, '2026-12-06'), false);

  const infosysActive = SEEDED_ADMIN_JOBS.find((j) => j.id === 'job-301')!;
  assert.equal(resolveEffectiveJobStatus(infosysActive, '2026-12-06'), 'Published');
  assert.equal(isJobActiveForStudents(infosysActive, '2026-12-06'), true);
});

test('computeAllJobsStats, computeActiveJobsStats, and computeExpiredJobsStats compute accurate metrics', () => {
  const allStats = computeAllJobsStats(SEEDED_ADMIN_JOBS, '2026-12-06');
  assert.equal(allStats.totalJobs, 12);
  assert.equal(allStats.activeJobs, 6);
  assert.equal(allStats.draftJobs, 1);
  assert.equal(allStats.expiredJobs, 3); // 2 explicit Expired + 1 auto-expired Published

  const activeStats = computeActiveJobsStats(SEEDED_ADMIN_JOBS, '2026-12-06');
  assert.equal(activeStats.totalActiveJobs, 6);
  assert.equal(activeStats.deadlinesApproaching, 3); // Dec 8, Dec 9, Dec 10 within 5 days

  const expiredStats = computeExpiredJobsStats(SEEDED_ADMIN_JOBS, '2026-12-06');
  assert.equal(expiredStats.totalExpiredJobs, 3);
  assert.equal(expiredStats.companiesHiring, 3);
  assert.equal(expiredStats.recentlyExpiredJobs, 2); // Dec 3 & Nov 28 within 14 days
});

test('isDeadlineApproaching flags active jobs within threshold and ignores expired/draft jobs', () => {
  const razorpay = SEEDED_ADMIN_JOBS.find((j) => j.id === 'job-303')!; // Dec 8 (2 days)
  const capgemini = SEEDED_ADMIN_JOBS.find((j) => j.id === 'job-304')!; // Dec 20 (14 days)
  const zoho = SEEDED_ADMIN_JOBS.find((j) => j.id === 'job-307')!; // Dec 3 (passed)

  assert.equal(isDeadlineApproaching(razorpay, '2026-12-06', 5), true);
  assert.equal(isDeadlineApproaching(capgemini, '2026-12-06', 5), false);
  assert.equal(isDeadlineApproaching(zoho, '2026-12-06', 5), false);
});

test('filterAndSortActiveJobs strictly excludes auto-expired, closed, paused, and draft jobs', () => {
  const active = filterAndSortActiveJobs(
    SEEDED_ADMIN_JOBS,
    SEEDED_ADMIN_COMPANIES,
    {
      search: '',
      companyId: 'All',
      course: 'All',
      batch: 'All',
      employmentType: 'All',
      workMode: 'All',
      deadlineFilter: 'All',
      sortBy: 'deadline-asc',
    },
    '2026-12-06'
  );
  assert.equal(active.length, 6);
  assert.equal(active[0].id, 'job-303'); // Dec 8 nearest deadline
  assert.ok(!active.some((j) => j.id === 'job-307')); // auto-expired excluded
});

test('filterAndSortExpiredJobs includes both explicit and auto-expired jobs, excluding Closed and Paused', () => {
  const expired = filterAndSortExpiredJobs(
    SEEDED_ADMIN_JOBS,
    SEEDED_ADMIN_COMPANIES,
    {
      search: '',
      companyId: 'All',
      employmentType: 'All',
      expiryWindow: 'All',
      sortBy: 'expiry-desc',
    },
    '2026-12-06'
  );
  assert.deepEqual(
    expired.map((j) => j.id),
    ['job-307', 'job-308', 'job-309']
  );
});

test('filterAndSortAllJobs filters by status, company name search, and work mode accurately', () => {
  const closedOnly = filterAndSortAllJobs(
    SEEDED_ADMIN_JOBS,
    SEEDED_ADMIN_COMPANIES,
    {
      search: 'Persistent',
      companyId: 'All',
      employmentType: 'All',
      workMode: 'Hybrid',
      status: 'Closed',
      experienceLevel: 'All',
      deadlineFilter: 'All',
      sortBy: 'newest',
    },
    '2026-12-06'
  );
  assert.equal(closedOnly.length, 1);
  assert.equal(closedOnly[0].id, 'job-312');
});

test('formatJobSalaryDisplay handles Show Salary, Negotiable, Hide Salary, and Not Disclosed', () => {
  assert.equal(
    formatJobSalaryDisplay({
      salaryVisibility: 'Show Salary',
      salaryMin: '6.5',
      salaryMax: '7.5',
      salaryPeriod: 'Per Annum (LPA)',
    }),
    '6.5 – 7.5 LPA'
  );
  assert.equal(
    formatJobSalaryDisplay({
      salaryVisibility: 'Not Disclosed',
      salaryMin: '5',
      salaryMax: '6',
      salaryPeriod: 'Per Annum (LPA)',
    }),
    'Not Disclosed'
  );
  assert.equal(
    formatJobSalaryDisplay({
      salaryVisibility: 'Salary Negotiable',
      salaryMin: '',
      salaryMax: '',
      salaryPeriod: 'Per Annum (LPA)',
    }),
    'Negotiable'
  );
});

test('validateJobForm and validateReopenDeadline enforce required fields, salary range, and valid deadline rules', () => {
  const errors = validateJobForm({
    title: '',
    companyId: '',
    openPositions: '0',
    location: '',
    summary: '',
    description: '',
    salaryVisibility: 'Show Salary',
    salaryMin: '9',
    salaryMax: '6',
    salaryPeriod: 'Per Annum (LPA)',
    eligibleCourses: [],
    eligibleBatches: [],
    minimumQualification: '',
    applicationStartDate: '2026-12-20',
    applicationDeadline: '2026-12-10',
    externalApplicationUrl: 'javascript:alert(1)',
  });

  assert.ok(errors.title);
  assert.ok(errors.companyId);
  assert.ok(errors.openPositions);
  assert.ok(errors.salaryMax);
  assert.ok(errors.minimumQualification);
  assert.ok(errors.applicationDeadline);
  assert.ok(errors.externalApplicationUrl);

  assert.ok(validateReopenDeadline('2026-12-01', '2026-12-06'));
  assert.equal(validateReopenDeadline('2026-12-25', '2026-12-06'), undefined);
});

test('exportJobsToCsv resolves company names and effective status cleanly', () => {
  const csv = exportJobsToCsv(
    [SEEDED_ADMIN_JOBS[0], SEEDED_ADMIN_JOBS[6]],
    SEEDED_ADMIN_COMPANIES,
    '2026-12-06'
  );
  const lines = csv.split('\n');
  assert.equal(lines.length, 3);
  assert.ok(lines[1].includes('Infosys Finacle'));
  assert.ok(lines[2].includes('Zoho Corporation'));
  assert.ok(lines[2].endsWith('Expired'));
});

test('All Jobs: deadline filters, sorting, and CSV escaping handle quotes and commas', () => {
  const approaching = filterAndSortAllJobs(
    SEEDED_ADMIN_JOBS,
    SEEDED_ADMIN_COMPANIES,
    {
      search: '',
      companyId: 'All',
      employmentType: 'All',
      workMode: 'All',
      status: 'All',
      experienceLevel: 'All',
      deadlineFilter: 'Approaching (7d)',
      sortBy: 'deadline-asc',
    },
    '2026-12-06'
  );
  assert.ok(approaching.length > 0);
  for (let i = 1; i < approaching.length; i++) {
    assert.ok(approaching[i - 1].applicationDeadline <= approaching[i].applicationDeadline);
  }

  const passed = filterAndSortAllJobs(
    SEEDED_ADMIN_JOBS,
    SEEDED_ADMIN_COMPANIES,
    {
      search: '',
      companyId: 'All',
      employmentType: 'All',
      workMode: 'All',
      status: 'All',
      experienceLevel: 'All',
      deadlineFilter: 'Passed',
      sortBy: 'deadline-desc',
    },
    '2026-12-06'
  );
  assert.ok(passed.every((j) => j.applicationDeadline < '2026-12-06'));

  const customJob = {
    ...SEEDED_ADMIN_JOBS[0],
    title: 'Software "Platform" Engineer, Core',
    location: 'Pune, MH',
  };
  const escapedCsv = exportJobsToCsv([customJob], SEEDED_ADMIN_COMPANIES, '2026-12-06');
  assert.ok(escapedCsv.includes('"Software ""Platform"" Engineer, Core"'));
});

test('Create Job: validateJobForm draft mode relaxes launch-only checks while enforcing XSS and URL safety', () => {
  const draftErrors = validateJobForm(
    {
      title: 'Draft Backend Role',
      companyId: 'comp-101',
      openPositions: '2',
      location: '',
      summary: '',
      description: '',
      salaryVisibility: 'Not Disclosed',
      salaryMin: '',
      salaryMax: '',
      salaryPeriod: 'Per Annum (LPA)',
      eligibleCourses: [],
      eligibleBatches: [],
      minimumQualification: '',
      applicationStartDate: '',
      applicationDeadline: '',
      externalApplicationUrl: '',
    },
    { isDraft: true }
  );
  assert.deepEqual(draftErrors, {});

  const unsafeDraftErrors = validateJobForm(
    {
      title: 'Draft <script>alert(1)</script>',
      companyId: 'comp-101',
      openPositions: '1',
      location: '',
      summary: '',
      description: '',
      salaryVisibility: 'Show Salary',
      salaryMin: '8',
      salaryMax: '4',
      salaryPeriod: 'Per Annum (LPA)',
      eligibleCourses: [],
      eligibleBatches: [],
      minimumQualification: '',
      applicationStartDate: '',
      applicationDeadline: '',
      externalApplicationUrl: 'javascript:evil()',
    },
    { isDraft: true }
  );
  assert.ok(unsafeDraftErrors.title);
  assert.ok(unsafeDraftErrors.salaryMax);
  assert.ok(unsafeDraftErrors.externalApplicationUrl);
});

test('Active Jobs & Expired Jobs: course/batch/window filters exclude archived and disabled postings', () => {
  const activeByCourseAndWindow = filterAndSortActiveJobs(
    SEEDED_ADMIN_JOBS,
    SEEDED_ADMIN_COMPANIES,
    {
      search: '',
      companyId: 'All',
      course: 'Full-Stack Web Development',
      batch: 'Batch A (2026)',
      employmentType: 'All',
      workMode: 'All',
      deadlineFilter: 'Approaching (5d)',
      sortBy: 'deadline-asc',
    },
    '2026-12-06'
  );
  assert.ok(activeByCourseAndWindow.length > 0);
  for (const job of activeByCourseAndWindow) {
    assert.ok(isJobActiveForStudents(job, '2026-12-06'));
    assert.ok(isDeadlineApproaching(job, '2026-12-06', 5));
    assert.ok(job.eligibleCourses.includes('Full-Stack Web Development'));
    assert.ok(job.eligibleBatches.includes('Batch A (2026)'));
  }

  const expiredRecent = filterAndSortExpiredJobs(
    SEEDED_ADMIN_JOBS,
    SEEDED_ADMIN_COMPANIES,
    {
      search: '',
      companyId: 'All',
      employmentType: 'All',
      expiryWindow: 'Last 7 Days',
      sortBy: 'expiry-asc',
    },
    '2026-12-06'
  );
  assert.ok(expiredRecent.length > 0);
  assert.ok(expiredRecent.every((j) => j.applicationDeadline >= '2026-11-29'));
  assert.ok(validateReopenDeadline('', '2026-12-06'));
  assert.match(getTodayJobIsoDate(), /^\d{4}-\d{2}-\d{2}$/);
});
