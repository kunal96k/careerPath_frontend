import type { LucideIcon } from 'lucide-react';

export type FloatingToastType =
  | 'success'
  | 'error'
  | 'warning'
  | 'info'
  | 'loading'
  | 'custom';

export interface FloatingToastAction {
  label: string;
  onClick: () => void;
  /** Dismiss the notification automatically when the action is clicked (default: true). */
  dismissOnClick?: boolean;
}

export interface FloatingToastOptions {
  id?: string;
  title?: string;
  message: string;
  duration?: number;
  persistent?: boolean;
  action?: FloatingToastAction;
  icon?: LucideIcon;
  dedupeKey?: string;
}

export type FloatingToastInput = string | FloatingToastOptions;

export interface FloatingToastItem {
  id: string;
  type: FloatingToastType;
  title: string;
  message: string;
  /** Duration in milliseconds; 0 means no auto-dismiss (loading or persistent). */
  duration: number;
  persistent: boolean;
  action?: FloatingToastAction;
  icon?: LucideIcon;
  dedupeKey?: string;
  createdAt: number;
  /** Incremented whenever a toast is updated in place so progress bars restart cleanly. */
  version: number;
  /** True while exit animation plays before DOM removal. */
  isExiting: boolean;
}

export interface FloatingToastQueueState {
  visible: FloatingToastItem[];
  queued: FloatingToastItem[];
}

export const MAX_VISIBLE_TOASTS = 3;
export const TOAST_EXIT_DURATION_MS = 220;

export const DEFAULT_TOAST_DURATIONS: Record<FloatingToastType, number> = {
  success: 3500,
  info: 4000,
  warning: 5000,
  error: 6000,
  loading: 0,
  custom: 4000,
};

export const DEFAULT_TOAST_TITLES: Record<FloatingToastType, string> = {
  success: 'Success',
  error: 'Something went wrong',
  warning: 'Warning',
  info: 'Information',
  loading: 'Please wait',
  custom: 'Notification',
};

export function resolveToastDuration(
  type: FloatingToastType,
  duration?: number,
  persistent?: boolean
): number {
  if (persistent || type === 'loading') return 0;
  if (typeof duration === 'number' && Number.isFinite(duration)) {
    return Math.max(0, duration);
  }
  return DEFAULT_TOAST_DURATIONS[type];
}

export function normalizeToastInput(
  type: FloatingToastType,
  input: FloatingToastInput,
  generatedId: string,
  now = Date.now()
): FloatingToastItem {
  const opts: FloatingToastOptions =
    typeof input === 'string' ? { message: input } : input;

  const trimmedMessage = opts.message.trim();
  const title = (opts.title?.trim() || DEFAULT_TOAST_TITLES[type]).trim();
  const persistent = Boolean(opts.persistent || type === 'loading');
  const duration = resolveToastDuration(type, opts.duration, persistent);

  return {
    id: opts.id?.trim() || generatedId,
    type,
    title,
    message: trimmedMessage,
    duration,
    persistent,
    action: opts.action,
    icon: opts.icon,
    dedupeKey: opts.dedupeKey?.trim() || undefined,
    createdAt: now,
    version: 1,
    isExiting: false,
  };
}

function isDuplicateToast(a: FloatingToastItem, b: FloatingToastItem): boolean {
  if (a.isExiting || b.isExiting) return false;
  if (a.id === b.id) return true;
  if (a.dedupeKey && b.dedupeKey && a.dedupeKey === b.dedupeKey) return true;
  return (
    a.type === b.type &&
    a.title === b.title &&
    a.message === b.message
  );
}

/**
 * Adds a notification to the visible stack (up to maxVisible) or queues it.
 * Deduplicates against currently active (non-exiting) visible and queued notifications.
 */
export function enqueueToast(
  state: FloatingToastQueueState,
  item: FloatingToastItem,
  maxVisible = MAX_VISIBLE_TOASTS
): { state: FloatingToastQueueState; id: string; deduplicated: boolean } {
  const existingVisible = state.visible.find((t) => isDuplicateToast(t, item));
  if (existingVisible) {
    return { state, id: existingVisible.id, deduplicated: true };
  }

  const existingQueued = state.queued.find((t) => isDuplicateToast(t, item));
  if (existingQueued) {
    return { state, id: existingQueued.id, deduplicated: true };
  }

  const activeVisibleCount = state.visible.filter((t) => !t.isExiting).length;
  if (activeVisibleCount < maxVisible) {
    return {
      state: {
        visible: [item, ...state.visible],
        queued: state.queued,
      },
      id: item.id,
      deduplicated: false,
    };
  }

  return {
    state: {
      visible: state.visible,
      queued: [...state.queued, item],
    },
    id: item.id,
    deduplicated: false,
  };
}

