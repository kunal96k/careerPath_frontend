export type SkillCategory =
  | 'Programming Languages'
  | 'Frameworks'
  | 'Database'
  | 'Tools'
  | 'Soft Skills';

export type SkillProficiency = 'Beginner' | 'Intermediate' | 'Advanced';

export type EducationStatus = 'Completed' | 'Pursuing';

export type ProjectType = 'Academic' | 'Personal' | 'Internship' | 'Capstone';

export type ExperienceType = 'Internship' | 'Work Experience' | 'Freelance';

export type EmploymentPreference = 'Full-time' | 'Internship' | 'Full-time & Internship';

export type ProfileSectionId =
  | 'overview'
  | 'personal'
  | 'education'
  | 'skills'
  | 'projects'
  | 'certifications'
  | 'experience'
  | 'resume';

export interface ProfilePersonalInfo {
  firstName: string;
  middleName: string;
  lastName: string;
  fullName: string;
  studentId: string;
  isExistingTechnoKraftStudent: boolean;
  technoKraftCourse: string;
  technoKraftCompletionDate: string; // YYYY-MM-DD (skipped when not an existing TechnoKraft student)
  trainingCourse: string;
  batch: string;
  profileStatus: 'Placement Ready' | 'Active' | 'Profile Incomplete';
  avatarUrl: string;
  dateOfBirth: string; // YYYY-MM-DD
  gender: 'Male' | 'Female' | 'Non-binary' | 'Prefer not to say';
  registeredEmail: string;
  alternativeEmail: string;
  primaryMobile: string;
  alternativeMobile: string;
  addressLine: string;
  city: string;
  state: string;
  country: string;
  pinCode: string;
  careerObjective: string;
  preferredJobRole: string;
  preferredJobLocation: string;
  employmentPreference: EmploymentPreference;
  verificationStatus?: string;
  rejectionReason?: string | null;
  requestedInfoNote?: string | null;
}

export interface EducationRecord {
  id: string;
  qualification: string;
  degreeName: string;
  specialization: string;
  collegeName: string;
  universityBoard: string;
  startYear: string;
  passingYear: string;
  score: string;
  status: EducationStatus;
}

export interface ProfileSkill {
  id: string;
  name: string;
  category: SkillCategory;
  proficiency: SkillProficiency;
}

export interface ProfileProject {
  id: string;
  title: string;
  description: string;
  technologies: string[];
  projectType: ProjectType;
  startDate: string; // YYYY-MM
  endDate: string; // YYYY-MM or 'Present'
  projectUrl?: string;
  githubUrl?: string;
  imageLabel?: string;
}

export interface ProfileCertification {
  id: string;
  name: string;
  issuingOrganization: string;
  issueDate: string; // YYYY-MM
  expirationDate?: string;
  credentialId?: string;
  credentialUrl?: string;
  certificateFileName?: string;
  certificateFileSize?: string;
}

export interface ProfileAchievement {
  id: string;
  title: string;
  description: string;
  date: string; // YYYY-MM
  supportingFileName?: string;
}

export interface ProfileExperience {
  id: string;
  organization: string;
  designation: string;
  employmentType: ExperienceType;
  startDate: string; // YYYY-MM
  endDate: string; // YYYY-MM or '' when currentlyWorking
  currentlyWorking: boolean;
  location: string;
  description: string;
  responsibilities: string[];
  technologies: string[];
}

export interface ProfileResumeData {
  fileName: string;
  uploadedAt: string;
  fileSize: string;
  fileSizeBytes: number;
  fileFormat: 'PDF';
  headline: string;
  summary: string;
  objectUrl?: string;
}

export interface StudentProfileData {
  personal: ProfilePersonalInfo;
  education: EducationRecord[];
  skills: ProfileSkill[];
  projects: ProfileProject[];
  certifications: ProfileCertification[];
  achievements: ProfileAchievement[];
  experiences: ProfileExperience[];
  resume: ProfileResumeData | null;
}

export const SKILL_CATEGORIES: SkillCategory[] = [
  'Programming Languages',
  'Frameworks',
  'Database',
  'Tools',
  'Soft Skills',
];

export const SKILL_PROFICIENCIES: SkillProficiency[] = ['Beginner', 'Intermediate', 'Advanced'];

export const SUGGESTED_SKILLS_BY_CATEGORY: Record<SkillCategory, string[]> = {
  'Programming Languages': ['Java', 'Python', 'JavaScript', 'TypeScript', 'C++', 'SQL'],
  Frameworks: ['Spring Boot', 'React', 'Hibernate', 'Django', 'Node.js', 'Express.js', 'FastAPI'],
  Database: ['MySQL', 'PostgreSQL', 'MongoDB', 'Redis', 'Oracle SQL'],
  Tools: ['Git', 'GitHub', 'AWS', 'Docker', 'Postman', 'Linux', 'Kubernetes'],
  'Soft Skills': [
    'Communication',
    'Teamwork',
    'Problem Solving',
    'Leadership',
    'Time Management',
    'Presentation',
  ],
};

