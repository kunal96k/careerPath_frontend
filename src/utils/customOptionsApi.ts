import { requestJson } from './studentApi';

export type CustomOptionFieldKey = 'COMPANY_INDUSTRY' | 'JOB_CATEGORY';

export interface CustomDropdownOptionsResponse {
  field: CustomOptionFieldKey;
  options: string[];
}

export const OTHER_OPTION_VALUE = '__OTHER__';

export function mergeDropdownOptions(...lists: Array<readonly (string | undefined | null)[]>): string[] {
  const seen = new Map<string, string>();
  for (const list of lists) {
    for (const raw of list) {
      const trimmed = (raw ?? '').trim();
      if (!trimmed) continue;
      const lower = trimmed.toLowerCase();
      if (lower === 'other' || lower === OTHER_OPTION_VALUE.toLowerCase()) continue;
      if (!seen.has(lower)) {
        seen.set(lower, trimmed);
      }
    }
  }
  return Array.from(seen.values());
}

export const customOptionsApi = {
  listOptions(token: string, field: CustomOptionFieldKey) {
    return requestJson<CustomDropdownOptionsResponse>(
      `/api/v1/admin/custom-options?field=${encodeURIComponent(field)}`,
      { token }
    );
  },

  saveOption(token: string, field: CustomOptionFieldKey, value: string) {
    return requestJson<CustomDropdownOptionsResponse>('/api/v1/admin/custom-options', {
      method: 'POST',
      body: JSON.stringify({ field, value: value.trim() }),
      token,
    });
  },
};
