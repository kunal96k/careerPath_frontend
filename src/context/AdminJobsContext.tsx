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
  AdminJobStatus,
  JobEmploymentType,
  JobExperienceLevel,
  JobSalaryPeriod,
  JobSalaryType,
  JobSalaryVisibility,
  JobVisibilityScope,
  JobWorkMode,
} from '../data/adminJobsMockData';
import { adminJobsApi, type AdminJobApiDto, type SaveJobApiRequest } from '../utils/jobApi';
import { runWithAdminToken } from '../utils/studentApi';
import { useAuth } from './AuthContext';

export interface SaveJobPayload {
  title: string;
  companyId: string;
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
}

interface AdminJobsContextValue {
  jobs: AdminJobApiDto[];
  isLoading: boolean;
  error: string | null;
  refreshJobs: () => Promise<void>;
  getJobById: (id: string) => AdminJobApiDto | undefined;
  createJob: (payload: SaveJobPayload) => Promise<AdminJobApiDto>;
  updateJob: (jobId: string, payload: SaveJobPayload) => Promise<AdminJobApiDto>;
  publishJob: (jobId: string) => Promise<void>;
  pauseJob: (jobId: string) => Promise<void>;
  closeJob: (jobId: string) => Promise<void>;
  reopenJob: (jobId: string, newDeadline: string) => Promise<void>;
  archiveJob: (jobId: string) => Promise<void>;
  duplicateJob: (jobId: string) => Promise<AdminJobApiDto | null>;
  deleteJob: (jobId: string) => Promise<void>;
}

const AdminJobsContext = createHmrSafeContext<AdminJobsContextValue | undefined>(
  'AdminJobsContext',
  undefined
);

function toApiRequest(
  payload: SaveJobPayload,
  actorName: string,
  version?: number
): SaveJobApiRequest {
  return {
    version,
    title: payload.title,
    companyId: Number(payload.companyId),
    department: payload.department,
    category: payload.category,
    employmentType: payload.employmentType,
    workMode: payload.workMode,
    openPositions: Math.max(1, payload.openPositions),
    location: payload.location,
    summary: payload.summary,
    description: payload.description,
    responsibilities: payload.responsibilities,
    requiredSkills: payload.requiredSkills,
    preferredSkills: payload.preferredSkills,
    requiredQualifications: payload.requiredQualifications,
    educationalRequirements: payload.educationalRequirements,
    experienceLevel: payload.experienceLevel,
    experienceRequirements: payload.experienceRequirements,
    salaryType: payload.salaryType,
    salaryMin: payload.salaryMin.trim(),
    salaryMax: payload.salaryMax.trim(),
    salaryPeriod: payload.salaryPeriod,
    salaryVisibility: payload.salaryVisibility,
    benefits: payload.benefits,
    additionalCompensation: payload.additionalCompensation,
    eligibleCourses: payload.eligibleCourses,
    eligibleBatches: payload.eligibleBatches,
    minimumQualification: payload.minimumQualification,
    minimumScore: payload.minimumScore,
    maxBacklogs: payload.maxBacklogs,
    additionalEligibilityInstructions: payload.additionalEligibilityInstructions,
    applicationStartDate: payload.applicationStartDate,
    applicationDeadline: payload.applicationDeadline,
    selectionProcess: payload.selectionProcess,
    requiredDocuments: payload.requiredDocuments,
    applicationInstructions: payload.applicationInstructions,
    applicationContact: payload.applicationContact,
    externalApplicationUrl: payload.externalApplicationUrl.trim(),
    status: payload.status,
    featured: payload.featured,
    visibility: payload.visibility,
    applicationsEnabled: payload.applicationsEnabled,
    actorName,
  };
}

