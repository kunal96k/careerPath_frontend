import type { ApplicationInterviewRound } from './adminApplicationsMockData';
import type { ApplicationStatus } from './dashboardMockData';
import type { JobType, WorkMode } from './jobsMockData';

export type OfferStatus = 'Offer Received' | 'Accepted' | 'Declined' | 'Expired';

export type JobCategory =
  | 'Backend Engineering'
  | 'Frontend Engineering'
  | 'Full Stack'
  | 'AI & Data'
  | 'Cloud & DevOps'
  | 'Quality Assurance';

export type AppliedDateRange = 'All' | 'Last 7 days' | 'Last 14 days' | 'Last 30 days';

export type ApplicationSortOption =
  | 'recent-applied'
  | 'oldest-applied'
  | 'recent-updated'
  | 'company-asc';

export interface ApplicationTimelineEvent {
  id: string;
  stage: ApplicationStatus | 'Submitted';
  title: string;
  dateTime: string;
  description: string;
  state: 'completed' | 'current' | 'terminal';
}

export interface InterviewDetails {
  round: string;
  date: string;
  time: string;
  mode: 'Online' | 'Offline';
  status: 'Upcoming' | 'Completed';
  meetingLink?: string;
  location?: string;
  hrContactName: string;
  hrContactEmail: string;
  hrContactPhone?: string;
  instructions: string[];
  preparationNotes: string[];
}

export interface OfferDetails {
  offeredPackage: string;
  offerReceivedDate: string;
  responseDeadline?: string;
  offerStatus: OfferStatus;
  placementProcessNote: string;
}

export interface StudentApplication {
  id: string;
  jobId?: string;
  company: string;
  companyInitials: string;
  companyTint: string;
  companyLogoUrl?: string;
  companyWebsite?: string;
  companyLocation: string;
  designation: string;
  jobDescriptionSummary: string;
  location: string;
  employmentType: JobType;
  workMode: WorkMode;
  salaryPackage: string;
  skills: string[];
  jobCategory: JobCategory;
  appliedDate: string;
  appliedTimestamp: string;
  lastUpdatedDate: string;
  lastUpdatedTimestamp: string;
  status: ApplicationStatus;
  resumeFileName: string;
  applicationMessage?: string;
  currentStage: string;
  hrRemarks: string;
  nextAction?: string;
  withdrawalAllowed: boolean;
  timeline: ApplicationTimelineEvent[];
  interview?: InterviewDetails;
  interviewRounds?: ApplicationInterviewRound[];
  offer?: OfferDetails;
}

export const APPLICATION_STATUS_LIST: ApplicationStatus[] = [
  'Applied',
  'Under Review',
  'Shortlisted',
  'Interview Scheduled',
  'Interview Completed',
  'Selected',
  'Offered',
  'Rejected',
  'Withdrawn',
];

export const TERMINAL_APPLICATION_STATUSES: ApplicationStatus[] = [
  'Selected',
  'Offered',
  'Rejected',
  'Withdrawn',
];

export const APPLICATION_CATEGORIES: JobCategory[] = [
  'Backend Engineering',
  'Frontend Engineering',
  'Full Stack',
  'AI & Data',
  'Cloud & DevOps',
  'Quality Assurance',
];

export const APPLIED_DATE_RANGES: AppliedDateRange[] = [
  'All',
  'Last 7 days',
  'Last 14 days',
  'Last 30 days',
];

