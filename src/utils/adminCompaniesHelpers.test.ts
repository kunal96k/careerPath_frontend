import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SEEDED_ADMIN_COMPANIES,
  SEEDED_COMPANY_CONTACTS,
} from '../data/adminCompaniesMockData';
import {
  computeCompanySummaryStats,
  computeContactSummaryStats,
  exportCompaniesToCsv,
  filterAndSortCompanies,
  filterCompanyContacts,
  findPossibleDuplicateCompanies,
  findPossibleDuplicateContacts,
  getPrimaryRecruiterForCompany,
  getTodayIsoDate,
  isAgreementExpired,
  validateAgreementDocumentFile,
  validateCompanyForm,
  validateCompanyLogoFile,
  validateContactForm,
} from './adminCompaniesHelpers';

test('computeCompanySummaryStats accurately counts total, active partners, active agreements, and currently hiring', () => {
  const stats = computeCompanySummaryStats(SEEDED_ADMIN_COMPANIES, '2026-12-06');
  assert.equal(stats.totalCompanies, 10);
  assert.equal(stats.activeHiringPartners, 7);
  assert.equal(stats.activeAgreements, 5);
  assert.equal(stats.currentlyHiring, 7);
});

test('computeContactSummaryStats tracks total, active recruiters, unique companies with contacts, and recently added', () => {
  const stats = computeContactSummaryStats(SEEDED_COMPANY_CONTACTS, '2026-12-06');
  assert.equal(stats.totalContacts, 12);
  assert.equal(stats.activeRecruiters, 11);
  assert.equal(stats.companiesWithContacts, 9);
  assert.equal(stats.recentlyAddedContacts, 3);
});

test('isAgreementExpired detects explicit Expired status and active agreements past end date', () => {
  assert.equal(
    isAgreementExpired(
      {
        status: 'Expired',
        startDate: '2025-01-01',
        endDate: '2025-12-31',
        document: null,
        internalRemarks: '',
      },
      '2026-12-06'
    ),
    true
  );
  assert.equal(
    isAgreementExpired(
      {
        status: 'Active',
        startDate: '2025-11-01',
        endDate: '2026-11-30',
        document: null,
        internalRemarks: '',
      },
      '2026-12-06'
    ),
    true
  );
  assert.equal(
    isAgreementExpired(
      {
        status: 'Active',
        startDate: '2026-04-01',
        endDate: '2027-03-31',
        document: null,
        internalRemarks: '',
      },
      '2026-12-06'
    ),
    false
  );
  assert.equal(
    isAgreementExpired(
      {
        status: 'Not Available',
        startDate: '',
        endDate: '',
        document: null,
        internalRemarks: '',
      },
      '2026-12-06'
    ),
    false
  );
});

test('filterAndSortCompanies supports recruiter search, status filters, agreement filters, and sorting', () => {
  const byRecruiter = filterAndSortCompanies(
    SEEDED_ADMIN_COMPANIES,
    SEEDED_COMPANY_CONTACTS,
    {
      search: 'ritika.menon@razorpay.com',
      companyStatus: 'All',
      industry: 'All',
      partnershipStatus: 'All',
      agreementStatus: 'All',
      sortBy: 'name-asc',
    }
  );
  assert.equal(byRecruiter.length, 1);
  assert.equal(byRecruiter[0].name, 'Razorpay');

  const expiredAgreements = filterAndSortCompanies(
    SEEDED_ADMIN_COMPANIES,
    SEEDED_COMPANY_CONTACTS,
    {
      search: '',
      companyStatus: 'All',
      industry: 'All',
      partnershipStatus: 'All',
      agreementStatus: 'Expired',
      sortBy: 'name-asc',
    }
  );
  assert.deepEqual(
    expiredAgreements.map((c) => c.name),
    ['Capgemini India', 'Tech Mahindra']
  );
});

test('filterCompanyContacts filters by company, search query, designation, and status', () => {
  const infosysContacts = filterCompanyContacts(
    SEEDED_COMPANY_CONTACTS,
    SEEDED_ADMIN_COMPANIES,
    {
      search: '',
      companyId: 'comp-101',
      designation: 'All',
      status: 'All',
    }
  );
  assert.equal(infosysContacts.length, 2);

  const byCompanyNameSearch = filterCompanyContacts(
    SEEDED_COMPANY_CONTACTS,
    SEEDED_ADMIN_COMPANIES,
    {
      search: 'Persistent',
      companyId: 'All',
      designation: 'All',
      status: 'Active',
    }
  );
  assert.equal(byCompanyNameSearch.length, 2);
});

