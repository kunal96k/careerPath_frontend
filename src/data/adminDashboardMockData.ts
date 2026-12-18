import type { ApplicationStatus } from './dashboardMockData';

export type AdminNavSection = 'main' | 'system';

export type AdminNavId =
  | 'dashboard'
  | 'students'
  | 'companies'
  | 'jobs'
  | 'applications'
  | 'interviews'
  | 'placements'
  | 'announcements'
  | 'reports'
  | 'notifications'
  | 'settings'
  | 'help';

export interface AdminSubmenuItem {
  id: string;
  parentId: AdminNavId;
  label: string;
  description: string;
  statusFilter?: 'All' | DistributionStatus;
  quickActionId?: AdminQuickActionId;
  scrollTargetId?: string;
}

export interface AdminNavItem {
  id: AdminNavId;
  label: string;
  section: AdminNavSection;
  description: string;
  submenus?: AdminSubmenuItem[];
}

export interface AdminUserProfile {
  fullName: string;
  firstName: string;
  roleTitle: string;
  department: string;
  email: string;
  employeeId: string;
  initials: string;
  instituteName: string;
  lastLogin: string;
}

export type AdminStatId =
  | 'total-students'
  | 'active-jobs'
  | 'total-applications'
  | 'shortlisted-students'
  | 'upcoming-interviews'
  | 'placed-students';

export interface AdminStatCard {
  id: AdminStatId;
  label: string;
  value: number;
  formattedValue: string;
  description: string;
  trend: string;
  trendPositive: boolean;
}

export type AdminQuickActionId =
  | 'add-student'
  | 'add-company'
  | 'create-job'
  | 'view-applications'
  | 'schedule-interview'
  | 'update-placement';

export interface AdminQuickAction {
  id: AdminQuickActionId;
  label: string;
  caption: string;
  modalTitle: string;
  modalSubtitle: string;
}

export interface PlacementOverviewMetrics {
  totalStudents: number;
  placedStudents: number;
  seekingPlacement: number;
  activeHiringPartners: number;
  averagePackageLpa: string;
}

export interface MonthlyPlacementTrend {
  month: string;
  placed: number;
  interviews: number;
  applications: number;
}

export type DistributionStatus =
  | 'Applied'
  | 'Under Review'
  | 'Shortlisted'
  | 'Interview Scheduled'
  | 'Selected'
  | 'Offered'
  | 'Rejected';

export interface ApplicationStatusCount {
  status: DistributionStatus;
  count: number;
  barClass: string;
  textClass: string;
}

export interface AdminApplicationRecord {
  id: string;
  studentName: string;
  studentInitials: string;
  studentAvatarTint: string;
  studentId: string;
  cohort: string;
  studentEmail: string;
  cgpa: string;
  company: string;
  jobRole: string;
  location: string;
  packageRange: string;
  appliedDate: string;
  status: DistributionStatus;
  resumeFile: string;
  coordinatorNote: string;
}

export interface AdminNotificationItem {
  id: string;
  title: string;
  message: string;
  category: 'Application' | 'Interview' | 'Company' | 'Placement' | 'System';
  relativeTime: string;
  createdDate: string;
  read: boolean;
}

export const ADMIN_PROFILE: AdminUserProfile = {
  fullName: 'Kunal Patil',
  firstName: 'Admin',
  roleTitle: 'Lead Placement Coordinator',
  department: 'Training & Placement Cell',
  email: 'admin@technokraft.edu.in',
  employeeId: 'TK-ADM-014',
  initials: 'KP',
  instituteName: 'TechnoKraft',
  lastLogin: 'Today, 09:12 AM',
};

