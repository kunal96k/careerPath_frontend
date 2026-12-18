import test from 'node:test';
import assert from 'node:assert/strict';
import { customOptionsApi, mergeDropdownOptions } from './customOptionsApi';

test('mergeDropdownOptions deduplicates case-insensitively and strips blank or Other placeholders', () => {
  const merged = mergeDropdownOptions(
    ['IT Services & Consulting', 'FinTech & Payments'],
    ['fintech & payments', 'Healthcare & BioTech', '', 'Other', '__OTHER__'],
    [null, undefined, '  CleanTech  ']
  );
  assert.deepEqual(merged, [
    'IT Services & Consulting',
    'FinTech & Payments',
    'Healthcare & BioTech',
    'CleanTech',
  ]);
});

test('customOptionsApi calls listOptions and saveOption endpoints with Bearer auth', async () => {
  const originalFetch = globalThis.fetch;
  const calls: Array<{ url: string; method: string; auth: string | null; body?: string }> = [];

  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    calls.push({
      url: String(input),
      method: init?.method || 'GET',
      auth: new Headers(init?.headers).get('Authorization'),
      body: typeof init?.body === 'string' ? init.body : undefined,
    });
    return new Response(JSON.stringify({ field: 'COMPANY_INDUSTRY', options: ['Healthcare'] }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  }) as typeof fetch;

  try {
    await customOptionsApi.listOptions('adm-tok', 'COMPANY_INDUSTRY');
    await customOptionsApi.saveOption('adm-tok', 'JOB_CATEGORY', '  Embedded Systems & IoT  ');

    assert.equal(calls.length, 2);
    assert.equal(calls[0].url, '/api/v1/admin/custom-options?field=COMPANY_INDUSTRY');
    assert.equal(calls[0].method, 'GET');
    assert.equal(calls[0].auth, 'Bearer adm-tok');

    assert.equal(calls[1].url, '/api/v1/admin/custom-options');
    assert.equal(calls[1].method, 'POST');
    assert.deepEqual(JSON.parse(calls[1].body || '{}'), {
      field: 'JOB_CATEGORY',
      value: 'Embedded Systems & IoT',
    });
  } finally {
    globalThis.fetch = originalFetch;
  }
});
