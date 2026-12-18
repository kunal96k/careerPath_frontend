import assert from 'node:assert/strict';
import test from 'node:test';
import { adminNotificationsApi, studentNotificationsApi } from './notificationsApi';

function jsonRes(payload: unknown): Response {
  return new Response(JSON.stringify(payload), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });
}

test('adminNotificationsApi and studentNotificationsApi call backend routes with Bearer auth', async () => {
  const originalFetch = globalThis.fetch;
  const calls: Array<{ url: string; method: string; auth: string | null }> = [];

  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
    calls.push({
      url,
      method: init?.method ?? 'GET',
      auth: new Headers(init?.headers).get('Authorization'),
    });
    return jsonRes([]);
  }) as typeof fetch;

  try {
    await adminNotificationsApi.list('adm');
    await adminNotificationsApi.markRead('adm', '1');
    await adminNotificationsApi.markUnread('adm', '1');
    await adminNotificationsApi.markAllRead('adm');
    await adminNotificationsApi.dismiss('adm', '1');

    await studentNotificationsApi.list('stu');
    await studentNotificationsApi.markRead('stu', '2');
    await studentNotificationsApi.markUnread('stu', '2');
    await studentNotificationsApi.markAllRead('stu');
    await studentNotificationsApi.dismiss('stu', '2');

    assert.equal(calls[0].url, '/api/v1/admin/notifications');
    assert.equal(calls[1].url, '/api/v1/admin/notifications/1/read');
    assert.equal(calls[2].url, '/api/v1/admin/notifications/1/unread');
    assert.equal(calls[3].url, '/api/v1/admin/notifications/read-all');
    assert.equal(calls[4].method, 'DELETE');
    assert.equal(calls[5].url, '/api/v1/student/notifications');
    assert.equal(calls[6].url, '/api/v1/student/notifications/2/read');
    assert.equal(calls[7].url, '/api/v1/student/notifications/2/unread');
    assert.equal(calls[8].url, '/api/v1/student/notifications/read-all');
    assert.equal(calls[9].method, 'DELETE');
  } finally {
    globalThis.fetch = originalFetch;
  }
});