export const ADMIN_SIDEBAR_NAV_ITEMS: AdminNavItem[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    section: 'main',
    description: 'Overview of students, jobs, applications, and placement velocity.',
    submenus: [
      {
        id: 'dashboard-overview',
        parentId: 'dashboard',
        label: 'Dashboard Overview',
        description: 'Live institute placement KPIs, analytics, and recent applications.',
      },
    ],
  },
  {
    id: 'students',
    label: 'Students',
    section: 'main',
    description: 'Manage student cohorts, verifications, profiles, and resumes.',
    submenus: [
      {
        id: 'students-all',
        parentId: 'students',
        label: 'All Students',
        description: 'Browse and filter all enrolled TechnoKraft placement candidates.',
      },
      {
        id: 'students-add',
        parentId: 'students',
        label: 'Add Student',
        description: 'Register a new student record into the active placement cycle.',
        quickActionId: 'add-student',
      },
      {
        id: 'students-verification',
        parentId: 'students',
        label: 'Student Verification',
        description: 'Approve academic transcripts, eligibility criteria, and student IDs.',
      },
      {
        id: 'students-profiles',
        parentId: 'students',
        label: 'Student Profiles',
        description: 'Review skills, portfolios, project links, and readiness scores.',
      },
      {
        id: 'students-resumes',
        parentId: 'students',
        label: 'Resume Management',
        description: 'Audit and approve student PDF resumes before campus drives.',
      },
    ],
  },
  {
    id: 'companies',
    label: 'Companies',
    section: 'main',
    description: 'Track hiring partners, agreements, and recruiter contacts.',
    submenus: [
      {
        id: 'companies-all',
        parentId: 'companies',
        label: 'All Companies',
        description: 'Directory of registered TechnoKraft campus hiring partners.',
      },
      {
        id: 'companies-add',
        parentId: 'companies',
        label: 'Add Company',
        description: 'Onboard a new recruiting organization and campus drive details.',
        quickActionId: 'add-company',
      },
      {
        id: 'companies-contacts',
        parentId: 'companies',
        label: 'Company Contacts',
        description: 'Manage HR leads, technical panelists, and recruiter communication.',
      },
    ],
  },
  {
    id: 'jobs',
    label: 'Job Management',
    section: 'main',
    description: 'Create, publish, monitor, and archive job openings.',
    submenus: [
      {
        id: 'jobs-all',
        parentId: 'jobs',
        label: 'All Jobs',
        description: 'View every campus full-time role and internship posting.',
      },
      {
        id: 'jobs-create',
        parentId: 'jobs',
        label: 'Create Job',
        description: 'Publish a new campus opening to eligible student cohorts.',
        quickActionId: 'create-job',
      },
      {
        id: 'jobs-active',
        parentId: 'jobs',
        label: 'Active Jobs',
        description: 'Monitor currently open job drives accepting student applications.',
      },
      {
        id: 'jobs-expired',
        parentId: 'jobs',
        label: 'Expired Jobs',
        description: 'Review closed campus drives and historical application archives.',
      },
    ],
  },
  {
    id: 'applications',
    label: 'Applications',
    section: 'main',
    description: 'Review student applications across every recruitment stage.',
    submenus: [
      {
        id: 'applications-all',
        parentId: 'applications',
        label: 'All Applications',
        description: 'Inspect every student job application submitted across drives.',
        statusFilter: 'All',
        scrollTargetId: 'admin-recent-applications',
      },
      {
        id: 'applications-applied',
        parentId: 'applications',
        label: 'Applied',
        description: 'Newly submitted student applications awaiting initial screening.',
        statusFilter: 'Applied',
        scrollTargetId: 'admin-recent-applications',
      },
      {
        id: 'applications-under-review',
        parentId: 'applications',
        label: 'Under Review',
        description: 'Applications currently being evaluated by placement coordinators or HR.',
        statusFilter: 'Under Review',
        scrollTargetId: 'admin-recent-applications',
      },
      {
        id: 'applications-shortlisted',
        parentId: 'applications',
        label: 'Shortlisted',
        description: 'Candidates shortlisted by hiring partners for upcoming assessments.',
        statusFilter: 'Shortlisted',
        scrollTargetId: 'admin-recent-applications',
      },
      {
        id: 'applications-selected',
        parentId: 'applications',
        label: 'Selected',
        description: 'Students selected after final interviews pending formal offer release.',
        statusFilter: 'Selected',
        scrollTargetId: 'admin-recent-applications',
      },
      {
        id: 'applications-offered',
        parentId: 'applications',
        label: 'Offered',
        description: 'Candidates who have received official company offer letters.',
        statusFilter: 'Offered',
        scrollTargetId: 'admin-recent-applications',
      },
      {
        id: 'applications-rejected',
        parentId: 'applications',
        label: 'Rejected',
        description: 'Closed applications with feedback notes for student coaching.',
        statusFilter: 'Rejected',
        scrollTargetId: 'admin-recent-applications',
      },
    ],
  },
  {
    id: 'interviews',
    label: 'Interviews',
    section: 'main',
    description: 'Schedule panels, track upcoming rounds, and log completed interviews.',
    submenus: [
      {
        id: 'interviews-all',
        parentId: 'interviews',
        label: 'All Interviews',
        description: 'Master schedule of technical, aptitude, and HR interview rounds.',
      },
      {
        id: 'interviews-schedule',
        parentId: 'interviews',
        label: 'Schedule Interview',
        description: 'Assign a candidate slot, interviewer panel, and venue or video link.',
        quickActionId: 'schedule-interview',
      },
      {
        id: 'interviews-upcoming',
        parentId: 'interviews',
        label: 'Upcoming Interviews',
        description: 'Confirmed upcoming interviews scheduled across campus and online.',
      },
      {
        id: 'interviews-completed',
        parentId: 'interviews',
        label: 'Completed Interviews',
        description: 'Finished interview rounds with evaluator feedback and outcomes.',
      },
    ],
  },
  {
    id: 'placements',
    label: 'Placements',
    section: 'main',
    description: 'Track placement outcomes, offers, and verified records.',
    submenus: [
      {
        id: 'placements-overview',
        parentId: 'placements',
        label: 'Placement Overview',
        description: 'Cycle-wide placement conversion rates and cohort milestones.',
        scrollTargetId: 'admin-placement-analytics',
      },
      {
        id: 'placements-students',
        parentId: 'placements',
        label: 'Placed Students',
        description: 'Directory of placed students, companies, roles, and joining dates.',
      },
      {
        id: 'placements-records',
        parentId: 'placements',
        label: 'Placement Records',
        description: 'Verified offer letters, compensation packages, and audit logs.',
        quickActionId: 'update-placement',
      },
    ],
  },
  {
    id: 'announcements',
    label: 'Announcements',
    section: 'main',
    description: 'Broadcast campus drive schedules and placement notices.',
    submenus: [
      {
        id: 'announcements-all',
        parentId: 'announcements',
        label: 'All Announcements',
        description: 'View published placement notices sent to student cohorts.',
      },
      {
        id: 'announcements-create',
        parentId: 'announcements',
        label: 'Create Announcement',
        description: 'Draft and broadcast a new drive alert or pre-placement notice.',
      },
    ],
  },
  {
    id: 'reports',
    label: 'Reports & Analytics',
    section: 'main',
    description: 'Export cohort placement, student, and application analytics.',
    submenus: [
      {
        id: 'reports-students',
        parentId: 'reports',
        label: 'Student Reports',
        description: 'Batch-wise readiness, attendance, and profile completion exports.',
      },
      {
        id: 'reports-applications',
        parentId: 'reports',
        label: 'Application Reports',
        description: 'Conversion funnel metrics from application to shortlist and offer.',
      },
      {
        id: 'reports-placements',
        parentId: 'reports',
        label: 'Placement Reports',
        description: 'Annual institute placement summaries, CTC bands, and partner stats.',
      },
    ],
  },
  {
    id: 'notifications',
    label: 'Notifications',
    section: 'system',
    description: 'Review system alerts, shortlist uploads, and placement cell updates.',
  },
  {
    id: 'settings',
    label: 'Settings',
    section: 'system',
    description: 'Configure appearance theme, notification triggers, and portal preferences.',
  },
  {
    id: 'help',
    label: 'Help & Support',
    section: 'system',
    description: 'Access placement cell technical documentation and administrator helpdesk.',
  },
];

