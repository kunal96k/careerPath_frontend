import type { AdminNotificationRecord } from '../data/adminNotificationsMockData';
import type { StudentNotification } from '../data/notificationsMockData';
import { requestJson } from './studentApi';
import type { PagedApiResponse } from './adminDashboardApi';

export interface AdminAlertSettingsDto {
  newDeviceLoginAlert: boolean;
  newStudentApplicationAlert: boolean;
  newStudentRegistrationAlert: boolean;
}

export const adminNotificationsApi = {
  list(token: string) {
    return requestJson<AdminNotificationRecord[]>('/api/v1/admin/notifications', { token });
  },
  listPaged(
    token: string,
    params: { search?: string; category?: string; readState?: string; page?: number; size?: number } = {}
  ) {
    const query = new URLSearchParams();
    if (params.search?.trim()) query.set('search', params.search.trim());
    if (params.category && params.category !== 'All') query.set('category', params.category);
    if (params.readState) query.set('readState', params.readState);
    query.set('page', String(params.page ?? 0));
    query.set('size', String(params.size ?? 15));
    return requestJson<PagedApiResponse<AdminNotificationRecord>>(
      `/api/v1/admin/notifications/paged?${query.toString()}`,
      { token }
    );
  },
  getAlertSettings(token: string) {
    return requestJson<AdminAlertSettingsDto>('/api/v1/admin/notifications/alert-settings', {
      token,
    });
  },
  updateAlertSettings(token: string, payload: AdminAlertSettingsDto) {
    return requestJson<AdminAlertSettingsDto>('/api/v1/admin/notifications/alert-settings', {
      method: 'PUT',
      body: JSON.stringify(payload),
      token,
    });
  },
  markRead(token: string, id: string) {
    return requestJson<AdminNotificationRecord>(
      `/api/v1/admin/notifications/${encodeURIComponent(id)}/read`,
      { method: 'PATCH', token }
    );
  },
  markUnread(token: string, id: string) {
    return requestJson<AdminNotificationRecord>(
      `/api/v1/admin/notifications/${encodeURIComponent(id)}/unread`,
      { method: 'PATCH', token }
    );
  },
  markAllRead(token: string) {
    return requestJson<{ ok: boolean }>('/api/v1/admin/notifications/read-all', {
      method: 'PATCH',
      token,
    });
  },
  dismiss(token: string, id: string) {
    return requestJson<{ dismissed: boolean }>(
      `/api/v1/admin/notifications/${encodeURIComponent(id)}`,
      { method: 'DELETE', token }
    );
  },
};

export const studentNotificationsApi = {
  list(token: string) {
    return requestJson<StudentNotification[]>('/api/v1/student/notifications', { token });
  },
  listPaged(
    token: string,
    params: { search?: string; category?: string; readState?: string; page?: number; size?: number } = {}
  ) {
    const query = new URLSearchParams();
    if (params.search?.trim()) query.set('search', params.search.trim());
    if (params.category && params.category !== 'All') query.set('category', params.category);
    if (params.readState) query.set('readState', params.readState);
    query.set('page', String(params.page ?? 0));
    query.set('size', String(params.size ?? 15));
    return requestJson<PagedApiResponse<StudentNotification>>(
      `/api/v1/student/notifications/paged?${query.toString()}`,
      { token }
    );
  },
  markRead(token: string, id: string) {
    return requestJson<StudentNotification>(
      `/api/v1/student/notifications/${encodeURIComponent(id)}/read`,
      { method: 'PATCH', token }
    );
  },
  markUnread(token: string, id: string) {
    return requestJson<StudentNotification>(
      `/api/v1/student/notifications/${encodeURIComponent(id)}/unread`,
      { method: 'PATCH', token }
    );
  },
  markAllRead(token: string) {
    return requestJson<{ ok: boolean }>('/api/v1/student/notifications/read-all', {
      method: 'PATCH',
      token,
    });
  },
  dismiss(token: string, id: string) {
    return requestJson<{ dismissed: boolean }>(
      `/api/v1/student/notifications/${encodeURIComponent(id)}`,
      { method: 'DELETE', token }
    );
  },
};
