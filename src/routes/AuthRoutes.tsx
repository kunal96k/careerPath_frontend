import React from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { AdminDashboard } from '../pages/AdminDashboard';
import { AdminActiveJobs } from '../pages/admin/AdminActiveJobs';
import { AdminAddCompany } from '../pages/admin/AdminAddCompany';
import { AdminAddPlacement } from '../pages/admin/AdminAddPlacement';
import { AdminAddStudent } from '../pages/admin/AdminAddStudent';
import { AdminAllAnnouncements } from '../pages/admin/AdminAllAnnouncements';
import { AdminAllApplications } from '../pages/admin/AdminAllApplications';
import { AdminAllCompanies } from '../pages/admin/AdminAllCompanies';
import { AdminAllInterviews } from '../pages/admin/AdminAllInterviews';
import { AdminAllJobs } from '../pages/admin/AdminAllJobs';
import { AdminAllStudents } from '../pages/admin/AdminAllStudents';
import { AdminApplicationReports } from '../pages/admin/AdminApplicationReports';
import { AdminAppliedApplications } from '../pages/admin/AdminAppliedApplications';
import { AdminCompanyContacts } from '../pages/admin/AdminCompanyContacts';
import { AdminCompletedInterviews } from '../pages/admin/AdminCompletedInterviews';
import { AdminCreateAnnouncement } from '../pages/admin/AdminCreateAnnouncement';
import { AdminCreateJob } from '../pages/admin/AdminCreateJob';
import { AdminExpiredJobs } from '../pages/admin/AdminExpiredJobs';
import { AdminNotifications } from '../pages/admin/AdminNotifications';
import { AdminOfferedApplications } from '../pages/admin/AdminOfferedApplications';
import { AdminPlacedStudents } from '../pages/admin/AdminPlacedStudents';
import { AdminPlacementOverview } from '../pages/admin/AdminPlacementOverview';
import { AdminPlacementRecords } from '../pages/admin/AdminPlacementRecords';
import { AdminPlacementReports } from '../pages/admin/AdminPlacementReports';
import { AdminRejectedApplications } from '../pages/admin/AdminRejectedApplications';
import { AdminResumeManagement } from '../pages/admin/AdminResumeManagement';
import { AdminScheduleInterview } from '../pages/admin/AdminScheduleInterview';
import { AdminSelectedApplications } from '../pages/admin/AdminSelectedApplications';
import { AdminShortlistedApplications } from '../pages/admin/AdminShortlistedApplications';
import { AdminStudentProfiles } from '../pages/admin/AdminStudentProfiles';
import { AdminStudentReports } from '../pages/admin/AdminStudentReports';
import { AdminStudentVerification } from '../pages/admin/AdminStudentVerification';
import { AdminUnderReviewApplications } from '../pages/admin/AdminUnderReviewApplications';
import { AdminUpcomingInterviews } from '../pages/admin/AdminUpcomingInterviews';
import { ForgotPassword } from '../pages/ForgotPassword';
import { Jobs } from '../pages/Jobs';
import { Login } from '../pages/Login';
import { MyApplications } from '../pages/MyApplications';
import { Notifications } from '../pages/Notifications';
import { ResetPassword } from '../pages/ResetPassword';
import { Signup } from '../pages/Signup';
import { StudentDashboard } from '../pages/StudentDashboard';
import { StudentProfile } from '../pages/StudentProfile';
import { VerifyEmail } from '../pages/VerifyEmail';

function SessionLoadingScreen() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] text-slate-600 text-sm font-medium">
      Verifying session...
    </div>
  );
}

function RequireAuth({
  allowedRole,
  children,
}: {
  allowedRole: 'student' | 'admin';
  children: React.ReactElement;
}) {
  const { authenticatedUser, studentToken, adminToken, isRestoringSession } = useAuth();
  const location = useLocation();

  if (isRestoringSession) {
    return <SessionLoadingScreen />;
  }

  const hasValidToken = allowedRole === 'admin' ? Boolean(adminToken) : Boolean(studentToken);
  if (!authenticatedUser || !hasValidToken) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  if (authenticatedUser.role !== allowedRole) {
    return (
      <Navigate
        to={authenticatedUser.role === 'admin' ? '/admin/dashboard' : '/dashboard'}
        replace
      />
    );
  }

  return children;
}

function PublicOnlyRoute({ children }: { children: React.ReactElement }) {
  const { authenticatedUser, studentToken, adminToken, isRestoringSession } = useAuth();

  if (isRestoringSession) {
    return <SessionLoadingScreen />;
  }

  if (authenticatedUser?.role === 'admin' && adminToken) {
    return <Navigate to="/admin/dashboard" replace />;
  }
  if (authenticatedUser?.role === 'student' && studentToken) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}

function DefaultHomeRedirect() {
  const { authenticatedUser, studentToken, adminToken, isRestoringSession } = useAuth();

  if (isRestoringSession) {
    return <SessionLoadingScreen />;
  }

  if (authenticatedUser?.role === 'admin' && adminToken) {
    return <Navigate to="/admin/dashboard" replace />;
  }
  if (authenticatedUser?.role === 'student' && studentToken) {
    return <Navigate to="/dashboard" replace />;
  }
  return <Navigate to="/login" replace />;
}

