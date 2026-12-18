export type InterviewStatus =
  | 'Scheduled'
  | 'Rescheduled'
  | 'Completed'
  | 'Cancelled'
  | 'No Show'
  | 'On Hold';

export type InterviewResult =
  | 'Pending'
  | 'Cleared'
  | 'Selected'
  | 'Rejected'
  | 'On Hold'
  | 'Next Round'
  | 'Cancelled';

export type InterviewRound =
  | 'Initial Screening'
  | 'Technical Round'
  | 'Coding Assessment'
  | 'Technical Interview'
  | 'HR Interview'
  | 'Managerial Round'
  | 'Final Interview'
  | 'Other'
  | string;

export type InterviewType =
  | 'Technical'
  | 'HR'
  | 'Coding'
  | 'Aptitude'
  | 'Managerial'
  | 'Final'
  | 'Other';

export type InterviewMode =
  | 'Virtual'
  | 'On-Campus (Company)'
  | 'On Technokraft Office'
  | 'Other Venue'
  | 'Online'
  | 'Offline'
  | 'Phone';

export type InterviewConfirmationStatus = 'Confirmed' | 'Pending Confirmation';

export const INTERVIEW_STATUS_OPTIONS: InterviewStatus[] = [
  'Scheduled',
  'Rescheduled',
  'Completed',
  'Cancelled',
  'No Show',
];

export const INTERVIEW_RESULT_OPTIONS: InterviewResult[] = [
  'Pending',
  'Selected',
  'Rejected',
  'On Hold',
  'Next Round',
];

export const INTERVIEW_ROUND_OPTIONS: InterviewRound[] = [
  'Initial Screening',
  'Technical Round',
  'Coding Assessment',
  'Technical Interview',
  'HR Interview',
  'Managerial Round',
  'Final Interview',
  'Other',
];

export const INTERVIEW_TYPE_OPTIONS: InterviewType[] = [
  'Technical',
  'HR',
  'Coding',
  'Aptitude',
  'Managerial',
  'Final',
  'Other',
];

export const INTERVIEW_MODE_OPTIONS: InterviewMode[] = [
  'Virtual',
  'On-Campus (Company)',
  'On Technokraft Office',
  'Other Venue',
  'Phone',
];

export const MEETING_PLATFORM_OPTIONS = [
  'Microsoft Teams',
  'Google Meet',
  'Zoom',
  'Cisco Webex',
  'HackerRank CodePair',
];

export interface InterviewPanelMember {
  id: string;
  name: string;
  designation: string;
  company: string;
  email: string;
  contactNumber: string;
  memberType: 'External Interviewer' | 'Internal Coordinator';
  isPrimary: boolean;
}

export interface InterviewFeedback {
  technicalKnowledge: number; // 1-5
  communicationSkills: number; // 1-5
  problemSolvingSkills: number; // 1-5
  subjectKnowledge: number; // 1-5
  confidence: number; // 1-5
  overallPerformance: number; // 1-5
  interviewerComments: string;
  strengths: string;
  areasForImprovement: string;
  internalFeedbackOnly: boolean;
  approvedForStudentView: boolean;
  submittedBy: string;
  submittedDate: string; // ISO YYYY-MM-DD
  submittedTimestamp: string;
}

export interface InterviewHistoryEntry {
  id: string;
  eventType:
    | 'Scheduled'
    | 'Edited'
    | 'Rescheduled'
    | 'Cancelled'
    | 'Completed'
    | 'Feedback Submitted'
    | 'Result Updated';
  actor: string;
  timestamp: string;
  isoDate: string;
  summary: string;
  previousSlot?: string;
  newSlot?: string;
  reason?: string;
}

export interface AdminInterviewRecord {
  id: string;
  interviewCode: string;
  applicationId: string; // Links to AdminManagedApplication.id
  studentRecordId: string; // Links to AdminStudentRecord.id
  jobId: string; // Links to AdminJobRecord.id
  companyId: string; // Links to CompanyRecord.id
  title: string;
  round: InterviewRound;
  interviewType: InterviewType;
  mode: InterviewMode;
  date: string; // ISO YYYY-MM-DD
  startTime: string; // 24h HH:mm
  endTime: string; // 24h HH:mm
  timeZone: string;
  // Mode-specific fields
  meetingPlatform?: string;
  meetingUrl?: string;
  meetingInstructions?: string;
  venue?: string;
  address?: string;
  reportingInstructions?: string;
  phoneContactDetails?: string;
  callingInstructions?: string;
  // Panel
  panelName: string;
  panelMembers: InterviewPanelMember[];
  // Instructions & Notes
  instructionsForStudent: string;
  documentsToBring: string;
  preparationGuidelines: string;
  internalAdminNotes: string; // Strictly private — never shown to students
  // Notification settings
  notifyStudent: boolean;
  notifyPanel: boolean;
  sendEmail: boolean;
  sendInApp: boolean;
  // Status & Result (strictly separated!)
  status: InterviewStatus;
  result: InterviewResult;
  resultRemark?: string;
  confirmationStatus: InterviewConfirmationStatus;
  isDraft?: boolean;
  // Cancellation metadata
  cancellationReason?: string;
  cancelledDate?: string;
  // Completion & Feedback
  completedDate?: string;
  feedback?: InterviewFeedback;
  // Audit
  createdDate: string;
  scheduledBy: string;
  lastUpdated: string;
  history: InterviewHistoryEntry[];
  roundNumber?: number;
  previousDate?: string | null;
  previousStartTime?: string | null;
  rescheduleCount?: number;
}

