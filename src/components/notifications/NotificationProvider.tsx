import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { createHmrSafeContext } from '../../utils/hmrContext';
import { NotificationContainer } from './NotificationContainer';
import {
  MAX_VISIBLE_TOASTS,
  TOAST_EXIT_DURATION_MS,
  enqueueToast,
  markAllToastsExiting,
  markToastExiting,
  normalizeToastInput,
  removeToastAndPromote,
  updateToastInState,
  type FloatingToastInput,
  type FloatingToastOptions,
  type FloatingToastQueueState,
  type FloatingToastType,
  type UpdateToastPatch,
} from './notificationUtils';

export interface PromiseToastMessages<T> {
  loading: FloatingToastInput;
  success: FloatingToastInput | ((result: T) => FloatingToastInput);
  error: FloatingToastInput | ((err: unknown) => FloatingToastInput);
}

export interface FloatingNotificationApi {
  success: (input: FloatingToastInput) => string;
  error: (input: FloatingToastInput) => string;
  warning: (input: FloatingToastInput) => string;
  info: (input: FloatingToastInput) => string;
  loading: (input: FloatingToastInput) => string;
  custom: (input: FloatingToastOptions) => string;
  update: (id: string, patch: UpdateToastPatch) => void;
  dismiss: (id: string) => void;
  dismissAll: () => void;
  promise: <T>(
    operation: Promise<T>,
    messages: PromiseToastMessages<T>
  ) => Promise<T>;
}

export const FloatingNotificationContext = createHmrSafeContext<
  FloatingNotificationApi | undefined
>('FloatingNotificationContext', undefined);

interface NotificationProviderProps {
  maxVisible?: number;
  children: React.ReactNode;
}

export function FloatingNotificationProvider({
  maxVisible = MAX_VISIBLE_TOASTS,
  children,
}: NotificationProviderProps) {
  const [queueState, setQueueState] = useState<FloatingToastQueueState>({
    visible: [],
    queued: [],
  });
  const idCounterRef = useRef(0);
  const exitTimersRef = useRef<Map<string, number>>(new Map());

  useEffect(() => {
    return () => {
      exitTimersRef.current.forEach((timerId) => window.clearTimeout(timerId));
      exitTimersRef.current.clear();
    };
  }, []);

  const scheduleRemoval = useCallback(
    (id: string) => {
      const existing = exitTimersRef.current.get(id);
      if (existing !== undefined) {
        window.clearTimeout(existing);
      }
      const timerId = window.setTimeout(() => {
        exitTimersRef.current.delete(id);
        setQueueState((prev) => removeToastAndPromote(prev, id, maxVisible));
      }, TOAST_EXIT_DURATION_MS);
      exitTimersRef.current.set(id, timerId);
    },
    [maxVisible]
  );

  const push = useCallback(
    (type: FloatingToastType, input: FloatingToastInput): string => {
      idCounterRef.current += 1;
      const generatedId = `cp-toast-${Date.now()}-${idCounterRef.current}`;
      const normalized = normalizeToastInput(type, input, generatedId);
      let resolvedId = normalized.id;

      setQueueState((prev) => {
        const result = enqueueToast(prev, normalized, maxVisible);
        resolvedId = result.id;
        return result.state;
      });

      return resolvedId;
    },
    [maxVisible]
  );

  const update = useCallback((id: string, patch: UpdateToastPatch) => {
    const existingExit = exitTimersRef.current.get(id);
    if (existingExit !== undefined) {
      window.clearTimeout(existingExit);
      exitTimersRef.current.delete(id);
    }
    setQueueState((prev) => updateToastInState(prev, id, patch));
  }, []);

  const dismiss = useCallback(
    (id: string) => {
      setQueueState((prev) => {
        const isVisible = prev.visible.some((t) => t.id === id);
        if (isVisible) {
          scheduleRemoval(id);
        }
        return markToastExiting(prev, id);
      });
    },
    [scheduleRemoval]
  );

  const dismissAll = useCallback(() => {
    setQueueState((prev) => {
      prev.visible.forEach((t) => scheduleRemoval(t.id));
      return markAllToastsExiting(prev);
    });
  }, [scheduleRemoval]);

  const promise = useCallback(
    async <T,>(
      operation: Promise<T>,
      messages: PromiseToastMessages<T>
    ): Promise<T> => {
      const id = push('loading', messages.loading);
      try {
        const result = await operation;
        const resolved =
          typeof messages.success === 'function'
            ? messages.success(result)
            : messages.success;
        const opts: FloatingToastOptions =
          typeof resolved === 'string' ? { message: resolved } : resolved;
        update(id, {
          type: 'success',
          title: opts.title,
          message: opts.message,
          duration: opts.duration,
          persistent: opts.persistent ?? false,
          action: opts.action ?? null,
          icon: opts.icon ?? null,
        });
        return result;
      } catch (err) {
        const resolved =
          typeof messages.error === 'function'
            ? messages.error(err)
            : messages.error;
        const opts: FloatingToastOptions =
          typeof resolved === 'string' ? { message: resolved } : resolved;
        update(id, {
          type: 'error',
          title: opts.title,
          message: opts.message,
          duration: opts.duration,
          persistent: opts.persistent ?? false,
          action: opts.action ?? null,
          icon: opts.icon ?? null,
        });
        throw err;
      }
    },
    [push, update]
  );

  const api = useMemo<FloatingNotificationApi>(
    () => ({
      success: (input) => push('success', input),
      error: (input) => push('error', input),
      warning: (input) => push('warning', input),
      info: (input) => push('info', input),
      loading: (input) => push('loading', input),
      custom: (input) => push('custom', input),
      update,
      dismiss,
      dismissAll,
      promise,
    }),
    [push, update, dismiss, dismissAll, promise]
  );

  return (
    <FloatingNotificationContext.Provider value={api}>
      {children}
      <NotificationContainer
        toasts={queueState.visible}
        queuedCount={queueState.queued.length}
        onDismiss={dismiss}
        onDismissAll={dismissAll}
      />
    </FloatingNotificationContext.Provider>
  );
}