export const ADMIN_STATS_CARDS: AdminStatCard[] = [
  {
    id: 'total-students',
    label: 'Total Students',
    value: 1250,
    formattedValue: '1,250',
    description: 'Active student count',
    trend: '+68 this term',
    trendPositive: true,
  },
  {
    id: 'active-jobs',
    label: 'Active Jobs',
    value: 48,
    formattedValue: '48',
    description: 'Currently available opportunities',
    trend: '+6 this week',
    trendPositive: true,
  },
  {
    id: 'total-applications',
    label: 'Total Applications',
    value: 2840,
    formattedValue: '2,840',
    description: 'Applications received',
    trend: '+14.2% vs last mo',
    trendPositive: true,
  },
  {
    id: 'shortlisted-students',
    label: 'Shortlisted Students',
    value: 320,
    formattedValue: '320',
    description: 'Shortlisted by companies',
    trend: '11.3% shortlist rate',
    trendPositive: true,
  },
  {
    id: 'upcoming-interviews',
    label: 'Upcoming Interviews',
    value: 24,
    formattedValue: '24',
    description: 'Scheduled interviews',
    trend: '9 scheduled today',
    trendPositive: true,
  },
  {
    id: 'placed-students',
    label: 'Placed Students',
    value: 185,
    formattedValue: '185',
    description: 'Successfully placed students',
    trend: '+27 in Nov–Dec',
    trendPositive: true,
  },
];

