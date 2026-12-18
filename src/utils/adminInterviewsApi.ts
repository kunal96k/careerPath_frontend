import type {
  AdminInterviewRecord,
  InterviewFeedback,
  InterviewResult,
} from '../data/adminInterviewsMockData';
import type {
  RescheduleInterviewPayload,
  ScheduleInterviewPayload,
  SubmitFeedbackPayload,
} from '../context/AdminInterviewsContext';
import { requestJson } from './studentApi';
import type { PagedApiResponse } from './adminDashboardApi';

export type AdminInterviewFeedbackDto = InterviewFeedback;

export const adminInterviewsApi = {
  listInterviews(token: string) {
    return requestJson<AdminInterviewRecord[]>('/api/v1/admin/interviews', { token });
  },

  listInterviewsPaged(
    token: string,
    params: {
      search?: string;
      status?: string;
      mode?: string;
      interviewType?: string;
      fromDate?: string;
      toDate?: string;
      page?: number;
      size?: number;
    } = {}
  ) {
    const query = new URLSearchParams();
    if (params.search?.trim()) query.set('search', params.search.trim());
    if (params.status && params.status !== 'All') query.set('status', params.status);
    if (params.mode && params.mode !== 'All') query.set('mode', params.mode);
    if (params.interviewType && params.interviewType !== 'All') {
      query.set('interviewType', params.interviewType);
    }
    if (params.fromDate) query.set('fromDate', params.fromDate);
    if (params.toDate) query.set('toDate', params.toDate);
    query.set('page', String(params.page ?? 0));
    query.set('size', String(params.size ?? 15));
    return requestJson<PagedApiResponse<AdminInterviewRecord>>(
      `/api/v1/admin/interviews/paged?${query.toString()}`,
      { token }
    );
  },

  getInterview(token: string, id: string) {
    return requestJson<AdminInterviewRecord>(
      `/api/v1/admin/interviews/${encodeURIComponent(id)}`,
      { token }
    );
  },

  scheduleInterview(token: string, payload: ScheduleInterviewPayload) {
    return requestJson<AdminInterviewRecord>('/api/v1/admin/interviews', {
      method: 'POST',
      body: JSON.stringify(payload),
      token,
    });
  },

  updateInterview(token: string, id: string, payload: ScheduleInterviewPayload) {
    return requestJson<AdminInterviewRecord>(
      `/api/v1/admin/interviews/${encodeURIComponent(id)}`,
      {
        method: 'PUT',
        body: JSON.stringify(payload),
        token,
      }
    );
  },

  rescheduleInterview(token: string, id: string, payload: RescheduleInterviewPayload) {
    return requestJson<AdminInterviewRecord>(
      `/api/v1/admin/interviews/${encodeURIComponent(id)}/reschedule`,
      {
        method: 'POST',
        body: JSON.stringify(payload),
        token,
      }
    );
  },

  cancelInterview(token: string, id: string, reason: string) {
    return requestJson<AdminInterviewRecord>(
      `/api/v1/admin/interviews/${encodeURIComponent(id)}/cancel`,
      {
        method: 'POST',
        body: JSON.stringify({ reason }),
        token,
      }
    );
  },

  markCompleted(token: string, id: string) {
    return requestJson<AdminInterviewRecord>(
      `/api/v1/admin/interviews/${encodeURIComponent(id)}/complete`,
      {
        method: 'POST',
        token,
      }
    );
  },

  confirmSlot(token: string, id: string) {
    return requestJson<AdminInterviewRecord>(
      `/api/v1/admin/interviews/${encodeURIComponent(id)}/confirm`,
      {
        method: 'POST',
        token,
      }
    );
  },

  submitFeedback(token: string, id: string, payload: SubmitFeedbackPayload) {
    return requestJson<AdminInterviewRecord>(
      `/api/v1/admin/interviews/${encodeURIComponent(id)}/feedback`,
      {
        method: 'POST',
        body: JSON.stringify(payload),
        token,
      }
    );
  },

  updateResult(token: string, id: string, result: InterviewResult, remark?: string) {
    return requestJson<AdminInterviewRecord>(
      `/api/v1/admin/interviews/${encodeURIComponent(id)}/result`,
      {
        method: 'PATCH',
        body: JSON.stringify({ result, remark }),
        token,
      }
    );
  },
};
