import { STUDENT_BATCHES, STUDENT_COURSES } from './adminStudentsMockData';

export type AdminJobStatus = 'Draft' | 'Published' | 'Paused' | 'Closed' | 'Expired';

export type JobEmploymentType =
  | 'Full-Time'
  | 'Part-Time'
  | 'Internship'
  | 'Contract'
  | 'Apprenticeship';

export type JobWorkMode = 'On-Site' | 'Remote' | 'Hybrid';

export type JobExperienceLevel = 'Fresher' | '0–1 Years' | '1–2 Years' | '2+ Years';

export type JobSalaryVisibility =
  | 'Show Salary'
  | 'Hide Salary'
  | 'Salary Negotiable'
  | 'Not Disclosed';

export type JobSalaryType = 'Annual CTC' | 'Monthly Stipend' | 'Fixed Package';

export type JobSalaryPeriod = 'Per Annum (LPA)' | 'Per Month (INR)';

export type JobVisibilityScope =
  | 'All Eligible Students'
  | 'Selected Courses'
  | 'Selected Batches';

export interface AdminJobRecord {
  id: string;
  jobCode: string;
  title: string;
  companyId: string;
  department: string;
  category: string;
  employmentType: JobEmploymentType;
  workMode: JobWorkMode;
  openPositions: number;
  location: string;
  summary: string;
  description: string;
  responsibilities: string[];
  requiredSkills: string[];
  preferredSkills: string[];
  requiredQualifications: string;
  educationalRequirements: string;
  experienceLevel: JobExperienceLevel;
  experienceRequirements: string;
  salaryType: JobSalaryType;
  salaryMin: string;
  salaryMax: string;
  salaryPeriod: JobSalaryPeriod;
  salaryVisibility: JobSalaryVisibility;
  benefits: string[];
  additionalCompensation: string;
  eligibleCourses: string[];
  eligibleBatches: string[];
  minimumQualification: string;
  minimumScore: string;
  maxBacklogs: string;
  additionalEligibilityInstructions: string;
  applicationStartDate: string; // YYYY-MM-DD
  applicationDeadline: string; // YYYY-MM-DD
  selectionProcess: string[];
  requiredDocuments: string[];
  applicationInstructions: string;
  applicationContact: string;
  externalApplicationUrl: string;
  status: AdminJobStatus;
  featured: boolean;
  visibility: JobVisibilityScope;
  applicationsEnabled: boolean;
  archived: boolean;
  applicationsCount: number;
  createdDate: string; // YYYY-MM-DD
  lastUpdated: string; // YYYY-MM-DD
  publishedDate: string; // YYYY-MM-DD or ''
  createdBy: string;
  expiryReason?: string;
}

export const JOB_EMPLOYMENT_TYPES: JobEmploymentType[] = [
  'Full-Time',
  'Part-Time',
  'Internship',
  'Contract',
  'Apprenticeship',
];

export const JOB_WORK_MODES: JobWorkMode[] = ['On-Site', 'Remote', 'Hybrid'];

export const JOB_STATUS_OPTIONS: AdminJobStatus[] = [
  'Draft',
  'Published',
  'Paused',
  'Closed',
  'Expired',
];

export const JOB_EXPERIENCE_LEVELS: JobExperienceLevel[] = [
  'Fresher',
  '0–1 Years',
  '1–2 Years',
  '2+ Years',
];

export const JOB_SALARY_VISIBILITY_OPTIONS: JobSalaryVisibility[] = [
  'Show Salary',
  'Hide Salary',
  'Salary Negotiable',
  'Not Disclosed',
];

export const JOB_SALARY_TYPES: JobSalaryType[] = [
  'Annual CTC',
  'Monthly Stipend',
  'Fixed Package',
];

export const JOB_SALARY_PERIODS: JobSalaryPeriod[] = [
  'Per Annum (LPA)',
  'Per Month (INR)',
];

export const JOB_VISIBILITY_SCOPES: JobVisibilityScope[] = [
  'All Eligible Students',
  'Selected Courses',
  'Selected Batches',
];

export const JOB_CATEGORY_OPTIONS: string[] = [
  'Software Engineering',
  'Frontend & UI Engineering',
  'Backend & APIs',
  'Cloud & DevOps',
  'Data & Analytics',
  'Quality Assurance & Testing',
  'Technology Advisory',
];

export const JOB_COURSE_OPTIONS: string[] = [...STUDENT_COURSES];
export const JOB_BATCH_OPTIONS: string[] = [...STUDENT_BATCHES];

