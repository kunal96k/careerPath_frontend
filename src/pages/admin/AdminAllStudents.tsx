import { useMemo, useState } from 'react';
import { useServerPagedList } from '../../hooks/useServerPagedList';
import {
  adminStudentsApi,
  type AdminStudentDirectoryApiResponse,
} from '../../utils/studentApi';
import { useNavigate } from 'react-router-dom';
import {
  Briefcase,
  Clock,
  Download,
  Edit3,
  Eye,
  EyeOff,
  FileText,
  KeyRound,
  Lock,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  Trash2,
  Unlock,
  UserCheck,
  UserCircle2,
  Users,
  UserX,
} from 'lucide-react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { AssignStudentJobsModal } from '../../components/admin/students/AssignStudentJobsModal';
import {
  AccountStatusBadge,
  ConfirmDialog,
  downloadTextFile,
  StudentAvatar,
  StudentsPageHeader,
  StudentStatsStrip,
  TableErrorState,
  TableLoadingSkeleton,
  TablePagination,
  ToastBanner,
  VerificationStatusBadge,
  type StatStripItem,
} from '../../components/admin/students/StudentSharedComponents';
import { EmptyState } from '../../components/common/EmptyState';
import { Modal } from '../../components/common/Modal';
import { PrimaryButton } from '../../components/common/PrimaryButton';
import { TableActionMenu } from '../../components/common/TableActionMenu';
import { useAdminStudents } from '../../context/AdminStudentsContext';
import {
  STUDENT_BATCHES,
  STUDENT_COURSES,
  type AdminStudentRecord,
  type StudentAccountStatus,
  type StudentVerificationStatus,
} from '../../data/adminStudentsMockData';
import {
  computeStudentSummaryStats,
  exportStudentsToCsv,
  filterAndSortStudents,
  formatIsoDateDisplay,
  paginateItems,
  type DateRangeFilter,
  type StudentSortOption,
} from '../../utils/adminStudentsHelpers';

