import type { ApplicationInterviewRound } from '../data/adminApplicationsMockData';
import type { ApplicationStatus } from '../data/dashboardMockData';
import type { StudentApplication } from '../data/applicationsMockData';
import type {
  EducationOption,
  ExperienceLevel,
  JobListing,
  JobType,
  SalaryBand,
  WorkMode,
} from '../data/jobsMockData';
import { requestJson } from './studentApi';

export interface StudentJobAssignmentDto {
  id: string;
  studentId: string;
  jobId: string;
  companyId: string;
  jobCode: string;
  jobTitle: string;
  companyName: string;
  companyLogoUrl?: string;
  location: string;
  employmentType: string;
  workMode: string;
  salaryDisplay: string;
  deadline: string;
  jobStatus: string;
  assignmentStatus: 'Assigned' | 'Applied' | string;
  assignedBy: string;
  assignedDate: string;
  appliedAt: string;
  notes: string;
}

export interface AssignStudentJobsPayload {
  jobIds: number[];
  notes?: string;
  actorName?: string;
}

export interface StudentAssignmentPageResponse {
  items: StudentJobAssignmentDto[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export interface PagedResponseDto<T> {
  items: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export interface StudentPlacementDto {
  id: string;
  placementCode: string;
  companyId: string;
  companyName: string;
  companyInitials: string;
  companyLogoTint: string;
  hasCompanyLogo: boolean;
  jobTitle: string;
  designation: string;
  department: string;
  employmentType: string;
  workLocation: string;
  workMode: string;
  academicYear: string;
  salaryType: string;
  annualCtcLpa?: number | null;
  monthlyAmount?: number | null;
  currency: string;
  additionalBenefits?: string | null;
  compensationRemarks?: string | null;
  offerDate: string;
  offerAcceptanceDate?: string | null;
  placementDate: string;
  expectedJoiningDate?: string | null;
  actualJoiningDate?: string | null;
  placementStatus: string;
  joiningStatus: string;
}

export interface PlacementAnnouncementCardDto {
  id: string;
  badge: string;
  title: string;
  description: string;
  publishedDate: string;
  author: string;
  fullContent?: string;
}

export interface StudentDashboardResponseDto {
  stats: {
    totalApplications: number;
    assignedJobsCount: number;
    underReviewCount: number;
    interviewsScheduledCount: number;
    offersReceivedCount: number;
    unreadNotificationsCount: number;
    placementsCount: number;
  };
  placementAnnouncement: PlacementAnnouncementCardDto | null;
  recommendedJobs: StudentAssignedJobDto[];
  recentApplications: StudentApplicationDto[];
  placements: StudentPlacementDto[];
}

export interface StudentAssignedJobDto extends Omit<
  JobListing,
  'employmentType' | 'workMode' | 'salaryBand' | 'experienceRequired' | 'educationRequired'
> {
  jobCode: string;
  companyId: string;
  employmentType: JobType;
  workMode: WorkMode;
  salaryBand: SalaryBand;
  experienceRequired: ExperienceLevel;
  educationRequired: EducationOption[];
  applied: boolean;
  applicationId: string;
  applicationStatus: string;
  appliedAt: string;
  assignedBy: string;
  assignedDate: string;
  assignmentNotes: string;
}

export interface ApplyToAssignedJobPayload {
  message?: string;
  resumeFileName?: string;
}

export interface StudentApplicationDto {
  id: string;
  applicationCode: string;
  jobId: string;
  companyId: string;
  company: string;
  companyInitials: string;
  companyTint: string;
  companyLogoUrl?: string;
  companyWebsite?: string;
  jobTitle: string;
  jobDescriptionSummary?: string;
  location: string;
  salaryPackage: string;
  employmentType: string;
  workMode: string;
  skills?: string[];
  status: string;
  appliedDate: string;
  appliedAt: string;
  lastUpdatedDate?: string;
  lastUpdatedTimestamp?: string;
  resumeFileName: string;
  coverMessage: string;
  rejectionCategory?: string | null;
  rejectionReason?: string | null;
  withdrawalReason?: string | null;
  offer?: {
    offeredDesignation: string;
    offeredCtc: string;
    offerIssueDate: string;
    offerResponseDeadline: string;
    offerResponseStatus: 'Pending' | 'Accepted' | 'Declined' | string;
    offerLetterFileName?: string | null;
    offerNotes?: string | null;
  } | null;
  timeline?: Array<{
    id: string;
    stage: string;
    title: string;
    dateTime: string;
    description: string;
    completed: boolean;
    current: boolean;
  }>;
  interviewRounds?: ApplicationInterviewRound[];
}

const VALID_JOB_TYPES: Set<string> = new Set(['Full-time', 'Internship', 'Part-time', 'Contract']);
const VALID_WORK_MODES: Set<string> = new Set(['On-site', 'Hybrid', 'Remote']);

function normalizeJobType(value: string): JobType {
  return VALID_JOB_TYPES.has(value) ? (value as JobType) : 'Full-time';
}

function normalizeWorkMode(value: string): WorkMode {
  return VALID_WORK_MODES.has(value) ? (value as WorkMode) : 'On-site';
}

export function mapAssignedJobToListing(dto: StudentAssignedJobDto): JobListing & {
  jobCode?: string;
  assignedBy?: string;
  assignedDate?: string;
  assignmentNotes?: string;
} {
  return {
    ...dto,
    employmentType: normalizeJobType(dto.employmentType),
    workMode: normalizeWorkMode(dto.workMode),
    educationRequired:
      dto.educationRequired && dto.educationRequired.length > 0
        ? dto.educationRequired
        : ['Any Tech Graduate'],
  };
}

export function mapApplicationDtoToStudentApplication(
  dto: StudentApplicationDto,
  matchedJob?: JobListing
): StudentApplication {
  const status = (dto.status || 'Applied') as ApplicationStatus;
  const displayDate = dto.appliedAt || dto.appliedDate || 'Recently';
  const isoTimestamp = dto.appliedDate
    ? `${dto.appliedDate}T10:00:00.000Z`
    : new Date().toISOString();
  const lastUpdatedDisplay = dto.lastUpdatedDate || displayDate;
  const lastUpdatedIso = dto.lastUpdatedTimestamp || isoTimestamp;

  const offerStatusMap: Record<string, 'Offer Received' | 'Accepted' | 'Declined'> = {
    Pending: 'Offer Received',
    Accepted: 'Accepted',
    Declined: 'Declined',
  };

  const mappedOffer = dto.offer
    ? {
        offeredPackage: dto.offer.offeredCtc || dto.salaryPackage || 'Disclosed in Offer',
        offerReceivedDate: dto.offer.offerIssueDate || lastUpdatedDisplay,
        responseDeadline: dto.offer.offerResponseDeadline || undefined,
        offerStatus: offerStatusMap[dto.offer.offerResponseStatus] ?? 'Offer Received',
        placementProcessNote:
          dto.offer.offerNotes ||
          `Offer issued for ${dto.offer.offeredDesignation || dto.jobTitle}. Placement Cell coordinates onboarding.`,
      }
    : undefined;

  const mappedTimeline =
    dto.timeline && dto.timeline.length > 0
      ? dto.timeline.map((evt) => ({
          id: evt.id,
          stage: (evt.stage === 'Submitted' ? 'Submitted' : evt.stage) as
            | ApplicationStatus
            | 'Submitted',
          title: evt.title,
          dateTime: evt.dateTime,
          description: evt.description,
          state: (
            status === 'Rejected' || status === 'Withdrawn'
              ? evt.current
                ? 'terminal'
                : 'completed'
              : evt.current
                ? 'current'
                : 'completed'
          ) as 'completed' | 'current' | 'terminal',
        }))
      : [
          {
            id: `TL-${dto.id}-1`,
            stage: 'Submitted' as const,
            title: 'Application Submitted',
            dateTime: displayDate,
            description: `Applied with resume "${dto.resumeFileName || 'Resume.pdf'}".`,
            state: 'completed' as const,
          },
          {
            id: `TL-${dto.id}-2`,
            stage: status,
            title: status === 'Applied' ? 'Under Placement Cell Review' : status,
            dateTime: lastUpdatedDisplay,
            description: 'Your application is synced with the TechnoKraft Placement Cell.',
            state: 'current' as const,
          },
        ];

  const hrRemarks =
    status === 'Rejected' && (dto.rejectionReason || dto.rejectionCategory)
      ? [dto.rejectionCategory, dto.rejectionReason].filter(Boolean).join(': ')
      : status === 'Withdrawn' && dto.withdrawalReason
        ? `Withdrawn by candidate: ${dto.withdrawalReason}`
        : status === 'Applied'
          ? 'Submitted for assigned placement opportunity. Awaiting placement review.'
          : `Current status: ${status}`;

  const mappedRounds = Array.isArray(dto.interviewRounds) ? dto.interviewRounds : [];
  const latestActiveRound =
    mappedRounds.find((r) => r.status === 'Scheduled' || r.status === 'Rescheduled') ??
    mappedRounds[mappedRounds.length - 1];

  const derivedInterview = latestActiveRound
    ? {
        round: `Round ${latestActiveRound.roundNumber} · ${latestActiveRound.roundName}`,
        date: latestActiveRound.scheduledDate,
        time: latestActiveRound.endTime
          ? `${latestActiveRound.startTime} – ${latestActiveRound.endTime}`
          : latestActiveRound.startTime,
        mode: (latestActiveRound.mode === 'Virtual' ? 'Online' : 'Offline') as 'Online' | 'Offline',
        status: (latestActiveRound.status === 'Completed' ? 'Completed' : 'Upcoming') as
          | 'Upcoming'
          | 'Completed',
        meetingLink: latestActiveRound.meetingLink || undefined,
        location:
          latestActiveRound.mode === 'Virtual'
            ? latestActiveRound.platformName || 'Virtual'
            : [latestActiveRound.venueName, latestActiveRound.venueAddress]
                .filter(Boolean)
                .join(' · ') || undefined,
        hrContactName: 'TechnoKraft Placement Cell',
        hrContactEmail: 'info@tts.net.in',
        instructions: latestActiveRound.instructions
          ? latestActiveRound.instructions.split(/\r?\n/).filter(Boolean)
          : ['Carry a printed copy of your latest resume and college/ID proof.'],
        preparationNotes: [
          'Review the job description and required technical skills.',
          'Check venue/meeting link updates on CareerPath before the slot.',
        ],
      }
    : undefined;

  return {
    id: dto.applicationCode || dto.id,
    jobId: dto.jobId,
    company: dto.company,
    companyInitials: dto.companyInitials || 'CP',
    companyTint: dto.companyTint || 'bg-blue-50 text-[#2563EB]',
    companyLogoUrl: dto.companyLogoUrl || matchedJob?.companyLogoUrl,
    companyWebsite: dto.companyWebsite || matchedJob?.companyWebsite,
    companyLocation: dto.location,
    designation: dto.jobTitle,
    jobDescriptionSummary:
      dto.jobDescriptionSummary ||
      matchedJob?.description ||
      `Assigned placement opportunity at ${dto.company}.`,
    location: dto.location || 'Pune, MH',
    employmentType: normalizeJobType(dto.employmentType),
    workMode: normalizeWorkMode(dto.workMode),
    salaryPackage: dto.salaryPackage || 'Not Disclosed',
    skills:
      dto.skills && dto.skills.length > 0 ? dto.skills : matchedJob?.skills ?? [],
    jobCategory: 'Full Stack',
    appliedDate: displayDate,
    appliedTimestamp: isoTimestamp,
    lastUpdatedDate: lastUpdatedDisplay,
    lastUpdatedTimestamp: lastUpdatedIso,
    status,
    resumeFileName: dto.resumeFileName || 'Resume.pdf',
    applicationMessage: dto.coverMessage || undefined,
    currentStage: status === 'Applied' ? 'Application Submitted' : status,
    hrRemarks,
    nextAction:
      status === 'Applied'
        ? 'Awaiting recruiter shortlisting update'
        : status === 'Offered'
          ? 'Review offer terms and coordinate with Placement Cell'
          : undefined,
    withdrawalAllowed: status === 'Applied' || status === 'Under Review',
    offer: mappedOffer,
    timeline: mappedTimeline,
    interview: derivedInterview,
    interviewRounds: mappedRounds,
  };
}

export const adminAssignmentsApi = {
  listAllAssignments(token: string) {
    return requestJson<StudentJobAssignmentDto[]>('/api/v1/admin/assignments', { token });
  },

  listStudentAssignments(studentId: string, token: string) {
    return requestJson<StudentJobAssignmentDto[]>(
      `/api/v1/admin/students/${encodeURIComponent(studentId)}/assignments`,
      { token }
    );
  },

  listStudentAssignmentsPaged(
    studentId: string,
    page = 0,
    size = 15,
    token: string
  ) {
    const query = new URLSearchParams({
      page: String(Math.max(0, page)),
      size: String(Math.max(1, size)),
    });
    return requestJson<StudentAssignmentPageResponse>(
      `/api/v1/admin/students/${encodeURIComponent(studentId)}/assignments/paged?${query.toString()}`,
      { token }
    );
  },

  assignJobsToStudent(studentId: string, payload: AssignStudentJobsPayload, token: string) {
    return requestJson<StudentJobAssignmentDto[]>(
      `/api/v1/admin/students/${encodeURIComponent(studentId)}/assignments`,
      {
        method: 'POST',
        body: JSON.stringify(payload),
        token,
      }
    );
  },

  unassignJobFromStudent(studentId: string, jobId: string, token: string) {
    return requestJson<StudentJobAssignmentDto[]>(
      `/api/v1/admin/students/${encodeURIComponent(studentId)}/assignments/${encodeURIComponent(jobId)}`,
      {
        method: 'DELETE',
        token,
      }
    );
  },
};

export const studentJobsApi = {
  getDashboard(token: string) {
    return requestJson<StudentDashboardResponseDto>('/api/v1/student/dashboard', { token });
  },

  listPlacements(token: string) {
    return requestJson<StudentPlacementDto[]>('/api/v1/student/placements', { token });
  },

  listAssignedJobs(token: string) {
    return requestJson<StudentAssignedJobDto[]>('/api/v1/student/jobs', { token });
  },

  listAssignedJobsPaged(
    token: string,
    params: { search?: string; employmentType?: string; workMode?: string; page?: number; size?: number } = {}
  ) {
    const query = new URLSearchParams();
    if (params.search?.trim()) query.set('search', params.search.trim());
    if (params.employmentType && params.employmentType !== 'All') {
      query.set('employmentType', params.employmentType);
    }
    if (params.workMode && params.workMode !== 'All') query.set('workMode', params.workMode);
    query.set('page', String(params.page ?? 0));
    query.set('size', String(params.size ?? 15));
    return requestJson<PagedResponseDto<StudentAssignedJobDto>>(
      `/api/v1/student/jobs/paged?${query.toString()}`,
      { token }
    );
  },

  applyToJob(jobId: string, payload: ApplyToAssignedJobPayload, token: string) {
    return requestJson<StudentApplicationDto>(
      `/api/v1/student/jobs/${encodeURIComponent(jobId)}/apply`,
      {
        method: 'POST',
        body: JSON.stringify(payload ?? {}),
        token,
      }
    );
  },

  listMyApplications(token: string) {
    return requestJson<StudentApplicationDto[]>('/api/v1/student/applications', { token });
  },

  listMyApplicationsPaged(
    token: string,
    params: { search?: string; status?: string; page?: number; size?: number } = {}
  ) {
    const query = new URLSearchParams();
    if (params.search?.trim()) query.set('search', params.search.trim());
    if (params.status && params.status !== 'All') query.set('status', params.status);
    query.set('page', String(params.page ?? 0));
    query.set('size', String(params.size ?? 15));
    return requestJson<PagedResponseDto<StudentApplicationDto>>(
      `/api/v1/student/applications/paged?${query.toString()}`,
      { token }
    );
  },

  withdrawApplication(applicationRef: string, reason: string, token: string) {
    return requestJson<StudentApplicationDto>(
      `/api/v1/student/applications/${encodeURIComponent(applicationRef)}/withdraw`,
      {
        method: 'POST',
        body: JSON.stringify({ reason }),
        token,
      }
    );
  },
};
