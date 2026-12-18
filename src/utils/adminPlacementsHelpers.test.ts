import test from 'node:test';
import assert from 'node:assert/strict';
import { SEEDED_ADMIN_APPLICATIONS } from '../data/adminApplicationsMockData';
import { SEEDED_ADMIN_COMPANIES } from '../data/adminCompaniesMockData';
import { SEEDED_ADMIN_INTERVIEWS } from '../data/adminInterviewsMockData';
import { SEEDED_ADMIN_JOBS } from '../data/adminJobsMockData';
import { SEEDED_ADMIN_PLACEMENTS } from '../data/adminPlacementsMockData';
import { INITIAL_ADMIN_STUDENTS } from '../data/adminStudentsMockData';
import {
  computeCompanyWiseHiring,
  computeCourseWisePerformance,
  computeMonthlyPlacementTrends,
  computePlacedStudentsStats,
  computePlacementOverviewStats,
  computePlacementRecordsStats,
  computePlacementStatusDistribution,
  computeSalaryPackageAnalysis,
  detectDuplicateActivePlacement,
  exportPlacementsToCsv,
  filterAndSortPlacements,
  formatCompensationDisplay,
  validatePlacementDocumentFile,
  validatePlacementForm,
} from './adminPlacementsHelpers';

const lookups = {
  studentsById: new Map(INITIAL_ADMIN_STUDENTS.map((s) => [s.id, s])),
  companiesById: new Map(SEEDED_ADMIN_COMPANIES.map((c) => [c.id, c])),
  jobsById: new Map(SEEDED_ADMIN_JOBS.map((j) => [j.id, j])),
  applicationsById: new Map(SEEDED_ADMIN_APPLICATIONS.map((a) => [a.id, a])),
  interviewsById: new Map(SEEDED_ADMIN_INTERVIEWS.map((i) => [i.id, i])),
};

test('overview stats compute 2026-27 verified placements and exclude stipends from Annual CTC average', () => {
  const stats = computePlacementOverviewStats(SEEDED_ADMIN_PLACEMENTS, INITIAL_ADMIN_STUDENTS, {
    academicYear: '2026-27',
    course: 'All',
    batch: 'All',
  });
  assert.equal(stats.totalStudents, INITIAL_ADMIN_STUDENTS.length);
  assert.equal(stats.placedStudents, 6);
  assert.equal(stats.companiesHiring, 6);
  assert.equal(stats.highestPackageLpa, 9.4);
  // Annual CTC average across 5 FTE records: (7.8 + 7.5 + 9.4 + 6.2 + 8.4) / 5 = 7.86 -> 7.9
  assert.equal(stats.averagePackageLpa, 7.9);
});

test('status distribution cleanly separates Confirmed Placed, Offer Accepted, Offer Pending, Seeking, and Not Placed', () => {
  const dist = computePlacementStatusDistribution(
    SEEDED_ADMIN_PLACEMENTS,
    INITIAL_ADMIN_STUDENTS,
    SEEDED_ADMIN_APPLICATIONS,
    { academicYear: '2026-27', course: 'All', batch: 'All' }
  );
  const sum = dist.reduce((acc, item) => acc + item.count, 0);
  assert.equal(sum, INITIAL_ADMIN_STUDENTS.length);
  assert.equal(dist.find((d) => d.label === 'Placed')?.count, 5);
  assert.equal(dist.find((d) => d.label === 'Offer Accepted')?.count, 1);
});

test('salary package analysis, monthly trends, course performance, and company hiring compute accurately', () => {
  const salary = computeSalaryPackageAnalysis(SEEDED_ADMIN_PLACEMENTS, INITIAL_ADMIN_STUDENTS, {
    academicYear: '2026-27',
    course: 'All',
    batch: 'All',
  });
  assert.equal(salary.annualCtcCount, 5);
  assert.equal(salary.nonAnnualCount, 1);
  assert.equal(salary.lowestCtcLpa, 6.2);
  assert.equal(salary.highestCtcLpa, 9.4);

  const trends = computeMonthlyPlacementTrends(SEEDED_ADMIN_PLACEMENTS, INITIAL_ADMIN_STUDENTS, {
    course: 'All',
    batch: 'All',
  });
  const dec = trends.find((t) => t.monthKey === '12');
  assert.equal(dec?.currentYearCount, 3);
  assert.equal(dec?.previousYearCount, 1);

  const courses = computeCourseWisePerformance(SEEDED_ADMIN_PLACEMENTS, INITIAL_ADMIN_STUDENTS, {
    academicYear: '2026-27',
    course: 'All',
    batch: 'All',
  });
  assert.ok(courses.length >= 4);

  const companies = computeCompanyWiseHiring(
    SEEDED_ADMIN_PLACEMENTS,
    INITIAL_ADMIN_STUDENTS,
    lookups.companiesById,
    { academicYear: '2026-27', course: 'All', batch: 'All' }
  );
  assert.equal(companies.length, 6);
});

