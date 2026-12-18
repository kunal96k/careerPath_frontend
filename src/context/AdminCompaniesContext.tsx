import React, {
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { createHmrSafeContext } from '../utils/hmrContext';
import type {
  AgreementStatus,
  CompanyAddress,
  CompanyAgreement,
  CompanyAgreementDocument,
  CompanyContactRecord,
  CompanyContactStatus,
  CompanyContactType,
  CompanyRecord,
  CompanySizeRange,
  CompanyStatus,
  CompanyTypeOption,
  HiringPartnershipStatus,
  HiringRelationshipType,
} from '../data/adminCompaniesMockData';
import { buildAgreementDownloadContent } from '../utils/adminCompaniesHelpers';
import {
  adminCompaniesApi,
  type CompanyContactApiDto,
  type CompanyRecordApiDto,
} from '../utils/companyApi';
import {
  downloadAuthenticatedFile,
  fetchAuthenticatedBlobUrl,
  runWithAdminToken,
  scheduleRevokeBlobUrls,
} from '../utils/studentApi';
import { useAuth } from './AuthContext';

export interface SaveCompanyPayload {
  name: string;
  logoUrl?: string;
  website: string;
  industry: string;
  companyType: CompanyTypeOption;
  description: string;
  yearEstablished: string;
  companySize: CompanySizeRange;
  address: CompanyAddress;
  partnershipStatus: HiringPartnershipStatus;
  hiringRelationshipType: HiringRelationshipType;
  preferredHiringRoles: string[];
  hiringDepartments: string[];
  requiredSkills: string[];
  partnershipNotes: string;
  currentlyHiring: boolean;
  companyStatus: CompanyStatus;
  agreement: CompanyAgreement;
  isDraft?: boolean;
}

export interface PrimaryRecruiterPayload {
  fullName: string;
  designation: string;
  officialEmail: string;
  mobileNumber: string;
  alternateMobile: string;
}

export interface SaveContactPayload {
  companyId: string;
  fullName: string;
  designation: string;
  officialEmail: string;
  mobileNumber: string;
  alternateMobile: string;
  contactType: CompanyContactType;
  linkedInUrl: string;
  internalNotes: string;
  status: CompanyContactStatus;
}

export interface UpdateAgreementPayload {
  status: AgreementStatus;
  startDate: string;
  endDate: string;
  internalRemarks: string;
  document?: CompanyAgreementDocument | null;
}

interface AdminCompaniesContextValue {
  companies: CompanyRecordApiDto[];
  contacts: CompanyContactApiDto[];
  isLoading: boolean;
  error: string | null;
  refreshDirectory: () => Promise<void>;
  getCompanyById: (id: string) => CompanyRecordApiDto | undefined;
  getContactsByCompanyId: (companyId: string) => CompanyContactApiDto[];
  addCompany: (
    payload: SaveCompanyPayload,
    primaryRecruiter?: PrimaryRecruiterPayload | null,
    logoFile?: File,
    agreementFile?: File
  ) => Promise<CompanyRecordApiDto>;
  updateCompany: (
    companyId: string,
    payload: SaveCompanyPayload,
    primaryRecruiter?: PrimaryRecruiterPayload | null,
    logoFile?: File,
    agreementFile?: File
  ) => Promise<CompanyRecordApiDto>;
  setCompanyStatus: (companyId: string, status: CompanyStatus) => Promise<void>;
  deleteCompany: (companyId: string) => Promise<void>;
  updateCompanyAgreement: (
    companyId: string,
    payload: UpdateAgreementPayload,
    agreementFile?: File
  ) => Promise<void>;
  removeCompanyAgreementDocument: (companyId: string) => Promise<void>;
  downloadAgreementDocument: (company: CompanyRecord) => Promise<void>;
  fetchAgreementPreviewUrl: (company: CompanyRecord) => Promise<string | null>;
  addContact: (payload: SaveContactPayload) => Promise<CompanyContactApiDto>;
  updateContact: (contactId: string, payload: SaveContactPayload) => Promise<void>;
  toggleContactStatus: (contactId: string) => Promise<void>;
  deleteContact: (contactId: string) => Promise<void>;
}

const AdminCompaniesContext = createHmrSafeContext<AdminCompaniesContextValue | null>(
  'AdminCompaniesContext',
  null
);

export function AdminCompaniesProvider({ children }: { children: React.ReactNode }) {
  const { authenticatedUser, adminToken, setAdminToken, isRestoringSession } = useAuth();
  const [companies, setCompanies] = useState<CompanyRecordApiDto[]>([]);
  const [contacts, setContacts] = useState<CompanyContactApiDto[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const logoBlobUrlsRef = useRef<string[]>([]);
  const adminTokenRef = useRef<string | null>(adminToken);
  adminTokenRef.current = adminToken;

  const revokeLogoBlobUrls = useCallback(() => {
    const previous = logoBlobUrlsRef.current;
    logoBlobUrlsRef.current = [];
    scheduleRevokeBlobUrls(previous);
  }, []);

  useEffect(() => () => revokeLogoBlobUrls(), [revokeLogoBlobUrls]);

  const ensureAdminToken = useCallback(async (): Promise<string> => {
    return runWithAdminToken(
      {
        authenticatedUser,
        currentToken: adminTokenRef.current,
        setAdminToken,
      },
      async (token) => token
    );
  }, [authenticatedUser, setAdminToken]);

  const actorName =
    authenticatedUser?.fullName?.trim() || authenticatedUser?.email || 'Placement Cell Admin';

  const hydrateCompanyLogos = useCallback(
    async (records: CompanyRecordApiDto[], token: string): Promise<CompanyRecordApiDto[]> => {
      const previousUrls = logoBlobUrlsRef.current;
      const nextUrls: string[] = [];
      const hydrated = await Promise.all(
        records.map(async (company) => {
          if (!company.hasLogo || !company.logoUrl) {
            return { ...company, logoUrl: undefined };
          }
          try {
            const blobUrl = await fetchAuthenticatedBlobUrl(company.logoUrl, token);
            nextUrls.push(blobUrl);
            return { ...company, logoUrl: blobUrl };
          } catch {
            return { ...company, logoUrl: undefined };
          }
        })
      );
      logoBlobUrlsRef.current = nextUrls;
      scheduleRevokeBlobUrls(previousUrls);
      return hydrated;
    },
    []
  );

  const refreshDirectory = useCallback(async () => {
    if (authenticatedUser?.role !== 'admin') {
      setCompanies([]);
      setContacts([]);
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      const { res, token } = await runWithAdminToken(
        {
          authenticatedUser,
          currentToken: adminTokenRef.current,
          setAdminToken,
        },
        async (resolvedToken) => ({
          res: await adminCompaniesApi.listDirectory(resolvedToken, { page: 0, size: 500 }),
          token: resolvedToken,
        })
      );
      const hydratedCompanies = await hydrateCompanyLogos(res.companies, token);
      setCompanies(hydratedCompanies);
      setContacts(res.contacts);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load company directory.');
    } finally {
      setIsLoading(false);
    }
  }, [authenticatedUser, setAdminToken, hydrateCompanyLogos]);

  useEffect(() => {
    if (isRestoringSession) return;
    if (authenticatedUser?.role === 'admin') {
      void refreshDirectory();
    } else {
      revokeLogoBlobUrls();
      setCompanies([]);
      setContacts([]);
    }
  }, [isRestoringSession, authenticatedUser?.role, refreshDirectory, revokeLogoBlobUrls]);

  const getCompanyById = useCallback(
    (id: string) => companies.find((c) => c.id === id),
    [companies]
  );

  const getContactsByCompanyId = useCallback(
    (companyId: string) => contacts.filter((c) => c.companyId === companyId),
    [contacts]
  );

  const addCompany = useCallback(
    async (
      payload: SaveCompanyPayload,
      primaryRecruiter?: PrimaryRecruiterPayload | null,
      logoFile?: File,
      agreementFile?: File
    ) => {
      const token = await ensureAdminToken();
      let saved = await adminCompaniesApi.createCompany(token, {
        name: payload.name,
        website: payload.website,
        industry: payload.industry,
        companyType: payload.companyType,
        description: payload.description,
        yearEstablished: payload.yearEstablished,
        companySize: payload.companySize,
        address: payload.address,
        partnershipStatus: payload.partnershipStatus,
        hiringRelationshipType: payload.hiringRelationshipType,
        preferredHiringRoles: payload.preferredHiringRoles,
        hiringDepartments: payload.hiringDepartments,
        requiredSkills: payload.requiredSkills,
        partnershipNotes: payload.partnershipNotes,
        currentlyHiring: payload.currentlyHiring,
        companyStatus: payload.companyStatus,
        agreement: payload.agreement,
        isDraft: payload.isDraft,
        primaryRecruiter,
        actorName,
      });

      if (logoFile) {
        saved = await adminCompaniesApi.uploadLogo(token, saved.id, logoFile);
      }
      if (agreementFile) {
        saved = await adminCompaniesApi.uploadAgreementDocument(
          token,
          saved.id,
          agreementFile,
          actorName
        );
      }

      await refreshDirectory();
      return saved;
    },
    [actorName, ensureAdminToken, refreshDirectory]
  );

  const updateCompany = useCallback(
    async (
      companyId: string,
      payload: SaveCompanyPayload,
      primaryRecruiter?: PrimaryRecruiterPayload | null,
      logoFile?: File,
      agreementFile?: File
    ) => {
      const token = await ensureAdminToken();
      const existing = companies.find((c) => c.id === companyId);
      let saved = await adminCompaniesApi.updateCompany(token, companyId, {
        version: existing?.version,
        name: payload.name,
        website: payload.website,
        industry: payload.industry,
        companyType: payload.companyType,
        description: payload.description,
        yearEstablished: payload.yearEstablished,
        companySize: payload.companySize,
        address: payload.address,
        partnershipStatus: payload.partnershipStatus,
        hiringRelationshipType: payload.hiringRelationshipType,
        preferredHiringRoles: payload.preferredHiringRoles,
        hiringDepartments: payload.hiringDepartments,
        requiredSkills: payload.requiredSkills,
        partnershipNotes: payload.partnershipNotes,
        currentlyHiring: payload.currentlyHiring,
        companyStatus: payload.companyStatus,
        agreement: payload.agreement,
        isDraft: payload.isDraft,
        primaryRecruiter,
        actorName,
      });

      if (logoFile) {
        saved = await adminCompaniesApi.uploadLogo(token, companyId, logoFile);
      } else if (!payload.logoUrl && existing?.hasLogo) {
        saved = await adminCompaniesApi.removeLogo(token, companyId);
      }
      if (agreementFile) {
        saved = await adminCompaniesApi.uploadAgreementDocument(
          token,
          companyId,
          agreementFile,
          actorName
        );
      } else if (!payload.agreement.document && existing?.agreement.document) {
        saved = await adminCompaniesApi.removeAgreementDocument(token, companyId);
      }

      await refreshDirectory();
      return saved;
    },
    [actorName, companies, ensureAdminToken, refreshDirectory]
  );

  const setCompanyStatus = useCallback(
    async (companyId: string, status: CompanyStatus) => {
      const token = await ensureAdminToken();
      const existing = companies.find((c) => c.id === companyId);
      await adminCompaniesApi.updateCompanyStatus(token, companyId, {
        version: existing?.version,
        companyStatus: status,
        actorName,
      });
      await refreshDirectory();
    },
    [actorName, companies, ensureAdminToken, refreshDirectory]
  );

  const deleteCompany = useCallback(
    async (companyId: string) => {
      const token = await ensureAdminToken();
      await adminCompaniesApi.deleteCompany(token, companyId);
      await refreshDirectory();
    },
    [ensureAdminToken, refreshDirectory]
  );

  const updateCompanyAgreement = useCallback(
    async (companyId: string, payload: UpdateAgreementPayload, agreementFile?: File) => {
      const token = await ensureAdminToken();
      const existing = companies.find((c) => c.id === companyId);
      await adminCompaniesApi.updateAgreement(token, companyId, {
        version: existing?.version,
        status: payload.status,
        startDate: payload.startDate,
        endDate: payload.endDate,
        internalRemarks: payload.internalRemarks,
        actorName,
      });
      if (agreementFile) {
        await adminCompaniesApi.uploadAgreementDocument(token, companyId, agreementFile, actorName);
      }
      await refreshDirectory();
    },
    [actorName, companies, ensureAdminToken, refreshDirectory]
  );

  const removeCompanyAgreementDocument = useCallback(
    async (companyId: string) => {
      const token = await ensureAdminToken();
      await adminCompaniesApi.removeAgreementDocument(token, companyId);
      await refreshDirectory();
    },
    [ensureAdminToken, refreshDirectory]
  );

  const downloadAgreementDocument = useCallback(
    async (company: CompanyRecord) => {
      const doc = company.agreement.document as
        | (CompanyAgreementDocument & { hasStoredFile?: boolean; downloadUrl?: string })
        | null;
      if (doc?.hasStoredFile && doc.downloadUrl) {
        const token = await ensureAdminToken();
        const url = doc.downloadUrl.includes('?')
          ? `${doc.downloadUrl}&download=true`
          : `${doc.downloadUrl}?download=true`;
        await downloadAuthenticatedFile(url, token, doc.fileName || `${company.name}_Agreement.pdf`);
        return;
      }
      const filename = doc?.fileName
        ? doc.fileName.replace(/\.pdf$/i, '.txt')
        : `${company.name.replace(/\s+/g, '_')}_Agreement.txt`;
      const blob = new Blob([buildAgreementDownloadContent(company)], {
        type: 'text/plain;charset=utf-8',
      });
      const blobUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
    },
    [ensureAdminToken]
  );

  const fetchAgreementPreviewUrl = useCallback(
    async (company: CompanyRecord): Promise<string | null> => {
      const doc = company.agreement.document as
        | (CompanyAgreementDocument & { hasStoredFile?: boolean; downloadUrl?: string })
        | null;
      if (!doc?.hasStoredFile || !doc.downloadUrl) {
        return null;
      }
      const isPdf =
        doc.mimeType?.toLowerCase().includes('pdf') ||
        doc.fileName.toLowerCase().endsWith('.pdf');
      if (!isPdf) {
        return null;
      }
      const token = await ensureAdminToken();
      return fetchAuthenticatedBlobUrl(doc.downloadUrl, token);
    },
    [ensureAdminToken]
  );

  const addContact = useCallback(
    async (payload: SaveContactPayload) => {
      const token = await ensureAdminToken();
      const created = await adminCompaniesApi.createContact(token, {
        companyId: Number(payload.companyId),
        fullName: payload.fullName,
        designation: payload.designation,
        officialEmail: payload.officialEmail,
        mobileNumber: payload.mobileNumber,
        alternateMobile: payload.alternateMobile,
        contactType: payload.contactType,
        linkedInUrl: payload.linkedInUrl,
        internalNotes: payload.internalNotes,
        status: payload.status,
        actorName,
      });
      await refreshDirectory();
      return created;
    },
    [actorName, ensureAdminToken, refreshDirectory]
  );

  const updateContact = useCallback(
    async (contactId: string, payload: SaveContactPayload) => {
      const token = await ensureAdminToken();
      const existing = contacts.find((c) => c.id === contactId);
      await adminCompaniesApi.updateContact(token, contactId, {
        version: existing?.version,
        companyId: Number(payload.companyId),
        fullName: payload.fullName,
        designation: payload.designation,
        officialEmail: payload.officialEmail,
        mobileNumber: payload.mobileNumber,
        alternateMobile: payload.alternateMobile,
        contactType: payload.contactType,
        linkedInUrl: payload.linkedInUrl,
        internalNotes: payload.internalNotes,
        status: payload.status,
        actorName,
      });
      await refreshDirectory();
    },
    [actorName, contacts, ensureAdminToken, refreshDirectory]
  );

  const toggleContactStatus = useCallback(
    async (contactId: string) => {
      const token = await ensureAdminToken();
      await adminCompaniesApi.toggleContactStatus(token, contactId);
      await refreshDirectory();
    },
    [ensureAdminToken, refreshDirectory]
  );

  const deleteContact = useCallback(
    async (contactId: string) => {
      const token = await ensureAdminToken();
      await adminCompaniesApi.deleteContact(token, contactId);
      await refreshDirectory();
    },
    [ensureAdminToken, refreshDirectory]
  );

  const value = useMemo<AdminCompaniesContextValue>(
    () => ({
      companies,
      contacts,
      isLoading,
      error,
      refreshDirectory,
      getCompanyById,
      getContactsByCompanyId,
      addCompany,
      updateCompany,
      setCompanyStatus,
      deleteCompany,
      updateCompanyAgreement,
      removeCompanyAgreementDocument,
      downloadAgreementDocument,
      fetchAgreementPreviewUrl,
      addContact,
      updateContact,
      toggleContactStatus,
      deleteContact,
    }),
    [
      companies,
      contacts,
      isLoading,
      error,
      refreshDirectory,
      getCompanyById,
      getContactsByCompanyId,
      addCompany,
      updateCompany,
      setCompanyStatus,
      deleteCompany,
      updateCompanyAgreement,
      removeCompanyAgreementDocument,
      downloadAgreementDocument,
      fetchAgreementPreviewUrl,
      addContact,
      updateContact,
      toggleContactStatus,
      deleteContact,
    ]
  );

  return <AdminCompaniesContext.Provider value={value}>{children}</AdminCompaniesContext.Provider>;
}

export function useAdminCompanies() {
  const ctx = useContext(AdminCompaniesContext);
  if (!ctx) {
    throw new Error('useAdminCompanies must be used inside AdminCompaniesProvider');
  }
  return ctx;
}