export const ADMIN_QUICK_ACTIONS: AdminQuickAction[] = [
  {
    id: 'add-student',
    label: 'Add Student',
    caption: 'Enrol candidate',
    modalTitle: 'Add Student Record',
    modalSubtitle: 'Quick-enrol a TechnoKraft student into the active placement cycle',
  },
  {
    id: 'add-company',
    label: 'Add Company',
    caption: 'Hiring partner',
    modalTitle: 'Onboard Hiring Partner',
    modalSubtitle: 'Register a recruiting organization and primary HR contact',
  },
  {
    id: 'create-job',
    label: 'Create Job',
    caption: 'Post opening',
    modalTitle: 'Add New Job Opening',
    modalSubtitle: 'Publish an opportunity directly to eligible student cohorts',
  },
  {
    id: 'view-applications',
    label: 'View Applications',
    caption: 'Review queue',
    modalTitle: 'Applications Queue',
    modalSubtitle: 'Filter, inspect, and track student submissions below',
  },
  {
    id: 'schedule-interview',
    label: 'Schedule Interview',
    caption: 'Book panel slot',
    modalTitle: 'Schedule Candidate Interview',
    modalSubtitle: 'Book a technical or HR interview slot and notify the student',
  },
  {
    id: 'update-placement',
    label: 'Update Placement',
    caption: 'Record offer',
    modalTitle: 'Record Placement Outcome',
    modalSubtitle: 'Log an accepted offer letter and update institute placement metrics',
  },
];

export const PLACEMENT_OVERVIEW_METRICS: PlacementOverviewMetrics = {
  totalStudents: 1250,
  placedStudents: 185,
  seekingPlacement: 1065,
  activeHiringPartners: 64,
  averagePackageLpa: '6.8 LPA',
};

export const MONTHLY_PLACEMENT_TRENDS: MonthlyPlacementTrend[] = [
  { month: 'Jun', placed: 14, interviews: 38, applications: 290 },
  { month: 'Jul', placed: 19, interviews: 46, applications: 355 },
  { month: 'Aug', placed: 26, interviews: 62, applications: 430 },
  { month: 'Sep', placed: 31, interviews: 74, applications: 485 },
  { month: 'Oct', placed: 34, interviews: 81, applications: 520 },
  { month: 'Nov', placed: 39, interviews: 92, applications: 560 },
  { month: 'Dec', placed: 22, interviews: 54, applications: 200 },
];

export const APPLICATION_STATUS_DISTRIBUTION: ApplicationStatusCount[] = [
  {
    status: 'Applied',
    count: 912,
    barClass: 'bg-blue-500',
    textClass: 'text-blue-700',
  },
  {
    status: 'Under Review',
    count: 684,
    barClass: 'bg-amber-500',
    textClass: 'text-amber-700',
  },
  {
    status: 'Shortlisted',
    count: 320,
    barClass: 'bg-purple-500',
    textClass: 'text-purple-700',
  },
  {
    status: 'Interview Scheduled',
    count: 248,
    barClass: 'bg-indigo-600',
    textClass: 'text-indigo-700',
  },
  {
    status: 'Selected',
    count: 146,
    barClass: 'bg-emerald-500',
    textClass: 'text-emerald-700',
  },
  {
    status: 'Offered',
    count: 185,
    barClass: 'bg-teal-600',
    textClass: 'text-teal-700',
  },
  {
    status: 'Rejected',
    count: 345,
    barClass: 'bg-rose-500',
    textClass: 'text-rose-700',
  },
];

