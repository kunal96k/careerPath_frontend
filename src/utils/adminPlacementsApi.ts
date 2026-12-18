import type {
  AdminPlacementRecord,
  JoiningStatus,
} from '../data/adminPlacementsMockData';
import type { SavePlacementPayload } from '../context/AdminPlacementsContext';
import { requestJson } from './studentApi';
import type { PagedApiResponse } from './adminDashboardApi';

export interface PlacementFilterOptionsDto {
  courses: string[];
  batches: string[];
  companies: Array<{ id: string; name: string }>;
}

export const adminPlacementsApi = {
  listPlacements(token: string) {
    return requestJson<AdminPlacementRecord[]>('/api/v1/admin/placements', { token });
  },

  listPlacementsPaged(
    token: string,
    params: {
      search?: string;
      placementStatus?: string;
      joiningStatus?: string;
      course?: string;
      batch?: string;
      companyId?: string;
      fromDate?: string;
      toDate?: string;
      includeArchived?: boolean;
      page?: number;
      size?: number;
    } = {}
  ) {
    const query = new URLSearchParams();
    if (params.search?.trim()) query.set('search', params.search.trim());
    if (params.placementStatus && params.placementStatus !== 'All') {
      query.set('placementStatus', params.placementStatus);
    }
    if (params.joiningStatus && params.joiningStatus !== 'All') {
      query.set('joiningStatus', params.joiningStatus);
    }
    if (params.course && params.course !== 'All') query.set('course', params.course);
    if (params.batch && params.batch !== 'All') query.set('batch', params.batch);
    if (params.companyId && params.companyId !== 'All') query.set('companyId', params.companyId);
    if (params.fromDate) query.set('fromDate', params.fromDate);
    if (params.toDate) query.set('toDate', params.toDate);
    if (typeof params.includeArchived === 'boolean') {
      query.set('includeArchived', String(params.includeArchived));
    }
    query.set('page', String(params.page ?? 0));
    query.set('size', String(params.size ?? 15));
    return requestJson<PagedApiResponse<AdminPlacementRecord>>(
      `/api/v1/admin/placements/paged?${query.toString()}`,
      { token }
    );
  },

  getFilterOptions(token: string) {
    return requestJson<PlacementFilterOptionsDto>('/api/v1/admin/placements/filter-options', {
      token,
    });
  },

  getPlacement(token: string, id: string) {
    return requestJson<AdminPlacementRecord>(
      `/api/v1/admin/placements/${encodeURIComponent(id)}`,
      { token }
    );
  },

  createPlacement(token: string, payload: SavePlacementPayload) {
    return requestJson<AdminPlacementRecord>('/api/v1/admin/placements', {
      method: 'POST',
      body: JSON.stringify(payload),
      token,
    });
  },

  updatePlacement(token: string, id: string, payload: SavePlacementPayload) {
    return requestJson<AdminPlacementRecord>(
      `/api/v1/admin/placements/${encodeURIComponent(id)}`,
      {
        method: 'PUT',
        body: JSON.stringify(payload),
        token,
      }
    );
  },

  updateJoiningStatus(
    token: string,
    id: string,
    joiningStatus: JoiningStatus,
    actualJoiningDate?: string,
    note?: string
  ) {
    return requestJson<AdminPlacementRecord>(
      `/api/v1/admin/placements/${encodeURIComponent(id)}/joining`,
      {
        method: 'PATCH',
        body: JSON.stringify({ joiningStatus, actualJoiningDate, note }),
        token,
      }
    );
  },

  cancelPlacement(token: string, id: string, reason: string) {
    return requestJson<AdminPlacementRecord>(
      `/api/v1/admin/placements/${encodeURIComponent(id)}/cancel`,
      {
        method: 'POST',
        body: JSON.stringify({ reason }),
        token,
      }
    );
  },

  archivePlacement(token: string, id: string) {
    return requestJson<AdminPlacementRecord>(
      `/api/v1/admin/placements/${encodeURIComponent(id)}/archive`,
      {
        method: 'POST',
        token,
      }
    );
  },
};
