import test from 'node:test';
import assert from 'node:assert/strict';
import { adminApplicationsApi } from './adminApplicationsApi';

test('adminApplicationsApi sends expected endpoints, HTTP methods, and Bearer auth', async () => {
  const originalFetch = globalThis.fetch;
  const calls: Array<{ url: string; method: string; auth: string | null; body?: string }> = [];

  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    calls.push({
      url: String(input),
      method: init?.method || 'GET',
      auth: new Headers(init?.headers).get('Authorization'),
      body: typeof init?.body === 'string' ? init.body : undefined,
    });
    return new Response(JSON.stringify([]), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  }) as typeof fetch;

  try {
    await adminApplicationsApi.listApplications('adm-tok');
    await adminApplicationsApi.updateStatus('adm-tok', '10', {
      nextStatus: 'Shortlisted',
      reason: 'Shortlisted for technical round',
    });
    await adminApplicationsApi.issueOffer('adm-tok', '10', {
      offeredDesignation: 'Backend Engineer',
      offeredCtc: '7.5 LPA',
      offerIssueDate: '2026-12-12',
      offerResponseDeadline: '2026-12-20',
    });
    await adminApplicationsApi.addInternalNote('adm-tok', '10', 'Strong Java fundamentals');
    await adminApplicationsApi.getFilterOptions('adm-tok');

    assert.equal(calls.length, 5);
    assert.equal(calls[0].url, '/api/v1/admin/applications');
    assert.equal(calls[0].auth, 'Bearer adm-tok');

    assert.equal(calls[1].url, '/api/v1/admin/applications/10/status');
    assert.equal(calls[1].method, 'PATCH');
    assert.equal(JSON.parse(calls[1].body || '{}').nextStatus, 'Shortlisted');

    assert.equal(calls[2].url, '/api/v1/admin/applications/10/offer');
    assert.equal(calls[2].method, 'POST');
    assert.equal(JSON.parse(calls[2].body || '{}').offeredCtc, '7.5 LPA');

    assert.equal(calls[3].url, '/api/v1/admin/applications/10/notes');
    assert.equal(calls[3].method, 'POST');

    assert.equal(calls[4].url, '/api/v1/admin/applications/filter-options');
    assert.equal(calls[4].method, 'GET');
    assert.equal(calls[4].auth, 'Bearer adm-tok');
  } finally {
    globalThis.fetch = originalFetch;
  }
});
