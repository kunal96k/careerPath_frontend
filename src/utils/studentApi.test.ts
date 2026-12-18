import test from 'node:test';
import assert from 'node:assert/strict';
import { adminStudentsApi, fetchAuthenticatedBlobUrl, requestJson } from './studentApi.ts';

test('requestJson attaches X-XSRF-TOKEN header on mutating requests via /api/v1/auth/csrf bootstrap', async () => {
  const originalFetch = globalThis.fetch;
  const originalDocument = (globalThis as { document?: unknown }).document;
  const recordedRequests: Array<{ url: string; method: string; csrfHeader: string | null }> = [];

  (globalThis as { document?: unknown }).document = { cookie: '' };
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input);
    const method = (init?.method || 'GET').toUpperCase();
    const headers = new Headers(init?.headers);
    recordedRequests.push({
      url,
      method,
      csrfHeader: headers.get('X-XSRF-TOKEN'),
    });

    if (url.endsWith('/api/v1/auth/csrf')) {
      return new Response(
        JSON.stringify({ token: 'csrf-test-token-123456', headerName: 'X-XSRF-TOKEN', cookieName: 'XSRF-TOKEN' }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    }

    return new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  }) as typeof fetch;

  try {
    const res = await requestJson<{ ok: boolean }>('/api/v1/student/profile/personal', {
      method: 'PUT',
      body: JSON.stringify({ firstName: 'Kunal' }),
    });
    assert.equal(res.ok, true);
    assert.equal(recordedRequests.length, 2);
    assert.equal(recordedRequests[0].url, '/api/v1/auth/csrf');
    assert.equal(recordedRequests[1].method, 'PUT');
    assert.equal(recordedRequests[1].csrfHeader, 'csrf-test-token-123456');
  } finally {
    globalThis.fetch = originalFetch;
    if (originalDocument === undefined) {
      delete (globalThis as { document?: unknown }).document;
    } else {
      (globalThis as { document?: unknown }).document = originalDocument;
    }
  }
});

test('fetchAuthenticatedBlobUrl blocks unsafe HTML or SVG responses from inline blob iframe rendering', async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = (async () =>
    new Response('<svg onload="alert(1)"></svg>', {
      status: 200,
      headers: { 'Content-Type': 'image/svg+xml' },
    })) as unknown as typeof fetch;

  try {
    await assert.rejects(
      () => fetchAuthenticatedBlobUrl('/api/v1/student/profile/resume/file', 'token-123'),
      /Unsupported or unsafe file type/i
    );
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('adminStudentsApi supports accountStatus/lockStatus queries and lock, unlock, resetPassword endpoints', async () => {
  const originalFetch = globalThis.fetch;
  const calls: Array<{ url: string; method: string; body?: string }> = [];

  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    calls.push({
      url: String(input),
      method: (init?.method || 'GET').toUpperCase(),
      body: typeof init?.body === 'string' ? init.body : undefined,
    });
    return new Response(JSON.stringify({ items: [], totalItems: 0, totalPages: 1 }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  }) as typeof fetch;

  try {
    await adminStudentsApi.listStudents('adm-tok', {
      accountStatus: 'Active',
      lockStatus: 'unlocked',
      page: 0,
      size: 10,
    });
    await adminStudentsApi.lockAccount('adm-tok', '12', 'Manual hold');
    await adminStudentsApi.unlockAccount('adm-tok', '12');
    await adminStudentsApi.resetPassword('adm-tok', '12', {
      newPassword: 'ResetPass@2026',
      confirmPassword: 'ResetPass@2026',
      unlockAccount: true,
    });

    assert.equal(calls.length, 4);
    assert.ok(calls[0].url.includes('accountStatus=Active'));
    assert.ok(calls[0].url.includes('lockStatus=unlocked'));
    assert.equal(calls[1].url, '/api/v1/admin/students/12/lock');
    assert.equal(calls[1].method, 'POST');
    assert.equal(calls[2].url, '/api/v1/admin/students/12/unlock');
    assert.equal(calls[3].url, '/api/v1/admin/students/12/reset-password');
    assert.ok(calls[3].body?.includes('ResetPass@2026'));
  } finally {
    globalThis.fetch = originalFetch;
  }
});
