import test from 'node:test';
import assert from 'node:assert/strict';
import { adminReportsApi, buildReportQueryString } from './adminReportsApi';

test('buildReportQueryString omits All and blank filter values deterministically', () => {
  assert.equal(buildReportQueryString({ academicYear: 'All', course: '', batch: undefined }), '');
  assert.equal(
    buildReportQueryString({
      academicYear: '2026-27',
      dateRange: 'Last 30 Days',
      course: 'Java Full Stack',
      batch: 'All',
    }),
    '?academicYear=2026-27&dateRange=Last+30+Days&course=Java+Full+Stack'
  );
});

test('adminReportsApi sends expected endpoints, query strings, and Bearer auth', async () => {
  const originalFetch = globalThis.fetch;
  const calls: Array<{ url: string; method: string; auth: string | null }> = [];

  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    calls.push({
      url: String(input),
      method: init?.method || 'GET',
      auth: new Headers(init?.headers).get('Authorization'),
    });
    return new Response(JSON.stringify({}), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  }) as typeof fetch;

  try {
    await adminReportsApi.getFilterOptions('adm-rep-tok');
    await adminReportsApi.getStudentReport('adm-rep-tok', {
      academicYear: '2026-27',
      dateRange: 'All',
      course: 'Cloud & DevOps',
      batch: 'All',
      verificationStatus: 'Verified',
      accountStatus: 'All',
      profileCompletion: 'All',
    });
    await adminReportsApi.getApplicationReport('adm-rep-tok', {
      companyId: '12',
      jobId: '45',
      status: 'Shortlisted',
    });
    await adminReportsApi.getPlacementReport('adm-rep-tok', {
      designation: 'Engineer',
      ctcRange: '8-10 LPA',
    });

    assert.equal(calls.length, 4);
    assert.equal(calls[0].url, '/api/v1/admin/reports/filter-options');
    assert.equal(calls[0].method, 'GET');
    assert.equal(calls[0].auth, 'Bearer adm-rep-tok');

    assert.equal(
      calls[1].url,
      '/api/v1/admin/reports/students?academicYear=2026-27&course=Cloud+%26+DevOps&verificationStatus=Verified'
    );
    assert.equal(calls[1].auth, 'Bearer adm-rep-tok');

    assert.equal(
      calls[2].url,
      '/api/v1/admin/reports/applications?companyId=12&jobId=45&status=Shortlisted'
    );
    assert.equal(calls[3].url, '/api/v1/admin/reports/placements?designation=Engineer&ctcRange=8-10+LPA');
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('adminReportsApi propagates server error status cleanly as ApiError', async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = (async () =>
    new Response(JSON.stringify({ message: 'Admin privileges required.' }), {
      status: 403,
      headers: { 'Content-Type': 'application/json' },
    })) as typeof fetch;

  try {
    await assert.rejects(
      () => adminReportsApi.getStudentReport('stu-tok'),
      (err: unknown) =>
        err instanceof Error &&
        err.message === 'Admin privileges required.' &&
        (err as { status?: number }).status === 403
    );
  } finally {
    globalThis.fetch = originalFetch;
  }
});
