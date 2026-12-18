import type {
  AgreementStatus,
  CompanyAgreement,
  CompanyContactRecord,
  CompanyContactStatus,
  CompanyContactType,
  CompanyRecord,
  CompanyStatus,
  HiringPartnershipStatus,
} from '../data/adminCompaniesMockData';
import {
  containsUnsafeHtmlOrScript,
  getSafeExternalUrl,
  sanitizeCsvCell,
  validateNumericMobile,
  validateSafeTextField,
} from './inputSecurity';

export const COMPANIES_REFERENCE_DATE = '2026-12-06';

export function getTodayIsoDate(): string {
  try {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Kolkata',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(new Date());
  } catch {
    return new Date().toISOString().slice(0, 10);
  }
}

export interface CompanySummaryStats {
  totalCompanies: number;
  activeHiringPartners: number;
  activeAgreements: number;
  currentlyHiring: number;
}

export interface ContactSummaryStats {
  totalContacts: number;
  activeRecruiters: number;
  companiesWithContacts: number;
  recentlyAddedContacts: number;
}

export type CompanySortOption =
  | 'dateAdded-desc'
  | 'dateAdded-asc'
  | 'name-asc'
  | 'name-desc';

export interface CompanyFilterCriteria {
  search: string;
  companyStatus: 'All' | CompanyStatus;
  industry: 'All' | string;
  partnershipStatus: 'All' | HiringPartnershipStatus;
  agreementStatus: 'All' | AgreementStatus;
  sortBy: CompanySortOption;
}

export interface ContactFilterCriteria {
  search: string;
  companyId: 'All' | string;
  designation: 'All' | string;
  status: 'All' | CompanyContactStatus;
}

export interface CompanyFormValidationInput {
  name: string;
  website: string;
  industry: string;
  description: string;
  yearEstablished: string;
  addressLine1: string;
  city: string;
  state: string;
  pinCode: string;
  country: string;
  recruiterName: string;
  recruiterDesignation: string;
  recruiterEmail: string;
  recruiterMobile: string;
  recruiterAlternateMobile: string;
  agreementStatus: AgreementStatus;
  agreementStartDate: string;
  agreementEndDate: string;
  internalRemarks: string;
}