export interface UpdateToastPatch {
  type?: FloatingToastType;
  title?: string;
  message?: string;
  duration?: number;
  persistent?: boolean;
  action?: FloatingToastAction | null;
  icon?: LucideIcon | null;
}

/**
 * Updates an existing toast in place (e.g., converting loading -> success/error)
 * without creating a second notification.
 */
export function updateToastInState(
  state: FloatingToastQueueState,
  id: string,
  patch: UpdateToastPatch,
  now = Date.now()
): FloatingToastQueueState {
  const applyPatch = (toast: FloatingToastItem): FloatingToastItem => {
    if (toast.id !== id) return toast;
    const nextType = patch.type ?? toast.type;
    const typeChanged = nextType !== toast.type;
    const nextPersistent =
      patch.persistent !== undefined
        ? patch.persistent
        : nextType === 'loading'
          ? true
          : typeChanged
            ? false
            : toast.persistent;
    const nextDuration =
      patch.duration !== undefined
        ? resolveToastDuration(nextType, patch.duration, nextPersistent)
        : typeChanged || patch.persistent !== undefined
          ? resolveToastDuration(nextType, undefined, nextPersistent)
          : toast.duration;

    const nextTitle =
      patch.title !== undefined
        ? patch.title.trim() || DEFAULT_TOAST_TITLES[nextType]
        : typeChanged && toast.title === DEFAULT_TOAST_TITLES[toast.type]
          ? DEFAULT_TOAST_TITLES[nextType]
          : toast.title;

    return {
      ...toast,
      type: nextType,
      title: nextTitle,
      message: patch.message !== undefined ? patch.message.trim() : toast.message,
      duration: nextDuration,
      persistent: nextPersistent,
      action:
        patch.action === null
          ? undefined
          : patch.action !== undefined
            ? patch.action
            : toast.action,
      icon:
        patch.icon === null
          ? undefined
          : patch.icon !== undefined
            ? patch.icon
            : toast.icon,
      createdAt: now,
      version: toast.version + 1,
      isExiting: false,
    };
  };

  return {
    visible: state.visible.map(applyPatch),
    queued: state.queued.map(applyPatch),
  };
}

/**
 * Marks a visible toast as exiting (for smooth exit animation) or removes it directly if queued.
 */
export function markToastExiting(
  state: FloatingToastQueueState,
  id: string
): FloatingToastQueueState {
  const inVisible = state.visible.some((t) => t.id === id);
  if (inVisible) {
    return {
      visible: state.visible.map((t) =>
        t.id === id ? { ...t, isExiting: true } : t
      ),
      queued: state.queued,
    };
  }
  return {
    visible: state.visible,
    queued: state.queued.filter((t) => t.id !== id),
  };
}

/**
 * Permanently removes a toast after its exit transition finishes and promotes
 * the next queued toast (FIFO) into the visible stack if capacity is available.
 */
export function removeToastAndPromote(
  state: FloatingToastQueueState,
  id: string,
  maxVisible = MAX_VISIBLE_TOASTS
): FloatingToastQueueState {
  const nextVisible = state.visible.filter((t) => t.id !== id);
  const nextQueued = state.queued.filter((t) => t.id !== id);

  const activeCount = nextVisible.filter((t) => !t.isExiting).length;
  if (activeCount < maxVisible && nextQueued.length > 0) {
    const slots = maxVisible - activeCount;
    const promoted = nextQueued.slice(0, slots);
    const remaining = nextQueued.slice(slots);
    return {
      visible: [...promoted.reverse(), ...nextVisible],
      queued: remaining,
    };
  }

  return {
    visible: nextVisible,
    queued: nextQueued,
  };
}

/**
 * Marks all currently visible toasts as exiting and clears the pending queue.
 */
export function markAllToastsExiting(
  state: FloatingToastQueueState
): FloatingToastQueueState {
  return {
    visible: state.visible.map((t) => ({ ...t, isExiting: true })),
    queued: [],
  };
}