export function AuthRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<PublicOnlyRoute><Login /></PublicOnlyRoute>} />
      <Route path="/signup" element={<PublicOnlyRoute><Signup /></PublicOnlyRoute>} />
      <Route path="/verify-email" element={<VerifyEmail />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route path="/dashboard" element={<RequireAuth allowedRole="student"><StudentDashboard /></RequireAuth>} />
      <Route path="/jobs" element={<RequireAuth allowedRole="student"><Jobs /></RequireAuth>} />
      <Route path="/applications" element={<RequireAuth allowedRole="student"><MyApplications /></RequireAuth>} />
      <Route path="/notifications" element={<RequireAuth allowedRole="student"><Notifications /></RequireAuth>} />
      <Route path="/profile" element={<RequireAuth allowedRole="student"><StudentProfile /></RequireAuth>} />
      <Route path="/admin/dashboard" element={<RequireAuth allowedRole="admin"><AdminDashboard /></RequireAuth>} />
      <Route path="/admin/students" element={<RequireAuth allowedRole="admin"><AdminAllStudents /></RequireAuth>} />
      <Route path="/admin/students/add" element={<RequireAuth allowedRole="admin"><AdminAddStudent /></RequireAuth>} />
      <Route path="/admin/students/verification" element={<RequireAuth allowedRole="admin"><AdminStudentVerification /></RequireAuth>} />
      <Route path="/admin/students/profiles" element={<RequireAuth allowedRole="admin"><AdminStudentProfiles /></RequireAuth>} />
      <Route path="/admin/students/resumes" element={<RequireAuth allowedRole="admin"><AdminResumeManagement /></RequireAuth>} />
      <Route path="/admin/companies" element={<RequireAuth allowedRole="admin"><AdminAllCompanies /></RequireAuth>} />
      <Route path="/admin/companies/add" element={<RequireAuth allowedRole="admin"><AdminAddCompany /></RequireAuth>} />
      <Route path="/admin/companies/contacts" element={<RequireAuth allowedRole="admin"><AdminCompanyContacts /></RequireAuth>} />
      <Route path="/admin/jobs" element={<RequireAuth allowedRole="admin"><AdminAllJobs /></RequireAuth>} />
      <Route path="/admin/jobs/create" element={<RequireAuth allowedRole="admin"><AdminCreateJob /></RequireAuth>} />
      <Route path="/admin/jobs/active" element={<RequireAuth allowedRole="admin"><AdminActiveJobs /></RequireAuth>} />
      <Route path="/admin/jobs/expired" element={<RequireAuth allowedRole="admin"><AdminExpiredJobs /></RequireAuth>} />
      <Route path="/admin/applications" element={<RequireAuth allowedRole="admin"><AdminAllApplications /></RequireAuth>} />
      <Route path="/admin/applications/applied" element={<RequireAuth allowedRole="admin"><AdminAppliedApplications /></RequireAuth>} />
      <Route path="/admin/applications/under-review" element={<RequireAuth allowedRole="admin"><AdminUnderReviewApplications /></RequireAuth>} />
      <Route path="/admin/applications/shortlisted" element={<RequireAuth allowedRole="admin"><AdminShortlistedApplications /></RequireAuth>} />
      <Route path="/admin/applications/selected" element={<RequireAuth allowedRole="admin"><AdminSelectedApplications /></RequireAuth>} />
      <Route path="/admin/applications/offered" element={<RequireAuth allowedRole="admin"><AdminOfferedApplications /></RequireAuth>} />
      <Route path="/admin/applications/rejected" element={<RequireAuth allowedRole="admin"><AdminRejectedApplications /></RequireAuth>} />
      <Route path="/admin/interviews" element={<RequireAuth allowedRole="admin"><AdminAllInterviews /></RequireAuth>} />
      <Route path="/admin/interviews/schedule" element={<RequireAuth allowedRole="admin"><AdminScheduleInterview /></RequireAuth>} />
      <Route path="/admin/interviews/upcoming" element={<RequireAuth allowedRole="admin"><AdminUpcomingInterviews /></RequireAuth>} />
      <Route path="/admin/interviews/completed" element={<RequireAuth allowedRole="admin"><AdminCompletedInterviews /></RequireAuth>} />
      <Route path="/admin/placements" element={<RequireAuth allowedRole="admin"><AdminPlacementOverview /></RequireAuth>} />
      <Route path="/admin/placements/students" element={<RequireAuth allowedRole="admin"><AdminPlacedStudents /></RequireAuth>} />
      <Route path="/admin/placements/records" element={<RequireAuth allowedRole="admin"><AdminPlacementRecords /></RequireAuth>} />
      <Route path="/admin/placements/add" element={<RequireAuth allowedRole="admin"><AdminAddPlacement /></RequireAuth>} />
      <Route path="/admin/announcements" element={<RequireAuth allowedRole="admin"><AdminAllAnnouncements /></RequireAuth>} />
      <Route path="/admin/announcements/create" element={<RequireAuth allowedRole="admin"><AdminCreateAnnouncement /></RequireAuth>} />
      <Route path="/admin/reports/students" element={<RequireAuth allowedRole="admin"><AdminStudentReports /></RequireAuth>} />
      <Route path="/admin/reports/applications" element={<RequireAuth allowedRole="admin"><AdminApplicationReports /></RequireAuth>} />
      <Route path="/admin/reports/placements" element={<RequireAuth allowedRole="admin"><AdminPlacementReports /></RequireAuth>} />
      <Route path="/admin/notifications" element={<RequireAuth allowedRole="admin"><AdminNotifications /></RequireAuth>} />
      <Route path="/admin" element={<RequireAuth allowedRole="admin"><Navigate to="/admin/dashboard" replace /></RequireAuth>} />
      <Route path="/" element={<DefaultHomeRedirect />} />
      <Route path="*" element={<DefaultHomeRedirect />} />
    </Routes>
  );
}
