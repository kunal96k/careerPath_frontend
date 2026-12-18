import avatarAarav from '../assets/images/student_avatar_aarav_1796384703131.jpg';

export type ApplicationStatus =
  | 'Applied'
  | 'Under Review'
  | 'Shortlisted'
  | 'Interview Scheduled'
  | 'Interview Completed'
  | 'Selected'
  | 'Offered'
  | 'Rejected'
  | 'Withdrawn';

export interface DashboardStudent {
  fullName: string;
  firstName: string;
  email: string;
  mobile: string;
  studentId: string;
  cohort: string;
  program: string;
  avatarUrl: string;
  profileCompletion: number;
  resumeFileName: string;
  resumeUpdatedAt: string;
  missingProfileItems: string[];
}

export interface StatMetric {
  id: 'applications' | 'review' | 'interviews' | 'offers';
  label: string;
  value: number;
  supportingText: string;
  accent: 'indigo' | 'amber' | 'sky' | 'emerald';
}

export interface ApplicationRecord {
  id: string;
  company: string;
  companyInitials: string;
  companyTint: string;
  companyLogoUrl?: string;
  designation: string;
  location: string;
  appliedDate: string;
  lastUpdatedDate: string;
  status: ApplicationStatus;
  stageNote: string;
}

export interface RecommendedJobPreview {
  id: string;
  company: string;
  companyInitials: string;
  companyTint: string;
  companyLogoUrl?: string;
  designation: string;
  location: string;
  employmentType: 'Full-time' | 'Internship';
  packageRange: string;
  skills: string[];
  deadline: string;
}

export interface UpcomingInterview {
  id: string;
  applicationId?: string;
  company: string;
  designation: string;
  roundLabel?: string;
  date: string;
  time: string;
  mode: 'Online' | 'Offline';
  details: string;
  status: 'Interview Scheduled' | 'Confirmed';
  roundStatus?: 'Scheduled' | 'Rescheduled' | 'Completed' | 'Cancelled' | 'No Show' | 'On Hold';
  previousSlot?: string;
  statusReason?: string;
  isPastDue?: boolean;
  meetingLink?: string;
}

export interface DashboardNotification {
  id: string;
  type: 'interview' | 'application' | 'job' | 'announcement';
  title: string;
  message: string;
  fullMessage: string;
  timestamp: string;
  read: boolean;
}

export interface PlacementAnnouncementData {
  id: string;
  badge: string;
  title: string;
  description: string;
  publishedDate: string;
  author: string;
}

export interface SidebarNavItem {
  id: 'dashboard' | 'jobs' | 'applications' | 'notifications' | 'profile';
  label: string;
  path?: string;
  functional: boolean;
}

export const SIDEBAR_NAV_ITEMS: SidebarNavItem[] = [
  { id: 'dashboard', label: 'Dashboard', path: '/dashboard', functional: true },
  { id: 'jobs', label: 'Jobs', path: '/jobs', functional: true },
  { id: 'applications', label: 'My Applications', path: '/applications', functional: true },
  { id: 'notifications', label: 'Notifications', path: '/notifications', functional: true },
  { id: 'profile', label: 'My Profile', path: '/profile', functional: true },
];

export const DASHBOARD_STUDENT: DashboardStudent = {
  fullName: 'Kunal Patil',
  firstName: 'Kunal',
  email: 'kunal.patil11@gmail.com',
  mobile: '+91 98765 43210',
  studentId: 'TTS-2026-0418',
  cohort: 'Cohort 2026',
  program: 'Full-Stack Software Engineering',
  avatarUrl: avatarAarav,
  profileCompletion: 80,
  resumeFileName: 'Kunal_Patil_Resume_2026.pdf',
  resumeUpdatedAt: 'Updated Nov 28, 2026',
  missingProfileItems: ['GitHub portfolio URL', 'Capstone project summary'],
};

export const DASHBOARD_STATS: StatMetric[] = [
  {
    id: 'applications',
    label: 'Total Applications',
    value: 12,
    supportingText: '3 submitted this week',
    accent: 'indigo',
  },
  {
    id: 'review',
    label: 'Under Review',
    value: 4,
    supportingText: 'Awaiting recruiter update',
    accent: 'amber',
  },
  {
    id: 'interviews',
    label: 'Interviews Scheduled',
    value: 2,
    supportingText: 'Next round on Dec 05',
    accent: 'sky',
  },
  {
    id: 'offers',
    label: 'Offers Received',
    value: 1,
    supportingText: 'Offer review open',
    accent: 'emerald',
  },
];

export const RECENT_APPLICATIONS: ApplicationRecord[] = [
  {
    id: 'APP-2026-1042',
    company: 'TechNova',
    companyInitials: 'TN',
    companyTint: 'bg-indigo-50 text-indigo-700 border-indigo-200/80',
    designation: 'Junior Java Developer',
    location: 'Bengaluru · Hybrid',
    appliedDate: 'Dec 02, 2026',
    lastUpdatedDate: 'Dec 04, 2026',
    status: 'Interview Scheduled',
    stageNote: 'Technical Interview Round 1 confirmed for Dec 08 at Campus Placement Hall B2.',
  },
  {
    id: 'APP-2026-1039',
    company: 'BrightByte',
    companyInitials: 'BB',
    companyTint: 'bg-amber-50 text-amber-700 border-amber-200/80',
    designation: 'Python Developer Intern',
    location: 'Pune · On-site',
    appliedDate: 'Nov 29, 2026',
    lastUpdatedDate: 'Dec 03, 2026',
    status: 'Under Review',
    stageNote: 'Engineering panel is evaluating your Python backend coding assessment.',
  },
  {
    id: 'APP-2026-1035',
    company: 'NexaSoft',
    companyInitials: 'NS',
    companyTint: 'bg-sky-50 text-sky-700 border-sky-200/80',
    designation: 'Backend Developer',
    location: 'Hyderabad · Remote',
    appliedDate: 'Nov 26, 2026',
    lastUpdatedDate: 'Dec 03, 2026',
    status: 'Interview Scheduled',
    stageNote: 'Online Technical Round 1 scheduled via Google Meet on Dec 05 at 11:00 AM IST.',
  },
  {
    id: 'APP-2026-1031',
    company: 'CodeBridge',
    companyInitials: 'CB',
    companyTint: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
    designation: 'Full Stack Developer',
    location: 'Bengaluru · On-site',
    appliedDate: 'Nov 22, 2026',
    lastUpdatedDate: 'Dec 02, 2026',
    status: 'Offered',
    stageNote: 'Formal offer package of 7.8 LPA released. Response deadline Dec 11, 2026.',
  },
];

