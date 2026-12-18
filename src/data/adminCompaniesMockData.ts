export type CompanyStatus = 'Active' | 'Inactive' | 'On Hold';

export type HiringPartnershipStatus =
  | 'Active Partner'
  | 'Potential Partner'
  | 'Past Partner';

export type AgreementStatus = 'Active' | 'Pending' | 'Expired' | 'Not Available';

export type CompanyContactType =
  | 'Primary Recruiter'
  | 'HR Manager'
  | 'Talent Acquisition'
  | 'Placement Coordinator'
  | 'Other';

export type CompanyContactStatus = 'Active' | 'Inactive';

export type CompanyTypeOption =
  | 'Product-Based'
  | 'IT Services & Consulting'
  | 'FinTech'
  | 'Enterprise SaaS'
  | 'Cloud & Infrastructure'
  | 'Analytics & Advisory'
  | 'Startup / Scale-up';

export type CompanySizeRange =
  | '1–50 Employees'
  | '51–200 Employees'
  | '201–1,000 Employees'
  | '1,001–5,000 Employees'
  | '5,000+ Employees';

export type HiringRelationshipType =
  | 'Campus Placement Partner'
  | 'Internship & PPO Partner'
  | 'Lateral & Fresher Hiring'
  | 'Pooled Campus Drive'
  | 'Direct Referral Partner';

export interface CompanyAddress {
  addressLine1: string;
  addressLine2: string;
  city: string;
  state: string;
  pinCode: string;
  country: string;
}

export interface CompanyAgreementDocument {
  id: string;
  fileName: string;
  fileSizeBytes: number;
  mimeType: string;
  uploadedDate: string; // YYYY-MM-DD
  uploadedBy: string;
  summaryText: string;
}

export interface CompanyAgreement {
  status: AgreementStatus;
  startDate: string; // YYYY-MM-DD or ''
  endDate: string; // YYYY-MM-DD or ''
  document: CompanyAgreementDocument | null;
  internalRemarks: string;
}

export interface CompanyActivityEvent {
  id: string;
  action:
    | 'Company Created'
    | 'Company Updated'
    | 'Contact Added'
    | 'Contact Updated'
    | 'Agreement Updated'
    | 'Status Changed';
  actor: string;
  timestamp: string;
  details: string;
}

export interface CompanyRecord {
  id: string;
  name: string;
  initials: string;
  logoTint: string;
  logoUrl?: string;
  website: string;
  industry: string;
  companyType: CompanyTypeOption;
  description: string;
  yearEstablished: string;
  companySize: CompanySizeRange;
  address: CompanyAddress;
  partnershipStatus: HiringPartnershipStatus;
  hiringRelationshipType: HiringRelationshipType;
  preferredHiringRoles: string[];
  hiringDepartments: string[];
  requiredSkills: string[];
  partnershipNotes: string;
  currentlyHiring: boolean;
  companyStatus: CompanyStatus;
  agreement: CompanyAgreement;
  dateAdded: string; // YYYY-MM-DD
  lastUpdated: string; // YYYY-MM-DD
  isDraft?: boolean;
  history: CompanyActivityEvent[];
}

export interface CompanyContactRecord {
  id: string;
  companyId: string;
  fullName: string;
  initials: string;
  avatarTint: string;
  avatarUrl?: string;
  designation: string;
  officialEmail: string;
  mobileNumber: string;
  alternateMobile: string;
  contactType: CompanyContactType;
  linkedInUrl: string;
  internalNotes: string;
  status: CompanyContactStatus;
  createdDate: string; // YYYY-MM-DD
  lastUpdated: string; // YYYY-MM-DD
}

export const COMPANY_INDUSTRY_OPTIONS: string[] = [
  'Banking & Financial Tech',
  'IT Services & Consulting',
  'Enterprise Software & SaaS',
  'FinTech & Payments',
  'Cloud & Data Protection',
  'AdTech & Digital Media',
  'Professional Services & Advisory',
];

export const COMPANY_TYPE_OPTIONS: CompanyTypeOption[] = [
  'Product-Based',
  'IT Services & Consulting',
  'FinTech',
  'Enterprise SaaS',
  'Cloud & Infrastructure',
  'Analytics & Advisory',
  'Startup / Scale-up',
];

export const COMPANY_SIZE_OPTIONS: CompanySizeRange[] = [
  '1–50 Employees',
  '51–200 Employees',
  '201–1,000 Employees',
  '1,001–5,000 Employees',
  '5,000+ Employees',
];

export const HIRING_RELATIONSHIP_OPTIONS: HiringRelationshipType[] = [
  'Campus Placement Partner',
  'Internship & PPO Partner',
  'Lateral & Fresher Hiring',
  'Pooled Campus Drive',
  'Direct Referral Partner',
];

export const COMPANY_STATUS_OPTIONS: CompanyStatus[] = ['Active', 'Inactive', 'On Hold'];

