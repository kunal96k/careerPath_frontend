export type StudentAccountStatus = 'Active' | 'Inactive';

export type StudentVerificationStatus = 'Pending' | 'Under Review' | 'Verified' | 'Rejected';

export type StudentGender = 'Male' | 'Female' | 'Non-binary' | 'Prefer not to say';

export type RegistrationSource =
  | 'Self Registration'
  | 'Admin Portal'
  | 'Campus Import'
  | 'Batch Referral';

export interface StudentSubmittedDocument {
  id: string;
  name: string;
  category: 'Identity Proof' | 'Academic Transcript' | 'Institute ID' | 'Resume' | 'Certificate';
  fileType: 'PDF' | 'JPG' | 'PNG' | 'DOCX';
  fileSizeKb: number;
  uploadedDate: string;
  status: 'Submitted' | 'Verified' | 'Needs Update' | 'Pending Review';
  downloadUrl?: string | null;
  previewUrl?: string | null;
}

export interface StudentVerificationHistoryEntry {
  id: string;
  date: string;
  actor: string;
  action: string;
  status: StudentVerificationStatus;
  remarks: string;
}

export interface StudentEducationEntry {
  id: string;
  qualification: string;
  institution: string;
  university: string;
  passingYear: string;
  score: string;
}

export interface StudentSkillsGroup {
  technical: string[];
  languages: string[];
  frameworksAndTools: string[];
  other: string[];
}

export interface StudentProjectEntry {
  id: string;
  title: string;
  description: string;
  technologies: string[];
  liveUrl?: string;
  repoUrl?: string;
}

export interface StudentCertificationEntry {
  id: string;
  name: string;
  organization: string;
  issueDate: string;
  attachmentName?: string;
}

export interface StudentExperienceEntry {
  id: string;
  type: 'Internship' | 'Work Experience';
  company: string;
  role: string;
  duration: string;
  description: string;
}

export interface StudentResumeVersion {
  id: string;
  version: number;
  fileName: string;
  fileType: 'PDF' | 'DOC' | 'DOCX';
  fileSizeKb: number;
  uploadedDate: string;
  uploadedBy: 'Student' | 'Admin';
  usedInApplicationsCount: number;
  note: string;
}

export interface StudentActiveResume {
  fileName: string;
  fileType: 'PDF' | 'DOC' | 'DOCX';
  fileSizeKb: number;
  lastUpdated: string;
  uploadedBy: 'Student' | 'Admin';
  version: number;
  usedInApplicationsCount: number;
  summary: string;
}

export interface AdminStudentRecord {
  id: string;
  studentId: string;
  firstName: string;
  middleName: string;
  lastName: string;
  fullName: string;
  initials: string;
  avatarTint: string;
  avatarUrl?: string;
  dob: string;
  gender: StudentGender | '';
  email: string;
  alternateEmail?: string;
  mobile: string;
  alternateMobile: string;
  address: string;
  city: string;
  state: string;
  pinCode: string;
  country: string;
  isExistingTechnoKraftStudent?: boolean;
  course: string;
  batch: string;
  enrollmentDate: string;
  completionDate: string;
  qualification: string;
  college: string;
  careerObjective?: string;
  preferredJobRole?: string;
  preferredJobLocation?: string;
  employmentPreference?: '' | 'Full-time' | 'Internship' | 'Full-time & Internship';
  accountStatus: StudentAccountStatus;
  verificationStatus: StudentVerificationStatus;
  registrationSource: RegistrationSource;
  registrationDate: string;
  accountActivated: boolean;
  accountLocked?: boolean;
  lockReason?: string;
  lockedAt?: string;
  failedLoginAttempts?: number;
  isDraft?: boolean;
  submittedDocuments: StudentSubmittedDocument[];
  verificationHistory: StudentVerificationHistoryEntry[];
  internalRemarks: string;
  rejectionReason?: string;
  requestedInfoNote?: string;
  education: StudentEducationEntry[];
  skills: StudentSkillsGroup;
  projects: StudentProjectEntry[];
  certifications: StudentCertificationEntry[];
  experience: StudentExperienceEntry[];
  resume: StudentActiveResume | null;
  resumeHistory: StudentResumeVersion[];
}

export const STUDENT_COURSES = [
  'Full-Stack Web Development',
  'Java Enterprise Development',
  'Data Analytics & Python',
  'Cloud & DevOps Engineering',
  'UI/UX & Frontend Engineering',
  'QA & Test Automation',
] as const;

export const STUDENT_BATCHES = [
  'Batch A (2026)',
  'Batch B (2026)',
  'Batch C (2026)',
] as const;

export const REGISTRATION_SOURCES: RegistrationSource[] = [
  'Self Registration',
  'Admin Portal',
  'Campus Import',
  'Batch Referral',
];

export const INDIAN_STATES = [
  'Maharashtra',
  'Karnataka',
  'Gujarat',
  'Telangana',
  'Tamil Nadu',
  'Delhi NCR',
  'Madhya Pradesh',
  'Rajasthan',
  'Uttar Pradesh',
  'West Bengal',
] as const;

export const AVATAR_TINTS = [
  'bg-indigo-50 text-indigo-700',
  'bg-blue-50 text-blue-700',
  'bg-emerald-50 text-emerald-700',
  'bg-amber-50 text-amber-700',
  'bg-violet-50 text-violet-700',
  'bg-cyan-50 text-cyan-700',
  'bg-rose-50 text-rose-700',
] as const;