export const RECOMMENDED_JOBS: RecommendedJobPreview[] = [
  {
    id: 'rec-1',
    company: 'Veloce Labs',
    companyInitials: 'VL',
    companyTint: 'bg-indigo-50 text-indigo-700 border-indigo-200/80',
    designation: 'Frontend Engineer (React)',
    location: 'Bengaluru',
    employmentType: 'Full-time',
    packageRange: '8.5 – 10.5 LPA',
    skills: ['React', 'TypeScript', 'Tailwind CSS'],
    deadline: 'Dec 12, 2026',
  },
  {
    id: 'rec-2',
    company: 'FinEdge Systems',
    companyInitials: 'FE',
    companyTint: 'bg-slate-100 text-slate-700 border-slate-200/80',
    designation: 'Java Backend Developer',
    location: 'Pune',
    employmentType: 'Full-time',
    packageRange: '7.0 – 9.0 LPA',
    skills: ['Java', 'Spring Boot', 'PostgreSQL'],
    deadline: 'Dec 15, 2026',
  },
  {
    id: 'rec-3',
    company: 'CloudScale AI',
    companyInitials: 'CS',
    companyTint: 'bg-sky-50 text-sky-700 border-sky-200/80',
    designation: 'Software Engineering Intern',
    location: 'Remote',
    employmentType: 'Internship',
    packageRange: '₹35,000 / mo',
    skills: ['Python', 'REST APIs', 'Git'],
    deadline: 'Dec 18, 2026',
  },
];

export const UPCOMING_INTERVIEWS: UpcomingInterview[] = [
  {
    id: 'int-1',
    company: 'NexaSoft',
    designation: 'Backend Developer',
    date: 'Dec 05, 2026',
    time: '11:00 AM IST',
    mode: 'Online',
    details: 'Online · Google Meet · Technical Round 1',
    status: 'Interview Scheduled',
  },
  {
    id: 'int-2',
    company: 'TechNova',
    designation: 'Junior Java Developer',
    date: 'Dec 08, 2026',
    time: '03:30 PM IST',
    mode: 'Offline',
    details: 'Offline · Campus Placement Hall B2',
    status: 'Confirmed',
  },
];

export const INITIAL_DASHBOARD_NOTIFICATIONS: DashboardNotification[] = [
  {
    id: 'notif-1',
    type: 'interview',
    title: 'Interview Scheduled — NexaSoft',
    message: 'Technical Round 1 on Dec 05 at 11:00 AM IST via Google Meet.',
    fullMessage:
      'Your Technical Round 1 interview for Backend Developer at NexaSoft is scheduled for Dec 05, 2026 at 11:00 AM IST. Join the mock interview link from My Applications 10 minutes before start time.',
    timestamp: '2h ago · Dec 04, 2026',
    read: false,
  },
  {
    id: 'notif-2',
    type: 'application',
    title: 'Offer Received — CodeBridge',
    message: 'Formal offer letter for Full Stack Developer is now ready for review.',
    fullMessage:
      'Congratulations! CodeBridge has issued an offer for the Full Stack Developer role (7.8 LPA). Please review the offer details in My Applications and coordinate with the Training & Placement Cell before Dec 11, 2026.',
    timestamp: '1d ago · Dec 03, 2026',
    read: false,
  },
  {
    id: 'notif-3',
    type: 'job',
    title: 'New Campus Drive — FinEdge Systems',
    message: 'Applications are open for Java Backend Developer (7.0 – 9.0 LPA).',
    fullMessage:
      'FinEdge Systems is hiring Full-Stack Cohort 2026 students for Java Backend Developer in Pune. Apply before Dec 15, 2026 through the Jobs section.',
    timestamp: '2d ago · Dec 02, 2026',
    read: false,
  },
  {
    id: 'notif-4',
    type: 'announcement',
    title: 'Resume Verification Completed',
    message: 'Your resume Kunal_Patil_Resume_2026.pdf was verified by Placement Cell.',
    fullMessage:
      'The Training & Placement Cell has verified your uploaded resume Kunal_Patil_Resume_2026.pdf. You are cleared to apply for all eligible winter placement drives.',
    timestamp: '5d ago · Nov 29, 2026',
    read: true,
  },
];

export const PLACEMENT_ANNOUNCEMENT: PlacementAnnouncementData = {
  id: 'ann-winter-2026',
  badge: 'Winter Placement Season 2026',
  title: 'Congratulations to our students placed at leading companies!',
  description:
    '38 students from Cohort 2026 secured full-time engineering offers this month across TechNova, CloudScale, FinEdge, and CodeBridge. Keep your profile updated for the upcoming winter hiring drives.',
  publishedDate: 'Dec 04, 2026',
  author: 'Training & Placement Cell · TechnoKraft',
};
