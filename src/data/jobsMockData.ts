export type JobType = 'Full-time' | 'Internship' | 'Part-time' | 'Contract';
export type WorkMode = 'On-site' | 'Hybrid' | 'Remote';
export type ExperienceLevel = 'Fresher' | '0–1 years' | '1–2 years';
export type SalaryBand = 'Up to 6 LPA' | '6–9 LPA' | '9+ LPA' | 'Stipend';
export type EducationOption = 'B.Tech / B.E.' | 'MCA' | 'B.Sc CS' | 'Any Tech Graduate';
export type DeadlineOption = 'All' | 'Within 7 days' | 'Within 14 days' | 'Open Only';
export type JobSortOption = 'newest' | 'deadline' | 'salary-high';

export interface JobListing {
  id: string;
  company: string;
  companyInitials: string;
  companyTint: string;
  companyLogoUrl?: string;
  companyAbout: string;
  companyWebsite?: string;
  companyIndustry?: string;
  companySize?: string;
  companyType?: string;
  companyYearEstablished?: string;
  companyFullAddress?: string;
  designation: string;
  location: string;
  employmentType: JobType;
  workMode: WorkMode;
  salaryPackage: string;
  salaryBand: SalaryBand;
  salarySortValue: number;
  experienceRequired: ExperienceLevel;
  skills: string[];
  educationRequired: EducationOption[];
  educationLabel: string;
  postedDate: string;
  postedOrder: number;
  deadline: string;
  deadlineIso: string;
  daysUntilDeadline: number;
  isNew: boolean;
  isOpen: boolean;
  eligible: boolean;
  ineligibleReason?: string;
  description: string;
  responsibilities: string[];
  eligibilityCriteria: string[];
  selectionProcess: string[];
}

export const JOB_FILTER_OPTIONS = {
  jobTypes: ['Full-time', 'Internship', 'Part-time', 'Contract'] as JobType[],
  workModes: ['On-site', 'Hybrid', 'Remote'] as WorkMode[],
  locations: ['Bengaluru', 'Pune', 'Hyderabad', 'Mumbai', 'Chennai'] as string[],
  experienceLevels: ['Fresher', '0–1 years', '1–2 years'] as ExperienceLevel[],
  salaryBands: ['Up to 6 LPA', '6–9 LPA', '9+ LPA', 'Stipend'] as SalaryBand[],
  skills: [
    'Java',
    'Spring Boot',
    'React',
    'TypeScript',
    'Python',
    'Node.js',
    'PostgreSQL',
    'MySQL',
    'Docker',
    'REST APIs',
  ] as string[],
  educations: ['B.Tech / B.E.', 'MCA', 'B.Sc CS', 'Any Tech Graduate'] as EducationOption[],
  deadlines: ['All', 'Within 7 days', 'Within 14 days', 'Open Only'] as DeadlineOption[],
};

