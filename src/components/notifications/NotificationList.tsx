import type {
  NotificationActionType,
  StudentNotification,
} from '../../data/notificationsMockData';
import { NotificationCard } from './NotificationCard';

interface NotificationListProps {
  notifications: StudentNotification[];
  onOpenDetails: (notification: StudentNotification) => void;
  onTriggerAction: (notification: StudentNotification, actionType: NotificationActionType) => void;
  onToggleRead: (id: string) => void;
  onRequestDismiss: (notification: StudentNotification) => void;
}

export function NotificationList({
  notifications,
  onOpenDetails,
  onTriggerAction,
  onToggleRead,
  onRequestDismiss,
}: NotificationListProps) {
  return (
    <section aria-label="Notifications feed" className="space-y-3">
      {notifications.map((notification) => (
        <NotificationCard
          key={notification.id}
          notification={notification}
          onOpenDetails={onOpenDetails}
          onTriggerAction={onTriggerAction}
          onToggleRead={onToggleRead}
          onRequestDismiss={onRequestDismiss}
        />
      ))}
    </section>
  );
}
