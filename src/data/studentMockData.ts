import { DASHBOARD_STUDENT } from './dashboardMockData';

export interface StudentPersonalInfo {
  avatarUrl: string;
  fullName: string;
  studentId: string;
  email: string;
  mobile: string;
  dateOfBirth: string;
  gender: string;
  address: string;
}

export interface StudentEducationInfo {
  qualification: string;
  college: string;
  university: string;
  passingYear: string;
  score: string;
}

export interface StudentProject {
  id: string;
  title: string;
  techStack: string;
  summary: string;
}

export interface StudentCertification {
  id: string;
  title: string;
  issuer: string;
  year: string;
}

export interface StudentProfessionalInfo {
  technicalSkills: string[];
  softSkills: string[];
  certifications: StudentCertification[];
  projects: StudentProject[];
  internshipExperience: {
    role: string;
    organization: string;
    duration: string;
    summary: string;
  };
  workExperience: {
    role: string;
    organization: string;
    duration: string;
    summary: string;
  };
}

export interface StudentResumeInfo {
  fileName: string;
  uploadedAt: string;
  fileSize: string;
  headline: string;
  summary: string;
}

export interface StudentFullProfile {
  profileCompletion: number;
  emailVerified: boolean;
  lastPasswordChanged: string;
  personal: StudentPersonalInfo;
  education: StudentEducationInfo;
  professional: StudentProfessionalInfo;
  resume: StudentResumeInfo;
}

export interface HelpFaqItem {
  id: string;
  question: string;
  answer: string;
}

export const STUDENT_FULL_PROFILE: StudentFullProfile = {
  profileCompletion: DASHBOARD_STUDENT.profileCompletion,
  emailVerified: true,
  lastPasswordChanged: 'Updated Oct 18, 2026',
  personal: {
    avatarUrl: DASHBOARD_STUDENT.avatarUrl,
    fullName: DASHBOARD_STUDENT.fullName,
    studentId: DASHBOARD_STUDENT.studentId,
    email: DASHBOARD_STUDENT.email,
    mobile: DASHBOARD_STUDENT.mobile,
    dateOfBirth: 'May 14, 2003',
    gender: 'Male',
    address: 'Koramangala 4th Block, Bengaluru, Karnataka 560034',
  },
  education: {
    qualification: 'B.Tech in Computer Science & Engineering',
    college: 'TechnoKraft',
    university: 'Visvesvaraya Technological University',
    passingYear: '2026',
    score: '8.6 CGPA (84.2%)',
  },
  professional: {
    technicalSkills: [
      'Java',
      'Spring Boot',
      'React',
      'TypeScript',
      'Python',
      'PostgreSQL',
      'REST APIs',
      'Git & GitHub',
    ],
    softSkills: [
      'Structured Problem Solving',
      'Cross-Team Collaboration',
      'Technical Communication',
      'Agile Sprint Delivery',
    ],
    certifications: [
      {
        id: 'cert-1',
        title: 'Java Full-Stack Engineering Professional',
        issuer: 'TechnoKraft',
        year: '2026',
      },
      {
        id: 'cert-2',
        title: 'AWS Cloud Practitioner Essentials',
        issuer: 'Amazon Web Services Training',
        year: '2025',
      },
    ],
    projects: [
      {
        id: 'proj-1',
        title: 'CampusFlow — Placement Tracker API',
        techStack: 'Java · Spring Boot · PostgreSQL · React',
        summary:
          'Built a role-based placement workflow tracker supporting automated interview slot scheduling and status auditing.',
      },
      {
        id: 'proj-2',
        title: 'CodePulse — Real-Time Assessment Sandbox',
        techStack: 'Python · FastAPI · TypeScript · Tailwind CSS',
        summary:
          'Designed a timed coding assessment interface with test-case evaluation and instant performance summaries.',
      },
    ],
    internshipExperience: {
      role: 'Software Development Intern',
      organization: 'NovaStack Labs, Bengaluru',
      duration: 'May 2026 – Jul 2026',
      summary:
        'Implemented RESTful microservices in Spring Boot and improved dashboard query latency by 28%.',
    },
    workExperience: {
      role: 'Peer Coding Mentor (Part-time)',
      organization: 'TechnoKraft',
      duration: 'Jan 2025 – Present',
      summary:
        'Conducted weekly DSA review sessions and mock technical interviews for 40+ junior cohort students.',
    },
  },
  resume: {
    fileName: DASHBOARD_STUDENT.resumeFileName,
    uploadedAt: 'Dec 02, 2026',
    fileSize: '248 KB',
    headline: 'Full-Stack Software Engineering Candidate · Cohort 2026',
    summary:
      'Computer Science graduate trained in Java, Spring Boot, React, TypeScript, and PostgreSQL with hands-on internship delivery and 8.6 CGPA.',
  },
};

export const SUPPORT_CONTACT = {
  placementEmail: 'info@tts.net.in',
  techSupportEmail: 'info@tts.net.in',
  phone: '08645628278',
  officeLocation:
    "Office No-2, First Floor, Kanchawala Avenue, College Rd, above Viju's Dabeli, near BYK College, Kulkarni Baug, Nashik, Maharashtra 422005, India",
  officeHours: 'Mon – Sat · 09:30 am - 08:30 pm',
  placementAssistance:
    'Dedicated TechnoKraft placement coordinators assist Cohort 2026 students with resume audits, mock interviews, recruiter eligibility queries, and offer verification.',
  technicalSupport:
    'For login issues, resume upload problems, or portal display errors, email our technical helpdesk with your Student ID for a response within 1 business day.',
};

export const SUPPORT_FAQS: HelpFaqItem[] = [
  {
    id: 'faq-1',
    question: 'How do I apply for campus placement opportunities?',
    answer:
      'Open the Jobs section from the left sidebar, review eligibility and deadlines in View Details, and select Apply Now to submit your active resume.',
  },
  {
    id: 'faq-2',
    question: 'Can I update my resume when applying for a specific role?',
    answer:
      'Yes. Inside the Apply for Job confirmation modal, you can keep your current resume on file or attach an updated PDF/DOCX file before confirming.',
  },
  {
    id: 'faq-3',
    question: 'Why is the Apply button disabled on some job listings?',
    answer:
      'Applications are disabled if a job has passed its closing deadline, if you have already applied, or if your profile does not match mandatory recruiter criteria.',
  },
  {
    id: 'faq-4',
    question: 'How do I edit my academic or personal profile details?',
    answer:
      'Open My Profile from the navigation bar to edit personal details, education, skills, projects, certifications, experience, and resume anytime.',
  },
];