export const JOBS_CATALOG: JobListing[] = [
  {
    id: 'job-java-dev',
    company: 'TechNova',
    companyInitials: 'TN',
    companyTint: 'bg-indigo-50 text-indigo-700 border-indigo-100',
    companyAbout:
      'TechNova builds cloud-native fintech infrastructure powering payments and settlement systems for 120+ enterprise banks.',
    companyWebsite: 'https://technova.example.com',
    designation: 'Java Developer',
    location: 'Bengaluru',
    employmentType: 'Full-time',
    workMode: 'Hybrid',
    salaryPackage: '7.5 – 9.5 LPA',
    salaryBand: '6–9 LPA',
    salarySortValue: 9.5,
    experienceRequired: '0–1 years',
    skills: ['Java', 'Spring Boot', 'MySQL', 'REST APIs'],
    educationRequired: ['B.Tech / B.E.', 'MCA'],
    educationLabel: 'B.Tech / B.E. or MCA (CS / IT)',
    postedDate: 'Dec 03, 2026',
    postedOrder: 8,
    deadline: 'Dec 18, 2026',
    deadlineIso: '2026-12-18',
    daysUntilDeadline: 14,
    isNew: true,
    isOpen: true,
    eligible: true,
    description:
      'Join our Core Banking Services team to design, implement, and test resilient Java microservices handling high-throughput financial transactions.',
    responsibilities: [
      'Develop clean, modular REST APIs using Java 17 and Spring Boot.',
      'Write unit and integration tests with JUnit and Mockito.',
      'Collaborate with senior engineers on database schema design and SQL query tuning.',
      'Participate in agile sprint ceremonies and peer code reviews.',
    ],
    eligibilityCriteria: [
      'Minimum 7.0 CGPA or 70% aggregate across degree.',
      'No active academic backlogs at the time of application.',
      'Completed TechnoKraft Java specialization track.',
    ],
    selectionProcess: [
      'Online Java & SQL Coding Assessment (60 mins)',
      'Technical Interview Round 1 (Core Java & Spring Boot)',
      'System Fundamentals & HR Discussion',
    ],
  },
  {
    id: 'job-fs-java',
    company: 'CodeBridge',
    companyInitials: 'CB',
    companyTint: 'bg-slate-100 text-slate-700 border-slate-200',
    companyAbout:
      'CodeBridge delivers SaaS supply-chain visibility and warehouse analytics platforms for logistics leaders across South Asia.',
    companyWebsite: 'https://codebridge.example.com',
    designation: 'Full Stack Java Developer',
    location: 'Bengaluru',
    employmentType: 'Full-time',
    workMode: 'On-site',
    salaryPackage: '8.0 – 10.5 LPA',
    salaryBand: '9+ LPA',
    salarySortValue: 10.5,
    experienceRequired: 'Fresher',
    skills: ['Java', 'Spring Boot', 'React', 'TypeScript', 'PostgreSQL'],
    educationRequired: ['B.Tech / B.E.', 'MCA'],
    educationLabel: 'B.Tech / B.E. / MCA',
    postedDate: 'Dec 04, 2026',
    postedOrder: 9,
    deadline: 'Dec 16, 2026',
    deadlineIso: '2026-12-16',
    daysUntilDeadline: 12,
    isNew: true,
    isOpen: true,
    eligible: true,
    description:
      'Build end-to-end product features spanning responsive React dashboards and Spring Boot backend services for our flagship logistics suite.',
    responsibilities: [
      'Implement reusable TypeScript & React UI components aligned with our design system.',
      'Build backend API endpoints and PostgreSQL persistence layers in Spring Boot.',
      'Debug production defects and improve client/server performance.',
      'Work closely with product managers to ship weekly customer releases.',
    ],
    eligibilityCriteria: [
      '2025 or 2026 graduating cohort with 7.0+ CGPA.',
      'Hands-on full-stack capstone project hosted on GitHub.',
      'Available to join in Bengaluru from January 2027.',
    ],
    selectionProcess: [
      'Full-Stack Take-Home Mini Assignment',
      'Live Code Walkthrough & Architecture Round',
      'Founder / Engineering Manager Interview',
    ],
  },
  {
    id: 'job-python-dev',
    company: 'BrightByte',
    companyInitials: 'BB',
    companyTint: 'bg-amber-50 text-amber-800 border-amber-100',
    companyAbout:
      'BrightByte develops AI-assisted analytics pipelines and automated reporting tools for retail and healthcare teams.',
    companyWebsite: 'https://brightbyte.example.com',
    designation: 'Python Developer',
    location: 'Pune',
    employmentType: 'Full-time',
    workMode: 'Remote',
    salaryPackage: '7.0 – 8.5 LPA',
    salaryBand: '6–9 LPA',
    salarySortValue: 8.5,
    experienceRequired: '0–1 years',
    skills: ['Python', 'PostgreSQL', 'REST APIs', 'Docker'],
    educationRequired: ['B.Tech / B.E.', 'B.Sc CS', 'MCA'],
    educationLabel: 'B.Tech / B.Sc CS / MCA',
    postedDate: 'Dec 02, 2026',
    postedOrder: 7,
    deadline: 'Dec 11, 2026',
    deadlineIso: '2026-12-11',
    daysUntilDeadline: 7,
    isNew: true,
    isOpen: true,
    eligible: true,
    description:
      'Design scalable Python services and ETL workflows using FastAPI and PostgreSQL to power real-time business intelligence dashboards.',
    responsibilities: [
      'Author maintainable Python services using FastAPI and SQLAlchemy.',
      'Optimize data ingestion pipelines and scheduled background workers.',
      'Containerize services with Docker and maintain CI quality gates.',
      'Document API contracts for frontend and analytics consumers.',
    ],
    eligibilityCriteria: [
      'Strong command of Python data structures and relational SQL.',
      '65% or equivalent CGPA across undergraduate studies.',
      'Comfortable collaborating in a remote-first engineering team.',
    ],
    selectionProcess: [
      'Python Algorithmic Screening (45 mins)',
      'Backend API Design Interview',
      'Culture & Career Alignment Conversation',
    ],
  },
  {
    id: 'job-backend-dev',
    company: 'NexaSoft',
    companyInitials: 'NS',
    companyTint: 'bg-sky-50 text-sky-700 border-sky-100',
    companyAbout:
      'NexaSoft engineers developer tooling and high-availability API gateways used by fast-growing SaaS teams globally.',
    companyWebsite: 'https://nexasoft.example.com',
    designation: 'Backend Developer',
    location: 'Hyderabad',
    employmentType: 'Full-time',
    workMode: 'Hybrid',
    salaryPackage: '9.0 – 12.0 LPA',
    salaryBand: '9+ LPA',
    salarySortValue: 12.0,
    experienceRequired: '1–2 years',
    skills: ['Node.js', 'Java', 'PostgreSQL', 'Docker', 'REST APIs'],
    educationRequired: ['B.Tech / B.E.', 'MCA'],
    educationLabel: 'B.Tech / B.E. / MCA',
    postedDate: 'Nov 30, 2026',
    postedOrder: 5,
    deadline: 'Dec 17, 2026',
    deadlineIso: '2026-12-17',
    daysUntilDeadline: 13,
    isNew: false,
    isOpen: true,
    eligible: true,
    description:
      'Architect and scale distributed backend services, webhook pipelines, and observability instrumentation for enterprise API workloads.',
    responsibilities: [
      'Build low-latency backend services in Node.js and Java.',
      'Design fault-tolerant database indexing and caching strategies.',
      'Implement structured logging, metrics, and automated regression tests.',
      'Pair with platform engineers on Docker deployment workflows.',
    ],
    eligibilityCriteria: [
      'Strong CS fundamentals in OS, networking, and databases.',
      'Prior internship or production project experience preferred.',
      '7.5+ CGPA or equivalent demonstrated engineering portfolio.',
    ],
    selectionProcess: [
      'Backend Coding & Debugging Challenge',
      'Technical Deep-Dive Interview',
      'Hiring Manager & Offer Round',
    ],
  },
  {
    id: 'job-frontend-dev',
    company: 'Veloce Labs',
    companyInitials: 'VL',
    companyTint: 'bg-indigo-50 text-indigo-700 border-indigo-100',
    companyAbout:
      'Veloce Labs crafts collaborative design-to-code workspaces and productivity applications for modern product teams.',
    companyWebsite: 'https://velocelabs.example.com',
    designation: 'Frontend Developer',
    location: 'Bengaluru',
    employmentType: 'Full-time',
    workMode: 'Remote',
    salaryPackage: '8.5 – 10.5 LPA',
    salaryBand: '9+ LPA',
    salarySortValue: 10.5,
    experienceRequired: 'Fresher',
    skills: ['React', 'TypeScript', 'REST APIs'],
    educationRequired: ['Any Tech Graduate', 'B.Tech / B.E.', 'B.Sc CS', 'MCA'],
    educationLabel: 'Any Tech Graduate (CS / IT / ECE)',
    postedDate: 'Dec 03, 2026',
    postedOrder: 8,
    deadline: 'Dec 10, 2026',
    deadlineIso: '2026-12-10',
    daysUntilDeadline: 6,
    isNew: true,
    isOpen: true,
    eligible: true,
    description:
      'Craft crisp, accessible, high-performance web applications in React and TypeScript with an obsession for micro-interactions and mobile responsiveness.',
    responsibilities: [
      'Translate Figma product specifications into modular React + TypeScript components.',
      'Ensure WCAG AA accessibility, keyboard navigation, and responsive layouts.',
      'Integrate client state with REST APIs and optimize Core Web Vitals.',
      'Collaborate directly with product designers during weekly design critiques.',
    ],
    eligibilityCriteria: [
      'Live portfolio or GitHub showcasing at least 2 React applications.',
      'Solid understanding of TypeScript, CSS layout, and modern browser APIs.',
      'Open to Cohort 2026 students with 6.5+ CGPA.',
    ],
    selectionProcess: [
      'UI Implementation Assessment (React + Tailwind)',
      'Frontend Architecture & Accessibility Interview',
      'Final Team Fit Discussion',
    ],
  },
  {
    id: 'job-swe-intern',
    company: 'CloudScale AI',
    companyInitials: 'CS',
    companyTint: 'bg-emerald-50 text-emerald-700 border-emerald-100',
    companyAbout:
      'CloudScale AI accelerates model evaluation and cloud orchestration for enterprise engineering teams.',
    companyWebsite: 'https://cloudscale.example.com',
    designation: 'Software Developer Intern',
    location: 'Pune',
    employmentType: 'Internship',
    workMode: 'Hybrid',
    salaryPackage: '₹35,000 / mo',
    salaryBand: 'Stipend',
    salarySortValue: 4.2,
    experienceRequired: 'Fresher',
    skills: ['Python', 'Java', 'React', 'REST APIs'],
    educationRequired: ['B.Tech / B.E.', 'MCA', 'B.Sc CS', 'Any Tech Graduate'],
    educationLabel: 'Final Year Students · Cohort 2026',
    postedDate: 'Dec 01, 2026',
    postedOrder: 6,
    deadline: 'Dec 09, 2026',
    deadlineIso: '2026-12-09',
    daysUntilDeadline: 5,
    isNew: false,
    isOpen: true,
    eligible: true,
    description:
      'A 6-month structured engineering internship with strong full-time conversion pathways (PPO), mentored by senior platform engineers.',
    responsibilities: [
      'Ship production features across internal developer dashboards and APIs.',
      'Write automated tests and assist with release verification.',
      'Shadow on-call engineering reviews and sprint planning.',
      'Present a final capstone engineering demo to leadership.',
    ],
    eligibilityCriteria: [
      'Enrolled in final year or Cohort 2026 training program.',
      'Available for a 6-month full-time internship starting Jan 2027.',
      'Strong coding foundations in Python or Java.',
    ],
    selectionProcess: [
      'Online Aptitude & Coding Test',
      'Pair Programming Session with Mentor',
      'HR & PPO Pathway Overview',
    ],
  },
  {
    id: 'job-qa-parttime',
    company: 'FinEdge Systems',
    companyInitials: 'FE',
    companyTint: 'bg-amber-50 text-amber-800 border-amber-100',
    companyAbout:
      'FinEdge Systems builds regulatory compliance and automated risk auditing platforms for financial institutions.',
    companyWebsite: 'https://finedge.example.com',
    designation: 'QA Automation Associate',
    location: 'Mumbai',
    employmentType: 'Part-time',
    workMode: 'Remote',
    salaryPackage: '4.5 – 6.0 LPA',
    salaryBand: 'Up to 6 LPA',
    salarySortValue: 6.0,
    experienceRequired: '0–1 years',
    skills: ['Java', 'REST APIs', 'MySQL'],
    educationRequired: ['B.Tech / B.E.', 'MCA'],
    educationLabel: 'B.Tech / B.E. / MCA (9.0+ CGPA)',
    postedDate: 'Nov 28, 2026',
    postedOrder: 4,
    deadline: 'Dec 19, 2026',
    deadlineIso: '2026-12-19',
    daysUntilDeadline: 15,
    isNew: false,
    isOpen: true,
    eligible: false,
    ineligibleReason: 'Requires 9.0+ CGPA (Your current academic record is 8.6 CGPA).',
    description:
      'Support release reliability through API test automation suites and structured regression validation for banking modules.',
    responsibilities: [
      'Author automated API and UI test suites in Java.',
      'Log reproducible defect reports with clear steps and network traces.',
      'Verify staging releases prior to scheduled production rollouts.',
    ],
    eligibilityCriteria: [
      'Minimum 9.0 CGPA required by employer audit policy.',
      'Familiarity with Java, SQL, and REST API testing.',
    ],
    selectionProcess: [
      'Automated Testing Quiz',
      'QA Technical Round',
    ],
  },
  {
    id: 'job-cloud-contract',
    company: 'Stratos Systems',
    companyInitials: 'SS',
    companyTint: 'bg-slate-100 text-slate-600 border-slate-200',
    companyAbout:
      'Stratos Systems manages hybrid cloud migrations and 24x7 infrastructure operations for global SaaS enterprises.',
    companyWebsite: 'https://stratos.example.com',
    designation: 'Junior Cloud Engineer',
    location: 'Chennai',
    employmentType: 'Contract',
    workMode: 'On-site',
    salaryPackage: '6.5 – 8.0 LPA',
    salaryBand: '6–9 LPA',
    salarySortValue: 8.0,
    experienceRequired: '1–2 years',
    skills: ['Python', 'Docker', 'PostgreSQL'],
    educationRequired: ['B.Tech / B.E.'],
    educationLabel: 'B.Tech / B.E.',
    postedDate: 'Nov 18, 2026',
    postedOrder: 2,
    deadline: 'Nov 30, 2026',
    deadlineIso: '2026-11-30',
    daysUntilDeadline: -4,
    isNew: false,
    isOpen: false,
    eligible: true,
    description:
      '12-month contract engineering role supporting containerized production workloads, automated monitoring, and Linux operations.',
    responsibilities: [
      'Maintain Docker container builds and CI/CD deployment scripts.',
      'Automate infrastructure health checks using Python.',
      'Assist senior SREs with database backup and recovery drills.',
    ],
    eligibilityCriteria: [
      'B.Tech / B.E. graduate with Linux & Docker knowledge.',
      'Willing to work on-site in Chennai.',
    ],
    selectionProcess: [
      'Linux & Scripting Assessment',
      'Infrastructure Operations Interview',
    ],
  },
];
