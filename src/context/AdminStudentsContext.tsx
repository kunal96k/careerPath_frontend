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
  AdminStudentRecord,
  StudentAccountStatus,
  StudentCertificationEntry,
  StudentEducationEntry,
  StudentExperienceEntry,
  StudentProjectEntry,
  StudentSkillsGroup,
  StudentVerificationStatus,
} from '../data/adminStudentsMockData';
import type { StudentFormValues } from '../utils/adminStudentsHelpers';
import {
  adminAssignmentsApi,
  type StudentJobAssignmentDto,
} from '../utils/assignmentApi';
import {
  adminStudentsApi,
  downloadAuthenticatedFile,
  fetchAuthenticatedBlobUrl,
  runWithAdminToken,
  scheduleRevokeBlobUrls,
  studentProfileApi,
} from '../utils/studentApi';
import { useAuth } from './AuthContext';

export interface ProfileEditPayload {
  firstName?: string;
  middleName?: string;
  lastName?: string;
  fullName: string;
  dob: string;
  gender: AdminStudentRecord['gender'];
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
  employmentPreference?: AdminStudentRecord['employmentPreference'];
  education: StudentEducationEntry[];
  skills: StudentSkillsGroup;
  projects: StudentProjectEntry[];
  certifications: StudentCertificationEntry[];
  experience: StudentExperienceEntry[];
}

export interface ResumeUploadPayload {
  fileName: string;
  fileType: 'PDF' | 'DOC' | 'DOCX';
  fileSizeKb: number;
  note: string;
}

type AdminRecordWithVersion = AdminStudentRecord & { version?: number };

interface AdminStudentsContextValue {
  students: AdminRecordWithVersion[];
  isLoading: boolean;
  error: string | null;
  nextStudentIdPreview: string;
  draftStudent: StudentFormValues | null;
  saveDraftStudent: (values: StudentFormValues | null) => void;
  refreshStudents: () => Promise<void>;
  addStudent: (values: StudentFormValues, avatarFile?: File) => Promise<AdminStudentRecord>;
  updateStudentFromForm: (
    id: string,
    values: StudentFormValues,
    avatarFile?: File
  ) => Promise<AdminStudentRecord | null>;
  deleteStudent: (id: string) => Promise<void>;
  toggleAccountStatus: (id: string) => Promise<StudentAccountStatus | null>;
  lockAccount: (id: string, reason?: string) => Promise<AdminStudentRecord>;
  unlockAccount: (id: string) => Promise<AdminStudentRecord>;
  resetStudentPassword: (
    id: string,
    payload: { newPassword: string; confirmPassword: string; unlockAccount?: boolean }
  ) => Promise<AdminStudentRecord>;
  updateStudentStatuses: (
    id: string,
    updates: {
      accountStatus?: StudentAccountStatus;
      verificationStatus?: StudentVerificationStatus;
      remarks?: string;
    }
  ) => Promise<void>;
  approveVerification: (id: string, remarks?: string) => Promise<void>;
  rejectVerification: (id: string, reason: string, remarks?: string) => Promise<void>;
  requestVerificationInfo: (id: string, infoNote: string, remarks?: string) => Promise<void>;
  saveVerificationRemarks: (id: string, remarks: string) => Promise<void>;
  updateStudentProfile: (id: string, payload: ProfileEditPayload) => Promise<void>;
  uploadOrReplaceResumeFile: (id: string, file: File, note: string) => Promise<void>;
  downloadStudentResume: (student: AdminStudentRecord) => Promise<void>;
  fetchResumePreviewUrl: (student: AdminStudentRecord) => Promise<string | null>;
  assignments: StudentJobAssignmentDto[];
  assignmentsByStudentId: Record<string, StudentJobAssignmentDto[]>;
  assignJobsToStudent: (
    studentId: string,
    jobIds: number[],
    notes?: string
  ) => Promise<StudentJobAssignmentDto[]>;
  unassignJobFromStudent: (
    studentId: string,
    jobId: string
  ) => Promise<StudentJobAssignmentDto[]>;
}

