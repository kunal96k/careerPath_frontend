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
  EducationRecord,
  ProfileAchievement,
  ProfileCertification,
  ProfileExperience,
  ProfilePersonalInfo,
  ProfileProject,
  ProfileResumeData,
  SkillCategory,
  SkillProficiency,
  StudentProfileData,
} from '../data/studentProfileMockData';
import {
  downloadAuthenticatedFile,
  fetchAuthenticatedBlobUrl,
  scheduleRevokeBlobUrls,
  studentProfileApi,
  type StudentProfileApiResponse,
} from '../utils/studentApi';
import {
  calculateProfileCompletion,
  type ProfileCompletionSummary,
} from '../utils/profileHelpers';
import { useAuth, type PendingStudentSignup } from './AuthContext';

export interface StudentProfileContextValue {
  profile: StudentProfileData;
  completion: ProfileCompletionSummary;
  isLoading: boolean;
  isSaving: boolean;
  error: string | null;
  isAuthenticated: boolean;
  refreshProfile: () => Promise<void>;
  initializeFromSignup: (signup: PendingStudentSignup) => Promise<void>;
  updatePersonalInfo: (next: ProfilePersonalInfo) => Promise<void>;
  updateAvatarUrl: (avatarUrl: string) => void;
  uploadAvatarFile: (file: File) => Promise<void>;
  addEducation: (record: Omit<EducationRecord, 'id'>) => Promise<void>;
  updateEducation: (id: string, record: Omit<EducationRecord, 'id'>) => Promise<void>;
  deleteEducation: (id: string) => Promise<void>;
  addSkill: (
    name: string,
    category: SkillCategory,
    proficiency: SkillProficiency
  ) => Promise<boolean>;
  updateSkillProficiency: (id: string, proficiency: SkillProficiency) => Promise<void>;
  removeSkill: (id: string) => Promise<void>;
  addProject: (record: Omit<ProfileProject, 'id'>) => Promise<void>;
  updateProject: (id: string, record: Omit<ProfileProject, 'id'>) => Promise<void>;
  deleteProject: (id: string) => Promise<void>;
  addCertification: (
    record: Omit<ProfileCertification, 'id'> & { certificateFile?: File }
  ) => Promise<void>;
  updateCertification: (
    id: string,
    record: Omit<ProfileCertification, 'id'> & { certificateFile?: File }
  ) => Promise<void>;
  deleteCertification: (id: string) => Promise<void>;
  downloadCertificationFile: (cert: ProfileCertification) => Promise<void>;
  addAchievement: (record: Omit<ProfileAchievement, 'id'>) => Promise<void>;
  updateAchievement: (id: string, record: Omit<ProfileAchievement, 'id'>) => Promise<void>;
  deleteAchievement: (id: string) => Promise<void>;
  addExperience: (record: Omit<ProfileExperience, 'id'>) => Promise<void>;
  updateExperience: (id: string, record: Omit<ProfileExperience, 'id'>) => Promise<void>;
  deleteExperience: (id: string) => Promise<void>;
  uploadResume: (resume: ProfileResumeData) => void;
  uploadResumeFile: (file: File, headline?: string, summary?: string) => Promise<void>;
  downloadResumeFile: () => Promise<void>;
  deleteResume: () => Promise<void>;
}

const StudentProfileContext = createHmrSafeContext<StudentProfileContextValue | null>(
  'StudentProfileContext',
  null
);

function createEmptyProfile(): StudentProfileData {
  return {
    personal: {
      firstName: '',
      middleName: '',
      lastName: '',
      fullName: '',
      studentId: '',
      isExistingTechnoKraftStudent: false,
      technoKraftCourse: '',
      technoKraftCompletionDate: '',
      trainingCourse: '',
      batch: '',
      profileStatus: 'Profile Incomplete',
      avatarUrl: '',
      dateOfBirth: '',
      gender: 'Prefer not to say',
      registeredEmail: '',
      alternativeEmail: '',
      primaryMobile: '',
      alternativeMobile: '',
      addressLine: '',
      city: '',
      state: '',
      country: '',
      pinCode: '',
      careerObjective: '',
      preferredJobRole: '',
      preferredJobLocation: '',
      employmentPreference: 'Full-time',
      verificationStatus: 'Pending',
      rejectionReason: null,
      requestedInfoNote: null,
    },
    education: [],
    skills: [],
    projects: [],
    certifications: [],
    achievements: [],
    experiences: [],
    resume: null,
  };
}