test('getPrimaryRecruiterForCompany selects primary recruiter and returns null when none exists', () => {
  const infosysPrimary = getPrimaryRecruiterForCompany('comp-101', SEEDED_COMPANY_CONTACTS);
  assert.equal(infosysPrimary?.fullName, 'Anjali Deshpande');

  const druvaPrimary = getPrimaryRecruiterForCompany('comp-110', SEEDED_COMPANY_CONTACTS);
  assert.equal(druvaPrimary, null);
});

test('duplicate detection warns on matching company name/domain and matching contact email/mobile', () => {
  const dupCompanies = findPossibleDuplicateCompanies(
    'Razorpay Technologies',
    'https://www.razorpay.com/careers',
    SEEDED_ADMIN_COMPANIES
  );
  assert.equal(dupCompanies.length, 1);
  assert.equal(dupCompanies[0].id, 'comp-103');

  const dupContacts = findPossibleDuplicateContacts(
    'ritika.menon@razorpay.com',
    '9999999999',
    SEEDED_COMPANY_CONTACTS
  );
  assert.equal(dupContacts.length, 1);
  assert.equal(dupContacts[0].id, 'cont-205');
});

test('validateCompanyForm and validateContactForm enforce required fields, formats, date order, and XSS safety', () => {
  const companyErrors = validateCompanyForm({
    name: '',
    website: 'not-a-valid-host',
    industry: '',
    description: '<script>alert(1)</script>',
    yearEstablished: '1700',
    addressLine1: '',
    city: '',
    state: '',
    pinCode: '123',
    country: 'India',
    recruiterName: 'Test User',
    recruiterDesignation: 'HR',
    recruiterEmail: 'bad-email',
    recruiterMobile: '1234',
    recruiterAlternateMobile: '',
    agreementStatus: 'Active',
    agreementStartDate: '2026-10-01',
    agreementEndDate: '2026-09-01',
    internalRemarks: '',
  });
  assert.ok(companyErrors.name);
  assert.ok(companyErrors.website);
  assert.ok(companyErrors.description);
  assert.ok(companyErrors.yearEstablished);
  assert.ok(companyErrors.pinCode);
  assert.ok(companyErrors.recruiterEmail);
  assert.ok(companyErrors.recruiterMobile);
  assert.ok(companyErrors.agreementEndDate);

  const contactErrors = validateContactForm({
    companyId: '',
    fullName: '',
    designation: '',
    officialEmail: 'invalid',
    mobileNumber: 'abc123',
    alternateMobile: '',
    contactType: 'HR Manager',
    linkedInUrl: 'https://example.com/not-linkedin',
    internalNotes: '',
  });
  assert.ok(contactErrors.companyId);
  assert.ok(contactErrors.fullName);
  assert.ok(contactErrors.officialEmail);
  assert.ok(contactErrors.mobileNumber);
  assert.ok(contactErrors.linkedInUrl);
});

test('file validators enforce allowed formats and size limits for logos and agreements', () => {
  assert.equal(validateCompanyLogoFile({ name: 'logo.png', size: 1024 * 500 }), undefined);
  assert.equal(validateCompanyLogoFile({ name: 'logo.webp', size: 1024 * 256 }), undefined);
  assert.ok(validateCompanyLogoFile({ name: 'logo.svg', size: 1024 }));
  assert.ok(validateCompanyLogoFile({ name: 'logo.exe', size: 1024 }));
  assert.ok(validateCompanyLogoFile({ name: 'logo.png', size: 3 * 1024 * 1024 }));

  assert.equal(validateAgreementDocumentFile({ name: 'mou_2026.pdf', size: 1024 * 800 }), undefined);
  assert.ok(validateAgreementDocumentFile({ name: 'mou.zip', size: 1024 }));
  assert.ok(validateAgreementDocumentFile({ name: 'mou.pdf', size: 12 * 1024 * 1024 }));
  assert.match(getTodayIsoDate(), /^\d{4}-\d{2}-\d{2}$/);
});

test('exportCompaniesToCsv generates header and rows with primary recruiter details', () => {
  const csv = exportCompaniesToCsv(SEEDED_ADMIN_COMPANIES.slice(0, 2), SEEDED_COMPANY_CONTACTS);
  const lines = csv.split('\n');
  assert.equal(lines.length, 3);
  assert.ok(lines[0].includes('Company Name,Industry'));
  assert.ok(lines[1].includes('Infosys Finacle'));
  assert.ok(lines[1].includes('Anjali Deshpande'));
});