export const INITIAL_STUDENT_APPLICATIONS: StudentApplication[] = [
  {
    id: 'APP-2026-1042',
    company: 'TechNova',
    companyInitials: 'TN',
    companyTint: 'bg-indigo-50 text-indigo-700 border-indigo-200/80',
    companyWebsite: 'https://technova-mock.example.com',
    companyLocation: 'Bengaluru, Karnataka',
    designation: 'Junior Java Developer',
    jobDescriptionSummary:
      'Build resilient Spring Boot microservices, REST APIs, and database queries for high-volume enterprise fintech workflows alongside senior backend engineers.',
    location: 'Bengaluru',
    employmentType: 'Full-time',
    workMode: 'Hybrid',
    salaryPackage: '6.5 – 8.0 LPA',
    skills: ['Java', 'Spring Boot', 'MySQL', 'REST APIs', 'Git'],
    jobCategory: 'Backend Engineering',
    appliedDate: 'Dec 02, 2026',
    appliedTimestamp: '2026-12-02T09:40:00Z',
    lastUpdatedDate: 'Dec 04, 2026',
    lastUpdatedTimestamp: '2026-12-04T08:15:00Z',
    status: 'Interview Scheduled',
    resumeFileName: 'Kunal_Patil_Resume_2026.pdf',
    applicationMessage:
      'Built two Spring Boot REST services during my TechnoKraft capstone and eager to join TechNova backend engineering.',
    currentStage: 'Technical Interview — Round 1',
    hrRemarks:
      'Strong Core Java fundamentals and clean project architecture. Proceed to on-campus technical discussion.',
    nextAction: 'Attend offline Technical Round 1 on Dec 08, 2026 at 03:30 PM IST.',
    withdrawalAllowed: true,
    timeline: [
      {
        id: 'ev-1042-1',
        stage: 'Submitted',
        title: 'Application Submitted',
        dateTime: 'Dec 02, 2026 · 09:40 AM',
        description: 'Application successfully received via CareerPath campus placement drive.',
        state: 'completed',
      },
      {
        id: 'ev-1042-2',
        stage: 'Under Review',
        title: 'Under Review',
        dateTime: 'Dec 02, 2026 · 04:15 PM',
        description: 'TechNova HR & Engineering team began reviewing your resume and capstone work.',
        state: 'completed',
      },
      {
        id: 'ev-1042-3',
        stage: 'Shortlisted',
        title: 'Shortlisted',
        dateTime: 'Dec 03, 2026 · 02:20 PM',
        description: 'Shortlisted for the Technical Interview stage based on backend skill alignment.',
        state: 'completed',
      },
      {
        id: 'ev-1042-4',
        stage: 'Interview Scheduled',
        title: 'Interview Scheduled',
        dateTime: 'Dec 04, 2026 · 08:15 AM',
        description: 'Offline Technical Round 1 scheduled for Dec 08, 2026 at 03:30 PM IST (Campus Hall B2).',
        state: 'current',
      },
    ],
    interview: {
      round: 'Technical Interview — Round 1',
      date: 'Dec 08, 2026',
      time: '03:30 PM – 04:30 PM IST',
      mode: 'Offline',
      status: 'Upcoming',
      location: 'TechnoKraft · Campus Placement Hall B2, Nashik',
      hrContactName: 'Priya Menon (Mock Campus Recruiter)',
      hrContactEmail: 'campus-mock@technova.example.com',
      hrContactPhone: '+91 80 4100 0192 (Mock)',
      instructions: [
        'Arrive at Campus Placement Hall B2 at least 15 minutes prior to your slot.',
        'Carry two printed copies of your verified institute resume and student ID card.',
        'Bring a charged laptop with Java 17+ and your capstone project ready for walkthrough.',
      ],
      preparationNotes: [
        'Revise Core Java collections, streams, exception handling, and OOP design patterns.',
        'Be ready to explain Spring Boot dependency injection, JPA mappings, and REST status codes.',
        'Expect one live SQL query and one medium array/hash map coding problem.',
      ],
    },
  },
  {
    id: 'APP-2026-1039',
    company: 'BrightByte',
    companyInitials: 'BB',
    companyTint: 'bg-amber-50 text-amber-700 border-amber-200/80',
    companyWebsite: 'https://brightbyte-mock.example.com',
    companyLocation: 'Pune, Maharashtra',
    designation: 'Python Developer Intern',
    jobDescriptionSummary:
      'Contribute to FastAPI data ingestion pipelines, automated test suites, and internal developer utilities during a 6-month structured engineering internship.',
    location: 'Pune',
    employmentType: 'Internship',
    workMode: 'On-site',
    salaryPackage: '₹30,000 / mo',
    skills: ['Python', 'FastAPI', 'PostgreSQL', 'REST APIs', 'Git'],
    jobCategory: 'Backend Engineering',
    appliedDate: 'Nov 29, 2026',
    appliedTimestamp: '2026-11-29T11:20:00Z',
    lastUpdatedDate: 'Dec 03, 2026',
    lastUpdatedTimestamp: '2026-12-03T16:10:00Z',
    status: 'Under Review',
    resumeFileName: 'Kunal_Patil_Resume_2026.pdf',
    applicationMessage:
      'Completed Python REST API labs and automated SQL reporting scripts in Cohort 2026.',
    currentStage: 'Resume & Assessment Review',
    hrRemarks: 'Coding assessment submitted on time; engineering leads are finalizing shortlist.',
    nextAction: 'No action needed right now. Shortlist results expected by Dec 07, 2026.',
    withdrawalAllowed: true,
    timeline: [
      {
        id: 'ev-1039-1',
        stage: 'Submitted',
        title: 'Application Submitted',
        dateTime: 'Nov 29, 2026 · 11:20 AM',
        description: 'Application successfully received for the Winter 2026 Internship cohort.',
        state: 'completed',
      },
      {
        id: 'ev-1039-2',
        stage: 'Under Review',
        title: 'Under Review',
        dateTime: 'Dec 03, 2026 · 04:10 PM',
        description: 'BrightByte HR started reviewing your profile and technical assessment score.',
        state: 'current',
      },
    ],
  },
  {
    id: 'APP-2026-1035',
    company: 'NexaSoft',
    companyInitials: 'NS',
    companyTint: 'bg-sky-50 text-sky-700 border-sky-200/80',
    companyWebsite: 'https://nexasoft-mock.example.com',
    companyLocation: 'Hyderabad, Telangana',
    designation: 'Backend Developer',
    jobDescriptionSummary:
      'Design scalable Node.js and PostgreSQL services for multi-tenant SaaS analytics dashboards with automated CI/CD deployment workflows.',
    location: 'Hyderabad',
    employmentType: 'Full-time',
    workMode: 'Remote',
    salaryPackage: '8.0 – 10.0 LPA',
    skills: ['Node.js', 'TypeScript', 'PostgreSQL', 'Docker', 'REST APIs'],
    jobCategory: 'Backend Engineering',
    appliedDate: 'Nov 26, 2026',
    appliedTimestamp: '2026-11-26T14:05:00Z',
    lastUpdatedDate: 'Dec 03, 2026',
    lastUpdatedTimestamp: '2026-12-03T11:30:00Z',
    status: 'Interview Scheduled',
    resumeFileName: 'Kunal_Patil_Resume_2026.pdf',
    currentStage: 'Online Technical Round 1',
    hrRemarks:
      'Top 15% score in backend API design challenge. Panel is looking forward to discussing system fundamentals.',
    nextAction: 'Join online Google Meet session on Dec 05, 2026 at 11:00 AM IST.',
    withdrawalAllowed: true,
    timeline: [
      {
        id: 'ev-1035-1',
        stage: 'Submitted',
        title: 'Application Submitted',
        dateTime: 'Nov 26, 2026 · 02:05 PM',
        description: 'Application submitted with verified resume Kunal_Patil_Resume_2026.pdf.',
        state: 'completed',
      },
      {
        id: 'ev-1035-2',
        stage: 'Under Review',
        title: 'Under Review',
        dateTime: 'Nov 28, 2026 · 10:00 AM',
        description: 'Recruiting team reviewed your application and assigned the backend screening quiz.',
        state: 'completed',
      },
      {
        id: 'ev-1035-3',
        stage: 'Shortlisted',
        title: 'Shortlisted',
        dateTime: 'Dec 01, 2026 · 05:45 PM',
        description: 'Candidate shortlisted for live technical round following strong screening results.',
        state: 'completed',
      },
      {
        id: 'ev-1035-4',
        stage: 'Interview Scheduled',
        title: 'Interview Scheduled',
        dateTime: 'Dec 03, 2026 · 11:30 AM',
        description: 'Online Technical Round 1 confirmed for Dec 05, 2026 at 11:00 AM IST via Google Meet.',
        state: 'current',
      },
    ],
    interview: {
      round: 'Online Technical Round 1 (Live Coding & API Design)',
      date: 'Dec 05, 2026',
      time: '11:00 AM – 12:00 PM IST',
      mode: 'Online',
      status: 'Upcoming',
      meetingLink: 'https://meet.google.com/mock-nexasoft-r1-demo',
      hrContactName: 'Rohan Kulkarni (Mock Talent Partner)',
      hrContactEmail: 'talent-mock@nexasoft.example.com',
      hrContactPhone: '+91 40 6720 0411 (Mock)',
      instructions: [
        'Join the mock meeting room 10 minutes before start time to verify microphone and camera.',
        'Ensure a quiet workspace with stable internet connection for screen sharing.',
        'Keep a code editor or browser tab ready for live TypeScript/Node.js coding.',
      ],
      preparationNotes: [
        'Review async/await event loop behavior, REST pagination, and JWT authentication.',
        'Practice PostgreSQL indexing basics and join optimization.',
        'Prepare a 3-minute overview of your most challenging backend debugging story.',
      ],
    },
  },
  {
    id: 'APP-2026-1031',
    company: 'CodeBridge',
    companyInitials: 'CB',
    companyTint: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
    companyWebsite: 'https://codebridge-mock.example.com',
    companyLocation: 'Bengaluru, Karnataka',
    designation: 'Full Stack Developer',
    jobDescriptionSummary:
      'Deliver customer-facing React interfaces and Spring Boot APIs for modern B2B logistics and supply-chain portals.',
    location: 'Bengaluru',
    employmentType: 'Full-time',
    workMode: 'On-site',
    salaryPackage: '7.8 LPA',
    skills: ['React', 'TypeScript', 'Java', 'Spring Boot', 'PostgreSQL'],
    jobCategory: 'Full Stack',
    appliedDate: 'Nov 22, 2026',
    appliedTimestamp: '2026-11-22T09:15:00Z',
    lastUpdatedDate: 'Dec 02, 2026',
    lastUpdatedTimestamp: '2026-12-02T17:30:00Z',
    status: 'Offered',
    resumeFileName: 'Kunal_Patil_Resume_2026.pdf',
    applicationMessage:
      'Passionate about end-to-end product engineering across React and Spring Boot.',
    currentStage: 'Offer Released',
    hrRemarks:
      'Outstanding performance across technical and managerial rounds. Formal offer released through institute placement cell.',
    nextAction:
      'Review offer package and confirm decision through Training & Placement Cell before Dec 11, 2026.',
    withdrawalAllowed: false,
    timeline: [
      {
        id: 'ev-1031-1',
        stage: 'Submitted',
        title: 'Application Submitted',
        dateTime: 'Nov 22, 2026 · 09:15 AM',
        description: 'Application successfully submitted for CodeBridge Campus Hiring 2026.',
        state: 'completed',
      },
      {
        id: 'ev-1031-2',
        stage: 'Under Review',
        title: 'Under Review',
        dateTime: 'Nov 23, 2026 · 01:00 PM',
        description: 'HR started reviewing your application and GitHub portfolio highlights.',
        state: 'completed',
      },
      {
        id: 'ev-1031-3',
        stage: 'Shortlisted',
        title: 'Shortlisted',
        dateTime: 'Nov 25, 2026 · 11:10 AM',
        description: 'Shortlisted directly for the combined Technical & System Design interview.',
        state: 'completed',
      },
      {
        id: 'ev-1031-4',
        stage: 'Interview Scheduled',
        title: 'Interview Scheduled',
        dateTime: 'Nov 26, 2026 · 03:00 PM',
        description: 'Online Full Stack Panel Interview scheduled for Nov 28, 2026 at 02:00 PM IST.',
        state: 'completed',
      },
      {
        id: 'ev-1031-5',
        stage: 'Interview Completed',
        title: 'Interview Completed',
        dateTime: 'Nov 28, 2026 · 03:15 PM',
        description: 'Completed Technical & HR rounds with positive feedback from both panelists.',
        state: 'completed',
      },
      {
        id: 'ev-1031-6',
        stage: 'Selected',
        title: 'Selected',
        dateTime: 'Dec 01, 2026 · 04:00 PM',
        description: 'Selected by CodeBridge hiring committee for Full Stack Developer.',
        state: 'completed',
      },
      {
        id: 'ev-1031-7',
        stage: 'Offered',
        title: 'Offer Released',
        dateTime: 'Dec 02, 2026 · 05:30 PM',
        description: 'Formal offer details (7.8 LPA) shared with the student and Placement Cell.',
        state: 'current',
      },
    ],
    interview: {
      round: 'Final Full Stack Technical & Managerial Round',
      date: 'Nov 28, 2026',
      time: '02:00 PM – 03:15 PM IST',
      mode: 'Online',
      status: 'Completed',
      hrContactName: 'Ananya Deshmukh (Mock HR Lead)',
      hrContactEmail: 'careers-mock@codebridge.example.com',
      instructions: [
        'Interview completed on Nov 28, 2026. Feedback has been finalized by the panel.',
      ],
      preparationNotes: [
        'Covered React state management, Spring Boot REST security, and deployment basics.',
      ],
    },
    offer: {
      offeredPackage: '7.8 LPA (Fixed 7.2 LPA + 0.6 LPA Performance Bonus)',
      offerReceivedDate: 'Dec 02, 2026',
      responseDeadline: 'Dec 11, 2026',
      offerStatus: 'Offer Received',
      placementProcessNote:
        'Receiving an offer does not automatically mark your placement as finalized. Final placement confirmation is completed through TechnoKraft’s Training & Placement Cell.',
    },
  },
  {
    id: 'APP-2026-1028',
    company: 'Veloce Labs',
    companyInitials: 'VL',
    companyTint: 'bg-violet-50 text-violet-700 border-violet-200/80',
    companyWebsite: 'https://velocelabs-mock.example.com',
    companyLocation: 'Bengaluru, Karnataka',
    designation: 'Frontend Engineer (React)',
    jobDescriptionSummary:
      'Craft responsive, accessible SaaS dashboards and component systems in React, TypeScript, and Tailwind CSS for developer productivity tools.',
    location: 'Bengaluru',
    employmentType: 'Full-time',
    workMode: 'Hybrid',
    salaryPackage: '8.5 LPA',
    skills: ['React', 'TypeScript', 'Tailwind CSS', 'REST APIs'],
    jobCategory: 'Frontend Engineering',
    appliedDate: 'Nov 20, 2026',
    appliedTimestamp: '2026-11-20T10:30:00Z',
    lastUpdatedDate: 'Dec 03, 2026',
    lastUpdatedTimestamp: '2026-12-03T18:05:00Z',
    status: 'Selected',
    resumeFileName: 'Kunal_Patil_Resume_2026.pdf',
    currentStage: 'Selected — Offer Letter Processing',
    hrRemarks:
      'Panel unanimously recommended selection after your UI architecture exercise. HR is preparing the formal offer letter.',
    nextAction:
      'Await formal offer document via Training & Placement Cell (estimated within 2 business days).',
    withdrawalAllowed: false,
    timeline: [
      {
        id: 'ev-1028-1',
        stage: 'Submitted',
        title: 'Application Submitted',
        dateTime: 'Nov 20, 2026 · 10:30 AM',
        description: 'Application successfully received for Frontend Engineer (React).',
        state: 'completed',
      },
      {
        id: 'ev-1028-2',
        stage: 'Under Review',
        title: 'Under Review',
        dateTime: 'Nov 22, 2026 · 11:45 AM',
        description: 'Frontend hiring manager reviewed your resume and React project demos.',
        state: 'completed',
      },
      {
        id: 'ev-1028-3',
        stage: 'Shortlisted',
        title: 'Shortlisted',
        dateTime: 'Nov 24, 2026 · 04:00 PM',
        description: 'Shortlisted for UI engineering technical round.',
        state: 'completed',
      },
      {
        id: 'ev-1028-4',
        stage: 'Interview Scheduled',
        title: 'Interview Scheduled',
        dateTime: 'Nov 25, 2026 · 01:15 PM',
        description: 'Online Frontend Pair-Programming Interview scheduled for Nov 29, 2026.',
        state: 'completed',
      },
      {
        id: 'ev-1028-5',
        stage: 'Interview Completed',
        title: 'Interview Completed',
        dateTime: 'Nov 29, 2026 · 04:30 PM',
        description: 'Completed live React component and accessibility review interview.',
        state: 'completed',
      },
      {
        id: 'ev-1028-6',
        stage: 'Selected',
        title: 'Selected',
        dateTime: 'Dec 03, 2026 · 06:05 PM',
        description: 'Candidate selected by Veloce Labs; formal offer approval in progress.',
        state: 'current',
      },
    ],
    interview: {
      round: 'Frontend Pair-Programming & UI Review',
      date: 'Nov 29, 2026',
      time: '03:15 PM – 04:30 PM IST',
      mode: 'Online',
      status: 'Completed',
      hrContactName: 'Siddharth Rao (Mock Hiring Coordinator)',
      hrContactEmail: 'hiring-mock@velocelabs.example.com',
      instructions: ['Interview completed successfully on Nov 29, 2026.'],
      preparationNotes: ['Evaluated component composition, TypeScript safety, and responsive layout craft.'],
    },
    offer: {
      offeredPackage: '8.5 LPA (Indicative Selection Package)',
      offerReceivedDate: 'Dec 03, 2026',
      responseDeadline: 'Dec 14, 2026',
      offerStatus: 'Offer Received',
      placementProcessNote:
        'Selection updates are provisional until formal offer issuance and institute placement authorization by the Training & Placement Cell.',
    },
  },
  {
    id: 'APP-2026-1025',
    company: 'FinEdge Systems',
    companyInitials: 'FE',
    companyTint: 'bg-slate-100 text-slate-700 border-slate-200/80',
    companyWebsite: 'https://finedge-mock.example.com',
    companyLocation: 'Pune, Maharashtra',
    designation: 'Java Backend Developer',
    jobDescriptionSummary:
      'Develop payment reconciliation APIs and ledger microservices using Java 17, Spring Boot, and PostgreSQL.',
    location: 'Pune',
    employmentType: 'Full-time',
    workMode: 'Hybrid',
    salaryPackage: '7.0 – 9.0 LPA',
    skills: ['Java', 'Spring Boot', 'PostgreSQL', 'Docker'],
    jobCategory: 'Backend Engineering',
    appliedDate: 'Nov 18, 2026',
    appliedTimestamp: '2026-11-18T16:10:00Z',
    lastUpdatedDate: 'Dec 01, 2026',
    lastUpdatedTimestamp: '2026-12-01T10:20:00Z',
    status: 'Shortlisted',
    resumeFileName: 'Kunal_Patil_Resume_2026.pdf',
    currentStage: 'Shortlisted for Technical Round',
    hrRemarks:
      'Profile shortlisted by FinEdge backend panel. Interview slot scheduling is underway with Placement Cell.',
    nextAction: 'Keep Dec 09–11 calendar open; interview invite will be posted shortly.',
    withdrawalAllowed: true,
    timeline: [
      {
        id: 'ev-1025-1',
        stage: 'Submitted',
        title: 'Application Submitted',
        dateTime: 'Nov 18, 2026 · 04:10 PM',
        description: 'Application successfully received for FinEdge campus placement track.',
        state: 'completed',
      },
      {
        id: 'ev-1025-2',
        stage: 'Under Review',
        title: 'Under Review',
        dateTime: 'Nov 24, 2026 · 09:30 AM',
        description: 'HR and technical reviewers evaluated your Java backend project portfolio.',
        state: 'completed',
      },
      {
        id: 'ev-1025-3',
        stage: 'Shortlisted',
        title: 'Shortlisted',
        dateTime: 'Dec 01, 2026 · 10:20 AM',
        description: 'Shortlisted for Technical Interview Round 1. Slot confirmation pending.',
        state: 'current',
      },
    ],
  },
  {
    id: 'APP-2026-1021',
    company: 'CloudScale AI',
    companyInitials: 'CS',
    companyTint: 'bg-cyan-50 text-cyan-700 border-cyan-200/80',
    companyWebsite: 'https://cloudscale-mock.example.com',
    companyLocation: 'Bengaluru, Karnataka',
    designation: 'Software Engineering Intern',
    jobDescriptionSummary:
      'Assist platform engineers with Python inference APIs, telemetry dashboards, and automated dataset validation scripts.',
    location: 'Bengaluru',
    employmentType: 'Internship',
    workMode: 'Remote',
    salaryPackage: '₹35,000 / mo',
    skills: ['Python', 'REST APIs', 'Docker', 'Git'],
    jobCategory: 'AI & Data',
    appliedDate: 'Nov 15, 2026',
    appliedTimestamp: '2026-11-15T12:00:00Z',
    lastUpdatedDate: 'Nov 30, 2026',
    lastUpdatedTimestamp: '2026-11-30T17:45:00Z',
    status: 'Interview Completed',
    resumeFileName: 'Kunal_Patil_Resume_2026.pdf',
    currentStage: 'Post-Interview Evaluation',
    hrRemarks:
      'Technical interview completed smoothly. Panel calibration and final selection decisions are scheduled for next week.',
    nextAction: 'Await final decision update from CloudScale AI recruiting team.',
    withdrawalAllowed: true,
    timeline: [
      {
        id: 'ev-1021-1',
        stage: 'Submitted',
        title: 'Application Submitted',
        dateTime: 'Nov 15, 2026 · 12:00 PM',
        description: 'Application successfully received for Software Engineering Intern.',
        state: 'completed',
      },
      {
        id: 'ev-1021-2',
        stage: 'Under Review',
        title: 'Under Review',
        dateTime: 'Nov 19, 2026 · 03:20 PM',
        description: 'Recruiter verified academic eligibility and Python project track.',
        state: 'completed',
      },
      {
        id: 'ev-1021-3',
        stage: 'Shortlisted',
        title: 'Shortlisted',
        dateTime: 'Nov 24, 2026 · 11:00 AM',
        description: 'Shortlisted for 45-minute technical screening interview.',
        state: 'completed',
      },
      {
        id: 'ev-1021-4',
        stage: 'Interview Scheduled',
        title: 'Interview Scheduled',
        dateTime: 'Nov 26, 2026 · 04:15 PM',
        description: 'Online technical screening scheduled for Nov 30, 2026 at 04:00 PM IST.',
        state: 'completed',
      },
      {
        id: 'ev-1021-5',
        stage: 'Interview Completed',
        title: 'Interview Completed',
        dateTime: 'Nov 30, 2026 · 05:45 PM',
        description: 'Interview completed. Awaiting final panel rubric review.',
        state: 'current',
      },
    ],
    interview: {
      round: 'Technical Screening Interview',
      date: 'Nov 30, 2026',
      time: '04:00 PM – 04:45 PM IST',
      mode: 'Online',
      status: 'Completed',
      hrContactName: 'Meera Nair (Mock University Recruiter)',
      hrContactEmail: 'internships-mock@cloudscale.example.com',
      instructions: [
        'Session completed on Nov 30, 2026 via virtual interview room.',
      ],
      preparationNotes: [
        'Covered Python data structures, REST API error handling, and Docker basics.',
      ],
    },
  },
  {
    id: 'APP-2026-1018',
    company: 'DataPulse Analytics',
    companyInitials: 'DP',
    companyTint: 'bg-teal-50 text-teal-700 border-teal-200/80',
    companyWebsite: 'https://datapulse-mock.example.com',
    companyLocation: 'Hyderabad, Telangana',
    designation: 'Python Data Engineer',
    jobDescriptionSummary:
      'Build ETL pipelines, data quality monitors, and SQL warehouse transformations for enterprise retail clients.',
    location: 'Hyderabad',
    employmentType: 'Full-time',
    workMode: 'Hybrid',
    salaryPackage: '6.0 – 7.5 LPA',
    skills: ['Python', 'PostgreSQL', 'MySQL', 'REST APIs'],
    jobCategory: 'AI & Data',
    appliedDate: 'Nov 27, 2026',
    appliedTimestamp: '2026-11-27T13:15:00Z',
    lastUpdatedDate: 'Dec 02, 2026',
    lastUpdatedTimestamp: '2026-12-02T10:05:00Z',
    status: 'Under Review',
    resumeFileName: 'Kunal_Patil_Resume_2026.pdf',
    currentStage: 'Initial Resume Screening',
    hrRemarks: 'Application forwarded to Data Platform hiring manager for review.',
    nextAction: 'Expect screening status update within 4–5 working days.',
    withdrawalAllowed: true,
    timeline: [
      {
        id: 'ev-1018-1',
        stage: 'Submitted',
        title: 'Application Submitted',
        dateTime: 'Nov 27, 2026 · 01:15 PM',
        description: 'Application successfully received via CareerPath portal.',
        state: 'completed',
      },
      {
        id: 'ev-1018-2',
        stage: 'Under Review',
        title: 'Under Review',
        dateTime: 'Dec 02, 2026 · 10:05 AM',
        description: 'HR started reviewing your application and SQL project experience.',
        state: 'current',
      },
    ],
  },
  {
    id: 'APP-2026-1014',
    company: 'Orbital Systems',
    companyInitials: 'OS',
    companyTint: 'bg-blue-50 text-blue-700 border-blue-200/80',
    companyWebsite: 'https://orbitalsystems-mock.example.com',
    companyLocation: 'Mumbai, Maharashtra',
    designation: 'Frontend Developer Intern',
    jobDescriptionSummary:
      'Work closely with product designers to implement responsive React interfaces and reusable UI patterns.',
    location: 'Mumbai',
    employmentType: 'Internship',
    workMode: 'Remote',
    salaryPackage: '₹25,000 / mo',
    skills: ['React', 'TypeScript', 'Tailwind CSS'],
    jobCategory: 'Frontend Engineering',
    appliedDate: 'Dec 03, 2026',
    appliedTimestamp: '2026-12-03T19:20:00Z',
    lastUpdatedDate: 'Dec 03, 2026',
    lastUpdatedTimestamp: '2026-12-03T19:20:00Z',
    status: 'Applied',
    resumeFileName: 'Kunal_Patil_Resume_2026.pdf',
    applicationMessage:
      'Excited to apply my React and Tailwind CSS experience from recent training builds.',
    currentStage: 'Application Received',
    hrRemarks: 'Application queued for first-pass recruiter screening.',
    nextAction: 'You will be notified once Orbital Systems begins reviewing submissions.',
    withdrawalAllowed: true,
    timeline: [
      {
        id: 'ev-1014-1',
        stage: 'Submitted',
        title: 'Application Submitted',
        dateTime: 'Dec 03, 2026 · 07:20 PM',
        description: 'Application successfully received with resume Kunal_Patil_Resume_2026.pdf.',
        state: 'current',
      },
    ],
  },
  {
    id: 'APP-2026-1010',
    company: 'QuantGrid Technologies',
    companyInitials: 'QG',
    companyTint: 'bg-indigo-50 text-indigo-700 border-indigo-200/80',
    companyLocation: 'Bengaluru, Karnataka',
    designation: 'Associate Software Engineer',
    jobDescriptionSummary:
      'Join a rotational full-stack engineering cohort working on internal analytics portals and API integrations.',
    location: 'Bengaluru',
    employmentType: 'Full-time',
    workMode: 'On-site',
    salaryPackage: '6.5 LPA',
    skills: ['Java', 'React', 'MySQL', 'Git'],
    jobCategory: 'Full Stack',
    appliedDate: 'Nov 25, 2026',
    appliedTimestamp: '2026-11-25T15:00:00Z',
    lastUpdatedDate: 'Nov 30, 2026',
    lastUpdatedTimestamp: '2026-11-30T11:15:00Z',
    status: 'Under Review',
    resumeFileName: 'Kunal_Patil_Resume_2026.pdf',
    currentStage: 'Technical Screening Review',
    hrRemarks: 'Your profile is under review alongside Cohort 2026 campus applicants.',
    withdrawalAllowed: true,
    timeline: [
      {
        id: 'ev-1010-1',
        stage: 'Submitted',
        title: 'Application Submitted',
        dateTime: 'Nov 25, 2026 · 03:00 PM',
        description: 'Application successfully received for Associate Software Engineer.',
        state: 'completed',
      },
      {
        id: 'ev-1010-2',
        stage: 'Under Review',
        title: 'Under Review',
        dateTime: 'Nov 30, 2026 · 11:15 AM',
        description: 'Campus talent team began evaluating applicant submissions.',
        state: 'current',
      },
    ],
  },
  {
    id: 'APP-2026-1006',
    company: 'Stratos Cloud',
    companyInitials: 'SC',
    companyTint: 'bg-sky-50 text-sky-700 border-sky-200/80',
    companyWebsite: 'https://stratoscloud-mock.example.com',
    companyLocation: 'Chennai, Tamil Nadu',
    designation: 'Junior DevOps Engineer',
    jobDescriptionSummary:
      'Support containerized service deployments, CI build checks, and staging environment reliability on Linux.',
    location: 'Chennai',
    employmentType: 'Contract',
    workMode: 'Hybrid',
    salaryPackage: '5.5 – 6.8 LPA',
    skills: ['Docker', 'Linux', 'Git', 'Python'],
    jobCategory: 'Cloud & DevOps',
    appliedDate: 'Nov 21, 2026',
    appliedTimestamp: '2026-11-21T10:45:00Z',
    lastUpdatedDate: 'Nov 29, 2026',
    lastUpdatedTimestamp: '2026-11-29T09:50:00Z',
    status: 'Under Review',
    resumeFileName: 'Kunal_Patil_Resume_2026.pdf',
    currentStage: 'Infrastructure Team Review',
    hrRemarks: 'Shortlisting for contract-to-hire infrastructure track is in progress.',
    withdrawalAllowed: true,
    timeline: [
      {
        id: 'ev-1006-1',
        stage: 'Submitted',
        title: 'Application Submitted',
        dateTime: 'Nov 21, 2026 · 10:45 AM',
        description: 'Application submitted for Stratos Cloud Junior DevOps Engineer.',
        state: 'completed',
      },
      {
        id: 'ev-1006-2',
        stage: 'Under Review',
        title: 'Under Review',
        dateTime: 'Nov 29, 2026 · 09:50 AM',
        description: 'Platform engineering team began reviewing Docker and Linux skills.',
        state: 'current',
      },
    ],
  },
  {
    id: 'APP-2026-1002',
    company: 'Veridian Software',
    companyInitials: 'VS',
    companyTint: 'bg-rose-50 text-rose-700 border-rose-200/80',
    companyWebsite: 'https://veridian-mock.example.com',
    companyLocation: 'Pune, Maharashtra',
    designation: 'QA Automation Engineer',
    jobDescriptionSummary:
      'Maintain automated regression test suites and API verification pipelines for enterprise ERP releases.',
    location: 'Pune',
    employmentType: 'Full-time',
    workMode: 'On-site',
    salaryPackage: '5.2 – 6.2 LPA',
    skills: ['Java', 'Selenium', 'REST APIs', 'SQL'],
    jobCategory: 'Quality Assurance',
    appliedDate: 'Nov 10, 2026',
    appliedTimestamp: '2026-11-10T09:00:00Z',
    lastUpdatedDate: 'Nov 19, 2026',
    lastUpdatedTimestamp: '2026-11-19T16:40:00Z',
    status: 'Rejected',
    resumeFileName: 'Kunal_Patil_Resume_2026.pdf',
    currentStage: 'Application Closed',
    hrRemarks:
      'Thank you for applying. The team prioritized candidates with prior Selenium automation internship experience for this opening.',
    withdrawalAllowed: false,
    timeline: [
      {
        id: 'ev-1002-1',
        stage: 'Submitted',
        title: 'Application Submitted',
        dateTime: 'Nov 10, 2026 · 09:00 AM',
        description: 'Application successfully received for QA Automation Engineer.',
        state: 'completed',
      },
      {
        id: 'ev-1002-2',
        stage: 'Under Review',
        title: 'Under Review',
        dateTime: 'Nov 13, 2026 · 02:30 PM',
        description: 'QA hiring lead reviewed your resume and academic projects.',
        state: 'completed',
      },
      {
        id: 'ev-1002-3',
        stage: 'Rejected',
        title: 'Not Selected for Next Stage',
        dateTime: 'Nov 19, 2026 · 04:40 PM',
        description:
          'Application closed at screening stage. Encourage applying to software development tracks.',
        state: 'terminal',
      },
    ],
  },
];