test('placed students stats vs placement records stats separate active verified from historical & cancelled', () => {
  const placedStats = computePlacedStudentsStats(SEEDED_ADMIN_PLACEMENTS);
  assert.equal(placedStats.totalPlaced, 6);
  assert.equal(placedStats.placedThisMonth, 3);
  assert.equal(placedStats.companiesCount, 6);
  assert.equal(placedStats.averageCtcLpa, 7.9);

  const recordStats = computePlacementRecordsStats(SEEDED_ADMIN_PLACEMENTS);
  assert.equal(recordStats.totalRecords, 12);
  assert.equal(recordStats.currentAcademicYear, 8);
  assert.equal(recordStats.historicalRecords, 4);
  assert.equal(recordStats.cancelledOrNotJoined, 2);
});

test('duplicate active placement detection flags active 2026-27 placement while allowing prior-year records', () => {
  const dup = detectDuplicateActivePlacement(
    {
      studentRecordId: 'stu-002',
      companyId: 'comp-102',
      designation: 'Cloud Support Engineer',
      academicYear: '2026-27',
    },
    SEEDED_ADMIN_PLACEMENTS
  );
  assert.equal(dup.hasExactDuplicate, true);
  assert.equal(dup.hasOtherActivePlacement, true);

  const okNewStudent = detectDuplicateActivePlacement(
    {
      studentRecordId: 'stu-005',
      companyId: 'comp-105',
      designation: 'Backend Java Developer',
      academicYear: '2026-27',
    },
    SEEDED_ADMIN_PLACEMENTS
  );
  assert.equal(okNewStudent.hasExactDuplicate, false);
  assert.equal(okNewStudent.hasOtherActivePlacement, false);
});

test('form validation enforces required fields, valid compensation, date sequence, file checks, and CSV export', () => {
  const badErrors = validatePlacementForm({
    studentRecordId: '',
    companyId: '',
    designation: '',
    jobTitle: '',
    employmentType: 'Full-Time',
    workMode: 'Hybrid',
    salaryType: 'Annual CTC',
    annualCtcLpa: '-5',
    monthlyAmount: '',
    fixedComponentLpa: '',
    variableComponentLpa: '',
    offerDate: '2026-12-05',
    offerAcceptanceDate: '2026-12-01',
    placementDate: '2026-12-04',
    expectedJoiningDate: '2026-12-02',
    actualJoiningDate: '2026-11-30',
    internalRemarks: '',
    verificationNotes: '',
  });
  assert.ok(badErrors.studentRecordId);
  assert.ok(badErrors.companyId);
  assert.ok(badErrors.designation);
  assert.ok(badErrors.annualCtcLpa);
  assert.ok(badErrors.actualJoiningDate);
  assert.ok(badErrors.offerAcceptanceDate);

  assert.equal(validatePlacementDocumentFile({ name: 'offer.exe', size: 100 }).ok, false);
  assert.equal(validatePlacementDocumentFile({ name: 'offer.pdf', size: 6 * 1024 * 1024 }).ok, false);
  assert.equal(validatePlacementDocumentFile({ name: 'offer.pdf', size: 320 * 1024 }).ok, true);

  assert.equal(
    formatCompensationDisplay(SEEDED_ADMIN_PLACEMENTS[5]),
    '₹45,000 /mo stipend'
  );

  const sortedByCtc = filterAndSortPlacements(SEEDED_ADMIN_PLACEMENTS, lookups, {
    search: '',
    academicYear: '2026-27',
    course: 'All',
    batch: 'All',
    companyId: 'All',
    employmentType: 'All',
    placementStatus: 'All',
    joiningStatus: 'All',
    dateRange: 'All',
    sortBy: 'ctc-highest',
  });
  assert.equal(sortedByCtc[0].annualCtcLpa, 9.4);

  const csv = exportPlacementsToCsv(SEEDED_ADMIN_PLACEMENTS.slice(0, 2), lookups);
  assert.ok(csv.includes('PLC-2026-401'));
  assert.ok(csv.includes('Cloud Support Engineer'));
});
