import assert from 'node:assert/strict';
import test from 'node:test';
import { adminPlacementsApi } from './adminPlacementsApi';
import { filterAndSortPlacements } from './adminPlacementsHelpers';
import type { AdminPlacementRecord } from '../data/adminPlacementsMockData';

function jsonRes(payload: unknown, status = 200): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

test('adminPlacementsApi calls list, filter-options, joining, cancel, and archive with Bearer auth', async () => {
  const originalFetch = globalThis.fetch;
  const calls: Array<{ url: string; method: string; auth: string | null }> = [];

  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
    calls.push({
      url,
      method: init?.method ?? 'GET',
      auth: new Headers(init?.headers).get('Authorization'),
    });
    if (url.endsWith('/filter-options')) {
      return jsonRes({ courses: ['Java'], batches: ['2026'], companies: [] });
    }
    return jsonRes([{ id: '1', placementCode: 'PLC-2026-0001' }]);
  }) as typeof fetch;

  try {
    await adminPlacementsApi.listPlacements('tok');
    await adminPlacementsApi.getFilterOptions('tok');
    await adminPlacementsApi.updateJoiningStatus('tok', '1', 'Joined', '2026-12-15', 'Joined');
    await adminPlacementsApi.cancelPlacement('tok', '1', 'Declined');
    await adminPlacementsApi.archivePlacement('tok', '1');

    assert.equal(calls[0].url, '/api/v1/admin/placements');
    assert.equal(calls[1].url, '/api/v1/admin/placements/filter-options');
    assert.equal(calls[2].method, 'PATCH');
    assert.equal(calls[2].url, '/api/v1/admin/placements/1/joining');
    assert.equal(calls[3].method, 'POST');
    assert.equal(calls[3].url, '/api/v1/admin/placements/1/cancel');
    assert.equal(calls[4].method, 'POST');
    assert.equal(calls[4].url, '/api/v1/admin/placements/1/archive');
    assert.ok(calls.every((c) => c.auth === 'Bearer tok'));
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('filterAndSortPlacements supports custom dateFrom/dateTo range filtering', () => {
  const sample: AdminPlacementRecord[] = [
    {
      id: 'p1',
      placementCode: 'PLC-2026-0001',
      studentRecordId: 's1',
      companyId: 'c1',
      academicYear: '2026-27',
      jobTitle: 'Dev',
      designation: 'Dev',
      department: 'Eng',
      employmentType: 'Full-Time',
      workLocation: 'Pune',
      workMode: 'Hybrid',
      salaryType: 'Annual CTC',
      annualCtcLpa: 6,
      currency: 'INR (₹)',
      offerDate: '2026-11-01',
      placementDate: '2026-11-10',
      placementStatus: 'Placement Confirmed',
      joiningStatus: 'Pending',
      isVerifiedPlacement: true,
      isHistorical: false,
      isArchived: false,
      documents: [],
      internalRemarks: '',
      verificationNotes: '',
      updatedBy: 'Admin',
      createdDate: '2026-11-10',
      lastUpdated: '2026-11-10',
      history: [],
    },
    {
      id: 'p2',
      placementCode: 'PLC-2026-0002',
      studentRecordId: 's1',
      companyId: 'c1',
      academicYear: '2026-27',
      jobTitle: 'Dev',
      designation: 'Dev',
      department: 'Eng',
      employmentType: 'Full-Time',
      workLocation: 'Pune',
      workMode: 'Hybrid',
      salaryType: 'Annual CTC',
      annualCtcLpa: 8,
      currency: 'INR (₹)',
      offerDate: '2026-12-01',
      placementDate: '2026-12-05',
      placementStatus: 'Placement Confirmed',
      joiningStatus: 'Pending',
      isVerifiedPlacement: true,
      isHistorical: false,
      isArchived: false,
      documents: [],
      internalRemarks: '',
      verificationNotes: '',
      updatedBy: 'Admin',
      createdDate: '2026-12-05',
      lastUpdated: '2026-12-05',
      history: [],
    },
  ];

  const lookups = {
    studentsById: new Map(),
    companiesById: new Map(),
    jobsById: new Map(),
    applicationsById: new Map(),
    interviewsById: new Map(),
  };

  const res = filterAndSortPlacements(sample, lookups, {
    search: '',
    academicYear: 'All',
    course: 'All',
    batch: 'All',
    companyId: 'All',
    employmentType: 'All',
    placementStatus: 'All',
    joiningStatus: 'All',
    dateRange: 'All',
    dateFrom: '2026-12-01',
    dateTo: '2026-12-31',
    sortBy: 'date-newest',
  });
  assert.equal(res.length, 1);
  assert.equal(res[0].id, 'p2');
});
