import { Bell } from 'lucide-react';
import type { DashboardNotification } from '../../data/dashboardMockData';
import { Modal } from '../common/Modal';
import { PrimaryButton } from '../common/PrimaryButton';

interface NotificationDetailModalProps {
  notification: DashboardNotification | null;
  onClose: () => void;
}

export function NotificationDetailModal({
  notification,
  onClose,
}: NotificationDetailModalProps) {
  return (
    <Modal
      isOpen={Boolean(notification)}
      onClose={onClose}
      title={notification?.title || 'Notification'}
      subtitle={notification?.timestamp}
      maxWidthClass="max-w-md"
      footer={
        <PrimaryButton type="button" fullWidth={false} onClick={onClose}>
          Close
        </PrimaryButton>
      }
    >
      {notification && (
        <div className="space-y-3">
          <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 border border-indigo-200/80 text-indigo-600">
            <Bell className="h-5 w-5" aria-hidden="true" />
          </div>
          <p className="text-sm text-slate-700 leading-relaxed">{notification.fullMessage}</p>
        </div>
      )}
    </Modal>
  );
}
