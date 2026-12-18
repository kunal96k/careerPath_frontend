import type { CompanyRecord } from '../data/adminCompaniesMockData';
import type {
  ApplicationInterviewRound,
  ShortcutInterviewMode,
} from '../data/adminApplicationsMockData';
import { getSafeExternalUrl } from './inputSecurity';

export const DEFAULT_VIRTUAL_PLATFORM = 'Microsoft Teams';
export const TECHNOKRAFT_OFFICE_VENUE_NAME = 'TechnoKraft Training & Solution Pvt. Ltd.';
export const TECHNOKRAFT_OFFICE_ADDRESS =
  "First Floor, Kanchawala Avenue, College Rd, above Viju's Dabeli, near BYK College, Kulkarni Baug, Nashik, Maharashtra 422005, India";

export const SHORTCUT_INTERVIEW_MODE_OPTIONS: Array<{
  value: ShortcutInterviewMode;
  label: string;
}> = [
  { value: 'Virtual', label: 'Virtual Mode' },
  { value: 'On-Campus (Company)', label: 'On-Campus (Company Address)' },
  { value: 'On Technokraft Office', label: 'On Technokraft Office' },
  { value: 'Other Venue', label: 'Other Venue' },
];

export const ROUND_SUGGESTIONS = [
  'Initial Screening',
  'Aptitude / Coding Assessment',
  'Technical Interview Round 1',
  'Technical Interview Round 2',
  'Managerial Round',
  'HR / Final Interview',
];

export function formatCompanyFullAddress(company?: CompanyRecord): string {
  if (!company) return '';
  if (company.address) {
    return [
      company.address.addressLine1,
      company.address.addressLine2,
      company.address.city,
      company.address.state,
      company.address.pinCode,
      company.address.country,
    ]
      .map((part) => (part ?? '').trim())
      .filter(Boolean)
      .join(', ');
  }
  return '';
}

export function buildModeLogisticsDefaults(
  mode: ShortcutInterviewMode,
  company?: CompanyRecord
): {
  platformName: string;
  meetingLink: string;
  venueName: string;
  venueAddress: string;
} {
  if (mode === 'Virtual') {
    return {
      platformName: DEFAULT_VIRTUAL_PLATFORM,
      meetingLink: '',
      venueName: '',
      venueAddress: '',
    };
  }
  if (mode === 'On-Campus (Company)') {
    return {
      platformName: '',
      meetingLink: '',
      venueName: company?.name?.trim() || 'Company Office / Campus',
      venueAddress: formatCompanyFullAddress(company),
    };
  }
  if (mode === 'On Technokraft Office') {
    return {
      platformName: '',
      meetingLink: '',
      venueName: TECHNOKRAFT_OFFICE_VENUE_NAME,
      venueAddress: TECHNOKRAFT_OFFICE_ADDRESS,
    };
  }
  return {
    platformName: '',
    meetingLink: '',
    venueName: '',
    venueAddress: '',
  };
}

export function validateShortcutInterviewInput(input: {
  roundName: string;
  scheduledDate: string;
  startTime: string;
  endTime?: string;
  mode: ShortcutInterviewMode;
  meetingLink?: string;
  venueName?: string;
  venueAddress?: string;
}): string | null {
  if (!input.roundName.trim()) {
    return 'Enter the interview round name.';
  }
  if (!input.scheduledDate.trim()) {
    return 'Select the interview date.';
  }
  if (!input.startTime.trim()) {
    return 'Select the interview start time.';
  }
  if (input.endTime?.trim() && input.endTime.trim() <= input.startTime.trim()) {
    return 'End time must be after the start time.';
  }
  if (input.mode === 'Virtual') {
    // Both platformName and meetingLink are optional for Virtual mode.
    if (input.meetingLink?.trim() && !getSafeExternalUrl(input.meetingLink.trim())) {
      return 'Enter a valid http:// or https:// meeting link (or leave it blank to add later).';
    }
    return null;
  }
  if (input.mode === 'On-Campus (Company)') {
    if (!input.venueAddress?.trim()) {
      return 'Company interview address is required for On-Campus interviews.';
    }
    return null;
  }
  if (input.mode === 'On Technokraft Office') {
    if (!input.venueAddress?.trim()) {
      return 'TechnoKraft office address cannot be empty.';
    }
    return null;
  }
  if (!input.venueName?.trim()) {
    return 'Enter the venue name for Other Venue mode.';
  }
  if (!input.venueAddress?.trim()) {
    return 'Enter the venue address for Other Venue mode.';
  }
  return null;
}

