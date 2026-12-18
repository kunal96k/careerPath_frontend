import test from 'node:test';
import assert from 'node:assert/strict';
import { INITIAL_ADMIN_STUDENTS } from '../data/adminStudentsMockData';
import {
  calculateStudentProfileCompletion,
  computeResumeStats,
  computeStudentSummaryStats,
  computeVerificationStats,
  exportStudentsToCsv,
  filterAndSortStudentProfiles,
  filterAndSortStudents,
  filterResumes,
  generateNextStudentId,
  paginateItems,
  validateAdminResumeFile,
  validateStudentForm,
  type StudentFormValues,
} from './adminStudentsHelpers';

test('computeStudentSummaryStats counts total, active, pending verification, and inactive accurately', () => {
  const stats = computeStudentSummaryStats(INITIAL_ADMIN_STUDENTS);
  assert.equal(stats.total, INITIAL_ADMIN_STUDENTS.length);
  assert.equal(stats.active + stats.inactive, stats.total);
  assert.ok(stats.active > 0);
  assert.ok(stats.inactive > 0);
  assert.ok(stats.pendingVerification > 0);
});

test('computeVerificationStats separates Pending, Under Review, Verified, and Rejected cleanly', () => {
  const stats = computeVerificationStats(INITIAL_ADMIN_STUDENTS);
  assert.equal(
    stats.pending + stats.verified + stats.rejected + stats.underReview,
    INITIAL_ADMIN_STUDENTS.length
  );
  assert.ok(stats.pending > 0);
  assert.ok(stats.verified > 0);
  assert.ok(stats.rejected > 0);
  assert.ok(stats.underReview > 0);
});

test('computeResumeStats counts available, missing, and recently updated resumes accurately', () => {
  const stats = computeResumeStats(INITIAL_ADMIN_STUDENTS);
  assert.equal(stats.totalResumes, INITIAL_ADMIN_STUDENTS.length);
  assert.equal(stats.availableResumes + stats.missingResumes, stats.totalResumes);
  assert.ok(stats.missingResumes >= 3);
  assert.ok(stats.recentlyUpdated > 0);
});

test('filterAndSortStudents filters by search, status, course, batch, date and sorts cleanly', () => {
  const bySearch = filterAndSortStudents(INITIAL_ADMIN_STUDENTS, {
    search: '9823456102',
    accountStatus: 'All',
    verificationStatus: 'All',
    course: 'All',
    batch: 'All',
    registrationDate: 'all',
    sortBy: 'name-asc',
  });
  assert.equal(bySearch.length, 1);
  assert.equal(bySearch[0].studentId, 'TK-2026-0412');

  const inactiveVerified = filterAndSortStudents(INITIAL_ADMIN_STUDENTS, {
    search: '',
    accountStatus: 'Inactive',
    verificationStatus: 'Verified',
    course: 'All',
    batch: 'All',
    registrationDate: 'all',
    sortBy: 'id-asc',
  });
  assert.equal(inactiveVerified.length, 1);
  assert.equal(inactiveVerified[0].firstName, 'Siddharth');

  const sortedByName = filterAndSortStudents(INITIAL_ADMIN_STUDENTS, {
    search: '',
    accountStatus: 'All',
    verificationStatus: 'All',
    course: 'All',
    batch: 'All',
    registrationDate: 'all',
    sortBy: 'name-asc',
  });
  assert.ok(sortedByName[0].fullName.localeCompare(sortedByName[1].fullName) <= 0);
});

test('calculateStudentProfileCompletion and filterAndSortStudentProfiles rank profiles accurately', () => {
  const completeStudent = INITIAL_ADMIN_STUDENTS.find((s) => s.id === 'stu-001');
  const incompleteStudent = INITIAL_ADMIN_STUDENTS.find((s) => s.id === 'stu-006');
  assert.ok(completeStudent && incompleteStudent);

  assert.equal(calculateStudentProfileCompletion(completeStudent), 100);
  assert.ok(calculateStudentProfileCompletion(incompleteStudent) < 70);

  const onlyComplete = filterAndSortStudentProfiles(INITIAL_ADMIN_STUDENTS, {
    search: '',
    course: 'All',
    batch: 'All',
    completionBand: 'complete',
    sortBy: 'completion-desc',
  });
  assert.ok(onlyComplete.length > 0);
  assert.ok(onlyComplete.every((s) => calculateStudentProfileCompletion(s) === 100));
});

test('filterResumes isolates missing resumes and available resumes accurately', () => {
  const missing = filterResumes(INITIAL_ADMIN_STUDENTS, {
    search: '',
    course: 'All',
    batch: 'All',
    availability: 'missing',
    uploadDate: 'all',
  });
  assert.ok(missing.length >= 3);
  assert.ok(missing.every((s) => s.resume === null));

  const available = filterResumes(INITIAL_ADMIN_STUDENTS, {
    search: '',
    course: 'All',
    batch: 'All',
    availability: 'available',
    uploadDate: '7d',
  });
  assert.ok(available.length > 0);
  assert.ok(available.every((s) => s.resume !== null));
});

test('paginateItems handles page bounds and slice calculations accurately', () => {
  const page1 = paginateItems(INITIAL_ADMIN_STUDENTS, 1, 5);
  assert.equal(page1.pageItems.length, 5);
  assert.equal(page1.startIndex, 1);
  assert.equal(page1.endIndex, 5);
  assert.equal(page1.totalPages, Math.ceil(INITIAL_ADMIN_STUDENTS.length / 5));

  const overflowPage = paginateItems(INITIAL_ADMIN_STUDENTS, 99, 5);
  assert.equal(overflowPage.currentPage, page1.totalPages);
});

