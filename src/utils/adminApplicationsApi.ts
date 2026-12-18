import type {
  AdminApplicationStatus,
  AdminManagedApplication,
  OfferResponseStatus,
  RejectionCategory,
  ShortcutInterviewMode,
} from '../data/adminApplicationsMockData';
import { downloadAuthenticatedFile, requestJson } from './studentApi';
import type { PagedApiResponse } from './adminDashboardApi';

export interface ApplicationFilterOptions {
  courses: string[];
  batches: string[];
}

export interface UpdateAdminApplicationStatusPayload {
  nextStatus: AdminApplicationStatus;
  reason?: string;
  internalRemark?: string;
  rejectionCategory?: RejectionCategory;
  authorizedOverride?: boolean;
}

export interface IssueApplicationOfferPayload {
  offeredDesignation: string;
  offeredCtc: string;
  offerIssueDate: string;
  offerResponseDeadline: string;
  offerLetterFileName?: string;
  offerNotes?: string;
}

export interface ScheduleInterviewRoundPayload {
  roundName: string;
  scheduledDate: string;
  startTime: string;
  endTime?: string;
  mode: ShortcutInterviewMode;
  platformName?: string;
  meetingLink?: string;
  venueName?: string;
  venueAddress?: string;
  instructions?: string;
  autoCompletePriorRound?: boolean;
  allowConflictOverride?: boolean;
}

export type InterviewRoundActionType =
  | 'POSTPONE'
  | 'CANCEL'
  | 'COMPLETE'
  | 'NO_SHOW'
  | 'HOLD'
  | 'EDIT';

export interface UpdateInterviewRoundActionPayload {
  action: InterviewRoundActionType;
  roundName?: string;
  scheduledDate?: string;
  startTime?: string;
  endTime?: string;
  mode?: ShortcutInterviewMode;
  platformName?: string;
  meetingLink?: string;
  venueName?: string;
  venueAddress?: string;
  instructions?: string;
  outcome?: 'Cleared' | 'Selected' | 'Rejected' | 'On Hold';
  reason?: string;
  allowConflictOverride?: boolean;
}

export const adminApplicationsApi = {
  listApplications(token: string, status = 'All') {
    const query =
      status && status !== 'All' ? `?status=${encodeURIComponent(status)}` : '';
    return requestJson<AdminManagedApplication[]>(`/api/v1/admin/applications${query}`, {
      token,
    });
  },

  listApplicationsPaged(
    token: string,
    params: {
      search?: string;
      status?: string;
      course?: string;
      batch?: string;
      fromDate?: string;
      toDate?: string;
      page?: number;
      size?: number;
    } = {}
  ) {
    const query = new URLSearchParams();
    if (params.search?.trim()) query.set('search', params.search.trim());
    if (params.status && params.status !== 'All') query.set('status', params.status);
    if (params.course && params.course !== 'All') query.set('course', params.course);
    if (params.batch && params.batch !== 'All') query.set('batch', params.batch);
    if (params.fromDate) query.set('fromDate', params.fromDate);
    if (params.toDate) query.set('toDate', params.toDate);
    query.set('page', String(params.page ?? 0));
    query.set('size', String(params.size ?? 15));
    return requestJson<PagedApiResponse<AdminManagedApplication>>(
      `/api/v1/admin/applications/paged?${query.toString()}`,
      { token }
    );
  },

  getFilterOptions(token: string) {
    return requestJson<ApplicationFilterOptions>(
      '/api/v1/admin/applications/filter-options',
      { token }
    );
  },

  getApplication(token: string, applicationId: string) {
    return requestJson<AdminManagedApplication>(
      `/api/v1/admin/applications/${encodeURIComponent(applicationId)}`,
      { token }
    );
  },

  updateStatus(
    token: string,
    applicationId: string,
    payload: UpdateAdminApplicationStatusPayload
  ) {
    return requestJson<AdminManagedApplication>(
      `/api/v1/admin/applications/${encodeURIComponent(applicationId)}/status`,
      {
        method: 'PATCH',
        body: JSON.stringify(payload),
        token,
      }
    );
  },

  updateReviewSubStatus(
    token: string,
    applicationId: string,
    subStatus: 'Pending Review' | 'Reviewed'
  ) {
    return requestJson<AdminManagedApplication>(
      `/api/v1/admin/applications/${encodeURIComponent(applicationId)}/review-substatus`,
      {
        method: 'PATCH',
        body: JSON.stringify({ subStatus }),
        token,
      }
    );
  },

  issueOffer(
    token: string,
    applicationId: string,
    payload: IssueApplicationOfferPayload
  ) {
    return requestJson<AdminManagedApplication>(
      `/api/v1/admin/applications/${encodeURIComponent(applicationId)}/offer`,
      {
        method: 'POST',
        body: JSON.stringify(payload),
        token,
      }
    );
  },

  updateOfferResponse(
    token: string,
    applicationId: string,
    responseStatus: OfferResponseStatus,
    note?: string
  ) {
    return requestJson<AdminManagedApplication>(
      `/api/v1/admin/applications/${encodeURIComponent(applicationId)}/offer-response`,
      {
        method: 'PATCH',
        body: JSON.stringify({ responseStatus, note }),
        token,
      }
    );
  },

  uploadOfferLetter(token: string, applicationId: string, fileName: string) {
    return requestJson<AdminManagedApplication>(
      `/api/v1/admin/applications/${encodeURIComponent(applicationId)}/offer-letter`,
      {
        method: 'POST',
        body: JSON.stringify({ fileName }),
        token,
      }
    );
  },

  uploadOfferLetterFile(token: string, applicationId: string, file: File) {
    const formData = new FormData();
    formData.append('file', file);
    return requestJson<AdminManagedApplication>(
      `/api/v1/admin/applications/${encodeURIComponent(applicationId)}/offer-letter/file`,
      {
        method: 'POST',
        body: formData,
        token,
      }
    );
  },

  async downloadOfferLetterFile(token: string, applicationId: string, fileName: string) {
    try {
      await downloadAuthenticatedFile(
        `/api/v1/admin/applications/${encodeURIComponent(applicationId)}/offer-letter/file?download=true`,
        token,
        fileName || 'offer-letter.pdf'
      );
    } catch {
      throw new Error('No uploaded offer letter PDF is stored for this application yet.');
    }
  },

  addInternalNote(token: string, applicationId: string, text: string) {
    return requestJson<AdminManagedApplication>(
      `/api/v1/admin/applications/${encodeURIComponent(applicationId)}/notes`,
      {
        method: 'POST',
        body: JSON.stringify({ text }),
        token,
      }
    );
  },

  scheduleInterviewRound(
    token: string,
    applicationId: string,
    payload: ScheduleInterviewRoundPayload
  ) {
    return requestJson<AdminManagedApplication>(
      `/api/v1/admin/applications/${encodeURIComponent(applicationId)}/interviews`,
      {
        method: 'POST',
        body: JSON.stringify(payload),
        token,
      }
    );
  },

  updateInterviewRound(
    token: string,
    applicationId: string,
    roundId: string,
    payload: UpdateInterviewRoundActionPayload
  ) {
    return requestJson<AdminManagedApplication>(
      `/api/v1/admin/applications/${encodeURIComponent(applicationId)}/interviews/${encodeURIComponent(roundId)}`,
      {
        method: 'PATCH',
        body: JSON.stringify(payload),
        token,
      }
    );
  },
};
