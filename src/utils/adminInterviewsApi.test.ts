import assert from 'node:assert/strict';
import test from 'node:test';
import { adminInterviewsApi } from './adminInterviewsApi';

function createJsonResponse(payload: unknown, status = 200): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

test('adminInterviewsApi sends authenticated CRUD, reschedule, cancel, feedback, and result requests', async () => {
  const originalFetch = globalThis.fetch;
  const calls: Array<{ url: string; method: string; auth: string | null; body?: string }> = [];

  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
    const headers = new Headers(init?.headers);
    calls.push({
      url,
      method: init?.method ?? 'GET',
      auth: headers.get('Authorization'),
      body: typeof init?.body === 'string' ? init.body : undefined,
    });
    return createJsonResponse([{ id: '10', interviewCode: 'INT-2026-0010', status: 'Scheduled' }]);
  }) as typeof fetch;

  try {
    const list = await adminInterviewsApi.listInterviews('adm-tok');
    assert.equal(list.length, 1);
    assert.equal(calls[0].method, 'GET');
    assert.equal(calls[0].url, '/api/v1/admin/interviews');
    assert.equal(calls[0].auth, 'Bearer adm-tok');

    globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
      const headers = new Headers(init?.headers);
      calls.push({
        url,
        method: init?.method ?? 'GET',
        auth: headers.get('Authorization'),
        body: typeof init?.body === 'string' ? init.body : undefined,
      });
      return createJsonResponse({ id: '10', interviewCode: 'INT-2026-0010', status: 'Rescheduled' });
    }) as typeof fetch;

    await adminInterviewsApi.rescheduleInterview('adm-tok', '10', {
      date: '2026-12-22',
      startTime: '14:00',
      endTime: '14:45',
      reason: 'Panel conflict',
    });
    assert.equal(calls[1].method, 'POST');
    assert.equal(calls[1].url, '/api/v1/admin/interviews/10/reschedule');
    assert.equal(JSON.parse(calls[1].body ?? '{}').reason, 'Panel conflict');

    await adminInterviewsApi.cancelInterview('adm-tok', '10', 'Position closed');
    assert.equal(calls[2].method, 'POST');
    assert.equal(calls[2].url, '/api/v1/admin/interviews/10/cancel');
    assert.equal(JSON.parse(calls[2].body ?? '{}').reason, 'Position closed');

    await adminInterviewsApi.submitFeedback('adm-tok', '10', {
      technicalKnowledge: 5,
      communicationSkills: 5,
      problemSolvingSkills: 4,
      subjectKnowledge: 5,
      confidence: 5,
      overallPerformance: 5,
      interviewerComments: 'Great interview',
      strengths: 'React',
      areasForImprovement: 'Testing',
      internalFeedbackOnly: false,
      approvedForStudentView: true,
      result: 'Next Round',
    });
    assert.equal(calls[3].url, '/api/v1/admin/interviews/10/feedback');

    await adminInterviewsApi.updateResult('adm-tok', '10', 'Selected', 'Final sign-off');
    assert.equal(calls[4].method, 'PATCH');
    assert.equal(calls[4].url, '/api/v1/admin/interviews/10/result');
    assert.equal(JSON.parse(calls[4].body ?? '{}').result, 'Selected');
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('adminInterviewsApi surfaces structured backend error messages (e.g. 409 conflict)', async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = (async () =>
    createJsonResponse(
      { message: 'Scheduling conflict detected with existing slot at 11:00.' },
      409
    )) as typeof fetch;

  try {
    await assert.rejects(
      () =>
        adminInterviewsApi.scheduleInterview('adm-tok', {
          applicationId: '1',
          studentRecordId: '2',
          jobId: '3',
          companyId: '4',
          title: 'Tech Round',
          round: 'Technical Round',
          interviewType: 'Technical',
          mode: 'Virtual',
          date: '2026-12-20',
          startTime: '11:00',
          endTime: '11:45',
          timeZone: 'IST (UTC+05:30)',
          panelName: 'Tech Panel',
          panelMembers: [],
          instructionsForStudent: '',
          documentsToBring: '',
          preparationGuidelines: '',
          internalAdminNotes: '',
          notifyStudent: true,
          notifyPanel: true,
          sendEmail: true,
          sendInApp: true,
        }),
      (err: unknown) =>
        err instanceof Error &&
        err.message.includes('Scheduling conflict detected with existing slot at 11:00.')
    );
  } finally {
    globalThis.fetch = originalFetch;
  }
});
