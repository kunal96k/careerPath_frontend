import type { AdminStudentRecord } from '../data/adminStudentsMockData';
import type {
  EducationRecord,
  ProfileAchievement,
  ProfileCertification,
  ProfileExperience,
  ProfilePersonalInfo,
  ProfileProject,
  ProfileSkill,
  SkillCategory,
  SkillProficiency,
  StudentProfileData,
} from '../data/studentProfileMockData';
import type { StudentFormValues } from './adminStudentsHelpers';

const API_BASE = ((import.meta as unknown as { env?: Record<string, string | undefined> }).env?.VITE_API_BASE_URL ?? '').replace(/\/$/, '');

export interface StudentProfileApiResponse extends StudentProfileData {
  id: number;
  version: number;
}

export interface StudentSessionApiResponse {
  token: string;
  expiresInSeconds: number;
  profile: StudentProfileApiResponse;
}

export interface AdminSessionApiResponse {
  token: string;
  expiresInSeconds: number;
  email: string;
  fullName: string;
}

export interface AdminStudentDirectoryApiResponse {
  items: Array<AdminStudentRecord & { version?: number }>;
  totalItems: number;
  totalPages: number;
  currentPage: number;
  summaryStats: {
    total: number;
    active: number;
    pendingVerification: number;
    inactive: number;
    locked?: number;
  };
  verificationStats: {
    pending: number;
    verified: number;
    rejected: number;
    underReview: number;
  };
  resumeStats: {
    totalResumes: number;
    availableResumes: number;
    missingResumes: number;
    recentlyUpdated: number;
  };
}

export class ApiError extends Error {
  status: number;
  fieldErrors?: Record<string, string>;