export function AdminAllStudents() {
  const navigate = useNavigate();
  const {
    students,
    assignmentsByStudentId,
    isLoading: contextLoading,
    error: contextError,
    refreshStudents,
    toggleAccountStatus,
    lockAccount,
    unlockAccount,
    resetStudentPassword,
    deleteStudent,
  } = useAdminStudents();

  const [search, setSearch] = useState('');
  const [accountStatus, setAccountStatus] = useState<'All' | StudentAccountStatus>('Active');
  const [lockStatus, setLockStatus] = useState<'All' | 'unlocked' | 'locked'>('unlocked');
  const [verificationStatus, setVerificationStatus] = useState<'All' | StudentVerificationStatus>(
    'All'
  );
  const [course, setCourse] = useState('All');
  const [batch, setBatch] = useState('All');
  const [registrationDate, setRegistrationDate] = useState<DateRangeFilter>('all');
  const [sortBy, setSortBy] = useState<StudentSortOption>('date-desc');

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [serverSummary, setServerSummary] =
    useState<AdminStudentDirectoryApiResponse['summaryStats'] | null>(null);

  const serverPaged = useServerPagedList<AdminStudentRecord>({
    mode: 'admin',
    page,
    pageSize,
    deps: [
      search,
      accountStatus,
      lockStatus,
      verificationStatus,
      course,
      batch,
      sortBy,
      students.length,
    ],
    fetcher: async (token, zeroBasedPage, size) => {
      const res = await adminStudentsApi.listStudents(token, {
        search,
        accountStatus,
        lockStatus,
        verificationStatus,
        course,
        batch,
        sortBy,
        page: zeroBasedPage,
        size,
      });
      setServerSummary(res.summaryStats);
      return {
        items: res.items,
        totalItems: res.totalItems,
        totalPages: res.totalPages,
      };
    },
  });

  const avatarByStudentId = useMemo(
    () => new Map(students.map((s) => [s.id, s.avatarUrl])),
    [students]
  );

  const hydratedPageItems = useMemo(
    () =>
      serverPaged.items.map((item) => ({
        ...item,
        avatarUrl: avatarByStudentId.get(item.id) || item.avatarUrl || '',
      })),
    [serverPaged.items, avatarByStudentId]
  );

  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [detailsStudent, setDetailsStudent] = useState<AdminStudentRecord | null>(null);
  const [assignJobsTarget, setAssignJobsTarget] = useState<AdminStudentRecord | null>(null);
  const [toggleTarget, setToggleTarget] = useState<AdminStudentRecord | null>(null);
  const [lockTarget, setLockTarget] = useState<{
    student: AdminStudentRecord;
    mode: 'lock' | 'unlock';
  } | null>(null);
  const [lockReasonInput, setLockReasonInput] = useState('');
  const [resetPwdTarget, setResetPwdTarget] = useState<AdminStudentRecord | null>(null);
  const [newPasswordInput, setNewPasswordInput] = useState('');
  const [confirmPasswordInput, setConfirmPasswordInput] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [unlockOnPasswordReset, setUnlockOnPasswordReset] = useState(true);
  const [resetPwdError, setResetPwdError] = useState<string | null>(null);
  const [resetPwdSubmitting, setResetPwdSubmitting] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<AdminStudentRecord | null>(null);
  const [toast, setToast] = useState<{ type: 'success' | 'error' | 'info'; message: string } | null>(
    null
  );
  const isLoading = (contextLoading || serverPaged.isLoading) && hydratedPageItems.length === 0;
  const hasError = Boolean(contextError || serverPaged.error);

  const showToast = (type: 'success' | 'error' | 'info', message: string) => {
    setToast({ type, message });
    window.setTimeout(() => {
      setToast((curr) => (curr?.message === message ? null : curr));
    }, 4500);
  };

  const summary = useMemo(
    () => serverSummary ?? computeStudentSummaryStats(students),
    [serverSummary, students]
  );

  const statItems: StatStripItem[] = [
    {
      id: 'total',
      label: 'Total Students',
      value: summary.total,
      caption: 'Registered across active cohorts',
      icon: Users,
      tone: 'blue',
    },
    {
      id: 'active',
      label: 'Active Students',
      value: summary.active,
      caption: 'Accounts enabled for portal access',
      icon: UserCheck,
      tone: 'emerald',
    },
    {
      id: 'pending',
      label: 'Pending Verification',
      value: summary.pendingVerification,
      caption: 'Awaiting document verification',
      icon: Clock,
      tone: 'amber',
    },
    {
      id: 'inactive',
      label: 'Inactive Students',
      value: summary.inactive,
      caption: 'Deactivated or paused accounts',
      icon: UserX,
      tone: 'slate',
    },
  ];

  const filteredStudents = useMemo(
    () =>
      registrationDate === 'all'
        ? hydratedPageItems
        : filterAndSortStudents(hydratedPageItems, {
            search,
            accountStatus,
            lockStatus,
            verificationStatus,
            course,
            batch,
            registrationDate,
            sortBy,
          }),
    [
      hydratedPageItems,
      registrationDate,
      search,
      accountStatus,
      lockStatus,
      verificationStatus,
      course,
      batch,
      sortBy,
    ]
  );

  const paginated = useMemo(
    () =>
      registrationDate === 'all'
        ? {
            pageItems: filteredStudents,
            currentPage: Math.min(Math.max(1, page), serverPaged.totalPages),
            totalPages: serverPaged.totalPages,
            totalItems: serverPaged.totalItems,
            startIndex: serverPaged.startIndex,
            endIndex: serverPaged.endIndex,
          }
        : paginateItems(filteredStudents, page, pageSize),
    [filteredStudents, registrationDate, page, pageSize, serverPaged]
  );

  const hasActiveFilters =
    Boolean(search.trim()) ||
    accountStatus !== 'Active' ||
    lockStatus !== 'unlocked' ||
    verificationStatus !== 'All' ||
    course !== 'All' ||
    batch !== 'All' ||
    registrationDate !== 'all';

  const handleClearFilters = () => {
    setSearch('');
    setAccountStatus('Active');
    setLockStatus('unlocked');
    setVerificationStatus('All');
    setCourse('All');
    setBatch('All');
    setRegistrationDate('all');
    setSortBy('date-desc');
    setPage(1);
  };

  const handleExportStudents = () => {
    if (filteredStudents.length === 0) {
      showToast('info', 'No matching students to export.');
      return;
    }
    const csv = exportStudentsToCsv(filteredStudents);
    downloadTextFile('careerpath-students-export.csv', csv, 'text/csv;charset=utf-8;');
    showToast(
      'success',
      `Exported ${filteredStudents.length} student record(s) to CSV.`
    );
  };

  const handleRefreshList = () => {
    serverPaged.reload();
    void refreshStudents()
      .then(() => showToast('info', 'Student directory synced with latest records.'))
      .catch((err) => showToast('error', err instanceof Error ? err.message : 'Failed to refresh.'));
  };

  const handleConfirmToggleStatus = () => {
    if (!toggleTarget) return;
    const target = toggleTarget;
    setToggleTarget(null);
    void toggleAccountStatus(target.id)
      .then((next) => {
        if (next) {
          serverPaged.reload();
          showToast(
            'success',
            `${target.fullName}'s account is now ${next}. Verification status remains ${target.verificationStatus}.`
          );
        }
      })
      .catch((err) => showToast('error', err instanceof Error ? err.message : 'Failed to update status.'));
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    const target = deleteTarget;
    setDeleteTarget(null);
    void deleteStudent(target.id)
      .then(() => {
        serverPaged.reload();
        showToast('success', `Removed ${target.fullName} from the student directory.`);
      })
      .catch((err) => showToast('error', err instanceof Error ? err.message : 'Failed to delete student.'));
  };

  const handleConfirmLockAction = () => {
    if (!lockTarget) return;
    const { student: target, mode } = lockTarget;
    const reason = lockReasonInput.trim();
    setLockTarget(null);
    setLockReasonInput('');

    const op =
      mode === 'lock' ? lockAccount(target.id, reason || undefined) : unlockAccount(target.id);

    void op
      .then((updated) => {
        serverPaged.reload();
        if (detailsStudent?.id === updated.id) {
          setDetailsStudent(updated);
        }
        showToast(
          'success',
          mode === 'lock'
            ? `${target.fullName}'s account has been locked and signed-in sessions revoked.`
            : `${target.fullName}'s account has been unlocked and failed login attempts reset.`
        );
      })
      .catch((err) =>
        showToast('error', err instanceof Error ? err.message : 'Failed to update account lock.')
      );
  };

  const openResetPasswordModal = (student: AdminStudentRecord) => {
    setResetPwdTarget(student);
    setNewPasswordInput('');
    setConfirmPasswordInput('');
    setShowNewPassword(false);
    setShowConfirmPassword(false);
    setUnlockOnPasswordReset(true);
    setResetPwdError(null);
  };

  const handleConfirmResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetPwdTarget) return;
    const pwd = newPasswordInput;
    const confirm = confirmPasswordInput;

    if (pwd.length < 8) {
      setResetPwdError('New password must be at least 8 characters long.');
      return;
    }
    if (!/[a-zA-Z]/.test(pwd) || !/\d/.test(pwd)) {
      setResetPwdError('New password must contain both letters and numbers.');
      return;
    }
    if (pwd !== confirm) {
      setResetPwdError('New password and confirm password do not match.');
      return;
    }

    setResetPwdSubmitting(true);
    setResetPwdError(null);
    try {
      const updated = await resetStudentPassword(resetPwdTarget.id, {
        newPassword: pwd,
        confirmPassword: confirm,
        unlockAccount: unlockOnPasswordReset,
      });
      serverPaged.reload();
      if (detailsStudent?.id === updated.id) {
        setDetailsStudent(updated);
      }
      const targetName = resetPwdTarget.fullName;
      setResetPwdTarget(null);
      setNewPasswordInput('');
      setConfirmPasswordInput('');
      showToast(
        'success',
        `Password updated for ${targetName}${unlockOnPasswordReset ? ' and account unlocked' : ''}. Active sessions signed out.`
      );
    } catch (err) {
      setResetPwdError(
        err instanceof Error ? err.message : 'Unable to reset student password. Please try again.'
      );
    } finally {
      setResetPwdSubmitting(false);
    }
  };

  return (
    <AdminLayout pageTitle="All Students" breadcrumbLabel="Students">
      <div className="space-y-5 sm:space-y-6">
        <ToastBanner toast={toast} onDismiss={() => setToast(null)} />

        {/* Page Header */}
        <StudentsPageHeader
          title="All Students"
          description="Manage and monitor registered institute students across courses, batches, and verification states."
          actions={
            <>
              <PrimaryButton
                type="button"
                variant="secondary"
                fullWidth={false}
                leftIcon={<Download className="h-4 w-4" />}
                onClick={handleExportStudents}
                className="min-h-[40px] px-4 text-xs sm:text-sm"
              >
                Export Students
              </PrimaryButton>
              <PrimaryButton
                type="button"
                variant="brand"
                fullWidth={false}
                leftIcon={<Plus className="h-4 w-4" />}
                onClick={() => navigate('/admin/students/add')}
                className="min-h-[40px] px-4 text-xs sm:text-sm"
              >
                Add Student
              </PrimaryButton>
            </>
          }
        />

        {/* 4 Summary Cards */}
        <StudentStatsStrip items={statItems} ariaLabel="All students summary metrics" />

        {/* Listing Card: Search, Filters, Table & Mobile Cards, Pagination */}
        <section
          aria-label="Registered students directory"
          className="rounded-2xl border border-slate-200/90 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.03)] overflow-visible"
        >
          {/* Search & Multi-Facet Filter Toolbar */}
          <div className="border-b border-slate-200/80 p-4 sm:p-5 space-y-3">
            <div className="flex flex-col lg:flex-row lg:items-center gap-3">
              <div className="relative flex-1 min-w-0">
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Search by student name, student ID, email, or mobile number..."
                  aria-label="Search students by name, ID, email, or mobile"
                  className="w-full h-10 rounded-xl border border-slate-200 bg-slate-50/60 pl-10 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  aria-label="Sort students"
                  value={sortBy}
                  onChange={(e) => {
                    setSortBy(e.target.value as StudentSortOption);
                    setPage(1);
                  }}
                  className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 focus:border-[#2563EB] focus:outline-none cursor-pointer"
                >
                  <option value="date-desc">Sort: Newest Registered</option>
                  <option value="date-asc">Sort: Oldest Registered</option>
                  <option value="name-asc">Sort: Name (A–Z)</option>
                  <option value="name-desc">Sort: Name (Z–A)</option>
                  <option value="id-asc">Sort: Student ID (Asc)</option>
                  <option value="id-desc">Sort: Student ID (Desc)</option>
                </select>

                <button
                  type="button"
                  onClick={handleRefreshList}
                  aria-label="Refresh student list"
                  className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer whitespace-nowrap"
                >
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Refresh</span>
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setAccountStatus('Active');
                  setLockStatus('unlocked');
                  setPage(1);
                }}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold cursor-pointer whitespace-nowrap transition-colors ${
                  accountStatus === 'Active' && lockStatus === 'unlocked'
                    ? 'border-[#2563EB]/40 bg-blue-50 text-[#2563EB]'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Active &amp; Unlocked ({summary.active})</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setAccountStatus('All');
                  setLockStatus('locked');
                  setPage(1);
                }}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold cursor-pointer whitespace-nowrap transition-colors ${
                  lockStatus === 'locked'
                    ? 'border-rose-300 bg-rose-50 text-rose-700'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Locked Accounts ({summary.locked ?? 0})</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setAccountStatus('Inactive');
                  setLockStatus('All');
                  setPage(1);
                }}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold cursor-pointer whitespace-nowrap transition-colors ${
                  accountStatus === 'Inactive' && lockStatus === 'All'
                    ? 'border-amber-300 bg-amber-50 text-amber-800'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                <UserX className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Deactivated ({summary.inactive})</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setAccountStatus('All');
                  setLockStatus('All');
                  setPage(1);
                }}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold cursor-pointer whitespace-nowrap transition-colors ${
                  accountStatus === 'All' && lockStatus === 'All'
                    ? 'border-slate-400 bg-slate-100 text-slate-900'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                <Users className="h-3.5 w-3.5" aria-hidden="true" />
                <span>All Accounts ({summary.total})</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5">
              <select
                aria-label="Filter by account status"
                value={accountStatus}
                onChange={(e) => {
                  setAccountStatus(e.target.value as 'All' | StudentAccountStatus);
                  setPage(1);
                }}
                className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 focus:border-[#2563EB] focus:outline-none cursor-pointer"
              >
                <option value="Active">Account: Active</option>
                <option value="Inactive">Account: Deactivated</option>
                <option value="All">Account: All Statuses</option>
              </select>

              <select
                aria-label="Filter by lock status"
                value={lockStatus}
                onChange={(e) => {
                  setLockStatus(e.target.value as 'All' | 'unlocked' | 'locked');
                  setPage(1);
                }}
                className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 focus:border-[#2563EB] focus:outline-none cursor-pointer"
              >
                <option value="unlocked">Access: Unlocked Only</option>
                <option value="locked">Access: Locked Accounts</option>
                <option value="All">Access: All (Unlocked &amp; Locked)</option>
              </select>

              <select
                aria-label="Filter by verification status"
                value={verificationStatus}
                onChange={(e) => {
                  setVerificationStatus(e.target.value as 'All' | StudentVerificationStatus);
                  setPage(1);
                }}
                className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 focus:border-[#2563EB] focus:outline-none cursor-pointer"
              >
                <option value="All">Verification: All</option>
                <option value="Verified">Verified</option>
                <option value="Pending">Pending</option>
                <option value="Under Review">Under Review</option>
                <option value="Rejected">Rejected</option>
              </select>

              <select
                aria-label="Filter by course"
                value={course}
                onChange={(e) => {
                  setCourse(e.target.value);
                  setPage(1);
                }}
                className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 focus:border-[#2563EB] focus:outline-none cursor-pointer"
              >
                <option value="All">Course: All Courses</option>
                {STUDENT_COURSES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filter by batch"
                value={batch}
                onChange={(e) => {
                  setBatch(e.target.value);
                  setPage(1);
                }}
                className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 focus:border-[#2563EB] focus:outline-none cursor-pointer"
              >
                <option value="All">Batch: All Batches</option>
                {STUDENT_BATCHES.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filter by registration date"
                value={registrationDate}
                onChange={(e) => {
                  setRegistrationDate(e.target.value as DateRangeFilter);
                  setPage(1);
                }}
                className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 focus:border-[#2563EB] focus:outline-none cursor-pointer"
              >
                <option value="all">Registered: Any Date</option>
                <option value="today">Today</option>
                <option value="7d">Last 7 Days</option>
                <option value="30d">Last 30 Days</option>
                <option value="90d">Last 90 Days</option>
              </select>
            </div>

            {hasActiveFilters && (
              <div className="flex items-center justify-between gap-2 pt-1">
                <p className="text-xs text-slate-500">
                  Showing <strong className="text-slate-900">{paginated.totalItems}</strong> of{' '}
                  {summary.total} students
                </p>
                <button
                  type="button"
                  onClick={handleClearFilters}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB] hover:text-[#1D4ED8] cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Clear all filters</span>
                </button>
              </div>
            )}
          </div>

          {/* Table / Card Content */}
          {isLoading ? (
            <TableLoadingSkeleton rows={6} />
          ) : hasError ? (
            <TableErrorState onRetry={handleRefreshList} />
          ) : paginated.pageItems.length === 0 ? (
            <div className="py-8">
              <EmptyState
                icon={<Users className="h-5 w-5" />}
                title="No matching students found"
                description="Try clearing your search or adjusting the course, batch, verification, or account filters."
              />
              {hasActiveFilters && (
                <div className="flex justify-center mt-1">
                  <PrimaryButton
                    type="button"
                    variant="secondary"
                    fullWidth={false}
                    onClick={handleClearFilters}
                    className="min-h-[38px] text-xs px-4"
                  >
                    Clear All Filters
                  </PrimaryButton>
                </div>
              )}
            </div>
          ) : (
            <>
              {/* Desktop Table (lg+) */}
              <div className="hidden lg:block overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200/80 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                      <th className="py-3 pl-4 pr-2.5">Student</th>
                      <th className="py-3 px-2.5 whitespace-nowrap">Student ID</th>
                      <th className="py-3 px-2.5">Email</th>
                      <th className="py-3 px-2.5 whitespace-nowrap">Mobile Number</th>
                      <th className="py-3 px-2.5">Course / Batch</th>
                      <th className="py-3 px-2.5 whitespace-nowrap">Reg. Date</th>
                      <th className="py-3 px-2.5 whitespace-nowrap">Verification</th>
                      <th className="py-3 px-2.5 whitespace-nowrap">Jobs</th>
                      <th className="py-3 px-2.5 whitespace-nowrap">Account</th>
                      <th className="py-3 pl-2.5 pr-4 text-right whitespace-nowrap">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {paginated.pageItems.map((student) => {
                      const isMenuOpen = openMenuId === student.id;
                      return (
                        <tr
                          key={student.id}
                          className="hover:bg-slate-50/70 transition-colors"
                        >
                          <td className="py-3 pl-4 pr-2.5">
                            <div className="flex items-center gap-2.5 min-w-0 max-w-[190px]">
                              <StudentAvatar
                                fullName={student.fullName}
                                initials={student.initials}
                                avatarTint={student.avatarTint}
                                avatarUrl={student.avatarUrl}
                                size="sm"
                              />
                              <button
                                type="button"
                                onClick={() => setDetailsStudent(student)}
                                className="min-w-0 text-left group cursor-pointer"
                              >
                                <span className="block font-semibold text-slate-900 group-hover:text-[#2563EB] truncate">
                                  {student.fullName}
                                </span>
                                <span className="block text-[11px] text-slate-500 truncate">
                                  {student.city}
                                </span>
                              </button>
                            </div>
                          </td>
                          <td className="py-3 px-2.5 font-mono text-[11.5px] font-medium text-slate-700 tabular-nums whitespace-nowrap">
                            {student.studentId}
                          </td>
                          <td className="py-3 px-2.5 text-slate-600">
                            <span
                              title={student.email}
                              className="block truncate max-w-[160px]"
                            >
                              {student.email}
                            </span>
                          </td>
                          <td className="py-3 px-2.5 font-mono text-[11.5px] text-slate-700 tabular-nums whitespace-nowrap">
                            {student.mobile}
                          </td>
                          <td className="py-3 px-2.5">
                            <div className="max-w-[160px]">
                              <p className="font-medium text-slate-800 truncate">{student.course}</p>
                              <p className="text-[11px] text-slate-500 truncate">{student.batch}</p>
                            </div>
                          </td>
                          <td className="py-3 px-2.5 font-mono text-[11px] text-slate-600 tabular-nums whitespace-nowrap">
                            {formatIsoDateDisplay(student.registrationDate)}
                          </td>
                          <td className="py-3 px-2.5 whitespace-nowrap">
                            <VerificationStatusBadge status={student.verificationStatus} />
                          </td>
                          <td className="py-3 px-2.5 whitespace-nowrap">
                            {(() => {
                              const count = (assignmentsByStudentId[student.id] ?? []).length;
                              return (
                                <button
                                  type="button"
                                  onClick={() => setAssignJobsTarget(student)}
                                  className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-semibold cursor-pointer transition-colors ${
                                    count > 0
                                      ? 'border-indigo-200 bg-indigo-50 text-indigo-700 hover:bg-indigo-100'
                                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                                  }`}
                                >
                                  <Briefcase className="h-3 w-3 shrink-0" aria-hidden="true" />
                                  <span>{count > 0 ? `${count} Assigned` : 'Assign'}</span>
                                </button>
                              );
                            })()}
                          </td>
                          <td className="py-3 px-2.5 whitespace-nowrap">
                            <AccountStatusBadge
                              status={student.accountStatus}
                              accountLocked={Boolean(student.accountLocked)}
                            />
                          </td>
                          <td className="py-3 pl-2.5 pr-4 text-right whitespace-nowrap">
                            <div className="relative inline-block text-left">
                              <TableActionMenu
                                isOpen={isMenuOpen}
                                onToggle={() =>
                                  setOpenMenuId((prev) => (prev === student.id ? null : student.id))
                                }
                                onClose={() => setOpenMenuId(null)}
                                triggerAriaLabel={`Actions for ${student.fullName}`}
                                menuAriaLabel={`Student actions for ${student.fullName}`}
                                triggerSize="md"
                                menuClassName="w-48 text-left"
                              >
                                <button
                                  type="button"
                                  role="menuitem"
                                  onClick={() => {
                                    setOpenMenuId(null);
                                    setDetailsStudent(student);
                                  }}
                                  className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer text-left"
                                >
                                  <Eye className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                                  <span>View Details</span>
                                </button>
                                <button
                                  type="button"
                                  role="menuitem"
                                  onClick={() => {
                                    setOpenMenuId(null);
                                    navigate(`/admin/students/add?edit=${student.id}`);
                                  }}
                                  className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer text-left"
                                >
                                  <Edit3 className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                                  <span>Edit Student</span>
                                </button>
                                <button
                                  type="button"
                                  role="menuitem"
                                  onClick={() => {
                                    setOpenMenuId(null);
                                    navigate(`/admin/students/profiles?student=${student.id}`);
                                  }}
                                  className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer text-left"
                                >
                                  <UserCircle2 className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                                  <span>View Profile</span>
                                </button>
                                <button
                                  type="button"
                                  role="menuitem"
                                  onClick={() => {
                                    setOpenMenuId(null);
                                    setAssignJobsTarget(student);
                                  }}
                                  className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-indigo-700 hover:bg-indigo-50/70 cursor-pointer text-left"
                                >
                                  <Briefcase className="h-3.5 w-3.5 text-indigo-500" aria-hidden="true" />
                                  <span>Assign Jobs</span>
                                </button>
                                <button
                                  type="button"
                                  role="menuitem"
                                  onClick={() => {
                                    setOpenMenuId(null);
                                    navigate(`/admin/students/resumes?student=${student.id}`);
                                  }}
                                  className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer text-left"
                                >
                                  <FileText className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                                  <span>Manage Resume</span>
                                </button>
                                <div className="my-1 border-t border-slate-100" />
                                <button
                                  type="button"
                                  role="menuitem"
                                  onClick={() => {
                                    setOpenMenuId(null);
                                    setLockReasonInput('');
                                    setLockTarget({
                                      student,
                                      mode: student.accountLocked ? 'unlock' : 'lock',
                                    });
                                  }}
                                  className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer text-left"
                                >
                                  {student.accountLocked ? (
                                    <>
                                      <Unlock className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                                      <span>Unlock Account</span>
                                    </>
                                  ) : (
                                    <>
                                      <Lock className="h-3.5 w-3.5 text-rose-600" aria-hidden="true" />
                                      <span>Lock Account</span>
                                    </>
                                  )}
                                </button>
                                <button
                                  type="button"
                                  role="menuitem"
                                  onClick={() => {
                                    setOpenMenuId(null);
                                    openResetPasswordModal(student);
                                  }}
                                  className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer text-left"
                                >
                                  <KeyRound className="h-3.5 w-3.5 text-blue-600" aria-hidden="true" />
                                  <span>Reset Password</span>
                                </button>
                                <button
                                  type="button"
                                  role="menuitem"
                                  onClick={() => {
                                    setOpenMenuId(null);
                                    setToggleTarget(student);
                                  }}
                                  className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer text-left"
                                >
                                  {student.accountStatus === 'Active' ? (
                                    <>
                                      <UserX className="h-3.5 w-3.5 text-amber-600" aria-hidden="true" />
                                      <span>Deactivate</span>
                                    </>
                                  ) : (
                                    <>
                                      <UserCheck className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                                      <span>Activate</span>
                                    </>
                                  )}
                                </button>
                                <button
                                  type="button"
                                  role="menuitem"
                                  onClick={() => {
                                    setOpenMenuId(null);
                                    setDeleteTarget(student);
                                  }}
                                  className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 cursor-pointer text-left"
                                >
                                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                  <span>Delete Student</span>
                                </button>
                              </TableActionMenu>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile & Tablet Cards (< lg) */}
              <div className="lg:hidden divide-y divide-slate-100">
                {paginated.pageItems.map((student) => (
                  <article key={student.id} className="p-4 space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <StudentAvatar
                          fullName={student.fullName}
                          initials={student.initials}
                          avatarTint={student.avatarTint}
                          avatarUrl={student.avatarUrl}
                          size="md"
                        />
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-slate-900 truncate">
                            {student.fullName}
                          </p>
                          <p className="font-mono text-[11px] text-slate-500 tabular-nums">
                            {student.studentId} · {formatIsoDateDisplay(student.registrationDate)}
                          </p>
                        </div>
                      </div>
                      <AccountStatusBadge
                        status={student.accountStatus}
                        accountLocked={Boolean(student.accountLocked)}
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs text-slate-600">
                      <p className="truncate">{student.email}</p>
                      <p className="font-mono tabular-nums">{student.mobile}</p>
                      <p className="truncate font-medium text-slate-800">
                        {(student.isExistingTechnoKraftStudent ?? Boolean(student.course))
                          ? student.course || 'TechnoKraft Student'
                          : 'External Student'}
                        {student.batch ? ` · ${student.batch}` : ''}
                      </p>
                      <div>
                        <VerificationStatusBadge status={student.verificationStatus} />
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setDetailsStudent(student)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                      >
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Details</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => navigate(`/admin/students/add?edit=${student.id}`)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                      >
                        <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => navigate(`/admin/students/profiles?student=${student.id}`)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                      >
                        <UserCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Profile</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setAssignJobsTarget(student)}
                        className="inline-flex items-center gap-1 rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 cursor-pointer"
                      >
                        <Briefcase className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>
                          Assign Jobs ({(assignmentsByStudentId[student.id] ?? []).length})
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => navigate(`/admin/students/resumes?student=${student.id}`)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                      >
                        <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Resume</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setLockReasonInput('');
                          setLockTarget({
                            student,
                            mode: student.accountLocked ? 'unlock' : 'lock',
                          });
                        }}
                        className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold cursor-pointer whitespace-nowrap ${
                          student.accountLocked
                            ? 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        {student.accountLocked ? (
                          <Unlock className="h-3.5 w-3.5" aria-hidden="true" />
                        ) : (
                          <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                        <span>{student.accountLocked ? 'Unlock' : 'Lock'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => openResetPasswordModal(student)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer whitespace-nowrap"
                      >
                        <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Reset Password</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setToggleTarget(student)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer whitespace-nowrap"
                      >
                        <span>{student.accountStatus === 'Active' ? 'Deactivate' : 'Activate'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(student)}
                        className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Delete</span>
                      </button>
                    </div>
                  </article>
                ))}
              </div>

              <TablePagination
                currentPage={paginated.currentPage}
                totalPages={paginated.totalPages}
                totalItems={paginated.totalItems}
                startIndex={paginated.startIndex}
                endIndex={paginated.endIndex}
                pageSize={pageSize}
                onPageChange={setPage}
                onPageSizeChange={(nextSize) => {
                  setPageSize(nextSize);
                  setPage(1);
                }}
              />
            </>
          )}
        </section>
      </div>

      {/* Quick Details Modal */}
      <Modal
        isOpen={Boolean(detailsStudent)}
        onClose={() => setDetailsStudent(null)}
        title={detailsStudent?.fullName ?? 'Student Details'}
        subtitle={
          detailsStudent
            ? `${detailsStudent.studentId} · ${
                (detailsStudent.isExistingTechnoKraftStudent ?? Boolean(detailsStudent.course))
                  ? detailsStudent.course || 'TechnoKraft Student'
                  : 'External / Non-TechnoKraft Student'
              }${detailsStudent.batch ? ` (${detailsStudent.batch})` : ''}`
            : undefined
        }
        maxWidthClass="max-w-lg"
        fullScreenMobile
        footer={
          detailsStudent ? (
            <div className="w-full flex flex-wrap items-center justify-end gap-2">
              <PrimaryButton
                type="button"
                variant="secondary"
                fullWidth={false}
                leftIcon={<Briefcase className="h-3.5 w-3.5" />}
                onClick={() => {
                  const target = detailsStudent;
                  setDetailsStudent(null);
                  setAssignJobsTarget(target);
                }}
                className="min-h-[38px] text-xs px-3.5"
              >
                Assign Jobs ({(assignmentsByStudentId[detailsStudent.id] ?? []).length})
              </PrimaryButton>
              <PrimaryButton
                type="button"
                variant="secondary"
                fullWidth={false}
                leftIcon={
                  detailsStudent.accountLocked ? (
                    <Unlock className="h-3.5 w-3.5" />
                  ) : (
                    <Lock className="h-3.5 w-3.5" />
                  )
                }
                onClick={() => {
                  const target = detailsStudent;
                  setLockReasonInput('');
                  setLockTarget({
                    student: target,
                    mode: target.accountLocked ? 'unlock' : 'lock',
                  });
                }}
                className="min-h-[38px] text-xs px-3.5 whitespace-nowrap"
              >
                {detailsStudent.accountLocked ? 'Unlock Account' : 'Lock Account'}
              </PrimaryButton>
              <PrimaryButton
                type="button"
                variant="secondary"
                fullWidth={false}
                leftIcon={<KeyRound className="h-3.5 w-3.5" />}
                onClick={() => openResetPasswordModal(detailsStudent)}
                className="min-h-[38px] text-xs px-3.5 whitespace-nowrap"
              >
                Reset Password
              </PrimaryButton>
              <PrimaryButton
                type="button"
                variant="secondary"
                fullWidth={false}
                onClick={() => {
                  const id = detailsStudent.id;
                  setDetailsStudent(null);
                  navigate(`/admin/students/add?edit=${id}`);
                }}
                className="min-h-[38px] text-xs px-3.5 whitespace-nowrap"
              >
                Edit Student
              </PrimaryButton>
              <PrimaryButton
                type="button"
                variant="brand"
                fullWidth={false}
                onClick={() => {
                  const id = detailsStudent.id;
                  setDetailsStudent(null);
                  navigate(`/admin/students/profiles?student=${id}`);
                }}
                className="min-h-[38px] text-xs px-3.5"
              >
                Open Full Profile
              </PrimaryButton>
            </div>
          ) : undefined
        }
      >
        {detailsStudent && (
          <div className="space-y-4">
            <div className="flex items-center gap-3.5 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5">
              <StudentAvatar
                fullName={detailsStudent.fullName}
                initials={detailsStudent.initials}
                avatarTint={detailsStudent.avatarTint}
                avatarUrl={detailsStudent.avatarUrl}
                size="lg"
              />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-slate-900">{detailsStudent.fullName}</p>
                <p className="text-xs text-slate-600 truncate">{detailsStudent.email}</p>
                <div className="mt-1.5 flex flex-wrap items-center gap-2">
                  <VerificationStatusBadge status={detailsStudent.verificationStatus} />
                  <AccountStatusBadge
                    status={detailsStudent.accountStatus}
                    accountLocked={Boolean(detailsStudent.accountLocked)}
                  />
                </div>
              </div>
            </div>

            <dl className="divide-y divide-slate-100 rounded-xl border border-slate-200/80 px-3.5 text-xs">
              <div className="py-2.5 flex items-center justify-between gap-4">
                <dt className="text-slate-500 font-medium">Mobile Number</dt>
                <dd className="font-mono text-slate-900 tabular-nums">{detailsStudent.mobile}</dd>
              </div>
              <div className="py-2.5 flex items-center justify-between gap-4">
                <dt className="text-slate-500 font-medium">Location</dt>
                <dd className="text-slate-900 text-right">
                  {[detailsStudent.city, detailsStudent.state].filter(Boolean).join(', ') || '—'}
                  {detailsStudent.pinCode ? ` (${detailsStudent.pinCode})` : ''}
                </dd>
              </div>
              <div className="py-2.5 flex items-center justify-between gap-4">
                <dt className="text-slate-500 font-medium">Qualification</dt>
                <dd className="text-slate-900 text-right">{detailsStudent.qualification || '—'}</dd>
              </div>
              <div className="py-2.5 flex items-center justify-between gap-4">
                <dt className="text-slate-500 font-medium">College / University</dt>
                <dd className="text-slate-900 text-right">{detailsStudent.college || '—'}</dd>
              </div>
              <div className="py-2.5 flex items-center justify-between gap-4">
                <dt className="text-slate-500 font-medium">Registered On</dt>
                <dd className="font-mono text-slate-900 tabular-nums">
                  {formatIsoDateDisplay(detailsStudent.registrationDate)} ·{' '}
                  {detailsStudent.registrationSource}
                </dd>
              </div>
              <div className="py-2.5 flex items-center justify-between gap-4">
                <dt className="text-slate-500 font-medium">Resume</dt>
                <dd className="text-slate-900 font-medium truncate max-w-[230px]">
                  {detailsStudent.resume ? detailsStudent.resume.fileName : 'Missing Resume'}
                </dd>
              </div>
              <div className="py-2.5 flex items-center justify-between gap-4">
                <dt className="text-slate-500 font-medium">Security Lock</dt>
                <dd className="text-right">
                  {detailsStudent.accountLocked ? (
                    <span className="font-semibold text-rose-600">
                      Locked{detailsStudent.lockReason ? ` · ${detailsStudent.lockReason}` : ''}
                    </span>
                  ) : (
                    <span className="text-emerald-700 font-medium">
                      Unlocked
                      {(detailsStudent.failedLoginAttempts ?? 0) > 0
                        ? ` (${detailsStudent.failedLoginAttempts} failed attempt(s))`
                        : ''}
                    </span>
                  )}
                </dd>
              </div>
            </dl>
          </div>
        )}
      </Modal>

      {/* Activate / Deactivate Confirmation */}
      <ConfirmDialog
        isOpen={Boolean(toggleTarget)}
        onClose={() => setToggleTarget(null)}
        onConfirm={handleConfirmToggleStatus}
        tone="warning"
        title={
          toggleTarget?.accountStatus === 'Active'
            ? 'Deactivate Student Account'
            : 'Activate Student Account'
        }
        description={
          toggleTarget?.accountStatus === 'Active'
            ? `Deactivating ${toggleTarget.fullName} (${toggleTarget.studentId}) will pause portal login access. Their verification status (${toggleTarget.verificationStatus}) will remain unchanged.`
            : `Activating ${toggleTarget?.fullName ?? ''} (${toggleTarget?.studentId ?? ''}) will restore portal login access without altering their verification status.`
        }
        confirmLabel={
          toggleTarget?.accountStatus === 'Active' ? 'Deactivate Account' : 'Activate Account'
        }
      />

      {/* Lock / Unlock Account Confirmation */}
      <ConfirmDialog
        isOpen={Boolean(lockTarget)}
        onClose={() => {
          setLockTarget(null);
          setLockReasonInput('');
        }}
        onConfirm={handleConfirmLockAction}
        tone={lockTarget?.mode === 'lock' ? 'warning' : 'primary'}
        title={
          lockTarget?.mode === 'lock' ? 'Lock Student Account' : 'Unlock Student Account'
        }
        description={
          lockTarget?.mode === 'lock'
            ? `Locking ${lockTarget.student.fullName} (${lockTarget.student.studentId}) immediately revokes active portal sessions and blocks login until an administrator unlocks the account.`
            : `Unlocking ${lockTarget?.student.fullName ?? ''} (${lockTarget?.student.studentId ?? ''}) clears any failed login lock and restores login access.${
                lockTarget?.student.lockReason ? ` Current lock reason: ${lockTarget.student.lockReason}` : ''
              }`
        }
        confirmLabel={lockTarget?.mode === 'lock' ? 'Lock Account' : 'Unlock Account'}
      >
        {lockTarget?.mode === 'lock' && (
          <div className="space-y-1.5 pt-1">
            <label
              htmlFor="admin-lock-reason-input"
              className="block text-xs font-medium text-slate-700"
            >
              Lock Reason (Optional)
            </label>
            <input
              id="admin-lock-reason-input"
              type="text"
              maxLength={240}
              value={lockReasonInput}
              onChange={(e) => setLockReasonInput(e.target.value)}
              placeholder="e.g., Suspicious login activity or placement hold"
              className="w-full h-9 rounded-lg border border-slate-300 bg-white px-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>
        )}
      </ConfirmDialog>

      {/* Admin Reset Student Password Modal */}
      <Modal
        isOpen={Boolean(resetPwdTarget)}
        onClose={() => {
          if (!resetPwdSubmitting) {
            setResetPwdTarget(null);
          }
        }}
        title="Reset Student Password"
        subtitle={
          resetPwdTarget
            ? `${resetPwdTarget.fullName} (${resetPwdTarget.studentId}) · ${resetPwdTarget.email}`
            : undefined
        }
        maxWidthClass="max-w-md"
        footer={
          <div className="w-full flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2">
            <PrimaryButton
              type="button"
              variant="secondary"
              fullWidth={false}
              disabled={resetPwdSubmitting}
              onClick={() => setResetPwdTarget(null)}
              className="min-h-[38px] w-full sm:w-auto whitespace-nowrap"
            >
              Cancel
            </PrimaryButton>
            <PrimaryButton
              type="submit"
              form="admin-reset-student-password-form"
              variant="brand"
              fullWidth={false}
              isLoading={resetPwdSubmitting}
              className="min-h-[38px] w-full sm:w-auto whitespace-nowrap"
            >
              Update Password
            </PrimaryButton>
          </div>
        }
      >
        <form
          id="admin-reset-student-password-form"
          onSubmit={handleConfirmResetPassword}
          className="space-y-4"
          noValidate
        >
          {resetPwdError && (
            <div
              role="alert"
              className="rounded-xl border border-rose-300 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-800"
            >
              {resetPwdError}
            </div>
          )}

          <div className="space-y-1.5">
            <label htmlFor="admin-student-new-pwd" className="block text-xs font-semibold text-slate-700">
              New Password <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <input
                id="admin-student-new-pwd"
                type={showNewPassword ? 'text' : 'password'}
                value={newPasswordInput}
                onChange={(e) => {
                  setNewPasswordInput(e.target.value);
                  if (resetPwdError) setResetPwdError(null);
                }}
                maxLength={128}
                placeholder="Minimum 8 chars with letters & numbers"
                className="w-full h-10 rounded-xl border border-slate-300 bg-white pl-3 pr-10 text-sm text-slate-900 focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
              <button
                type="button"
                onClick={() => setShowNewPassword((v) => !v)}
                aria-label={showNewPassword ? 'Hide new password' : 'Show new password'}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                {showNewPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="admin-student-confirm-pwd" className="block text-xs font-semibold text-slate-700">
              Confirm Password <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <input
                id="admin-student-confirm-pwd"
                type={showConfirmPassword ? 'text' : 'password'}
                value={confirmPasswordInput}
                onChange={(e) => {
                  setConfirmPasswordInput(e.target.value);
                  if (resetPwdError) setResetPwdError(null);
                }}
                maxLength={128}
                placeholder="Re-enter new password"
                className="w-full h-10 rounded-xl border border-slate-300 bg-white pl-3 pr-10 text-sm text-slate-900 focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword((v) => !v)}
                aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={unlockOnPasswordReset}
              onChange={(e) => setUnlockOnPasswordReset(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-[#2563EB] accent-[#2563EB] cursor-pointer"
            />
            <span>Automatically unlock account &amp; reset failed login counter</span>
          </label>
        </form>
      </Modal>

      {/* Destructive Delete Confirmation */}
      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        tone="danger"
        title="Delete Student Record"
        description={`Are you sure you want to permanently remove ${deleteTarget?.fullName ?? ''} (${deleteTarget?.studentId ?? ''}) from the Students directory? This action cannot be undone.`}
        confirmLabel="Delete Student"
      />

      {/* Assign Placement Jobs Modal */}
      <AssignStudentJobsModal
        student={assignJobsTarget}
        onClose={() => setAssignJobsTarget(null)}
        onNotify={showToast}
      />
    </AdminLayout>
  );
}
