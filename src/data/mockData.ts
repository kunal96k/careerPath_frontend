export interface MockStudentAccount {
  fullName: string;
  email: string;
  mobile: string;
  instituteName: string;
}

export const AUTH_BRAND = {
  portalName: 'CareerPath',
  brandFullName: 'CareerPath by TechnoKraft',
  instituteName: 'TechnoKraft',
  portalSubtitle: 'Student Career & Placement Portal',
  tagline: 'Your Journey. Your Career. Your Future.',
  logoUrl: '/assets/aistudio/app_iocn_light_7c595e2c.png',
  logoLightUrl: '/assets/aistudio/app_iocn_light_7c595e2c.png',
  logoDarkUrl: '/assets/aistudio/app_iocn_dark_7e764516.png',
  illustrationUrl: '/src/assets/images/auth_career_illustration_1796384702943.jpg',
  heroHeading: 'Your Career Journey Starts Here',
  heroSubtext:
    'Discover opportunities, showcase your skills and take the next step towards your professional future.',
  highlights: [
    'Explore career opportunities.',
    'Track your job applications.',
    'Connect with placement opportunities.',
  ],
};

export const MOCK_STUDENT_ACCOUNT: MockStudentAccount = {
  fullName: 'Kunal Patil',
  email: 'kunal.patil11@gmail.com',
  mobile: '+91 98765 43210',
  instituteName: 'TechnoKraft',
};

export const MOCK_ADMIN_ACCOUNT = {
  fullName: 'Placement Cell Admin',
  email: 'admin@technokraft.edu.in',
  instituteName: 'TechnoKraft',
};

export const DEMO_LOGIN_CREDENTIALS = {
  student: {
    label: 'Student Demo',
    email: MOCK_STUDENT_ACCOUNT.email,
    password: 'Student@2026',
  },
  admin: {
    label: 'Admin Demo',
    email: MOCK_ADMIN_ACCOUNT.email,
    password: 'Admin@2026',
  },
} as const;
