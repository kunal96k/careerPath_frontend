import assert from 'node:assert/strict';
import test from 'node:test';
import { SEEDED_ADMIN_APPLICATIONS } from '../data/adminApplicationsMockData';
import { SEEDED_ADMIN_COMPANIES } from '../data/adminCompaniesMockData';
import { SEEDED_ADMIN_JOBS } from '../data/adminJobsMockData';
import { SEEDED_ADMIN_PLACEMENTS } from '../data/adminPlacementsMockData';
import { INITIAL_ADMIN_STUDENTS } from '../data/adminStudentsMockData';
import {
  computeApplicationReportStats,
  computeBatchDistribution,
  computeCourseDistribution,
  computePlacementReportBundle,
  computeProfileCompletionAnalysis,
  computeRecruitmentFunnel,
  computeStudentReportStats,
  filterApplicationsForReport,
  filterPlacementsForReport,
  filterStudentsForReport,
} from './adminReportsHelpers';
import {
  buildReportCsv,
  buildReportPdfBytes,
  buildReportXlsxBytes,
} from './reportExportHelpers';

test('Student Reports helpers derive accurate stats, course/batch breakdowns, and profile completion bands', () => {
  const filtered = filterStudentsForReport(INITIAL_ADMIN_STUDENTS, {
    academicYear: '2026-27',
    dateRange: 'All',
    course: 'All',
    batch: 'All',
    verificationStatus: 'All',
    accountStatus: 'All',
    profileCompletion: 'All',
  });
  const stats = computeStudentReportStats(filtered);
  assert.equal(stats.totalStudents, 12);
  assert.equal(stats.activeStudents + stats.inactiveStudents, 12);
  assert.ok(stats.averageProfileCompletion > 0 && stats.averageProfileCompletion <= 100);

  const courses = computeCourseDistribution(filtered);
  assert.equal(
    courses.reduce((s, c) => s + c.count, 0),
    12
  );

  const batches = computeBatchDistribution(filtered);
  assert.equal(
    batches.reduce((s, b) => s + b.total, 0),
    12
  );

  const completionBands = computeProfileCompletionAnalysis(filtered);
  assert.equal(
    completionBands.reduce((s, b) => s + b.count, 0),
    12
  );
});

test('Application Reports helpers compute stats and monotonic recruitment conversion funnel from one cohort', () => {
  const studentsById = new Map(INITIAL_ADMIN_STUDENTS.map((s) => [s.id, s]));
  const jobsById = new Map(SEEDED_ADMIN_JOBS.map((j) => [j.id, j]));

  const filtered = filterApplicationsForReport(
    SEEDED_ADMIN_APPLICATIONS,
    studentsById,
    jobsById,
    {
      academicYear: 'All',
      dateRange: 'All',
      companyId: 'All',
      jobId: 'All',
      course: 'All',
      batch: 'All',
      status: 'All',
      employmentType: 'All',
    }
  );
  const stats = computeApplicationReportStats(filtered);
  assert.equal(stats.total, SEEDED_ADMIN_APPLICATIONS.length);

  const funnel = computeRecruitmentFunnel(filtered);
  assert.equal(funnel.length, 5);
  assert.equal(funnel[0].stage, 'Applied');
  assert.equal(funnel[0].count, filtered.length);
  // Funnel counts must be monotonically non-increasing and step conversions <= 100%
  for (let i = 1; i < funnel.length; i += 1) {
    assert.ok(funnel[i].count <= funnel[i - 1].count);
    assert.ok(funnel[i].stepConversionPercent <= 100);
  }
});

test('Placement Reports helpers enforce Annual CTC separation and CTC range filter', () => {
  const studentsById = new Map(INITIAL_ADMIN_STUDENTS.map((s) => [s.id, s]));
  const companiesById = new Map(SEEDED_ADMIN_COMPANIES.map((c) => [c.id, c]));

  const filters = {
    academicYear: '2026-27' as const,
    dateRange: 'All' as const,
    course: 'All',
    batch: 'All',
    companyId: 'All',
    designation: '',
    placementStatus: 'All' as const,
    joiningStatus: 'All' as const,
    ctcRange: 'All' as const,
  };
  const filtered = filterPlacementsForReport(
    SEEDED_ADMIN_PLACEMENTS,
    studentsById,
    filters
  );
  const bundle = computePlacementReportBundle(
    SEEDED_ADMIN_PLACEMENTS,
    filtered,
    INITIAL_ADMIN_STUDENTS,
    companiesById,
    filters
  );
  assert.equal(bundle.stats.placedStudents, 6);
  assert.equal(bundle.stats.highestAnnualCtcLpa, 9.4);
  assert.equal(bundle.stats.averageAnnualCtcLpa, 7.9);
  assert.equal(bundle.salaryAnalysis.nonAnnualCount, 1);

  const stipendOnly = filterPlacementsForReport(
    SEEDED_ADMIN_PLACEMENTS,
    studentsById,
    { ...filters, ctcRange: 'Monthly / Stipend' }
  );
  assert.equal(stipendOnly.length, 1);
  assert.equal(stipendOnly[0].id, 'plc-706');
});

test('Report export generators produce valid CSV, OOXML Excel (.xlsx), and PDF 1.4 bytes', () => {
  const payload = {
    fileBaseName: 'student-report',
    reportTitle: 'Student Reports',
    reportingPeriod: 'Academic Year 2026-27 · Full Period',
    appliedFilters: 'Course: All, Batch: All',
    generatedDate: '06 Dec 2026',
    summaryMetrics: [
      { label: 'Total Students', value: '12' },
      { label: 'Verified Students', value: '8' },
    ],
    columns: ['Student Name', 'Student ID', 'Course'],
    rows: [['Aarav Kulkarni', 'TK-2026-0412', 'Full-Stack Web Development']],
  };

  const csv = buildReportCsv(payload);
  assert.ok(csv.includes('Student Reports'));
  assert.ok(csv.includes('Aarav Kulkarni'));

  const xlsxBytes = buildReportXlsxBytes(payload);
  // ZIP local file header magic signature: PK\x03\x04
  assert.equal(xlsxBytes[0], 0x50);
  assert.equal(xlsxBytes[1], 0x4b);
  assert.equal(xlsxBytes[2], 0x03);
  assert.equal(xlsxBytes[3], 0x04);
  assert.ok(xlsxBytes.length > 500);

  const pdfBytes = buildReportPdfBytes(payload);
  const pdfHead = new TextDecoder().decode(pdfBytes.slice(0, 8));
  assert.equal(pdfHead, '%PDF-1.4');
  const pdfFull = new TextDecoder().decode(pdfBytes);
  assert.ok(pdfFull.includes('STUDENT REPORTS'));
  assert.ok(pdfFull.includes('Aarav Kulkarni'));
});
