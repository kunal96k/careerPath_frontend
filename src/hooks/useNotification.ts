import { useContext } from 'react';
import {
  FloatingNotificationContext,
  type FloatingNotificationApi,
} from '../components/notifications/NotificationProvider';

export function useNotification(): FloatingNotificationApi {
  const ctx = useContext(FloatingNotificationContext);
  if (!ctx) {
    throw new Error(
      'useNotification must be used within FloatingNotificationProvider'
    );
  }
  return ctx;
}