export function StudentProfileProvider({ children }: { children: React.ReactNode }) {
  const { authenticatedUser, studentToken } = useAuth();
  const [profile, setProfile] = useState<StudentProfileData>(createEmptyProfile);
  const [profileVersion, setProfileVersion] = useState<number | undefined>(undefined);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const objectUrlsRef = useRef<string[]>([]);

  const revokeObjectUrls = useCallback(() => {
    const previous = objectUrlsRef.current;
    objectUrlsRef.current = [];
    scheduleRevokeBlobUrls(previous);
  }, []);

  useEffect(() => () => revokeObjectUrls(), [revokeObjectUrls]);

  const applyServerResponse = useCallback(
    async (res: StudentProfileApiResponse, activeToken: string) => {
      const previousUrls = objectUrlsRef.current;
      const nextUrls: string[] = [];

      let resolvedAvatarUrl = '';
      if (res.personal.avatarUrl) {
        try {
          resolvedAvatarUrl = await fetchAuthenticatedBlobUrl(res.personal.avatarUrl, activeToken);
          nextUrls.push(resolvedAvatarUrl);
        } catch {
          resolvedAvatarUrl = '';
        }
      }

      let resolvedResume: ProfileResumeData | null = res.resume ?? null;
      if (res.resume && (res.resume as { previewUrl?: string }).previewUrl) {
        const previewPath = (res.resume as { previewUrl?: string }).previewUrl!;
        try {
          const objectUrl = await fetchAuthenticatedBlobUrl(previewPath, activeToken);
          nextUrls.push(objectUrl);
          resolvedResume = { ...res.resume, objectUrl };
        } catch {
          resolvedResume = res.resume;
        }
      }

      objectUrlsRef.current = nextUrls;
      setProfileVersion(res.version);
      setProfile({
        personal: {
          ...res.personal,
          avatarUrl: resolvedAvatarUrl,
        },
        education: res.education ?? [],
        skills: res.skills ?? [],
        projects: res.projects ?? [],
        certifications: res.certifications ?? [],
        achievements: res.achievements ?? [],
        experiences: res.experiences ?? [],
        resume: resolvedResume,
      });
      scheduleRevokeBlobUrls(previousUrls);
    },
    []
  );

  const ensureToken = useCallback(async (): Promise<string> => {
    if (studentToken && authenticatedUser?.role === 'student') {
      return studentToken;
    }
    throw new Error('Please sign in with your account to manage your profile.');
  }, [studentToken, authenticatedUser]);

  const refreshProfile = useCallback(async () => {
    if (authenticatedUser?.role !== 'student' || !studentToken) {
      setProfile(createEmptyProfile());
      setProfileVersion(undefined);
      setError(null);
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      const data = await studentProfileApi.getMyProfile(studentToken);
      await applyServerResponse(data, studentToken);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load student profile.');
    } finally {
      setIsLoading(false);
    }
  }, [authenticatedUser, studentToken, applyServerResponse]);

  useEffect(() => {
    void refreshProfile();
  }, [refreshProfile]);

  const initializeFromSignup = useCallback(
    async (_signup: PendingStudentSignup) => {
      await refreshProfile();
    },
    [refreshProfile]
  );

  const runMutation = useCallback(
    async (fn: (token: string) => Promise<StudentProfileApiResponse>) => {
      setIsSaving(true);
      setError(null);
      try {
        const token = await ensureToken();
        const updated = await fn(token);
        await applyServerResponse(updated, token);
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Unable to save profile changes.';
        setError(message);
        throw err;
      } finally {
        setIsSaving(false);
      }
    },
    [ensureToken, applyServerResponse]
  );

  const updatePersonalInfo = useCallback(
    async (next: ProfilePersonalInfo) => {
      await runMutation((token) => studentProfileApi.updatePersonalInfo(token, next, profileVersion));
    },
    [runMutation, profileVersion]
  );

  const updateAvatarUrl = useCallback((avatarUrl: string) => {
    setProfile((prev) => ({
      ...prev,
      personal: { ...prev.personal, avatarUrl },
    }));
  }, []);

  const uploadAvatarFile = useCallback(
    async (file: File) => {
      await runMutation((token) => studentProfileApi.uploadAvatar(token, file));
    },
    [runMutation]
  );

  const addEducation = useCallback(
    async (record: Omit<EducationRecord, 'id'>) => {
      await runMutation((token) => studentProfileApi.addEducation(token, record));
    },
    [runMutation]
  );

  const updateEducation = useCallback(
    async (id: string, record: Omit<EducationRecord, 'id'>) => {
      await runMutation((token) => studentProfileApi.updateEducation(token, id, record));
    },
    [runMutation]
  );

  const deleteEducation = useCallback(
    async (id: string) => {
      await runMutation((token) => studentProfileApi.deleteEducation(token, id));
    },
    [runMutation]
  );

  const addSkill = useCallback(
    async (name: string, category: SkillCategory, proficiency: SkillProficiency): Promise<boolean> => {
      const trimmed = name.trim();
      if (!trimmed) return false;
      try {
        await runMutation((token) => studentProfileApi.addSkill(token, trimmed, category, proficiency));
        return true;
      } catch {
        return false;
      }
    },
    [runMutation]
  );

  const updateSkillProficiency = useCallback(
    async (id: string, proficiency: SkillProficiency) => {
      await runMutation((token) => studentProfileApi.updateSkillProficiency(token, id, proficiency));
    },
    [runMutation]
  );

  const removeSkill = useCallback(
    async (id: string) => {
      await runMutation((token) => studentProfileApi.deleteSkill(token, id));
    },
    [runMutation]
  );

  const addProject = useCallback(
    async (record: Omit<ProfileProject, 'id'>) => {
      await runMutation((token) => studentProfileApi.addProject(token, record));
    },
    [runMutation]
  );

  const updateProject = useCallback(
    async (id: string, record: Omit<ProfileProject, 'id'>) => {
      await runMutation((token) => studentProfileApi.updateProject(token, id, record));
    },
    [runMutation]
  );

  const deleteProject = useCallback(
    async (id: string) => {
      await runMutation((token) => studentProfileApi.deleteProject(token, id));
    },
    [runMutation]
  );

  const addCertification = useCallback(
    async (record: Omit<ProfileCertification, 'id'> & { certificateFile?: File }) => {
      const { certificateFile, ...payload } = record;
      await runMutation(async (token) => {
        const afterCreate = await studentProfileApi.addCertification(token, payload);
        if (certificateFile && afterCreate.certifications.length > 0) {
          const createdId = afterCreate.certifications[0].id;
          return studentProfileApi.uploadCertificationFile(token, createdId, certificateFile);
        }
        return afterCreate;
      });
    },
    [runMutation]
  );

  const updateCertification = useCallback(
    async (id: string, record: Omit<ProfileCertification, 'id'> & { certificateFile?: File }) => {
      const { certificateFile, ...payload } = record;
      await runMutation(async (token) => {
        const afterUpdate = await studentProfileApi.updateCertification(token, id, payload);
        if (certificateFile) {
          return studentProfileApi.uploadCertificationFile(token, id, certificateFile);
        }
        return afterUpdate;
      });
    },
    [runMutation]
  );

  const deleteCertification = useCallback(
    async (id: string) => {
      await runMutation((token) => studentProfileApi.deleteCertification(token, id));
    },
    [runMutation]
  );

  const downloadCertificationFile = useCallback(
    async (cert: ProfileCertification) => {
      const token = await ensureToken();
      const fileUrl = (cert as { certificateFileUrl?: string }).certificateFileUrl;
      if (!fileUrl) {
        throw new Error('No uploaded certificate file found for this entry.');
      }
      await downloadAuthenticatedFile(
        fileUrl,
        token,
        cert.certificateFileName || `${cert.name.replace(/\s+/g, '_')}.pdf`
      );
    },
    [ensureToken]
  );

  const addAchievement = useCallback(
    async (record: Omit<ProfileAchievement, 'id'>) => {
      await runMutation((token) => studentProfileApi.addAchievement(token, record));
    },
    [runMutation]
  );

  const updateAchievement = useCallback(
    async (id: string, record: Omit<ProfileAchievement, 'id'>) => {
      await runMutation((token) => studentProfileApi.updateAchievement(token, id, record));
    },
    [runMutation]
  );

  const deleteAchievement = useCallback(
    async (id: string) => {
      await runMutation((token) => studentProfileApi.deleteAchievement(token, id));
    },
    [runMutation]
  );

  const addExperience = useCallback(
    async (record: Omit<ProfileExperience, 'id'>) => {
      await runMutation((token) => studentProfileApi.addExperience(token, record));
    },
    [runMutation]
  );

  const updateExperience = useCallback(
    async (id: string, record: Omit<ProfileExperience, 'id'>) => {
      await runMutation((token) => studentProfileApi.updateExperience(token, id, record));
    },
    [runMutation]
  );

  const deleteExperience = useCallback(
    async (id: string) => {
      await runMutation((token) => studentProfileApi.deleteExperience(token, id));
    },
    [runMutation]
  );

  const uploadResume = useCallback((resume: ProfileResumeData) => {
    setProfile((prev) => ({ ...prev, resume }));
  }, []);

  const uploadResumeFile = useCallback(
    async (file: File, headline?: string, summary?: string) => {
      await runMutation((token) => studentProfileApi.uploadResume(token, file, headline, summary));
    },
    [runMutation]
  );

  const downloadResumeFile = useCallback(async () => {
    const token = await ensureToken();
    const downloadUrl =
      (profile.resume as { downloadUrl?: string } | null)?.downloadUrl ??
      '/api/v1/student/profile/resume/file?download=true';
    await downloadAuthenticatedFile(
      downloadUrl,
      token,
      profile.resume?.fileName || 'resume.pdf'
    );
  }, [ensureToken, profile.resume]);

  const deleteResume = useCallback(async () => {
    await runMutation((token) => studentProfileApi.deleteResume(token));
  }, [runMutation]);

  const completion = useMemo(() => calculateProfileCompletion(profile), [profile]);
  const isAuthenticated = Boolean(
    authenticatedUser?.role === 'student' && studentToken
  );

  const value = useMemo<StudentProfileContextValue>(
    () => ({
      profile,
      completion,
      isLoading,
      isSaving,
      error,
      isAuthenticated,
      refreshProfile,
      initializeFromSignup,
      updatePersonalInfo,
      updateAvatarUrl,
      uploadAvatarFile,
      addEducation,
      updateEducation,
      deleteEducation,
      addSkill,
      updateSkillProficiency,
      removeSkill,
      addProject,
      updateProject,
      deleteProject,
      addCertification,
      updateCertification,
      deleteCertification,
      downloadCertificationFile,
      addAchievement,
      updateAchievement,
      deleteAchievement,
      addExperience,
      updateExperience,
      deleteExperience,
      uploadResume,
      uploadResumeFile,
      downloadResumeFile,
      deleteResume,
    }),
    [
      profile,
      completion,
      isLoading,
      isSaving,
      error,
      isAuthenticated,
      refreshProfile,
      initializeFromSignup,
      updatePersonalInfo,
      updateAvatarUrl,
      uploadAvatarFile,
      addEducation,
      updateEducation,
      deleteEducation,
      addSkill,
      updateSkillProficiency,
      removeSkill,
      addProject,
      updateProject,
      deleteProject,
      addCertification,
      updateCertification,
      deleteCertification,
      downloadCertificationFile,
      addAchievement,
      updateAchievement,
      deleteAchievement,
      addExperience,
      updateExperience,
      deleteExperience,
      uploadResume,
      uploadResumeFile,
      downloadResumeFile,
      deleteResume,
    ]
  );

  return (
    <StudentProfileContext.Provider value={value}>{children}</StudentProfileContext.Provider>
  );
}

export function useStudentProfile(): StudentProfileContextValue {
  const ctx = useContext(StudentProfileContext);
  if (!ctx) {
    throw new Error('useStudentProfile must be used within a StudentProfileProvider');
  }
  return ctx;
}
