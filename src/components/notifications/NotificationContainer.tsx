import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { ToastNotification } from './ToastNotification';
import type { FloatingToastItem } from './notificationUtils';

interface NotificationContainerProps {
  toasts: FloatingToastItem[];
  queuedCount: number;
  onDismiss: (id: string) => void;
  onDismissAll: () => void;
}

const PORTAL_ROOT_ID = 'careerpath-toast-root';

function getOrCreatePortalRoot(): HTMLElement | null {
  if (typeof document === 'undefined') return null;
  let root = document.getElementById(PORTAL_ROOT_ID);
  if (!root) {
    root = document.createElement('div');
    root.id = PORTAL_ROOT_ID;
    document.body.appendChild(root);
  }
  return root;
}

export function NotificationContainer({
  toasts,
  queuedCount,
  onDismiss,
  onDismissAll,
}: NotificationContainerProps) {
  const [portalRoot, setPortalRoot] = useState<HTMLElement | null>(() =>
    getOrCreatePortalRoot()
  );

  useEffect(() => {
    if (!portalRoot) {
      setPortalRoot(getOrCreatePortalRoot());
    }
  }, [portalRoot]);

  if (!portalRoot || toasts.length === 0) {
    return null;
  }

  const activeCount = toasts.filter((t) => !t.isExiting).length;

  return createPortal(
    <div
      aria-label="Application notifications"
      data-testid="floating-notification-container"
      className="fixed inset-x-3 bottom-[max(14px,env(safe-area-inset-bottom))] mx-auto sm:mx-0 sm:inset-x-auto sm:bottom-5 sm:right-5 lg:bottom-6 lg:right-6 z-[9999] pointer-events-none flex flex-col gap-2 sm:w-[372px] max-w-[400px] sm:max-w-[calc(100vw-32px)]"
    >
      {(activeCount >= 2 || queuedCount > 0) && (
        <div className="pointer-events-auto flex items-center justify-end gap-1.5 px-0.5">
          {queuedCount > 0 && (
            <span
              data-testid="floating-toast-queued-count"
              className="rounded-md border border-slate-200/90 dark:border-slate-700/80 bg-white/95 dark:bg-slate-900/95 px-2 py-0.5 font-mono text-[11px] font-medium text-slate-600 dark:text-slate-300 shadow-xs backdrop-blur-md"
            >
              +{queuedCount} queued
            </span>
          )}
          <button
            type="button"
            onClick={onDismissAll}
            data-testid="floating-toast-dismiss-all"
            className="rounded-md border border-slate-200/90 dark:border-slate-700/80 bg-white/95 dark:bg-slate-900/95 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600 dark:text-slate-300 shadow-xs backdrop-blur-md hover:border-slate-300 hover:text-slate-900 dark:hover:border-slate-600 dark:hover:text-white transition-colors cursor-pointer"
          >
            Dismiss all
          </button>
        </div>
      )}

      {toasts.map((toast) => (
        <ToastNotification key={toast.id} toast={toast} onDismiss={onDismiss} />
      ))}
    </div>,
    portalRoot
  );
}