const AdminStudentsContext = createHmrSafeContext<AdminStudentsContextValue | null>(
  'AdminStudentsContext',
  null
);

export function AdminStudentsProvider({ children }: { children: React.ReactNode }) {
  const { authenticatedUser, adminToken, setAdminToken, isRestoringSession } = useAuth();
  const [students, setStudents] = useState<AdminRecordWithVersion[]>([]);
  const [assignments, setAssignments] = useState<StudentJobAssignmentDto[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [nextStudentIdPreview, setNextStudentIdPreview] = useState('TK-2026-0001');
  const [draftStudent, setDraftStudent] = useState<StudentFormValues | null>(null);
  const avatarUrlsRef = useRef<string[]>([]);
  const adminTokenRef = useRef<string | null>(adminToken);
  adminTokenRef.current = adminToken;

  const revokeAvatarUrls = useCallback(() => {
    const previous = avatarUrlsRef.current;
    avatarUrlsRef.current = [];
    scheduleRevokeBlobUrls(previous);
  }, []);

  useEffect(() => () => revokeAvatarUrls(), [revokeAvatarUrls]);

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

  const hydrateAvatars = useCallback(
    async (records: AdminRecordWithVersion[], token: string): Promise<AdminRecordWithVersion[]> => {
      const previousUrls = avatarUrlsRef.current;
      const nextUrls: string[] = [];
      const hydrated = await Promise.all(
        records.map(async (rec) => {
          if (!rec.avatarUrl) return rec;
          try {
            const blobUrl = await fetchAuthenticatedBlobUrl(rec.avatarUrl, token);
            nextUrls.push(blobUrl);
            return { ...rec, avatarUrl: blobUrl };
          } catch {
            return { ...rec, avatarUrl: '' };
          }
        })
      );
      avatarUrlsRef.current = nextUrls;
      scheduleRevokeBlobUrls(previousUrls);
      return hydrated;
    },
    []
  );

  const upsertSingleRecord = useCallback(
    async (updated: AdminRecordWithVersion, token: string) => {
      let hydrated = updated;
      if (updated.avatarUrl) {
        try {
          const blobUrl = await fetchAuthenticatedBlobUrl(updated.avatarUrl, token);
          avatarUrlsRef.current.push(blobUrl);
          hydrated = { ...updated, avatarUrl: blobUrl };
        } catch {
          hydrated = { ...updated, avatarUrl: '' };
        }
      }
      setStudents((prev) => {
        const exists = prev.some((s) => s.id === hydrated.id);
        if (exists) {
          return prev.map((s) => (s.id === hydrated.id ? hydrated : s));
        }
        return [hydrated, ...prev];
      });
      return hydrated;
    },
    []
  );

  const refreshStudents = useCallback(async () => {
    if (authenticatedUser?.role !== 'admin' && !adminTokenRef.current) {
      setStudents([]);
      setAssignments([]);
      setError(null);
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      const { directory, nextIdRes, assignmentList, token } = await runWithAdminToken(
        {
          authenticatedUser,
          currentToken: adminTokenRef.current,
          setAdminToken,
        },
        async (resolvedToken) => {
          const [dir, next, assigned] = await Promise.all([
            adminStudentsApi.listStudents(resolvedToken, { page: 0, size: 200 }),
            adminStudentsApi
              .previewNextId(resolvedToken)
              .catch(() => ({ nextStudentId: 'TK-2026-0001' })),
            adminAssignmentsApi.listAllAssignments(resolvedToken).catch(() => []),
          ]);
          return { directory: dir, nextIdRes: next, assignmentList: assigned, token: resolvedToken };
        }
      );
      const hydrated = await hydrateAvatars(directory.items, token);
      setStudents(hydrated);
      setAssignments(assignmentList);
      setNextStudentIdPreview(nextIdRes.nextStudentId);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load students from server.');
    } finally {
      setIsLoading(false);
    }
  }, [authenticatedUser, setAdminToken, hydrateAvatars]);

  useEffect(() => {
    if (isRestoringSession) return;
    void refreshStudents();
  }, [isRestoringSession, refreshStudents]);

  const saveDraftStudent = (values: StudentFormValues | null) => {
    setDraftStudent(values);
  };

  const addStudent = useCallback(
    async (values: StudentFormValues, avatarFile?: File): Promise<AdminStudentRecord> => {
      const token = await ensureAdminToken();
      let created = await adminStudentsApi.createStudent(token, values);
      if (avatarFile) {
        created = await adminStudentsApi.uploadAvatar(token, created.id, avatarFile);
      }
      const hydrated = await upsertSingleRecord(created, token);
      setDraftStudent(null);
      adminStudentsApi
        .previewNextId(token)
        .then((res) => setNextStudentIdPreview(res.nextStudentId))
        .catch(() => {});
      return hydrated;
    },
    [ensureAdminToken, upsertSingleRecord]
  );

  const updateStudentFromForm = useCallback(
    async (
      id: string,
      values: StudentFormValues,
      avatarFile?: File
    ): Promise<AdminStudentRecord | null> => {
      const token = await ensureAdminToken();
      const current = students.find((s) => s.id === id);
      let updated = await adminStudentsApi.updateStudent(token, id, values, current?.version);
      if (avatarFile) {
        updated = await adminStudentsApi.uploadAvatar(token, id, avatarFile);
      }
      return upsertSingleRecord(updated, token);
    },
    [ensureAdminToken, students, upsertSingleRecord]
  );

  const deleteStudent = useCallback(
    async (id: string) => {
      const token = await ensureAdminToken();
      await adminStudentsApi.deleteStudent(token, id);
      setStudents((prev) => prev.filter((student) => student.id !== id));
      setAssignments((prev) => prev.filter((a) => a.studentId !== id));
    },
    [ensureAdminToken]
  );

  const toggleAccountStatus = useCallback(
    async (id: string): Promise<StudentAccountStatus | null> => {
      const token = await ensureAdminToken();
      const updated = await adminStudentsApi.toggleStatus(token, id);
      const hydrated = await upsertSingleRecord(updated, token);
      return hydrated.accountStatus;
    },
    [ensureAdminToken, upsertSingleRecord]
  );

  const lockAccount = useCallback(
    async (id: string, reason?: string): Promise<AdminStudentRecord> => {
      const token = await ensureAdminToken();
      const updated = await adminStudentsApi.lockAccount(token, id, reason);
      return upsertSingleRecord(updated, token);
    },
    [ensureAdminToken, upsertSingleRecord]
  );

  const unlockAccount = useCallback(
    async (id: string): Promise<AdminStudentRecord> => {
      const token = await ensureAdminToken();
      const updated = await adminStudentsApi.unlockAccount(token, id);
      return upsertSingleRecord(updated, token);
    },
    [ensureAdminToken, upsertSingleRecord]
  );

  const resetStudentPassword = useCallback(
    async (
      id: string,
      payload: { newPassword: string; confirmPassword: string; unlockAccount?: boolean }
    ): Promise<AdminStudentRecord> => {
      const token = await ensureAdminToken();
      const updated = await adminStudentsApi.resetPassword(token, id, payload);
      return upsertSingleRecord(updated, token);
    },
    [ensureAdminToken, upsertSingleRecord]
  );

  const updateStudentStatuses = useCallback(
    async (
      id: string,
      updates: {
        accountStatus?: StudentAccountStatus;
        verificationStatus?: StudentVerificationStatus;
        remarks?: string;
      }
    ) => {
      const token = await ensureAdminToken();
      const updated = await adminStudentsApi.updateStatuses(token, id, {
        ...updates,
        actor: authenticatedUser?.fullName || 'Placement Cell Admin',
      });
      await upsertSingleRecord(updated, token);
    },
    [ensureAdminToken, authenticatedUser, upsertSingleRecord]
  );

  const approveVerification = useCallback(
    async (id: string, remarks?: string) => {
      const token = await ensureAdminToken();
      const updated = await adminStudentsApi.approveVerification(
        token,
        id,
        remarks,
        authenticatedUser?.fullName || 'Placement Cell Admin'
      );
      await upsertSingleRecord(updated, token);
    },
    [ensureAdminToken, authenticatedUser, upsertSingleRecord]
  );

  const rejectVerification = useCallback(
    async (id: string, reason: string, remarks?: string) => {
      const token = await ensureAdminToken();
      const updated = await adminStudentsApi.rejectVerification(
        token,
        id,
        reason,
        remarks,
        authenticatedUser?.fullName || 'Placement Cell Admin'
      );
      await upsertSingleRecord(updated, token);
    },
    [ensureAdminToken, authenticatedUser, upsertSingleRecord]
  );

  const requestVerificationInfo = useCallback(
    async (id: string, infoNote: string, remarks?: string) => {
      const token = await ensureAdminToken();
      const updated = await adminStudentsApi.requestVerificationInfo(
        token,
        id,
        infoNote,
        remarks,
        authenticatedUser?.fullName || 'Placement Cell Admin'
      );
      await upsertSingleRecord(updated, token);
    },
    [ensureAdminToken, authenticatedUser, upsertSingleRecord]
  );

  const saveVerificationRemarks = useCallback(
    async (id: string, remarks: string) => {
      const token = await ensureAdminToken();
      const updated = await adminStudentsApi.saveVerificationRemarks(
        token,
        id,
        remarks,
        authenticatedUser?.fullName || 'Placement Cell Admin'
      );
      await upsertSingleRecord(updated, token);
    },
    [ensureAdminToken, authenticatedUser, upsertSingleRecord]
  );

  const updateStudentProfile = useCallback(
    async (id: string, payload: ProfileEditPayload) => {
      const token = await ensureAdminToken();
      const current = students.find((s) => s.id === id);
      const updated = await adminStudentsApi.updateStudentProfile(
        token,
        id,
        {
          firstName: payload.firstName,
          middleName: payload.middleName,
          lastName: payload.lastName,
          dob: payload.dob,
          gender: payload.gender,
          email: payload.email,
          alternateEmail: payload.alternateEmail,
          mobile: payload.mobile,
          alternateMobile: payload.alternateMobile,
          address: payload.address,
          city: payload.city,
          state: payload.state,
          pinCode: payload.pinCode,
          country: payload.country,
          isExistingTechnoKraftStudent: payload.isExistingTechnoKraftStudent,
          course: payload.course,
          completionDate: payload.completionDate,
          batch: payload.batch,
          careerObjective: payload.careerObjective,
          preferredJobRole: payload.preferredJobRole,
          preferredJobLocation: payload.preferredJobLocation,
          employmentPreference: payload.employmentPreference,
          skills: payload.skills,
        },
        current?.version
      );
      await upsertSingleRecord(updated, token);
    },
    [ensureAdminToken, students, upsertSingleRecord]
  );

  const uploadOrReplaceResumeFile = useCallback(
    async (id: string, file: File, note: string) => {
      const token = await ensureAdminToken();
      const updated = await adminStudentsApi.uploadOrReplaceResume(token, id, file, note);
      await upsertSingleRecord(updated, token);
    },
    [ensureAdminToken, upsertSingleRecord]
  );

  const downloadStudentResume = useCallback(
    async (student: AdminStudentRecord) => {
      if (!student.resume) return;
      const token = await ensureAdminToken();
      const downloadUrl =
        (student.resume as { downloadUrl?: string }).downloadUrl ||
        `/api/v1/admin/students/${student.id}/resume/file?download=true`;
      await downloadAuthenticatedFile(downloadUrl, token, student.resume.fileName);
    },
    [ensureAdminToken]
  );

  const fetchResumePreviewUrl = useCallback(
    async (student: AdminStudentRecord): Promise<string | null> => {
      if (!student.resume) return null;
      const token = await ensureAdminToken();
      const previewUrl =
        (student.resume as { previewUrl?: string }).previewUrl ||
        `/api/v1/admin/students/${student.id}/resume/file?download=false`;
      return fetchAuthenticatedBlobUrl(previewUrl, token);
    },
    [ensureAdminToken]
  );

  const assignJobsToStudent = useCallback(
    async (studentId: string, jobIds: number[], notes?: string): Promise<StudentJobAssignmentDto[]> => {
      const token = await ensureAdminToken();
      const updatedForStudent = await adminAssignmentsApi.assignJobsToStudent(
        studentId,
        {
          jobIds,
          notes,
          actorName: authenticatedUser?.fullName || 'Placement Cell Admin',
        },
        token
      );
      setAssignments((prev) => [
        ...updatedForStudent,
        ...prev.filter((item) => item.studentId !== studentId),
      ]);
      return updatedForStudent;
    },
    [ensureAdminToken, authenticatedUser]
  );

  const unassignJobFromStudent = useCallback(
    async (studentId: string, jobId: string): Promise<StudentJobAssignmentDto[]> => {
      const token = await ensureAdminToken();
      const updatedForStudent = await adminAssignmentsApi.unassignJobFromStudent(
        studentId,
        jobId,
        token
      );
      setAssignments((prev) => [
        ...updatedForStudent,
        ...prev.filter((item) => item.studentId !== studentId),
      ]);
      return updatedForStudent;
    },
    [ensureAdminToken]
  );

  const assignmentsByStudentId = useMemo(() => {
    const grouped: Record<string, StudentJobAssignmentDto[]> = {};
    for (const item of assignments) {
      if (!grouped[item.studentId]) {
        grouped[item.studentId] = [];
      }
      grouped[item.studentId].push(item);
    }
    return grouped;
  }, [assignments]);

  const value = useMemo<AdminStudentsContextValue>(
    () => ({
      students,
      isLoading,
      error,
      nextStudentIdPreview,
      draftStudent,
      saveDraftStudent,
      refreshStudents,
      addStudent,
      updateStudentFromForm,
      deleteStudent,
      toggleAccountStatus,
      lockAccount,
      unlockAccount,
      resetStudentPassword,
      updateStudentStatuses,
      approveVerification,
      rejectVerification,
      requestVerificationInfo,
      saveVerificationRemarks,
      updateStudentProfile,
      uploadOrReplaceResumeFile,
      downloadStudentResume,
      fetchResumePreviewUrl,
      assignments,
      assignmentsByStudentId,
      assignJobsToStudent,
      unassignJobFromStudent,
    }),
    [
      students,
      isLoading,
      error,
      nextStudentIdPreview,
      draftStudent,
      refreshStudents,
      addStudent,
      updateStudentFromForm,
      deleteStudent,
      toggleAccountStatus,
      lockAccount,
      unlockAccount,
      resetStudentPassword,
      updateStudentStatuses,
      approveVerification,
      rejectVerification,
      requestVerificationInfo,
      saveVerificationRemarks,
      updateStudentProfile,
      uploadOrReplaceResumeFile,
      downloadStudentResume,
      fetchResumePreviewUrl,
      assignments,
      assignmentsByStudentId,
      assignJobsToStudent,
      unassignJobFromStudent,
    ]
  );

  return (
    <AdminStudentsContext.Provider value={value}>{children}</AdminStudentsContext.Provider>
  );
}

export function useAdminStudents(): AdminStudentsContextValue {
  const ctx = useContext(AdminStudentsContext);
  if (!ctx) {
    throw new Error('useAdminStudents must be used inside AdminStudentsProvider');
  }
  return ctx;
}
