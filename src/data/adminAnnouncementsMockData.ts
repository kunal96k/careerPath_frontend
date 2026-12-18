export type AnnouncementCategory =
  | 'General Notice'
  | 'Job Opportunity'
  | 'Placement Update'
  | 'Interview Announcement'
  | 'Training & Workshop'
  | 'Important Notice'
  | 'Event'
  | 'Other';

export type AnnouncementStatus =
  | 'Draft'
  | 'Scheduled'
  | 'Published'
  | 'Expired'
  | 'Archived';

export type AudienceType =
  | 'All Students'
  | 'Selected Courses'
  | 'Selected Batches'
  | 'Selected Students';

export const ANNOUNCEMENT_CATEGORIES: AnnouncementCategory[] = [
  'General Notice',
  'Job Opportunity',
  'Placement Update',
  'Interview Announcement',
  'Training & Workshop',
  'Important Notice',
  'Event',
  'Other',
];

export const ANNOUNCEMENT_STATUS_OPTIONS: AnnouncementStatus[] = [
  'Draft',
  'Scheduled',
  'Published',
  'Expired',
  'Archived',
];

export const AUDIENCE_TYPE_OPTIONS: AudienceType[] = [
  'All Students',
  'Selected Courses',
  'Selected Batches',
  'Selected Students',
];

export interface AnnouncementAttachment {
  id: string;
  fileName: string;
  fileType: 'PDF' | 'DOC' | 'DOCX' | 'PNG' | 'JPG';
  fileSizeKb: number;
  uploadedDate: string; // ISO YYYY-MM-DD
}

export interface AnnouncementHistoryEntry {
  id: string;
  action:
    | 'Created'
    | 'Updated'
    | 'Published'
    | 'Scheduled'
    | 'Unpublished'
    | 'Duplicated'
    | 'Archived';
  actor: string;
  timestamp: string;
  summary: string;
}

export interface AdminAnnouncementRecord {
  id: string;
  code: string;
  title: string;
  category: AnnouncementCategory;
  shortDescription: string;
  content: string; // Supports clean markdown-like paragraphs & bullet lists
  featuredImageUrl?: string;
  attachments: AnnouncementAttachment[];
  // Audience targeting
  audienceType: AudienceType;
  targetCourses: string[];
  targetBatches: string[];
  targetStudentIds: string[]; // AdminStudentRecord.id[]
  // Publication & lifecycle
  status: AnnouncementStatus;
  publishMode: 'immediate' | 'scheduled';
  publishDateTime: string; // ISO YYYY-MM-DDTHH:mm
  expiryDateTime?: string; // ISO YYYY-MM-DDTHH:mm
  isPinned: boolean;
  commentsEnabled: boolean;
  // Notifications
  sendInAppNotification: boolean;
  sendEmailNotification: boolean;
  notifyTargetAudience: boolean;
  notificationSentAt?: string;
  // Audit trail
  createdBy: string;
  publishedBy?: string;
  updatedBy: string;
  createdDate: string; // ISO YYYY-MM-DD
  lastUpdated: string; // ISO YYYY-MM-DD
  history: AnnouncementHistoryEntry[];
}