export const INITIAL_ADMIN_STUDENTS: AdminStudentRecord[] = [
  {
    id: 'stu-001',
    studentId: 'TK-2026-0412',
    firstName: 'Aarav',
    middleName: 'Rajesh',
    lastName: 'Kulkarni',
    fullName: 'Aarav Rajesh Kulkarni',
    initials: 'AK',
    avatarTint: 'bg-indigo-50 text-indigo-700',
    dob: '2003-04-14',
    gender: 'Male',
    email: 'aarav.kulkarni@technokraft.edu.in',
    mobile: '9823456102',
    alternateMobile: '9823456199',
    address: 'Flat 402, Shivaji Nagar, FC Road',
    city: 'Pune',
    state: 'Maharashtra',
    pinCode: '411004',
    country: 'India',
    course: 'Full-Stack Web Development',
    batch: 'Batch A (2026)',
    enrollmentDate: '2026-07-01',
    completionDate: '2026-12-20',
    qualification: 'B.E. Computer Engineering',
    college: 'Pune Institute of Computer Technology',
    accountStatus: 'Active',
    verificationStatus: 'Verified',
    registrationSource: 'Campus Import',
    registrationDate: '2026-12-04',
    accountActivated: true,
    submittedDocuments: [
      {
        id: 'doc-001-1',
        name: 'Aadhaar_Identity_Aarav.pdf',
        category: 'Identity Proof',
        fileType: 'PDF',
        fileSizeKb: 420,
        uploadedDate: '2026-11-20',
        status: 'Verified',
      },
      {
        id: 'doc-001-2',
        name: 'BE_Sem7_Marksheet.pdf',
        category: 'Academic Transcript',
        fileType: 'PDF',
        fileSizeKb: 685,
        uploadedDate: '2026-11-20',
        status: 'Verified',
      },
      {
        id: 'doc-001-3',
        name: 'TechnoKraft_ID_0412.png',
        category: 'Institute ID',
        fileType: 'PNG',
        fileSizeKb: 215,
        uploadedDate: '2026-11-21',
        status: 'Verified',
      },
    ],
    verificationHistory: [
      {
        id: 'vh-001-1',
        date: '2026-11-22',
        actor: 'Kunal Patil',
        action: 'Verification Approved',
        status: 'Verified',
        remarks: 'All identity and academic transcripts matched university records.',
      },
    ],
    internalRemarks: 'Consistent top performer in mock technical interviews.',
    education: [
      {
        id: 'edu-001-1',
        qualification: 'B.E. Computer Engineering',
        institution: 'Pune Institute of Computer Technology',
        university: 'Savitribai Phule Pune University',
        passingYear: '2026',
        score: '8.9 CGPA',
      },
      {
        id: 'edu-001-2',
        qualification: 'Higher Secondary (12th Science)',
        institution: 'Fergusson College',
        university: 'Maharashtra State Board',
        passingYear: '2022',
        score: '91.4%',
      },
    ],
    skills: {
      technical: ['REST APIs', 'System Design', 'SQL Query Optimization', 'CI/CD Pipelines'],
      languages: ['TypeScript', 'JavaScript', 'Java', 'SQL'],
      frameworksAndTools: ['React', 'Node.js', 'Express', 'PostgreSQL', 'Tailwind CSS', 'Git'],
      other: ['Technical Documentation', 'Agile Scrum', 'Code Reviews'],
    },
    projects: [
      {
        id: 'proj-001-1',
        title: 'Campus Placement Tracker',
        description:
          'Built a role-based placement portal with real-time interview scheduling, applicant shortlisting, and cohort analytics.',
        technologies: ['React', 'TypeScript', 'Node.js', 'PostgreSQL'],
        liveUrl: 'https://campus-tracker.example.com',
        repoUrl: 'https://github.com/aarav-k/campus-tracker',
      },
      {
        id: 'proj-001-2',
        title: 'FinFlow Expense Ledger',
        description:
          'Multi-user expense reconciliation app with automated CSV normalization and monthly cashflow reporting.',
        technologies: ['React', 'Express', 'Tailwind CSS'],
        repoUrl: 'https://github.com/aarav-k/finflow-ledger',
      },
    ],
    certifications: [
      {
        id: 'cert-001-1',
        name: 'AWS Certified Cloud Practitioner',
        organization: 'Amazon Web Services',
        issueDate: '2026-09-12',
        attachmentName: 'AWS_CCP_Aarav_Kulkarni.pdf',
      },
      {
        id: 'cert-001-2',
        name: 'Full-Stack Honors Capstone Award',
        organization: 'TechnoKraft Training Institute',
        issueDate: '2026-11-10',
        attachmentName: 'TechnoKraft_Honors_2026.pdf',
      },
    ],
    experience: [
      {
        id: 'exp-001-1',
        type: 'Internship',
        company: 'Veloce Labs',
        role: 'Frontend Engineering Intern',
        duration: 'May 2026 – Aug 2026',
        description:
          'Delivered modular analytics filters and reduced dashboard bundle latency by 28% using code-splitting and memoized table selectors.',
      },
    ],
    resume: {
      fileName: 'Aarav_Kulkarni_FullStack_Resume_v2.pdf',
      fileType: 'PDF',
      fileSizeKb: 342,
      lastUpdated: '2026-12-03',
      uploadedBy: 'Student',
      version: 2,
      usedInApplicationsCount: 4,
      summary:
        'Full-Stack Software Engineer specializing in React, TypeScript, Node.js, and PostgreSQL with Veloce Labs internship experience.',
    },
    resumeHistory: [
      {
        id: 'rh-001-2',
        version: 2,
        fileName: 'Aarav_Kulkarni_FullStack_Resume_v2.pdf',
        fileType: 'PDF',
        fileSizeKb: 342,
        uploadedDate: '2026-12-03',
        uploadedBy: 'Student',
        usedInApplicationsCount: 4,
        note: 'Added AWS certification and updated capstone metrics.',
      },
      {
        id: 'rh-001-1',
        version: 1,
        fileName: 'Aarav_Kulkarni_Resume_v1.pdf',
        fileType: 'PDF',
        fileSizeKb: 298,
        uploadedDate: '2026-10-18',
        uploadedBy: 'Student',
        usedInApplicationsCount: 2,
        note: 'Initial placement cycle submission (archived for Infosys Finacle drive).',
      },
    ],
  },
  {
    id: 'stu-002',
    studentId: 'TK-2026-0389',
    firstName: 'Sneha',
    middleName: 'Vikas',
    lastName: 'Patil',
    fullName: 'Sneha Vikas Patil',
    initials: 'SP',
    avatarTint: 'bg-emerald-50 text-emerald-700',
    dob: '2002-11-28',
    gender: 'Female',
    email: 'sneha.patil@technokraft.edu.in',
    mobile: '9860112450',
    alternateMobile: '',
    address: '21, Baner High Street, Near Balewadi Phata',
    city: 'Pune',
    state: 'Maharashtra',
    pinCode: '411045',
    country: 'India',
    course: 'Cloud & DevOps Engineering',
    batch: 'Batch B (2026)',
    enrollmentDate: '2026-07-05',
    completionDate: '2026-12-22',
    qualification: 'B.Tech Information Technology',
    college: 'MIT World Peace University',
    accountStatus: 'Active',
    verificationStatus: 'Verified',
    registrationSource: 'Self Registration',
    registrationDate: '2026-12-02',
    accountActivated: true,
    submittedDocuments: [
      {
        id: 'doc-002-1',
        name: 'PAN_Verification_Sneha.pdf',
        category: 'Identity Proof',
        fileType: 'PDF',
        fileSizeKb: 310,
        uploadedDate: '2026-11-12',
        status: 'Verified',
      },
      {
        id: 'doc-002-2',
        name: 'MITWPU_Transcript_2026.pdf',
        category: 'Academic Transcript',
        fileType: 'PDF',
        fileSizeKb: 540,
        uploadedDate: '2026-11-12',
        status: 'Verified',
      },
    ],
    verificationHistory: [
      {
        id: 'vh-002-1',
        date: '2026-11-15',
        actor: 'Kunal Patil',
        action: 'Verification Approved',
        status: 'Verified',
        remarks: 'Verified degree certificate and identity proof.',
      },
    ],
    internalRemarks: 'Received offer from Persistent Systems; awaiting joining letter upload.',
    education: [
      {
        id: 'edu-002-1',
        qualification: 'B.Tech Information Technology',
        institution: 'MIT World Peace University',
        university: 'MIT-WPU Pune',
        passingYear: '2026',
        score: '9.1 CGPA',
      },
    ],
    skills: {
      technical: ['Cloud Architecture', 'Container Orchestration', 'Linux Administration', 'Monitoring'],
      languages: ['Python', 'Bash', 'YAML', 'Go'],
      frameworksAndTools: ['Docker', 'Kubernetes', 'Terraform', 'AWS', 'GitHub Actions', 'Prometheus'],
      other: ['Incident Response', 'Infrastructure Documentation'],
    },
    projects: [
      {
        id: 'proj-002-1',
        title: 'Zero-Downtime Kubernetes Deployment Pipeline',
        description:
          'Automated blue-green container releases with Terraform provisioning and Prometheus alerting dashboards.',
        technologies: ['Kubernetes', 'Terraform', 'AWS EKS', 'GitHub Actions'],
        repoUrl: 'https://github.com/sneha-p/k8s-blue-green',
      },
    ],
    certifications: [
      {
        id: 'cert-002-1',
        name: 'HashiCorp Certified: Terraform Associate',
        organization: 'HashiCorp',
        issueDate: '2026-10-02',
        attachmentName: 'Terraform_Associate_Sneha.pdf',
      },
    ],
    experience: [
      {
        id: 'exp-002-1',
        type: 'Internship',
        company: 'CloudScale AI',
        role: 'DevOps Trainee',
        duration: 'Jun 2026 – Sep 2026',
        description: 'Automated staging environment provisioning and reduced EC2 idle spend by 22%.',
      },
    ],
    resume: {
      fileName: 'Sneha_Patil_CloudDevOps_2026.pdf',
      fileType: 'PDF',
      fileSizeKb: 412,
      lastUpdated: '2026-12-01',
      uploadedBy: 'Student',
      version: 1,
      usedInApplicationsCount: 3,
      summary: 'Cloud & DevOps Engineer skilled in AWS, Docker, Kubernetes, and Terraform automation.',
    },
    resumeHistory: [
      {
        id: 'rh-002-1',
        version: 1,
        fileName: 'Sneha_Patil_CloudDevOps_2026.pdf',
        fileType: 'PDF',
        fileSizeKb: 412,
        uploadedDate: '2026-12-01',
        uploadedBy: 'Student',
        usedInApplicationsCount: 3,
        note: 'Primary cloud engineering resume submitted to Persistent Systems.',
      },
    ],
  },
  {
    id: 'stu-003',
    studentId: 'TK-2026-0451',
    firstName: 'Rohan',
    middleName: 'Milind',
    lastName: 'Deshpande',
    fullName: 'Rohan Milind Deshpande',
    initials: 'RD',
    avatarTint: 'bg-blue-50 text-blue-700',
    dob: '2003-08-09',
    gender: 'Male',
    email: 'rohan.deshpande@technokraft.edu.in',
    mobile: '9765401288',
    alternateMobile: '9765401200',
    address: '14, Kothrud Paud Road, Ideal Colony',
    city: 'Pune',
    state: 'Maharashtra',
    pinCode: '411038',
    country: 'India',
    course: 'Data Analytics & Python',
    batch: 'Batch A (2026)',
    enrollmentDate: '2026-07-08',
    completionDate: '2026-12-18',
    qualification: 'B.Sc. Statistics & Data Science',
    college: 'Symbiosis Statistical Institute',
    accountStatus: 'Active',
    verificationStatus: 'Pending',
    registrationSource: 'Self Registration',
    registrationDate: '2026-12-05',
    accountActivated: true,
    submittedDocuments: [
      {
        id: 'doc-003-1',
        name: 'Aadhaar_Rohan_Deshpande.pdf',
        category: 'Identity Proof',
        fileType: 'PDF',
        fileSizeKb: 380,
        uploadedDate: '2026-12-05',
        status: 'Submitted',
      },
      {
        id: 'doc-003-2',
        name: 'BSc_Final_GradeCard.pdf',
        category: 'Academic Transcript',
        fileType: 'PDF',
        fileSizeKb: 615,
        uploadedDate: '2026-12-05',
        status: 'Submitted',
      },
    ],
    verificationHistory: [],
    internalRemarks: 'Active account participating in Capgemini drive; transcript review pending.',
    education: [
      {
        id: 'edu-003-1',
        qualification: 'B.Sc. Statistics & Data Science',
        institution: 'Symbiosis Statistical Institute',
        university: 'Symbiosis International University',
        passingYear: '2026',
        score: '8.4 CGPA',
      },
    ],
    skills: {
      technical: ['Statistical Modeling', 'Data Visualization', 'ETL Pipelines', 'A/B Testing'],
      languages: ['Python', 'SQL', 'R'],
      frameworksAndTools: ['Pandas', 'NumPy', 'Power BI', 'Tableau', 'PostgreSQL', 'Excel'],
      other: ['Executive Storytelling', 'Business KPI Analysis'],
    },
    projects: [
      {
        id: 'proj-003-1',
        title: 'Retail Churn & Cohort Retention Model',
        description:
          'Built a Python & Power BI analytics suite identifying high-risk retail customer segments with 84% recall.',
        technologies: ['Python', 'Pandas', 'Scikit-learn', 'Power BI'],
        repoUrl: 'https://github.com/rohan-d/retail-churn-suite',
      },
    ],
    certifications: [
      {
        id: 'cert-003-1',
        name: 'Microsoft Power BI Data Analyst Associate',
        organization: 'Microsoft',
        issueDate: '2026-10-19',
        attachmentName: 'PL300_Rohan_Deshpande.pdf',
      },
    ],
    experience: [],
    resume: {
      fileName: 'Rohan_Deshpande_DataAnalyst.pdf',
      fileType: 'PDF',
      fileSizeKb: 286,
      lastUpdated: '2026-12-04',
      uploadedBy: 'Student',
      version: 1,
      usedInApplicationsCount: 2,
      summary: 'Data Analyst proficient in Python, SQL, Power BI, and statistical forecasting.',
    },
    resumeHistory: [
      {
        id: 'rh-003-1',
        version: 1,
        fileName: 'Rohan_Deshpande_DataAnalyst.pdf',
        fileType: 'PDF',
        fileSizeKb: 286,
        uploadedDate: '2026-12-04',
        uploadedBy: 'Student',
        usedInApplicationsCount: 2,
        note: 'Uploaded prior to Capgemini campus shortlisting.',
      },
    ],
  },
  {
    id: 'stu-004',
    studentId: 'TK-2026-0478',
    firstName: 'Priya',
    middleName: '',
    lastName: 'Nair',
    fullName: 'Priya Nair',
    initials: 'PN',
    avatarTint: 'bg-amber-50 text-amber-700',
    dob: '2003-02-19',
    gender: 'Female',
    email: 'priya.nair@technokraft.edu.in',
    mobile: '9890123478',
    alternateMobile: '',
    address: '804, Indiranagar 100ft Road',
    city: 'Bengaluru',
    state: 'Karnataka',
    pinCode: '560038',
    country: 'India',
    course: 'UI/UX & Frontend Engineering',
    batch: 'Batch C (2026)',
    enrollmentDate: '2026-08-01',
    completionDate: '2027-01-15',
    qualification: 'B.Des Interaction Design',
    college: 'PES University',
    accountStatus: 'Active',
    verificationStatus: 'Under Review',
    registrationSource: 'Self Registration',
    registrationDate: '2026-11-30',
    accountActivated: true,
    submittedDocuments: [
      {
        id: 'doc-004-1',
        name: 'Passport_ID_PriyaNair.pdf',
        category: 'Identity Proof',
        fileType: 'PDF',
        fileSizeKb: 495,
        uploadedDate: '2026-11-30',
        status: 'Verified',
      },
      {
        id: 'doc-004-2',
        name: 'PES_Provisional_Transcript.pdf',
        category: 'Academic Transcript',
        fileType: 'PDF',
        fileSizeKb: 720,
        uploadedDate: '2026-12-01',
        status: 'Needs Update',
      },
    ],
    verificationHistory: [
      {
        id: 'vh-004-1',
        date: '2026-12-02',
        actor: 'Kunal Patil',
        action: 'Requested Additional Information',
        status: 'Under Review',
        remarks: 'Requested signed university stamp on provisional semester 7 transcript.',
      },
    ],
    internalRemarks: 'Strong UI portfolio; awaiting stamped provisional marksheet.',
    requestedInfoNote: 'Please upload the university-stamped copy of Semester 7 marksheet.',
    education: [
      {
        id: 'edu-004-1',
        qualification: 'B.Des Interaction Design',
        institution: 'PES University',
        university: 'PES University Bengaluru',
        passingYear: '2026',
        score: '8.7 CGPA',
      },
    ],
    skills: {
      technical: ['Design Systems', 'WCAG Accessibility', 'Interactive Prototyping', 'Responsive CSS'],
      languages: ['HTML5', 'CSS3', 'TypeScript', 'JavaScript'],
      frameworksAndTools: ['Figma', 'React', 'Tailwind CSS', 'Storybook', 'Framer'],
      other: ['Usability Testing', 'User Interviews'],
    },
    projects: [
      {
        id: 'proj-004-1',
        title: 'PulsePay Design System',
        description:
          'Crafted 42 accessible Figma and React UI primitives with automated contrast tokens for fintech checkouts.',
        technologies: ['Figma', 'React', 'Tailwind CSS', 'Storybook'],
        liveUrl: 'https://pulsepay-ds.example.com',
      },
    ],
    certifications: [],
    experience: [
      {
        id: 'exp-004-1',
        type: 'Internship',
        company: 'PixelCraft Studio',
        role: 'Product Design Intern',
        duration: 'Jan 2026 – Apr 2026',
        description: 'Redesigned onboarding funnel for mobile SaaS app, lifting completion by 19%.',
      },
    ],
    resume: {
      fileName: 'Priya_Nair_UIUX_Frontend.docx',
      fileType: 'DOCX',
      fileSizeKb: 248,
      lastUpdated: '2026-11-29',
      uploadedBy: 'Student',
      version: 1,
      usedInApplicationsCount: 1,
      summary: 'UI/UX Designer & React Frontend Engineer focused on accessible SaaS design systems.',
    },
    resumeHistory: [
      {
        id: 'rh-004-1',
        version: 1,
        fileName: 'Priya_Nair_UIUX_Frontend.docx',
        fileType: 'DOCX',
        fileSizeKb: 248,
        uploadedDate: '2026-11-29',
        uploadedBy: 'Student',
        usedInApplicationsCount: 1,
        note: 'Initial upload submitted for Razorpay Frontend Intern role.',
      },
    ],
  },
  {
    id: 'stu-005',
    studentId: 'TK-2026-0503',
    firstName: 'Kunal',
    middleName: 'Suresh',
    lastName: 'Joshi',
    fullName: 'Kunal Suresh Joshi',
    initials: 'KJ',
    avatarTint: 'bg-violet-50 text-violet-700',
    dob: '2002-06-21',
    gender: 'Male',
    email: 'kunal.joshi@technokraft.edu.in',
    mobile: '9822334455',
    alternateMobile: '9822334400',
    address: '502, Wakad Datta Mandir Road',
    city: 'Pune',
    state: 'Maharashtra',
    pinCode: '411057',
    country: 'India',
    course: 'Java Enterprise Development',
    batch: 'Batch A (2026)',
    enrollmentDate: '2026-07-02',
    completionDate: '2026-12-20',
    qualification: 'M.C.A. Computer Applications',
    college: 'VIT Pune',
    accountStatus: 'Active',
    verificationStatus: 'Verified',
    registrationSource: 'Campus Import',
    registrationDate: '2026-11-26',
    accountActivated: true,
    submittedDocuments: [
      {
        id: 'doc-005-1',
        name: 'Aadhaar_Kunal_Joshi.pdf',
        category: 'Identity Proof',
        fileType: 'PDF',
        fileSizeKb: 356,
        uploadedDate: '2026-11-26',
        status: 'Verified',
      },
      {
        id: 'doc-005-2',
        name: 'MCA_Transcript_VITPune.pdf',
        category: 'Academic Transcript',
        fileType: 'PDF',
        fileSizeKb: 640,
        uploadedDate: '2026-11-26',
        status: 'Verified',
      },
    ],
    verificationHistory: [
      {
        id: 'vh-005-1',
        date: '2026-11-27',
        actor: 'Kunal Patil',
        action: 'Verification Approved',
        status: 'Verified',
        remarks: 'MCA transcripts and institute enrollment verified.',
      },
    ],
    internalRemarks: 'Selected by TCS Digital in Backend Java track.',
    education: [
      {
        id: 'edu-005-1',
        qualification: 'M.C.A. Computer Applications',
        institution: 'Vishwakarma Institute of Technology',
        university: 'Savitribai Phule Pune University',
        passingYear: '2026',
        score: '8.8 CGPA',
      },
    ],
    skills: {
      technical: ['Microservices', 'Distributed Caching', 'SQL Tuning', 'OAuth2 Security'],
      languages: ['Java', 'SQL', 'TypeScript'],
      frameworksAndTools: ['Spring Boot', 'Hibernate', 'Kafka', 'Redis', 'MySQL', 'Maven'],
      other: ['System Documentation', 'Peer Mentoring'],
    },
    projects: [
      {
        id: 'proj-005-1',
        title: 'LedgerCore Microservices Engine',
        description:
          'Event-driven Java Spring Boot payment ledger with idempotent Kafka consumers and audit trail exports.',
        technologies: ['Java 21', 'Spring Boot', 'Apache Kafka', 'PostgreSQL'],
        repoUrl: 'https://github.com/kunal-j/ledgercore-engine',
      },
    ],
    certifications: [
      {
        id: 'cert-005-1',
        name: 'Oracle Certified Professional: Java SE 17 Developer',
        organization: 'Oracle',
        issueDate: '2026-08-24',
        attachmentName: 'OCP_Java17_KunalJoshi.pdf',
      },
    ],
    experience: [
      {
        id: 'exp-005-1',
        type: 'Work Experience',
        company: 'FinEdge Systems',
        role: 'Junior Java Associate',
        duration: 'Jul 2025 – May 2026',
        description: 'Maintained Spring Boot reconciliation APIs serving 40k daily partner transactions.',
      },
    ],
    resume: {
      fileName: 'Kunal_Joshi_JavaBackend_v3.pdf',
      fileType: 'PDF',
      fileSizeKb: 388,
      lastUpdated: '2026-12-05',
      uploadedBy: 'Student',
      version: 3,
      usedInApplicationsCount: 5,
      summary: 'Java Spring Boot Backend Developer with production FinTech API experience and OCP certification.',
    },
    resumeHistory: [
      {
        id: 'rh-005-3',
        version: 3,
        fileName: 'Kunal_Joshi_JavaBackend_v3.pdf',
        fileType: 'PDF',
        fileSizeKb: 388,
        uploadedDate: '2026-12-05',
        uploadedBy: 'Student',
        usedInApplicationsCount: 5,
        note: 'Latest resume with Kafka throughput benchmarks.',
      },
      {
        id: 'rh-005-2',
        version: 2,
        fileName: 'Kunal_Joshi_JavaBackend_v2.pdf',
        fileType: 'PDF',
        fileSizeKb: 355,
        uploadedDate: '2026-11-04',
        uploadedBy: 'Admin',
        usedInApplicationsCount: 3,
        note: 'Formatting polished during placement cell review.',
      },
    ],
  },
  {
    id: 'stu-006',
    studentId: 'TK-2026-0519',
    firstName: 'Ananya',
    middleName: '',
    lastName: 'Verma',
    fullName: 'Ananya Verma',
    initials: 'AV',
    avatarTint: 'bg-cyan-50 text-cyan-700',
    dob: '2003-09-12',
    gender: 'Female',
    email: 'ananya.verma@technokraft.edu.in',
    mobile: '9911223344',
    alternateMobile: '',
    address: '309, Madhapur Hi-Tech City',
    city: 'Hyderabad',
    state: 'Telangana',
    pinCode: '500081',
    country: 'India',
    course: 'Full-Stack Web Development',
    batch: 'Batch B (2026)',
    enrollmentDate: '2026-08-05',
    completionDate: '2027-01-10',
    qualification: 'B.Tech Computer Science',
    college: 'JNTU Hyderabad',
    accountStatus: 'Active',
    verificationStatus: 'Pending',
    registrationSource: 'Self Registration',
    registrationDate: '2026-12-06',
    accountActivated: true,
    submittedDocuments: [
      {
        id: 'doc-006-1',
        name: 'Aadhaar_AnanyaVerma.pdf',
        category: 'Identity Proof',
        fileType: 'PDF',
        fileSizeKb: 410,
        uploadedDate: '2026-12-06',
        status: 'Submitted',
      },
    ],
    verificationHistory: [],
    internalRemarks: 'Newly registered; needs resume upload before December drives.',
    education: [
      {
        id: 'edu-006-1',
        qualification: 'B.Tech Computer Science',
        institution: 'JNTU College of Engineering',
        university: 'JNTU Hyderabad',
        passingYear: '2026',
        score: '8.2 CGPA',
      },
    ],
    skills: {
      technical: ['Responsive Web Design', 'REST Integration'],
      languages: ['JavaScript', 'Python', 'HTML/CSS'],
      frameworksAndTools: ['React', 'Tailwind CSS', 'Git'],
      other: ['Team Collaboration'],
    },
    projects: [],
    certifications: [],
    experience: [],
    resume: null,
    resumeHistory: [],
  },
  {
    id: 'stu-007',
    studentId: 'TK-2026-0364',
    firstName: 'Siddharth',
    middleName: 'Prakash',
    lastName: 'More',
    fullName: 'Siddharth Prakash More',
    initials: 'SM',
    avatarTint: 'bg-rose-50 text-rose-700',
    dob: '2001-12-03',
    gender: 'Male',
    email: 'siddharth.more@technokraft.edu.in',
    mobile: '9850778899',
    alternateMobile: '',
    address: '12, Viman Nagar, Symbiosis Road',
    city: 'Pune',
    state: 'Maharashtra',
    pinCode: '411014',
    country: 'India',
    course: 'QA & Test Automation',
    batch: 'Batch A (2026)',
    enrollmentDate: '2026-07-01',
    completionDate: '2026-12-15',
    qualification: 'B.E. Electronics & Telecom',
    college: 'D.Y. Patil College of Engineering',
    accountStatus: 'Inactive',
    verificationStatus: 'Verified',
    registrationSource: 'Campus Import',
    registrationDate: '2026-11-12',
    accountActivated: false,
    submittedDocuments: [
      {
        id: 'doc-007-1',
        name: 'Aadhaar_Siddharth_More.pdf',
        category: 'Identity Proof',
        fileType: 'PDF',
        fileSizeKb: 365,
        uploadedDate: '2026-11-12',
        status: 'Verified',
      },
      {
        id: 'doc-007-2',
        name: 'BE_ENTC_Marksheet.pdf',
        category: 'Academic Transcript',
        fileType: 'PDF',
        fileSizeKb: 590,
        uploadedDate: '2026-11-12',
        status: 'Verified',
      },
    ],
    verificationHistory: [
      {
        id: 'vh-007-1',
        date: '2026-11-14',
        actor: 'Kunal Patil',
        action: 'Verification Approved',
        status: 'Verified',
        remarks: 'Verified documents; student later paused placement account for personal leave.',
      },
    ],
    internalRemarks: 'Account temporarily deactivated at student request (medical leave); verification remains valid.',
    education: [
      {
        id: 'edu-007-1',
        qualification: 'B.E. Electronics & Telecom',
        institution: 'D.Y. Patil College of Engineering',
        university: 'Savitribai Phule Pune University',
        passingYear: '2025',
        score: '7.9 CGPA',
      },
    ],
    skills: {
      technical: ['E2E Test Automation', 'API Contract Testing', 'Regression Suites'],
      languages: ['Java', 'TypeScript', 'SQL'],
      frameworksAndTools: ['Playwright', 'Selenium', 'Postman', 'Jenkins', 'TestNG'],
      other: ['Defect Triage', 'QA Sign-Off Reports'],
    },
    projects: [
      {
        id: 'proj-007-1',
        title: 'OmniCart Automated QA Harness',
        description:
          'Playwright + Jenkins cross-browser checkout regression suite covering 120 test cases with HTML trace artifacts.',
        technologies: ['Playwright', 'TypeScript', 'Jenkins'],
      },
    ],
    certifications: [
      {
        id: 'cert-007-1',
        name: 'ISTQB Certified Tester Foundation Level',
        organization: 'ISTQB',
        issueDate: '2026-09-05',
        attachmentName: 'ISTQB_CTFL_Siddharth.pdf',
      },
    ],
    experience: [],
    resume: {
      fileName: 'Siddharth_More_SDET_Resume.pdf',
      fileType: 'PDF',
      fileSizeKb: 318,
      lastUpdated: '2026-11-15',
      uploadedBy: 'Student',
      version: 1,
      usedInApplicationsCount: 2,
      summary: 'QA Automation Engineer focused on Playwright, Selenium, and API testing pipelines.',
    },
    resumeHistory: [
      {
        id: 'rh-007-1',
        version: 1,
        fileName: 'Siddharth_More_SDET_Resume.pdf',
        fileType: 'PDF',
        fileSizeKb: 318,
        uploadedDate: '2026-11-15',
        uploadedBy: 'Student',
        usedInApplicationsCount: 2,
        note: 'Submitted for Tech Mahindra SDET Associate drive.',
      },
    ],
  },
  {
    id: 'stu-008',
    studentId: 'TK-2026-0428',
    firstName: 'Tanvi',
    middleName: 'Anand',
    lastName: 'Gokhale',
    fullName: 'Tanvi Anand Gokhale',
    initials: 'TG',
    avatarTint: 'bg-indigo-50 text-indigo-700',
    dob: '2003-01-25',
    gender: 'Female',
    email: 'tanvi.gokhale@technokraft.edu.in',
    mobile: '9823009182',
    alternateMobile: '',
    address: '7, Deccan Gymkhana, Prabhat Road',
    city: 'Pune',
    state: 'Maharashtra',
    pinCode: '411004',
    country: 'India',
    course: 'Full-Stack Web Development',
    batch: 'Batch A (2026)',
    enrollmentDate: '2026-07-03',
    completionDate: '2026-12-20',
    qualification: 'B.E. Information Technology',
    college: 'Cummins College of Engineering',
    accountStatus: 'Active',
    verificationStatus: 'Verified',
    registrationSource: 'Campus Import',
    registrationDate: '2026-11-18',
    accountActivated: true,
    submittedDocuments: [
      {
        id: 'doc-008-1',
        name: 'Aadhaar_Tanvi_Gokhale.pdf',
        category: 'Identity Proof',
        fileType: 'PDF',
        fileSizeKb: 330,
        uploadedDate: '2026-11-18',
        status: 'Verified',
      },
      {
        id: 'doc-008-2',
        name: 'Cummins_Transcript_Sem7.pdf',
        category: 'Academic Transcript',
        fileType: 'PDF',
        fileSizeKb: 510,
        uploadedDate: '2026-11-18',
        status: 'Verified',
      },
    ],
    verificationHistory: [
      {
        id: 'vh-008-1',
        date: '2026-11-19',
        actor: 'Kunal Patil',
        action: 'Verification Approved',
        status: 'Verified',
        remarks: 'Verified identity and CGPA eligibility.',
      },
    ],
    internalRemarks: 'Shortlisted by KPMG Global for Technology Analyst role.',
    education: [
      {
        id: 'edu-008-1',
        qualification: 'B.E. Information Technology',
        institution: 'Cummins College of Engineering for Women',
        university: 'Savitribai Phule Pune University',
        passingYear: '2026',
        score: '9.0 CGPA',
      },
    ],
    skills: {
      technical: ['Full-Stack Architecture', 'GraphQL APIs', 'Unit Testing'],
      languages: ['TypeScript', 'JavaScript', 'Python', 'SQL'],
      frameworksAndTools: ['React', 'Next.js', 'Node.js', 'Prisma', 'Docker'],
      other: ['Client Presentations', 'Technical Writing'],
    },
    projects: [
      {
        id: 'proj-008-1',
        title: 'MedSlot Appointment Hub',
        description:
          'Clinic scheduling platform with automated slot conflict prevention and SMS reminders.',
        technologies: ['React', 'Node.js', 'PostgreSQL', 'Tailwind CSS'],
        liveUrl: 'https://medslot.example.com',
      },
    ],
    certifications: [
      {
        id: 'cert-008-1',
        name: 'Meta Front-End Developer Professional Certificate',
        organization: 'Meta',
        issueDate: '2026-07-18',
        attachmentName: 'Meta_Frontend_Tanvi.pdf',
      },
    ],
    experience: [
      {
        id: 'exp-008-1',
        type: 'Internship',
        company: 'BrightByte Technologies',
        role: 'Web Developer Intern',
        duration: 'May 2026 – Jul 2026',
        description: 'Built internal onboarding checklists and improved Lighthouse accessibility score to 98.',
      },
    ],
    resume: {
      fileName: 'Tanvi_Gokhale_SoftwareEngineer.pdf',
      fileType: 'PDF',
      fileSizeKb: 364,
      lastUpdated: '2026-12-02',
      uploadedBy: 'Student',
      version: 2,
      usedInApplicationsCount: 3,
      summary: 'Full-Stack Developer with strong React/TypeScript fundamentals and KPMG shortlisting.',
    },
    resumeHistory: [
      {
        id: 'rh-008-2',
        version: 2,
        fileName: 'Tanvi_Gokhale_SoftwareEngineer.pdf',
        fileType: 'PDF',
        fileSizeKb: 364,
        uploadedDate: '2026-12-02',
        uploadedBy: 'Student',
        usedInApplicationsCount: 3,
        note: 'Refined internship outcomes for KPMG drive.',
      },
      {
        id: 'rh-008-1',
        version: 1,
        fileName: 'Tanvi_Gokhale_Resume_Draft.pdf',
        fileType: 'PDF',
        fileSizeKb: 301,
        uploadedDate: '2026-10-10',
        uploadedBy: 'Student',
        usedInApplicationsCount: 1,
        note: 'Initial cohort resume.',
      },
    ],
  },
  {
    id: 'stu-009',
    studentId: 'TK-2026-0495',
    firstName: 'Aditya',
    middleName: 'Sanjay',
    lastName: 'Chavan',
    fullName: 'Aditya Sanjay Chavan',
    initials: 'AC',
    avatarTint: 'bg-blue-50 text-blue-700',
    dob: '2002-10-11',
    gender: 'Male',
    email: 'aditya.chavan@technokraft.edu.in',
    mobile: '9881239876',
    alternateMobile: '',
    address: '45, Aundh ITI Road',
    city: 'Pune',
    state: 'Maharashtra',
    pinCode: '411007',
    country: 'India',
    course: 'Java Enterprise Development',
    batch: 'Batch B (2026)',
    enrollmentDate: '2026-07-12',
    completionDate: '2026-12-28',
    qualification: 'B.E. Computer Science',
    college: 'Sinhgad College of Engineering',
    accountStatus: 'Inactive',
    verificationStatus: 'Rejected',
    registrationSource: 'Self Registration',
    registrationDate: '2026-11-24',
    accountActivated: false,
    submittedDocuments: [
      {
        id: 'doc-009-1',
        name: 'ID_Scan_Blurry.jpg',
        category: 'Identity Proof',
        fileType: 'JPG',
        fileSizeKb: 145,
        uploadedDate: '2026-11-24',
        status: 'Needs Update',
      },
    ],
    verificationHistory: [
      {
        id: 'vh-009-1',
        date: '2026-11-25',
        actor: 'Kunal Patil',
        action: 'Verification Rejected',
        status: 'Rejected',
        remarks: 'Uploaded ID card scan was unreadable and academic marksheet was missing.',
      },
    ],
    internalRemarks: 'Notified student to re-upload clear government ID and semester marksheets.',
    rejectionReason: 'Uploaded ID card scan was unreadable and academic marksheet was missing.',
    education: [
      {
        id: 'edu-009-1',
        qualification: 'B.E. Computer Science',
        institution: 'Sinhgad College of Engineering',
        university: 'Savitribai Phule Pune University',
        passingYear: '2026',
        score: '7.6 CGPA',
      },
    ],
    skills: {
      technical: ['Object-Oriented Programming', 'JDBC', 'REST APIs'],
      languages: ['Java', 'SQL'],
      frameworksAndTools: ['Spring Boot', 'MySQL', 'Git'],
      other: [],
    },
    projects: [],
    certifications: [],
    experience: [],
    resume: null,
    resumeHistory: [],
  },
  {
    id: 'stu-010',
    studentId: 'TK-2026-0511',
    firstName: 'Meghna',
    middleName: '',
    lastName: 'Iyer',
    fullName: 'Meghna Iyer',
    initials: 'MI',
    avatarTint: 'bg-emerald-50 text-emerald-700',
    dob: '2003-05-07',
    gender: 'Female',
    email: 'meghna.iyer@technokraft.edu.in',
    mobile: '9845112290',
    alternateMobile: '',
    address: '18, Koramangala 4th Block',
    city: 'Bengaluru',
    state: 'Karnataka',
    pinCode: '560034',
    country: 'India',
    course: 'Data Analytics & Python',
    batch: 'Batch C (2026)',
    enrollmentDate: '2026-08-10',
    completionDate: '2027-01-20',
    qualification: 'B.Tech Data Science',
    college: 'RV College of Engineering',
    accountStatus: 'Active',
    verificationStatus: 'Under Review',
    registrationSource: 'Batch Referral',
    registrationDate: '2026-12-03',
    accountActivated: true,
    submittedDocuments: [
      {
        id: 'doc-010-1',
        name: 'Aadhaar_Meghna_Iyer.pdf',
        category: 'Identity Proof',
        fileType: 'PDF',
        fileSizeKb: 390,
        uploadedDate: '2026-12-03',
        status: 'Verified',
      },
      {
        id: 'doc-010-2',
        name: 'RVCE_Transcript_2026.pdf',
        category: 'Academic Transcript',
        fileType: 'PDF',
        fileSizeKb: 620,
        uploadedDate: '2026-12-03',
        status: 'Submitted',
      },
    ],
    verificationHistory: [
      {
        id: 'vh-010-1',
        date: '2026-12-04',
        actor: 'Kunal Patil',
        action: 'Moved to Under Review',
        status: 'Under Review',
        remarks: 'Identity verified; confirming elective credits on RVCE transcript.',
      },
    ],
    internalRemarks: 'Strong Python & SQL assessment scores (94/100).',
    education: [
      {
        id: 'edu-010-1',
        qualification: 'B.Tech Data Science',
        institution: 'RV College of Engineering',
        university: 'VTU Belagavi',
        passingYear: '2026',
        score: '9.2 CGPA',
      },
    ],
    skills: {
      technical: ['Machine Learning', 'SQL Window Functions', 'Forecasting'],
      languages: ['Python', 'SQL', 'R'],
      frameworksAndTools: ['Pandas', 'Scikit-learn', 'BigQuery', 'Tableau'],
      other: ['Data Storytelling'],
    },
    projects: [
      {
        id: 'proj-010-1',
        title: 'Supply Chain Lead-Time Predictor',
        description:
          'Gradient boosted forecasting model predicting vendor delivery delays with 11% lower MAE than baseline.',
        technologies: ['Python', 'XGBoost', 'SQL', 'Tableau'],
      },
    ],
    certifications: [
      {
        id: 'cert-010-1',
        name: 'Google Data Analytics Professional Certificate',
        organization: 'Google',
        issueDate: '2026-08-14',
        attachmentName: 'Google_DA_Meghna.pdf',
      },
    ],
    experience: [],
    resume: {
      fileName: 'Meghna_Iyer_Analytics_2026.pdf',
      fileType: 'PDF',
      fileSizeKb: 309,
      lastUpdated: '2026-12-05',
      uploadedBy: 'Student',
      version: 1,
      usedInApplicationsCount: 1,
      summary: 'Data Science graduate specializing in Python forecasting, BigQuery SQL, and Tableau dashboards.',
    },
    resumeHistory: [
      {
        id: 'rh-010-1',
        version: 1,
        fileName: 'Meghna_Iyer_Analytics_2026.pdf',
        fileType: 'PDF',
        fileSizeKb: 309,
        uploadedDate: '2026-12-05',
        uploadedBy: 'Student',
        usedInApplicationsCount: 1,
        note: 'Uploaded for winter analytics drive.',
      },
    ],
  },
  {
    id: 'stu-011',
    studentId: 'TK-2026-0522',
    firstName: 'Devansh',
    middleName: 'Nitin',
    lastName: 'Shah',
    fullName: 'Devansh Nitin Shah',
    initials: 'DS',
    avatarTint: 'bg-amber-50 text-amber-700',
    dob: '2003-07-30',
    gender: 'Male',
    email: 'devansh.shah@technokraft.edu.in',
    mobile: '9825667711',
    alternateMobile: '',
    address: '302, Satellite Cross Road',
    city: 'Ahmedabad',
    state: 'Gujarat',
    pinCode: '380015',
    country: 'India',
    course: 'Cloud & DevOps Engineering',
    batch: 'Batch C (2026)',
    enrollmentDate: '2026-08-12',
    completionDate: '2027-01-25',
    qualification: 'B.Tech Computer Engineering',
    college: 'Nirma University',
    accountStatus: 'Active',
    verificationStatus: 'Pending',
    registrationSource: 'Admin Portal',
    registrationDate: '2026-12-06',
    accountActivated: true,
    submittedDocuments: [
      {
        id: 'doc-011-1',
        name: 'Passport_Devansh_Shah.pdf',
        category: 'Identity Proof',
        fileType: 'PDF',
        fileSizeKb: 445,
        uploadedDate: '2026-12-06',
        status: 'Submitted',
      },
      {
        id: 'doc-011-2',
        name: 'Nirma_Sem6_Transcript.pdf',
        category: 'Academic Transcript',
        fileType: 'PDF',
        fileSizeKb: 530,
        uploadedDate: '2026-12-06',
        status: 'Submitted',
      },
    ],
    verificationHistory: [],
    internalRemarks: 'Added by placement office during Batch C onboarding.',
    education: [
      {
        id: 'edu-011-1',
        qualification: 'B.Tech Computer Engineering',
        institution: 'Institute of Technology, Nirma University',
        university: 'Nirma University',
        passingYear: '2026',
        score: '8.5 CGPA',
      },
    ],
    skills: {
      technical: ['Linux Networking', 'Docker Compose', 'CI/CD'],
      languages: ['Python', 'Bash'],
      frameworksAndTools: ['AWS', 'Docker', 'GitHub Actions', 'Nginx'],
      other: ['Documentation'],
    },
    projects: [
      {
        id: 'proj-011-1',
        title: 'Containerized Log Aggregator',
        description: 'Dockerized ELK stack ingesting simulated microservice logs with automated index rotation.',
        technologies: ['Docker', 'Elasticsearch', 'Kibana', 'Bash'],
      },
    ],
    certifications: [],
    experience: [],
    resume: null,
    resumeHistory: [],
  },
  {
    id: 'stu-012',
    studentId: 'TK-2026-0404',
    firstName: 'Ritika',
    middleName: '',
    lastName: 'Bansal',
    fullName: 'Ritika Bansal',
    initials: 'RB',
    avatarTint: 'bg-violet-50 text-violet-700',
    dob: '2002-03-17',
    gender: 'Female',
    email: 'ritika.bansal@technokraft.edu.in',
    mobile: '9811445566',
    alternateMobile: '',
    address: 'B-18, Sector 62',
    city: 'Noida',
    state: 'Uttar Pradesh',
    pinCode: '201309',
    country: 'India',
    course: 'UI/UX & Frontend Engineering',
    batch: 'Batch B (2026)',
    enrollmentDate: '2026-07-10',
    completionDate: '2026-12-22',
    qualification: 'B.Tech Information Technology',
    college: 'JIIT Noida',
    accountStatus: 'Inactive',
    verificationStatus: 'Pending',
    registrationSource: 'Self Registration',
    registrationDate: '2026-11-10',
    accountActivated: false,
    submittedDocuments: [
      {
        id: 'doc-012-1',
        name: 'Aadhaar_Ritika_Bansal.pdf',
        category: 'Identity Proof',
        fileType: 'PDF',
        fileSizeKb: 372,
        uploadedDate: '2026-11-10',
        status: 'Submitted',
      },
    ],
    verificationHistory: [],
    internalRemarks: 'Account not activated yet; follow up during Batch B check-in.',
    education: [
      {
        id: 'edu-012-1',
        qualification: 'B.Tech Information Technology',
        institution: 'Jaypee Institute of Information Technology',
        university: 'JIIT Noida',
        passingYear: '2026',
        score: '8.1 CGPA',
      },
    ],
    skills: {
      technical: ['Wireframing', 'Component Libraries'],
      languages: ['HTML', 'CSS', 'JavaScript'],
      frameworksAndTools: ['Figma', 'React', 'Tailwind CSS'],
      other: ['Visual QA'],
    },
    projects: [],
    certifications: [],
    experience: [],
    resume: {
      fileName: 'Ritika_Bansal_Frontend_CV.doc',
      fileType: 'DOC',
      fileSizeKb: 274,
      lastUpdated: '2026-11-11',
      uploadedBy: 'Student',
      version: 1,
      usedInApplicationsCount: 0,
      summary: 'Frontend and UI/UX trainee specializing in Figma prototyping and responsive React interfaces.',
    },
    resumeHistory: [
      {
        id: 'rh-012-1',
        version: 1,
        fileName: 'Ritika_Bansal_Frontend_CV.doc',
        fileType: 'DOC',
        fileSizeKb: 274,
        uploadedDate: '2026-11-11',
        uploadedBy: 'Student',
        usedInApplicationsCount: 0,
        note: 'Initial Word document upload; recommended PDF conversion.',
      },
    ],
  },
];
