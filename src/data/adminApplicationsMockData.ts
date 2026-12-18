export type AdminApplicationStatus =
  | 'Applied'
  | 'Under Review'
  | 'Shortlisted'
  | 'Selected'
  | 'Offered'
  | 'Rejected'
  | 'Withdrawn';

export type OfferResponseStatus = 'Pending' | 'Accepted' | 'Declined';

export type ApplicationEligibilityStatus =
  | 'Eligible'
  | 'Needs Verification'
  | 'Not Eligible';

export type ApplicationReviewSubStatus = 'Pending Review' | 'Reviewed';

export type StudentPlacementTrackStatus = 'Not Placed' | 'Placed';

export type RejectionCategory =
  | 'Does Not Meet Eligibility'
  | 'Skills Mismatch'
  | 'Not Shortlisted'
  | 'Company Rejected'
  | 'Student Withdrew'
  | 'Other';

export const APPLICATION_STATUS_OPTIONS: AdminApplicationStatus[] = [
  'Applied',
  'Under Review',
  'Shortlisted',
  'Selected',
  'Offered',
  'Rejected',
  'Withdrawn',
];

export const REJECTION_CATEGORIES: RejectionCategory[] = [
  'Does Not Meet Eligibility',
  'Skills Mismatch',
  'Not Shortlisted',
  'Company Rejected',
  'Student Withdrew',
  'Other',
];

export const OFFER_RESPONSE_OPTIONS: OfferResponseStatus[] = [
  'Pending',
  'Accepted',
  'Declined',
];

export const ELIGIBILITY_STATUS_OPTIONS: ApplicationEligibilityStatus[] = [
  'Eligible',
  'Needs Verification',
  'Not Eligible',
];

/**
 * Immutable snapshot of the resume submitted at application time.
 * Updating a student's main profile resume never replaces this snapshot.
 */
export interface SubmittedResumeSnapshot {
  version: number;
  fileName: string;
  fileType: 'PDF' | 'DOC' | 'DOCX';
  fileSizeKb: number;
  submittedDate: string; // YYYY-MM-DD
  summary: string;
  skillsSnapshot: string[];
  downloadUrl?: string | null;
  previewUrl?: string | null;
}

export interface ApplicationStatusHistoryEntry {
  id: string;
  previousStatus: AdminApplicationStatus | null;
  newStatus: AdminApplicationStatus;
  changedBy: string;
  timestamp: string; // Display e.g. '06 Dec 2026, 10:15 AM'
  isoDate: string; // YYYY-MM-DD
  reason?: string;
  internalRemark?: string;
}

export interface ApplicationInternalNote {
  id: string;
  author: string;
  role: string;
  timestamp: string;
  text: string;
}

export type ShortcutInterviewMode =
  | 'Virtual'
  | 'On-Campus (Company)'
  | 'On Technokraft Office'
  | 'Other Venue';

export type InterviewRoundStatus =
  | 'Scheduled'
  | 'Rescheduled'
  | 'Completed'
  | 'Cancelled'
  | 'No Show'
  | 'On Hold';

export type InterviewRoundOutcome =
  | 'Pending'
  | 'Cleared'
  | 'Selected'
  | 'Rejected'
  | 'On Hold'
  | 'Next Round'
  | 'Cancelled';

export interface StudentRoundFeedbackSummary {
  overallPerformance: number;
  interviewerComments: string;
  strengths?: string;
  areasForImprovement?: string;
  submittedDate?: string;
}

export interface ApplicationInterviewRound {
  id: string;
  interviewCode?: string;
  roundNumber: number;
  roundName: string;
  scheduledDate: string;
  startTime: string;
  endTime: string;
  mode: ShortcutInterviewMode;
  platformName?: string;
  meetingLink?: string;
  venueName?: string;
  venueAddress?: string;
  status: InterviewRoundStatus;
  outcome: InterviewRoundOutcome;
  instructions?: string;
  panelName?: string;
  documentsToBring?: string;
  preparationGuidelines?: string;
  feedbackSummary?: StudentRoundFeedbackSummary | null;
  statusReason?: string;
  previousDate?: string | null;
  previousStartTime?: string | null;
  rescheduleCount: number;
  createdBy?: string;
  updatedBy?: string;
}

export interface ApplicationOfferDetails {
  offeredDesignation: string;
  offeredCtc: string;
  offerIssueDate: string; // YYYY-MM-DD
  offerResponseDeadline: string; // YYYY-MM-DD
  offerResponseStatus: OfferResponseStatus;
  offerLetterFileName?: string;
  offerLetterUploadedDate?: string;
  offerNotes?: string;
}

export interface AdminManagedApplication {
  id: string;
  applicationCode: string;
  studentRecordId: string; // Links to AdminStudentRecord.id
  jobId: string; // Links to AdminJobRecord.id
  companyId: string; // Links to CompanyRecord.id
  appliedDate: string; // YYYY-MM-DD
  lastUpdated: string; // YYYY-MM-DD
  lastUpdatedDisplay: string; // e.g. '06 Dec 2026, 10:30 AM'
  status: AdminApplicationStatus;
  reviewSubStatus: ApplicationReviewSubStatus;
  eligibilityStatus: ApplicationEligibilityStatus;
  eligibilitySummary: string;
  placementStatus: StudentPlacementTrackStatus;
  shortlistedDate?: string; // YYYY-MM-DD
  selectedDate?: string; // YYYY-MM-DD
  rejectedDate?: string; // YYYY-MM-DD
  rejectionCategory?: RejectionCategory;
  rejectionReason?: string;
  coverLetter?: string;
  screeningAnswers: Array<{ question: string; answer: string }>;
  submittedResume: SubmittedResumeSnapshot;
  offer?: ApplicationOfferDetails;
  history: ApplicationStatusHistoryEntry[];
  internalNotes: ApplicationInternalNote[];
  interviewRounds?: ApplicationInterviewRound[];
}