export const ADMIN_RECENT_APPLICATIONS: AdminApplicationRecord[] = [
  {
    id: 'adm-app-101',
    studentName: 'Aarav Kulkarni',
    studentInitials: 'AK',
    studentAvatarTint: 'bg-indigo-50 text-indigo-700 border-indigo-200/80',
    studentId: 'TK-2026-0412',
    cohort: 'Full-Stack Web Dev · Batch A',
    studentEmail: 'aarav.kulkarni@technokraft.edu.in',
    cgpa: '8.9',
    company: 'Infosys Finacle',
    jobRole: 'Associate Software Engineer',
    location: 'Pune, MH',
    packageRange: '6.5 – 7.5 LPA',
    appliedDate: '04 Dec 2026',
    status: 'Interview Scheduled',
    resumeFile: 'Aarav_Kulkarni_FullStack_2026.pdf',
    coordinatorNote: 'Cleared online coding round with 94% score. Technical panel scheduled.',
  },
  {
    id: 'adm-app-102',
    studentName: 'Sneha Patil',
    studentInitials: 'SP',
    studentAvatarTint: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
    studentId: 'TK-2026-0389',
    cohort: 'Cloud & DevOps · Batch B',
    studentEmail: 'sneha.patil@technokraft.edu.in',
    cgpa: '9.2',
    company: 'Persistent Systems',
    jobRole: 'Cloud Support Engineer',
    location: 'Pune · Hybrid',
    packageRange: '7.0 – 8.2 LPA',
    appliedDate: '03 Dec 2026',
    status: 'Offered',
    resumeFile: 'Sneha_Patil_CloudDevOps.pdf',
    coordinatorNote: 'Final offer letter issued by Persistent HR; acceptance verified.',
  },
  {
    id: 'adm-app-103',
    studentName: 'Rohan Deshpande',
    studentInitials: 'RD',
    studentAvatarTint: 'bg-purple-50 text-purple-700 border-purple-200/80',
    studentId: 'TK-2026-0451',
    cohort: 'Data Analytics · Batch A',
    studentEmail: 'rohan.deshpande@technokraft.edu.in',
    cgpa: '8.5',
    company: 'Capgemini India',
    jobRole: 'Junior Data Analyst',
    location: 'Mumbai, MH',
    packageRange: '5.5 – 6.4 LPA',
    appliedDate: '03 Dec 2026',
    status: 'Shortlisted',
    resumeFile: 'Rohan_Deshpande_DataAnalyst.pdf',
    coordinatorNote: 'Shortlisted after SQL & Power BI case assessment.',
  },
  {
    id: 'adm-app-104',
    studentName: 'Priya Nair',
    studentInitials: 'PN',
    studentAvatarTint: 'bg-amber-50 text-amber-800 border-amber-200/80',
    studentId: 'TK-2026-0478',
    cohort: 'UI/UX & Frontend · Batch C',
    studentEmail: 'priya.nair@technokraft.edu.in',
    cgpa: '8.7',
    company: 'Razorpay',
    jobRole: 'Frontend Engineer Intern',
    location: 'Bengaluru · Remote',
    packageRange: '45K / month',
    appliedDate: '02 Dec 2026',
    status: 'Under Review',
    resumeFile: 'Priya_Nair_Frontend_Resume.pdf',
    coordinatorNote: 'Portfolio and GitHub links shared with Razorpay hiring manager.',
  },
  {
    id: 'adm-app-105',
    studentName: 'Kunal Joshi',
    studentInitials: 'KJ',
    studentAvatarTint: 'bg-sky-50 text-sky-700 border-sky-200/80',
    studentId: 'TK-2026-0503',
    cohort: 'Java Enterprise · Batch A',
    studentEmail: 'kunal.joshi@technokraft.edu.in',
    cgpa: '8.4',
    company: 'TCS Digital',
    jobRole: 'Backend Java Developer',
    location: 'Pune, MH',
    packageRange: '7.2 LPA',
    appliedDate: '02 Dec 2026',
    status: 'Selected',
    resumeFile: 'Kunal_Joshi_JavaSpring.pdf',
    coordinatorNote: 'Selected in final HR discussion; formal offer release pending.',
  },
  {
    id: 'adm-app-106',
    studentName: 'Ananya Verma',
    studentInitials: 'AV',
    studentAvatarTint: 'bg-blue-50 text-blue-700 border-blue-200/80',
    studentId: 'TK-2026-0519',
    cohort: 'Full-Stack Web Dev · Batch B',
    studentEmail: 'ananya.verma@technokraft.edu.in',
    cgpa: '8.1',
    company: 'Zoho Corporation',
    jobRole: 'Software Developer Trainee',
    location: 'Chennai · On-site',
    packageRange: '6.0 – 7.0 LPA',
    appliedDate: '01 Dec 2026',
    status: 'Applied',
    resumeFile: 'Ananya_Verma_SoftwareDev.pdf',
    coordinatorNote: 'Application verified for eligibility criteria (no active backlogs).',
  },
  {
    id: 'adm-app-107',
    studentName: 'Siddharth More',
    studentInitials: 'SM',
    studentAvatarTint: 'bg-rose-50 text-rose-700 border-rose-200/80',
    studentId: 'TK-2026-0364',
    cohort: 'QA & Automation · Batch A',
    studentEmail: 'siddharth.more@technokraft.edu.in',
    cgpa: '7.6',
    company: 'Tech Mahindra',
    jobRole: 'SDET Associate',
    location: 'Pune, MH',
    packageRange: '4.8 – 5.4 LPA',
    appliedDate: '30 Nov 2026',
    status: 'Rejected',
    resumeFile: 'Siddharth_More_QA_Automation.pdf',
    coordinatorNote: 'Did not clear Round 2 Selenium scripting assessment; recommended mock lab.',
  },
  {
    id: 'adm-app-108',
    studentName: 'Tanvi Gokhale',
    studentInitials: 'TG',
    studentAvatarTint: 'bg-indigo-50 text-indigo-700 border-indigo-200/80',
    studentId: 'TK-2026-0428',
    cohort: 'Full-Stack Web Dev · Batch A',
    studentEmail: 'tanvi.gokhale@technokraft.edu.in',
    cgpa: '9.0',
    company: 'KPMG Global',
    jobRole: 'Technology Analyst',
    location: 'Bengaluru, KA',
    packageRange: '8.0 LPA',
    appliedDate: '29 Nov 2026',
    status: 'Shortlisted',
    resumeFile: 'Tanvi_Gokhale_TechAnalyst.pdf',
    coordinatorNote: 'Shortlisted for campus interview drive on Dec 8.',
  },
];