export interface ContactFormValidationInput {
  companyId: string;
  fullName: string;
  designation: string;
  officialEmail: string;
  mobileNumber: string;
  alternateMobile: string;
  contactType: CompanyContactType;
  linkedInUrl: string;
  internalNotes: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function getCompanyInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'CO';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

export function normalizeWebsiteUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

export function extractDomainFromUrl(raw: string): string {
  const safe = getSafeExternalUrl(normalizeWebsiteUrl(raw));
  if (!safe) return '';
  try {
    return new URL(safe).hostname.replace(/^www\./i, '').toLowerCase();
  } catch {
    return '';
  }
}

export function isAgreementExpired(
  agreement: CompanyAgreement,
  referenceIsoDate = COMPANIES_REFERENCE_DATE
): boolean {
  if (agreement.status === 'Expired') return true;
  if (agreement.status === 'Active' && agreement.endDate) {
    return agreement.endDate < referenceIsoDate;
  }
  return false;
}

export function computeCompanySummaryStats(
  companies: CompanyRecord[],
  referenceIsoDate = COMPANIES_REFERENCE_DATE
): CompanySummaryStats {
  let activeHiringPartners = 0;
  let activeAgreements = 0;
  let currentlyHiring = 0;

  for (const company of companies) {
    if (company.partnershipStatus === 'Active Partner') {
      activeHiringPartners += 1;
    }
    if (
      company.agreement.status === 'Active' &&
      !isAgreementExpired(company.agreement, referenceIsoDate)
    ) {
      activeAgreements += 1;
    }
    if (company.currentlyHiring && company.companyStatus === 'Active') {
      currentlyHiring += 1;
    }
  }

  return {
    totalCompanies: companies.length,
    activeHiringPartners,
    activeAgreements,
    currentlyHiring,
  };
}

export function computeContactSummaryStats(
  contacts: CompanyContactRecord[],
  referenceIsoDate = COMPANIES_REFERENCE_DATE
): ContactSummaryStats {
  const companyIds = new Set<string>();
  let activeRecruiters = 0;
  let recentlyAddedContacts = 0;

  const refTime = new Date(`${referenceIsoDate}T00:00:00Z`).getTime();
  const thirtyDaysMs = 30 * 24 * 60 * 60 * 1000;

  for (const contact of contacts) {
    companyIds.add(contact.companyId);
    if (contact.status === 'Active') {
      activeRecruiters += 1;
    }
    const createdTime = new Date(`${contact.createdDate}T00:00:00Z`).getTime();
    if (!Number.isNaN(createdTime) && refTime - createdTime <= thirtyDaysMs && refTime >= createdTime) {
      recentlyAddedContacts += 1;
    }
  }

  return {
    totalContacts: contacts.length,
    activeRecruiters,
    companiesWithContacts: companyIds.size,
    recentlyAddedContacts,
  };
}

export function getPrimaryRecruiterForCompany(
  companyId: string,
  contacts: CompanyContactRecord[]
): CompanyContactRecord | null {
  const companyContacts = contacts.filter((c) => c.companyId === companyId);
  if (companyContacts.length === 0) return null;
  const primaryActive = companyContacts.find(
    (c) => c.contactType === 'Primary Recruiter' && c.status === 'Active'
  );
  if (primaryActive) return primaryActive;
  const primaryAny = companyContacts.find((c) => c.contactType === 'Primary Recruiter');
  if (primaryAny) return primaryAny;
  const firstActive = companyContacts.find((c) => c.status === 'Active');
  return firstActive ?? companyContacts[0];
}

export function filterAndSortCompanies(
  companies: CompanyRecord[],
  contacts: CompanyContactRecord[],
  criteria: CompanyFilterCriteria
): CompanyRecord[] {
  const q = criteria.search.trim().toLowerCase();

  const filtered = companies.filter((company) => {
    if (criteria.companyStatus !== 'All' && company.companyStatus !== criteria.companyStatus) {
      return false;
    }
    if (criteria.industry !== 'All' && company.industry !== criteria.industry) {
      return false;
    }
    if (
      criteria.partnershipStatus !== 'All' &&
      company.partnershipStatus !== criteria.partnershipStatus
    ) {
      return false;
    }
    if (
      criteria.agreementStatus !== 'All' &&
      company.agreement.status !== criteria.agreementStatus
    ) {
      return false;
    }

    if (q) {
      const companyContacts = contacts.filter((c) => c.companyId === company.id);
      const matchesCompany =
        company.name.toLowerCase().includes(q) ||
        company.industry.toLowerCase().includes(q) ||
        company.address.city.toLowerCase().includes(q) ||
        company.address.state.toLowerCase().includes(q) ||
        company.website.toLowerCase().includes(q);
      const matchesRecruiter = companyContacts.some(
        (c) =>
          c.fullName.toLowerCase().includes(q) ||
          c.officialEmail.toLowerCase().includes(q)
      );
      if (!matchesCompany && !matchesRecruiter) {
        return false;
      }
    }

    return true;
  });

  const sorted = [...filtered];
  sorted.sort((a, b) => {
    switch (criteria.sortBy) {
      case 'name-asc':
        return a.name.localeCompare(b.name);
      case 'name-desc':
        return b.name.localeCompare(a.name);
      case 'dateAdded-asc':
        return a.dateAdded.localeCompare(b.dateAdded);
      case 'dateAdded-desc':
      default:
        return b.dateAdded.localeCompare(a.dateAdded);
    }
  });

  return sorted;
}

export function filterCompanyContacts(
  contacts: CompanyContactRecord[],
  companies: CompanyRecord[],
  criteria: ContactFilterCriteria
): CompanyContactRecord[] {
  const q = criteria.search.trim().toLowerCase();
  const companyNameMap = new Map<string, string>();
  for (const company of companies) {
    companyNameMap.set(company.id, company.name);
  }

  return contacts
    .filter((contact) => {
      if (criteria.companyId !== 'All' && contact.companyId !== criteria.companyId) {
        return false;
      }
      if (criteria.designation !== 'All' && contact.designation !== criteria.designation) {
        return false;
      }
      if (criteria.status !== 'All' && contact.status !== criteria.status) {
        return false;
      }
      if (q) {
        const companyName = (companyNameMap.get(contact.companyId) ?? '').toLowerCase();
        const matches =
          contact.fullName.toLowerCase().includes(q) ||
          companyName.includes(q) ||
          contact.officialEmail.toLowerCase().includes(q) ||
          contact.mobileNumber.toLowerCase().includes(q) ||
          contact.designation.toLowerCase().includes(q);
        if (!matches) return false;
      }
      return true;
    })
    .sort((a, b) => b.lastUpdated.localeCompare(a.lastUpdated));
}

export function findPossibleDuplicateCompanies(
  name: string,
  website: string,
  companies: CompanyRecord[],
  excludeCompanyId?: string
): CompanyRecord[] {
  const normalizedName = name.trim().toLowerCase().replace(/\s+/g, ' ');
  const domain = extractDomainFromUrl(website);

  if (!normalizedName && !domain) return [];

  return companies.filter((company) => {
    if (excludeCompanyId && company.id === excludeCompanyId) return false;
    const existingName = company.name.trim().toLowerCase().replace(/\s+/g, ' ');
    const nameMatch =
      normalizedName.length >= 3 &&
      (existingName === normalizedName ||
        existingName.includes(normalizedName) ||
        normalizedName.includes(existingName));
    const existingDomain = extractDomainFromUrl(company.website);
    const domainMatch = Boolean(domain && existingDomain && domain === existingDomain);
    return nameMatch || domainMatch;
  });
}

export function findPossibleDuplicateContacts(
  email: string,
  mobile: string,
  contacts: CompanyContactRecord[],
  excludeContactId?: string
): CompanyContactRecord[] {
  const cleanEmail = email.trim().toLowerCase();
  const cleanMobile = mobile.replace(/\D/g, '');

  if (!cleanEmail && cleanMobile.length < 10) return [];

  return contacts.filter((contact) => {
    if (excludeContactId && contact.id === excludeContactId) return false;
    const emailMatch = Boolean(
      cleanEmail && contact.officialEmail.trim().toLowerCase() === cleanEmail
    );
    const mobileMatch = Boolean(
      cleanMobile.length >= 10 && contact.mobileNumber.replace(/\D/g, '') === cleanMobile
    );
    return emailMatch || mobileMatch;
  });
}

export function validateCompanyForm(
  input: CompanyFormValidationInput
): Record<string, string> {
  const errors: Record<string, string> = {};

  const nameErr = validateSafeTextField(input.name, {
    label: 'Company name',
    required: true,
    minLength: 2,
    maxLength: 100,
  });
  if (nameErr) errors.name = nameErr;

  if (input.website.trim()) {
    const safeUrl = getSafeExternalUrl(normalizeWebsiteUrl(input.website));
    if (!safeUrl || !/\.[a-z]{2,}/i.test(new URL(safeUrl).hostname)) {
      errors.website = 'Enter a valid company website URL (e.g., https://company.com).';
    }
  }

  const industryErr = validateSafeTextField(input.industry, {
    label: 'Industry',
    required: true,
    maxLength: 80,
  });
  if (industryErr) errors.industry = industryErr;

  const descErr = validateSafeTextField(input.description, {
    label: 'Company description',
    required: false,
    maxWords: 120,
    maxLines: 8,
  });
  if (descErr) errors.description = descErr;

  if (input.yearEstablished.trim()) {
    const year = Number(input.yearEstablished.trim());
    if (!/^\d{4}$/.test(input.yearEstablished.trim()) || year < 1850 || year > 2026) {
      errors.yearEstablished = 'Enter a valid 4-digit year between 1850 and 2026.';
    }
  }

  const cityErr = validateSafeTextField(input.city, {
    label: 'City',
    required: true,
    maxLength: 60,
  });
  if (cityErr) errors.city = cityErr;

  const stateErr = validateSafeTextField(input.state, {
    label: 'State',
    required: true,
    maxLength: 60,
  });
  if (stateErr) errors.state = stateErr;

  if (input.pinCode.trim() && !/^\d{6}$/.test(input.pinCode.trim())) {
    errors.pinCode = 'Enter a valid 6-digit PIN code.';
  }

  const hasRecruiterFields = Boolean(
    input.recruiterName.trim() ||
      input.recruiterEmail.trim() ||
      input.recruiterMobile.trim() ||
      input.recruiterDesignation.trim()
  );

  if (hasRecruiterFields) {
    const recNameErr = validateSafeTextField(input.recruiterName, {
      label: 'Recruiter name',
      required: true,
      minLength: 2,
      maxLength: 80,
    });
    if (recNameErr) errors.recruiterName = recNameErr;

    if (!input.recruiterEmail.trim()) {
      errors.recruiterEmail = 'Official email is required when adding a primary recruiter.';
    } else if (
      containsUnsafeHtmlOrScript(input.recruiterEmail) ||
      !EMAIL_PATTERN.test(input.recruiterEmail.trim())
    ) {
      errors.recruiterEmail = 'Enter a valid official email address.';
    }

    const mobileErr = validateNumericMobile(input.recruiterMobile, true);
    if (mobileErr) errors.recruiterMobile = mobileErr;

    if (input.recruiterAlternateMobile.trim()) {
      const altErr = validateNumericMobile(input.recruiterAlternateMobile, false);
      if (altErr) errors.recruiterAlternateMobile = altErr;
    }
  }

  if (input.agreementStatus !== 'Not Available') {
    if (
      input.agreementStartDate &&
      input.agreementEndDate &&
      input.agreementEndDate < input.agreementStartDate
    ) {
      errors.agreementEndDate = 'Agreement end date cannot be earlier than the start date.';
    }
  }

  const remarksErr = validateSafeTextField(input.internalRemarks, {
    label: 'Internal remarks',
    required: false,
    maxWords: 80,
    maxLines: 6,
  });
  if (remarksErr) errors.internalRemarks = remarksErr;

  return errors;
}

export function validateContactForm(
  input: ContactFormValidationInput
): Record<string, string> {
  const errors: Record<string, string> = {};

  if (!input.companyId.trim()) {
    errors.companyId = 'Please select an associated company.';
  }

  const nameErr = validateSafeTextField(input.fullName, {
    label: 'Recruiter full name',
    required: true,
    minLength: 2,
    maxLength: 80,
  });
  if (nameErr) errors.fullName = nameErr;

  const designationErr = validateSafeTextField(input.designation, {
    label: 'Designation',
    required: true,
    minLength: 2,
    maxLength: 80,
  });
  if (designationErr) errors.designation = designationErr;

  if (!input.officialEmail.trim()) {
    errors.officialEmail = 'Official email is required.';
  } else if (
    containsUnsafeHtmlOrScript(input.officialEmail) ||
    !EMAIL_PATTERN.test(input.officialEmail.trim())
  ) {
    errors.officialEmail = 'Enter a valid official email address.';
  }

  const mobileErr = validateNumericMobile(input.mobileNumber, true);
  if (mobileErr) errors.mobileNumber = mobileErr;

  if (input.alternateMobile.trim()) {
    const altErr = validateNumericMobile(input.alternateMobile, false);
    if (altErr) errors.alternateMobile = altErr;
  }

  if (input.linkedInUrl.trim()) {
    const safeLinkedIn = getSafeExternalUrl(normalizeWebsiteUrl(input.linkedInUrl));
    if (!safeLinkedIn || !new URL(safeLinkedIn).hostname.toLowerCase().includes('linkedin.com')) {
      errors.linkedInUrl = 'Enter a valid LinkedIn profile URL (e.g., https://linkedin.com/in/name).';
    }
  }

  const notesErr = validateSafeTextField(input.internalNotes, {
    label: 'Internal notes',
    required: false,
    maxWords: 80,
    maxLines: 6,
  });
  if (notesErr) errors.internalNotes = notesErr;

  return errors;
}

export function validateCompanyLogoFile(file: {
  name: string;
  size: number;
  type?: string;
}): string | undefined {
  const allowedExt = /\.(png|jpe?g|webp)$/i;
  const maxBytes = 2 * 1024 * 1024;
  if (!allowedExt.test(file.name)) {
    return 'Upload a PNG, JPG, JPEG, or WEBP logo image.';
  }
  if (file.size > maxBytes) {
    return 'Company logo must be 2 MB or smaller.';
  }
  return undefined;
}

export function validateAgreementDocumentFile(file: {
  name: string;
  size: number;
  type?: string;
}): string | undefined {
  const allowedExt = /\.(pdf|docx?)$/i;
  const maxBytes = 10 * 1024 * 1024;
  if (!allowedExt.test(file.name)) {
    return 'Agreement document must be a PDF, DOC, or DOCX file (PDF recommended).';
  }
  if (file.size > maxBytes) {
    return 'Agreement document cannot exceed 10 MB.';
  }
  return undefined;
}

export function exportCompaniesToCsv(
  companies: CompanyRecord[],
  contacts: CompanyContactRecord[]
): string {
  const header = [
    'Company Name',
    'Industry',
    'City',
    'State',
    'Website',
    'Primary Recruiter',
    'Recruiter Email',
    'Partnership Status',
    'Agreement Status',
    'Agreement End Date',
    'Company Status',
    'Date Added',
  ].join(',');

  const rows = companies.map((company) => {
    const primary = getPrimaryRecruiterForCompany(company.id, contacts);
    return [
      company.name,
      company.industry,
      company.address.city,
      company.address.state,
      company.website,
      primary?.fullName ?? 'Not Assigned',
      primary?.officialEmail ?? '—',
      company.partnershipStatus,
      company.agreement.status,
      company.agreement.endDate || '—',
      company.companyStatus,
      company.dateAdded,
    ]
      .map(sanitizeCsvCell)
      .join(',');
  });

  return [header, ...rows].join('\n');
}

export function buildAgreementDownloadContent(company: CompanyRecord): string {
  const doc = company.agreement.document;
  return [
    'CAREERPATH BY TECHNOKRAFT — PLACEMENT AGREEMENT RECORD',
    '======================================================',
    `Company: ${company.name}`,
    `Industry: ${company.industry}`,
    `Location: ${company.address.city}, ${company.address.state}, ${company.address.country}`,
    `Website: ${company.website || 'Not provided'}`,
    '',
    'AGREEMENT DETAILS',
    '-----------------',
    `Status: ${company.agreement.status}`,
    `Start Date: ${company.agreement.startDate || 'Not specified'}`,
    `Expiry Date: ${company.agreement.endDate || 'Not specified'}`,
    `Document File: ${doc?.fileName ?? 'No document uploaded'}`,
    `Uploaded On: ${doc?.uploadedDate ?? '—'}`,
    `Uploaded By: ${doc?.uploadedBy ?? '—'}`,
    '',
    'SUMMARY',
    '-------',
    doc?.summaryText || 'Standard TechnoKraft placement partner agreement document.',
    '',
    'INTERNAL REMARKS',
    '----------------',
    company.agreement.internalRemarks || 'None recorded.',
  ].join('\n');
}
