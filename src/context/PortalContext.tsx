import React, { useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { createHmrSafeContext } from '../utils/hmrContext';
import type { StudentApplication } from '../data/applicationsMockData';
import type {
  ApplicationRecord,
  DashboardStudent,
  PlacementAnnouncementData,
  StatMetric,
  UpcomingInterview,
} from '../data/dashboardMockData';
import type { JobListing } from '../data/jobsMockData';
import type { StudentFullProfile } from '../data/studentMockData';
import {
  canWithdrawApplication,
  computeApplicationStats,
} from '../utils/applicationsFilter';
import {
  mapApplicationDtoToStudentApplication,
  mapAssignedJobToListing,
  studentJobsApi,
  type StudentPlacementDto,
} from '../utils/assignmentApi';
import {
  formatRoundLocationSummary,
  isInterviewRoundPastDue,
} from '../utils/interviewRoundHelpers';
import { formatIsoDateDisplay } from '../utils/adminStudentsHelpers';
import {
  fetchAuthenticatedBlobUrl,
  scheduleRevokeBlobUrls,
} from '../utils/studentApi';
import { useAuth } from './AuthContext';
import { useNotifications } from './NotificationContext';
import { useStudentProfile } from './StudentProfileContext';

export interface AccountPreferences {
  emailNotifications: boolean;
  jobAlerts: boolean;
  applicationUpdates: boolean;
}

interface PortalContextValue {
  student: DashboardStudent;
  fullProfile: StudentFullProfile;
  stats: StatMetric[];
  assignedJobs: JobListing[];
  isLoadingJobs: boolean;
  jobsError: string | null;
  refreshStudentJobs: () => Promise<void>;
  applications: StudentApplication[];
  recentApplications: ApplicationRecord[];
  upcomingInterviews: UpcomingInterview[];
  placementAnnouncement: PlacementAnnouncementData | null;
  placements: StudentPlacementDto[];
  appliedJobIds: string[];
  preferences: AccountPreferences;
  applyToJob: (
    job: JobListing,
    options?: { resumeFileName?: string; message?: string }
  ) => Promise<boolean>;
  withdrawApplication: (applicationId: string, reason: string) => Promise<boolean>;
  updatePreferences: (next: AccountPreferences) => void;
}

const PortalContext = createHmrSafeContext<PortalContextValue | null>('PortalContext', null);

export function PortalProvider({ children }: { children: React.ReactNode }) {
  const { authenticatedUser, studentToken } = useAuth();
  const { pushNotification } = useNotifications();
  const { profile, completion } = useStudentProfile();
  const [assignedJobs, setAssignedJobs] = useState<JobListing[]>([]);
  const [isLoadingJobs, setIsLoadingJobs] = useState(false);
  const [jobsError, setJobsError] = useState<string | null>(null);
  const [applications, setApplications] = useState<StudentApplication[]>([]);
  const [placementAnnouncement, setPlacementAnnouncement] =
    useState<PlacementAnnouncementData | null>(null);
  const [placements, setPlacements] = useState<StudentPlacementDto[]>([]);
  const logoBlobUrlsRef = useRef<string[]>([]);
  const [preferences, setPreferences] = useState<AccountPreferences>({
    emailNotifications: true,
    jobAlerts: true,
    applicationUpdates: true,
  });

  const revokeLogoBlobUrls = useCallback(() => {
    const previous = logoBlobUrlsRef.current;
    logoBlobUrlsRef.current = [];
    scheduleRevokeBlobUrls(previous);
  }, []);

  useEffect(() => () => revokeLogoBlobUrls(), [revokeLogoBlobUrls]);

  const activeResumeFileName = profile.resume?.fileName ?? 'No resume uploaded';
  const activeResumeUploadedAt = profile.resume?.uploadedAt ?? 'Not uploaded';

  const resolveStudentToken = useCallback(async (): Promise<string> => {
    if (studentToken && authenticatedUser?.role === 'student') {
      return studentToken;
    }
    throw new Error('Please sign in with your account.');
  }, [studentToken, authenticatedUser]);

  const refreshStudentJobs = useCallback(async () => {
    if (authenticatedUser?.role !== 'student' || !studentToken) {
      revokeLogoBlobUrls();
      setAssignedJobs([]);
      setApplications([]);
      setPlacementAnnouncement(null);
      setPlacements([]);
      setJobsError(null);
      return;
    }
    setIsLoadingJobs(true);
    setJobsError(null);
    try {
      const token = await resolveStudentToken();
      const [rawJobs, rawApps, dashboardData] = await Promise.all([
        studentJobsApi.listAssignedJobs(token),
        studentJobsApi.listMyApplications(token),
        studentJobsApi.getDashboard(token).catch(() => null),
      ]);
      if (dashboardData) {
        setPlacementAnnouncement(
          dashboardData.placementAnnouncement
            ? {
                id: dashboardData.placementAnnouncement.id,
                badge: dashboardData.placementAnnouncement.badge,
                title: dashboardData.placementAnnouncement.title,
                description: dashboardData.placementAnnouncement.description,
                publishedDate: dashboardData.placementAnnouncement.publishedDate,
                author: dashboardData.placementAnnouncement.author,
              }
            : null
        );
        setPlacements(dashboardData.placements ?? []);
      } else {
        setPlacementAnnouncement(null);
        setPlacements([]);
      }

      // Fetch each unique student company logo once with Bearer auth -> object URL
      const previousUrls = logoBlobUrlsRef.current;
      const nextUrls: string[] = [];
      const uniqueLogoUrls = Array.from(
        new Set(
          [...rawJobs.map((j) => j.companyLogoUrl), ...rawApps.map((a) => a.companyLogoUrl)]
            .map((u) => (u ?? '').trim())
            .filter(Boolean)
        )
      );
      const logoMap = new Map<string, string>();
      await Promise.all(
        uniqueLogoUrls.map(async (apiUrl) => {
          try {
            const blobUrl = await fetchAuthenticatedBlobUrl(apiUrl, token);
            nextUrls.push(blobUrl);
            logoMap.set(apiUrl, blobUrl);
          } catch {
            // Fall back to initials badge cleanly when logo cannot load.
          }
        })
      );
      logoBlobUrlsRef.current = nextUrls;

      const mappedJobs = rawJobs
        .map(mapAssignedJobToListing)
        .map((job) => ({
          ...job,
          companyLogoUrl: job.companyLogoUrl ? logoMap.get(job.companyLogoUrl) : undefined,
        }));
      const jobsById = new Map(mappedJobs.map((j) => [j.id, j]));
      const mappedApps = rawApps.map((dto) => {
        const hydratedUrl = dto.companyLogoUrl ? logoMap.get(dto.companyLogoUrl) : undefined;
        return mapApplicationDtoToStudentApplication(
          { ...dto, companyLogoUrl: hydratedUrl },
          jobsById.get(dto.jobId)
        );
      });
      setAssignedJobs(mappedJobs);
      setApplications(mappedApps);
      scheduleRevokeBlobUrls(previousUrls);
    } catch (err) {
      setJobsError(err instanceof Error ? err.message : 'Unable to load assigned jobs.');
    } finally {
      setIsLoadingJobs(false);
    }
  }, [authenticatedUser, studentToken, resolveStudentToken, revokeLogoBlobUrls]);

  useEffect(() => {
    void refreshStudentJobs();
  }, [refreshStudentJobs]);

  const appliedJobIds = useMemo(() => {
    const ids = new Set<string>();
    for (const app of applications) {
      if (app.jobId && app.status !== 'Withdrawn') {
        ids.add(app.jobId);
      }
    }
    return Array.from(ids);
  }, [applications]);

  const applyToJob = useCallback(
    async (
      job: JobListing,
      options?: { resumeFileName?: string; message?: string }
    ): Promise<boolean> => {
      if (appliedJobIds.includes(job.id) || !job.isOpen || !job.eligible) {
        return false;
      }

      const token = await resolveStudentToken();
      const chosenResume =
        options?.resumeFileName && options.resumeFileName !== 'No resume uploaded'
          ? options.resumeFileName
          : profile.resume?.fileName;

      const createdDto = await studentJobsApi.applyToJob(
        job.id,
        {
          message: options?.message,
          resumeFileName: chosenResume,
        },
        token
      );

      const newApplication = mapApplicationDtoToStudentApplication(
        { ...createdDto, companyLogoUrl: job.companyLogoUrl },
        job
      );
      setApplications((prev) => [newApplication, ...prev]);

      pushNotification({
        id: `NTF-APPLY-${job.id}-${Date.now()}`,
        title: 'Your application has been successfully submitted',
        message: `Your application for ${job.designation} at ${job.company} has been recorded.`,
        fullMessage: `Your application (${newApplication.id}) for ${job.designation} at ${job.company} (${job.location} · ${job.workMode}) was submitted successfully using ${newApplication.resumeFileName}. Track its status in My Applications.`,
        category: 'application',
        createdDate: createdDto.appliedAt || createdDto.appliedDate,
        createdTime: 'Just now',
        createdIso: new Date().toISOString(),
        relativeTime: 'Just now',
        read: false,
        companyName: job.company,
        jobId: job.id,
        jobDesignation: job.designation,
        applicationId: newApplication.id,
        actionType: 'view-application',
        actionLabel: 'View Application',
        secondaryActionType: 'view-timeline',
        secondaryActionLabel: 'View Timeline',
      });

      return true;
    },
    [appliedJobIds, resolveStudentToken, profile.resume?.fileName, pushNotification]
  );

  const withdrawApplication = useCallback(
    async (applicationId: string, reason: string): Promise<boolean> => {
      const target = applications.find((item) => item.id === applicationId);
      if (!target || !canWithdrawApplication(target).allowed) {
        return false;
      }

      const token = await resolveStudentToken();
      const updatedDto = await studentJobsApi.withdrawApplication(applicationId, reason, token);
      const matchedJob = assignedJobs.find((j) => j.id === updatedDto.jobId);
      const mapped = mapApplicationDtoToStudentApplication(updatedDto, matchedJob);

      setApplications((prev) =>
        prev.map((item) => (item.id === applicationId ? mapped : item))
      );

      pushNotification({
        id: `NTF-WITHDRAW-${applicationId}-${Date.now()}`,
        title: 'Your application status has been updated',
        message: `Your application for ${target.designation} at ${target.company} is now marked as Withdrawn.`,
        fullMessage: `You withdrew your application (${target.id}) for ${target.designation} at ${target.company}. The withdrawal event has been recorded on your application timeline.`,
        category: 'application',
        createdDate: mapped.lastUpdatedDate,
        createdTime: 'Just now',
        createdIso: new Date().toISOString(),
        relativeTime: 'Just now',
        read: false,
        companyName: target.company,
        jobDesignation: target.designation,
        applicationId: target.id,
        actionType: 'view-application',
        actionLabel: 'View Application',
        secondaryActionType: 'view-timeline',
        secondaryActionLabel: 'View Timeline',
      });

      return true;
    },
    [applications, assignedJobs, resolveStudentToken, pushNotification]
  );

  const updatePreferences = (next: AccountPreferences) => {
    setPreferences(next);
  };

  const student = useMemo<DashboardStudent>(() => {
    const pendingLabels = completion.sections
      .filter((section) => section.status === 'pending')
      .map((section) => section.label);

    const displayName =
      profile.personal.fullName ||
      authenticatedUser?.fullName ||
      authenticatedUser?.email?.split('@')[0] ||
      'Student';
    const firstName =
      profile.personal.firstName || displayName.split(' ')[0] || 'Student';

    return {
      fullName: displayName,
      firstName,
      email: profile.personal.registeredEmail || authenticatedUser?.email || '',
      mobile: profile.personal.primaryMobile,
      studentId: profile.personal.studentId,
      cohort: profile.personal.batch,
      program: profile.personal.isExistingTechnoKraftStudent
        ? profile.personal.technoKraftCourse || profile.personal.trainingCourse
        : profile.personal.preferredJobRole || 'Student Candidate',
      avatarUrl: profile.personal.avatarUrl,
      profileCompletion: completion.percentage,
      resumeFileName: activeResumeFileName,
      resumeUpdatedAt: profile.resume ? `Updated ${activeResumeUploadedAt}` : 'Not uploaded yet',
      missingProfileItems: pendingLabels,
    };
  }, [profile, authenticatedUser, completion, activeResumeFileName, activeResumeUploadedAt]);

  const fullProfile = useMemo<StudentFullProfile>(() => {
    const primaryEdu = profile.education[0];
    const primaryExp = profile.experiences[0];
    const techSkills = profile.skills
      .filter((s) => s.category !== 'Soft Skills')
      .map((s) => s.name);
    const softSkills = profile.skills
      .filter((s) => s.category === 'Soft Skills')
      .map((s) => s.name);

    return {
      profileCompletion: completion.percentage,
      emailVerified: Boolean(profile.personal.registeredEmail || authenticatedUser?.email),
      lastPasswordChanged: '',
      personal: {
        avatarUrl: profile.personal.avatarUrl,
        fullName:
          profile.personal.fullName ||
          authenticatedUser?.fullName ||
          authenticatedUser?.email?.split('@')[0] ||
          'Student',
        studentId: profile.personal.studentId,
        email: profile.personal.registeredEmail || authenticatedUser?.email || '',
        mobile: profile.personal.primaryMobile,
        dateOfBirth: profile.personal.dateOfBirth,
        gender: profile.personal.gender,
        address: [profile.personal.addressLine, profile.personal.city, profile.personal.state]
          .filter(Boolean)
          .join(', '),
      },
      education: primaryEdu
        ? {
            qualification: `${primaryEdu.degreeName}${primaryEdu.specialization ? ` in ${primaryEdu.specialization}` : ''}`,
            college: primaryEdu.collegeName,
            university: primaryEdu.universityBoard,
            passingYear: primaryEdu.passingYear,
            score: primaryEdu.score,
          }
        : {
            qualification: '',
            college: '',
            university: '',
            passingYear: '',
            score: '',
          },
      professional: {
        technicalSkills: techSkills,
        softSkills,
        projects: profile.projects.map((p) => ({
          id: p.id,
          title: p.title,
          techStack: p.technologies.join(' · '),
          summary: p.description,
        })),
        certifications: profile.certifications.map((c) => ({
          id: c.id,
          title: c.name,
          issuer: c.issuingOrganization,
          year: c.issueDate.slice(0, 4),
        })),
        internshipExperience: primaryExp
          ? {
              role: primaryExp.designation,
              organization: primaryExp.organization,
              duration: `${primaryExp.startDate} – ${primaryExp.currentlyWorking ? 'Present' : primaryExp.endDate}`,
              summary: primaryExp.description,
            }
          : { role: '', organization: '', duration: '', summary: '' },
        workExperience: { role: '', organization: '', duration: '', summary: '' },
      },
      resume: {
        fileName: activeResumeFileName,
        uploadedAt: activeResumeUploadedAt,
        fileSize: profile.resume?.fileSize ?? '—',
        headline:
          profile.resume?.headline ??
          [profile.personal.trainingCourse, profile.personal.batch].filter(Boolean).join(' · '),
        summary: profile.resume?.summary ?? profile.personal.careerObjective,
      },
    };
  }, [profile, authenticatedUser, completion.percentage, activeResumeFileName, activeResumeUploadedAt]);

  const recentApplications = useMemo<ApplicationRecord[]>(() => {
    return [...applications]
      .sort((a, b) => Date.parse(b.lastUpdatedTimestamp) - Date.parse(a.lastUpdatedTimestamp))
      .slice(0, 4)
      .map((app) => ({
        id: app.id,
        company: app.company,
        companyInitials: app.companyInitials,
        companyTint: app.companyTint,
        companyLogoUrl: app.companyLogoUrl,
        designation: app.designation,
        location: `${app.location} · ${app.workMode}`,
        appliedDate: app.appliedDate,
        lastUpdatedDate: app.lastUpdatedDate,
        status: app.status,
        stageNote: app.hrRemarks,
      }));
  }, [applications]);

  const upcomingInterviews = useMemo<UpcomingInterview[]>(() => {
    const items: Array<{ item: UpcomingInterview; priority: number; dateSort: string }> = [];
    for (const app of applications) {
      const rounds = app.interviewRounds ?? [];
      for (const round of rounds) {
        const isActive =
          round.status === 'Scheduled' ||
          round.status === 'Rescheduled' ||
          round.status === 'On Hold';
        const priority =
          round.status === 'Scheduled' || round.status === 'Rescheduled'
            ? 0
            : round.status === 'On Hold'
              ? 1
              : round.status === 'Cancelled' || round.status === 'No Show'
                ? 2
                : 3;

        items.push({
          priority,
          dateSort: round.scheduledDate || '',
          item: {
            id: `${app.id}-${round.id}`,
            applicationId: app.id,
            company: app.company,
            designation: app.designation,
            roundLabel: `Round ${round.roundNumber} · ${round.roundName}`,
            date: formatIsoDateDisplay(round.scheduledDate),
            time: round.endTime
              ? `${round.startTime} – ${round.endTime}`
              : round.startTime,
            mode: round.mode === 'Virtual' ? 'Online' : 'Offline',
            details: formatRoundLocationSummary(round),
            status: isActive ? 'Confirmed' : 'Interview Scheduled',
            roundStatus: round.status,
            previousSlot: round.previousDate
              ? `${formatIsoDateDisplay(round.previousDate)} · ${round.previousStartTime || ''}`
              : undefined,
            statusReason: round.statusReason || undefined,
            isPastDue: isInterviewRoundPastDue(round),
            meetingLink: round.meetingLink || undefined,
          },
        });
      }
    }

    return items
      .sort((a, b) => {
        if (a.priority !== b.priority) return a.priority - b.priority;
        return a.dateSort.localeCompare(b.dateSort);
      })
      .slice(0, 5)
      .map((entry) => entry.item);
  }, [applications]);

  const stats = useMemo<StatMetric[]>(() => {
    const derived = computeApplicationStats(applications);
    const activeRoundsCount = applications.reduce((acc, app) => {
      const open = (app.interviewRounds ?? []).filter(
        (r) => r.status === 'Scheduled' || r.status === 'Rescheduled'
      ).length;
      return acc + open;
    }, 0);
    const interviewsCount = Math.max(derived.interviewsScheduled, activeRoundsCount);
    return [
      {
        id: 'applications',
        label: 'Total Applications',
        value: derived.totalApplied,
        supportingText:
          assignedJobs.length > 0
            ? `${assignedJobs.length} assigned placement job${assignedJobs.length === 1 ? '' : 's'}`
            : 'No jobs assigned yet',
        accent: 'indigo',
      },
      {
        id: 'review',
        label: 'Under Review',
        value: derived.underReview,
        supportingText: 'Awaiting recruiter update',
        accent: 'amber',
      },
      {
        id: 'interviews',
        label: 'Interviews Scheduled',
        value: interviewsCount,
        supportingText:
          interviewsCount > 0 ? 'Upcoming round scheduled' : 'No rounds scheduled',
        accent: 'sky',
      },
      {
        id: 'offers',
        label: 'Offers Received',
        value: derived.offersReceived,
        supportingText: derived.offersReceived > 0 ? 'Offer review open' : 'No offers yet',
        accent: 'emerald',
      },
    ];
  }, [applications, assignedJobs.length]);

  const value = useMemo<PortalContextValue>(
    () => ({
      student,
      fullProfile,
      stats,
      assignedJobs,
      isLoadingJobs,
      jobsError,
      refreshStudentJobs,
      applications,
      recentApplications,
      upcomingInterviews,
      placementAnnouncement,
      placements,
      appliedJobIds,
      preferences,
      applyToJob,
      withdrawApplication,
      updatePreferences,
    }),
    [
      student,
      fullProfile,
      stats,
      assignedJobs,
      isLoadingJobs,
      jobsError,
      refreshStudentJobs,
      applications,
      recentApplications,
      upcomingInterviews,
      placementAnnouncement,
      placements,
      appliedJobIds,
      preferences,
      applyToJob,
    ]
  );

  return <PortalContext.Provider value={value}>{children}</PortalContext.Provider>;
}

export function usePortal(): PortalContextValue {
  const ctx = useContext(PortalContext);
  if (!ctx) {
    throw new Error('usePortal must be used within a PortalProvider');
  }
  return ctx;
}
