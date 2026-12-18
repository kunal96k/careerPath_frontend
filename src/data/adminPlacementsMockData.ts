export type PlacementStatus =
  | 'Offer Accepted'
  | 'Placement Confirmed'
  | 'Joined'
  | 'Joining Pending'
  | 'Not Joined'
  | 'Placement Cancelled';

export type JoiningStatus = 'Pending' | 'Joined' | 'Not Joined';

export type SalaryType = 'Annual CTC' | 'Monthly Salary' | 'Internship Stipend';

export type PlacementEmploymentType =
  | 'Full-Time'
  | 'Part-Time'
  | 'Internship'
  | 'Contract'
  | 'Other';

export type PlacementWorkMode = 'On-Site' | 'Remote' | 'Hybrid';

export type AcademicYear =
  | '2024-25'
  | '2025-26'
  | '2026-27'
  | '2027-28'
  | '2028-29'
  | '2029-30'
  | '2030-31'
  | '2031-32'
  | '2032-33'
  | '2033-34'
  | '2034-35'
  | '2035-36';

export type PlacementDocumentCategory =
  | 'Offer Letter'
  | 'Appointment Letter'
  | 'Joining Confirmation'
  | 'Other Supporting Document';

export const PLACEMENT_STATUS_OPTIONS: PlacementStatus[] = [
  'Offer Accepted',
  'Placement Confirmed',
  'Joined',
  'Joining Pending',
  'Not Joined',
  'Placement Cancelled',
];

export const JOINING_STATUS_OPTIONS: JoiningStatus[] = ['Pending', 'Joined', 'Not Joined'];

export const SALARY_TYPE_OPTIONS: SalaryType[] = [
  'Annual CTC',
  'Monthly Salary',
  'Internship Stipend',
];

export const PLACEMENT_EMPLOYMENT_TYPES: PlacementEmploymentType[] = [
  'Full-Time',
  'Part-Time',
  'Internship',
  'Contract',
  'Other',
];

export const PLACEMENT_WORK_MODES: PlacementWorkMode[] = ['On-Site', 'Remote', 'Hybrid'];

export const ACADEMIC_YEAR_OPTIONS: AcademicYear[] = [
  '2024-25',
  '2025-26',
  '2026-27',
  '2027-28',
  '2028-29',
  '2029-30',
  '2030-31',
  '2031-32',
  '2032-33',
  '2033-34',
  '2034-35',
  '2035-36',
];

export const CURRENCY_OPTIONS = ['INR (₹)', 'USD ($)', 'EUR (€)', 'GBP (£)'];

export interface PlacementDocument {
  id: string;
  category: PlacementDocumentCategory;
  fileName: string;
  fileType: 'PDF' | 'DOC' | 'DOCX' | 'PNG' | 'JPG';
  fileSizeKb: number;
  uploadedDate: string; // ISO YYYY-MM-DD
  uploadedBy: string;
}

export interface PlacementHistoryEntry {
  id: string;
  eventType:
    | 'Created'
    | 'Updated'
    | 'Status Changed'
    | 'Joining Updated'
    | 'Document Uploaded'
    | 'Archived'
    | 'Cancelled';
  actor: string;
  timestamp: string;
  isoDate: string;
  summary: string;
  note?: string;
}

export interface AdminPlacementRecord {
  id: string;
  placementCode: string;
  studentRecordId: string; // Links to AdminStudentRecord.id
  companyId: string; // Links to CompanyRecord.id
  jobId?: string; // Links to AdminJobRecord.id
  applicationId?: string; // Links to AdminManagedApplication.id
  interviewId?: string; // Links to AdminInterviewRecord.id
  academicYear: AcademicYear;
  jobTitle: string;
  designation: string;
  department: string;
  employmentType: PlacementEmploymentType;
  workLocation: string;
  workMode: PlacementWorkMode;
  // Compensation (explicitly separates Annual CTC from monthly salary/stipend)
  salaryType: SalaryType;
  annualCtcLpa?: number; // Defined ONLY when salaryType === 'Annual CTC'
  monthlyAmount?: number; // Defined when salaryType is Monthly Salary or Internship Stipend
  fixedComponentLpa?: number;
  variableComponentLpa?: number;
  additionalBenefits?: string;
  currency: string;
  compensationRemarks?: string;
  // Dates
  offerDate: string; // ISO YYYY-MM-DD
  offerAcceptanceDate?: string;
  placementDate: string; // Placement Confirmation Date ISO YYYY-MM-DD
  expectedJoiningDate?: string;
  actualJoiningDate?: string;
  // Statuses (Offer vs Placement vs Joining strictly separated)
  placementStatus: PlacementStatus;
  joiningStatus: JoiningStatus;
  isVerifiedPlacement: boolean;
  isHistorical: boolean;
  isArchived: boolean;
  isDraft?: boolean;
  // Documents
  documents: PlacementDocument[];
  // Notes & Audit
  internalRemarks: string;
  verificationNotes: string;
  updatedBy: string;
  createdDate: string;
  lastUpdated: string;
  history: PlacementHistoryEntry[];
}