  constructor(message: string, status: number, fieldErrors?: Record<string, string>) {
    super(message);
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

export function buildApiUrl(path: string): string {
  if (path.startsWith('http://') || path.startsWith('https://')) {
    return path;
  }
  return `${API_BASE}${path}`;
}

async function parseError(response: Response): Promise<never> {
  let message = `Request failed (${response.status})`;
  let fieldErrors: Record<string, string> | undefined;
  try {
    const data = await response.json();
    if (data?.message) message = data.message;
    if (data?.fieldErrors) fieldErrors = data.fieldErrors;
  } catch {
    // Non-JSON error body
  }
  if (response.status === 409 && /concurrent/i.test(message)) {
    message = 'These details were just updated elsewhere. Please refresh the page and try again.';
  }
  throw new ApiError(message, response.status, fieldErrors);
}

const TRANSIENT_STATUSES = new Set([502, 503, 504]);
const TRANSIENT_BACKOFF_MS = [400, 1000];
const CSRF_COOKIE_NAME = 'XSRF-TOKEN';
const CSRF_HEADER_NAME = 'X-XSRF-TOKEN';
const MUTATING_HTTP_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);
const SAFE_PREVIEW_BLOB_MIME_TYPES = new Set([
  'application/pdf',
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/webp',
]);

let unauthorizedHandler: (() => void) | null = null;
let cachedCsrfToken: string | null = null;
let pendingCsrfFetch: Promise<string | null> | null = null;

export function registerUnauthorizedHandler(handler: (() => void) | null): void {
  unauthorizedHandler = handler;
}

export function readBrowserCookie(name: string): string | null {
  if (typeof document === 'undefined' || !document.cookie) {
    return null;
  }
  const prefix = `${name}=`;
  const parts = document.cookie.split(';');
  for (const part of parts) {
    const trimmed = part.trim();
    if (trimmed.startsWith(prefix)) {
      const value = trimmed.slice(prefix.length).trim();
      if (value) {
        try {
          return decodeURIComponent(value);
        } catch {
          return value;
        }
      }
    }
  }
  return null;
}

export async function ensureCsrfToken(): Promise<string | null> {
  if (typeof document === 'undefined') {
    return null;
  }
  const fromCookie = readBrowserCookie(CSRF_COOKIE_NAME);
  if (fromCookie) {
    cachedCsrfToken = fromCookie;
    return fromCookie;
  }
  if (cachedCsrfToken) {
    return cachedCsrfToken;
  }
  if (typeof fetch !== 'function') {
    return null;
  }
  if (!pendingCsrfFetch) {
    pendingCsrfFetch = fetch(buildApiUrl('/api/v1/auth/csrf'), {
      method: 'GET',
      credentials: 'include',
    })
      .then(async (res) => {
        const cookieToken = readBrowserCookie(CSRF_COOKIE_NAME);
        if (cookieToken) {
          cachedCsrfToken = cookieToken;
          return cookieToken;
        }
        if (res.ok) {
          const data = (await res.json().catch(() => null)) as { token?: string } | null;
          if (data?.token) {
            cachedCsrfToken = data.token;
            return data.token;
          }
        }
        return null;
      })
      .catch(() => null)
      .finally(() => {
        pendingCsrfFetch = null;
      });
  }
  return pendingCsrfFetch;
}

function syncCsrfCacheFromCookie(): void {
  const latest = readBrowserCookie(CSRF_COOKIE_NAME);
  if (latest) {
    cachedCsrfToken = latest;
  }
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function requestJson<T>(
  path: string,
  options: RequestInit & { token?: string | null } = {}
): Promise<T> {
  const { token, headers, ...rest } = options;
  const mergedHeaders = new Headers(headers);
  if (token) {
    mergedHeaders.set('Authorization', `Bearer ${token}`);
  }
  if (!(rest.body instanceof FormData) && rest.body !== undefined && !mergedHeaders.has('Content-Type')) {
    mergedHeaders.set('Content-Type', 'application/json');
  }

  const method = (rest.method || 'GET').toUpperCase();
  if (MUTATING_HTTP_METHODS.has(method) && !mergedHeaders.has(CSRF_HEADER_NAME)) {
    const csrfToken = await ensureCsrfToken();
    if (csrfToken) {
      mergedHeaders.set(CSRF_HEADER_NAME, csrfToken);
    }
  }

  const maxAttempts = method === 'GET' ? 1 + TRANSIENT_BACKOFF_MS.length : 1;

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    try {
      const response = await fetch(buildApiUrl(path), {
        credentials: 'include',
        ...rest,
        headers: mergedHeaders,
      });
      syncCsrfCacheFromCookie();

      if (TRANSIENT_STATUSES.has(response.status) && attempt < maxAttempts - 1) {
        await delay(TRANSIENT_BACKOFF_MS[attempt]);
        continue;
      }

      if (!response.ok) {
        if (response.status === 401 && token) {
          unauthorizedHandler?.();
        }
        if (response.status === 403) {
          cachedCsrfToken = null;
        }
        await parseError(response);
      }
      if (response.status === 204) {
        return undefined as T;
      }
      return (await response.json()) as T;
    } catch (err) {
      if (err instanceof ApiError || attempt >= maxAttempts - 1) {
        throw err;
      }
      await delay(TRANSIENT_BACKOFF_MS[attempt]);
    }
  }

  throw new Error('Request failed unexpectedly.');
}

export async function runWithAdminToken<T>(
  options: {
    authenticatedUser: { email: string; fullName?: string; role: string } | null;
    currentToken: string | null;
    setAdminToken: (token: string | null) => void;
  },
  fn: (token: string) => Promise<T>
): Promise<T> {
  if (options.authenticatedUser?.role !== 'admin' || !options.currentToken) {
    throw new Error('Administrator sign-in is required.');
  }

  try {
    return await fn(options.currentToken);
  } catch (err) {
    if (err instanceof ApiError && err.status === 401) {
      options.setAdminToken(null);
      unauthorizedHandler?.();
    }
    throw err;
  }
}

export async function fetchAuthenticatedBlobUrl(path: string, token: string): Promise<string> {
  const response = await fetch(buildApiUrl(path), {
    credentials: 'include',
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!response.ok) {
    await parseError(response);
  }
  const contentType = (response.headers.get('content-type') || '')
    .split(';')[0]
    .trim()
    .toLowerCase();
  const blob = await response.blob();
  const effectiveType = (blob.type || contentType).split(';')[0].trim().toLowerCase();
  if (!SAFE_PREVIEW_BLOB_MIME_TYPES.has(effectiveType)) {
    throw new Error('Unsupported or unsafe file type for inline preview.');
  }
  return URL.createObjectURL(blob);
}

/**
 * Defers revoking superseded object URLs so mounted <img> elements never hit
 * net::ERR_FILE_NOT_FOUND between state replacement, StrictMode remounts, or paint commits.
 */
export function scheduleRevokeBlobUrls(urls: string[], delayMs = 2000): void {
  if (!urls || urls.length === 0) return;
  const snapshot = [...urls];
  window.setTimeout(() => {
    for (const url of snapshot) {
      if (url && url.startsWith('blob:')) {
        URL.revokeObjectURL(url);
      }
    }
  }, delayMs);
}

export async function downloadAuthenticatedFile(
  path: string,
  token: string,
  fallbackFileName: string
): Promise<void> {
  const response = await fetch(buildApiUrl(path), {
    credentials: 'include',
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!response.ok) {
    await parseError(response);
  }
  const blob = await response.blob();
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fallbackFileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// ==================== Student My Profile API ====================

export const studentProfileApi = {
  getMyProfile(token: string) {
    return requestJson<StudentProfileApiResponse>('/api/v1/student/profile', { token });
  },

  updatePersonalInfo(token: string, personal: ProfilePersonalInfo, version?: number) {
    return requestJson<StudentProfileApiResponse>('/api/v1/student/profile/personal', {
      method: 'PUT',
      token,
      body: JSON.stringify({
        firstName: personal.firstName,
        middleName: personal.middleName,
        lastName: personal.lastName,
        isExistingTechnoKraftStudent: personal.isExistingTechnoKraftStudent,
        technoKraftCourse: personal.technoKraftCourse,
        technoKraftCompletionDate: personal.technoKraftCompletionDate,
        trainingCourse: personal.trainingCourse,
        batch: personal.batch,
        dateOfBirth: personal.dateOfBirth,
        gender: personal.gender,
        alternativeEmail: personal.alternativeEmail,
        primaryMobile: personal.primaryMobile,
        alternativeMobile: personal.alternativeMobile,
        addressLine: personal.addressLine,
        city: personal.city,
        state: personal.state,
        country: personal.country,
        pinCode: personal.pinCode,
        careerObjective: personal.careerObjective,
        preferredJobRole: personal.preferredJobRole,
        preferredJobLocation: personal.preferredJobLocation,
        employmentPreference: personal.employmentPreference,
        version: version ?? null,
      }),
    });
  },

  uploadAvatar(token: string, file: File) {
    const formData = new FormData();
    formData.append('file', file);
    return requestJson<StudentProfileApiResponse>('/api/v1/student/profile/avatar', {
      method: 'POST',
      token,
      body: formData,
    });
  },

  addEducation(token: string, record: Omit<EducationRecord, 'id'>) {
    return requestJson<StudentProfileApiResponse>('/api/v1/student/profile/education', {
      method: 'POST',
      token,
      body: JSON.stringify(record),
    });
  },

  updateEducation(token: string, id: string, record: Omit<EducationRecord, 'id'>) {
    return requestJson<StudentProfileApiResponse>(`/api/v1/student/profile/education/${id}`, {
      method: 'PUT',
      token,
      body: JSON.stringify(record),
    });
  },

  deleteEducation(token: string, id: string) {
    return requestJson<StudentProfileApiResponse>(`/api/v1/student/profile/education/${id}`, {
      method: 'DELETE',
      token,
    });
  },

  addSkill(token: string, name: string, category: SkillCategory, proficiency: SkillProficiency) {
    return requestJson<StudentProfileApiResponse>('/api/v1/student/profile/skills', {
      method: 'POST',
      token,
      body: JSON.stringify({ name, category, proficiency }),
    });
  },

  updateSkillProficiency(token: string, id: string, proficiency: SkillProficiency) {
    return requestJson<StudentProfileApiResponse>(`/api/v1/student/profile/skills/${id}`, {
      method: 'PATCH',
      token,
      body: JSON.stringify({ proficiency }),
    });
  },

  deleteSkill(token: string, id: string) {
    return requestJson<StudentProfileApiResponse>(`/api/v1/student/profile/skills/${id}`, {
      method: 'DELETE',
      token,
    });
  },

  addProject(token: string, record: Omit<ProfileProject, 'id'>) {
    return requestJson<StudentProfileApiResponse>('/api/v1/student/profile/projects', {
      method: 'POST',
      token,
      body: JSON.stringify(record),
    });
  },

  updateProject(token: string, id: string, record: Omit<ProfileProject, 'id'>) {
    return requestJson<StudentProfileApiResponse>(`/api/v1/student/profile/projects/${id}`, {
      method: 'PUT',
      token,
      body: JSON.stringify(record),
    });
  },

  deleteProject(token: string, id: string) {
    return requestJson<StudentProfileApiResponse>(`/api/v1/student/profile/projects/${id}`, {
      method: 'DELETE',
      token,
    });
  },

  addCertification(token: string, record: Omit<ProfileCertification, 'id'>) {
    return requestJson<StudentProfileApiResponse>('/api/v1/student/profile/certifications', {
      method: 'POST',
      token,
      body: JSON.stringify(record),
    });
  },

  updateCertification(token: string, id: string, record: Omit<ProfileCertification, 'id'>) {
    return requestJson<StudentProfileApiResponse>(`/api/v1/student/profile/certifications/${id}`, {
      method: 'PUT',
      token,
      body: JSON.stringify(record),
    });
  },

  uploadCertificationFile(token: string, id: string, file: File) {
    const formData = new FormData();
    formData.append('file', file);
    return requestJson<StudentProfileApiResponse>(`/api/v1/student/profile/certifications/${id}/file`, {
      method: 'POST',
      token,
      body: formData,
    });
  },

  deleteCertification(token: string, id: string) {
    return requestJson<StudentProfileApiResponse>(`/api/v1/student/profile/certifications/${id}`, {
      method: 'DELETE',
      token,
    });
  },

  addAchievement(token: string, record: Omit<ProfileAchievement, 'id'>) {
    return requestJson<StudentProfileApiResponse>('/api/v1/student/profile/achievements', {
      method: 'POST',
      token,
      body: JSON.stringify(record),
    });
  },

  updateAchievement(token: string, id: string, record: Omit<ProfileAchievement, 'id'>) {
    return requestJson<StudentProfileApiResponse>(`/api/v1/student/profile/achievements/${id}`, {
      method: 'PUT',
      token,
      body: JSON.stringify(record),
    });
  },

  deleteAchievement(token: string, id: string) {
    return requestJson<StudentProfileApiResponse>(`/api/v1/student/profile/achievements/${id}`, {
      method: 'DELETE',
      token,
    });
  },

  addExperience(token: string, record: Omit<ProfileExperience, 'id'>) {
    return requestJson<StudentProfileApiResponse>('/api/v1/student/profile/experiences', {
      method: 'POST',
      token,
      body: JSON.stringify(record),
    });
  },

  updateExperience(token: string, id: string, record: Omit<ProfileExperience, 'id'>) {
    return requestJson<StudentProfileApiResponse>(`/api/v1/student/profile/experiences/${id}`, {
      method: 'PUT',
      token,
      body: JSON.stringify(record),
    });
  },

  deleteExperience(token: string, id: string) {
    return requestJson<StudentProfileApiResponse>(`/api/v1/student/profile/experiences/${id}`, {
      method: 'DELETE',
      token,
    });
  },

  uploadResume(token: string, file: File, headline?: string, summary?: string) {
    const formData = new FormData();
    formData.append('file', file);
    if (headline) formData.append('headline', headline);
    if (summary) formData.append('summary', summary);
    return requestJson<StudentProfileApiResponse>('/api/v1/student/profile/resume', {
      method: 'POST',
      token,
      body: formData,
    });
  },

  deleteResume(token: string) {
    return requestJson<StudentProfileApiResponse>('/api/v1/student/profile/resume', {
      method: 'DELETE',
      token,
    });
  },
};

// ==================== Admin Students API ====================

export const adminStudentsApi = {
  listStudents(
    token: string,
    params: {
      page?: number;
      size?: number;
      search?: string;
      accountStatus?: string;
      lockStatus?: string;
      verificationStatus?: string;
      course?: string;
      batch?: string;
      availability?: string;
      sortBy?: string;
    } = {}
  ) {
    const query = new URLSearchParams();
    query.set('page', String(params.page ?? 0));
    query.set('size', String(params.size ?? 200));
    if (params.search?.trim()) query.set('search', params.search.trim());
    if (params.accountStatus && params.accountStatus !== 'All') {
      query.set('accountStatus', params.accountStatus);
    }
    if (params.lockStatus && params.lockStatus !== 'All') {
      query.set('lockStatus', params.lockStatus);
    }
    if (params.verificationStatus && params.verificationStatus !== 'All') {
      query.set('verificationStatus', params.verificationStatus);
    }
    if (params.course && params.course !== 'All') query.set('course', params.course);
    if (params.batch && params.batch !== 'All') query.set('batch', params.batch);
    if (params.availability && params.availability !== 'all') {
      query.set('availability', params.availability);
    }
    if (params.sortBy) query.set('sortBy', params.sortBy);
    return requestJson<AdminStudentDirectoryApiResponse>(`/api/v1/admin/students?${query.toString()}`, {
      token,
    });
  },

  previewNextId(token: string) {
    return requestJson<{ nextStudentId: string }>('/api/v1/admin/students/next-id', { token });
  },

  getStudent(token: string, id: string) {
    return requestJson<AdminStudentRecord & { version?: number }>(
      `/api/v1/admin/students/${encodeURIComponent(id)}`,
      { token }
    );
  },

  createStudent(token: string, values: StudentFormValues) {
    return requestJson<AdminStudentRecord & { version?: number }>('/api/v1/admin/students', {
      method: 'POST',
      token,
      body: JSON.stringify(values),
    });
  },

  updateStudent(token: string, id: string, values: StudentFormValues, version?: number) {
    return requestJson<AdminStudentRecord & { version?: number }>(`/api/v1/admin/students/${id}`, {
      method: 'PUT',
      token,
      body: JSON.stringify({ ...values, version: version ?? null }),
    });
  },

  updateStudentProfile(
    token: string,
    id: string,
    payload: {
      firstName?: string;
      middleName?: string;
      lastName?: string;
      dob: string;
      gender: string;
      email: string;
      alternateEmail?: string;
      mobile: string;
      alternateMobile: string;
      address: string;
      city: string;
      state: string;
      pinCode: string;
      country: string;
      isExistingTechnoKraftStudent: boolean;
      course: string;
      completionDate?: string;
      batch: string;
      careerObjective?: string;
      preferredJobRole?: string;
      preferredJobLocation?: string;
      employmentPreference?: string;
      skills: {
        technical: string[];
        languages: string[];
        frameworksAndTools: string[];
        other: string[];
      };
    },
    version?: number
  ) {
    return requestJson<AdminStudentRecord & { version?: number }>(
      `/api/v1/admin/students/${id}/profile`,
      {
        method: 'PUT',
        token,
        body: JSON.stringify({ ...payload, version: version ?? null }),
      }
    );
  },

  uploadAvatar(token: string, id: string, file: File) {
    const formData = new FormData();
    formData.append('file', file);
    return requestJson<AdminStudentRecord & { version?: number }>(
      `/api/v1/admin/students/${id}/avatar`,
      {
        method: 'POST',
        token,
        body: formData,
      }
    );
  },

  toggleStatus(token: string, id: string) {
    return requestJson<AdminStudentRecord & { version?: number }>(
      `/api/v1/admin/students/${id}/toggle-status`,
      {
        method: 'PATCH',
        token,
      }
    );
  },

  lockAccount(token: string, id: string, reason?: string) {
    return requestJson<AdminStudentRecord & { version?: number }>(
      `/api/v1/admin/students/${encodeURIComponent(id)}/lock`,
      {
        method: 'POST',
        token,
        body: JSON.stringify(reason ? { reason } : {}),
      }
    );
  },

  unlockAccount(token: string, id: string) {
    return requestJson<AdminStudentRecord & { version?: number }>(
      `/api/v1/admin/students/${encodeURIComponent(id)}/unlock`,
      {
        method: 'POST',
        token,
      }
    );
  },

  resetPassword(
    token: string,
    id: string,
    payload: { newPassword: string; confirmPassword: string; unlockAccount?: boolean }
  ) {
    return requestJson<AdminStudentRecord & { version?: number }>(
      `/api/v1/admin/students/${encodeURIComponent(id)}/reset-password`,
      {
        method: 'POST',
        token,
        body: JSON.stringify(payload),
      }
    );
  },

  updateStatuses(
    token: string,
    id: string,
    updates: { accountStatus?: string; verificationStatus?: string; remarks?: string; actor?: string }
  ) {
    return requestJson<AdminStudentRecord & { version?: number }>(
      `/api/v1/admin/students/${id}/status`,
      {
        method: 'PATCH',
        token,
        body: JSON.stringify(updates),
      }
    );
  },

  approveVerification(token: string, id: string, remarks?: string, actor?: string) {
    return requestJson<AdminStudentRecord & { version?: number }>(
      `/api/v1/admin/students/${id}/verification/approve`,
      {
        method: 'POST',
        token,
        body: JSON.stringify({ remarks, actor }),
      }
    );
  },

  rejectVerification(token: string, id: string, reason: string, remarks?: string, actor?: string) {
    return requestJson<AdminStudentRecord & { version?: number }>(
      `/api/v1/admin/students/${id}/verification/reject`,
      {
        method: 'POST',
        token,
        body: JSON.stringify({ reason, remarks, actor }),
      }
    );
  },

  requestVerificationInfo(
    token: string,
    id: string,
    infoNote: string,
    remarks?: string,
    actor?: string
  ) {
    return requestJson<AdminStudentRecord & { version?: number }>(
      `/api/v1/admin/students/${id}/verification/request-info`,
      {
        method: 'POST',
        token,
        body: JSON.stringify({ infoNote, remarks, actor }),
      }
    );
  },

  saveVerificationRemarks(token: string, id: string, remarks: string, actor?: string) {
    return requestJson<AdminStudentRecord & { version?: number }>(
      `/api/v1/admin/students/${id}/verification/remarks`,
      {
        method: 'POST',
        token,
        body: JSON.stringify({ remarks, actor }),
      }
    );
  },

  uploadOrReplaceResume(token: string, id: string, file: File, note?: string) {
    const formData = new FormData();
    formData.append('file', file);
    if (note) formData.append('note', note);
    return requestJson<AdminStudentRecord & { version?: number }>(
      `/api/v1/admin/students/${id}/resume`,
      {
        method: 'POST',
        token,
        body: formData,
      }
    );
  },

  deleteStudent(token: string, id: string) {
    return requestJson<void>(`/api/v1/admin/students/${id}`, {
      method: 'DELETE',
      token,
    });
  },
};
