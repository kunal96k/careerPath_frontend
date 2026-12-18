import { AlertTriangle } from 'lucide-react';
import type { StudentNotification } from '../../data/notificationsMockData';
import { Modal } from '../common/Modal';
import { PrimaryButton } from '../common/PrimaryButton';

interface DismissNotificationModalProps {
  notification: StudentNotification | null;
  onCancel: () => void;
  onConfirm: (id: string) => void;
}

export function DismissNotificationModal({
  notification,
  onCancel,
  onConfirm,
}: DismissNotificationModalProps) {
  return (
    <Modal
      isOpen={Boolean(notification)}
      onClose={onCancel}
      title="Dismiss Notification?"
      subtitle="This will remove the notification from your feed."
      maxWidthClass="max-w-md"
      footer={
        <div className="w-full flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2">
          <PrimaryButton
            type="button"
            variant="secondary"
            fullWidth={false}
            onClick={onCancel}
            className="w-full sm:w-auto"
          >
            Cancel
          </PrimaryButton>
          <button
            type="button"
            onClick={() => {
              if (notification) onConfirm(notification.id);
            }}
            className="w-full sm:w-auto inline-flex items-center justify-center min-h-[42px] rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700 transition-colors cursor-pointer"
          >
            Dismiss Notification
          </button>
        </div>
      }
    >
      {notification && (
        <div className="space-y-4">
          <div className="flex items-start gap-3 rounded-xl border border-rose-200/80 bg-rose-50/60 p-3.5">
            <AlertTriangle className="h-4.5 w-4.5 text-rose-600 shrink-0 mt-0.5" aria-hidden="true" />
            <div className="min-w-0 space-y-1">
              <p className="text-sm font-semibold text-slate-900 break-words">
                {notification.title}
              </p>
              <p className="text-xs text-slate-600 leading-relaxed break-words">
                {notification.message}
              </p>
            </div>
          </div>
          <p className="text-xs text-slate-500 leading-relaxed">
            Dismissing removes this alert from your notifications list only. Your underlying job
            applications and interview schedules remain unchanged.
          </p>
        </div>
      )}
    </Modal>
  );
}