export const ADMIN_INITIAL_NOTIFICATIONS: AdminNotificationItem[] = [
  {
    id: 'adm-notif-1',
    title: 'Infosys Finacle shortlist uploaded',
    message: 'Recruiter submitted 18 shortlisted candidates for Technical Round 2.',
    category: 'Application',
    relativeTime: '12m ago',
    createdDate: '05 Dec 2026',
    read: false,
  },
  {
    id: 'adm-notif-2',
    title: 'Interview panel confirmation required',
    message: 'KPMG Global requested Lab 3 projector setup for 2:00 PM campus panel.',
    category: 'Interview',
    relativeTime: '38m ago',
    createdDate: '05 Dec 2026',
    read: false,
  },
  {
    id: 'adm-notif-3',
    title: 'Offer acceptance logged',
    message: 'Sneha Patil accepted the Cloud Support Engineer offer from Persistent Systems.',
    category: 'Placement',
    relativeTime: '1h ago',
    createdDate: '05 Dec 2026',
    read: false,
  },
  {
    id: 'adm-notif-4',
    title: 'Razorpay internship deadline in 48 hours',
    message: '116 applications collected; finalize candidate export before 07 Dec.',
    category: 'Company',
    relativeTime: '3h ago',
    createdDate: '04 Dec 2026',
    read: false,
  },
  {
    id: 'adm-notif-5',
    title: 'Batch A eligibility audit completed',
    message: 'All 184 student resumes passed formatting and verification checks.',
    category: 'System',
    relativeTime: 'Yesterday',
    createdDate: '04 Dec 2026',
    read: true,
  },
];

export const APPLICATION_STATUS_FILTER_OPTIONS: Array<'All' | ApplicationStatus> = [
  'All',
  'Applied',
  'Under Review',
  'Shortlisted',
  'Interview Scheduled',
  'Selected',
  'Offered',
  'Rejected',
];