test('validateStudentForm enforces signup-required fields, optional profile fields, XSS protection, and duplicate warnings', () => {
  const validValues: StudentFormValues = {
    firstName: 'Nikhil',
    middleName: '',
    lastName: 'Kadam',
    dob: '',
    gender: '',
    email: 'nikhil.kadam@technokraft.edu.in',
    alternateEmail: '',
    mobile: '9876501234',
    alternateMobile: '',
    avatarUrl: '',
    address: '',
    city: '',
    state: '',
    pinCode: '',
    country: '',
    studentId: 'TK-2026-0523',
    isExistingTechnoKraftStudent: false,
    course: '',
    batch: '',
    enrollmentDate: '',
    completionDate: '',
    qualification: '',
    college: '',
    careerObjective: '',
    preferredJobRole: '',
    preferredJobLocation: '',
    employmentPreference: '',
    accountStatus: 'Active',
    verificationStatus: 'Pending',
    registrationSource: 'Admin Portal',
    accountActivated: true,
  };

  // Minimal account creation (not existing TechnoKraft student, optional fields empty) should be valid
  const cleanResult = validateStudentForm(validValues, INITIAL_ADMIN_STUDENTS);
  assert.equal(cleanResult.isValid, true);
  assert.equal(cleanResult.warnings.duplicateEmail, undefined);
  assert.equal(cleanResult.warnings.duplicateMobile, undefined);

  // Existing TechnoKraft student requires Course and Completion Date
  const missingTkFields = validateStudentForm(
    {
      ...validValues,
      isExistingTechnoKraftStudent: true,
      course: '',
      completionDate: '',
    },
    INITIAL_ADMIN_STUDENTS
  );
  assert.equal(missingTkFields.isValid, false);
  assert.ok(missingTkFields.errors.course);
  assert.ok(missingTkFields.errors.completionDate);

  const validTkStudent = validateStudentForm(
    {
      ...validValues,
      isExistingTechnoKraftStudent: true,
      course: 'Full-Stack Web Development',
      completionDate: '2027-01-15',
    },
    INITIAL_ADMIN_STUDENTS
  );
  assert.equal(validTkStudent.isValid, true);

  const dupResult = validateStudentForm(
    {
      ...validValues,
      email: INITIAL_ADMIN_STUDENTS[0].email,
      mobile: INITIAL_ADMIN_STUDENTS[0].mobile,
    },
    INITIAL_ADMIN_STUDENTS
  );
  assert.equal(dupResult.isValid, true);
  assert.ok(dupResult.warnings.duplicateEmail);
  assert.ok(dupResult.warnings.duplicateMobile);

  const xssResult = validateStudentForm(
    {
      ...validValues,
      firstName: '<script>alert(1)</script>',
      pinCode: '4110',
    },
    INITIAL_ADMIN_STUDENTS
  );
  assert.equal(xssResult.isValid, false);
  assert.ok(xssResult.errors.firstName);
  assert.ok(xssResult.errors.pinCode);
});

test('validateAdminResumeFile permits PDF/DOC/DOCX up to 5MB and rejects invalid types or oversize files', () => {
  assert.deepEqual(validateAdminResumeFile({ name: 'candidate_cv.pdf', size: 250000 }), {
    valid: true,
    fileType: 'PDF',
  });
  assert.deepEqual(validateAdminResumeFile({ name: 'candidate_cv.docx', size: 120000 }), {
    valid: true,
    fileType: 'DOCX',
  });
  assert.equal(validateAdminResumeFile({ name: 'script.exe', size: 10000 }).valid, false);
  assert.equal(validateAdminResumeFile({ name: 'huge.pdf', size: 6 * 1024 * 1024 }).valid, false);
});

test('generateNextStudentId and exportStudentsToCsv generate valid outputs', () => {
  const nextId = generateNextStudentId(INITIAL_ADMIN_STUDENTS);
  assert.equal(nextId, 'TK-2026-0523');

  const csv = exportStudentsToCsv(INITIAL_ADMIN_STUDENTS.slice(0, 2));
  assert.ok(csv.startsWith('Student ID,Full Name,Email'));
  assert.ok(csv.includes('TK-2026-0412'));
});

test('filterAndSortStudents and computeStudentSummaryStats support Active+Unlocked default filtering and Locked views', () => {
  const sample = INITIAL_ADMIN_STUDENTS.slice(0, 3).map((s, idx) => ({
    ...s,
    accountStatus: idx === 2 ? ('Inactive' as const) : ('Active' as const),
    accountLocked: idx === 1,
  }));

  const summary = computeStudentSummaryStats(sample);
  assert.equal(summary.total, 3);
  assert.equal(summary.active, 1);
  assert.equal(summary.locked, 1);
  assert.equal(summary.inactive, 1);

  const unlockedActive = filterAndSortStudents(sample, {
    search: '',
    accountStatus: 'Active',
    lockStatus: 'unlocked',
    verificationStatus: 'All',
    course: 'All',
    batch: 'All',
    registrationDate: 'all',
    sortBy: 'date-desc',
  });
  assert.equal(unlockedActive.length, 1);
  assert.equal(unlockedActive[0].id, sample[0].id);

  const lockedOnly = filterAndSortStudents(sample, {
    search: '',
    accountStatus: 'All',
    lockStatus: 'locked',
    verificationStatus: 'All',
    course: 'All',
    batch: 'All',
    registrationDate: 'all',
    sortBy: 'date-desc',
  });
  assert.equal(lockedOnly.length, 1);
  assert.equal(lockedOnly[0].id, sample[1].id);
});
