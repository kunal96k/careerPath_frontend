import type {
  AdminJobRecord,
  AdminJobStatus,
  JobEmploymentType,
  JobExperienceLevel,
  JobSalaryPeriod,
  JobSalaryType,
  JobSalaryVisibility,
  JobVisibilityScope,
  JobWorkMode,
} from '../data/adminJobsMockData';
import { requestJson } from './studentApi';

export interface AdminJobApiDto extends AdminJobRecord {
  version?: number;
}

export interface JobDirectoryApiResponse {
  items: AdminJobApiDto[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export interface SaveJobApiRequest {
  version?: number;
  title: string;
  companyId: number;
  department: string;
  category: string;
  employmentType: JobEmploymentType;
  workMode: JobWorkMode;
  openPositions: number;
  location: string;
  summary: string;
  description: string;
  responsibilities: string[];
  requiredSkills: string[];
  preferredSkills: string[];
  requiredQualifications: string;
  educationalRequirements: string;
  experienceLevel: JobExperienceLevel;
  experienceRequirements: string;
  salaryType: JobSalaryType;
  salaryMin: string;
  salaryMax: string;
  salaryPeriod: JobSalaryPeriod;
  salaryVisibility: JobSalaryVisibility;
  benefits: string[];
  additionalCompensation: string;
  eligibleCourses: string[];
  eligibleBatches: string[];
  minimumQualification: string;
  minimumScore: string;
  maxBacklogs: string;
  additionalEligibilityInstructions: string;
  applicationStartDate: string;
  applicationDeadline: string;
  selectionProcess: string[];
  requiredDocuments: string[];
  applicationInstructions: string;
  applicationContact: string;
  externalApplicationUrl: string;
  status: AdminJobStatus;
  featured: boolean;
  visibility: JobVisibilityScope;
  applicationsEnabled: boolean;
  actorName?: string;
}

export const adminJobsApi = {
  listJobs(
    token: string,
    params: {
      search?: string;
      status?: string;
      companyId?: string;
      employmentType?: string;
      workMode?: string;
      page?: number;
      size?: number;
    } = {}
  ) {
    const query = new URLSearchParams();
    if (params.search?.trim()) query.set('search', params.search.trim());
    if (params.status && params.status !== 'All') query.set('status', params.status);
    if (params.companyId && params.companyId !== 'All') query.set('companyId', params.companyId);
    if (params.employmentType && params.employmentType !== 'All') {
      query.set('employmentType', params.employmentType);
    }
    if (params.workMode && params.workMode !== 'All') query.set('workMode', params.workMode);
    query.set('page', String(params.page ?? 0));
    query.set('size', String(params.size ?? 500));
    return requestJson<JobDirectoryApiResponse>(`/api/v1/admin/jobs?${query.toString()}`, {
      token,
    });
  },

  listAssignableJobs(
    token: string,
    params: {
      studentId?: string | number;
      search?: string;
      onlyPublished?: boolean;
      page?: number;
      size?: number;
    } = {}
  ) {
    const query = new URLSearchParams();
    if (params.studentId !== undefined && params.studentId !== '') {
      query.set('studentId', String(params.studentId));
    }
    if (params.search?.trim()) query.set('search', params.search.trim());
    query.set('onlyPublished', String(params.onlyPublished ?? true));
    query.set('page', String(params.page ?? 0));
    query.set('size', String(params.size ?? 15));
    return requestJson<JobDirectoryApiResponse>(
      `/api/v1/admin/jobs/assignable?${query.toString()}`,
      { token }
    );
  },

  getJob(token: string, jobId: string) {
    return requestJson<AdminJobApiDto>(`/api/v1/admin/jobs/${jobId}`, { token });
  },

  createJob(token: string, body: SaveJobApiRequest) {
    return requestJson<AdminJobApiDto>('/api/v1/admin/jobs', {
      method: 'POST',
      token,
      body: JSON.stringify(body),
    });
  },

  updateJob(token: string, jobId: string, body: SaveJobApiRequest) {
    return requestJson<AdminJobApiDto>(`/api/v1/admin/jobs/${jobId}`, {
      method: 'PUT',
      token,
      body: JSON.stringify(body),
    });
  },

  publishJob(token: string, jobId: string, version?: number) {
    return requestJson<AdminJobApiDto>(`/api/v1/admin/jobs/${jobId}/publish`, {
      method: 'PATCH',
      token,
      body: JSON.stringify({ version }),
    });
  },

  pauseJob(token: string, jobId: string, version?: number) {
    return requestJson<AdminJobApiDto>(`/api/v1/admin/jobs/${jobId}/pause`, {
      method: 'PATCH',
      token,
      body: JSON.stringify({ version }),
    });
  },

  closeJob(token: string, jobId: string, version?: number) {
    return requestJson<AdminJobApiDto>(`/api/v1/admin/jobs/${jobId}/close`, {
      method: 'PATCH',
      token,
      body: JSON.stringify({ version }),
    });
  },

  reopenJob(token: string, jobId: string, newDeadline: string, version?: number) {
    return requestJson<AdminJobApiDto>(`/api/v1/admin/jobs/${jobId}/reopen`, {
      method: 'PATCH',
      token,
      body: JSON.stringify({ version, newDeadline }),
    });
  },

  archiveJob(token: string, jobId: string, version?: number) {
    return requestJson<AdminJobApiDto>(`/api/v1/admin/jobs/${jobId}/archive`, {
      method: 'PATCH',
      token,
      body: JSON.stringify({ version }),
    });
  },

  duplicateJob(token: string, jobId: string, actorName?: string) {
    return requestJson<AdminJobApiDto>(`/api/v1/admin/jobs/${jobId}/duplicate`, {
      method: 'POST',
      token,
      body: JSON.stringify({ actorName }),
    });
  },

  deleteJob(token: string, jobId: string) {
    return requestJson<{ deleted: boolean; id: string }>(`/api/v1/admin/jobs/${jobId}`, {
      method: 'DELETE',
      token,
    });
  },
};
