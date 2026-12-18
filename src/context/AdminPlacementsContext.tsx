import React, {
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { createHmrSafeContext } from '../utils/hmrContext';
import type {
  AcademicYear,
  AdminPlacementRecord,
  JoiningStatus,
  PlacementDocument,
  PlacementEmploymentType,
  PlacementStatus,
  PlacementWorkMode,
  SalaryType,
} from '../data/adminPlacementsMockData';
import {
  adminPlacementsApi,
  type PlacementFilterOptionsDto,
} from '../utils/adminPlacementsApi';
import { runWithAdminToken } from '../utils/studentApi';
import { useAuth } from './AuthContext';

export interface SavePlacementPayload {
  studentRecordId: string;
  companyId: string;
  jobId?: string;
  applicationId?: string;
  interviewId?: string;
  academicYear: AcademicYear;
  jobTitle: string;
  designation: string;
  department: string;
  employmentType: PlacementEmploymentType;
  workLocation: string;
  workMode: PlacementWorkMode;
  salaryType: SalaryType;
  annualCtcLpa?: number;
  monthlyAmount?: number;
  fixedComponentLpa?: number;
  variableComponentLpa?: number;
  additionalBenefits?: string;
  currency: string;
  compensationRemarks?: string;
  offerDate: string;
  offerAcceptanceDate?: string;
  placementDate: string;
  expectedJoiningDate?: string;
  actualJoiningDate?: string;
  placementStatus: PlacementStatus;
  joiningStatus: JoiningStatus;
  documents: PlacementDocument[];
  internalRemarks: string;
  verificationNotes: string;
  isDraft?: boolean;
  companyName?: string;
}

interface AdminPlacementsContextValue {
  placements: AdminPlacementRecord[];
  filterOptions: PlacementFilterOptionsDto;
  isLoading: boolean;
  error: string | null;
  refreshPlacements: () => Promise<void>;
  getPlacementById: (id: string) => AdminPlacementRecord | undefined;
  addPlacement: (
    payload: SavePlacementPayload
  ) => Promise<{ ok: boolean; record?: AdminPlacementRecord; error?: string }>;
  updatePlacement: (
    id: string,
    payload: SavePlacementPayload
  ) => Promise<{ ok: boolean; record?: AdminPlacementRecord; error?: string }>;
  updateJoiningStatus: (
    id: string,
    joiningStatus: JoiningStatus,
    actualJoiningDate?: string,
    note?: string
  ) => Promise<{ ok: boolean; error?: string }>;
  cancelPlacement: (id: string, reason: string) => Promise<{ ok: boolean; error?: string }>;
  archivePlacement: (id: string) => Promise<{ ok: boolean; error?: string }>;
}

const EMPTY_FILTER_OPTIONS: PlacementFilterOptionsDto = {
  courses: [],
  batches: [],
  companies: [],
};

const AdminPlacementsContext = createHmrSafeContext<AdminPlacementsContextValue | undefined>(
  'AdminPlacementsContext',
  undefined
);

export function AdminPlacementsProvider({ children }: { children: React.ReactNode }) {
  const { authenticatedUser, adminToken, setAdminToken, isRestoringSession } = useAuth();
  const [placements, setPlacements] = useState<AdminPlacementRecord[]>([]);
  const [filterOptions, setFilterOptions] = useState<PlacementFilterOptionsDto>(EMPTY_FILTER_OPTIONS);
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

  const upsertPlacement = useCallback((record: AdminPlacementRecord) => {
    setPlacements((prev) => {
      const exists = prev.some((item) => item.id === record.id);
      if (exists) {
        return prev.map((item) => (item.id === record.id ? record : item));
      }
      return [record, ...prev];
    });
  }, []);

  const refreshPlacements = useCallback(async () => {
    if (authenticatedUser?.role !== 'admin' && !adminTokenRef.current) {
      setPlacements([]);
      setFilterOptions(EMPTY_FILTER_OPTIONS);
      setError(null);
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      const { items, options } = await runWithAdminToken(
        {
          authenticatedUser,
          currentToken: adminTokenRef.current,
          setAdminToken,
        },
        async (token) => {
          const [list, opts] = await Promise.all([
            adminPlacementsApi.listPlacements(token),
            adminPlacementsApi.getFilterOptions(token).catch(() => EMPTY_FILTER_OPTIONS),
          ]);
          return { items: list, options: opts };
        }
      );
      setPlacements(items);
      setFilterOptions(options);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load placements from server.');
    } finally {
      setIsLoading(false);
    }
  }, [authenticatedUser, setAdminToken]);

  useEffect(() => {
    if (isRestoringSession) return;
    void refreshPlacements();
  }, [isRestoringSession, refreshPlacements]);

  const getPlacementById = useCallback(
    (id: string) => placements.find((p) => p.id === id),
    [placements]
  );

  const addPlacement = useCallback(
    async (
      payload: SavePlacementPayload
    ): Promise<{ ok: boolean; record?: AdminPlacementRecord; error?: string }> => {
      try {
        const token = await ensureAdminToken();
        const created = await adminPlacementsApi.createPlacement(token, payload);
        upsertPlacement(created);
        return { ok: true, record: created };
      } catch (err) {
        return {
          ok: false,
          error: err instanceof Error ? err.message : 'Unable to save placement record.',
        };
      }
    },
    [ensureAdminToken, upsertPlacement]
  );

  const updatePlacement = useCallback(
    async (
      id: string,
      payload: SavePlacementPayload
    ): Promise<{ ok: boolean; record?: AdminPlacementRecord; error?: string }> => {
      try {
        const token = await ensureAdminToken();
        const updated = await adminPlacementsApi.updatePlacement(token, id, payload);
        upsertPlacement(updated);
        return { ok: true, record: updated };
      } catch (err) {
        return {
          ok: false,
          error: err instanceof Error ? err.message : 'Unable to update placement record.',
        };
      }
    },
    [ensureAdminToken, upsertPlacement]
  );

  const updateJoiningStatus = useCallback(
    async (
      id: string,
      joiningStatus: JoiningStatus,
      actualJoiningDate?: string,
      note?: string
    ): Promise<{ ok: boolean; error?: string }> => {
      try {
        const token = await ensureAdminToken();
        const updated = await adminPlacementsApi.updateJoiningStatus(
          token,
          id,
          joiningStatus,
          actualJoiningDate,
          note
        );
        upsertPlacement(updated);
        return { ok: true };
      } catch (err) {
        return {
          ok: false,
          error: err instanceof Error ? err.message : 'Unable to update joining status.',
        };
      }
    },
    [ensureAdminToken, upsertPlacement]
  );

  const cancelPlacement = useCallback(
    async (id: string, reason: string): Promise<{ ok: boolean; error?: string }> => {
      try {
        const token = await ensureAdminToken();
        const updated = await adminPlacementsApi.cancelPlacement(token, id, reason);
        upsertPlacement(updated);
        return { ok: true };
      } catch (err) {
        return {
          ok: false,
          error: err instanceof Error ? err.message : 'Unable to cancel placement record.',
        };
      }
    },
    [ensureAdminToken, upsertPlacement]
  );

  const archivePlacement = useCallback(
    async (id: string): Promise<{ ok: boolean; error?: string }> => {
      try {
        const token = await ensureAdminToken();
        const updated = await adminPlacementsApi.archivePlacement(token, id);
        upsertPlacement(updated);
        return { ok: true };
      } catch (err) {
        return {
          ok: false,
          error: err instanceof Error ? err.message : 'Unable to archive placement record.',
        };
      }
    },
    [ensureAdminToken, upsertPlacement]
  );

  return (
    <AdminPlacementsContext.Provider
      value={{
        placements,
        filterOptions,
        isLoading,
        error,
        refreshPlacements,
        getPlacementById,
        addPlacement,
        updatePlacement,
        updateJoiningStatus,
        cancelPlacement,
        archivePlacement,
      }}
    >
      {children}
    </AdminPlacementsContext.Provider>
  );
}

export function useAdminPlacements() {
  const ctx = useContext(AdminPlacementsContext);
  if (!ctx) {
    throw new Error('useAdminPlacements must be used inside AdminPlacementsProvider');
  }
  return ctx;
}
