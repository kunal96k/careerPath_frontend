export type NotificationCategory =
  | 'job'
  | 'application'
  | 'interview'
  | 'placement'
  | 'announcement';

export type NotificationFilterTab = 'all' | 'unread' | NotificationCategory;

export type NotificationSortOption = 'newest' | 'oldest' | 'unread-first';

export type NotificationDateFilter = 'all' | 'today' | 'last-7' | 'last-30' | 'custom';

export type NotificationActionType =
  | 'view-job'
  | 'view-application'
  | 'view-timeline'
  | 'view-interview'
  | 'view-placement'
  | 'view-announcement';

export interface StudentNotification {
  id: string;
  title: string;
  message: string;
  fullMessage: string;
  category: NotificationCategory;
  createdDate: string; // Display date e.g. 'Dec 04, 2026'
  createdTime: string; // Display time e.g. '09:45 AM'
  createdIso: string; // ISO date-time for sorting & date filtering
  relativeTime: string;
  read: boolean;
  companyId?: string;
  companyName?: string;
  jobId?: string;
  jobDesignation?: string;
  applicationId?: string;
  actionType?: NotificationActionType;
  actionLabel?: string;
  secondaryActionType?: NotificationActionType;
  secondaryActionLabel?: string;
}

export interface NotificationSettingsState {
  emailNotifications: boolean;
  jobAlerts: boolean;
  applicationAndInterviewUpdates: boolean;
  instituteAnnouncements: boolean;
}

export const DEFAULT_NOTIFICATION_SETTINGS: NotificationSettingsState = {
  emailNotifications: true,
  jobAlerts: true,
  applicationAndInterviewUpdates: true,
  instituteAnnouncements: true,
};

export const NOTIFICATION_CATEGORY_LABELS: Record<NotificationCategory, string> = {
  job: 'Job Alerts',
  application: 'Applications',
  interview: 'Interviews',
  placement: 'Placements',
  announcement: 'Institute Announcements',
};