export const SEEDED_ADMIN_APPLICATIONS: AdminManagedApplication[] = [
  // ==================== APPLIED (4) ====================
  {
    id: 'app-501',
    applicationCode: 'APP-2026-1041',
    studentRecordId: 'stu-006', // Ananya Verma — Full-Stack Web Development, Batch B
    jobId: 'job-301', // Associate Software Engineer — Infosys Finacle
    companyId: 'comp-101',
    appliedDate: '2026-12-06',
    lastUpdated: '2026-12-06',
    lastUpdatedDisplay: '06 Dec 2026, 09:40 AM',
    status: 'Applied',
    reviewSubStatus: 'Pending Review',
    eligibilityStatus: 'Eligible',
    eligibilitySummary: 'Meets Full-Stack course, Batch B, and 7.0+ CGPA criteria.',
    placementStatus: 'Not Placed',
    coverLetter:
      'I built two full-stack banking simulation modules using React and Spring Boot during my TechnoKraft capstone and would be excited to join Infosys Finacle.',
    screeningAnswers: [
      { question: 'Are you available to join in Pune (Hybrid)?', answer: 'Yes, currently based in Pune.' },
      { question: 'Active academic backlogs?', answer: '0 active backlogs.' },
    ],
    submittedResume: {
      version: 2,
      fileName: 'Ananya_Verma_FullStack_v2.pdf',
      fileType: 'PDF',
      fileSizeKb: 382,
      submittedDate: '2026-12-06',
      summary: 'Full-Stack Web Development trainee proficient in React, Node.js, Java, and PostgreSQL.',
      skillsSnapshot: ['React', 'Java', 'Spring Boot', 'PostgreSQL', 'Git'],
    },
    history: [
      {
        id: 'hist-501-1',
        previousStatus: null,
        newStatus: 'Applied',
        changedBy: 'Ananya Verma (Student)',
        timestamp: '06 Dec 2026, 09:40 AM',
        isoDate: '2026-12-06',
        reason: 'Application submitted via CareerPath Student Portal.',
      },
    ],
    internalNotes: [],
  },
  {
    id: 'app-502',
    applicationCode: 'APP-2026-1042',
    studentRecordId: 'stu-009', // Aditya Sanjay Chavan — Java Enterprise, Batch B
    jobId: 'job-305', // Backend Java Developer — TCS Digital
    companyId: 'comp-105',
    appliedDate: '2026-12-06',
    lastUpdated: '2026-12-06',
    lastUpdatedDisplay: '06 Dec 2026, 11:05 AM',
    status: 'Applied',
    reviewSubStatus: 'Pending Review',
    eligibilityStatus: 'Needs Verification',
    eligibilitySummary: 'Optional internship section blank; core degree & Java skills match.',
    placementStatus: 'Not Placed',
    coverLetter:
      'Completed Spring Boot REST API microservices capstone with PostgreSQL indexing and JUnit test coverage.',
    screeningAnswers: [
      { question: 'Willing to work on-site in Pune?', answer: 'Yes.' },
    ],
    submittedResume: {
      version: 1,
      fileName: 'Aditya_Chavan_Java_v1.pdf',
      fileType: 'PDF',
      fileSizeKb: 310,
      submittedDate: '2026-12-06',
      summary: 'Java Enterprise developer specializing in Spring Boot, JPA, and relational databases.',
      skillsSnapshot: ['Java', 'Spring Boot', 'PostgreSQL', 'Maven', 'REST APIs'],
    },
    history: [
      {
        id: 'hist-502-1',
        previousStatus: null,
        newStatus: 'Applied',
        changedBy: 'Aditya Sanjay Chavan (Student)',
        timestamp: '06 Dec 2026, 11:05 AM',
        isoDate: '2026-12-06',
        reason: 'Application submitted via CareerPath Student Portal.',
      },
    ],
    internalNotes: [
      {
        id: 'note-502-1',
        author: 'Kunal Patil',
        role: 'Lead Placement Coordinator',
        timestamp: '06 Dec 2026, 11:20 AM',
        text: 'Optional experience field is empty, but academic marksheets and Java capstone look solid — proceed to normal review.',
      },
    ],
  },
  {
    id: 'app-503',
    applicationCode: 'APP-2026-1039',
    studentRecordId: 'stu-010', // Meghna Iyer — Data Analytics & Python, Batch C
    jobId: 'job-304', // Junior Data Analyst — Capgemini India
    companyId: 'comp-104',
    appliedDate: '2026-12-05',
    lastUpdated: '2026-12-05',
    lastUpdatedDisplay: '05 Dec 2026, 04:15 PM',
    status: 'Applied',
    reviewSubStatus: 'Pending Review',
    eligibilityStatus: 'Eligible',
    eligibilitySummary: 'Eligible under Data Analytics & Python (Batch C) with Power BI portfolio.',
    placementStatus: 'Not Placed',
    screeningAnswers: [
      { question: 'Open to relocating to Mumbai?', answer: 'Yes, ready to relocate.' },
    ],
    submittedResume: {
      version: 2,
      fileName: 'Meghna_Iyer_DataAnalytics_v2.pdf',
      fileType: 'PDF',
      fileSizeKb: 425,
      submittedDate: '2026-12-05',
      summary: 'Data Analytics trainee skilled in SQL, Python Pandas, Power BI, and Excel modeling.',
      skillsSnapshot: ['SQL', 'Python', 'Power BI', 'Excel', 'DAX'],
    },
    history: [
      {
        id: 'hist-503-1',
        previousStatus: null,
        newStatus: 'Applied',
        changedBy: 'Meghna Iyer (Student)',
        timestamp: '05 Dec 2026, 04:15 PM',
        isoDate: '2026-12-05',
        reason: 'Application submitted via CareerPath Student Portal.',
      },
    ],
    internalNotes: [],
  },
  {
    id: 'app-504',
    applicationCode: 'APP-2026-1037',
    studentRecordId: 'stu-011', // Devansh Nitin Shah — Cloud & DevOps, Batch C
    jobId: 'job-302', // Cloud Support Engineer — Persistent Systems
    companyId: 'comp-102',
    appliedDate: '2026-12-04',
    lastUpdated: '2026-12-04',
    lastUpdatedDisplay: '04 Dec 2026, 02:50 PM',
    status: 'Applied',
    reviewSubStatus: 'Pending Review',
    eligibilityStatus: 'Eligible',
    eligibilitySummary: 'Cloud & DevOps trainee with completed AWS EC2 & Docker deployment project.',
    placementStatus: 'Not Placed',
    screeningAnswers: [
      { question: 'Hands-on Linux & AWS lab experience?', answer: 'Yes, deployed multi-tier app on AWS EC2 + RDS.' },
    ],
    submittedResume: {
      version: 1,
      fileName: 'Devansh_Shah_CloudDevOps_v1.pdf',
      fileType: 'PDF',
      fileSizeKb: 348,
      submittedDate: '2026-12-04',
      summary: 'Cloud & DevOps candidate with strong AWS, Docker, Linux, and GitHub Actions automation skills.',
      skillsSnapshot: ['AWS', 'Linux', 'Docker', 'CI/CD', 'Shell Scripting'],
    },
    history: [
      {
        id: 'hist-504-1',
        previousStatus: null,
        newStatus: 'Applied',
        changedBy: 'Devansh Nitin Shah (Student)',
        timestamp: '04 Dec 2026, 02:50 PM',
        isoDate: '2026-12-04',
        reason: 'Application submitted via CareerPath Student Portal.',
      },
    ],
    internalNotes: [],
  },

  // ==================== UNDER REVIEW (3) ====================
  {
    id: 'app-505',
    applicationCode: 'APP-2026-1034',
    studentRecordId: 'stu-004', // Priya Nair — UI/UX & Frontend, Batch C
    jobId: 'job-303', // Frontend Engineer Intern — Razorpay
    companyId: 'comp-103',
    appliedDate: '2026-12-02',
    lastUpdated: '2026-12-06',
    lastUpdatedDisplay: '06 Dec 2026, 10:15 AM',
    status: 'Under Review',
    reviewSubStatus: 'Pending Review',
    eligibilityStatus: 'Eligible',
    eligibilitySummary: 'Meets UI/UX & Frontend Engineering criteria; 3 deployed React projects attached.',
    placementStatus: 'Not Placed',
    coverLetter:
      'Passionate about accessible React + TypeScript interfaces and clean payment checkout ergonomics.',
    screeningAnswers: [
      { question: 'Share live deployed React project URLs', answer: 'https://priyanair-ui.vercel.app' },
    ],
    submittedResume: {
      version: 3,
      fileName: 'Priya_Nair_Frontend_v3.pdf',
      fileType: 'PDF',
      fileSizeKb: 460,
      submittedDate: '2026-12-02',
      summary: 'Frontend Engineering specialist building WCAG-compliant React, TypeScript, and Tailwind applications.',
      skillsSnapshot: ['React', 'TypeScript', 'Tailwind CSS', 'Figma', 'REST APIs'],
    },
    history: [
      {
        id: 'hist-505-1',
        previousStatus: null,
        newStatus: 'Applied',
        changedBy: 'Priya Nair (Student)',
        timestamp: '02 Dec 2026, 03:20 PM',
        isoDate: '2026-12-02',
      },
      {
        id: 'hist-505-2',
        previousStatus: 'Applied',
        newStatus: 'Under Review',
        changedBy: 'Kunal Patil',
        timestamp: '06 Dec 2026, 10:15 AM',
        isoDate: '2026-12-06',
        reason: 'Portfolio links verified; forwarded for technical screening review.',
      },
    ],
    internalNotes: [
      {
        id: 'note-505-1',
        author: 'Kunal Patil',
        role: 'Lead Placement Coordinator',
        timestamp: '06 Dec 2026, 10:18 AM',
        text: 'Strong Figma-to-React precision. Recommend prioritizing for Razorpay shortlist batch.',
      },
    ],
  },
  {
    id: 'app-506',
    applicationCode: 'APP-2026-1031',
    studentRecordId: 'stu-012', // Ritika Bansal — UI/UX & Frontend, Batch B
    jobId: 'job-303', // Frontend Engineer Intern — Razorpay
    companyId: 'comp-103',
    appliedDate: '2026-12-01',
    lastUpdated: '2026-12-05',
    lastUpdatedDisplay: '05 Dec 2026, 05:10 PM',
    status: 'Under Review',
    reviewSubStatus: 'Reviewed',
    eligibilityStatus: 'Eligible',
    eligibilitySummary: 'Verified student with React + TypeScript capstone and 8.1 CGPA.',
    placementStatus: 'Not Placed',
    screeningAnswers: [
      { question: 'Share live deployed React project URLs', answer: 'https://ritika-frontend-demo.netlify.app' },
    ],
    submittedResume: {
      version: 2,
      fileName: 'Ritika_Bansal_UI_v2.pdf',
      fileType: 'PDF',
      fileSizeKb: 394,
      submittedDate: '2026-12-01',
      summary: 'UI/UX & Frontend graduate focusing on responsive component libraries and TypeScript.',
      skillsSnapshot: ['React', 'TypeScript', 'Tailwind CSS', 'HTML/CSS', 'Jest'],
    },
    history: [
      {
        id: 'hist-506-1',
        previousStatus: null,
        newStatus: 'Applied',
        changedBy: 'Ritika Bansal (Student)',
        timestamp: '01 Dec 2026, 01:05 PM',
        isoDate: '2026-12-01',
      },
      {
        id: 'hist-506-2',
        previousStatus: 'Applied',
        newStatus: 'Under Review',
        changedBy: 'Rakesh Joshi (Placement Officer)',
        timestamp: '05 Dec 2026, 05:10 PM',
        isoDate: '2026-12-05',
        reason: 'Resume and live React demo reviewed by frontend mentor.',
      },
    ],
    internalNotes: [
      {
        id: 'note-506-1',
        author: 'Rakesh Joshi',
        role: 'Placement Officer',
        timestamp: '05 Dec 2026, 05:12 PM',
        text: 'Mentor rated React coding sample 4.5/5. Ready for shortlist decision.',
      },
    ],
  },
  {
    id: 'app-507',
    applicationCode: 'APP-2026-1029',
    studentRecordId: 'stu-001', // Aarav Rajesh Kulkarni — Full-Stack, Batch A
    jobId: 'job-306', // Technology Analyst — KPMG Global
    companyId: 'comp-107',
    appliedDate: '2026-12-01',
    lastUpdated: '2026-12-04',
    lastUpdatedDisplay: '04 Dec 2026, 03:30 PM',
    status: 'Under Review',
    reviewSubStatus: 'Pending Review',
    eligibilityStatus: 'Eligible',
    eligibilitySummary: '8.6 CGPA, verified profile, meets all KPMG Global campus drive cutoffs.',
    placementStatus: 'Not Placed',
    screeningAnswers: [
      { question: 'Available for Lab 3 campus drive on Dec 11?', answer: 'Yes, confirmed.' },
    ],
    submittedResume: {
      version: 2,
      fileName: 'Aarav_Kulkarni_Resume_v2.pdf',
      fileType: 'PDF',
      fileSizeKb: 412,
      submittedDate: '2026-12-01',
      summary: 'Full-Stack software engineer experienced in React, Node.js, Python, and SQL analytics.',
      skillsSnapshot: ['React', 'Node.js', 'SQL', 'Python', 'Cloud Fundamentals'],
    },
    history: [
      {
        id: 'hist-507-1',
        previousStatus: null,
        newStatus: 'Applied',
        changedBy: 'Aarav Rajesh Kulkarni (Student)',
        timestamp: '01 Dec 2026, 10:15 AM',
        isoDate: '2026-12-01',
      },
      {
        id: 'hist-507-2',
        previousStatus: 'Applied',
        newStatus: 'Under Review',
        changedBy: 'Kunal Patil',
        timestamp: '04 Dec 2026, 03:30 PM',
        isoDate: '2026-12-04',
        reason: 'Cross-checking communication assessment score before KPMG shortlist.',
      },
    ],
    internalNotes: [],
  },

  // ==================== SHORTLISTED (3) ====================
  {
    id: 'app-508',
    applicationCode: 'APP-2026-1022',
    studentRecordId: 'stu-003', // Rohan Milind Deshpande — Data Analytics, Batch A
    jobId: 'job-304', // Junior Data Analyst — Capgemini India
    companyId: 'comp-104',
    appliedDate: '2026-11-28',
    lastUpdated: '2026-12-04',
    lastUpdatedDisplay: '04 Dec 2026, 04:45 PM',
    status: 'Shortlisted',
    reviewSubStatus: 'Reviewed',
    eligibilityStatus: 'Eligible',
    eligibilitySummary: 'Cleared SQL screening test with 92% score; all documents verified.',
    placementStatus: 'Not Placed',
    shortlistedDate: '2026-12-04',
    screeningAnswers: [
      { question: 'Open to relocating to Mumbai?', answer: 'Yes.' },
    ],
    submittedResume: {
      version: 2,
      fileName: 'Rohan_Deshpande_Analytics_v2.pdf',
      fileType: 'PDF',
      fileSizeKb: 388,
      submittedDate: '2026-11-28',
      summary: 'Data Analytics specialist with Power BI, SQL window functions, and Python automation.',
      skillsSnapshot: ['SQL', 'Python', 'Power BI', 'Tableau', 'Excel'],
    },
    history: [
      {
        id: 'hist-508-1',
        previousStatus: null,
        newStatus: 'Applied',
        changedBy: 'Rohan Milind Deshpande (Student)',
        timestamp: '28 Nov 2026, 11:00 AM',
        isoDate: '2026-11-28',
      },
      {
        id: 'hist-508-2',
        previousStatus: 'Applied',
        newStatus: 'Under Review',
        changedBy: 'Kunal Patil',
        timestamp: '30 Nov 2026, 02:10 PM',
        isoDate: '2026-11-30',
      },
      {
        id: 'hist-508-3',
        previousStatus: 'Under Review',
        newStatus: 'Shortlisted',
        changedBy: 'Kunal Patil',
        timestamp: '04 Dec 2026, 04:45 PM',
        isoDate: '2026-12-04',
        reason: 'Shortlisted by Capgemini India panel after SQL assessment.',
      },
    ],
    internalNotes: [
      {
        id: 'note-508-1',
        author: 'Kunal Patil',
        role: 'Lead Placement Coordinator',
        timestamp: '04 Dec 2026, 04:50 PM',
        text: 'Capgemini HR requested technical interview slot on Dec 9 morning.',
      },
    ],
  },
  {
    id: 'app-509',
    applicationCode: 'APP-2026-1020',
    studentRecordId: 'stu-008', // Tanvi Anand Gokhale — Full-Stack, Batch A
    jobId: 'job-306', // Technology Analyst — KPMG Global
    companyId: 'comp-107',
    appliedDate: '2026-11-27',
    lastUpdated: '2026-12-03',
    lastUpdatedDisplay: '03 Dec 2026, 06:00 PM',
    status: 'Shortlisted',
    reviewSubStatus: 'Reviewed',
    eligibilityStatus: 'Eligible',
    eligibilitySummary: '8.9 CGPA; top presenter in mock consulting case review.',
    placementStatus: 'Not Placed',
    shortlistedDate: '2026-12-03',
    screeningAnswers: [
      { question: 'Available for Lab 3 campus drive on Dec 11?', answer: 'Yes.' },
    ],
    submittedResume: {
      version: 3,
      fileName: 'Tanvi_Gokhale_TechAnalyst_v3.pdf',
      fileType: 'PDF',
      fileSizeKb: 440,
      submittedDate: '2026-11-27',
      summary: 'Full-Stack engineer with strong analytics, Python scripting, and stakeholder communication.',
      skillsSnapshot: ['Python', 'SQL', 'React', 'Power BI', 'Communication'],
    },
    history: [
      {
        id: 'hist-509-1',
        previousStatus: null,
        newStatus: 'Applied',
        changedBy: 'Tanvi Anand Gokhale (Student)',
        timestamp: '27 Nov 2026, 05:30 PM',
        isoDate: '2026-11-27',
      },
      {
        id: 'hist-509-2',
        previousStatus: 'Applied',
        newStatus: 'Under Review',
        changedBy: 'Kunal Patil',
        timestamp: '29 Nov 2026, 12:15 PM',
        isoDate: '2026-11-29',
      },
      {
        id: 'hist-509-3',
        previousStatus: 'Under Review',
        newStatus: 'Shortlisted',
        changedBy: 'Kunal Patil',
        timestamp: '03 Dec 2026, 06:00 PM',
        isoDate: '2026-12-03',
        reason: 'Shortlisted by KPMG Global campus recruitment team.',
      },
    ],
    internalNotes: [],
  },
  {
    id: 'app-510',
    applicationCode: 'APP-2026-1018',
    studentRecordId: 'stu-001', // Aarav Rajesh Kulkarni — Full-Stack, Batch A
    jobId: 'job-301', // Associate Software Engineer — Infosys Finacle
    companyId: 'comp-101',
    appliedDate: '2026-11-25',
    lastUpdated: '2026-12-02',
    lastUpdatedDisplay: '02 Dec 2026, 01:25 PM',
    status: 'Shortlisted',
    reviewSubStatus: 'Reviewed',
    eligibilityStatus: 'Eligible',
    eligibilitySummary: 'Cleared online aptitude & Java coding test in top 10% percentile.',
    placementStatus: 'Not Placed',
    shortlistedDate: '2026-12-02',
    screeningAnswers: [
      { question: 'Are you available to join in Pune (Hybrid)?', answer: 'Yes.' },
    ],
    submittedResume: {
      version: 1,
      fileName: 'Aarav_Kulkarni_Resume_v1.pdf',
      fileType: 'PDF',
      fileSizeKb: 398,
      submittedDate: '2026-11-25',
      summary: 'Initial v1 submission snapshot for Infosys Finacle core banking drive (preserved separately from v2).',
      skillsSnapshot: ['Java', 'Spring Boot', 'React', 'SQL', 'Git'],
    },
    history: [
      {
        id: 'hist-510-1',
        previousStatus: null,
        newStatus: 'Applied',
        changedBy: 'Aarav Rajesh Kulkarni (Student)',
        timestamp: '25 Nov 2026, 09:50 AM',
        isoDate: '2026-11-25',
      },
      {
        id: 'hist-510-2',
        previousStatus: 'Applied',
        newStatus: 'Under Review',
        changedBy: 'Kunal Patil',
        timestamp: '27 Nov 2026, 11:20 AM',
        isoDate: '2026-11-27',
      },
      {
        id: 'hist-510-3',
        previousStatus: 'Under Review',
        newStatus: 'Shortlisted',
        changedBy: 'Kunal Patil',
        timestamp: '02 Dec 2026, 01:25 PM',
        isoDate: '2026-12-02',
        reason: 'Passed Infosys Finacle coding assessment; shortlisted for Technical Round 1.',
      },
    ],
    internalNotes: [
      {
        id: 'note-510-1',
        author: 'Kunal Patil',
        role: 'Lead Placement Coordinator',
        timestamp: '02 Dec 2026, 01:30 PM',
        text: 'Notice Aarav submitted Resume v1 for this job; keep v1 attached for Infosys panel consistency.',
      },
    ],
  },

  // ==================== SELECTED (3) ====================
  {
    id: 'app-511',
    applicationCode: 'APP-2026-1015',
    studentRecordId: 'stu-005', // Kunal Suresh Joshi — Java Enterprise, Batch A
    jobId: 'job-305', // Backend Java Developer — TCS Digital
    companyId: 'comp-105',
    appliedDate: '2026-11-29',
    lastUpdated: '2026-12-05',
    lastUpdatedDisplay: '05 Dec 2026, 03:40 PM',
    status: 'Selected',
    reviewSubStatus: 'Reviewed',
    eligibilityStatus: 'Eligible',
    eligibilitySummary: 'Cleared TCS Digital coding, technical panel, and HR rounds.',
    placementStatus: 'Not Placed',
    shortlistedDate: '2026-12-01',
    selectedDate: '2026-12-05',
    screeningAnswers: [
      { question: 'Willing to work on-site in Pune?', answer: 'Yes.' },
    ],
    submittedResume: {
      version: 2,
      fileName: 'Kunal_Joshi_JavaBackend_v2.pdf',
      fileType: 'PDF',
      fileSizeKb: 405,
      submittedDate: '2026-11-29',
      summary: 'Java Enterprise specialist experienced in Spring Boot microservices, PostgreSQL, and Redis.',
      skillsSnapshot: ['Java', 'Spring Boot', 'PostgreSQL', 'REST APIs', 'Maven'],
    },
    history: [
      {
        id: 'hist-511-1',
        previousStatus: null,
        newStatus: 'Applied',
        changedBy: 'Kunal Suresh Joshi (Student)',
        timestamp: '29 Nov 2026, 10:10 AM',
        isoDate: '2026-11-29',
      },
      {
        id: 'hist-511-2',
        previousStatus: 'Applied',
        newStatus: 'Under Review',
        changedBy: 'Kunal Patil',
        timestamp: '30 Nov 2026, 11:00 AM',
        isoDate: '2026-11-30',
      },
      {
        id: 'hist-511-3',
        previousStatus: 'Under Review',
        newStatus: 'Shortlisted',
        changedBy: 'Kunal Patil',
        timestamp: '01 Dec 2026, 04:00 PM',
        isoDate: '2026-12-01',
      },
      {
        id: 'hist-511-4',
        previousStatus: 'Shortlisted',
        newStatus: 'Selected',
        changedBy: 'Kunal Patil',
        timestamp: '05 Dec 2026, 03:40 PM',
        isoDate: '2026-12-05',
        reason: 'Confirmed selected by TCS Digital HR; awaiting formal offer letter release.',
      },
    ],
    internalNotes: [
      {
        id: 'note-511-1',
        author: 'Kunal Patil',
        role: 'Lead Placement Coordinator',
        timestamp: '05 Dec 2026, 03:45 PM',
        text: 'TCS HR indicated formal offer letter will be issued by Dec 8.',
      },
    ],
  },
  {
    id: 'app-512',
    applicationCode: 'APP-2026-1012',
    studentRecordId: 'stu-006', // Ananya Verma — Full-Stack, Batch B
    jobId: 'job-307', // Software Developer Trainee — Zoho Corporation (EXPIRED JOB — preserves historical application!)
    companyId: 'comp-106',
    appliedDate: '2026-11-18',
    lastUpdated: '2026-12-04',
    lastUpdatedDisplay: '04 Dec 2026, 05:20 PM',
    status: 'Selected',
    reviewSubStatus: 'Reviewed',
    eligibilityStatus: 'Eligible',
    eligibilitySummary: 'Cleared Zoho C/Java programming round and final managerial discussion.',
    placementStatus: 'Not Placed',
    shortlistedDate: '2026-11-25',
    selectedDate: '2026-12-04',
    screeningAnswers: [
      { question: 'Comfortable relocating to Chennai?', answer: 'Yes.' },
    ],
    submittedResume: {
      version: 1,
      fileName: 'Ananya_Verma_ZohoDrive_v1.pdf',
      fileType: 'PDF',
      fileSizeKb: 365,
      submittedDate: '2026-11-18',
      summary: 'Full-Stack engineer with deep Java, C++, and algorithmic problem-solving skills.',
      skillsSnapshot: ['Java', 'C++', 'Data Structures', 'SQL', 'JavaScript'],
    },
    history: [
      {
        id: 'hist-512-1',
        previousStatus: null,
        newStatus: 'Applied',
        changedBy: 'Ananya Verma (Student)',
        timestamp: '18 Nov 2026, 01:15 PM',
        isoDate: '2026-11-18',
      },
      {
        id: 'hist-512-2',
        previousStatus: 'Applied',
        newStatus: 'Under Review',
        changedBy: 'Kunal Patil',
        timestamp: '20 Nov 2026, 10:00 AM',
        isoDate: '2026-11-20',
      },
      {
        id: 'hist-512-3',
        previousStatus: 'Under Review',
        newStatus: 'Shortlisted',
        changedBy: 'Kunal Patil',
        timestamp: '25 Nov 2026, 02:30 PM',
        isoDate: '2026-11-25',
      },
      {
        id: 'hist-512-4',
        previousStatus: 'Shortlisted',
        newStatus: 'Selected',
        changedBy: 'Kunal Patil',
        timestamp: '04 Dec 2026, 05:20 PM',
        isoDate: '2026-12-04',
        reason: 'Selected by Zoho CRM engineering panel (job posting expired Dec 3; selection preserved).',
      },
    ],
    internalNotes: [],
  },
  {
    id: 'app-513',
    applicationCode: 'APP-2026-1010',
    studentRecordId: 'stu-002', // Sneha Vikas Patil — Cloud & DevOps, Batch B
    jobId: 'job-312', // Full-Stack Software Engineer (Fast-Track) — Persistent Systems (CLOSED JOB — preserved!)
    companyId: 'comp-102',
    appliedDate: '2026-11-17',
    lastUpdated: '2026-12-02',
    lastUpdatedDisplay: '02 Dec 2026, 04:05 PM',
    status: 'Selected',
    reviewSubStatus: 'Reviewed',
    eligibilityStatus: 'Eligible',
    eligibilitySummary: 'Selected during Persistent Systems fast-track engineering interviews.',
    placementStatus: 'Not Placed',
    shortlistedDate: '2026-11-24',
    selectedDate: '2026-12-02',
    screeningAnswers: [],
    submittedResume: {
      version: 2,
      fileName: 'Sneha_Patil_CloudFullStack_v2.pdf',
      fileType: 'PDF',
      fileSizeKb: 418,
      submittedDate: '2026-11-17',
      summary: 'Cloud & Full-Stack engineer skilled in React, Node.js, AWS, and Docker.',
      skillsSnapshot: ['React', 'Node.js', 'AWS', 'Docker', 'PostgreSQL'],
    },
    history: [
      {
        id: 'hist-513-1',
        previousStatus: null,
        newStatus: 'Applied',
        changedBy: 'Sneha Vikas Patil (Student)',
        timestamp: '17 Nov 2026, 02:10 PM',
        isoDate: '2026-11-17',
      },
      {
        id: 'hist-513-2',
        previousStatus: 'Applied',
        newStatus: 'Under Review',
        changedBy: 'Rakesh Joshi (Placement Officer)',
        timestamp: '19 Nov 2026, 09:45 AM',
        isoDate: '2026-11-19',
      },
      {
        id: 'hist-513-3',
        previousStatus: 'Under Review',
        newStatus: 'Shortlisted',
        changedBy: 'Kunal Patil',
        timestamp: '24 Nov 2026, 03:15 PM',
        isoDate: '2026-11-24',
      },
      {
        id: 'hist-513-4',
        previousStatus: 'Shortlisted',
        newStatus: 'Selected',
        changedBy: 'Kunal Patil',
        timestamp: '02 Dec 2026, 04:05 PM',
        isoDate: '2026-12-02',
        reason: 'Cleared final technical panel; compensation band confirmation awaited.',
      },
    ],
    internalNotes: [],
  },

  // ==================== OFFERED (3: 1 Accepted, 1 Pending, 1 Declined) ====================
  {
    id: 'app-514',
    applicationCode: 'APP-2026-1006',
    studentRecordId: 'stu-002', // Sneha Vikas Patil — Cloud & DevOps, Batch B
    jobId: 'job-302', // Cloud Support Engineer — Persistent Systems
    companyId: 'comp-102',
    appliedDate: '2026-11-26',
    lastUpdated: '2026-12-05',
    lastUpdatedDisplay: '05 Dec 2026, 11:30 AM',
    status: 'Offered',
    reviewSubStatus: 'Reviewed',
    eligibilityStatus: 'Eligible',
    eligibilitySummary: 'AWS Cloud Practitioner certified; cleared lab and HR rounds.',
    placementStatus: 'Not Placed', // Kept separate from Offered/Accepted until confirmed in Placements module!
    shortlistedDate: '2026-11-29',
    selectedDate: '2026-12-02',
    screeningAnswers: [
      { question: 'Do you hold an active AWS certification?', answer: 'Yes — AWS Certified Cloud Practitioner.' },
    ],
    submittedResume: {
      version: 2,
      fileName: 'Sneha_Patil_CloudDevOps_v2.pdf',
      fileType: 'PDF',
      fileSizeKb: 422,
      submittedDate: '2026-11-26',
      summary: 'AWS-certified Cloud & DevOps engineer experienced with Docker, Terraform, and CI/CD pipelines.',
      skillsSnapshot: ['AWS', 'Linux', 'Docker', 'Terraform', 'CI/CD'],
    },
    offer: {
      offeredDesignation: 'Cloud Support Engineer',
      offeredCtc: '7.8 LPA + ₹50,000 Joining Bonus',
      offerIssueDate: '2026-12-03',
      offerResponseDeadline: '2026-12-10',
      offerResponseStatus: 'Accepted',
      offerLetterFileName: 'Persistent_Offer_Sneha_Patil.pdf',
      offerLetterUploadedDate: '2026-12-03',
      offerNotes: 'Student accepted offer; pending final onboarding verification in Placements module.',
    },
    history: [
      {
        id: 'hist-514-1',
        previousStatus: null,
        newStatus: 'Applied',
        changedBy: 'Sneha Vikas Patil (Student)',
        timestamp: '26 Nov 2026, 10:00 AM',
        isoDate: '2026-11-26',
      },
      {
        id: 'hist-514-2',
        previousStatus: 'Applied',
        newStatus: 'Under Review',
        changedBy: 'Kunal Patil',
        timestamp: '27 Nov 2026, 01:00 PM',
        isoDate: '2026-11-27',
      },
      {
        id: 'hist-514-3',
        previousStatus: 'Under Review',
        newStatus: 'Shortlisted',
        changedBy: 'Kunal Patil',
        timestamp: '29 Nov 2026, 03:20 PM',
        isoDate: '2026-11-29',
      },
      {
        id: 'hist-514-4',
        previousStatus: 'Shortlisted',
        newStatus: 'Selected',
        changedBy: 'Kunal Patil',
        timestamp: '02 Dec 2026, 05:00 PM',
        isoDate: '2026-12-02',
      },
      {
        id: 'hist-514-5',
        previousStatus: 'Selected',
        newStatus: 'Offered',
        changedBy: 'Kunal Patil',
        timestamp: '03 Dec 2026, 04:15 PM',
        isoDate: '2026-12-03',
        reason: 'Official Persistent Systems offer letter issued (7.8 LPA).',
      },
    ],
    internalNotes: [
      {
        id: 'note-514-1',
        author: 'Kunal Patil',
        role: 'Lead Placement Coordinator',
        timestamp: '05 Dec 2026, 11:30 AM',
        text: 'Offer signed and uploaded. Coordinate with Placements team to confirm final placement record.',
      },
    ],
  },
  {
    id: 'app-515',
    applicationCode: 'APP-2026-1004',
    studentRecordId: 'stu-008', // Tanvi Anand Gokhale — Full-Stack, Batch A
    jobId: 'job-301', // Associate Software Engineer — Infosys Finacle
    companyId: 'comp-101',
    appliedDate: '2026-11-23',
    lastUpdated: '2026-12-05',
    lastUpdatedDisplay: '05 Dec 2026, 02:10 PM',
    status: 'Offered',
    reviewSubStatus: 'Reviewed',
    eligibilityStatus: 'Eligible',
    eligibilitySummary: 'Strong Java & React capstone; cleared all Infosys Finacle panels.',
    placementStatus: 'Not Placed',
    shortlistedDate: '2026-11-27',
    selectedDate: '2026-12-01',
    screeningAnswers: [],
    submittedResume: {
      version: 2,
      fileName: 'Tanvi_Gokhale_FullStack_v2.pdf',
      fileType: 'PDF',
      fileSizeKb: 430,
      submittedDate: '2026-11-23',
      summary: 'Full-Stack engineer specializing in Java, Spring Boot, React, and TypeScript.',
      skillsSnapshot: ['Java', 'Spring Boot', 'React', 'TypeScript', 'SQL'],
    },
    offer: {
      offeredDesignation: 'Associate Software Engineer',
      offeredCtc: '7.2 LPA',
      offerIssueDate: '2026-12-05',
      offerResponseDeadline: '2026-12-12',
      offerResponseStatus: 'Pending',
      offerLetterFileName: 'InfosysFinacle_Offer_Tanvi_Gokhale.pdf',
      offerLetterUploadedDate: '2026-12-05',
      offerNotes: 'Awaiting student offer response prior to Dec 12 deadline.',
    },
    history: [
      {
        id: 'hist-515-1',
        previousStatus: null,
        newStatus: 'Applied',
        changedBy: 'Tanvi Anand Gokhale (Student)',
        timestamp: '23 Nov 2026, 09:30 AM',
        isoDate: '2026-11-23',
      },
      {
        id: 'hist-515-2',
        previousStatus: 'Applied',
        newStatus: 'Under Review',
        changedBy: 'Kunal Patil',
        timestamp: '25 Nov 2026, 10:10 AM',
        isoDate: '2026-11-25',
      },
      {
        id: 'hist-515-3',
        previousStatus: 'Under Review',
        newStatus: 'Shortlisted',
        changedBy: 'Kunal Patil',
        timestamp: '27 Nov 2026, 04:00 PM',
        isoDate: '2026-11-27',
      },
      {
        id: 'hist-515-4',
        previousStatus: 'Shortlisted',
        newStatus: 'Selected',
        changedBy: 'Kunal Patil',
        timestamp: '01 Dec 2026, 06:00 PM',
        isoDate: '2026-12-01',
      },
      {
        id: 'hist-515-5',
        previousStatus: 'Selected',
        newStatus: 'Offered',
        changedBy: 'Kunal Patil',
        timestamp: '05 Dec 2026, 02:10 PM',
        isoDate: '2026-12-05',
        reason: 'Offer letter released by Infosys Finacle campus HR.',
      },
    ],
    internalNotes: [],
  },
  {
    id: 'app-516',
    applicationCode: 'APP-2026-1002',
    studentRecordId: 'stu-003', // Rohan Milind Deshpande — Data Analytics, Batch A
    jobId: 'job-309', // Data Visualization Apprentice — Capgemini India (EXPIRED JOB — preserved!)
    companyId: 'comp-104',
    appliedDate: '2026-10-18',
    lastUpdated: '2026-11-20',
    lastUpdatedDisplay: '20 Nov 2026, 03:15 PM',
    status: 'Offered',
    reviewSubStatus: 'Reviewed',
    eligibilityStatus: 'Eligible',
    eligibilitySummary: 'Cleared apprenticeship SQL & BI screening.',
    placementStatus: 'Not Placed',
    shortlistedDate: '2026-10-25',
    selectedDate: '2026-11-05',
    screeningAnswers: [],
    submittedResume: {
      version: 1,
      fileName: 'Rohan_Deshpande_BI_v1.pdf',
      fileType: 'PDF',
      fileSizeKb: 350,
      submittedDate: '2026-10-18',
      summary: 'Data Visualization trainee focusing on Power BI and SQL dashboards.',
      skillsSnapshot: ['Power BI', 'SQL', 'Excel'],
    },
    offer: {
      offeredDesignation: 'Data Visualization Apprentice',
      offeredCtc: '₹24,000 / month',
      offerIssueDate: '2026-11-10',
      offerResponseDeadline: '2026-11-18',
      offerResponseStatus: 'Declined',
      offerLetterFileName: 'Capgemini_Apprentice_Offer_Rohan.pdf',
      offerLetterUploadedDate: '2026-11-10',
      offerNotes: 'Student declined apprenticeship to pursue full-time Junior Data Analyst track.',
    },
    history: [
      {
        id: 'hist-516-1',
        previousStatus: null,
        newStatus: 'Applied',
        changedBy: 'Rohan Milind Deshpande (Student)',
        timestamp: '18 Oct 2026, 11:20 AM',
        isoDate: '2026-10-18',
      },
      {
        id: 'hist-516-2',
        previousStatus: 'Applied',
        newStatus: 'Under Review',
        changedBy: 'Kunal Patil',
        timestamp: '21 Oct 2026, 12:00 PM',
        isoDate: '2026-10-21',
      },
      {
        id: 'hist-516-3',
        previousStatus: 'Under Review',
        newStatus: 'Shortlisted',
        changedBy: 'Kunal Patil',
        timestamp: '25 Oct 2026, 04:00 PM',
        isoDate: '2026-10-25',
      },
      {
        id: 'hist-516-4',
        previousStatus: 'Shortlisted',
        newStatus: 'Selected',
        changedBy: 'Kunal Patil',
        timestamp: '05 Nov 2026, 05:30 PM',
        isoDate: '2026-11-05',
      },
      {
        id: 'hist-516-5',
        previousStatus: 'Selected',
        newStatus: 'Offered',
        changedBy: 'Kunal Patil',
        timestamp: '10 Nov 2026, 10:45 AM',
        isoDate: '2026-11-10',
        reason: 'Apprenticeship offer issued; student later marked response as Declined on 20 Nov.',
      },
    ],
    internalNotes: [
      {
        id: 'note-516-1',
        author: 'Kunal Patil',
        role: 'Lead Placement Coordinator',
        timestamp: '20 Nov 2026, 03:15 PM',
        text: 'Student formally declined apprenticeship to target full-time FTE openings.',
      },
    ],
  },

  // ==================== REJECTED (2) ====================
  {
    id: 'app-517',
    applicationCode: 'APP-2026-1008',
    studentRecordId: 'stu-007', // Siddharth Prakash More — QA & Test Automation, Batch A
    jobId: 'job-308', // SDET Associate (QA Automation) — Tech Mahindra (EXPIRED JOB)
    companyId: 'comp-109',
    appliedDate: '2026-11-15',
    lastUpdated: '2026-12-01',
    lastUpdatedDisplay: '01 Dec 2026, 04:55 PM',
    status: 'Rejected',
    reviewSubStatus: 'Reviewed',
    eligibilityStatus: 'Eligible',
    eligibilitySummary: 'Met QA & Test Automation eligibility; evaluated in Selenium scripting round.',
    placementStatus: 'Not Placed',
    shortlistedDate: '2026-11-22',
    rejectedDate: '2026-12-01',
    rejectionCategory: 'Skills Mismatch',
    rejectionReason: 'Did not meet required Java Selenium Page Object Model automation benchmark in Round 2.',
    screeningAnswers: [],
    submittedResume: {
      version: 2,
      fileName: 'Siddharth_More_QA_v2.pdf',
      fileType: 'PDF',
      fileSizeKb: 372,
      submittedDate: '2026-11-15',
      summary: 'QA Automation trainee familiar with manual testing, Postman API checks, and basic Selenium.',
      skillsSnapshot: ['Manual Testing', 'Selenium', 'Postman', 'SQL'],
    },
    history: [
      {
        id: 'hist-517-1',
        previousStatus: null,
        newStatus: 'Applied',
        changedBy: 'Siddharth Prakash More (Student)',
        timestamp: '15 Nov 2026, 03:00 PM',
        isoDate: '2026-11-15',
      },
      {
        id: 'hist-517-2',
        previousStatus: 'Applied',
        newStatus: 'Under Review',
        changedBy: 'Rakesh Joshi (Placement Officer)',
        timestamp: '18 Nov 2026, 11:30 AM',
        isoDate: '2026-11-18',
      },
      {
        id: 'hist-517-3',
        previousStatus: 'Under Review',
        newStatus: 'Shortlisted',
        changedBy: 'Kunal Patil',
        timestamp: '22 Nov 2026, 02:15 PM',
        isoDate: '2026-11-22',
      },
      {
        id: 'hist-517-4',
        previousStatus: 'Shortlisted',
        newStatus: 'Rejected',
        changedBy: 'Kunal Patil',
        timestamp: '01 Dec 2026, 04:55 PM',
        isoDate: '2026-12-01',
        reason: 'Skills Mismatch: Did not meet required Java Selenium Page Object Model automation benchmark in Round 2.',
        internalRemark: 'Scheduled follow-up Java + Selenium coaching session with QA mentor.',
      },
    ],
    internalNotes: [
      {
        id: 'note-517-1',
        author: 'Kunal Patil',
        role: 'Lead Placement Coordinator',
        timestamp: '01 Dec 2026, 05:00 PM',
        text: 'Recommend additional TestNG + RestAssured mock drills before next QA drive.',
      },
    ],
  },
  {
    id: 'app-518',
    applicationCode: 'APP-2026-1005',
    studentRecordId: 'stu-009', // Aditya Sanjay Chavan — Java Enterprise, Batch B
    jobId: 'job-311', // Cloud DevOps Engineer — Druva Software (PAUSED JOB — preserved!)
    companyId: 'comp-110',
    appliedDate: '2026-11-25',
    lastUpdated: '2026-12-03',
    lastUpdatedDisplay: '03 Dec 2026, 12:10 PM',
    status: 'Rejected',
    reviewSubStatus: 'Reviewed',
    eligibilityStatus: 'Not Eligible',
    eligibilitySummary: 'Role requires Cloud & DevOps Engineering track with Terraform + Kubernetes labs.',
    placementStatus: 'Not Placed',
    rejectedDate: '2026-12-03',
    rejectionCategory: 'Does Not Meet Eligibility',
    rejectionReason: 'Candidate is enrolled in Java Enterprise Development without required AWS/Kubernetes lab track.',
    screeningAnswers: [],
    submittedResume: {
      version: 1,
      fileName: 'Aditya_Chavan_Java_v1.pdf',
      fileType: 'PDF',
      fileSizeKb: 310,
      submittedDate: '2026-11-25',
      summary: 'Java Enterprise developer specializing in Spring Boot, JPA, and SQL.',
      skillsSnapshot: ['Java', 'Spring Boot', 'PostgreSQL'],
    },
    history: [
      {
        id: 'hist-518-1',
        previousStatus: null,
        newStatus: 'Applied',
        changedBy: 'Aditya Sanjay Chavan (Student)',
        timestamp: '25 Nov 2026, 06:10 PM',
        isoDate: '2026-11-25',
      },
      {
        id: 'hist-518-2',
        previousStatus: 'Applied',
        newStatus: 'Under Review',
        changedBy: 'Kunal Patil',
        timestamp: '28 Nov 2026, 11:05 AM',
        isoDate: '2026-11-28',
      },
      {
        id: 'hist-518-3',
        previousStatus: 'Under Review',
        newStatus: 'Rejected',
        changedBy: 'Kunal Patil',
        timestamp: '03 Dec 2026, 12:10 PM',
        isoDate: '2026-12-03',
        reason: 'Does Not Meet Eligibility: Candidate is enrolled in Java Enterprise Development without required AWS/Kubernetes lab track.',
      },
    ],
    internalNotes: [],
  },
];
