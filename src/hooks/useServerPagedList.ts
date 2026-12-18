import { useCallback, useEffect, useState } from 'react';
import { runWithAdminToken } from '../utils/studentApi';
import { useAuth } from '../context/AuthContext';

export interface ServerPagedFetchResult<T> {
  items: T[];
  totalElements?: number;
  totalItems?: number;
  totalPages: number;
}

export interface ServerPagedListState<T> {
  items: T[];
  totalItems: number;
  totalPages: number;
  startIndex: number;
  endIndex: number;
  isLoading: boolean;
  error: string | null;
  reload: () => void;
}

/**
 * Reusable server-side pagination hook for Admin and Student directories.
 * Debounces filter/search changes (180ms) and guards against stale async responses.
 */
export function useServerPagedList<T>({
  mode = 'admin',
  enabled = true,
  page,
  pageSize,
  deps,
  fetcher,
}: {
  mode?: 'admin' | 'student';
  enabled?: boolean;
  page: number;
  pageSize: number;
  deps: readonly unknown[];
  fetcher: (token: string, zeroBasedPage: number, size: number) => Promise<ServerPagedFetchResult<T>>;
}): ServerPagedListState<T> {
  const { authenticatedUser, adminToken, setAdminToken, studentToken, isRestoringSession } =
    useAuth();
  const [items, setItems] = useState<T[]>([]);
  const [totalItems, setTotalItems] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tick, setTick] = useState(0);

  const reload = useCallback(() => {
    setTick((prev) => prev + 1);
  }, []);

  useEffect(() => {
    if (!enabled || isRestoringSession) {
      return;
    }
    if (mode === 'admin' && authenticatedUser?.role !== 'admin' && !adminToken) {
      return;
    }
    if (mode === 'student' && (authenticatedUser?.role !== 'student' || !studentToken)) {
      return;
    }

    let cancelled = false;
    const timerId = window.setTimeout(async () => {
      setIsLoading(true);
      setError(null);
      try {
        const res =
          mode === 'admin'
            ? await runWithAdminToken(
                { authenticatedUser, currentToken: adminToken, setAdminToken },
                (token) => fetcher(token, Math.max(0, page - 1), pageSize)
              )
            : await fetcher(studentToken as string, Math.max(0, page - 1), pageSize);

        if (cancelled) return;
        setItems(res.items ?? []);
        setTotalItems(res.totalElements ?? res.totalItems ?? res.items?.length ?? 0);
        setTotalPages(Math.max(1, res.totalPages ?? 1));
      } catch (err) {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : 'Unable to load records from server.');
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }, 180);

    return () => {
      cancelled = true;
      window.clearTimeout(timerId);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    enabled,
    mode,
    isRestoringSession,
    authenticatedUser,
    adminToken,
    studentToken,
    setAdminToken,
    page,
    pageSize,
    tick,
    ...deps,
  ]);

  const startIndex = totalItems === 0 ? 0 : (Math.max(1, page) - 1) * pageSize + 1;
  const endIndex = Math.min(totalItems, Math.max(1, page) * pageSize);

  return {
    items,
    totalItems,
    totalPages,
    startIndex,
    endIndex,
    isLoading,
    error,
    reload,
  };
}