export const SEEDED_ADMIN_JOBS: AdminJobRecord[] = [
  {
    id: 'job-301',
    jobCode: 'TK-JOB-2026-01',
    title: 'Associate Software Engineer',
    companyId: 'comp-101', // Infosys Finacle
    department: 'Core Banking Engineering',
    category: 'Software Engineering',
    employmentType: 'Full-Time',
    workMode: 'Hybrid',
    openPositions: 12,
    location: 'Pune, MH',
    summary:
      'Build scalable digital banking modules and API integrations for global financial institutions using Java, Spring Boot, and React.',
    description:
      'Join the Infosys Finacle product engineering group in Pune to design, develop, and maintain core banking microservices and customer-facing web portals. Selected graduates undergo a 6-week mentored onboarding program before joining agile product squads.',
    responsibilities: [
      'Develop clean, maintainable REST APIs using Java and Spring Boot.',
      'Build responsive frontend interfaces in React and TypeScript.',
      'Write unit and integration test suites to maintain high release quality.',
      'Participate in agile sprint ceremonies, code reviews, and defect triage.',
    ],
    requiredSkills: ['Java', 'Spring Boot', 'React', 'SQL', 'Git'],
    preferredSkills: ['Docker', 'TypeScript', 'Microservices'],
    requiredQualifications: 'B.E. / B.Tech / MCA / M.Sc. Computer Science',
    educationalRequirements: 'B.E. / B.Tech (CS/IT/EnTC) or MCA — 2025/2026 graduates',
    experienceLevel: 'Fresher',
    experienceRequirements: 'Freshers with strong project portfolio (0–1 years)',
    salaryType: 'Annual CTC',
    salaryMin: '6.5',
    salaryMax: '7.5',
    salaryPeriod: 'Per Annum (LPA)',
    salaryVisibility: 'Show Salary',
    benefits: ['Health Insurance', 'Hybrid Work Allowance', 'Certification Sponsorship'],
    additionalCompensation: 'Performance bonus up to 10% annually + relocation assistance.',
    eligibleCourses: ['Full-Stack Web Development', 'Java Enterprise Development'],
    eligibleBatches: ['Batch A (2026)', 'Batch B (2026)'],
    minimumQualification: 'B.E. / B.Tech / MCA',
    minimumScore: '7.0 CGPA or 65%',
    maxBacklogs: '0 active backlogs',
    additionalEligibilityInstructions:
      'Candidates must have verified academic transcripts and an approved CareerPath resume before applying.',
    applicationStartDate: '2026-11-22',
    applicationDeadline: '2026-12-09',
    selectionProcess: [
      'Online Aptitude & Coding Assessment (90 mins)',
      'Technical Interview Round 1 (Java & DSA)',
      'Technical + Managerial Round 2',
      'HR Discussion & Offer Rollout',
    ],
    requiredDocuments: ['Updated PDF Resume', 'Institute ID Card', 'Latest Semester Marksheet'],
    applicationInstructions:
      'Ensure your GitHub repository links and capstone project details are updated in your Student Profile.',
    applicationContact: 'anjali.deshpande@edgeverve.com',
    externalApplicationUrl: '',
    status: 'Published',
    featured: true,
    visibility: 'Selected Courses',
    applicationsEnabled: true,
    archived: false,
    applicationsCount: 84,
    createdDate: '2026-11-20',
    lastUpdated: '2026-12-04',
    publishedDate: '2026-11-22',
    createdBy: 'Kunal Patil',
  },
  {
    id: 'job-302',
    jobCode: 'TK-JOB-2026-02',
    title: 'Cloud Support Engineer',
    companyId: 'comp-102', // Persistent Systems
    department: 'Cloud Practice',
    category: 'Cloud & DevOps',
    employmentType: 'Full-Time',
    workMode: 'Hybrid',
    openPositions: 8,
    location: 'Pune, MH',
    summary:
      'Operate and automate AWS cloud workloads, CI/CD pipelines, and containerized services for enterprise modernization clients.',
    description:
      'Work closely with Persistent Systems cloud architects to provision infrastructure-as-code, monitor production reliability, and troubleshoot cloud networking and deployment workflows.',
    responsibilities: [
      'Maintain AWS EC2, RDS, IAM, and S3 environments with security best practices.',
      'Build automated deployment pipelines using GitHub Actions and Docker.',
      'Monitor application telemetry and resolve L2 cloud infrastructure incidents.',
    ],
    requiredSkills: ['AWS', 'Linux', 'Docker', 'CI/CD', 'Shell Scripting'],
    preferredSkills: ['Terraform', 'Kubernetes', 'Python'],
    requiredQualifications: 'B.E. / B.Tech / BCA / MCA',
    educationalRequirements: 'Graduate in Computer Science, IT, or equivalent',
    experienceLevel: '0–1 Years',
    experienceRequirements: 'Fresher or up to 1 year cloud lab/internship experience',
    salaryType: 'Annual CTC',
    salaryMin: '7.0',
    salaryMax: '8.2',
    salaryPeriod: 'Per Annum (LPA)',
    salaryVisibility: 'Show Salary',
    benefits: ['Medical Cover', 'AWS Certification Reimbursement', 'Flexible Shift Allowance'],
    additionalCompensation: 'Joining bonus of ₹50,000 for AWS Cloud Practitioner certified candidates.',
    eligibleCourses: ['Cloud & DevOps Engineering', 'Full-Stack Web Development'],
    eligibleBatches: ['Batch A (2026)', 'Batch B (2026)'],
    minimumQualification: 'Graduate (CS/IT)',
    minimumScore: '7.0 CGPA or 65%',
    maxBacklogs: '0 active backlogs',
    additionalEligibilityInstructions:
      'Hands-on AWS deployment capstone project is mandatory.',
    applicationStartDate: '2026-11-25',
    applicationDeadline: '2026-12-18',
    selectionProcess: [
      'Linux & Cloud Fundamentals Test',
      'Hands-on Troubleshooting Lab Interview',
      'HR & Offer Discussion',
    ],
    requiredDocuments: ['Updated PDF Resume', 'AWS Certificate (if applicable)'],
    applicationInstructions:
      'Highlight cloud deployment URLs and Linux automation scripts on your resume.',
    applicationContact: 'sandeep_kulkarni@persistent.com',
    externalApplicationUrl: '',
    status: 'Published',
    featured: true,
    visibility: 'Selected Courses',
    applicationsEnabled: true,
    archived: false,
    applicationsCount: 62,
    createdDate: '2026-11-24',
    lastUpdated: '2026-12-03',
    publishedDate: '2026-11-25',
    createdBy: 'Kunal Patil',
  },
  {
    id: 'job-303',
    jobCode: 'TK-JOB-2026-03',
    title: 'Frontend Engineer Intern',
    companyId: 'comp-103', // Razorpay
    department: 'Merchant Dashboard',
    category: 'Frontend & UI Engineering',
    employmentType: 'Internship',
    workMode: 'Remote',
    openPositions: 6,
    location: 'Bengaluru, KA',
    summary:
      '6-month paid engineering internship building high-performance merchant checkout and analytics dashboards in React & TypeScript.',
    description:
      'Razorpay Merchant Experience team is seeking detail-oriented frontend interns to craft accessible design system components, optimize bundle latency, and ship production payment workflows with a Pre-Placement Offer (PPO) track.',
    responsibilities: [
      'Implement responsive, WCAG-compliant React + TypeScript interfaces.',
      'Collaborate with product designers to translate Figma specifications into reusable UI.',
      'Optimize frontend state, API caching, and web vitals metrics.',
    ],
    requiredSkills: ['React', 'TypeScript', 'Tailwind CSS', 'HTML/CSS', 'REST APIs'],
    preferredSkills: ['GraphQL', 'Jest', 'Figma'],
    requiredQualifications: 'Pursuing or completed B.E. / B.Tech / B.Sc. / MCA',
    educationalRequirements: 'Final-year students or recent 2026 graduates',
    experienceLevel: 'Fresher',
    experienceRequirements: 'Strong frontend portfolio with at least 2 live deployed apps',
    salaryType: 'Monthly Stipend',
    salaryMin: '40000',
    salaryMax: '45000',
    salaryPeriod: 'Per Month (INR)',
    salaryVisibility: 'Show Salary',
    benefits: ['Remote Work Laptop', 'PPO Conversion Track', 'Mentorship Stipend'],
    additionalCompensation: 'PPO conversion package ranges from 10 – 12 LPA upon successful review.',
    eligibleCourses: ['UI/UX & Frontend Engineering', 'Full-Stack Web Development'],
    eligibleBatches: ['Batch A (2026)', 'Batch B (2026)', 'Batch C (2026)'],
    minimumQualification: 'Undergraduate / Graduate',
    minimumScore: '6.5 CGPA or 60%',
    maxBacklogs: 'Max 1 cleared backlog allowed',
    additionalEligibilityInstructions:
      'Portfolio or live hosted project URL must be included in your student profile.',
    applicationStartDate: '2026-11-28',
    applicationDeadline: '2026-12-08',
    selectionProcess: [
      'Portfolio & GitHub Shortlisting',
      'Live Machine Coding Round (React)',
      'Frontend Architecture & Culture Fit Round',
    ],
    requiredDocuments: ['Updated PDF Resume', 'Portfolio / GitHub URL'],
    applicationInstructions:
      'Include links to 2 deployed React projects in your application note.',
    applicationContact: 'ritika.menon@razorpay.com',
    externalApplicationUrl: 'https://razorpay.com/jobs',
    status: 'Published',
    featured: true,
    visibility: 'All Eligible Students',
    applicationsEnabled: true,
    archived: false,
    applicationsCount: 116,
    createdDate: '2026-11-27',
    lastUpdated: '2026-12-05',
    publishedDate: '2026-11-28',
    createdBy: 'Kunal Patil',
  },
  {
    id: 'job-304',
    jobCode: 'TK-JOB-2026-04',
    title: 'Junior Data Analyst',
    companyId: 'comp-104', // Capgemini India
    department: 'Insights & Data',
    category: 'Data & Analytics',
    employmentType: 'Full-Time',
    workMode: 'Hybrid',
    openPositions: 15,
    location: 'Mumbai, MH',
    summary:
      'Analyze business KPIs, construct automated SQL pipelines, and deliver interactive Power BI dashboards for enterprise retail clients.',
    description:
      'Capgemini Insights & Data practice is hiring fresh graduates trained in SQL, Python, and Power BI to support enterprise reporting transformations.',
    responsibilities: [
      'Write optimized SQL queries to clean and aggregate multi-source datasets.',
      'Design executive Power BI and Tableau dashboards for client stakeholders.',
      'Document data quality rules and reconcile reporting discrepancies.',
    ],
    requiredSkills: ['SQL', 'Python', 'Power BI', 'Excel', 'Data Visualization'],
    preferredSkills: ['Tableau', 'Snowflake', 'DAX'],
    requiredQualifications: 'B.E. / B.Tech / B.Sc. (Stats/CS) / MBA Analytics',
    educationalRequirements: 'Any quantitative graduate degree (2025/2026)',
    experienceLevel: 'Fresher',
    experienceRequirements: 'Freshers with hands-on SQL and BI project experience',
    salaryType: 'Annual CTC',
    salaryMin: '5.5',
    salaryMax: '6.4',
    salaryPeriod: 'Per Annum (LPA)',
    salaryVisibility: 'Show Salary',
    benefits: ['Health Insurance', 'Transport Allowance', 'Learning Portal Access'],
    additionalCompensation: 'Annual appraisal bonus based on delivery ratings.',
    eligibleCourses: ['Data Analytics & Python'],
    eligibleBatches: ['Batch A (2026)', 'Batch C (2026)'],
    minimumQualification: 'Graduate',
    minimumScore: '60% across 10th, 12th, and Graduation',
    maxBacklogs: '0 active backlogs',
    additionalEligibilityInstructions:
      'Must be open to relocating to Mumbai or Navi Mumbai.',
    applicationStartDate: '2026-11-26',
    applicationDeadline: '2026-12-20',
    selectionProcess: [
      'SQL & Quantitative Case Assessment',
      'Technical Data Modeling Interview',
      'HR Discussion',
    ],
    requiredDocuments: ['Updated PDF Resume', 'Academic Transcripts'],
    applicationInstructions: 'Mention Power BI or Tableau dashboard case studies clearly.',
    applicationContact: 'prashant.sawant@capgemini.com',
    externalApplicationUrl: '',
    status: 'Published',
    featured: false,
    visibility: 'Selected Courses',
    applicationsEnabled: true,
    archived: false,
    applicationsCount: 53,
    createdDate: '2026-11-25',
    lastUpdated: '2026-12-03',
    publishedDate: '2026-11-26',
    createdBy: 'Kunal Patil',
  },
  {
    id: 'job-305',
    jobCode: 'TK-JOB-2026-05',
    title: 'Backend Java Developer',
    companyId: 'comp-105', // TCS Digital
    department: 'BFSI Technology',
    category: 'Backend & APIs',
    employmentType: 'Full-Time',
    workMode: 'On-Site',
    openPositions: 10,
    location: 'Pune, MH',
    summary:
      'Engineer high-throughput Java & Spring Boot backend services for mission-critical enterprise financial systems.',
    description:
      'TCS Digital engineering teams are recruiting Java Enterprise graduates to develop distributed APIs, relational data models, and cloud-ready enterprise services.',
    responsibilities: [
      'Design Spring Boot microservices backed by PostgreSQL and Oracle.',
      'Implement secure authentication, logging, and exception handling standards.',
      'Collaborate with QA engineers to resolve performance bottlenecks.',
    ],
    requiredSkills: ['Java', 'Spring Boot', 'PostgreSQL', 'REST APIs', 'Maven'],
    preferredSkills: ['Kafka', 'Redis', 'AWS'],
    requiredQualifications: 'B.E. / B.Tech / MCA',
    educationalRequirements: '2025 or 2026 Engineering/MCA graduates',
    experienceLevel: 'Fresher',
    experienceRequirements: 'Strong Java OOP, collections, and database fundamentals',
    salaryType: 'Annual CTC',
    salaryMin: '7.0',
    salaryMax: '7.6',
    salaryPeriod: 'Per Annum (LPA)',
    salaryVisibility: 'Show Salary',
    benefits: ['Comprehensive Health Plan', 'Campus Shuttle', 'Annual Bonus'],
    additionalCompensation: 'Digital cadre incentive included in base CTC.',
    eligibleCourses: ['Java Enterprise Development', 'Full-Stack Web Development'],
    eligibleBatches: ['Batch A (2026)'],
    minimumQualification: 'B.E. / B.Tech / MCA',
    minimumScore: '7.5 CGPA or 70%',
    maxBacklogs: '0 active backlogs',
    additionalEligibilityInstructions: 'Strict 60%+ throughout academic career.',
    applicationStartDate: '2026-11-29',
    applicationDeadline: '2026-12-22',
    selectionProcess: [
      'TCS Digital Coding Test',
      'Technical Panel Interview',
      'HR Interview',
    ],
    requiredDocuments: ['Updated PDF Resume', '10th/12th/Degree Marksheets'],
    applicationInstructions: 'Verify CGPA accurately before submitting.',
    applicationContact: 'rajeshwari.iyer@tcs.com',
    externalApplicationUrl: '',
    status: 'Published',
    featured: false,
    visibility: 'Selected Batches',
    applicationsEnabled: true,
    archived: false,
    applicationsCount: 47,
    createdDate: '2026-11-28',
    lastUpdated: '2026-12-02',
    publishedDate: '2026-11-29',
    createdBy: 'Kunal Patil',
  },
  {
    id: 'job-306',
    jobCode: 'TK-JOB-2026-06',
    title: 'Technology Analyst',
    companyId: 'comp-107', // KPMG Global
    department: 'Tech Consulting',
    category: 'Technology Advisory',
    employmentType: 'Full-Time',
    workMode: 'Hybrid',
    openPositions: 7,
    location: 'Bengaluru, KA',
    summary:
      'Advise global clients on data analytics, cloud risk controls, and enterprise platform architecture.',
    description:
      'KPMG Global Technology Advisory is looking for analytical problem solvers who combine technical fluency in Python/SQL with clear stakeholder communication.',
    responsibilities: [
      'Conduct technical assessments and data validation for enterprise engagements.',
      'Build automated Python/SQL scripts for risk and compliance reporting.',
      'Prepare executive presentation decks and client architecture summaries.',
    ],
    requiredSkills: ['Python', 'SQL', 'Power BI', 'Communication', 'Cloud Fundamentals'],
    preferredSkills: ['Azure', 'Cybersecurity Basics'],
    requiredQualifications: 'B.E. / B.Tech / MBA Tech',
    educationalRequirements: 'Engineering or Technology Management graduates',
    experienceLevel: 'Fresher',
    experienceRequirements: 'Strong communication and analytical project background',
    salaryType: 'Annual CTC',
    salaryMin: '8.0',
    salaryMax: '8.5',
    salaryPeriod: 'Per Annum (LPA)',
    salaryVisibility: 'Salary Negotiable',
    benefits: ['Medical Insurance', 'Hybrid Stipend', 'Global Mobility Program'],
    additionalCompensation: 'Variable performance bonus evaluated semi-annually.',
    eligibleCourses: ['Full-Stack Web Development', 'Data Analytics & Python', 'Cloud & DevOps Engineering'],
    eligibleBatches: ['Batch A (2026)', 'Batch B (2026)'],
    minimumQualification: 'B.E. / B.Tech',
    minimumScore: '7.5 CGPA or 70%',
    maxBacklogs: '0 active backlogs',
    additionalEligibilityInstructions: 'Campus interview scheduled in Lab 3 on December 11.',
    applicationStartDate: '2026-11-26',
    applicationDeadline: '2026-12-10',
    selectionProcess: [
      'Analytical & Case Study Screening',
      'Technical + Consulting Panel',
      'Partner Interview',
    ],
    requiredDocuments: ['Updated PDF Resume', 'Cover Note'],
    applicationInstructions: 'Confirm availability for in-person campus drive.',
    applicationContact: 'mbhatia@kpmg.com',
    externalApplicationUrl: '',
    status: 'Published',
    featured: false,
    visibility: 'All Eligible Students',
    applicationsEnabled: true,
    archived: false,
    applicationsCount: 39,
    createdDate: '2026-11-25',
    lastUpdated: '2026-12-05',
    publishedDate: '2026-11-26',
    createdBy: 'Kunal Patil',
  },
  // Published in DB but deadline already passed (2026-12-03 < 2026-12-06) -> auto-resolved to Expired!
  {
    id: 'job-307',
    jobCode: 'TK-JOB-2026-07',
    title: 'Software Developer Trainee',
    companyId: 'comp-106', // Zoho Corporation
    department: 'Zoho CRM',
    category: 'Software Engineering',
    employmentType: 'Full-Time',
    workMode: 'On-Site',
    openPositions: 9,
    location: 'Chennai, TN',
    summary:
      'Design and build core SaaS modules in Java, C++, and JavaScript for Zoho CRM engineering teams.',
    description:
      'Zoho Corporation seeks strong programmers with deep algorithmic thinking and clean object-oriented coding fundamentals.',
    responsibilities: [
      'Solve complex programming problems and design modular backend logic.',
      'Develop low-latency database queries and scalable web features.',
    ],
    requiredSkills: ['Java', 'C++', 'Data Structures', 'SQL', 'JavaScript'],
    preferredSkills: ['Algorithms', 'System Design'],
    requiredQualifications: 'Any Engineering / CS Graduate',
    educationalRequirements: 'B.E. / B.Tech / MCA / B.Sc. CS',
    experienceLevel: 'Fresher',
    experienceRequirements: 'Strong problem solving and coding fundamentals',
    salaryType: 'Annual CTC',
    salaryMin: '6.0',
    salaryMax: '7.0',
    salaryPeriod: 'Per Annum (LPA)',
    salaryVisibility: 'Show Salary',
    benefits: ['Free Meals on Campus', 'Health Insurance', 'Shuttle Service'],
    additionalCompensation: 'Annual increment based on engineering impact.',
    eligibleCourses: ['Full-Stack Web Development', 'Java Enterprise Development'],
    eligibleBatches: ['Batch A (2026)', 'Batch B (2026)'],
    minimumQualification: 'Graduate',
    minimumScore: 'No strict percentage cutoff',
    maxBacklogs: 'Up to 1 backlog allowed if cleared before joining',
    additionalEligibilityInstructions: 'On-site relocation to Chennai is mandatory.',
    applicationStartDate: '2026-11-12',
    applicationDeadline: '2026-12-03',
    selectionProcess: [
      'Written C/Java Programming Test',
      'Advanced Application Coding Round',
      'Technical & HR Interview',
    ],
    requiredDocuments: ['Updated PDF Resume'],
    applicationInstructions: 'Standard campus application closed automatically on deadline.',
    applicationContact: 'karthik.s@zohocorp.com',
    externalApplicationUrl: '',
    status: 'Published',
    featured: false,
    visibility: 'All Eligible Students',
    applicationsEnabled: true,
    archived: false,
    applicationsCount: 91,
    createdDate: '2026-11-10',
    lastUpdated: '2026-12-03',
    publishedDate: '2026-11-12',
    createdBy: 'Kunal Patil',
    expiryReason: 'Application deadline (03 Dec 2026) passed automatically.',
  },
  // Explicitly Expired Job 1
  {
    id: 'job-308',
    jobCode: 'TK-JOB-2026-08',
    title: 'SDET Associate (QA Automation)',
    companyId: 'comp-109', // Tech Mahindra
    department: 'Quality Engineering',
    category: 'Quality Assurance & Testing',
    employmentType: 'Full-Time',
    workMode: 'On-Site',
    openPositions: 14,
    location: 'Pune, MH',
    summary:
      'Automate regression test suites with Selenium, Java, and TestNG for telecom enterprise releases.',
    description:
      'Build automated UI and REST API verification suites integrated with Jenkins CI pipelines.',
    responsibilities: [
      'Author Selenium WebDriver scripts in Java with Page Object Model.',
      'Execute API contract validations using Postman and RestAssured.',
      'Log detailed defect reproduction reports in Jira.',
    ],
    requiredSkills: ['Java', 'Selenium', 'TestNG', 'API Testing', 'SQL'],
    preferredSkills: ['RestAssured', 'Jenkins', 'Cucumber'],
    requiredQualifications: 'B.E. / B.Tech / BCA / MCA',
    educationalRequirements: '2025/2026 Graduates',
    experienceLevel: 'Fresher',
    experienceRequirements: 'QA automation training or certification required',
    salaryType: 'Annual CTC',
    salaryMin: '4.8',
    salaryMax: '5.4',
    salaryPeriod: 'Per Annum (LPA)',
    salaryVisibility: 'Show Salary',
    benefits: ['Health Cover', 'Shift Transport'],
    additionalCompensation: '',
    eligibleCourses: ['QA & Test Automation', 'Java Enterprise Development'],
    eligibleBatches: ['Batch A (2026)'],
    minimumQualification: 'Graduate',
    minimumScore: '60% aggregate',
    maxBacklogs: '0 active backlogs',
    additionalEligibilityInstructions: 'Completed November 2026 QA drive.',
    applicationStartDate: '2026-11-01',
    applicationDeadline: '2026-11-28',
    selectionProcess: ['Aptitude Test', 'Selenium Scripting Round', 'HR Round'],
    requiredDocuments: ['Updated PDF Resume'],
    applicationInstructions: 'Drive concluded; historical applications preserved for audit.',
    applicationContact: 'deepak.malhotra@techmahindra.com',
    externalApplicationUrl: '',
    status: 'Expired',
    featured: false,
    visibility: 'Selected Courses',
    applicationsEnabled: false,
    archived: false,
    applicationsCount: 74,
    createdDate: '2026-10-29',
    lastUpdated: '2026-11-29',
    publishedDate: '2026-11-01',
    createdBy: 'Kunal Patil',
    expiryReason: 'Application window closed after Nov 2026 campus drive deadline.',
  },
  // Explicitly Expired Job 2
  {
    id: 'job-309',
    jobCode: 'TK-JOB-2026-09',
    title: 'Data Visualization Apprentice',
    companyId: 'comp-104', // Capgemini India
    department: 'Insights & Data',
    category: 'Data & Analytics',
    employmentType: 'Apprenticeship',
    workMode: 'Hybrid',
    openPositions: 5,
    location: 'Pune, MH',
    summary:
      '6-month BI reporting apprenticeship creating Power BI dashboards and automated ETL views.',
    description:
      'Support regional analytics teams in cleaning client datasets and publishing weekly executive scorecards.',
    responsibilities: [
      'Build interactive Power BI charts and DAX calculated measures.',
      'Validate daily SQL data loads with lead analysts.',
    ],
    requiredSkills: ['Power BI', 'SQL', 'Excel'],
    preferredSkills: ['Python', 'DAX'],
    requiredQualifications: 'B.Sc. / BCA / B.E.',
    educationalRequirements: 'Recent graduates in IT or Analytics',
    experienceLevel: 'Fresher',
    experienceRequirements: 'Freshers welcome',
    salaryType: 'Monthly Stipend',
    salaryMin: '22000',
    salaryMax: '25000',
    salaryPeriod: 'Per Month (INR)',
    salaryVisibility: 'Show Salary',
    benefits: ['Stipend', 'Completion Certificate'],
    additionalCompensation: '',
    eligibleCourses: ['Data Analytics & Python'],
    eligibleBatches: ['Batch B (2026)'],
    minimumQualification: 'Graduate',
    minimumScore: '60%',
    maxBacklogs: '0 active backlogs',
    additionalEligibilityInstructions: 'October intake completed.',
    applicationStartDate: '2026-10-10',
    applicationDeadline: '2026-11-15',
    selectionProcess: ['Resume Screening', 'SQL Test', 'Manager Interview'],
    requiredDocuments: ['Updated PDF Resume'],
    applicationInstructions: 'Expired automatically on 15 Nov 2026.',
    applicationContact: 'shruti.nair@capgemini.com',
    externalApplicationUrl: '',
    status: 'Expired',
    featured: false,
    visibility: 'Selected Batches',
    applicationsEnabled: false,
    archived: false,
    applicationsCount: 38,
    createdDate: '2026-10-08',
    lastUpdated: '2026-11-16',
    publishedDate: '2026-10-10',
    createdBy: 'Kunal Patil',
    expiryReason: 'Deadline reached on 15 Nov 2026; 5 apprentices selected.',
  },
  // Draft Job
  {
    id: 'job-310',
    jobCode: 'TK-JOB-2026-10',
    title: 'Junior Frontend Engineer (Q1 2027)',
    companyId: 'comp-108', // PubMatic India
    department: 'UI Platform',
    category: 'Frontend & UI Engineering',
    employmentType: 'Full-Time',
    workMode: 'Hybrid',
    openPositions: 4,
    location: 'Pune, MH',
    summary:
      'Build real-time programmatic advertising analytics dashboards in React and TypeScript.',
    description:
      'Draft job posting prepared ahead of PubMatic Q1 2027 MOU sign-off. Awaiting final compensation band confirmation from HR.',
    responsibilities: [
      'Develop high-density data visualization screens in React.',
      'Maintain component unit tests and accessibility standards.',
    ],
    requiredSkills: ['React', 'JavaScript', 'TypeScript', 'CSS'],
    preferredSkills: ['D3.js', 'Redux'],
    requiredQualifications: 'B.E. / B.Tech (CS/IT)',
    educationalRequirements: '2026 Graduates',
    experienceLevel: '0–1 Years',
    experienceRequirements: 'Strong JavaScript and React fundamentals',
    salaryType: 'Annual CTC',
    salaryMin: '',
    salaryMax: '',
    salaryPeriod: 'Per Annum (LPA)',
    salaryVisibility: 'Not Disclosed',
    benefits: ['Health Insurance', 'ESOP Eligible'],
    additionalCompensation: 'Final band pending HR confirmation.',
    eligibleCourses: ['UI/UX & Frontend Engineering', 'Full-Stack Web Development'],
    eligibleBatches: ['Batch B (2026)', 'Batch C (2026)'],
    minimumQualification: 'B.E. / B.Tech',
    minimumScore: '7.0 CGPA',
    maxBacklogs: '0 active backlogs',
    additionalEligibilityInstructions: 'Do not publish until MOU is counter-signed.',
    applicationStartDate: '2027-01-05',
    applicationDeadline: '2027-01-25',
    selectionProcess: ['Online JS Assessment', '2 Technical Interviews', 'HR Round'],
    requiredDocuments: ['Updated PDF Resume', 'GitHub Link'],
    applicationInstructions: 'Draft instructions — review before publishing.',
    applicationContact: 'ameya.patwardhan@pubmatic.com',
    externalApplicationUrl: '',
    status: 'Draft',
    featured: false,
    visibility: 'Selected Courses',
    applicationsEnabled: true,
    archived: false,
    applicationsCount: 0,
    createdDate: '2026-12-03',
    lastUpdated: '2026-12-05',
    publishedDate: '',
    createdBy: 'Kunal Patil',
  },
  // Paused Job
  {
    id: 'job-311',
    jobCode: 'TK-JOB-2026-11',
    title: 'Cloud DevOps Engineer',
    companyId: 'comp-110', // Druva Software
    department: 'Cloud Platform',
    category: 'Cloud & DevOps',
    employmentType: 'Full-Time',
    workMode: 'Hybrid',
    openPositions: 3,
    location: 'Pune, MH',
    summary:
      'Automate multi-region AWS cloud infrastructure and Kubernetes observability pipelines.',
    description:
      'Temporarily paused while Druva Software finalizes hiring manager panel availability for December.',
    responsibilities: [
      'Write Terraform modules for AWS cloud provisioning.',
      'Manage Kubernetes clusters and CI/CD release automation.',
    ],
    requiredSkills: ['AWS', 'Python', 'Kubernetes', 'Terraform', 'Linux'],
    preferredSkills: ['Prometheus', 'Go'],
    requiredQualifications: 'B.E. / B.Tech (CS/IT)',
    educationalRequirements: '2025/2026 Engineering graduates',
    experienceLevel: '0–1 Years',
    experienceRequirements: 'AWS & Linux project experience required',
    salaryType: 'Annual CTC',
    salaryMin: '9.0',
    salaryMax: '11.0',
    salaryPeriod: 'Per Annum (LPA)',
    salaryVisibility: 'Show Salary',
    benefits: ['Medical Insurance', 'Hybrid Allowance'],
    additionalCompensation: '',
    eligibleCourses: ['Cloud & DevOps Engineering'],
    eligibleBatches: ['Batch A (2026)', 'Batch B (2026)'],
    minimumQualification: 'B.E. / B.Tech',
    minimumScore: '7.5 CGPA',
    maxBacklogs: '0 active backlogs',
    additionalEligibilityInstructions: 'Applications paused temporarily; existing applicants retained.',
    applicationStartDate: '2026-11-24',
    applicationDeadline: '2026-12-28',
    selectionProcess: ['Technical Screening', 'Cloud Lab Round', 'Hiring Manager Round'],
    requiredDocuments: ['Updated PDF Resume'],
    applicationInstructions: 'Resume submissions paused pending panel confirmation.',
    applicationContact: '',
    externalApplicationUrl: '',
    status: 'Paused',
    featured: false,
    visibility: 'Selected Courses',
    applicationsEnabled: false,
    archived: false,
    applicationsCount: 28,
    createdDate: '2026-11-22',
    lastUpdated: '2026-12-04',
    publishedDate: '2026-11-24',
    createdBy: 'Kunal Patil',
  },
  // Closed Job (closed early by admin — distinct from Expired!)
  {
    id: 'job-312',
    jobCode: 'TK-JOB-2026-12',
    title: 'Full-Stack Software Engineer (Fast-Track)',
    companyId: 'comp-102', // Persistent Systems
    department: 'Digital Engineering',
    category: 'Software Engineering',
    employmentType: 'Full-Time',
    workMode: 'Hybrid',
    openPositions: 5,
    location: 'Pune, MH',
    summary:
      'Fast-track full-stack engineering drive closed early after reaching target shortlist capacity.',
    description:
      'Closed manually by Placement Cell after receiving 105 verified applications and filling all 5 openings.',
    responsibilities: [
      'Build full-stack web features in Node.js, React, and PostgreSQL.',
    ],
    requiredSkills: ['React', 'Node.js', 'TypeScript', 'PostgreSQL'],
    preferredSkills: ['AWS', 'Docker'],
    requiredQualifications: 'B.E. / B.Tech / MCA',
    educationalRequirements: '2026 Graduates',
    experienceLevel: 'Fresher',
    experienceRequirements: 'Full-stack capstone project required',
    salaryType: 'Annual CTC',
    salaryMin: '6.8',
    salaryMax: '7.5',
    salaryPeriod: 'Per Annum (LPA)',
    salaryVisibility: 'Show Salary',
    benefits: ['Health Insurance', 'Hybrid Policy'],
    additionalCompensation: '',
    eligibleCourses: ['Full-Stack Web Development'],
    eligibleBatches: ['Batch A (2026)'],
    minimumQualification: 'B.E. / B.Tech / MCA',
    minimumScore: '7.0 CGPA',
    maxBacklogs: '0 active backlogs',
    additionalEligibilityInstructions: 'All 5 roles filled.',
    applicationStartDate: '2026-11-15',
    applicationDeadline: '2026-12-15',
    selectionProcess: ['Coding Round', 'Technical Panel', 'HR Round'],
    requiredDocuments: ['Updated PDF Resume'],
    applicationInstructions: 'Closed early once hiring quota was achieved.',
    applicationContact: 'sandeep_kulkarni@persistent.com',
    externalApplicationUrl: '',
    status: 'Closed',
    featured: false,
    visibility: 'Selected Courses',
    applicationsEnabled: false,
    archived: false,
    applicationsCount: 105,
    createdDate: '2026-11-14',
    lastUpdated: '2026-12-01',
    publishedDate: '2026-11-15',
    createdBy: 'Kunal Patil',
  },
];