export function isInterviewRoundOpen(status: string): boolean {
  return status === 'Scheduled' || status === 'Rescheduled' || status === 'On Hold';
}

export function isInterviewRoundPastDue(
  round: Pick<ApplicationInterviewRound, 'status' | 'scheduledDate'>,
  todayIso: string = getTodayIstIso()
): boolean {
  return (
    (round.status === 'Scheduled' || round.status === 'Rescheduled') &&
    Boolean(round.scheduledDate) &&
    round.scheduledDate < todayIso
  );
}

export function getTodayIstIso(): string {
  try {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Kolkata',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(new Date());
  } catch {
    return new Date().toISOString().slice(0, 10);
  }
}

export function formatRoundSlotDisplay(dateIso: string, startTime: string, endTime?: string): string {
  if (!dateIso) return 'Date TBD';
  const timePart = endTime ? `${startTime} – ${endTime}` : startTime;
  return `${dateIso} · ${timePart}`;
}

export function formatRoundLocationSummary(round: ApplicationInterviewRound): string {
  if (round.mode === 'Virtual') {
    const plat = round.platformName?.trim();
    const hasLink = Boolean(round.meetingLink?.trim());
    if (plat && hasLink) return `${plat} · Link ready`;
    if (plat) return `${plat} · Link to be shared`;
    if (hasLink) return 'Virtual · Link ready';
    return 'Virtual · Platform & link pending';
  }
  if (round.mode === 'On Technokraft Office') {
    return `TechnoKraft Office · ${round.venueAddress || TECHNOKRAFT_OFFICE_ADDRESS}`;
  }
  if (round.mode === 'On-Campus (Company)') {
    const parts = [round.venueName, round.venueAddress].filter((v) => Boolean(v?.trim()));
    return parts.join(' · ') || 'Company Campus';
  }
  const otherParts = [round.venueName, round.venueAddress].filter((v) => Boolean(v?.trim()));
  return otherParts.join(' · ') || 'Other Venue';
}

export interface InterviewRoundsSummary {
  total: number;
  activeCount: number;
  postponedCount: number;
  completedCount: number;
  cancelledCount: number;
  onHoldCount: number;
  noShowCount: number;
  allCancelled: boolean;
  hasMissingVirtualLink: boolean;
  latestRound?: ApplicationInterviewRound;
  nextUpcomingRound?: ApplicationInterviewRound;
}

export function summarizeApplicationInterviewRounds(
  rounds: ApplicationInterviewRound[] = []
): InterviewRoundsSummary {
  const ordered = [...rounds].sort((a, b) => a.roundNumber - b.roundNumber);
  const active = ordered.filter((r) => r.status === 'Scheduled' || r.status === 'Rescheduled');
  const postponed = ordered.filter((r) => r.status === 'Rescheduled' || r.rescheduleCount > 0);
  const completed = ordered.filter((r) => r.status === 'Completed');
  const cancelled = ordered.filter((r) => r.status === 'Cancelled');
  const onHold = ordered.filter((r) => r.status === 'On Hold');
  const noShow = ordered.filter((r) => r.status === 'No Show');

  return {
    total: ordered.length,
    activeCount: active.length,
    postponedCount: postponed.length,
    completedCount: completed.length,
    cancelledCount: cancelled.length,
    onHoldCount: onHold.length,
    noShowCount: noShow.length,
    allCancelled: ordered.length > 0 && cancelled.length === ordered.length,
    hasMissingVirtualLink: active.some(
      (r) => r.mode === 'Virtual' && !r.meetingLink?.trim()
    ),
    latestRound: ordered.length > 0 ? ordered[ordered.length - 1] : undefined,
    nextUpcomingRound: active[0] ?? onHold[0],
  };
}
