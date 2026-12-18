import assert from 'node:assert/strict';
import test from 'node:test';
import { adminAnnouncementsApi } from './adminAnnouncementsApi';

function jsonRes(payload: unknown, status = 200): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

test('adminAnnouncementsApi calls CRUD, publish, schedule, unpublish, duplicate, archive, and delete with Bearer auth', async () => {
  const originalFetch = globalThis.fetch;
  const calls: Array<{ url: string; method: string; auth: string | null }> = [];

  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
    calls.push({
      url,
      method: init?.method ?? 'GET',
      auth: new Headers(init?.headers).get('Authorization'),
    });
    if ((init?.method ?? 'GET') === 'DELETE') return jsonRes({ deleted: true });
    return jsonRes([{ id: '1', code: 'ANN-2026-001', status: 'Draft' }]);
  }) as typeof fetch;

  try {
    await adminAnnouncementsApi.listAnnouncements('tok');
    await adminAnnouncementsApi.publishAnnouncement('tok', '1', true);
    await adminAnnouncementsApi.scheduleAnnouncement('tok', '1', '2026-12-25T10:00');
    await adminAnnouncementsApi.unpublishAnnouncement('tok', '1');
    await adminAnnouncementsApi.duplicateAnnouncement('tok', '1');
    await adminAnnouncementsApi.archiveAnnouncement('tok', '1');
    await adminAnnouncementsApi.deleteAnnouncement('tok', '1');

    assert.equal(calls[0].url, '/api/v1/admin/announcements');
    assert.equal(calls[1].url, '/api/v1/admin/announcements/1/publish');
    assert.equal(calls[2].url, '/api/v1/admin/announcements/1/schedule');
    assert.equal(calls[3].url, '/api/v1/admin/announcements/1/unpublish');
    assert.equal(calls[4].url, '/api/v1/admin/announcements/1/duplicate');
    assert.equal(calls[5].url, '/api/v1/admin/announcements/1/archive');
    assert.equal(calls[6].method, 'DELETE');
    assert.equal(calls[6].url, '/api/v1/admin/announcements/1');
    assert.ok(calls.every((c) => c.auth === 'Bearer tok'));
  } finally {
    globalThis.fetch = originalFetch;
  }
});
