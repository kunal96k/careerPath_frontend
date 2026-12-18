import test from 'node:test';
import assert from 'node:assert/strict';
import { adminCompaniesApi } from './companyApi';
import { ApiError } from './studentApi';

test('adminCompaniesApi.listDirectory serializes active filters cleanly and omits All values', async () => {
  const originalFetch = globalThis.fetch;
  const urls: string[] = [];

  globalThis.fetch = (async (input: RequestInfo | URL) => {
    urls.push(String(input));
    return new Response(
      JSON.stringify({ companies: [], contacts: [], page: 0, size: 500, totalElements: 0, totalPages: 0 }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  }) as typeof fetch;

  try {
    await adminCompaniesApi.listDirectory('tok-admin', {
      search: 'infosys',
      companyStatus: 'Active',
      partnershipStatus: 'All',
      agreementStatus: 'Expired',
      industry: 'All',
      page: 1,
      size: 50,
    });
    assert.equal(
      urls[0],
      '/api/v1/admin/companies?search=infosys&companyStatus=Active&agreementStatus=Expired&page=1&size=50'
    );
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('adminCompaniesApi uploads multipart logo and agreement documents cleanly', async () => {
  const originalFetch = globalThis.fetch;
  const calls: Array<{ url: string; method?: string; auth: string | null; body: BodyInit | null | undefined }> = [];

  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    calls.push({
      url: String(input),
      method: init?.method,
      auth: (init?.headers as Headers).get('Authorization'),
      body: init?.body,
    });
    return new Response(JSON.stringify({ id: '42', name: 'Acme' }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  }) as typeof fetch;

  try {
    const logo = new File([new Uint8Array([1, 2, 3])], 'logo.png', { type: 'image/png' });
    await adminCompaniesApi.uploadLogo('tok-admin', '42', logo);
    assert.equal(calls[0].url, '/api/v1/admin/companies/42/logo');
    assert.equal(calls[0].method, 'POST');
    assert.equal(calls[0].auth, 'Bearer tok-admin');
    assert.ok(calls[0].body instanceof FormData);

    const pdf = new File(['%PDF-1.4'], 'mou.pdf', { type: 'application/pdf' });
    await adminCompaniesApi.uploadAgreementDocument('tok-admin', '42', pdf, 'Placement Cell Admin');
    assert.equal(calls[1].url, '/api/v1/admin/companies/42/agreement/file');
    assert.ok(calls[1].body instanceof FormData);
    assert.equal((calls[1].body as FormData).get('uploadedBy'), 'Placement Cell Admin');

    await adminCompaniesApi.removeLogo('tok-admin', '42');
    assert.equal(calls[2].url, '/api/v1/admin/companies/42/logo');
    assert.equal(calls[2].method, 'DELETE');
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('adminCompaniesApi surfaces HTTP 409 conflict messages via ApiError', async () => {
  const originalFetch = globalThis.fetch;

  globalThis.fetch = (async () =>
    new Response(JSON.stringify({ message: 'A company named "Infosys" already exists.' }), {
      status: 409,
      headers: { 'Content-Type': 'application/json' },
    })) as typeof fetch;

  try {
    await assert.rejects(
      () =>
        adminCompaniesApi.updateCompanyStatus('tok-admin', '9', {
          version: 1,
          companyStatus: 'Active',
        }),
      (err: unknown) => {
        assert.ok(err instanceof ApiError);
        assert.equal(err.status, 409);
        assert.equal(err.message, 'A company named "Infosys" already exists.');
        return true;
      }
    );
  } finally {
    globalThis.fetch = originalFetch;
  }
});
