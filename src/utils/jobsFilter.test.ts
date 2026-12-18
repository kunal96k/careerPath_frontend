import test from 'node:test';
import assert from 'node:assert/strict';
import { JOBS_CATALOG } from '../data/jobsMockData';
import {
  canApplyToJob,
  countActiveFilters,
  countNewJobs,
  filterAndSortJobs,
  INITIAL_JOB_FILTERS,
} from './jobsFilter';

test('search matches job title, company name, skills, and location', () => {
  const byTitle = filterAndSortJobs(JOBS_CATALOG, 'Python Developer', INITIAL_JOB_FILTERS, 'newest');
  assert.equal(byTitle.length, 1);
  assert.equal(byTitle[0].company, 'BrightByte');

  const byCompany = filterAndSortJobs(JOBS_CATALOG, 'Veloce Labs', INITIAL_JOB_FILTERS, 'newest');
  assert.equal(byCompany.length, 1);
  assert.equal(byCompany[0].designation, 'Frontend Developer');

  const bySkill = filterAndSortJobs(JOBS_CATALOG, 'Spring Boot', INITIAL_JOB_FILTERS, 'newest');
  assert.equal(bySkill.length, 2);

  const byLocation = filterAndSortJobs(JOBS_CATALOG, 'Hyderabad', INITIAL_JOB_FILTERS, 'newest');
  assert.equal(byLocation.length, 1);
  assert.equal(byLocation[0].company, 'NexaSoft');
});

test('multi-facet filters narrow jobs accurately and count active filters', () => {
  const filters = {
    ...INITIAL_JOB_FILTERS,
    jobTypes: ['Full-time' as const],
    workModes: ['Remote' as const],
    location: 'Bengaluru',
    experienceLevel: 'Fresher' as const,
    skill: 'React',
    deadline: 'Within 7 days' as const,
  };

  assert.equal(countActiveFilters(filters), 6);
  const results = filterAndSortJobs(JOBS_CATALOG, '', filters, 'newest');
  assert.equal(results.length, 1);
  assert.equal(results[0].id, 'job-frontend-dev');
});

test('sorting orders by newest, closing soon, and highest salary', () => {
  const bySalary = filterAndSortJobs(JOBS_CATALOG, '', INITIAL_JOB_FILTERS, 'salary-high');
  assert.equal(bySalary[0].id, 'job-backend-dev');

  const byDeadline = filterAndSortJobs(JOBS_CATALOG, '', INITIAL_JOB_FILTERS, 'deadline');
  assert.equal(byDeadline[0].id, 'job-swe-intern');
  assert.equal(byDeadline[byDeadline.length - 1].isOpen, false);
});

test('canApplyToJob enforces duplicate prevention, closed deadline, and eligibility', () => {
  const openEligible = JOBS_CATALOG.find((j) => j.id === 'job-java-dev')!;
  assert.equal(canApplyToJob(openEligible, []).allowed, true);
  assert.equal(canApplyToJob(openEligible, ['job-java-dev']).allowed, false);

  const closedJob = JOBS_CATALOG.find((j) => !j.isOpen)!;
  const closedCheck = canApplyToJob(closedJob, []);
  assert.equal(closedCheck.allowed, false);
  assert.match(closedCheck.reason ?? '', /closed/i);

  const ineligibleJob = JOBS_CATALOG.find((j) => !j.eligible)!;
  const ineligibleCheck = canApplyToJob(ineligibleJob, []);
  assert.equal(ineligibleCheck.allowed, false);
  assert.match(ineligibleCheck.reason ?? '', /CGPA/i);
});

test('countNewJobs counts open new listings', () => {
  assert.equal(countNewJobs(JOBS_CATALOG), 4);
});