export const SEEDED_ADMIN_PLACEMENTS: AdminPlacementRecord[] = [
  // 1. 2026-27 — Verified Active (This Month, Joining Pending) — Sneha Patil @ Persistent Systems
  {
    id: 'plc-701',
    placementCode: 'PLC-2026-401',
    studentRecordId: 'stu-002', // Sneha Vikas Patil — Cloud & DevOps, Batch B
    companyId: 'comp-102', // Persistent Systems
    jobId: 'job-302', // Cloud Support Engineer
    applicationId: 'app-514',
    interviewId: 'int-608',
    academicYear: '2026-27',
    jobTitle: 'Cloud Support Engineer',
    designation: 'Cloud Support Engineer',
    department: 'Cloud Infrastructure & SRE',
    employmentType: 'Full-Time',
    workLocation: 'Pune, Maharashtra',
    workMode: 'Hybrid',
    salaryType: 'Annual CTC',
    annualCtcLpa: 7.8,
    fixedComponentLpa: 7.1,
    variableComponentLpa: 0.7,
    additionalBenefits: '₹50,000 joining bonus, AWS exam reimbursement, health insurance',
    currency: 'INR (₹)',
    compensationRemarks: 'Verified directly against signed Persistent Systems offer annexure.',
    offerDate: '2026-12-03',
    offerAcceptanceDate: '2026-12-04',
    placementDate: '2026-12-05',
    expectedJoiningDate: '2027-01-12',
    placementStatus: 'Placement Confirmed',
    joiningStatus: 'Pending',
    isVerifiedPlacement: true,
    isHistorical: false,
    isArchived: false,
    documents: [
      {
        id: 'pdoc-701-1',
        category: 'Offer Letter',
        fileName: 'Persistent_Offer_Sneha_Patil.pdf',
        fileType: 'PDF',
        fileSizeKb: 412,
        uploadedDate: '2026-12-04',
        uploadedBy: 'Kunal Patil',
      },
    ],
    internalRemarks: 'Candidate confirmed relocation readiness for Hinjewadi Phase 1 campus.',
    verificationNotes: 'Offer letter and HR email verified by T&P Cell.',
    updatedBy: 'Kunal Patil',
    createdDate: '2026-12-05',
    lastUpdated: '2026-12-05',
    history: [
      {
        id: 'ph-701-1',
        eventType: 'Created',
        actor: 'Kunal Patil',
        timestamp: '05 Dec 2026, 02:15 PM',
        isoDate: '2026-12-05',
        summary: 'Verified placement record created after signed offer confirmation (7.8 LPA Annual CTC).',
      },
      {
        id: 'ph-701-2',
        eventType: 'Document Uploaded',
        actor: 'Kunal Patil',
        timestamp: '05 Dec 2026, 02:20 PM',
        isoDate: '2026-12-05',
        summary: 'Uploaded signed Offer Letter (Persistent_Offer_Sneha_Patil.pdf).',
      },
    ],
  },

  // 2. 2026-27 — Verified Active (Joined) — Aarav Kulkarni @ Infosys Finacle
  {
    id: 'plc-702',
    placementCode: 'PLC-2026-402',
    studentRecordId: 'stu-001', // Aarav Rajesh Kulkarni — Full-Stack, Batch A
    companyId: 'comp-101', // Infosys Finacle
    jobId: 'job-301', // Associate Software Engineer
    applicationId: 'app-510',
    interviewId: 'int-606',
    academicYear: '2026-27',
    jobTitle: 'Associate Software Engineer',
    designation: 'Associate Software Engineer',
    department: 'Core Banking Platform Engineering',
    employmentType: 'Full-Time',
    workLocation: 'Pune, Maharashtra',
    workMode: 'Hybrid',
    salaryType: 'Annual CTC',
    annualCtcLpa: 7.5,
    fixedComponentLpa: 6.8,
    variableComponentLpa: 0.7,
    additionalBenefits: 'Annual performance bonus, medical cover, commuter allowance',
    currency: 'INR (₹)',
    compensationRemarks: 'Standard Infosys Finacle campus engineering band.',
    offerDate: '2026-10-14',
    offerAcceptanceDate: '2026-10-16',
    placementDate: '2026-10-18',
    expectedJoiningDate: '2026-11-18',
    actualJoiningDate: '2026-11-18',
    placementStatus: 'Joined',
    joiningStatus: 'Joined',
    isVerifiedPlacement: true,
    isHistorical: false,
    isArchived: false,
    documents: [
      {
        id: 'pdoc-702-1',
        category: 'Offer Letter',
        fileName: 'InfosysFinacle_Offer_Aarav_Kulkarni.pdf',
        fileType: 'PDF',
        fileSizeKb: 398,
        uploadedDate: '2026-10-16',
        uploadedBy: 'Kunal Patil',
      },
      {
        id: 'pdoc-702-2',
        category: 'Appointment Letter',
        fileName: 'InfosysFinacle_Appointment_Aarav.pdf',
        fileType: 'PDF',
        fileSizeKb: 342,
        uploadedDate: '2026-11-10',
        uploadedBy: 'Kunal Patil',
      },
      {
        id: 'pdoc-702-3',
        category: 'Joining Confirmation',
        fileName: 'InfosysFinacle_Joining_Ack_Aarav.pdf',
        fileType: 'PDF',
        fileSizeKb: 186,
        uploadedDate: '2026-11-18',
        uploadedBy: 'Rakesh Joshi',
      },
    ],
    internalRemarks: 'Joined Infosys Finacle early cohort; completing capstone asynchronously.',
    verificationNotes: 'Joining confirmation verified with campus HR coordinator.',
    updatedBy: 'Rakesh Joshi',
    createdDate: '2026-10-18',
    lastUpdated: '2026-11-18',
    history: [
      {
        id: 'ph-702-1',
        eventType: 'Created',
        actor: 'Kunal Patil',
        timestamp: '18 Oct 2026, 11:30 AM',
        isoDate: '2026-10-18',
        summary: 'Placement confirmed at Infosys Finacle (7.5 LPA Annual CTC).',
      },
      {
        id: 'ph-702-2',
        eventType: 'Joining Updated',
        actor: 'Rakesh Joshi',
        timestamp: '18 Nov 2026, 05:10 PM',
        isoDate: '2026-11-18',
        summary: 'Joining status updated to Joined; joining acknowledgement uploaded.',
      },
    ],
  },

  // 3. 2026-27 — Verified Active (This Month, Highest Package 9.4 LPA) — Tanvi Gokhale @ KPMG Global
  {
    id: 'plc-703',
    placementCode: 'PLC-2026-403',
    studentRecordId: 'stu-008', // Tanvi Anand Gokhale — Full-Stack, Batch A
    companyId: 'comp-107', // KPMG Global
    jobId: 'job-306', // Technology Analyst
    applicationId: 'app-509',
    interviewId: 'int-603',
    academicYear: '2026-27',
    jobTitle: 'Technology Analyst',
    designation: 'Analyst — Technology Advisory',
    department: 'Digital Lighthouse & Analytics',
    employmentType: 'Full-Time',
    workLocation: 'Bengaluru, Karnataka',
    workMode: 'Hybrid',
    salaryType: 'Annual CTC',
    annualCtcLpa: 9.4,
    fixedComponentLpa: 8.4,
    variableComponentLpa: 1.0,
    additionalBenefits: 'Relocation grant ₹40,000, laptop stipend, certification sponsorship',
    currency: 'INR (₹)',
    compensationRemarks: 'Top campus advisory tier offer for 2026-27 cycle.',
    offerDate: '2026-12-01',
    offerAcceptanceDate: '2026-12-03',
    placementDate: '2026-12-04',
    expectedJoiningDate: '2027-01-18',
    placementStatus: 'Joining Pending',
    joiningStatus: 'Pending',
    isVerifiedPlacement: true,
    isHistorical: false,
    isArchived: false,
    documents: [
      {
        id: 'pdoc-703-1',
        category: 'Offer Letter',
        fileName: 'KPMG_Global_Offer_Tanvi_Gokhale.pdf',
        fileType: 'PDF',
        fileSizeKb: 468,
        uploadedDate: '2026-12-04',
        uploadedBy: 'Kunal Patil',
      },
    ],
    internalRemarks: 'Background verification initiated by KPMG onboarding desk.',
    verificationNotes: 'Signed offer PDF archived and verified.',
    updatedBy: 'Kunal Patil',
    createdDate: '2026-12-04',
    lastUpdated: '2026-12-04',
    history: [
      {
        id: 'ph-703-1',
        eventType: 'Created',
        actor: 'Kunal Patil',
        timestamp: '04 Dec 2026, 04:00 PM',
        isoDate: '2026-12-04',
        summary: 'Verified placement created for KPMG Global Technology Analyst (9.4 LPA Annual CTC).',
      },
    ],
  },

  // 4. 2026-27 — Verified Active (Joined) — Rohan Deshpande @ Capgemini India
  {
    id: 'plc-704',
    placementCode: 'PLC-2026-404',
    studentRecordId: 'stu-003', // Rohan Milind Deshpande — Data Analytics, Batch A
    companyId: 'comp-104', // Capgemini India
    jobId: 'job-304', // Junior Data Analyst
    applicationId: 'app-508',
    interviewId: 'int-601',
    academicYear: '2026-27',
    jobTitle: 'Junior Data Analyst',
    designation: 'Junior Data Analyst',
    department: 'Insights & Data Practice',
    employmentType: 'Full-Time',
    workLocation: 'Mumbai, Maharashtra',
    workMode: 'On-Site',
    salaryType: 'Annual CTC',
    annualCtcLpa: 6.2,
    fixedComponentLpa: 5.7,
    variableComponentLpa: 0.5,
    additionalBenefits: 'Health cover, meal card, Power BI PL-300 exam voucher',
    currency: 'INR (₹)',
    offerDate: '2026-09-28',
    offerAcceptanceDate: '2026-10-01',
    placementDate: '2026-10-04',
    expectedJoiningDate: '2026-10-24',
    actualJoiningDate: '2026-10-24',
    placementStatus: 'Joined',
    joiningStatus: 'Joined',
    isVerifiedPlacement: true,
    isHistorical: false,
    isArchived: false,
    documents: [
      {
        id: 'pdoc-704-1',
        category: 'Offer Letter',
        fileName: 'Capgemini_Offer_Rohan_Deshpande.pdf',
        fileType: 'PDF',
        fileSizeKb: 356,
        uploadedDate: '2026-10-02',
        uploadedBy: 'Kunal Patil',
      },
      {
        id: 'pdoc-704-2',
        category: 'Joining Confirmation',
        fileName: 'Capgemini_Joining_Rohan_Deshpande.pdf',
        fileType: 'PDF',
        fileSizeKb: 210,
        uploadedDate: '2026-10-24',
        uploadedBy: 'Kunal Patil',
      },
    ],
    internalRemarks: 'Smooth onboarding completed in Airoli campus.',
    verificationNotes: 'Offer and joining proof verified.',
    updatedBy: 'Kunal Patil',
    createdDate: '2026-10-04',
    lastUpdated: '2026-10-24',
    history: [
      {
        id: 'ph-704-1',
        eventType: 'Created',
        actor: 'Kunal Patil',
        timestamp: '04 Oct 2026, 01:45 PM',
        isoDate: '2026-10-04',
        summary: 'Placement confirmed at Capgemini India (6.2 LPA Annual CTC).',
      },
      {
        id: 'ph-704-2',
        eventType: 'Joining Updated',
        actor: 'Kunal Patil',
        timestamp: '24 Oct 2026, 06:00 PM',
        isoDate: '2026-10-24',
        summary: 'Marked Joined following HR onboarding confirmation.',
      },
    ],
  },

  // 5. 2026-27 — Verified Active (This Month, Offer Accepted) — Ananya Verma @ Zoho Corporation
  {
    id: 'plc-705',
    placementCode: 'PLC-2026-405',
    studentRecordId: 'stu-006', // Ananya Verma — Full-Stack, Batch B
    companyId: 'comp-106', // Zoho Corporation
    jobId: 'job-307', // Software Developer Trainee
    applicationId: 'app-512',
    interviewId: 'int-609',
    academicYear: '2026-27',
    jobTitle: 'Software Developer Trainee',
    designation: 'Member Technical Staff — Trainee',
    department: 'Zoho CRM Engineering',
    employmentType: 'Full-Time',
    workLocation: 'Chennai, Tamil Nadu',
    workMode: 'On-Site',
    salaryType: 'Annual CTC',
    annualCtcLpa: 8.4,
    fixedComponentLpa: 8.0,
    variableComponentLpa: 0.4,
    additionalBenefits: 'Campus transport, subsidized meals, full medical insurance',
    currency: 'INR (₹)',
    offerDate: '2026-12-01',
    offerAcceptanceDate: '2026-12-02',
    placementDate: '2026-12-02',
    expectedJoiningDate: '2027-01-05',
    placementStatus: 'Offer Accepted',
    joiningStatus: 'Pending',
    isVerifiedPlacement: true,
    isHistorical: false,
    isArchived: false,
    documents: [
      {
        id: 'pdoc-705-1',
        category: 'Offer Letter',
        fileName: 'Zoho_Offer_Ananya_Verma.pdf',
        fileType: 'PDF',
        fileSizeKb: 380,
        uploadedDate: '2026-12-02',
        uploadedBy: 'Kunal Patil',
      },
    ],
    internalRemarks: 'Awaiting Chennai hostel accommodation confirmation prior to Jan 5 start.',
    verificationNotes: 'Offer acceptance signed and verified by placement officer.',
    updatedBy: 'Kunal Patil',
    createdDate: '2026-12-02',
    lastUpdated: '2026-12-02',
    history: [
      {
        id: 'ph-705-1',
        eventType: 'Created',
        actor: 'Kunal Patil',
        timestamp: '02 Dec 2026, 03:20 PM',
        isoDate: '2026-12-02',
        summary: 'Verified Offer Accepted placement logged for Zoho Corporation (8.4 LPA Annual CTC).',
      },
    ],
  },

  // 6. 2026-27 — Verified Active (Internship Stipend — NOT miscalculated as Annual CTC!) — Priya Nair @ Razorpay
  {
    id: 'plc-706',
    placementCode: 'PLC-2026-406',
    studentRecordId: 'stu-004', // Priya Nair — UI/UX & Frontend, Batch C
    companyId: 'comp-103', // Razorpay
    jobId: 'job-303', // Frontend Engineer Intern
    applicationId: 'app-505',
    interviewId: 'int-604',
    academicYear: '2026-27',
    jobTitle: 'Frontend Engineer Intern',
    designation: 'Frontend Engineering Intern',
    department: 'Checkout Design Systems',
    employmentType: 'Internship',
    workLocation: 'Bengaluru, Karnataka',
    workMode: 'Remote',
    salaryType: 'Internship Stipend',
    monthlyAmount: 45000,
    additionalBenefits: 'PPO evaluation after 6 months, MacBook Pro loaned during internship',
    currency: 'INR (₹)',
    compensationRemarks: 'Monthly internship stipend; excluded from Full-Time Annual CTC average.',
    offerDate: '2026-10-25',
    offerAcceptanceDate: '2026-10-27',
    placementDate: '2026-10-29',
    expectedJoiningDate: '2026-11-08',
    actualJoiningDate: '2026-11-08',
    placementStatus: 'Joined',
    joiningStatus: 'Joined',
    isVerifiedPlacement: true,
    isHistorical: false,
    isArchived: false,
    documents: [
      {
        id: 'pdoc-706-1',
        category: 'Offer Letter',
        fileName: 'Razorpay_Internship_Offer_Priya_Nair.pdf',
        fileType: 'PDF',
        fileSizeKb: 295,
        uploadedDate: '2026-10-27',
        uploadedBy: 'Kunal Patil',
      },
    ],
    internalRemarks: '6-month paid internship with high PPO conversion track.',
    verificationNotes: 'Internship offer and onboarding mail confirmed.',
    updatedBy: 'Kunal Patil',
    createdDate: '2026-10-29',
    lastUpdated: '2026-11-08',
    history: [
      {
        id: 'ph-706-1',
        eventType: 'Created',
        actor: 'Kunal Patil',
        timestamp: '29 Oct 2026, 04:10 PM',
        isoDate: '2026-10-29',
        summary: 'Verified internship placement logged for Razorpay (₹45,000 / month stipend).',
      },
      {
        id: 'ph-706-2',
        eventType: 'Joining Updated',
        actor: 'Kunal Patil',
        timestamp: '08 Nov 2026, 11:00 AM',
        isoDate: '2026-11-08',
        summary: 'Candidate onboarded remotely; joining status marked Joined.',
      },
    ],
  },

  // 7. 2026-27 — NOT JOINED (Excluded from Placed Students, Preserved in Placement Records!)
  {
    id: 'plc-707',
    placementCode: 'PLC-2026-398',
    studentRecordId: 'stu-007', // Siddharth Prakash More — QA & Test Automation, Batch A
    companyId: 'comp-109', // Tech Mahindra
    jobId: 'job-308', // SDET Associate
    academicYear: '2026-27',
    jobTitle: 'SDET Associate (QA Automation)',
    designation: 'Associate Test Engineer',
    department: 'Enterprise Quality Engineering',
    employmentType: 'Full-Time',
    workLocation: 'Pune, Maharashtra',
    workMode: 'On-Site',
    salaryType: 'Annual CTC',
    annualCtcLpa: 5.4,
    fixedComponentLpa: 5.0,
    variableComponentLpa: 0.4,
    currency: 'INR (₹)',
    offerDate: '2026-08-22',
    offerAcceptanceDate: '2026-08-25',
    placementDate: '2026-08-28',
    expectedJoiningDate: '2026-09-22',
    placementStatus: 'Not Joined',
    joiningStatus: 'Not Joined',
    isVerifiedPlacement: false,
    isHistorical: false,
    isArchived: false,
    documents: [
      {
        id: 'pdoc-707-1',
        category: 'Offer Letter',
        fileName: 'TechMahindra_Offer_Siddharth_More.pdf',
        fileType: 'PDF',
        fileSizeKb: 318,
        uploadedDate: '2026-08-25',
        uploadedBy: 'Rakesh Joshi',
      },
    ],
    internalRemarks: 'Candidate opted out prior to joining to pursue higher studies preparation.',
    verificationNotes: 'Marked Not Joined; preserved for placement cycle audit.',
    updatedBy: 'Rakesh Joshi',
    createdDate: '2026-08-28',
    lastUpdated: '2026-09-24',
    history: [
      {
        id: 'ph-707-1',
        eventType: 'Created',
        actor: 'Rakesh Joshi',
        timestamp: '28 Aug 2026, 02:00 PM',
        isoDate: '2026-08-28',
        summary: 'Placement logged for Tech Mahindra Associate Test Engineer (5.4 LPA).',
      },
      {
        id: 'ph-707-2',
        eventType: 'Joining Updated',
        actor: 'Rakesh Joshi',
        timestamp: '24 Sep 2026, 03:30 PM',
        isoDate: '2026-09-24',
        summary: 'Status updated to Not Joined after candidate did not report on 22 Sep.',
      },
    ],
  },

  // 8. 2026-27 — PLACEMENT CANCELLED (Preserved in Placement Records, never deleted!)
  {
    id: 'plc-708',
    placementCode: 'PLC-2026-395',
    studentRecordId: 'stu-012', // Ritika Bansal — UI/UX & Frontend, Batch B
    companyId: 'comp-110', // Druva Software
    academicYear: '2026-27',
    jobTitle: 'UI Engineer Trainee',
    designation: 'Junior UI Developer',
    department: 'Cloud Console Experience',
    employmentType: 'Full-Time',
    workLocation: 'Pune, Maharashtra',
    workMode: 'Hybrid',
    salaryType: 'Annual CTC',
    annualCtcLpa: 6.8,
    fixedComponentLpa: 6.2,
    variableComponentLpa: 0.6,
    currency: 'INR (₹)',
    offerDate: '2026-09-05',
    offerAcceptanceDate: '2026-09-07',
    placementDate: '2026-09-10',
    expectedJoiningDate: '2026-10-15',
    placementStatus: 'Placement Cancelled',
    joiningStatus: 'Not Joined',
    isVerifiedPlacement: false,
    isHistorical: false,
    isArchived: false,
    documents: [],
    internalRemarks: 'Hiring requisition paused by company prior to onboarding; student re-enabled for campus drives.',
    verificationNotes: 'Cancellation letter logged; record kept for historical audit.',
    updatedBy: 'Kunal Patil',
    createdDate: '2026-09-10',
    lastUpdated: '2026-10-12',
    history: [
      {
        id: 'ph-708-1',
        eventType: 'Created',
        actor: 'Kunal Patil',
        timestamp: '10 Sep 2026, 11:15 AM',
        isoDate: '2026-09-10',
        summary: 'Placement logged for Druva Software Junior UI Developer (6.8 LPA).',
      },
      {
        id: 'ph-708-2',
        eventType: 'Cancelled',
        actor: 'Kunal Patil',
        timestamp: '12 Oct 2026, 04:45 PM',
        isoDate: '2026-10-12',
        summary: 'Marked Placement Cancelled due to partner hiring freeze; student returned to seeking pool.',
      },
    ],
  },

  // 9. 2025-26 — HISTORICAL RECORD (Multi-period legitimate internship for Aarav Kulkarni — never overwritten!)
  {
    id: 'plc-709',
    placementCode: 'PLC-2025-214',
    studentRecordId: 'stu-001', // Aarav Rajesh Kulkarni
    companyId: 'comp-102', // Persistent Systems
    academicYear: '2025-26',
    jobTitle: 'Summer Web Engineering Intern',
    designation: 'Software Intern',
    department: 'Digital Engineering',
    employmentType: 'Internship',
    workLocation: 'Pune, Maharashtra',
    workMode: 'Hybrid',
    salaryType: 'Internship Stipend',
    monthlyAmount: 25000,
    currency: 'INR (₹)',
    offerDate: '2025-10-08',
    offerAcceptanceDate: '2025-10-10',
    placementDate: '2025-10-12',
    expectedJoiningDate: '2025-11-01',
    actualJoiningDate: '2025-11-01',
    placementStatus: 'Joined',
    joiningStatus: 'Joined',
    isVerifiedPlacement: true,
    isHistorical: true,
    isArchived: true,
    documents: [
      {
        id: 'pdoc-709-1',
        category: 'Offer Letter',
        fileName: 'Persistent_SummerIntern_2025_Aarav.pdf',
        fileType: 'PDF',
        fileSizeKb: 248,
        uploadedDate: '2025-10-10',
        uploadedBy: 'Kunal Patil',
      },
    ],
    internalRemarks: 'Completed 2025-26 summer internship prior to 2026-27 FTE placement at Infosys Finacle.',
    verificationNotes: 'Archived historical academic-year placement record.',
    updatedBy: 'Kunal Patil',
    createdDate: '2025-10-12',
    lastUpdated: '2026-04-30',
    history: [
      {
        id: 'ph-709-1',
        eventType: 'Created',
        actor: 'Kunal Patil',
        timestamp: '12 Oct 2025, 10:00 AM',
        isoDate: '2025-10-12',
        summary: '2025-26 internship placement recorded for Persistent Systems.',
      },
      {
        id: 'ph-709-2',
        eventType: 'Archived',
        actor: 'Kunal Patil',
        timestamp: '30 Apr 2026, 05:00 PM',
        isoDate: '2026-04-30',
        summary: 'Closed academic year 2025-26 and archived verified record.',
      },
    ],
  },

  // 10. 2025-26 — HISTORICAL RECORD — Kunal Joshi @ TCS Digital (7.0 LPA)
  {
    id: 'plc-710',
    placementCode: 'PLC-2025-219',
    studentRecordId: 'stu-005', // Kunal Suresh Joshi — Java Enterprise, Batch A
    companyId: 'comp-105', // TCS Digital
    jobId: 'job-305',
    academicYear: '2025-26',
    jobTitle: 'Java Systems Trainee',
    designation: 'Systems Engineer — Digital',
    department: 'Enterprise Java Services',
    employmentType: 'Full-Time',
    workLocation: 'Pune, Maharashtra',
    workMode: 'On-Site',
    salaryType: 'Annual CTC',
    annualCtcLpa: 7.0,
    fixedComponentLpa: 6.4,
    variableComponentLpa: 0.6,
    currency: 'INR (₹)',
    offerDate: '2025-11-05',
    offerAcceptanceDate: '2025-11-08',
    placementDate: '2025-11-10',
    expectedJoiningDate: '2026-01-15',
    actualJoiningDate: '2026-01-15',
    placementStatus: 'Joined',
    joiningStatus: 'Joined',
    isVerifiedPlacement: true,
    isHistorical: true,
    isArchived: false,
    documents: [
      {
        id: 'pdoc-710-1',
        category: 'Offer Letter',
        fileName: 'TCS_Digital_Offer_2025_Kunal_Joshi.pdf',
        fileType: 'PDF',
        fileSizeKb: 362,
        uploadedDate: '2025-11-08',
        uploadedBy: 'Kunal Patil',
      },
    ],
    internalRemarks: 'Historical 2025-26 cohort benchmark record.',
    verificationNotes: 'Verified and closed under 2025-26 annual report.',
    updatedBy: 'Kunal Patil',
    createdDate: '2025-11-10',
    lastUpdated: '2026-01-16',
    history: [
      {
        id: 'ph-710-1',
        eventType: 'Created',
        actor: 'Kunal Patil',
        timestamp: '10 Nov 2025, 02:30 PM',
        isoDate: '2025-11-10',
        summary: 'Recorded verified placement at TCS Digital (7.0 LPA Annual CTC).',
      },
    ],
  },

  // 11. 2025-26 — HISTORICAL RECORD — Meghna Iyer @ Capgemini India (5.8 LPA)
  {
    id: 'plc-711',
    placementCode: 'PLC-2025-225',
    studentRecordId: 'stu-010', // Meghna Iyer — Data Analytics, Batch C
    companyId: 'comp-104', // Capgemini India
    academicYear: '2025-26',
    jobTitle: 'BI Reporting Analyst',
    designation: 'Analyst — BI & SQL',
    department: 'Analytics Services',
    employmentType: 'Full-Time',
    workLocation: 'Mumbai, Maharashtra',
    workMode: 'Hybrid',
    salaryType: 'Annual CTC',
    annualCtcLpa: 5.8,
    fixedComponentLpa: 5.4,
    variableComponentLpa: 0.4,
    currency: 'INR (₹)',
    offerDate: '2025-09-14',
    offerAcceptanceDate: '2025-09-16',
    placementDate: '2025-09-20',
    expectedJoiningDate: '2025-10-20',
    actualJoiningDate: '2025-10-20',
    placementStatus: 'Joined',
    joiningStatus: 'Joined',
    isVerifiedPlacement: true,
    isHistorical: true,
    isArchived: false,
    documents: [],
    internalRemarks: 'Completed 2025-26 analytics cohort placement.',
    verificationNotes: 'Verified against Capgemini batch offer list.',
    updatedBy: 'Rakesh Joshi',
    createdDate: '2025-09-20',
    lastUpdated: '2025-10-21',
    history: [
      {
        id: 'ph-711-1',
        eventType: 'Created',
        actor: 'Rakesh Joshi',
        timestamp: '20 Sep 2025, 11:00 AM',
        isoDate: '2025-09-20',
        summary: 'Recorded verified placement at Capgemini India (5.8 LPA Annual CTC).',
      },
    ],
  },

  // 12. 2025-26 — HISTORICAL RECORD — Devansh Shah @ Infosys Finacle (6.6 LPA)
  {
    id: 'plc-712',
    placementCode: 'PLC-2025-231',
    studentRecordId: 'stu-011', // Devansh Nitin Shah — Cloud & DevOps, Batch C
    companyId: 'comp-101', // Infosys Finacle
    academicYear: '2025-26',
    jobTitle: 'Cloud Operations Associate',
    designation: 'Associate Cloud Engineer',
    department: 'Finacle Cloud Ops',
    employmentType: 'Full-Time',
    workLocation: 'Pune, Maharashtra',
    workMode: 'Hybrid',
    salaryType: 'Annual CTC',
    annualCtcLpa: 6.6,
    fixedComponentLpa: 6.0,
    variableComponentLpa: 0.6,
    currency: 'INR (₹)',
    offerDate: '2025-12-01',
    offerAcceptanceDate: '2025-12-03',
    placementDate: '2025-12-06',
    expectedJoiningDate: '2026-01-12',
    actualJoiningDate: '2026-01-12',
    placementStatus: 'Joined',
    joiningStatus: 'Joined',
    isVerifiedPlacement: true,
    isHistorical: true,
    isArchived: false,
    documents: [],
    internalRemarks: 'Part of 2025-26 Cloud & DevOps winter drive.',
    verificationNotes: 'Verified with Infosys Finacle HR.',
    updatedBy: 'Kunal Patil',
    createdDate: '2025-12-06',
    lastUpdated: '2026-01-13',
    history: [
      {
        id: 'ph-712-1',
        eventType: 'Created',
        actor: 'Kunal Patil',
        timestamp: '06 Dec 2025, 04:00 PM',
        isoDate: '2025-12-06',
        summary: 'Recorded verified placement at Infosys Finacle (6.6 LPA Annual CTC).',
      },
    ],
  },
];
