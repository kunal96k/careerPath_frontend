import type {
  AgreementStatus,
  CompanyAddress,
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
import { requestJson } from './studentApi';
import type { PagedApiResponse } from './adminDashboardApi';

export interface CompanyAgreementDocumentApiDto extends CompanyAgreementDocument {
  hasStoredFile?: boolean;
  downloadUrl?: string;
}

export interface CompanyRecordApiDto extends CompanyRecord {
  version?: number;
  hasLogo?: boolean;
  agreement: {
    status: AgreementStatus;
    startDate: string;
    endDate: string;
    document: CompanyAgreementDocumentApiDto | null;
    internalRemarks: string;
  };
}

export interface CompanyContactApiDto extends CompanyContactRecord {
  version?: number;
}

export interface CompanyDirectoryApiResponse {
  companies: CompanyRecordApiDto[];
  contacts: CompanyContactApiDto[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export interface SaveCompanyApiRequest {
  version?: number;
  name: string;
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
  agreement: {
    status: AgreementStatus;
    startDate: string;
    endDate: string;
    document: CompanyAgreementDocument | null;
    internalRemarks: string;
  };
  isDraft?: boolean;
  primaryRecruiter?: {
    fullName: string;
    designation: string;
    officialEmail: string;
    mobileNumber: string;
    alternateMobile: string;
  } | null;
  actorName?: string;
}

export interface SaveContactApiRequest {
  version?: number;
  companyId: number;
  fullName: string;
  designation: string;
  officialEmail: string;
  mobileNumber: string;
  alternateMobile: string;
  contactType: CompanyContactType;
  linkedInUrl: string;
  internalNotes: string;
  status: CompanyContactStatus;
  actorName?: string;
}

export const adminCompaniesApi = {
  listDirectory(
    token: string,
    params: {
      search?: string;
      companyStatus?: string;
      partnershipStatus?: string;
      agreementStatus?: string;
      industry?: string;
      page?: number;
      size?: number;
    } = {}
  ) {
    const query = new URLSearchParams();
    if (params.search?.trim()) query.set('search', params.search.trim());
    if (params.companyStatus && params.companyStatus !== 'All') {
      query.set('companyStatus', params.companyStatus);
    }
    if (params.partnershipStatus && params.partnershipStatus !== 'All') {
      query.set('partnershipStatus', params.partnershipStatus);
    }
    if (params.agreementStatus && params.agreementStatus !== 'All') {
      query.set('agreementStatus', params.agreementStatus);
    }
    if (params.industry && params.industry !== 'All') {
      query.set('industry', params.industry);
    }
    query.set('page', String(params.page ?? 0));
    query.set('size', String(params.size ?? 500));
    return requestJson<CompanyDirectoryApiResponse>(`/api/v1/admin/companies?${query.toString()}`, {
      token,
    });
  },

  getCompany(token: string, companyId: string) {
    return requestJson<CompanyRecordApiDto>(`/api/v1/admin/companies/${companyId}`, { token });
  },

  createCompany(token: string, body: SaveCompanyApiRequest) {
    return requestJson<CompanyRecordApiDto>('/api/v1/admin/companies', {
      method: 'POST',
      token,
      body: JSON.stringify(body),
    });
  },

  updateCompany(token: string, companyId: string, body: SaveCompanyApiRequest) {
    return requestJson<CompanyRecordApiDto>(`/api/v1/admin/companies/${companyId}`, {
      method: 'PUT',
      token,
      body: JSON.stringify(body),
    });
  },

  updateCompanyStatus(
    token: string,
    companyId: string,
    body: { version?: number; companyStatus: CompanyStatus; actorName?: string }
  ) {
    return requestJson<CompanyRecordApiDto>(`/api/v1/admin/companies/${companyId}/status`, {
      method: 'PATCH',
      token,
      body: JSON.stringify(body),
    });
  },

  deleteCompany(token: string, companyId: string) {
    return requestJson<{ deleted: boolean; id: string }>(`/api/v1/admin/companies/${companyId}`, {
      method: 'DELETE',
      token,
    });
  },

  uploadLogo(token: string, companyId: string, file: File) {
    const formData = new FormData();
    formData.append('file', file);
    return requestJson<CompanyRecordApiDto>(`/api/v1/admin/companies/${companyId}/logo`, {
      method: 'POST',
      token,
      body: formData,
    });
  },

  removeLogo(token: string, companyId: string) {
    return requestJson<CompanyRecordApiDto>(`/api/v1/admin/companies/${companyId}/logo`, {
      method: 'DELETE',
      token,
    });
  },

  updateAgreement(
    token: string,
    companyId: string,
    body: {
      version?: number;
      status: AgreementStatus;
      startDate: string;
      endDate: string;
      internalRemarks: string;
      actorName?: string;
    }
  ) {
    return requestJson<CompanyRecordApiDto>(`/api/v1/admin/companies/${companyId}/agreement`, {
      method: 'PUT',
      token,
      body: JSON.stringify(body),
    });
  },

  uploadAgreementDocument(token: string, companyId: string, file: File, uploadedBy?: string) {
    const formData = new FormData();
    formData.append('file', file);
    if (uploadedBy) {
      formData.append('uploadedBy', uploadedBy);
    }
    return requestJson<CompanyRecordApiDto>(`/api/v1/admin/companies/${companyId}/agreement/file`, {
      method: 'POST',
      token,
      body: formData,
    });
  },

  removeAgreementDocument(token: string, companyId: string) {
    return requestJson<CompanyRecordApiDto>(`/api/v1/admin/companies/${companyId}/agreement/file`, {
      method: 'DELETE',
      token,
    });
  },

  listContacts(token: string) {
    return requestJson<CompanyContactApiDto[]>('/api/v1/admin/companies/contacts', { token });
  },

  listContactsPaged(
    token: string,
    params: {
      search?: string;
      status?: string;
      contactType?: string;
      companyId?: string;
      page?: number;
      size?: number;
    } = {}
  ) {
    const query = new URLSearchParams();
    if (params.search?.trim()) query.set('search', params.search.trim());
    if (params.status && params.status !== 'All') query.set('status', params.status);
    if (params.contactType && params.contactType !== 'All') {
      query.set('contactType', params.contactType);
    }
    if (params.companyId && params.companyId !== 'All') query.set('companyId', params.companyId);
    query.set('page', String(params.page ?? 0));
    query.set('size', String(params.size ?? 15));
    return requestJson<PagedApiResponse<CompanyContactApiDto>>(
      `/api/v1/admin/companies/contacts/paged?${query.toString()}`,
      { token }
    );
  },

  createContact(token: string, body: SaveContactApiRequest) {
    return requestJson<CompanyContactApiDto>('/api/v1/admin/companies/contacts', {
      method: 'POST',
      token,
      body: JSON.stringify(body),
    });
  },

  updateContact(token: string, contactId: string, body: SaveContactApiRequest) {
    return requestJson<CompanyContactApiDto>(`/api/v1/admin/companies/contacts/${contactId}`, {
      method: 'PUT',
      token,
      body: JSON.stringify(body),
    });
  },

  toggleContactStatus(token: string, contactId: string) {
    return requestJson<CompanyContactApiDto>(
      `/api/v1/admin/companies/contacts/${contactId}/status`,
      {
        method: 'PATCH',
        token,
      }
    );
  },

  deleteContact(token: string, contactId: string) {
    return requestJson<{ deleted: boolean; id: string }>(
      `/api/v1/admin/companies/contacts/${contactId}`,
      {
        method: 'DELETE',
        token,
      }
    );
  },
};
