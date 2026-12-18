export type AdminNotificationCategory =
  | 'Students'
  | 'Applications'
  | 'Interviews'
  | 'Placements'
  | 'Jobs'
  | 'Announcements'
  | 'System';

export const ADMIN_NOTIFICATION_CATEGORIES: AdminNotificationCategory[] = [
  'Students',
  'Applications',
  'Interviews',
  'Placements',
  'Jobs',
  'Announcements',
  'System',
];

export interface AdminNotificationRecord {
  id: string;
  title: string;
  shortMessage: string;
  fullMessage: string;
  category: AdminNotificationCategory;
  timestampLabel: string;
  dateTimeFull: string;
  createdIso: string;
  read: boolean;
  relatedModule?: string;
  relatedRoute?: string;
  relatedActionLabel?: string;
}

export const SEEDED_ADMIN_NOTIFICATIONS: AdminNotificationRecord[] = [
  {
    id: 'anotif-101',
    title: 'New Student Registered',
    shortMessage: 'A new student has registered on CareerPath.',
    fullMessage:
      'Aarav Kulkarni (Batch A — 2026, Full-Stack Web Development) has completed account registration on CareerPath.\n\nReview their enrollment profile and academic documents in Student Verification to approve placement drive eligibility.',
    category: 'Students',
    timestampLabel: 'Today, 10:30 AM',
    dateTimeFull: 'Dec 07, 2026 · 10:30 AM',
    createdIso: '2026-12-07T10:30:00',
    read: false,
    relatedModule: 'Students',
    relatedRoute: '/admin/students',
    relatedActionLabel: 'View Students',
  },
  {
    id: 'anotif-102',
    title: 'New Application Received',
    shortMessage: 'A student has applied for the Java Developer position.',
    fullMessage:
      'Vikram Joshi (TK-2026-005 · Java & Spring Boot) submitted a new application for the Java Developer opening at Infosys.\n\nTheir verified resume and academic summary are attached and ready for initial screening under Applications.',
    category: 'Applications',
    timestampLabel: 'Today, 09:45 AM',
    dateTimeFull: 'Dec 07, 2026 · 09:45 AM',
    createdIso: '2026-12-07T09:45:00',
    read: false,
    relatedModule: 'Applications',
    relatedRoute: '/admin/applications',
    relatedActionLabel: 'View Applications',
  },
  {
    id: 'anotif-103',
    title: 'Interview Scheduled',
    shortMessage: 'An interview has been scheduled for a shortlisted student.',
    fullMessage:
      'Technical Interview Round 1 for TCS Digital has been scheduled for shortlisted student Sneha Kulkarni (TK-2026-002).\n\nPanel details, video meeting link, and candidate resume are now visible in the Interviews schedule.',
    category: 'Interviews',
    timestampLabel: 'Yesterday, 03:20 PM',
    dateTimeFull: 'Dec 06, 2026 · 03:20 PM',
    createdIso: '2026-12-06T15:20:00',
    read: false,
    relatedModule: 'Interviews',
    relatedRoute: '/admin/interviews',
    relatedActionLabel: 'View Interviews',
  },
  {
    id: 'anotif-104',
    title: 'Placement Updated',
    shortMessage: "A student's placement record has been updated successfully.",
    fullMessage:
      'The placement record for Priya Nair (TK-2026-004 · UI/UX Product Design) has been updated with confirmed offer acceptance and joining date for Razorpay.\n\nSigned offer verification status is now reflected in Placement Records.',
    category: 'Placements',
    timestampLabel: 'Yesterday, 11:15 AM',
    dateTimeFull: 'Dec 06, 2026 · 11:15 AM',
    createdIso: '2026-12-06T11:15:00',
    read: false,
    relatedModule: 'Placements',
    relatedRoute: '/admin/placements/records',
    relatedActionLabel: 'View Placement Records',
  },
  {
    id: 'anotif-105',
    title: 'Job Application Deadline Approaching',
    shortMessage: 'Infosys System Engineer job opening closes in 24 hours.',
    fullMessage:
      'The active campus job opening for Infosys System Engineer (6.5 LPA) will close for student submissions tomorrow at 11:59 PM.\n\n42 eligible students have applied so far across Full-Stack Web Development and Java & Spring Boot batches.',
    category: 'Jobs',
    timestampLabel: 'Dec 05, 04:10 PM',
    dateTimeFull: 'Dec 05, 2026 · 04:10 PM',
    createdIso: '2026-12-05T16:10:00',
    read: false,
    relatedModule: 'Job Management',
    relatedRoute: '/admin/jobs/active',
    relatedActionLabel: 'View Active Jobs',
  },
  {
    id: 'anotif-106',
    title: 'Placement Drive Announcement Published',
    shortMessage: 'Winter Campus Placement Schedule is now live for final-year batches.',
    fullMessage:
      'The Winter Campus Placement Schedule announcement has been published to all eligible cohorts.\n\nStudents can now view upcoming hiring partner timelines, pre-placement talk dates, and preparation guidelines on their dashboard.',
    category: 'Announcements',
    timestampLabel: 'Dec 04, 02:00 PM',
    dateTimeFull: 'Dec 04, 2026 · 02:00 PM',
    createdIso: '2026-12-04T14:00:00',
    read: true,
    relatedModule: 'Announcements',
    relatedRoute: '/admin/announcements',
    relatedActionLabel: 'View Announcements',
  },
  {
    id: 'anotif-107',
    title: 'Student Documents Submitted for Verification',
    shortMessage: '3 students uploaded academic transcripts awaiting verification review.',
    fullMessage:
      'Three students from Batch C — 2026 have uploaded their institute ID cards and semester transcripts.\n\nReview and verify their submissions in the Student Verification queue so they can apply to active drives.',
    category: 'Students',
    timestampLabel: 'Dec 04, 10:15 AM',
    dateTimeFull: 'Dec 04, 2026 · 10:15 AM',
    createdIso: '2026-12-04T10:15:00',
    read: true,
    relatedModule: 'Student Verification',
    relatedRoute: '/admin/students/verification',
    relatedActionLabel: 'Open Verification Queue',
  },
  {
    id: 'anotif-108',
    title: 'System Maintenance Completed',
    shortMessage: 'Scheduled weekly portal maintenance finished with zero downtime.',
    fullMessage:
      'The scheduled CareerPath portal maintenance window has completed successfully.\n\nAll placement tracking modules, resume previews, and student application workflows are operating normally.',
    category: 'System',
    timestampLabel: 'Dec 02, 08:00 AM',
    dateTimeFull: 'Dec 02, 2026 · 08:00 AM',
    createdIso: '2026-12-02T08:00:00',
    read: true,
    relatedModule: 'System',
  },
];
