import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Download,
  ExternalLink,
  Eye,
  FileCheck,
  FileText,
  Info,
  MessageSquarePlus,
  RotateCcw,
  Search,
  ShieldAlert,
  ShieldCheck,
  ShieldX,
} from 'lucide-react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import {
  AccountStatusBadge,
  ConfirmDialog,
  StudentAvatar,
  StudentsPageHeader,
  StudentStatsStrip,
  TablePagination,
  ToastBanner,
  VerificationStatusBadge,
  type StatStripItem,
} from '../../components/admin/students/StudentSharedComponents';
import { EmptyState } from '../../components/common/EmptyState';
import { Modal } from '../../components/common/Modal';
import { PrimaryButton } from '../../components/common/PrimaryButton';
import { useAdminStudents } from '../../context/AdminStudentsContext';
import { useAuth } from '../../context/AuthContext';
import {
  STUDENT_BATCHES,
  STUDENT_COURSES,
  type AdminStudentRecord,
  type StudentSubmittedDocument,
  type StudentVerificationStatus,
} from '../../data/adminStudentsMockData';
import {
  computeVerificationStats,
  formatFileSize,
  formatIsoDateDisplay,
  paginateItems,
} from '../../utils/adminStudentsHelpers';
import { containsUnsafeHtmlOrScript } from '../../utils/inputSecurity';
import {
  downloadAuthenticatedFile,
  fetchAuthenticatedBlobUrl,
} from '../../utils/studentApi';

const STATUS_TABS: Array<'All' | StudentVerificationStatus> = [
  'All',
  'Pending',
  'Under Review',
  'Verified',
  'Rejected',
];