export function AdminJobsProvider({ children }: { children: React.ReactNode }) {
  const { authenticatedUser, adminToken, setAdminToken, isRestoringSession } = useAuth();
  const [jobs, setJobs] = useState<AdminJobApiDto[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const adminTokenRef = useRef<string | null>(adminToken);
  adminTokenRef.current = adminToken;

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

  const refreshJobs = useCallback(async () => {
    if (authenticatedUser?.role !== 'admin') {
      setJobs([]);
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      const res = await runWithAdminToken(
        {
          authenticatedUser,
          currentToken: adminTokenRef.current,
          setAdminToken,
        },
        (token) => adminJobsApi.listJobs(token, { page: 0, size: 500 })
      );
      setJobs(res.items);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load job postings.');
    } finally {
      setIsLoading(false);
    }
  }, [authenticatedUser, setAdminToken]);

  useEffect(() => {
    if (isRestoringSession) return;
    if (authenticatedUser?.role === 'admin') {
      void refreshJobs();
    } else {
      setJobs([]);
    }
  }, [isRestoringSession, authenticatedUser?.role, refreshJobs]);

  const getJobById = useCallback(
    (id: string) => jobs.find((j) => j.id === id),
    [jobs]
  );

  const createJob = useCallback(
    async (payload: SaveJobPayload) => {
      const token = await ensureAdminToken();
      const created = await adminJobsApi.createJob(token, toApiRequest(payload, actorName));
      await refreshJobs();
      return created;
    },
    [actorName, ensureAdminToken, refreshJobs]
  );

  const updateJob = useCallback(
    async (jobId: string, payload: SaveJobPayload) => {
      const token = await ensureAdminToken();
      const existing = jobs.find((j) => j.id === jobId);
      const updated = await adminJobsApi.updateJob(
        token,
        jobId,
        toApiRequest(payload, actorName, existing?.version)
      );
      await refreshJobs();
      return updated;
    },
    [actorName, ensureAdminToken, jobs, refreshJobs]
  );

  const publishJob = useCallback(
    async (jobId: string) => {
      const token = await ensureAdminToken();
      const existing = jobs.find((j) => j.id === jobId);
      await adminJobsApi.publishJob(token, jobId, existing?.version);
      await refreshJobs();
    },
    [ensureAdminToken, jobs, refreshJobs]
  );

  const pauseJob = useCallback(
    async (jobId: string) => {
      const token = await ensureAdminToken();
      const existing = jobs.find((j) => j.id === jobId);
      await adminJobsApi.pauseJob(token, jobId, existing?.version);
      await refreshJobs();
    },
    [ensureAdminToken, jobs, refreshJobs]
  );

  const closeJob = useCallback(
    async (jobId: string) => {
      const token = await ensureAdminToken();
      const existing = jobs.find((j) => j.id === jobId);
      await adminJobsApi.closeJob(token, jobId, existing?.version);
      await refreshJobs();
    },
    [ensureAdminToken, jobs, refreshJobs]
  );

  const reopenJob = useCallback(
    async (jobId: string, newDeadline: string) => {
      const token = await ensureAdminToken();
      const existing = jobs.find((j) => j.id === jobId);
      await adminJobsApi.reopenJob(token, jobId, newDeadline, existing?.version);
      await refreshJobs();
    },
    [ensureAdminToken, jobs, refreshJobs]
  );

  const archiveJob = useCallback(
    async (jobId: string) => {
      const token = await ensureAdminToken();
      const existing = jobs.find((j) => j.id === jobId);
      await adminJobsApi.archiveJob(token, jobId, existing?.version);
      await refreshJobs();
    },
    [ensureAdminToken, jobs, refreshJobs]
  );

  const duplicateJob = useCallback(
    async (jobId: string) => {
      const token = await ensureAdminToken();
      const copy = await adminJobsApi.duplicateJob(token, jobId, actorName);
      await refreshJobs();
      return copy;
    },
    [actorName, ensureAdminToken, refreshJobs]
  );

  const deleteJob = useCallback(
    async (jobId: string) => {
      const token = await ensureAdminToken();
      await adminJobsApi.deleteJob(token, jobId);
      await refreshJobs();
    },
    [ensureAdminToken, refreshJobs]
  );

  const value = useMemo<AdminJobsContextValue>(
    () => ({
      jobs,
      isLoading,
      error,
      refreshJobs,
      getJobById,
      createJob,
      updateJob,
      publishJob,
      pauseJob,
      closeJob,
      reopenJob,
      archiveJob,
      duplicateJob,
      deleteJob,
    }),
    [
      jobs,
      isLoading,
      error,
      refreshJobs,
      getJobById,
      createJob,
      updateJob,
      publishJob,
      pauseJob,
      closeJob,
      reopenJob,
      archiveJob,
      duplicateJob,
      deleteJob,
    ]
  );

  return <AdminJobsContext.Provider value={value}>{children}</AdminJobsContext.Provider>;
}

export function useAdminJobs() {
  const ctx = useContext(AdminJobsContext);
  if (!ctx) {
    throw new Error('useAdminJobs must be used within AdminJobsProvider');
  }
  return ctx;
}