export const INITIAL_STUDENT_PROFILE_DATA: StudentProfileData = {
  personal: {
    firstName: 'Kunal',
    middleName: '',
    lastName: 'Patil',
    fullName: 'Kunal Patil',
    studentId: 'TTS-2026-0418',
    isExistingTechnoKraftStudent: true,
    technoKraftCourse: 'Full-Stack Software Engineering',
    technoKraftCompletionDate: '2026-10-31',
    trainingCourse: 'Full-Stack Software Engineering',
    batch: 'Cohort 2026 · Batch FS-04',
    profileStatus: 'Placement Ready',
    avatarUrl: '',
    dateOfBirth: '2003-05-14',
    gender: 'Male',
    registeredEmail: 'kunal.patil11@gmail.com',
    alternativeEmail: 'kunal.patil11@gmail.com',
    primaryMobile: '+91 98765 43210',
    alternativeMobile: '',
    addressLine: '42, 4th Block, Koramangala',
    city: 'Bengaluru',
    state: 'Karnataka',
    country: 'India',
    pinCode: '560034',
    careerObjective:
      'Computer Science graduate specializing in Java Spring Boot microservices and React TypeScript web applications. Seeking a Junior Software Engineer or Full-Stack Developer role where I can ship reliable, well-tested production software.',
    preferredJobRole: 'Full-Stack Software Engineer',
    preferredJobLocation: 'Bengaluru, Pune, Hyderabad',
    employmentPreference: 'Full-time',
  },
  education: [
    {
      id: 'edu-1',
      qualification: 'Undergraduate',
      degreeName: 'B.Tech — Computer Science & Engineering',
      specialization: 'Software Systems & Distributed Computing',
      collegeName: 'TechnoKraft',
      universityBoard: 'Visvesvaraya Technological University',
      startYear: '2022',
      passingYear: '2026',
      score: '8.6 CGPA',
      status: 'Completed',
    },
    {
      id: 'edu-2',
      qualification: 'Higher Secondary (Class XII)',
      degreeName: 'Senior Secondary Science (PCM)',
      specialization: 'Physics, Chemistry, Mathematics & Computer Science',
      collegeName: 'National Public Senior Secondary School',
      universityBoard: 'CBSE',
      startYear: '2020',
      passingYear: '2022',
      score: '92.4%',
      status: 'Completed',
    },
  ],
  skills: [
    { id: 'sk-1', name: 'Java', category: 'Programming Languages', proficiency: 'Advanced' },
    { id: 'sk-2', name: 'Python', category: 'Programming Languages', proficiency: 'Intermediate' },
    { id: 'sk-3', name: 'JavaScript', category: 'Programming Languages', proficiency: 'Advanced' },
    { id: 'sk-4', name: 'TypeScript', category: 'Programming Languages', proficiency: 'Intermediate' },
    { id: 'sk-5', name: 'Spring Boot', category: 'Frameworks', proficiency: 'Advanced' },
    { id: 'sk-6', name: 'React', category: 'Frameworks', proficiency: 'Advanced' },
    { id: 'sk-7', name: 'Hibernate', category: 'Frameworks', proficiency: 'Intermediate' },
    { id: 'sk-8', name: 'Node.js', category: 'Frameworks', proficiency: 'Intermediate' },
    { id: 'sk-9', name: 'PostgreSQL', category: 'Database', proficiency: 'Advanced' },
    { id: 'sk-10', name: 'MySQL', category: 'Database', proficiency: 'Intermediate' },
    { id: 'sk-11', name: 'MongoDB', category: 'Database', proficiency: 'Beginner' },
    { id: 'sk-12', name: 'Git', category: 'Tools', proficiency: 'Advanced' },
    { id: 'sk-13', name: 'GitHub', category: 'Tools', proficiency: 'Advanced' },
    { id: 'sk-14', name: 'Docker', category: 'Tools', proficiency: 'Intermediate' },
    { id: 'sk-15', name: 'AWS', category: 'Tools', proficiency: 'Beginner' },
    { id: 'sk-16', name: 'Communication', category: 'Soft Skills', proficiency: 'Advanced' },
    { id: 'sk-17', name: 'Teamwork', category: 'Soft Skills', proficiency: 'Advanced' },
    { id: 'sk-18', name: 'Problem Solving', category: 'Soft Skills', proficiency: 'Advanced' },
    { id: 'sk-19', name: 'Leadership', category: 'Soft Skills', proficiency: 'Intermediate' },
  ],
  projects: [
    {
      id: 'proj-1',
      title: 'CampusFlow — Placement Tracker API & Dashboard',
      description:
        'Built a role-based placement workflow tracker supporting automated interview slot scheduling, applicant screening queues, and status audit timelines for 400+ cohort students.',
      technologies: ['Java', 'Spring Boot', 'PostgreSQL', 'React', 'Tailwind CSS'],
      projectType: 'Capstone',
      startDate: '2026-07',
      endDate: '2026-10',
      projectUrl: 'https://campusflow-demo.tts.net.in',
      githubUrl: 'https://github.com/kunal-patil-dev/campusflow-tracker',
    },
    {
      id: 'proj-2',
      title: 'CodePulse — Real-Time Coding Assessment Sandbox',
      description:
        'Designed a timed coding evaluation platform with automated test-case verification, instant complexity feedback, and mentor review scorecards.',
      technologies: ['Python', 'FastAPI', 'TypeScript', 'React', 'Docker'],
      projectType: 'Academic',
      startDate: '2026-02',
      endDate: '2026-05',
      githubUrl: 'https://github.com/kunal-patil-dev/codepulse-sandbox',
    },
  ],
  certifications: [
    {
      id: 'cert-1',
      name: 'Java Full-Stack Engineering Professional',
      issuingOrganization: 'TechnoKraft',
      issueDate: '2026-09',
      credentialId: 'TTS-JFS-2026-8841',
      credentialUrl: 'https://verify.tts.net.in/TTS-JFS-2026-8841',
      certificateFileName: 'Java_FullStack_Professional_Kunal.pdf',
      certificateFileSize: '312 KB',
    },
    {
      id: 'cert-2',
      name: 'AWS Cloud Practitioner Essentials',
      issuingOrganization: 'Amazon Web Services Training',
      issueDate: '2025-11',
      expirationDate: '2028-11',
      credentialId: 'AWS-CPE-552910',
      credentialUrl: 'https://aws.amazon.com/verification',
      certificateFileName: 'AWS_Cloud_Practitioner_Certificate.pdf',
      certificateFileSize: '218 KB',
    },
  ],
  achievements: [
    {
      id: 'ach-1',
      title: '1st Place — TechnoKraft Winter Hackathon 2026',
      description:
        'Led a 3-member engineering team to build an accessible student interview prep assistant in 24 hours, winning Best Technical Execution.',
      date: '2026-08',
      supportingFileName: 'Hackathon_Winner_Citation_2026.pdf',
    },
  ],
  experiences: [
    {
      id: 'exp-1',
      organization: 'NovaStack Labs',
      designation: 'Software Development Intern',
      employmentType: 'Internship',
      startDate: '2026-05',
      endDate: '2026-07',
      currentlyWorking: false,
      location: 'Bengaluru · Hybrid',
      description:
        'Contributed to the core backend engineering squad building internal recruitment telemetry APIs and student onboarding workflows.',
      responsibilities: [
        'Implemented 14 RESTful microservices endpoints in Java Spring Boot with OpenAPI documentation.',
        'Optimized PostgreSQL query indexing, cutting analytics dashboard p95 latency by 28%.',
        'Wrote JUnit & Mockito integration tests raising service coverage from 64% to 88%.',
      ],
      technologies: ['Java', 'Spring Boot', 'PostgreSQL', 'Docker', 'Git'],
    },
    {
      id: 'exp-2',
      organization: 'TechnoKraft',
      designation: 'Peer Coding Mentor',
      employmentType: 'Work Experience',
      startDate: '2025-01',
      endDate: '',
      currentlyWorking: true,
      location: 'Bengaluru · On-site',
      description:
        'Supporting junior engineering cohorts with Data Structures, Java Spring Boot labs, and mock technical interview preparation.',
      responsibilities: [
        'Conducted weekly DSA review clinics and code walkthroughs for 40+ junior cohort students.',
        'Reviewed capstone GitHub pull requests and guided clean REST API architecture practices.',
      ],
      technologies: ['Java', 'React', 'TypeScript', 'GitHub'],
    },
  ],
  resume: {
    fileName: 'Kunal_Patil_Resume_2026.pdf',
    uploadedAt: 'Dec 02, 2026',
    fileSize: '248 KB',
    fileSizeBytes: 253952,
    fileFormat: 'PDF',
    headline: 'Full-Stack Software Engineering Candidate · Cohort 2026',
    summary:
      'Computer Science graduate trained in Java, Spring Boot, React, TypeScript, and PostgreSQL with hands-on internship delivery and 8.6 CGPA.',
  },
};