export const PARTNERSHIP_STATUS_OPTIONS: HiringPartnershipStatus[] = [
  'Active Partner',
  'Potential Partner',
  'Past Partner',
];

export const AGREEMENT_STATUS_OPTIONS: AgreementStatus[] = [
  'Active',
  'Pending',
  'Expired',
  'Not Available',
];

export const CONTACT_TYPE_OPTIONS: CompanyContactType[] = [
  'Primary Recruiter',
  'HR Manager',
  'Talent Acquisition',
  'Placement Coordinator',
  'Other',
];

export const CONTACT_STATUS_OPTIONS: CompanyContactStatus[] = ['Active', 'Inactive'];

export const COMPANY_LOGO_TINTS: string[] = [
  'bg-blue-50 text-[#2563EB]',
  'bg-indigo-50 text-indigo-700',
  'bg-emerald-50 text-emerald-700',
  'bg-purple-50 text-purple-700',
  'bg-sky-50 text-sky-700',
  'bg-amber-50 text-amber-800',
  'bg-teal-50 text-teal-700',
  'bg-rose-50 text-rose-700',
];

export const SEEDED_ADMIN_COMPANIES: CompanyRecord[] = [
  {
    id: 'comp-101',
    name: 'Infosys Finacle',
    initials: 'IF',
    logoTint: 'bg-blue-50 text-[#2563EB]',
    website: 'https://www.edgeverve.com/finacle',
    industry: 'Banking & Financial Tech',
    companyType: 'Product-Based',
    description:
      'Digital banking solution suite powering core banking, payments, and treasury platforms for global financial institutions.',
    yearEstablished: '1999',
    companySize: '5,000+ Employees',
    address: {
      addressLine1: 'Plot 1, Rajiv Gandhi Infotech Park, Phase 2',
      addressLine2: 'Hinjawadi',
      city: 'Pune',
      state: 'Maharashtra',
      pinCode: '411057',
      country: 'India',
    },
    partnershipStatus: 'Active Partner',
    hiringRelationshipType: 'Campus Placement Partner',
    preferredHiringRoles: ['Associate Software Engineer', 'Java Backend Developer', 'QA Engineer'],
    hiringDepartments: ['Core Banking Engineering', 'Digital Channels', 'Quality Engineering'],
    requiredSkills: ['Java', 'Spring Boot', 'React', 'SQL', 'Microservices'],
    partnershipNotes:
      'Consistent campus recruiter across Batch A and Batch B. Prefers candidates with 7.5+ CGPA and zero active backlogs.',
    currentlyHiring: true,
    companyStatus: 'Active',
    agreement: {
      status: 'Active',
      startDate: '2026-04-01',
      endDate: '2027-03-31',
      document: {
        id: 'agr-doc-101',
        fileName: 'Infosys_Finacle_TechnoKraft_MOU_2026.pdf',
        fileSizeBytes: 842150,
        mimeType: 'application/pdf',
        uploadedDate: '2026-04-04',
        uploadedBy: 'Kunal Patil',
        summaryText:
          'Annual Campus Placement Memorandum of Understanding covering Full-Stack, Java Enterprise, and QA cohorts for the 2026–27 cycle.',
      },
      internalRemarks: 'Signed by Campus Hiring Director; annual review scheduled in Feb 2027.',
    },
    dateAdded: '2026-04-02',
    lastUpdated: '2026-12-04',
    history: [
      {
        id: 'hist-101-1',
        action: 'Company Created',
        actor: 'Kunal Patil',
        timestamp: '02 Apr 2026, 10:15 AM',
        details: 'Onboarded Infosys Finacle as a Campus Placement Partner.',
      },
      {
        id: 'hist-101-2',
        action: 'Agreement Updated',
        actor: 'Kunal Patil',
        timestamp: '04 Apr 2026, 03:20 PM',
        details: 'Uploaded signed MOU Infosys_Finacle_TechnoKraft_MOU_2026.pdf valid through Mar 2027.',
      },
      {
        id: 'hist-101-3',
        action: 'Contact Added',
        actor: 'Kunal Patil',
        timestamp: '18 Nov 2026, 11:40 AM',
        details: 'Added Vikramaditya Rao as Technical Placement Coordinator.',
      },
    ],
  },
  {
    id: 'comp-102',
    name: 'Persistent Systems',
    initials: 'PS',
    logoTint: 'bg-indigo-50 text-indigo-700',
    website: 'https://www.persistent.com',
    industry: 'IT Services & Consulting',
    companyType: 'IT Services & Consulting',
    description:
      'Global Digital Engineering and Enterprise Modernization partner specializing in cloud native engineering, data, and AI platforms.',
    yearEstablished: '1990',
    companySize: '5,000+ Employees',
    address: {
      addressLine1: 'Bhageerath, 402 Senapati Bapat Road',
      addressLine2: 'Gokhalenagar',
      city: 'Pune',
      state: 'Maharashtra',
      pinCode: '411016',
      country: 'India',
    },
    partnershipStatus: 'Active Partner',
    hiringRelationshipType: 'Campus Placement Partner',
    preferredHiringRoles: ['Cloud Support Engineer', 'Full-Stack Developer', 'Data Engineer'],
    hiringDepartments: ['Cloud Practice', 'Digital Engineering', 'Data & AI'],
    requiredSkills: ['AWS', 'Docker', 'TypeScript', 'Node.js', 'Python'],
    partnershipNotes: 'Strong alignment with Cloud & DevOps and Full-Stack Web Development cohorts.',
    currentlyHiring: true,
    companyStatus: 'Active',
    agreement: {
      status: 'Active',
      startDate: '2026-06-15',
      endDate: '2027-06-14',
      document: {
        id: 'agr-doc-102',
        fileName: 'Persistent_Systems_Placement_Agreement_2026.pdf',
        fileSizeBytes: 615420,
        mimeType: 'application/pdf',
        uploadedDate: '2026-06-18',
        uploadedBy: 'Kunal Patil',
        summaryText:
          'Placement & Pre-Placement Training partnership agreement with quarterly campus drive commitments.',
      },
      internalRemarks: 'Includes priority shortlisting for AWS certified TechnoKraft candidates.',
    },
    dateAdded: '2026-06-12',
    lastUpdated: '2026-12-03',
    history: [
      {
        id: 'hist-102-1',
        action: 'Company Created',
        actor: 'Kunal Patil',
        timestamp: '12 Jun 2026, 09:50 AM',
        details: 'Registered Persistent Systems under IT Services & Consulting.',
      },
      {
        id: 'hist-102-2',
        action: 'Agreement Updated',
        actor: 'Kunal Patil',
        timestamp: '18 Jun 2026, 04:10 PM',
        details: 'Uploaded Persistent_Systems_Placement_Agreement_2026.pdf.',
      },
    ],
  },
  {
    id: 'comp-103',
    name: 'Razorpay',
    initials: 'RP',
    logoTint: 'bg-sky-50 text-sky-700',
    website: 'https://razorpay.com',
    industry: 'FinTech & Payments',
    companyType: 'FinTech',
    description:
      'Full-stack financial solutions platform enabling businesses across India to accept, process, and disburse digital payments.',
    yearEstablished: '2014',
    companySize: '1,001–5,000 Employees',
    address: {
      addressLine1: '1st Floor, SJR Cyber, 22 Laskar Hosur Road',
      addressLine2: 'Adugodi',
      city: 'Bengaluru',
      state: 'Karnataka',
      pinCode: '560030',
      country: 'India',
    },
    partnershipStatus: 'Active Partner',
    hiringRelationshipType: 'Internship & PPO Partner',
    preferredHiringRoles: ['Frontend Engineer Intern', 'SDE Intern', 'Product Analyst'],
    hiringDepartments: ['Checkout Experience', 'Merchant Dashboard', 'Core Payments'],
    requiredSkills: ['React', 'TypeScript', 'Tailwind CSS', 'System Design', 'GraphQL'],
    partnershipNotes:
      'Runs 6-month paid engineering internships with high Pre-Placement Offer conversion.',
    currentlyHiring: true,
    companyStatus: 'Active',
    agreement: {
      status: 'Active',
      startDate: '2026-08-01',
      endDate: '2027-07-31',
      document: {
        id: 'agr-doc-103',
        fileName: 'Razorpay_Internship_PPO_Charter_2026.pdf',
        fileSizeBytes: 518900,
        mimeType: 'application/pdf',
        uploadedDate: '2026-08-05',
        uploadedBy: 'Kunal Patil',
        summaryText:
          'Internship and Pre-Placement Offer engagement charter specifying stipend bands and evaluation rubrics.',
      },
      internalRemarks: 'Portfolio review required prior to technical screening.',
    },
    dateAdded: '2026-07-28',
    lastUpdated: '2026-12-05',
    history: [
      {
        id: 'hist-103-1',
        action: 'Company Created',
        actor: 'Kunal Patil',
        timestamp: '28 Jul 2026, 02:30 PM',
        details: 'Added Razorpay as an Internship & PPO hiring partner.',
      },
      {
        id: 'hist-103-2',
        action: 'Agreement Updated',
        actor: 'Kunal Patil',
        timestamp: '05 Aug 2026, 11:05 AM',
        details: 'Activated Razorpay_Internship_PPO_Charter_2026.pdf.',
      },
    ],
  },
  {
    id: 'comp-104',
    name: 'Capgemini India',
    initials: 'CG',
    logoTint: 'bg-emerald-50 text-emerald-700',
    website: 'https://www.capgemini.com/in-en',
    industry: 'IT Services & Consulting',
    companyType: 'IT Services & Consulting',
    description:
      'Global business and technology transformation partner delivering data analytics, enterprise cloud, and engineering services.',
    yearEstablished: '1967',
    companySize: '5,000+ Employees',
    address: {
      addressLine1: 'Plant 2, Godrej & Boyce Compound, Gate 2',
      addressLine2: 'Vikhroli West',
      city: 'Mumbai',
      state: 'Maharashtra',
      pinCode: '400079',
      country: 'India',
    },
    partnershipStatus: 'Active Partner',
    hiringRelationshipType: 'Pooled Campus Drive',
    preferredHiringRoles: ['Junior Data Analyst', 'Software Analyst', 'BI Developer'],
    hiringDepartments: ['Insights & Data', 'Cloud Infrastructure', 'Application Services'],
    requiredSkills: ['SQL', 'Python', 'Power BI', 'Tableau', 'Excel'],
    partnershipNotes: 'Conducts bi-annual pooled campus drives across Pune and Mumbai hubs.',
    currentlyHiring: true,
    companyStatus: 'Active',
    agreement: {
      status: 'Expired',
      startDate: '2025-11-01',
      endDate: '2026-10-31',
      document: {
        id: 'agr-doc-104',
        fileName: 'Capgemini_Campus_Engagement_2025_26.pdf',
        fileSizeBytes: 724800,
        mimeType: 'application/pdf',
        uploadedDate: '2025-11-04',
        uploadedBy: 'Kunal Patil',
        summaryText:
          '2025–26 Campus Engagement Agreement for Analyst and Data Engineering fresher intakes.',
      },
      internalRemarks:
        'Renewal draft shared with Mumbai University Relations team; awaiting counter-signature.',
    },
    dateAdded: '2025-10-28',
    lastUpdated: '2026-11-28',
    history: [
      {
        id: 'hist-104-1',
        action: 'Company Created',
        actor: 'Kunal Patil',
        timestamp: '28 Oct 2025, 11:20 AM',
        details: 'Registered Capgemini India for Pooled Campus Drives.',
      },
      {
        id: 'hist-104-2',
        action: 'Agreement Updated',
        actor: 'Kunal Patil',
        timestamp: '02 Nov 2026, 09:40 AM',
        details: 'Flagged agreement as Expired on 31 Oct 2026; renewal initiated.',
      },
    ],
  },
  {
    id: 'comp-105',
    name: 'TCS Digital',
    initials: 'TD',
    logoTint: 'bg-purple-50 text-purple-700',
    website: 'https://www.tcs.com',
    industry: 'IT Services & Consulting',
    companyType: 'IT Services & Consulting',
    description:
      'Digital engineering wing of Tata Consultancy Services focusing on enterprise Java, cloud modernization, and scalable platforms.',
    yearEstablished: '1968',
    companySize: '5,000+ Employees',
    address: {
      addressLine1: 'Sahyadri Park, Plot 2 & 3, Rajiv Gandhi Infotech Park',
      addressLine2: 'Phase 3, Hinjawadi',
      city: 'Pune',
      state: 'Maharashtra',
      pinCode: '411057',
      country: 'India',
    },
    partnershipStatus: 'Active Partner',
    hiringRelationshipType: 'Campus Placement Partner',
    preferredHiringRoles: ['Backend Java Developer', 'Systems Engineer', 'Full-Stack Developer'],
    hiringDepartments: ['BFSI Technology', 'Enterprise Cloud', 'Digital Engineering'],
    requiredSkills: ['Java', 'Spring Boot', 'PostgreSQL', 'REST APIs', 'Git'],
    partnershipNotes: 'High intake for Java Enterprise Development cohort.',
    currentlyHiring: true,
    companyStatus: 'Active',
    agreement: {
      status: 'Active',
      startDate: '2026-05-01',
      endDate: '2027-04-30',
      document: {
        id: 'agr-doc-105',
        fileName: 'TCS_Digital_Institute_MOU_2026.pdf',
        fileSizeBytes: 912300,
        mimeType: 'application/pdf',
        uploadedDate: '2026-05-06',
        uploadedBy: 'Kunal Patil',
        summaryText:
          'Institutional Campus Hiring MOU covering TCS Digital and Ninja assessment schedules.',
      },
      internalRemarks: 'Standard annual institute accreditation valid through April 2027.',
    },
    dateAdded: '2026-04-26',
    lastUpdated: '2026-12-02',
    history: [
      {
        id: 'hist-105-1',
        action: 'Company Created',
        actor: 'Kunal Patil',
        timestamp: '26 Apr 2026, 01:05 PM',
        details: 'Added TCS Digital hiring partner profile.',
      },
    ],
  },
  {
    id: 'comp-106',
    name: 'Zoho Corporation',
    initials: 'ZC',
    logoTint: 'bg-amber-50 text-amber-800',
    website: 'https://www.zohocorp.com',
    industry: 'Enterprise Software & SaaS',
    companyType: 'Enterprise SaaS',
    description:
      'Suite of cloud business productivity, CRM, finance, and developer software built and engineered in India for global teams.',
    yearEstablished: '1996',
    companySize: '5,000+ Employees',
    address: {
      addressLine1: 'Estancia IT Park, Plot 140 & 151, GST Road',
      addressLine2: 'Vallancherry, Guduvanchery',
      city: 'Chennai',
      state: 'Tamil Nadu',
      pinCode: '603202',
      country: 'India',
    },
    partnershipStatus: 'Active Partner',
    hiringRelationshipType: 'Direct Referral Partner',
    preferredHiringRoles: ['Software Developer Trainee', 'QA Automation Engineer', 'Technical Support'],
    hiringDepartments: ['Zoho CRM', 'Zoho Books', 'ManageEngine'],
    requiredSkills: ['C++', 'Java', 'JavaScript', 'Data Structures', 'SQL'],
    partnershipNotes:
      'Strong focus on algorithmic problem-solving and clean object-oriented programming.',
    currentlyHiring: true,
    companyStatus: 'Active',
    agreement: {
      status: 'Not Available',
      startDate: '',
      endDate: '',
      document: null,
      internalRemarks:
        'Operates via direct campus drive invitations without a formal signed MOU.',
    },
    dateAdded: '2026-09-14',
    lastUpdated: '2026-12-01',
    history: [
      {
        id: 'hist-106-1',
        action: 'Company Created',
        actor: 'Kunal Patil',
        timestamp: '14 Sep 2026, 10:45 AM',
        details: 'Created Zoho Corporation profile (no formal MOU required).',
      },
    ],
  },
  {
    id: 'comp-107',
    name: 'KPMG Global',
    initials: 'KG',
    logoTint: 'bg-teal-50 text-teal-700',
    website: 'https://kpmg.com/in',
    industry: 'Professional Services & Advisory',
    companyType: 'Analytics & Advisory',
    description:
      'Technology advisory, cybersecurity, cloud risk, and data analytics practice serving Fortune 500 enterprises.',
    yearEstablished: '1993',
    companySize: '5,000+ Employees',
    address: {
      addressLine1: 'RMZ Ecoworld, Campus 7, Outer Ring Road',
      addressLine2: 'Bellandur',
      city: 'Bengaluru',
      state: 'Karnataka',
      pinCode: '560103',
      country: 'India',
    },
    partnershipStatus: 'Active Partner',
    hiringRelationshipType: 'Campus Placement Partner',
    preferredHiringRoles: ['Technology Analyst', 'Data & Risk Consultant', 'Cloud Security Associate'],
    hiringDepartments: ['Tech Consulting', 'Data Analytics', 'Cyber Advisory'],
    requiredSkills: ['Python', 'SQL', 'Power BI', 'Cloud Fundamentals', 'Communication'],
    partnershipNotes: 'Campus interview drive scheduled for December 2026 cohort.',
    currentlyHiring: true,
    companyStatus: 'Active',
    agreement: {
      status: 'Active',
      startDate: '2026-07-01',
      endDate: '2027-06-30',
      document: {
        id: 'agr-doc-107',
        fileName: 'KPMG_Global_Campus_Partner_Agreement_2026.pdf',
        fileSizeBytes: 689400,
        mimeType: 'application/pdf',
        uploadedDate: '2026-07-03',
        uploadedBy: 'Kunal Patil',
        summaryText:
          'Advisory campus recruitment agreement outlining shortlisting criteria and campus logistics.',
      },
      internalRemarks: 'Approved by legal and institute director.',
    },
    dateAdded: '2026-06-29',
    lastUpdated: '2026-12-05',
    history: [
      {
        id: 'hist-107-1',
        action: 'Company Created',
        actor: 'Kunal Patil',
        timestamp: '29 Jun 2026, 04:00 PM',
        details: 'Onboarded KPMG Global under Professional Services & Advisory.',
      },
    ],
  },
  {
    id: 'comp-108',
    name: 'PubMatic India',
    initials: 'PM',
    logoTint: 'bg-blue-50 text-[#2563EB]',
    website: 'https://pubmatic.com',
    industry: 'AdTech & Digital Media',
    companyType: 'Product-Based',
    description:
      'Independent programmatic digital advertising cloud infrastructure processing trillions of daily real-time bids.',
    yearEstablished: '2006',
    companySize: '1,001–5,000 Employees',
    address: {
      addressLine1: 'Amar Paradigm, 6th Floor, Baner Road',
      addressLine2: 'Baner',
      city: 'Pune',
      state: 'Maharashtra',
      pinCode: '411045',
      country: 'India',
    },
    partnershipStatus: 'Potential Partner',
    hiringRelationshipType: 'Internship & PPO Partner',
    preferredHiringRoles: ['Junior Frontend Engineer', 'C++ Systems Intern', 'SDET'],
    hiringDepartments: ['Ad Server Core', 'UI Platform', 'QA Infrastructure'],
    requiredSkills: ['React', 'JavaScript', 'C++', 'Linux', 'Selenium'],
    partnershipNotes: 'Initial campus collaboration talks underway for Q1 2027 internship intake.',
    currentlyHiring: false,
    companyStatus: 'On Hold',
    agreement: {
      status: 'Pending',
      startDate: '2027-01-01',
      endDate: '2027-12-31',
      document: {
        id: 'agr-doc-108',
        fileName: 'PubMatic_Draft_Internship_MOU_2027.pdf',
        fileSizeBytes: 412600,
        mimeType: 'application/pdf',
        uploadedDate: '2026-11-22',
        uploadedBy: 'Kunal Patil',
        summaryText:
          'Draft 2027 Internship & Campus Hiring MOU currently under HR legal review.',
      },
      internalRemarks: 'Pending final HR sign-off before Q1 drive announcement.',
    },
    dateAdded: '2026-11-18',
    lastUpdated: '2026-11-26',
    history: [
      {
        id: 'hist-108-1',
        action: 'Company Created',
        actor: 'Kunal Patil',
        timestamp: '18 Nov 2026, 03:15 PM',
        details: 'Added PubMatic India as a Potential Partner for 2027 cycle.',
      },
      {
        id: 'hist-108-2',
        action: 'Agreement Updated',
        actor: 'Kunal Patil',
        timestamp: '22 Nov 2026, 05:00 PM',
        details: 'Uploaded draft MOU pending signature.',
      },
    ],
  },
  {
    id: 'comp-109',
    name: 'Tech Mahindra',
    initials: 'TM',
    logoTint: 'bg-rose-50 text-rose-700',
    website: 'https://www.techmahindra.com',
    industry: 'IT Services & Consulting',
    companyType: 'IT Services & Consulting',
    description:
      'Digital transformation, consulting, telecom engineering, and QA automation enterprise services provider.',
    yearEstablished: '1986',
    companySize: '5,000+ Employees',
    address: {
      addressLine1: 'Plot 1, Rajiv Gandhi Infotech Park, Phase 3',
      addressLine2: 'Hinjawadi',
      city: 'Pune',
      state: 'Maharashtra',
      pinCode: '411057',
      country: 'India',
    },
    partnershipStatus: 'Past Partner',
    hiringRelationshipType: 'Pooled Campus Drive',
    preferredHiringRoles: ['SDET Associate', 'Associate Software Engineer'],
    hiringDepartments: ['Quality Engineering', 'Telecom Digital'],
    requiredSkills: ['Java', 'Selenium', 'TestNG', 'API Testing', 'SQL'],
    partnershipNotes: 'Paused fresher drives after Nov 2026 QA intake; revisit next semester.',
    currentlyHiring: false,
    companyStatus: 'Inactive',
    agreement: {
      status: 'Expired',
      startDate: '2025-09-01',
      endDate: '2026-08-31',
      document: {
        id: 'agr-doc-109',
        fileName: 'TechMahindra_QA_Drive_Agreement_2025.pdf',
        fileSizeBytes: 538120,
        mimeType: 'application/pdf',
        uploadedDate: '2025-09-03',
        uploadedBy: 'Kunal Patil',
        summaryText:
          'Completed 2025–26 QA & Automation fresher campus drive agreement.',
      },
      internalRemarks: 'Agreement expired in August 2026; company marked inactive for current cycle.',
    },
    dateAdded: '2025-08-24',
    lastUpdated: '2026-11-30',
    history: [
      {
        id: 'hist-109-1',
        action: 'Company Created',
        actor: 'Kunal Patil',
        timestamp: '24 Aug 2025, 11:00 AM',
        details: 'Onboarded Tech Mahindra for QA & Automation hiring.',
      },
      {
        id: 'hist-109-2',
        action: 'Status Changed',
        actor: 'Kunal Patil',
        timestamp: '30 Nov 2026, 06:10 PM',
        details: 'Updated company status to Inactive following cycle completion.',
      },
    ],
  },
  {
    id: 'comp-110',
    name: 'Druva Software',
    initials: 'DS',
    logoTint: 'bg-indigo-50 text-indigo-700',
    website: 'https://www.druva.com',
    industry: 'Cloud & Data Protection',
    companyType: 'Cloud & Infrastructure',
    description:
      '100% SaaS data security and cloud backup platform built natively on AWS for enterprise cyber resilience.',
    yearEstablished: '2008',
    companySize: '1,001–5,000 Employees',
    address: {
      addressLine1: '10th Floor, Tower B, Panchshil Business Park',
      addressLine2: 'Balewadi High Street',
      city: 'Pune',
      state: 'Maharashtra',
      pinCode: '411045',
      country: 'India',
    },
    partnershipStatus: 'Potential Partner',
    hiringRelationshipType: 'Lateral & Fresher Hiring',
    preferredHiringRoles: ['Cloud DevOps Engineer', 'Python Backend Engineer'],
    hiringDepartments: ['Cloud Platform', 'Site Reliability Engineering'],
    requiredSkills: ['AWS', 'Python', 'Kubernetes', 'Terraform', 'Linux'],
    partnershipNotes: 'Introduced via alumni network; awaiting recruiter point-of-contact assignment.',
    currentlyHiring: false,
    companyStatus: 'On Hold',
    agreement: {
      status: 'Not Available',
      startDate: '',
      endDate: '',
      document: null,
      internalRemarks: 'No agreement drafted yet; initial discovery call planned.',
    },
    dateAdded: '2026-12-02',
    lastUpdated: '2026-12-04',
    history: [
      {
        id: 'hist-110-1',
        action: 'Company Created',
        actor: 'Kunal Patil',
        timestamp: '02 Dec 2026, 12:25 PM',
        details: 'Logged Druva Software as a Potential Cloud & DevOps partner.',
      },
    ],
  },
];