export const SEEDED_ADMIN_ANNOUNCEMENTS: AdminAnnouncementRecord[] = [
  {
    id: 'ann-801',
    code: 'ANN-2026-101',
    title: 'Infosys Finacle Campus Drive — Technical Interview Schedule',
    category: 'Interview Announcement',
    shortDescription:
      'Shortlisted Full-Stack and Java Enterprise candidates must report 20 minutes early with resume copies and institute ID.',
    content:
      'All candidates shortlisted for the Infosys Finacle Associate Software Engineer drive are requested to confirm their interview slot before 6:00 PM today.\n\n**Key Instructions:**\n- Carry two printed copies of your verified CareerPath resume and TechnoKraft Student ID.\n- Technical Panel Room A & B schedules are live under your Interviews tab.\n- Ensure your GitHub portfolio and capstone deployment links are accessible for live code walkthroughs.',
    attachments: [
      {
        id: 'att-801-1',
        fileName: 'Infosys_Finacle_Panel_Schedule_Dec2026.pdf',
        fileType: 'PDF',
        fileSizeKb: 312,
        uploadedDate: '2026-12-05',
      },
    ],
    audienceType: 'Selected Courses',
    targetCourses: ['Full-Stack Web Development', 'Java Enterprise Development'],
    targetBatches: [],
    targetStudentIds: [],
    status: 'Published',
    publishMode: 'immediate',
    publishDateTime: '2026-12-05T09:30',
    expiryDateTime: '2026-12-15T18:00',
    isPinned: true,
    commentsEnabled: false,
    sendInAppNotification: true,
    sendEmailNotification: true,
    notifyTargetAudience: true,
    notificationSentAt: '05 Dec 2026, 09:30 AM',
    createdBy: 'Kunal Patil',
    publishedBy: 'Kunal Patil',
    updatedBy: 'Kunal Patil',
    createdDate: '2026-12-05',
    lastUpdated: '2026-12-05',
    history: [
      {
        id: 'ah-801-1',
        action: 'Created',
        actor: 'Kunal Patil',
        timestamp: '05 Dec 2026, 09:20 AM',
        summary: 'Drafted interview schedule notice for Infosys Finacle campus drive.',
      },
      {
        id: 'ah-801-2',
        action: 'Published',
        actor: 'Kunal Patil',
        timestamp: '05 Dec 2026, 09:30 AM',
        summary: 'Published announcement and triggered in-app & email alerts to target courses.',
      },
    ],
  },
  {
    id: 'ann-802',
    code: 'ANN-2026-102',
    title: 'New Opportunity: KPMG Global Technology Analyst (9.4 LPA)',
    category: 'Job Opportunity',
    shortDescription:
      'Applications are now open for KPMG Global Digital Lighthouse advisory roles across Pune and Bengaluru.',
    content:
      'KPMG Global Services is hiring TechnoKraft 2026 graduates for the Technology Analyst role.\n\n**Eligibility Highlights:**\n- Open to verified students with profile completion above 80%.\n- Strong SQL, Python/TypeScript, and analytical problem-solving fundamentals.\n- Submit your application via the Jobs module before December 14, 2026.',
    attachments: [
      {
        id: 'att-802-1',
        fileName: 'KPMG_Technology_Analyst_JD_2026.pdf',
        fileType: 'PDF',
        fileSizeKb: 428,
        uploadedDate: '2026-12-04',
      },
    ],
    audienceType: 'All Students',
    targetCourses: [],
    targetBatches: [],
    targetStudentIds: [],
    status: 'Published',
    publishMode: 'immediate',
    publishDateTime: '2026-12-04T11:00',
    expiryDateTime: '2026-12-14T23:59',
    isPinned: true,
    commentsEnabled: true,
    sendInAppNotification: true,
    sendEmailNotification: true,
    notifyTargetAudience: true,
    notificationSentAt: '04 Dec 2026, 11:00 AM',
    createdBy: 'Kunal Patil',
    publishedBy: 'Kunal Patil',
    updatedBy: 'Kunal Patil',
    createdDate: '2026-12-04',
    lastUpdated: '2026-12-04',
    history: [
      {
        id: 'ah-802-1',
        action: 'Published',
        actor: 'Kunal Patil',
        timestamp: '04 Dec 2026, 11:00 AM',
        summary: 'Published job opportunity alert to All Students.',
      },
    ],
  },
  {
    id: 'ann-803',
    code: 'ANN-2026-103',
    title: 'Congratulations to December 2026 Placed Cohort — Joining Formalities',
    category: 'Placement Update',
    shortDescription:
      'Placed students at Persistent Systems, KPMG Global, and Zoho must upload signed offer letters within 48 hours.',
    content:
      'Congratulations to all students who received verified placements during the December drive cycle!\n\n**Next Steps for Placed Candidates:**\n- Upload a signed copy of your Offer Letter in your student portal or email it to the T&P Cell.\n- Attend the Pre-Onboarding Orientation session scheduled on December 11 at 4:00 PM.\n- Inform your placement coordinator immediately if your joining date changes.',
    attachments: [],
    audienceType: 'Selected Students',
    targetCourses: [],
    targetBatches: [],
    targetStudentIds: ['stu-002', 'stu-006', 'stu-008'],
    status: 'Published',
    publishMode: 'immediate',
    publishDateTime: '2026-12-05T16:15',
    expiryDateTime: '2026-12-20T18:00',
    isPinned: false,
    commentsEnabled: false,
    sendInAppNotification: true,
    sendEmailNotification: false,
    notifyTargetAudience: true,
    notificationSentAt: '05 Dec 2026, 04:15 PM',
    createdBy: 'Rakesh Joshi',
    publishedBy: 'Rakesh Joshi',
    updatedBy: 'Rakesh Joshi',
    createdDate: '2026-12-05',
    lastUpdated: '2026-12-05',
    history: [
      {
        id: 'ah-803-1',
        action: 'Published',
        actor: 'Rakesh Joshi',
        timestamp: '05 Dec 2026, 04:15 PM',
        summary: 'Published onboarding formalities notice to 3 newly placed students.',
      },
    ],
  },
  {
    id: 'ann-804',
    code: 'ANN-2026-104',
    title: 'System Design & Mock Technical Interview Bootcamp (Batch A & B)',
    category: 'Training & Workshop',
    shortDescription:
      'Hands-on weekend workshop led by senior industry mentors covering system design, DSA patterns, and HR storytelling.',
    content:
      'The Training & Placement Cell is hosting an intensive System Design & Mock Interview Bootcamp exclusively for Batch A (2026) and Batch B (2026).\n\n**Workshop Agenda:**\n- 10:00 AM: Live Architecture Breakdown & REST API Design\n- 12:00 PM: Timed Coding Patterns & Complexity Trade-offs\n- 02:30 PM: 1-on-1 Mock Interviews with Alumni Panelists',
    attachments: [
      {
        id: 'att-804-1',
        fileName: 'System_Design_Bootcamp_Agenda.docx',
        fileType: 'DOCX',
        fileSizeKb: 184,
        uploadedDate: '2026-12-06',
      },
    ],
    audienceType: 'Selected Batches',
    targetCourses: [],
    targetBatches: ['Batch A (2026)', 'Batch B (2026)'],
    targetStudentIds: [],
    status: 'Scheduled',
    publishMode: 'scheduled',
    publishDateTime: '2026-12-09T09:00',
    expiryDateTime: '2026-12-18T20:00',
    isPinned: false,
    commentsEnabled: true,
    sendInAppNotification: true,
    sendEmailNotification: true,
    notifyTargetAudience: true,
    createdBy: 'Kunal Patil',
    updatedBy: 'Kunal Patil',
    createdDate: '2026-12-06',
    lastUpdated: '2026-12-06',
    history: [
      {
        id: 'ah-804-1',
        action: 'Scheduled',
        actor: 'Kunal Patil',
        timestamp: '06 Dec 2026, 10:10 AM',
        summary: 'Scheduled workshop announcement for 09 Dec 2026 at 09:00 AM.',
      },
    ],
  },
  {
    id: 'ann-805',
    code: 'ANN-2026-105',
    title: 'Mandatory Resume Verification Deadline for January 2027 Drives',
    category: 'Important Notice',
    shortDescription:
      'Draft notice reminding unverified students to upload updated PDF resumes and complete profile sections before winter recess.',
    content:
      'Students targeting January 2027 campus drives must ensure their CareerPath profile is verified and contains an updated single-page PDF resume.\n\n**Checklist:**\n- Complete Education, Skills, and at least 2 capstone projects.\n- Upload an ATS-friendly PDF resume under 2 MB.\n- Profiles pending verification after December 18 will be deferred to the February drive cycle.',
    attachments: [],
    audienceType: 'All Students',
    targetCourses: [],
    targetBatches: [],
    targetStudentIds: [],
    status: 'Draft',
    publishMode: 'immediate',
    publishDateTime: '2026-12-10T10:00',
    expiryDateTime: '2026-12-22T18:00',
    isPinned: false,
    commentsEnabled: false,
    sendInAppNotification: true,
    sendEmailNotification: false,
    notifyTargetAudience: true,
    createdBy: 'Rakesh Joshi',
    updatedBy: 'Rakesh Joshi',
    createdDate: '2026-12-06',
    lastUpdated: '2026-12-06',
    history: [
      {
        id: 'ah-805-1',
        action: 'Created',
        actor: 'Rakesh Joshi',
        timestamp: '06 Dec 2026, 11:45 AM',
        summary: 'Saved draft notice for January 2027 resume verification cutoff.',
      },
    ],
  },
  {
    id: 'ann-806',
    code: 'ANN-2026-098',
    title: 'Annual Tech Career Fair & Industry Networking Day',
    category: 'Event',
    shortDescription:
      'Over 14 hiring partners participated in the November Campus Tech Fair across Pune Main Auditorium.',
    content:
      'Thank you to all students, recruiters, and alumni mentors who made the November 2026 TechnoKraft Career Fair a huge success.\n\n**Highlights:**\n- 14 hiring partner booths and live portfolio reviews.\n- 120+ on-the-spot technical screening shortlists.',
    attachments: [],
    audienceType: 'All Students',
    targetCourses: [],
    targetBatches: [],
    targetStudentIds: [],
    status: 'Expired',
    publishMode: 'immediate',
    publishDateTime: '2026-11-10T09:00',
    expiryDateTime: '2026-11-28T18:00',
    isPinned: false,
    commentsEnabled: false,
    sendInAppNotification: true,
    sendEmailNotification: true,
    notifyTargetAudience: true,
    notificationSentAt: '10 Nov 2026, 09:00 AM',
    createdBy: 'Kunal Patil',
    publishedBy: 'Kunal Patil',
    updatedBy: 'Kunal Patil',
    createdDate: '2026-11-10',
    lastUpdated: '2026-11-29',
    history: [
      {
        id: 'ah-806-1',
        action: 'Published',
        actor: 'Kunal Patil',
        timestamp: '10 Nov 2026, 09:00 AM',
        summary: 'Published Tech Career Fair notice to All Students.',
      },
    ],
  },
  {
    id: 'ann-807',
    code: 'ANN-2026-092',
    title: 'Cloud & DevOps Lab Maintenance Window (Completed)',
    category: 'General Notice',
    shortDescription:
      'Scheduled sandbox lab upgrade completed for Cloud & DevOps cohort environments.',
    content:
      'The October AWS/Kubernetes sandbox cluster maintenance has been completed successfully. All lab credentials remain active.',
    attachments: [],
    audienceType: 'Selected Courses',
    targetCourses: ['Cloud & DevOps Engineering'],
    targetBatches: [],
    targetStudentIds: [],
    status: 'Archived',
    publishMode: 'immediate',
    publishDateTime: '2026-10-15T08:00',
    expiryDateTime: '2026-10-20T20:00',
    isPinned: false,
    commentsEnabled: false,
    sendInAppNotification: true,
    sendEmailNotification: false,
    notifyTargetAudience: true,
    notificationSentAt: '15 Oct 2026, 08:00 AM',
    createdBy: 'Rakesh Joshi',
    publishedBy: 'Rakesh Joshi',
    updatedBy: 'Kunal Patil',
    createdDate: '2026-10-15',
    lastUpdated: '2026-10-25',
    history: [
      {
        id: 'ah-807-1',
        action: 'Published',
        actor: 'Rakesh Joshi',
        timestamp: '15 Oct 2026, 08:00 AM',
        summary: 'Published lab maintenance window notice.',
      },
      {
        id: 'ah-807-2',
        action: 'Archived',
        actor: 'Kunal Patil',
        timestamp: '25 Oct 2026, 05:00 PM',
        summary: 'Archived completed lab maintenance notice.',
      },
    ],
  },
];
