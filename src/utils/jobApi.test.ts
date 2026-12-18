import test from 'node:test';
import assert from 'node:assert/strict';
import { adminJobsApi, type SaveJobApiRequest } from './jobApi';
import { ApiError } from './studentApi';

const SAMPLE_SAVE_PAYLOAD: SaveJobApiRequest = {
  title: 'Backend Engineer',
  companyId: 10,
  department: 'Engineering',
  category: 'Software Engineering',
  employmentType: 'Full-Time',
  workMode: 'Hybrid',
  openPositions: 5,
  location: 'Pune, MH',
  summary: 'Build REST APIs.',
  description: 'Develop scalable backend services.',
  responsibilities: ['Build APIs'],
  requiredSkills: ['Java', 'Spring Boot'],
  preferredSkills: ['Docker'],
  requiredQualifications: 'B.Tech',
  educationalRequirements: 'CS/IT',
  experienceLevel: 'Fresher',
  experienceRequirements: '0-1 yrs',
  salaryType: 'Annual CTC',
  salaryMin: '6',
  salaryMax: '8',
  salaryPeriod: 'Per Annum (LPA)',
  salaryVisibility: 'Show Salary',
  benefits: ['Health Insurance'],
  additionalCompensation: '',
  eligibleCourses: ['Java Enterprise Development'],
  eligibleBatches: ['Batch A (2026)'],
  minimumQualification: 'B.Tech',
  minimumScore: '6.5 CGPA',
  maxBacklogs: '0',
  additionalEligibilityInstructions: '',
  applicationStartDate: '2026-12-10',
  applicationDeadline: '2026-12-30',
  selectionProcess: ['Coding Test'],
  requiredDocuments: ['Resume'],
  applicationInstructions: '',
  applicationContact: 'hr@acme.io',
  externalApplicationUrl: '',
  status: 'Published',
  featured: false,
  visibility: 'All Eligible Students',
  applicationsEnabled: true,
  actorName: 'Placement Officer',
};

test('adminJobsApi.listJobs serializes active filters cleanly and omits All values', async () => {
  const originalFetch = globalThis.fetch;
  const urls: string[] = [];

  globalThis.fetch = (async (input: RequestInfo | URL) => {
    urls.push(String(input));
    return new Response(
      JSON.stringify({ items: [], page: 0, size: 500, totalElements: 0, totalPages: 0 }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  }) as typeof fetch;

  try {
    await adminJobsApi.listJobs('tok-admin', {
      search: 'java',
      status: 'Published',
      companyId: '12',
      employmentType: 'All',
      workMode: 'Hybrid',
      page: 0,
      size: 100,
    });
    await adminJobsApi.listAssignableJobs('tok-admin', {
      studentId: 42,
      search: 'spring',
      onlyPublished: true,
      page: 1,
      size: 15,
    });
    assert.equal(
      urls[0],
      '/api/v1/admin/jobs?search=java&status=Published&companyId=12&workMode=Hybrid&page=0&size=100'
    );
    assert.equal(
      urls[1],
      '/api/v1/admin/jobs/assignable?studentId=42&search=spring&onlyPublished=true&page=1&size=15'
    );
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('adminJobsApi lifecycle endpoints pass Bearer token and expected HTTP methods', async () => {
  const originalFetch = globalThis.fetch;
  const calls: Array<{ url: string; method?: string; auth: string | null; body: string }> = [];

  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    calls.push({
      url: String(input),
      method: init?.method,
      auth: (init?.headers as Headers).get('Authorization'),
      body: typeof init?.body === 'string' ? init.body : '',
    });
    return new Response(JSON.stringify({ id: '9', deleted: true, status: 'Published' }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  }) as typeof fetch;

  try {
    await adminJobsApi.createJob('tok-admin', SAMPLE_SAVE_PAYLOAD);
    await adminJobsApi.updateJob('tok-admin', '9', { ...SAMPLE_SAVE_PAYLOAD, version: 1 });
    await adminJobsApi.publishJob('tok-admin', '9', 2);
    await adminJobsApi.pauseJob('tok-admin', '9', 3);
    await adminJobsApi.closeJob('tok-admin', '9', 4);
    await adminJobsApi.reopenJob('tok-admin', '9', '2027-01-15', 5);
    await adminJobsApi.archiveJob('tok-admin', '9', 6);
    await adminJobsApi.duplicateJob('tok-admin', '9', 'Coordinator');
    await adminJobsApi.deleteJob('tok-admin', '9');

    assert.deepEqual(
      calls.map((c) => `${c.method}:${c.url}`),
      [
        'POST:/api/v1/admin/jobs',
        'PUT:/api/v1/admin/jobs/9',
        'PATCH:/api/v1/admin/jobs/9/publish',
        'PATCH:/api/v1/admin/jobs/9/pause',
        'PATCH:/api/v1/admin/jobs/9/close',
        'PATCH:/api/v1/admin/jobs/9/reopen',
        'PATCH:/api/v1/admin/jobs/9/archive',
        'POST:/api/v1/admin/jobs/9/duplicate',
        'DELETE:/api/v1/admin/jobs/9',
      ]
    );
    assert.equal(calls[5].auth, 'Bearer tok-admin');
    assert.deepEqual(JSON.parse(calls[5].body), { version: 5, newDeadline: '2027-01-15' });
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('adminJobsApi propagates backend 400 validation errors via ApiError', async () => {
  const originalFetch = globalThis.fetch;

  globalThis.fetch = (async () =>
    new Response(
      JSON.stringify({ message: 'Published jobs cannot have an application deadline in the past.' }),
      { status: 400, headers: { 'Content-Type': 'application/json' } }
    )) as typeof fetch;

  try {
    await assert.rejects(
      () => adminJobsApi.publishJob('tok-admin', '5', 2),
      (err: unknown) => {
        assert.ok(err instanceof ApiError);
        assert.equal(err.status, 400);
        assert.equal(
          err.message,
          'Published jobs cannot have an application deadline in the past.'
        );
        return true;
      }
    );
  } finally {
    globalThis.fetch = originalFetch;
  }
});