export const INITIAL_STUDENT_NOTIFICATIONS: StudentNotification[] = [
  {
    id: 'NTF-2026-016',
    title: 'Your technical interview has been scheduled',
    message:
      'TechNova scheduled your offline Technical Round 1 for Junior Java Developer on Dec 08 at 03:30 PM IST.',
    fullMessage:
      'TechNova has confirmed your offline Technical Interview — Round 1 for Junior Java Developer at TechnoKraft, Campus Placement Hall B2 on Dec 08, 2026 from 03:30 PM to 04:30 PM IST. Please bring two printed copies of your resume and student ID.',
    category: 'interview',
    createdDate: 'Dec 04, 2026',
    createdTime: '08:15 AM',
    createdIso: '2026-12-04T08:15:00Z',
    relativeTime: '1h ago',
    read: false,
    companyId: 'CMP-TECHNOVA',
    companyName: 'TechNova',
    jobId: 'job-java-dev',
    jobDesignation: 'Junior Java Developer',
    applicationId: 'APP-2026-1042',
    actionType: 'view-interview',
    actionLabel: 'View Interview Details',
  },
  {
    id: 'NTF-2026-015',
    title: 'New Java Developer opportunity available',
    message:
      'TechNova opened campus applications for Java Developer (6.5 – 8.0 LPA · Hybrid) matching your Spring Boot skills.',
    fullMessage:
      'A new full-time Java Developer opportunity at TechNova (Bengaluru · Hybrid · 6.5 – 8.0 LPA) is now open exclusively for TechnoKraft Cohort 2026 students. Applications close Dec 12, 2026.',
    category: 'job',
    createdDate: 'Dec 04, 2026',
    createdTime: '07:30 AM',
    createdIso: '2026-12-04T07:30:00Z',
    relativeTime: '2h ago',
    read: false,
    companyId: 'CMP-TECHNOVA',
    companyName: 'TechNova',
    jobId: 'job-java-dev',
    jobDesignation: 'Java Developer',
    actionType: 'view-job',
    actionLabel: 'View Job',
  },
  {
    id: 'NTF-2026-014',
    title: 'Interview instructions are available',
    message:
      'NexaSoft shared Google Meet joining instructions and live coding prep notes for your Dec 05 Backend Developer interview.',
    fullMessage:
      'Joining instructions and preparation topics are now available for your Online Technical Round 1 with NexaSoft (Backend Developer) on Dec 05, 2026 at 11:00 AM IST. Join the meeting room 10 minutes early to verify audio and screen sharing.',
    category: 'interview',
    createdDate: 'Dec 03, 2026',
    createdTime: '07:45 PM',
    createdIso: '2026-12-03T19:45:00Z',
    relativeTime: 'Yesterday',
    read: false,
    companyId: 'CMP-NEXASOFT',
    companyName: 'NexaSoft',
    jobDesignation: 'Backend Developer',
    applicationId: 'APP-2026-1035',
    actionType: 'view-interview',
    actionLabel: 'View Interview Details',
  },
  {
    id: 'NTF-2026-013',
    title: 'Your application has been successfully submitted',
    message:
      'Your application for Frontend Developer Intern at Orbital Systems has been received and queued for screening.',
    fullMessage:
      'Your application (APP-2026-1014) for Frontend Developer Intern at Orbital Systems (Mumbai · Remote) was successfully submitted with Kunal_Patil_Resume_2026.pdf. Track real-time recruitment updates from My Applications.',
    category: 'application',
    createdDate: 'Dec 03, 2026',
    createdTime: '07:20 PM',
    createdIso: '2026-12-03T19:20:00Z',
    relativeTime: 'Yesterday',
    read: false,
    companyId: 'CMP-ORBITAL',
    companyName: 'Orbital Systems',
    jobDesignation: 'Frontend Developer Intern',
    applicationId: 'APP-2026-1014',
    actionType: 'view-application',
    actionLabel: 'View Application',
    secondaryActionType: 'view-timeline',
    secondaryActionLabel: 'View Timeline',
  },
  {
    id: 'NTF-2026-012',
    title: 'Congratulations! You have received an offer',
    message:
      'CodeBridge released a formal offer of 7.8 LPA for Full Stack Developer. Review details before Dec 11, 2026.',
    fullMessage:
      'Congratulations! CodeBridge has issued an official offer of 7.8 LPA (Fixed 7.2 LPA + 0.6 LPA Performance Bonus) for Full Stack Developer. Please review your offer details and confirm next steps through TechnoKraft’s Training & Placement Cell before Dec 11, 2026.',
    category: 'placement',
    createdDate: 'Dec 02, 2026',
    createdTime: '05:30 PM',
    createdIso: '2026-12-02T17:30:00Z',
    relativeTime: '2d ago',
    read: false,
    companyId: 'CMP-CODEBRIDGE',
    companyName: 'CodeBridge',
    jobDesignation: 'Full Stack Developer',
    applicationId: 'APP-2026-1031',
    actionType: 'view-placement',
    actionLabel: 'View Placement Details',
  },
  {
    id: 'NTF-2026-011',
    title: 'New placement drive announced — Winter Hiring Week',
    message:
      'TechnoKraft Placement Cell announced 12 upcoming engineering drives across Bengaluru, Pune, and Hyderabad.',
    fullMessage:
      'Winter Placement Season 2026 is underway! Twelve partner companies—including FinEdge Systems, Veloce Labs, CloudScale AI, and TechNova—are conducting campus hiring drives between Dec 06 and Dec 20, 2026. Ensure your profile completion and verified resume are up to date.',
    category: 'announcement',
    createdDate: 'Dec 02, 2026',
    createdTime: '02:00 PM',
    createdIso: '2026-12-02T14:00:00Z',
    relativeTime: '2d ago',
    read: false,
    actionType: 'view-announcement',
    actionLabel: 'View Announcement',
  },
  {
    id: 'NTF-2026-010',
    title: 'A new opportunity matches your technical skills',
    message:
      'Veloce Labs is hiring Frontend Engineer (React · TypeScript · Tailwind CSS) with an 8.5 – 10.5 LPA package.',
    fullMessage:
      'Based on your Full-Stack Cohort 2026 profile (React, TypeScript, Tailwind CSS), you match 95% of the required skills for Frontend Engineer (React) at Veloce Labs in Bengaluru. Review role eligibility and apply before Dec 12, 2026.',
    category: 'job',
    createdDate: 'Dec 02, 2026',
    createdTime: '11:10 AM',
    createdIso: '2026-12-02T11:10:00Z',
    relativeTime: '2d ago',
    read: false,
    companyId: 'CMP-VELOCE',
    companyName: 'Veloce Labs',
    jobId: 'job-frontend-dev',
    jobDesignation: 'Frontend Engineer (React)',
    actionType: 'view-job',
    actionLabel: 'View Job',
  },
  {
    id: 'NTF-2026-009',
    title: 'Congratulations! You have been shortlisted',
    message:
      'FinEdge Systems shortlisted your application for Java Backend Developer Technical Round 1.',
    fullMessage:
      'Great news! FinEdge Systems backend engineering panel shortlisted your application (APP-2026-1025) for Java Backend Developer in Pune. Keep Dec 09–11 available while the Placement Cell finalizes interview slots.',
    category: 'application',
    createdDate: 'Dec 01, 2026',
    createdTime: '10:20 AM',
    createdIso: '2026-12-01T10:20:00Z',
    relativeTime: '3d ago',
    read: true,
    companyId: 'CMP-FINEDGE',
    companyName: 'FinEdge Systems',
    jobDesignation: 'Java Backend Developer',
    applicationId: 'APP-2026-1025',
    actionType: 'view-application',
    actionLabel: 'View Application',
    secondaryActionType: 'view-timeline',
    secondaryActionLabel: 'View Timeline',
  },
  {
    id: 'NTF-2026-008',
    title: 'Your interview has been completed',
    message:
      'CloudScale AI marked your Technical Screening Interview for Software Engineering Intern as completed.',
    fullMessage:
      'Your Technical Screening Interview with CloudScale AI for Software Engineering Intern (APP-2026-1021) was marked complete on Nov 30, 2026. Final panel calibration results will be published next week.',
    category: 'interview',
    createdDate: 'Nov 30, 2026',
    createdTime: '05:45 PM',
    createdIso: '2026-11-30T17:45:00Z',
    relativeTime: '4d ago',
    read: true,
    companyId: 'CMP-CLOUDSCALE',
    companyName: 'CloudScale AI',
    jobDesignation: 'Software Engineering Intern',
    applicationId: 'APP-2026-1021',
    actionType: 'view-interview',
    actionLabel: 'View Interview Details',
  },
  {
    id: 'NTF-2026-007',
    title: 'Important placement preparation session',
    message:
      'Mock System Design & Spring Boot Interview Clinic scheduled for Dec 06 at 04:00 PM in Auditorium A.',
    fullMessage:
      'Join senior alumni mentors from TechnoKraft for a focused 90-minute mock technical interview clinic covering Java Spring Boot architecture, REST APIs, SQL tuning, and behavioral storytelling on Dec 06, 2026 at 04:00 PM IST.',
    category: 'announcement',
    createdDate: 'Nov 30, 2026',
    createdTime: '01:15 PM',
    createdIso: '2026-11-30T13:15:00Z',
    relativeTime: '4d ago',
    read: true,
    actionType: 'view-announcement',
    actionLabel: 'View Announcement',
  },
  {
    id: 'NTF-2026-006',
    title: 'Your application is under review',
    message:
      'BrightByte HR started reviewing your Python Developer Intern application and coding assessment.',
    fullMessage:
      'BrightByte’s campus recruiting team moved your Python Developer Intern application (APP-2026-1039) to Under Review. Engineering leads are currently evaluating your FastAPI assessment submission.',
    category: 'application',
    createdDate: 'Nov 29, 2026',
    createdTime: '04:10 PM',
    createdIso: '2026-11-29T16:10:00Z',
    relativeTime: '5d ago',
    read: true,
    companyId: 'CMP-BRIGHTBYTE',
    companyName: 'BrightByte',
    jobDesignation: 'Python Developer Intern',
    applicationId: 'APP-2026-1039',
    actionType: 'view-application',
    actionLabel: 'View Application',
    secondaryActionType: 'view-timeline',
    secondaryActionLabel: 'View Timeline',
  },
  {
    id: 'NTF-2026-005',
    title: 'New Python Developer internship posted',
    message:
      'CloudScale AI posted Software Engineering Intern (Remote · ₹35,000/mo) for Python & REST API tracks.',
    fullMessage:
      'CloudScale AI is inviting applications for its 6-month remote Software Engineering Internship (₹35,000 / month stipend) focused on Python APIs, Docker, and AI telemetry dashboards. Open to Cohort 2026 students.',
    category: 'job',
    createdDate: 'Nov 28, 2026',
    createdTime: '03:20 PM',
    createdIso: '2026-11-28T15:20:00Z',
    relativeTime: '6d ago',
    read: true,
    companyId: 'CMP-CLOUDSCALE',
    companyName: 'CloudScale AI',
    jobId: 'job-sde-intern',
    jobDesignation: 'Software Engineering Intern',
    actionType: 'view-job',
    actionLabel: 'View Job',
  },
  {
    id: 'NTF-2026-004',
    title: 'Your offer details have been updated',
    message:
      'Veloce Labs updated selection compensation details (8.5 LPA indicative) while preparing your formal offer letter.',
    fullMessage:
      'Following unanimous panel recommendation for Frontend Engineer (React), Veloce Labs shared indicative compensation details (8.5 LPA) with the Training & Placement Cell. Formal placement confirmation requires official institute authorization once the letter is issued.',
    category: 'placement',
    createdDate: 'Nov 27, 2026',
    createdTime: '06:05 PM',
    createdIso: '2026-11-27T18:05:00Z',
    relativeTime: '7d ago',
    read: true,
    companyId: 'CMP-VELOCE',
    companyName: 'Veloce Labs',
    jobDesignation: 'Frontend Engineer (React)',
    applicationId: 'APP-2026-1028',
    actionType: 'view-placement',
    actionLabel: 'View Placement Details',
  },
  {
    id: 'NTF-2026-003',
    title: 'New company hiring for Full Stack Developers',
    message:
      'CodeBridge opened Full Stack Java Developer positions in Bengaluru (7.5 – 9.5 LPA) for Cohort 2026.',
    fullMessage:
      'CodeBridge has partnered with TechnoKraft to recruit Full Stack Java Developers (Java, Spring Boot, React, PostgreSQL) in Bengaluru. Check role eligibility and apply directly from the Jobs board.',
    category: 'job',
    createdDate: 'Nov 24, 2026',
    createdTime: '11:40 AM',
    createdIso: '2026-11-24T11:40:00Z',
    relativeTime: '10d ago',
    read: true,
    companyId: 'CMP-CODEBRIDGE',
    companyName: 'CodeBridge',
    jobId: 'job-fullstack-java',
    jobDesignation: 'Full Stack Java Developer',
    actionType: 'view-job',
    actionLabel: 'View Job',
  },
  {
    id: 'NTF-2026-002',
    title: 'Resume submission deadline reminder',
    message:
      'Training & Placement Cell reminded Cohort 2026 students to verify updated PDF resumes before December drives.',
    fullMessage:
      'All Cohort 2026 placement candidates must ensure their verified PDF resume and academic transcripts are uploaded prior to participating in December on-campus recruitment drives. Your resume Kunal_Patil_Resume_2026.pdf is currently verified.',
    category: 'announcement',
    createdDate: 'Nov 22, 2026',
    createdTime: '09:30 AM',
    createdIso: '2026-11-22T09:30:00Z',
    relativeTime: '12d ago',
    read: true,
    actionType: 'view-announcement',
    actionLabel: 'View Announcement',
  },
  {
    id: 'NTF-2026-001',
    title: 'Your application was not selected',
    message:
      'Veridian Software closed your application for QA Automation Engineer at the initial screening stage.',
    fullMessage:
      'Thank you for applying for QA Automation Engineer at Veridian Software (APP-2026-1002). The recruiting team moved forward with candidates having prior Selenium automation internships. Continue exploring matching backend and full-stack opportunities.',
    category: 'application',
    createdDate: 'Nov 19, 2026',
    createdTime: '04:40 PM',
    createdIso: '2026-11-19T16:40:00Z',
    relativeTime: '15d ago',
    read: true,
    companyId: 'CMP-VERIDIAN',
    companyName: 'Veridian Software',
    jobDesignation: 'QA Automation Engineer',
    applicationId: 'APP-2026-1002',
    actionType: 'view-application',
    actionLabel: 'View Application',
    secondaryActionType: 'view-timeline',
    secondaryActionLabel: 'View Timeline',
  },
];