export function AdminStudentVerification() {
  const { adminToken } = useAuth();
  const {
    students,
    approveVerification,
    rejectVerification,
    requestVerificationInfo,
    saveVerificationRemarks,
  } = useAdminStudents();

  const [search, setSearch] = useState('');
  const [statusTab, setStatusTab] = useState<'All' | StudentVerificationStatus>('All');
  const [course, setCourse] = useState('All');
  const [batch, setBatch] = useState('All');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [reviewStudentId, setReviewStudentId] = useState<string | null>(null);
  const [remarksInput, setRemarksInput] = useState('');
  const [requestInfoOpen, setRequestInfoOpen] = useState(false);
  const [requestInfoText, setRequestInfoText] = useState('');
  const [requestInfoError, setRequestInfoError] = useState('');

  const [rejectConfirmOpen, setRejectConfirmOpen] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');
  const [rejectionError, setRejectionError] = useState('');
  const [submittingAction, setSubmittingAction] = useState(false);

  const [toast, setToast] = useState<{ type: 'success' | 'error' | 'info'; message: string } | null>(
    null
  );

  const showToast = (type: 'success' | 'error' | 'info', message: string) => {
    setToast({ type, message });
    window.setTimeout(() => {
      setToast((curr) => (curr?.message === message ? null : curr));
    }, 4500);
  };

  const reviewStudent: AdminStudentRecord | null = useMemo(
    () => (reviewStudentId ? students.find((s) => s.id === reviewStudentId) ?? null : null),
    [reviewStudentId, students]
  );

  const stats = useMemo(() => computeVerificationStats(students), [students]);

  const statItems: StatStripItem[] = [
    {
      id: 'pending',
      label: 'Total Pending',
      value: stats.pending,
      caption: 'Awaiting initial document review',
      icon: Clock,
      tone: 'amber',
    },
    {
      id: 'verified',
      label: 'Verified Students',
      value: stats.verified,
      caption: 'Identity and transcripts approved',
      icon: ShieldCheck,
      tone: 'emerald',
    },
    {
      id: 'rejected',
      label: 'Rejected Applications',
      value: stats.rejected,
      caption: 'Require corrected resubmission',
      icon: ShieldX,
      tone: 'rose',
    },
    {
      id: 'under-review',
      label: 'Verification Under Review',
      value: stats.underReview,
      caption: 'Additional info requested or checking',
      icon: ShieldAlert,
      tone: 'blue',
    },
  ];

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return students.filter((s) => {
      if (statusTab !== 'All' && s.verificationStatus !== statusTab) return false;
      if (course !== 'All' && s.course !== course) return false;
      if (batch !== 'All' && s.batch !== batch) return false;
      if (!q) return true;
      return (
        s.fullName.toLowerCase().includes(q) ||
        s.studentId.toLowerCase().includes(q) ||
        s.email.toLowerCase().includes(q)
      );
    });
  }, [students, search, statusTab, course, batch]);

  const paginated = useMemo(
    () => paginateItems(filtered, page, pageSize),
    [filtered, page, pageSize]
  );

  const openReviewModal = (student: AdminStudentRecord) => {
    setReviewStudentId(student.id);
    setRemarksInput(student.internalRemarks || '');
    setRequestInfoOpen(false);
    setRequestInfoText('');
    setRequestInfoError('');
    setRejectConfirmOpen(false);
    setRejectionReason('');
    setRejectionError('');
  };

  const handleApprove = async () => {
    if (!reviewStudent) return;
    if (containsUnsafeHtmlOrScript(remarksInput)) {
      showToast('error', 'Internal remarks cannot contain HTML or script characters.');
      return;
    }
    try {
      await approveVerification(reviewStudent.id, remarksInput.trim() || undefined);
      showToast(
        'success',
        `Approved verification for ${reviewStudent.fullName}. Account status remains ${reviewStudent.accountStatus}.`
      );
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to approve verification.');
    }
  };

  const handleConfirmReject = async () => {
    if (!reviewStudent) return;
    const trimmed = rejectionReason.trim();
    if (trimmed.length < 8) {
      setRejectionError('Please provide a clear rejection reason (at least 8 characters).');
      return;
    }
    if (containsUnsafeHtmlOrScript(trimmed)) {
      setRejectionError('Rejection reason cannot contain HTML or script characters.');
      return;
    }
    try {
      await rejectVerification(reviewStudent.id, trimmed, remarksInput.trim() || undefined);
      setRejectConfirmOpen(false);
      setRejectionReason('');
      setRejectionError('');
      showToast('info', `Rejected verification for ${reviewStudent.fullName}.`);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to reject verification.');
    }
  };

  const handleSubmitRequestInfo = async () => {
    if (!reviewStudent) return;
    const trimmed = requestInfoText.trim();
    if (trimmed.length < 8) {
      setRequestInfoError('Specify what information or documents the student needs to submit.');
      return;
    }
    if (containsUnsafeHtmlOrScript(trimmed)) {
      setRequestInfoError('Request note cannot contain HTML or script characters.');
      return;
    }
    try {
      setSubmittingAction(true);
      await requestVerificationInfo(reviewStudent.id, trimmed, remarksInput.trim() || undefined);
      setRequestInfoOpen(false);
      setRequestInfoText('');
      setRequestInfoError('');
      showToast(
        'success',
        `Requested additional information from ${reviewStudent.fullName} and moved to Under Review.`
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to request additional info.';
      setRequestInfoError(msg);
      showToast('error', msg);
    } finally {
      setSubmittingAction(false);
    }
  };

  const handleOpenDocument = async (doc: StudentSubmittedDocument, download: boolean) => {
    const url = download ? doc.downloadUrl : doc.previewUrl || doc.downloadUrl;
    if (!url || !adminToken) {
      showToast('error', 'Document preview is unavailable for this entry.');
      return;
    }
    try {
      if (download) {
        await downloadAuthenticatedFile(url, doc.name, adminToken);
        showToast('info', `Downloaded "${doc.name}".`);
      } else {
        const blobUrl = await fetchAuthenticatedBlobUrl(url, adminToken);
        window.open(blobUrl, '_blank', 'noopener,noreferrer');
      }
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Unable to load document file.');
    }
  };

  const handleSaveRemarks = async () => {
    if (!reviewStudent) return;
    const trimmed = remarksInput.trim();
    if (!trimmed) {
      showToast('error', 'Enter remarks before saving.');
      return;
    }
    if (containsUnsafeHtmlOrScript(trimmed)) {
      showToast('error', 'Remarks cannot contain HTML or script characters.');
      return;
    }
    try {
      await saveVerificationRemarks(reviewStudent.id, trimmed);
      showToast('success', `Saved internal verification remarks for ${reviewStudent.fullName}.`);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to save remarks.');
    }
  };

  const hasFilters = Boolean(search.trim()) || statusTab !== 'All' || course !== 'All' || batch !== 'All';

  return (
    <AdminLayout pageTitle="Student Verification" breadcrumbLabel="Students">
      <div className="space-y-5 sm:space-y-6">
        <ToastBanner toast={toast} onDismiss={() => setToast(null)} />

        <StudentsPageHeader
          title="Student Verification"
          description="Review submitted identity proofs and academic transcripts independently of portal account activation."
        />

        <StudentStatsStrip items={statItems} ariaLabel="Student verification summary metrics" />

        <section
          aria-label="Student verification queue"
          className="rounded-2xl border border-slate-200/90 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.03)] overflow-hidden"
        >
          {/* Status Tabs & Filters */}
          <div className="border-b border-slate-200/80 p-4 sm:p-5 space-y-3.5">
            <div className="flex flex-wrap items-center gap-1.5 rounded-xl bg-slate-100/90 p-1 w-fit max-w-full">
              {STATUS_TABS.map((tab) => {
                const active = statusTab === tab;
                const count =
                  tab === 'All'
                    ? students.length
                    : tab === 'Pending'
                      ? stats.pending
                      : tab === 'Under Review'
                        ? stats.underReview
                        : tab === 'Verified'
                          ? stats.verified
                          : stats.rejected;
                return (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => {
                      setStatusTab(tab);
                      setPage(1);
                    }}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                      active
                        ? 'bg-white text-slate-900 font-semibold shadow-2xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <span>{tab}</span>
                    <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5">
              <div className="relative md:col-span-6">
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
                  placeholder="Search student name, student ID, or email..."
                  aria-label="Search verification queue"
                  className="w-full h-9 rounded-xl border border-slate-200 bg-slate-50/60 pl-10 pr-3.5 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-[#2563EB] focus:outline-none"
                />
              </div>
              <select
                aria-label="Filter verification queue by course"
                value={course}
                onChange={(e) => {
                  setCourse(e.target.value);
                  setPage(1);
                }}
                className="md:col-span-3 h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 cursor-pointer"
              >
                <option value="All">Course: All Courses</option>
                {STUDENT_COURSES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <select
                aria-label="Filter verification queue by batch"
                value={batch}
                onChange={(e) => {
                  setBatch(e.target.value);
                  setPage(1);
                }}
                className="md:col-span-3 h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 cursor-pointer"
              >
                <option value="All">Batch: All Batches</option>
                {STUDENT_BATCHES.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>

            {hasFilters && (
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>
                  Showing <strong className="text-slate-900">{filtered.length}</strong> record(s)
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setSearch('');
                    setStatusTab('All');
                    setCourse('All');
                    setBatch('All');
                    setPage(1);
                  }}
                  className="inline-flex items-center gap-1 font-semibold text-[#2563EB] hover:text-[#1D4ED8] cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Reset Filters</span>
                </button>
              </div>
            )}
          </div>

          {paginated.pageItems.length === 0 ? (
            <EmptyState
              icon={<ShieldCheck className="h-5 w-5" />}
              title="No verification records match"
              description="Adjust the verification status tab or course/batch filters to review other student accounts."
            />
          ) : (
            <>
              {/* Desktop Verification Table */}
              <div className="hidden lg:block overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200/80 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                      <th className="py-3 pl-4 pr-2.5">Student Name</th>
                      <th className="py-3 px-2.5 whitespace-nowrap">Student ID</th>
                      <th className="py-3 px-2.5">Email</th>
                      <th className="py-3 px-2.5">Course / Batch</th>
                      <th className="py-3 px-2.5 whitespace-nowrap">Reg. Date</th>
                      <th className="py-3 px-2.5 whitespace-nowrap">Submitted Docs</th>
                      <th className="py-3 px-2.5 whitespace-nowrap">Verification Status</th>
                      <th className="py-3 pl-2.5 pr-4 text-right whitespace-nowrap">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {paginated.pageItems.map((student) => (
                      <tr key={student.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="py-3 pl-4 pr-2.5">
                          <div className="flex items-center gap-2.5 min-w-0 max-w-[185px]">
                            <StudentAvatar
                              fullName={student.fullName}
                              initials={student.initials}
                              avatarTint={student.avatarTint}
                              avatarUrl={student.avatarUrl}
                              size="sm"
                            />
                            <div className="min-w-0">
                              <p className="font-semibold text-slate-900 truncate">
                                {student.fullName}
                              </p>
                              <p className="text-[11px] text-slate-500 truncate">
                                Account: {student.accountStatus}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-2.5 font-mono text-[11.5px] font-medium text-slate-700 tabular-nums whitespace-nowrap">
                          {student.studentId}
                        </td>
                        <td className="py-3 px-2.5 text-slate-600">
                          <span title={student.email} className="block truncate max-w-[165px]">
                            {student.email}
                          </span>
                        </td>
                        <td className="py-3 px-2.5">
                          <div className="max-w-[165px]">
                            <p className="font-medium text-slate-800 truncate">{student.course}</p>
                            <p className="text-[11px] text-slate-500 truncate">{student.batch}</p>
                          </div>
                        </td>
                        <td className="py-3 px-2.5 font-mono text-[11px] text-slate-600 tabular-nums whitespace-nowrap">
                          {formatIsoDateDisplay(student.registrationDate)}
                        </td>
                        <td className="py-3 px-2.5 whitespace-nowrap">
                          <span className="inline-flex items-center gap-1.5 font-mono text-[11.5px] font-medium text-slate-700 tabular-nums">
                            <FileCheck className="h-3.5 w-3.5 text-indigo-500" aria-hidden="true" />
                            <span>
                              {student.submittedDocuments.length} file
                              {student.submittedDocuments.length === 1 ? '' : 's'}
                            </span>
                          </span>
                        </td>
                        <td className="py-3 px-2.5 whitespace-nowrap">
                          <VerificationStatusBadge status={student.verificationStatus} />
                        </td>
                        <td className="py-3 pl-2.5 pr-4 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => openReviewModal(student)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#2563EB] hover:bg-blue-50/70 hover:border-blue-200 cursor-pointer"
                          >
                            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>
                              {student.verificationStatus === 'Verified' ? 'View' : 'Review'}
                            </span>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Cards */}
              <div className="lg:hidden divide-y divide-slate-100">
                {paginated.pageItems.map((student) => (
                  <article key={student.id} className="p-4 space-y-2.5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-2.5 min-w-0">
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
                      <VerificationStatusBadge status={student.verificationStatus} />
                    </div>
                    <p className="text-xs text-slate-600 truncate">{student.email}</p>
                    <p className="text-xs font-medium text-slate-800 truncate">
                      {student.course} · {student.batch}
                    </p>
                    <div className="flex items-center justify-between pt-1">
                      <span className="text-xs text-slate-500 font-mono">
                        {student.submittedDocuments.length} submitted doc(s) · Account:{' '}
                        {student.accountStatus}
                      </span>
                      <button
                        type="button"
                        onClick={() => openReviewModal(student)}
                        className="inline-flex items-center gap-1 rounded-lg bg-[#2563EB] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#1D4ED8] cursor-pointer"
                      >
                        <span>
                          {student.verificationStatus === 'Verified' ? 'View' : 'Review'}
                        </span>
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
                onPageSizeChange={(n) => {
                  setPageSize(n);
                  setPage(1);
                }}
              />
            </>
          )}
        </section>
      </div>

      {/* Detailed Verification Review Modal */}
      <Modal
        isOpen={Boolean(reviewStudent)}
        onClose={() => setReviewStudentId(null)}
        title={`Verification Review — ${reviewStudent?.fullName ?? ''}`}
        subtitle={
          reviewStudent
            ? `${reviewStudent.studentId} · Registered ${formatIsoDateDisplay(reviewStudent.registrationDate)} via ${reviewStudent.registrationSource}`
            : undefined
        }
        maxWidthClass="max-w-3xl"
        fullScreenMobile
        footer={
          reviewStudent ? (
            <div className="w-full flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
              <PrimaryButton
                type="button"
                variant="secondary"
                fullWidth={false}
                onClick={() => setReviewStudentId(null)}
                className="min-h-[40px] px-4 text-xs"
              >
                Close
              </PrimaryButton>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setRequestInfoText(reviewStudent.requestedInfoNote || '');
                    setRequestInfoError('');
                    setRequestInfoOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 min-h-[40px] rounded-xl border border-blue-200 bg-blue-50 px-3.5 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-100 whitespace-nowrap cursor-pointer"
                >
                  <MessageSquarePlus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Request Additional Info</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setRejectConfirmOpen(true);
                    setRejectionError('');
                  }}
                  className="inline-flex items-center gap-1.5 min-h-[40px] rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100 cursor-pointer"
                >
                  <ShieldX className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Reject Verification</span>
                </button>
                <button
                  type="button"
                  onClick={handleApprove}
                  className="inline-flex items-center gap-1.5 min-h-[40px] rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700 cursor-pointer"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Approve Verification</span>
                </button>
              </div>
            </div>
          ) : undefined
        }
      >
        {reviewStudent && (
          <div className="space-y-5">
            {/* Status Separation Strip */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50/80 p-3.5">
              <div className="flex flex-wrap items-center gap-2.5">
                <div className="flex items-center gap-1.5 text-xs">
                  <span className="text-slate-500 font-medium">Verification:</span>
                  <VerificationStatusBadge status={reviewStudent.verificationStatus} />
                </div>
                <span className="text-slate-300" aria-hidden="true">
                  |
                </span>
                <div className="flex items-center gap-1.5 text-xs">
                  <span className="text-slate-500 font-medium">Portal Account:</span>
                  <AccountStatusBadge status={reviewStudent.accountStatus} />
                </div>
              </div>
              <p className="text-[11px] text-slate-500 flex items-center gap-1">
                <Info className="h-3.5 w-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                <span>Verification status is independent of account activation.</span>
              </p>
            </div>

            {reviewStudent.rejectionReason && (
              <div className="rounded-xl border border-rose-200 bg-rose-50/70 px-4 py-3 text-xs text-rose-900">
                <p className="font-semibold">Latest Rejection Reason</p>
                <p className="mt-0.5 leading-relaxed">{reviewStudent.rejectionReason}</p>
              </div>
            )}

            {reviewStudent.requestedInfoNote && (
              <div className="rounded-xl border border-blue-200 bg-blue-50/70 px-4 py-3 text-xs text-blue-900">
                <p className="font-semibold">Additional Information Requested</p>
                <p className="mt-0.5 leading-relaxed">{reviewStudent.requestedInfoNote}</p>
              </div>
            )}

            {/* Personal & Academic Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-xl border border-slate-200/80 p-4 space-y-2.5">
                <h4 className="font-display text-xs font-bold uppercase tracking-wider text-slate-500">
                  Personal Details
                </h4>
                <dl className="space-y-1.5 text-xs">
                  <div className="flex justify-between gap-2">
                    <dt className="text-slate-500">Full Name</dt>
                    <dd className="font-semibold text-slate-900 text-right">
                      {reviewStudent.fullName}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-slate-500">Email</dt>
                    <dd className="text-slate-800 text-right truncate max-w-[210px]">
                      {reviewStudent.email}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-slate-500">Mobile</dt>
                    <dd className="font-mono text-slate-800 tabular-nums">{reviewStudent.mobile}</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-slate-500">DOB / Gender</dt>
                    <dd className="text-slate-800 text-right">
                      {formatIsoDateDisplay(reviewStudent.dob)} · {reviewStudent.gender}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-slate-500">Address</dt>
                    <dd className="text-slate-800 text-right">
                      {reviewStudent.city}, {reviewStudent.state} ({reviewStudent.pinCode})
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="rounded-xl border border-slate-200/80 p-4 space-y-2.5">
                <h4 className="font-display text-xs font-bold uppercase tracking-wider text-slate-500">
                  Academic &amp; Registration Info
                </h4>
                <dl className="space-y-1.5 text-xs">
                  <div className="flex justify-between gap-2">
                    <dt className="text-slate-500">Course</dt>
                    <dd className="font-semibold text-slate-900 text-right">
                      {reviewStudent.course}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-slate-500">Batch</dt>
                    <dd className="text-slate-800 text-right">{reviewStudent.batch}</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-slate-500">Qualification</dt>
                    <dd className="text-slate-800 text-right">{reviewStudent.qualification}</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-slate-500">College</dt>
                    <dd className="text-slate-800 text-right">{reviewStudent.college}</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-slate-500">Enrollment Date</dt>
                    <dd className="font-mono text-slate-800 tabular-nums">
                      {formatIsoDateDisplay(reviewStudent.enrollmentDate)}
                    </dd>
                  </div>
                </dl>
              </div>
            </div>

            {/* Uploaded Documents */}
            <div className="space-y-2">
              <h4 className="font-display text-xs font-bold uppercase tracking-wider text-slate-500">
                Uploaded Documents ({reviewStudent.submittedDocuments.length})
              </h4>
              {reviewStudent.submittedDocuments.length === 0 ? (
                <p className="rounded-xl border border-dashed border-slate-200 px-4 py-3 text-xs text-slate-500">
                  No resume or supporting documents uploaded by this student yet.
                </p>
              ) : (
                <div className="divide-y divide-slate-100 rounded-xl border border-slate-200/80">
                  {reviewStudent.submittedDocuments.map((doc) => (
                    <div
                      key={doc.id}
                      className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-xs"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                          <FileText className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <div className="min-w-0">
                          <p className="font-semibold text-slate-900 truncate">{doc.name}</p>
                          <p className="text-[11px] text-slate-500">
                            {doc.category} · {doc.fileType} · {formatFileSize(doc.fileSizeKb)} ·{' '}
                            {formatIsoDateDisplay(doc.uploadedDate)}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {doc.previewUrl && (
                          <button
                            type="button"
                            onClick={() => void handleOpenDocument(doc, false)}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer whitespace-nowrap"
                          >
                            <ExternalLink className="h-3 w-3" aria-hidden="true" />
                            <span>View</span>
                          </button>
                        )}
                        {doc.downloadUrl && (
                          <button
                            type="button"
                            onClick={() => void handleOpenDocument(doc, true)}
                            className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1 text-[11px] font-semibold text-[#2563EB] hover:bg-blue-100 cursor-pointer whitespace-nowrap"
                          >
                            <Download className="h-3 w-3" aria-hidden="true" />
                            <span>Download</span>
                          </button>
                        )}
                        <span
                          className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap ${
                            doc.status === 'Verified'
                              ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                              : doc.status === 'Needs Update'
                                ? 'border-rose-200 bg-rose-50 text-rose-700'
                                : 'border-amber-200 bg-amber-50 text-amber-800'
                          }`}
                        >
                          {doc.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Internal Remarks */}
            <div className="space-y-2">
              <label
                htmlFor="verif-internal-remarks"
                className="block font-display text-xs font-bold uppercase tracking-wider text-slate-500"
              >
                Internal Remarks
              </label>
              <textarea
                id="verif-internal-remarks"
                rows={2}
                value={remarksInput}
                onChange={(e) => setRemarksInput(e.target.value)}
                placeholder="Add placement cell verification notes (visible to admins only)..."
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs text-slate-900 focus:border-[#2563EB] focus:outline-none"
              />
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleSaveRemarks}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Save Internal Remarks
                </button>
              </div>
            </div>

            {/* Previous Verification History */}
            <div className="space-y-2">
              <h4 className="font-display text-xs font-bold uppercase tracking-wider text-slate-500">
                Verification History
              </h4>
              {reviewStudent.verificationHistory.length === 0 ? (
                <p className="rounded-xl border border-dashed border-slate-200 px-4 py-3 text-xs text-slate-500">
                  No previous verification actions recorded for this student yet.
                </p>
              ) : (
                <ul className="space-y-2">
                  {reviewStudent.verificationHistory.map((entry) => (
                    <li
                      key={entry.id}
                      className="rounded-xl border border-slate-200/80 bg-slate-50/50 px-3.5 py-2.5 text-xs space-y-1"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-semibold text-slate-900">{entry.action}</span>
                        <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                          {formatIsoDateDisplay(entry.date)} · {entry.actor}
                        </span>
                      </div>
                      <p className="text-slate-600 leading-relaxed">{entry.remarks}</p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}
      </Modal>

      {/* Request Additional Info Confirmation Dialog */}
      <ConfirmDialog
        isOpen={requestInfoOpen}
        onClose={() => {
          if (!submittingAction) setRequestInfoOpen(false);
        }}
        onConfirm={() => void handleSubmitRequestInfo()}
        tone="primary"
        title="Request Additional Information"
        description={`Notify ${reviewStudent?.fullName ?? 'this student'} what updated resume or verification documents are needed and move their verification status to Under Review.`}
        confirmLabel={submittingAction ? 'Sending Request...' : 'Send Request & Mark Under Review'}
        confirmDisabled={submittingAction}
      >
        <div className="space-y-1.5">
          <label
            htmlFor="req-info-textarea"
            className="block text-xs font-semibold text-slate-800"
          >
            Required Information / Documents <span className="text-rose-500">*</span>
          </label>
          <textarea
            id="req-info-textarea"
            rows={3}
            value={requestInfoText}
            onChange={(e) => {
              setRequestInfoText(e.target.value);
              setRequestInfoError('');
            }}
            placeholder="e.g., Please upload your updated PDF resume and latest semester marksheet."
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-[#2563EB] focus:outline-none"
          />
          {requestInfoError && <p className="text-xs text-rose-600">{requestInfoError}</p>}
        </div>
      </ConfirmDialog>

      {/* Reject Verification Confirmation Dialog with Required Reason */}
      <ConfirmDialog
        isOpen={rejectConfirmOpen}
        onClose={() => setRejectConfirmOpen(false)}
        onConfirm={handleConfirmReject}
        tone="danger"
        title="Reject Student Verification"
        description={`Confirm rejection of ${reviewStudent?.fullName ?? ''}'s verification documents. You must specify a reason that explains what needs to be corrected.`}
        confirmLabel="Confirm Rejection"
      >
        <div className="space-y-1.5">
          <label
            htmlFor="reject-reason-input"
            className="block text-xs font-semibold text-slate-800"
          >
            Rejection Reason <span className="text-rose-500">*</span>
          </label>
          <textarea
            id="reject-reason-input"
            rows={3}
            value={rejectionReason}
            onChange={(e) => {
              setRejectionReason(e.target.value);
              setRejectionError('');
            }}
            placeholder="e.g., Identity proof scan is illegible and final semester marksheet is missing."
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-rose-500 focus:outline-none"
          />
          {rejectionError && <p className="text-xs text-rose-600">{rejectionError}</p>}
        </div>
      </ConfirmDialog>
    </AdminLayout>
  );
}
