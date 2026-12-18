import test from 'node:test';
import assert from 'node:assert/strict';
import {
  adminAssignmentsApi,
  mapApplicationDtoToStudentApplication,
  mapAssignedJobToListing,
  studentJobsApi,
  type StudentApplicationDto,
  type StudentAssignedJobDto,
} from './assignmentApi';
import { ApiError } from './studentApi';

test('adminAssignmentsApi sends Authorization headers and payloads for assign/unassign', async () => {
  const originalFetch = globalThis.fetch;
  const calls: Array<{ url: string; method: string; auth: string | null; body?: string }> = [];

  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const headers = new Headers(init?.headers);
    calls.push({
      url: String(input),
      method: init?.method || 'GET',
      auth: headers.get('Authorization'),
      body: typeof init?.body === 'string' ? init.body : undefined,
    });
    return new Response(JSON.stringify([]), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  }) as typeof fetch;

  try {
    await adminAssignmentsApi.listAllAssignments('adm-tok');
    await adminAssignmentsApi.listStudentAssignmentsPaged('42', 1, 15, 'adm-tok');
    await adminAssignmentsApi.assignJobsToStudent(
      '42',
      { jobIds: [101, 102], notes: 'Backend batch' },
      'adm-tok'
    );
    await adminAssignmentsApi.unassignJobFromStudent('42', '101', 'adm-tok');

    assert.equal(calls.length, 4);
    assert.equal(calls[0].url, '/api/v1/admin/assignments');
    assert.equal(calls[0].auth, 'Bearer adm-tok');

    assert.equal(calls[1].url, '/api/v1/admin/students/42/assignments/paged?page=1&size=15');
    assert.equal(calls[1].method, 'GET');
    assert.equal(calls[1].auth, 'Bearer adm-tok');

    assert.equal(calls[2].url, '/api/v1/admin/students/42/assignments');
    assert.equal(calls[2].method, 'POST');
    assert.deepEqual(JSON.parse(calls[2].body || '{}'), {
      jobIds: [101, 102],
      notes: 'Backend batch',
    });

    assert.equal(calls[3].url, '/api/v1/admin/students/42/assignments/101');
    assert.equal(calls[3].method, 'DELETE');
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('studentJobsApi propagates 403 Forbidden and 409 Conflict errors cleanly', async () => {
  const originalFetch = globalThis.fetch;
  let statusToReturn = 403;
  let messageToReturn = 'This job has not been assigned to your account.';

  globalThis.fetch = (async () => {
    return new Response(JSON.stringify({ message: messageToReturn }), {
      status: statusToReturn,
      headers: { 'Content-Type': 'application/json' },
    });
  }) as typeof fetch;

  try {
    await assert.rejects(
      () => studentJobsApi.applyToJob('999', { message: 'Interested' }, 'stu-tok'),
      (err: unknown) =>
        err instanceof ApiError &&
        err.status === 403 &&
        err.message === 'This job has not been assigned to your account.'
    );

    statusToReturn = 409;
    messageToReturn = 'You have already applied to this job.';
    await assert.rejects(
      () => studentJobsApi.applyToJob('101', { message: 'Again' }, 'stu-tok'),
      (err: unknown) =>
        err instanceof ApiError &&
        err.status === 409 &&
        err.message === 'You have already applied to this job.'
    );
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('mappers convert backend assigned job & application DTOs for student UI', () => {
  const dto: StudentAssignedJobDto = {
    id: '101',
    jobCode: 'JOB-2026-0001',
    companyId: '12',
    company: 'Orbit Cloud',
    companyInitials: 'OC',
    companyTint: 'bg-blue-50 text-[#2563EB]',
    companyLogoUrl: '/api/v1/student/companies/12/logo',
    companyAbout: 'Cloud infra',
    companyWebsite: 'https://orbit.io',
    companyIndustry: 'IT Services & Consulting',
    companySize: '1–50 Employees',
    companyType: 'Product-Based',
    companyYearEstablished: '2001',
    companyFullAddress: 'Kanchwala Avenue, Nashik, Maharashtra, 422005, India',
    designation: 'Java Backend Engineer',
    location: 'Pune, MH',
    employmentType: 'Full-time',
    workMode: 'Hybrid',
    salaryPackage: '6.5 - 8.0 LPA',
    salaryBand: '6–9 LPA',
    salarySortValue: 8,
    experienceRequired: 'Fresher',
    skills: ['Java', 'Spring Boot'],
    educationRequired: [],
    educationLabel: 'B.Tech',
    postedDate: 'Dec 10, 2026',
    postedOrder: 1,
    deadline: 'Dec 25, 2026',
    deadlineIso: '2026-12-25',
    daysUntilDeadline: 14,
    isNew: true,
    isOpen: true,
    eligible: true,
    ineligibleReason: '',
    description: 'Build Java microservices.',
    responsibilities: ['Write clean APIs'],
    eligibilityCriteria: ['Placement Cell Note: Shortlisted'],
    selectionProcess: ['Technical Interview'],
    applied: false,
    applicationId: '',
    applicationStatus: 'Assigned',
    appliedAt: '',
    assignedBy: 'Placement Cell Admin',
    assignedDate: '2026-12-10',
    assignmentNotes: 'Shortlisted',
  };

  const listing = mapAssignedJobToListing(dto);
  assert.deepEqual(listing.educationRequired, ['Any Tech Graduate']);
  assert.equal(listing.designation, 'Java Backend Engineer');
  assert.equal(listing.companyLogoUrl, '/api/v1/student/companies/12/logo');
  assert.equal(listing.companyIndustry, 'IT Services & Consulting');
  assert.equal(listing.companySize, '1–50 Employees');
  assert.equal(listing.companyYearEstablished, '2001');
  assert.equal(listing.companyFullAddress, 'Kanchwala Avenue, Nashik, Maharashtra, 422005, India');

  const appDto: StudentApplicationDto = {
    id: '55',
    applicationCode: 'APP-2026-0055',
    jobId: '101',
    companyId: '12',
    company: 'Orbit Cloud',
    companyInitials: 'OC',
    companyTint: 'bg-blue-50 text-[#2563EB]',
    jobTitle: 'Java Backend Engineer',
    location: 'Pune, MH',
    salaryPackage: '6.5 - 8.0 LPA',
    employmentType: 'Full-time',
    workMode: 'Hybrid',
    status: 'Applied',
    appliedDate: '2026-12-11',
    appliedAt: 'Dec 11, 2026',
    resumeFileName: 'Kunal_Resume.pdf',
    coverMessage: 'Looking forward to joining.',
  };

  const app = mapApplicationDtoToStudentApplication(appDto, listing);
  assert.equal(app.id, 'APP-2026-0055');
  assert.equal(app.jobId, '101');
  assert.equal(app.status, 'Applied');
  assert.equal(app.companyLogoUrl, '/api/v1/student/companies/12/logo');
  assert.equal(app.skills.length, 2);
});

test('studentJobsApi.withdrawApplication sends Bearer token and withdrawal reason', async () => {
  const originalFetch = globalThis.fetch;
  let capturedUrl = '';
  let capturedMethod = '';
  let capturedBody = '';
  let capturedAuth: string | null = null;

  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    capturedUrl = String(input);
    capturedMethod = init?.method || 'GET';
    capturedBody = String(init?.body || '');
    capturedAuth = new Headers(init?.headers).get('Authorization');
    return new Response(
      JSON.stringify({
        id: '55',
        applicationCode: 'APP-2026-0055',
        jobId: '101',
        companyId: '12',
        company: 'Orbit Cloud',
        companyInitials: 'OC',
        companyTint: 'bg-blue-50 text-[#2563EB]',
        jobTitle: 'Java Backend Engineer',
        location: 'Pune, MH',
        salaryPackage: '6.5 LPA',
        employmentType: 'Full-time',
        workMode: 'Hybrid',
        status: 'Withdrawn',
        appliedDate: '2026-12-11',
        appliedAt: 'Dec 11, 2026',
        resumeFileName: 'Kunal_Resume.pdf',
        coverMessage: '',
        withdrawalReason: 'Accepted another offer',
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  }) as typeof fetch;

  try {
    const res = await studentJobsApi.withdrawApplication(
      'APP-2026-0055',
      'Accepted another offer',
      'stu-tok'
    );
    assert.equal(capturedUrl, '/api/v1/student/applications/APP-2026-0055/withdraw');
    assert.equal(capturedMethod, 'POST');
    assert.equal(capturedAuth, 'Bearer stu-tok');
    assert.deepEqual(JSON.parse(capturedBody), { reason: 'Accepted another offer' });
    assert.equal(res.status, 'Withdrawn');
  } finally {
    globalThis.fetch = originalFetch;
  }
});