export const SEEDED_ADMIN_INTERVIEWS: AdminInterviewRecord[] = [
  // 1. TODAY (2026-12-06) — Online Technical Round (Shortlisted app-508: Rohan Deshpande @ Capgemini)
  {
    id: 'int-601',
    interviewCode: 'INT-2026-301',
    applicationId: 'app-508',
    studentRecordId: 'stu-003', // Rohan Milind Deshpande
    jobId: 'job-304', // Junior Data Analyst
    companyId: 'comp-104', // Capgemini India
    title: 'Data Analytics & SQL Technical Round',
    round: 'Technical Round',
    interviewType: 'Technical',
    mode: 'Online',
    date: '2026-12-06',
    startTime: '11:00',
    endTime: '12:00',
    timeZone: 'IST (UTC+05:30)',
    meetingPlatform: 'Microsoft Teams',
    meetingUrl: 'https://teams.microsoft.com/l/meetup-join/capgemini-sql-round-301',
    meetingInstructions: 'Join 10 minutes early with webcam and stable internet. Screen sharing required for live SQL query tasks.',
    panelName: 'Capgemini Analytics Panel A',
    panelMembers: [
      {
        id: 'pm-101',
        name: 'Vikramaditya Joshi',
        designation: 'Senior Data Architect',
        company: 'Capgemini India',
        email: 'vikram.joshi@capgemini.example.com',
        contactNumber: '9822011450',
        memberType: 'External Interviewer',
        isPrimary: true,
      },
      {
        id: 'pm-102',
        name: 'Kunal Patil',
        designation: 'Lead Placement Coordinator',
        company: 'TechnoKraft Institute',
        email: 'kunal.patil@technokraft.edu.in',
        contactNumber: '9823011220',
        memberType: 'Internal Coordinator',
        isPrimary: false,
      },
    ],
    instructionsForStudent: 'Review SQL window functions, Power BI DAX basics, and your capstone sales forecasting notebook.',
    documentsToBring: 'Digital copy of submitted resume and college ID card.',
    preparationGuidelines: 'Expect 2 live SQL queries and 1 business case study discussion.',
    internalAdminNotes: 'Student scored 94% in TechnoKraft mock SQL test; strong candidate for Capgemini cohort.',
    notifyStudent: true,
    notifyPanel: true,
    sendEmail: true,
    sendInApp: true,
    status: 'Scheduled',
    result: 'Pending',
    confirmationStatus: 'Confirmed',
    createdDate: '2026-12-03',
    scheduledBy: 'Kunal Patil',
    lastUpdated: '2026-12-05',
    history: [
      {
        id: 'ih-101',
        eventType: 'Scheduled',
        actor: 'Kunal Patil',
        timestamp: '03 Dec 2026, 04:15 PM',
        isoDate: '2026-12-03',
        summary: 'Scheduled Technical Round for 06 Dec 2026, 11:00–12:00 via Microsoft Teams.',
      },
    ],
  },

  // 2. TODAY (2026-12-06) — Offline Managerial Round (Round 2 for app-510: Aarav Kulkarni @ Infosys Finacle)
  {
    id: 'int-602',
    interviewCode: 'INT-2026-302',
    applicationId: 'app-510',
    studentRecordId: 'stu-001', // Aarav Rajesh Kulkarni
    jobId: 'job-301', // Associate Software Engineer
    companyId: 'comp-101', // Infosys Finacle
    title: 'Finacle Engineering Managerial Round',
    round: 'Managerial Round',
    interviewType: 'Managerial',
    mode: 'Offline',
    date: '2026-12-06',
    startTime: '14:30',
    endTime: '15:30',
    timeZone: 'IST (UTC+05:30)',
    venue: 'TechnoKraft Placement Seminar Hall B',
    address: '2nd Floor, TechnoKraft Main Campus, Shivajinagar, Pune',
    reportingInstructions: 'Report to Placement Desk 20 minutes prior in formal attire.',
    panelName: 'Infosys Finacle Hiring Panel',
    panelMembers: [
      {
        id: 'pm-103',
        name: 'Sandeep Kulkarni',
        designation: 'Engineering Manager',
        company: 'Infosys Finacle',
        email: 'sandeep.k@infosys.example.com',
        contactNumber: '9822345678',
        memberType: 'External Interviewer',
        isPrimary: true,
      },
      {
        id: 'pm-104',
        name: 'Shruti Pawar',
        designation: 'Campus HR Specialist',
        company: 'Infosys Finacle',
        email: 'shruti.pawar@infosys.example.com',
        contactNumber: '9822345679',
        memberType: 'External Interviewer',
        isPrimary: false,
      },
    ],
    instructionsForStudent: 'Be prepared to walk through architecture decisions in your Full-Stack placement portal project.',
    documentsToBring: '2 printed resume copies, original marksheets, and government photo ID.',
    preparationGuidelines: 'Focus on REST API security, scalability trade-offs, and team collaboration examples.',
    internalAdminNotes: 'Cleared Round 1 Technical Interview with 4.7/5 average score.',
    notifyStudent: true,
    notifyPanel: true,
    sendEmail: true,
    sendInApp: true,
    status: 'Scheduled',
    result: 'Pending',
    confirmationStatus: 'Confirmed',
    createdDate: '2026-12-04',
    scheduledBy: 'Kunal Patil',
    lastUpdated: '2026-12-05',
    history: [
      {
        id: 'ih-102',
        eventType: 'Scheduled',
        actor: 'Kunal Patil',
        timestamp: '04 Dec 2026, 05:00 PM',
        isoDate: '2026-12-04',
        summary: 'Scheduled Round 2 Managerial Round on campus after Round 1 Next Round recommendation.',
      },
    ],
  },

  // 3. UPCOMING (2026-12-08) — Rescheduled Online Technical Interview (app-509: Tanvi Gokhale @ KPMG Global)
  {
    id: 'int-603',
    interviewCode: 'INT-2026-303',
    applicationId: 'app-509',
    studentRecordId: 'stu-008', // Tanvi Anand Gokhale
    jobId: 'job-306', // Technology Analyst
    companyId: 'comp-107', // KPMG Global
    title: 'Full-Stack & Cloud Case Technical Interview',
    round: 'Technical Interview',
    interviewType: 'Technical',
    mode: 'Online',
    date: '2026-12-08',
    startTime: '10:30',
    endTime: '11:30',
    timeZone: 'IST (UTC+05:30)',
    meetingPlatform: 'Google Meet',
    meetingUrl: 'https://meet.google.com/kpmg-tech-panel-303',
    meetingInstructions: 'Keep IDE ready for TypeScript/React debugging scenario.',
    panelName: 'KPMG Advisory Tech Panel',
    panelMembers: [
      {
        id: 'pm-105',
        name: 'Anirudh Deshpande',
        designation: 'Senior Consultant - Tech',
        company: 'KPMG Global',
        email: 'anirudh.d@kpmg.example.com',
        contactNumber: '9850123401',
        memberType: 'External Interviewer',
        isPrimary: true,
      },
    ],
    instructionsForStudent: 'Prepare a 5-minute walkthrough of your most complex full-stack feature.',
    documentsToBring: 'Submitted resume PDF and GitHub links.',
    preparationGuidelines: 'Review React state patterns, REST status codes, and basic SQL joins.',
    internalAdminNotes: 'Rescheduled from 07 Dec at panel request; awaiting student final calendar confirmation.',
    notifyStudent: true,
    notifyPanel: true,
    sendEmail: true,
    sendInApp: true,
    status: 'Rescheduled',
    result: 'Pending',
    confirmationStatus: 'Pending Confirmation',
    createdDate: '2026-12-02',
    scheduledBy: 'Kunal Patil',
    lastUpdated: '2026-12-05',
    history: [
      {
        id: 'ih-103a',
        eventType: 'Scheduled',
        actor: 'Kunal Patil',
        timestamp: '02 Dec 2026, 02:10 PM',
        isoDate: '2026-12-02',
        summary: 'Initial slot scheduled for 07 Dec 2026, 15:00–16:00.',
      },
      {
        id: 'ih-103b',
        eventType: 'Rescheduled',
        actor: 'Kunal Patil',
        timestamp: '05 Dec 2026, 11:20 AM',
        isoDate: '2026-12-05',
        summary: 'Rescheduled per KPMG interviewer availability.',
        previousSlot: '07 Dec 2026 · 15:00–16:00',
        newSlot: '08 Dec 2026 · 10:30–11:30',
        reason: 'Interviewer client sprint demo conflict.',
      },
    ],
  },

  // 4. UPCOMING (2026-12-09) — Phone Initial Screening (app-505: Priya Nair @ Razorpay)
  {
    id: 'int-604',
    interviewCode: 'INT-2026-304',
    applicationId: 'app-505',
    studentRecordId: 'stu-004', // Priya Nair
    jobId: 'job-303', // Frontend Engineer Intern
    companyId: 'comp-103', // Razorpay
    title: 'Frontend Portfolio & Design Systems Screening',
    round: 'Initial Screening',
    interviewType: 'Technical',
    mode: 'Phone',
    date: '2026-12-09',
    startTime: '16:00',
    endTime: '16:30',
    timeZone: 'IST (UTC+05:30)',
    phoneContactDetails: '+91 80-4568-9021 (Razorpay Campus Recruiting)',
    callingInstructions: 'Recruiter will call candidate registered mobile number; keep portfolio URL handy.',
    panelName: 'Razorpay Frontend Screening Desk',
    panelMembers: [
      {
        id: 'pm-106',
        name: 'Neha Agarwal',
        designation: 'Staff Frontend Engineer',
        company: 'Razorpay',
        email: 'neha.agarwal@razorpay.example.com',
        contactNumber: '9880112233',
        memberType: 'External Interviewer',
        isPrimary: true,
      },
    ],
    instructionsForStudent: 'Be in a quiet environment with your live portfolio and Figma case studies open.',
    documentsToBring: 'None required for phone screening.',
    preparationGuidelines: 'Expect questions on accessibility, Tailwind/CSS layout, and component reusability.',
    internalAdminNotes: 'Pending recruiter confirmation on exact portfolio prompt.',
    notifyStudent: true,
    notifyPanel: true,
    sendEmail: true,
    sendInApp: true,
    status: 'Scheduled',
    result: 'Pending',
    confirmationStatus: 'Pending Confirmation',
    createdDate: '2026-12-05',
    scheduledBy: 'Kunal Patil',
    lastUpdated: '2026-12-05',
    history: [
      {
        id: 'ih-104',
        eventType: 'Scheduled',
        actor: 'Kunal Patil',
        timestamp: '05 Dec 2026, 03:45 PM',
        isoDate: '2026-12-05',
        summary: 'Scheduled Phone Initial Screening for 09 Dec 2026, 16:00–16:30.',
      },
    ],
  },

  // 5. UPCOMING (2026-12-11) — Online HR Interview (app-511: Kunal Joshi @ TCS Digital)
  {
    id: 'int-605',
    interviewCode: 'INT-2026-305',
    applicationId: 'app-511',
    studentRecordId: 'stu-005', // Kunal Suresh Joshi
    jobId: 'job-305', // Backend Java Developer
    companyId: 'comp-105', // TCS Digital
    title: 'TCS Digital HR & Joining Readiness Discussion',
    round: 'HR Interview',
    interviewType: 'HR',
    mode: 'Online',
    date: '2026-12-11',
    startTime: '11:30',
    endTime: '12:15',
    timeZone: 'IST (UTC+05:30)',
    meetingPlatform: 'Cisco Webex',
    meetingUrl: 'https://tcs.webex.com/meet/digital-hr-305',
    meetingInstructions: 'Keep academic transcripts ready for verification during HR call.',
    panelName: 'TCS Digital Campus HR',
    panelMembers: [
      {
        id: 'pm-107',
        name: 'Prashant Menon',
        designation: 'Campus HR Lead',
        company: 'TCS Digital',
        email: 'prashant.menon@tcs.example.com',
        contactNumber: '9820998877',
        memberType: 'External Interviewer',
        isPrimary: true,
      },
    ],
    instructionsForStudent: 'Prepare questions regarding training track, relocation preferences, and joining timeline.',
    documentsToBring: 'Digital PDF copies of 10th, 12th, and B.E. marksheets.',
    preparationGuidelines: 'Standard HR behavioral questions and career goals.',
    internalAdminNotes: 'Final HR sign-off prior to formal CTC offer release.',
    notifyStudent: true,
    notifyPanel: true,
    sendEmail: true,
    sendInApp: true,
    status: 'Scheduled',
    result: 'Pending',
    confirmationStatus: 'Confirmed',
    createdDate: '2026-12-05',
    scheduledBy: 'Kunal Patil',
    lastUpdated: '2026-12-06',
    history: [
      {
        id: 'ih-105',
        eventType: 'Scheduled',
        actor: 'Kunal Patil',
        timestamp: '05 Dec 2026, 05:30 PM',
        isoDate: '2026-12-05',
        summary: 'Scheduled HR Interview for 11 Dec 2026, 11:30–12:15.',
      },
    ],
  },

  // 6. COMPLETED — Next Round (Round 1 for app-510: Aarav Kulkarni @ Infosys Finacle — linked to SAME application as int-602!)
  {
    id: 'int-606',
    interviewCode: 'INT-2026-294',
    applicationId: 'app-510',
    studentRecordId: 'stu-001', // Aarav Rajesh Kulkarni
    jobId: 'job-301', // Associate Software Engineer
    companyId: 'comp-101', // Infosys Finacle
    title: 'Core JavaScript & DSA Technical Round 1',
    round: 'Technical Interview',
    interviewType: 'Technical',
    mode: 'Online',
    date: '2026-12-03',
    startTime: '10:00',
    endTime: '11:00',
    timeZone: 'IST (UTC+05:30)',
    meetingPlatform: 'Microsoft Teams',
    meetingUrl: 'https://teams.microsoft.com/l/meetup-join/finacle-r1-294',
    meetingInstructions: 'Live coding in TypeScript/JavaScript.',
    panelName: 'Infosys Finacle Tech Panel 1',
    panelMembers: [
      {
        id: 'pm-108',
        name: 'Deepak Nair',
        designation: 'Principal Systems Engineer',
        company: 'Infosys Finacle',
        email: 'deepak.nair@infosys.example.com',
        contactNumber: '9822445511',
        memberType: 'External Interviewer',
        isPrimary: true,
      },
    ],
    instructionsForStudent: 'Focus on clean modular code and complexity analysis.',
    documentsToBring: 'Submitted resume PDF.',
    preparationGuidelines: 'Arrays, trees, async JavaScript, and React hooks.',
    internalAdminNotes: 'Recommended immediately for Managerial Round (scheduled as INT-2026-302).',
    notifyStudent: true,
    notifyPanel: true,
    sendEmail: true,
    sendInApp: true,
    status: 'Completed',
    result: 'Next Round',
    resultRemark: 'Strong coding fundamentals; approved for Round 2 Managerial Interview.',
    confirmationStatus: 'Confirmed',
    completedDate: '2026-12-03',
    feedback: {
      technicalKnowledge: 5,
      communicationSkills: 4,
      problemSolvingSkills: 5,
      subjectKnowledge: 5,
      confidence: 4,
      overallPerformance: 5,
      interviewerComments: 'Solved both live DSA tasks cleanly with edge-case tests and explained React reconciliation clearly.',
      strengths: 'Strong algorithmic thinking, clean TypeScript code, calm under follow-up questions.',
      areasForImprovement: 'Can articulate database indexing trade-offs more concisely.',
      internalFeedbackOnly: false,
      approvedForStudentView: true,
      submittedBy: 'Deepak Nair',
      submittedDate: '2026-12-03',
      submittedTimestamp: '03 Dec 2026, 01:10 PM',
    },
    createdDate: '2026-11-30',
    scheduledBy: 'Kunal Patil',
    lastUpdated: '2026-12-03',
    history: [
      {
        id: 'ih-106a',
        eventType: 'Scheduled',
        actor: 'Kunal Patil',
        timestamp: '30 Nov 2026, 11:00 AM',
        isoDate: '2026-11-30',
        summary: 'Scheduled Technical Interview Round 1.',
      },
      {
        id: 'ih-106b',
        eventType: 'Completed',
        actor: 'Kunal Patil',
        timestamp: '03 Dec 2026, 11:15 AM',
        isoDate: '2026-12-03',
        summary: 'Interview completed on schedule.',
      },
      {
        id: 'ih-106c',
        eventType: 'Feedback Submitted',
        actor: 'Deepak Nair',
        timestamp: '03 Dec 2026, 01:10 PM',
        isoDate: '2026-12-03',
        summary: 'Structured evaluation submitted (Overall 5/5). Result set to Next Round.',
      },
    ],
  },

  // 7. COMPLETED — Selected (app-511: Kunal Joshi @ TCS Digital)
  {
    id: 'int-607',
    interviewCode: 'INT-2026-291',
    applicationId: 'app-511',
    studentRecordId: 'stu-005', // Kunal Suresh Joshi
    jobId: 'job-305', // Backend Java Developer
    companyId: 'comp-105', // TCS Digital
    title: 'Java Spring Boot & Microservices Evaluation',
    round: 'Technical Interview',
    interviewType: 'Technical',
    mode: 'Online',
    date: '2026-12-02',
    startTime: '14:00',
    endTime: '15:00',
    timeZone: 'IST (UTC+05:30)',
    meetingPlatform: 'Cisco Webex',
    meetingUrl: 'https://tcs.webex.com/meet/java-panel-291',
    panelName: 'TCS Digital Backend Panel',
    panelMembers: [
      {
        id: 'pm-109',
        name: 'Rajeshwari Iyer',
        designation: 'Technical Lead - Java',
        company: 'TCS Digital',
        email: 'rajeshwari.i@tcs.example.com',
        contactNumber: '9820776655',
        memberType: 'External Interviewer',
        isPrimary: true,
      },
    ],
    instructionsForStudent: 'Prepare Spring Boot REST controller demo.',
    documentsToBring: 'Resume PDF.',
    preparationGuidelines: 'Java 17 streams, JPA transactions, and exception handling.',
    internalAdminNotes: 'Cleared technical round with strong backend architecture clarity.',
    notifyStudent: true,
    notifyPanel: true,
    sendEmail: true,
    sendInApp: true,
    status: 'Completed',
    result: 'Selected',
    resultRemark: 'Cleared technical evaluation; moved to HR discussion.',
    confirmationStatus: 'Confirmed',
    completedDate: '2026-12-02',
    feedback: {
      technicalKnowledge: 5,
      communicationSkills: 4,
      problemSolvingSkills: 4,
      subjectKnowledge: 5,
      confidence: 5,
      overallPerformance: 5,
      interviewerComments: 'Solid command over Spring Boot dependency injection, JPA tuning, and SQL query plans.',
      strengths: 'Production-minded API design, clean error handling, confident explanations.',
      areasForImprovement: 'Explore distributed caching patterns with Redis.',
      internalFeedbackOnly: false,
      approvedForStudentView: true,
      submittedBy: 'Rajeshwari Iyer',
      submittedDate: '2026-12-02',
      submittedTimestamp: '02 Dec 2026, 04:30 PM',
    },
    createdDate: '2026-11-28',
    scheduledBy: 'Kunal Patil',
    lastUpdated: '2026-12-02',
    history: [
      {
        id: 'ih-107a',
        eventType: 'Scheduled',
        actor: 'Kunal Patil',
        timestamp: '28 Nov 2026, 03:00 PM',
        isoDate: '2026-11-28',
        summary: 'Scheduled Java Technical Interview.',
      },
      {
        id: 'ih-107b',
        eventType: 'Result Updated',
        actor: 'Rajeshwari Iyer',
        timestamp: '02 Dec 2026, 04:30 PM',
        isoDate: '2026-12-02',
        summary: 'Marked Selected with full technical evaluation feedback.',
      },
    ],
  },

  // 8. COMPLETED — Selected (app-514: Sneha Patil @ Persistent Systems)
  {
    id: 'int-608',
    interviewCode: 'INT-2026-288',
    applicationId: 'app-514',
    studentRecordId: 'stu-002', // Sneha Vikas Patil
    jobId: 'job-302', // Cloud Support Engineer
    companyId: 'comp-102', // Persistent Systems
    title: 'AWS Cloud & Linux Final Panel Interview',
    round: 'Final Interview',
    interviewType: 'Final',
    mode: 'Offline',
    date: '2026-12-01',
    startTime: '10:30',
    endTime: '11:30',
    timeZone: 'IST (UTC+05:30)',
    venue: 'Persistent Systems Hinjewadi Auditorium',
    address: 'Phase 1, Rajiv Gandhi Infotech Park, Hinjewadi, Pune',
    reportingInstructions: 'Carry visitor pass confirmation SMS.',
    panelName: 'Persistent Cloud Practice Panel',
    panelMembers: [
      {
        id: 'pm-110',
        name: 'Gaurav Chitale',
        designation: 'Cloud Practice Manager',
        company: 'Persistent Systems',
        email: 'gaurav.chitale@persistent.example.com',
        contactNumber: '9822901122',
        memberType: 'External Interviewer',
        isPrimary: true,
      },
    ],
    instructionsForStudent: 'Be ready for AWS IAM, VPC troubleshooting, and Docker lab walkthrough.',
    documentsToBring: 'Printed resume, AWS certification printout, photo ID.',
    preparationGuidelines: 'Review Linux systemd logs, Terraform basics, and incident triage.',
    internalAdminNotes: 'Application subsequently progressed to Offered in Applications module.',
    notifyStudent: true,
    notifyPanel: true,
    sendEmail: true,
    sendInApp: true,
    status: 'Completed',
    result: 'Selected',
    resultRemark: 'Unanimous selection by Cloud Practice panel.',
    confirmationStatus: 'Confirmed',
    completedDate: '2026-12-01',
    feedback: {
      technicalKnowledge: 5,
      communicationSkills: 5,
      problemSolvingSkills: 4,
      subjectKnowledge: 5,
      confidence: 5,
      overallPerformance: 5,
      interviewerComments: 'Excellent hands-on AWS troubleshooting methodology and clear customer communication.',
      strengths: 'Strong Linux & Docker fundamentals, structured root-cause analysis.',
      areasForImprovement: 'Kubernetes multi-cluster networking depth.',
      internalFeedbackOnly: false,
      approvedForStudentView: true,
      submittedBy: 'Gaurav Chitale',
      submittedDate: '2026-12-01',
      submittedTimestamp: '01 Dec 2026, 02:15 PM',
    },
    createdDate: '2026-11-26',
    scheduledBy: 'Kunal Patil',
    lastUpdated: '2026-12-01',
    history: [
      {
        id: 'ih-108a',
        eventType: 'Scheduled',
        actor: 'Kunal Patil',
        timestamp: '26 Nov 2026, 01:00 PM',
        isoDate: '2026-11-26',
        summary: 'Scheduled Final Interview at Persistent Systems Hinjewadi.',
      },
      {
        id: 'ih-108b',
        eventType: 'Completed',
        actor: 'Kunal Patil',
        timestamp: '01 Dec 2026, 11:45 AM',
        isoDate: '2026-12-01',
        summary: 'Final interview completed; result recorded as Selected.',
      },
    ],
  },

  // 9. COMPLETED — PENDING FEEDBACK (app-512: Ananya Verma @ Zoho Corporation)
  {
    id: 'int-609',
    interviewCode: 'INT-2026-298',
    applicationId: 'app-512',
    studentRecordId: 'stu-006', // Ananya Verma
    jobId: 'job-307', // Software Developer Trainee
    companyId: 'comp-106', // Zoho Corporation
    title: 'Zoho Coding Assessment & System Design Round',
    round: 'Coding Assessment',
    interviewType: 'Coding',
    mode: 'Online',
    date: '2026-12-05',
    startTime: '15:00',
    endTime: '16:30',
    timeZone: 'IST (UTC+05:30)',
    meetingPlatform: 'HackerRank CodePair',
    meetingUrl: 'https://www.hackerrank.com/codepair/zoho-298',
    panelName: 'Zoho Product Engineering Panel',
    panelMembers: [
      {
        id: 'pm-111',
        name: 'Karthik Subramanian',
        designation: 'Member Technical Staff',
        company: 'Zoho Corporation',
        email: 'karthik.s@zoho.example.com',
        contactNumber: '9840122334',
        memberType: 'External Interviewer',
        isPrimary: true,
      },
    ],
    instructionsForStudent: 'Solve all 3 coding problems with clean OOP design.',
    documentsToBring: 'Student ID card.',
    preparationGuidelines: 'Low-level design in Java/JS and recursion.',
    internalAdminNotes: 'Interview completed on Dec 5; awaiting evaluator structured rubric submission.',
    notifyStudent: true,
    notifyPanel: true,
    sendEmail: true,
    sendInApp: true,
    status: 'Completed',
    result: 'Pending',
    confirmationStatus: 'Confirmed',
    completedDate: '2026-12-05',
    // Intentionally undefined feedback to demonstrate Pending Feedback state!
    createdDate: '2026-12-01',
    scheduledBy: 'Kunal Patil',
    lastUpdated: '2026-12-05',
    history: [
      {
        id: 'ih-109a',
        eventType: 'Scheduled',
        actor: 'Kunal Patil',
        timestamp: '01 Dec 2026, 10:30 AM',
        isoDate: '2026-12-01',
        summary: 'Scheduled Coding Assessment on HackerRank CodePair.',
      },
      {
        id: 'ih-109b',
        eventType: 'Completed',
        actor: 'Kunal Patil',
        timestamp: '05 Dec 2026, 04:40 PM',
        isoDate: '2026-12-05',
        summary: 'Marked as Completed; structured interviewer feedback pending.',
      },
    ],
  },

  // 10. COMPLETED — On Hold (app-513: Sneha Patil @ Persistent Fast-Track)
  {
    id: 'int-610',
    interviewCode: 'INT-2026-285',
    applicationId: 'app-513',
    studentRecordId: 'stu-002', // Sneha Vikas Patil
    jobId: 'job-312', // Full-Stack Software Engineer (Fast-Track)
    companyId: 'comp-102', // Persistent Systems
    title: 'Fast-Track Technical Architecture Review',
    round: 'Technical Round',
    interviewType: 'Technical',
    mode: 'Online',
    date: '2026-11-29',
    startTime: '11:00',
    endTime: '12:00',
    timeZone: 'IST (UTC+05:30)',
    meetingPlatform: 'Google Meet',
    meetingUrl: 'https://meet.google.com/persistent-fast-285',
    panelName: 'Persistent Digital Engineering',
    panelMembers: [
      {
        id: 'pm-112',
        name: 'Rohan Phadke',
        designation: 'Solutions Architect',
        company: 'Persistent Systems',
        email: 'rohan.phadke@persistent.example.com',
        contactNumber: '9822887766',
        memberType: 'External Interviewer',
        isPrimary: true,
      },
    ],
    instructionsForStudent: 'Walk through CI/CD pipelines and full-stack deployment.',
    documentsToBring: 'Submitted resume.',
    preparationGuidelines: 'Cloud deployment + Node/React integration.',
    internalAdminNotes: 'Kept On Hold while candidate decides on Cloud Support offer.',
    notifyStudent: true,
    notifyPanel: true,
    sendEmail: true,
    sendInApp: true,
    status: 'Completed',
    result: 'On Hold',
    resultRemark: 'On Hold pending internal team headcount confirmation.',
    confirmationStatus: 'Confirmed',
    completedDate: '2026-11-29',
    feedback: {
      technicalKnowledge: 4,
      communicationSkills: 5,
      problemSolvingSkills: 4,
      subjectKnowledge: 4,
      confidence: 5,
      overallPerformance: 4,
      interviewerComments: 'Strong cloud deployment fluency; frontend state testing needs minor polishing.',
      strengths: 'Clear articulation, strong DevOps ownership.',
      areasForImprovement: 'Deepen React testing library patterns.',
      internalFeedbackOnly: true,
      approvedForStudentView: false,
      submittedBy: 'Rohan Phadke',
      submittedDate: '2026-11-30',
      submittedTimestamp: '30 Nov 2026, 10:15 AM',
    },
    createdDate: '2026-11-25',
    scheduledBy: 'Kunal Patil',
    lastUpdated: '2026-11-30',
    history: [
      {
        id: 'ih-110a',
        eventType: 'Scheduled',
        actor: 'Kunal Patil',
        timestamp: '25 Nov 2026, 04:00 PM',
        isoDate: '2026-11-25',
        summary: 'Scheduled Fast-Track Technical Review.',
      },
      {
        id: 'ih-110b',
        eventType: 'Feedback Submitted',
        actor: 'Rohan Phadke',
        timestamp: '30 Nov 2026, 10:15 AM',
        isoDate: '2026-11-30',
        summary: 'Internal feedback logged; result updated to On Hold.',
      },
    ],
  },

  // 11. COMPLETED — Rejected (app-506: Ritika Bansal @ Razorpay)
  {
    id: 'int-611',
    interviewCode: 'INT-2026-282',
    applicationId: 'app-506',
    studentRecordId: 'stu-012', // Ritika Bansal
    jobId: 'job-303', // Frontend Engineer Intern
    companyId: 'comp-103', // Razorpay
    title: 'UI Engineering Aptitude & Live CSS Round',
    round: 'Coding Assessment',
    interviewType: 'Coding',
    mode: 'Online',
    date: '2026-11-28',
    startTime: '16:00',
    endTime: '17:00',
    timeZone: 'IST (UTC+05:30)',
    meetingPlatform: 'Zoom',
    meetingUrl: 'https://zoom.us/j/9874411220',
    panelName: 'Razorpay UI Panel',
    panelMembers: [
      {
        id: 'pm-113',
        name: 'Aakash Verma',
        designation: 'Senior UI Engineer',
        company: 'Razorpay',
        email: 'aakash.v@razorpay.example.com',
        contactNumber: '9880445566',
        memberType: 'External Interviewer',
        isPrimary: true,
      },
    ],
    instructionsForStudent: 'Build responsive checkout summary card in React.',
    documentsToBring: 'None.',
    preparationGuidelines: 'Flexbox, Grid, and semantic form states.',
    internalAdminNotes: 'Recommend CSS Grid & async JS mentoring before next frontend drive.',
    notifyStudent: true,
    notifyPanel: true,
    sendEmail: true,
    sendInApp: true,
    status: 'Completed',
    result: 'Rejected',
    resultRemark: 'Did not clear live React state management benchmark.',
    confirmationStatus: 'Confirmed',
    completedDate: '2026-11-28',
    feedback: {
      technicalKnowledge: 3,
      communicationSkills: 4,
      problemSolvingSkills: 2,
      subjectKnowledge: 3,
      confidence: 3,
      overallPerformance: 3,
      interviewerComments: 'Good visual design instincts, but struggled with controlled form state updates and async error handling.',
      strengths: 'Clean typography choices and polite communication.',
      areasForImprovement: 'Practice React hooks, state lifting, and asynchronous fetch error states.',
      internalFeedbackOnly: false,
      approvedForStudentView: true,
      submittedBy: 'Aakash Verma',
      submittedDate: '2026-11-29',
      submittedTimestamp: '29 Nov 2026, 11:00 AM',
    },
    createdDate: '2026-11-24',
    scheduledBy: 'Kunal Patil',
    lastUpdated: '2026-11-29',
    history: [
      {
        id: 'ih-111a',
        eventType: 'Scheduled',
        actor: 'Kunal Patil',
        timestamp: '24 Nov 2026, 02:20 PM',
        isoDate: '2026-11-24',
        summary: 'Scheduled UI Engineering Coding Assessment.',
      },
      {
        id: 'ih-111b',
        eventType: 'Result Updated',
        actor: 'Aakash Verma',
        timestamp: '29 Nov 2026, 11:00 AM',
        isoDate: '2026-11-29',
        summary: 'Marked Rejected with coaching feedback approved for student view.',
      },
    ],
  },

  // 12. CANCELLED — Preserved in audit history (never deleted!)
  {
    id: 'int-612',
    interviewCode: 'INT-2026-290',
    applicationId: 'app-507',
    studentRecordId: 'stu-001', // Aarav Rajesh Kulkarni
    jobId: 'job-306', // Technology Analyst
    companyId: 'comp-107', // KPMG Global
    title: 'KPMG Aptitude & Technical Pre-Screen',
    round: 'Initial Screening',
    interviewType: 'Aptitude',
    mode: 'Online',
    date: '2026-12-04',
    startTime: '17:00',
    endTime: '17:45',
    timeZone: 'IST (UTC+05:30)',
    meetingPlatform: 'Google Meet',
    meetingUrl: 'https://meet.google.com/kpmg-pre-290',
    panelName: 'KPMG Screening Desk',
    panelMembers: [
      {
        id: 'pm-114',
        name: 'Shweta Rao',
        designation: 'Campus Recruiter',
        company: 'KPMG Global',
        email: 'shweta.rao@kpmg.example.com',
        contactNumber: '9850119988',
        memberType: 'External Interviewer',
        isPrimary: true,
      },
    ],
    instructionsForStudent: 'Brief 45-minute technical background screen.',
    documentsToBring: 'Resume PDF.',
    preparationGuidelines: 'Review core project tech stack.',
    internalAdminNotes: 'Cancelled because recruiter merged KPMG campus screening into batch-wide assessment.',
    notifyStudent: true,
    notifyPanel: true,
    sendEmail: true,
    sendInApp: true,
    status: 'Cancelled',
    result: 'Pending',
    confirmationStatus: 'Confirmed',
    cancellationReason: 'Merged into KPMG centralized campus assessment batch.',
    cancelledDate: '2026-12-03',
    createdDate: '2026-12-01',
    scheduledBy: 'Kunal Patil',
    lastUpdated: '2026-12-03',
    history: [
      {
        id: 'ih-112a',
        eventType: 'Scheduled',
        actor: 'Kunal Patil',
        timestamp: '01 Dec 2026, 09:40 AM',
        isoDate: '2026-12-01',
        summary: 'Scheduled Initial Screening for 04 Dec 2026, 17:00–17:45.',
      },
      {
        id: 'ih-112b',
        eventType: 'Cancelled',
        actor: 'Kunal Patil',
        timestamp: '03 Dec 2026, 06:00 PM',
        isoDate: '2026-12-03',
        summary: 'Interview cancelled; original schedule preserved in audit log.',
        reason: 'Merged into KPMG centralized campus assessment batch.',
      },
    ],
  },
];
