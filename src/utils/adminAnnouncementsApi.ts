import type { AdminAnnouncementRecord } from '../data/adminAnnouncementsMockData';
import type { SaveAnnouncementPayload } from '../context/AdminAnnouncementsContext';
import { requestJson } from './studentApi';
import type { PagedApiResponse } from './adminDashboardApi';

export const adminAnnouncementsApi = {
  listAnnouncements(token: string) {
    return requestJson<AdminAnnouncementRecord[]>('/api/v1/admin/announcements', { token });
  },

  listAnnouncementsPaged(
    token: string,
    params: {
      search?: string;
      status?: string;
      category?: string;
      audienceType?: string;
      fromDate?: string;
      toDate?: string;
      page?: number;
      size?: number;
    } = {}
  ) {
    const query = new URLSearchParams();
    if (params.search?.trim()) query.set('search', params.search.trim());
    if (params.status && params.status !== 'All') query.set('status', params.status);
    if (params.category && params.category !== 'All') query.set('category', params.category);
    if (params.audienceType && params.audienceType !== 'All') {
      query.set('audienceType', params.audienceType);
    }
    if (params.fromDate) query.set('fromDate', params.fromDate);
    if (params.toDate) query.set('toDate', params.toDate);
    query.set('page', String(params.page ?? 0));
    query.set('size', String(params.size ?? 15));
    return requestJson<PagedApiResponse<AdminAnnouncementRecord>>(
      `/api/v1/admin/announcements/paged?${query.toString()}`,
      { token }
    );
  },

  getAnnouncement(token: string, id: string) {
    return requestJson<AdminAnnouncementRecord>(
      `/api/v1/admin/announcements/${encodeURIComponent(id)}`,
      { token }
    );
  },

  createAnnouncement(token: string, payload: SaveAnnouncementPayload) {
    return requestJson<AdminAnnouncementRecord>('/api/v1/admin/announcements', {
      method: 'POST',
      body: JSON.stringify(payload),
      token,
    });
  },

  updateAnnouncement(token: string, id: string, payload: SaveAnnouncementPayload) {
    return requestJson<AdminAnnouncementRecord>(
      `/api/v1/admin/announcements/${encodeURIComponent(id)}`,
      {
        method: 'PUT',
        body: JSON.stringify(payload),
        token,
      }
    );
  },

  publishAnnouncement(token: string, id: string, notify = true) {
    return requestJson<AdminAnnouncementRecord>(
      `/api/v1/admin/announcements/${encodeURIComponent(id)}/publish`,
      {
        method: 'POST',
        body: JSON.stringify({ notify }),
        token,
      }
    );
  },

  scheduleAnnouncement(
    token: string,
    id: string,
    publishDateTime: string,
    expiryDateTime?: string
  ) {
    return requestJson<AdminAnnouncementRecord>(
      `/api/v1/admin/announcements/${encodeURIComponent(id)}/schedule`,
      {
        method: 'POST',
        body: JSON.stringify({ publishDateTime, expiryDateTime }),
        token,
      }
    );
  },

  unpublishAnnouncement(token: string, id: string) {
    return requestJson<AdminAnnouncementRecord>(
      `/api/v1/admin/announcements/${encodeURIComponent(id)}/unpublish`,
      {
        method: 'POST',
        token,
      }
    );
  },

  duplicateAnnouncement(token: string, id: string) {
    return requestJson<AdminAnnouncementRecord>(
      `/api/v1/admin/announcements/${encodeURIComponent(id)}/duplicate`,
      {
        method: 'POST',
        token,
      }
    );
  },

  archiveAnnouncement(token: string, id: string) {
    return requestJson<AdminAnnouncementRecord>(
      `/api/v1/admin/announcements/${encodeURIComponent(id)}/archive`,
      {
        method: 'POST',
        token,
      }
    );
  },

  deleteAnnouncement(token: string, id: string) {
    return requestJson<{ deleted: boolean }>(
      `/api/v1/admin/announcements/${encodeURIComponent(id)}`,
      {
        method: 'DELETE',
        token,
      }
    );
  },
};