export const SEEDED_COMPANY_CONTACTS: CompanyContactRecord[] = [
  {
    id: 'cont-201',
    companyId: 'comp-101',
    fullName: 'Anjali Deshpande',
    initials: 'AD',
    avatarTint: 'bg-blue-50 text-[#2563EB]',
    designation: 'Campus Hiring Lead',
    officialEmail: 'anjali.deshpande@edgeverve.com',
    mobileNumber: '9822410982',
    alternateMobile: '9822410900',
    contactType: 'Primary Recruiter',
    linkedInUrl: 'https://www.linkedin.com/in/anjali-deshpande-hr',
    internalNotes: 'Primary POC for all Pune campus drives, MOU renewals, and final offer releases.',
    status: 'Active',
    createdDate: '2026-04-02',
    lastUpdated: '2026-12-04',
  },
  {
    id: 'cont-202',
    companyId: 'comp-101',
    fullName: 'Vikramaditya Rao',
    initials: 'VR',
    avatarTint: 'bg-indigo-50 text-indigo-700',
    designation: 'Technical Panel Coordinator',
    officialEmail: 'vikramaditya.rao@edgeverve.com',
    mobileNumber: '9860124455',
    alternateMobile: '',
    contactType: 'Placement Coordinator',
    linkedInUrl: 'https://www.linkedin.com/in/vikram-rao-finacle',
    internalNotes: 'Coordinates coding platform setup and Round 2 Java technical panelists.',
    status: 'Active',
    createdDate: '2026-11-18',
    lastUpdated: '2026-12-04',
  },
  {
    id: 'cont-203',
    companyId: 'comp-102',
    fullName: 'Sandeep Kulkarni',
    initials: 'SK',
    avatarTint: 'bg-emerald-50 text-emerald-700',
    designation: 'Senior Talent Acquisition Manager',
    officialEmail: 'sandeep_kulkarni@persistent.com',
    mobileNumber: '9823098711',
    alternateMobile: '9823098712',
    contactType: 'Primary Recruiter',
    linkedInUrl: 'https://www.linkedin.com/in/sandeep-kulkarni-ta',
    internalNotes: 'Handles Cloud & DevOps and Full-Stack fresher intake for Pune center.',
    status: 'Active',
    createdDate: '2026-06-12',
    lastUpdated: '2026-12-03',
  },
  {
    id: 'cont-204',
    companyId: 'comp-102',
    fullName: 'Neha Joshi',
    initials: 'NJ',
    avatarTint: 'bg-purple-50 text-purple-700',
    designation: 'HR Operations Specialist',
    officialEmail: 'neha_joshi@persistent.com',
    mobileNumber: '9765001122',
    alternateMobile: '',
    contactType: 'HR Manager',
    linkedInUrl: '',
    internalNotes: 'Issues offer letters and tracks student onboarding documentation.',
    status: 'Active',
    createdDate: '2026-09-10',
    lastUpdated: '2026-12-01',
  },
  {
    id: 'cont-205',
    companyId: 'comp-103',
    fullName: 'Ritika Menon',
    initials: 'RM',
    avatarTint: 'bg-sky-50 text-sky-700',
    designation: 'University Recruiting Lead',
    officialEmail: 'ritika.menon@razorpay.com',
    mobileNumber: '9845671209',
    alternateMobile: '',
    contactType: 'Primary Recruiter',
    linkedInUrl: 'https://www.linkedin.com/in/ritika-menon-razorpay',
    internalNotes: 'Prefers GitHub and live portfolio links alongside candidate resumes.',
    status: 'Active',
    createdDate: '2026-07-28',
    lastUpdated: '2026-12-05',
  },
  {
    id: 'cont-206',
    companyId: 'comp-104',
    fullName: 'Prashant Sawant',
    initials: 'PS',
    avatarTint: 'bg-teal-50 text-teal-700',
    designation: 'Campus Relations Partner',
    officialEmail: 'prashant.sawant@capgemini.com',
    mobileNumber: '9820112233',
    alternateMobile: '9820112234',
    contactType: 'Primary Recruiter',
    linkedInUrl: 'https://www.linkedin.com/in/prashant-sawant-capgemini',
    internalNotes: 'Following up on 2026–27 campus agreement renewal.',
    status: 'Active',
    createdDate: '2025-10-28',
    lastUpdated: '2026-11-29',
  },
  {
    id: 'cont-207',
    companyId: 'comp-104',
    fullName: 'Shruti Nair',
    initials: 'SN',
    avatarTint: 'bg-amber-50 text-amber-800',
    designation: 'Talent Acquisition Executive',
    officialEmail: 'shruti.nair@capgemini.com',
    mobileNumber: '9820554433',
    alternateMobile: '',
    contactType: 'Talent Acquisition',
    linkedInUrl: '',
    internalNotes: 'Coordinates Data Analytics SQL and Power BI shortlist sheets.',
    status: 'Active',
    createdDate: '2026-11-25',
    lastUpdated: '2026-12-03',
  },
  {
    id: 'cont-208',
    companyId: 'comp-105',
    fullName: 'Rajeshwari Iyer',
    initials: 'RI',
    avatarTint: 'bg-purple-50 text-purple-700',
    designation: 'Academic Interface Manager',
    officialEmail: 'rajeshwari.iyer@tcs.com',
    mobileNumber: '9822998811',
    alternateMobile: '',
    contactType: 'Primary Recruiter',
    linkedInUrl: 'https://www.linkedin.com/in/rajeshwari-iyer-tcs',
    internalNotes: 'Manages Pune West region institutional MOU and TCS Digital shortlists.',
    status: 'Active',
    createdDate: '2026-04-26',
    lastUpdated: '2026-12-02',
  },
  {
    id: 'cont-209',
    companyId: 'comp-106',
    fullName: 'Karthik Subramanian',
    initials: 'KS',
    avatarTint: 'bg-amber-50 text-amber-800',
    designation: 'Technical Recruiting Specialist',
    officialEmail: 'karthik.s@zohocorp.com',
    mobileNumber: '9840123499',
    alternateMobile: '',
    contactType: 'Primary Recruiter',
    linkedInUrl: 'https://www.linkedin.com/in/karthik-subramanian-zoho',
    internalNotes: 'Conducts direct coding assessments for Software Developer Trainee roles.',
    status: 'Active',
    createdDate: '2026-09-14',
    lastUpdated: '2026-12-01',
  },
  {
    id: 'cont-210',
    companyId: 'comp-107',
    fullName: 'Meenakshi Bhatia',
    initials: 'MB',
    avatarTint: 'bg-teal-50 text-teal-700',
    designation: 'Campus Recruitment Manager',
    officialEmail: 'mbhatia@kpmg.com',
    mobileNumber: '9811445566',
    alternateMobile: '9811445500',
    contactType: 'Primary Recruiter',
    linkedInUrl: 'https://www.linkedin.com/in/meenakshi-bhatia-kpmg',
    internalNotes: 'Confirming Lab 3 logistics for December 8 Technology Analyst interviews.',
    status: 'Active',
    createdDate: '2026-06-29',
    lastUpdated: '2026-12-05',
  },
  {
    id: 'cont-211',
    companyId: 'comp-108',
    fullName: 'Ameya Patwardhan',
    initials: 'AP',
    avatarTint: 'bg-blue-50 text-[#2563EB]',
    designation: 'Engineering Talent Partner',
    officialEmail: 'ameya.patwardhan@pubmatic.com',
    mobileNumber: '9850778899',
    alternateMobile: '',
    contactType: 'Primary Recruiter',
    linkedInUrl: 'https://www.linkedin.com/in/ameya-patwardhan',
    internalNotes: 'Reviewing 2027 internship MOU with legal team.',
    status: 'Active',
    createdDate: '2026-11-28',
    lastUpdated: '2026-12-02',
  },
  {
    id: 'cont-212',
    companyId: 'comp-109',
    fullName: 'Deepak Malhotra',
    initials: 'DM',
    avatarTint: 'bg-rose-50 text-rose-700',
    designation: 'HR Business Partner',
    officialEmail: 'deepak.malhotra@techmahindra.com',
    mobileNumber: '9822312231',
    alternateMobile: '',
    contactType: 'Primary Recruiter',
    linkedInUrl: '',
    internalNotes: 'Moved to lateral hiring team; awaiting replacement campus POC.',
    status: 'Inactive',
    createdDate: '2025-08-24',
    lastUpdated: '2026-11-30',
  },
];
