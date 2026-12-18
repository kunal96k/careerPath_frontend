import { useCallback, useEffect, useMemo, useState } from 'react';
import { Briefcase, CheckCircle2, Search, Send, Trash2 } from 'lucide-react';
import { EmptyState } from '../../common/EmptyState';
import { Modal } from '../../common/Modal';
import { PrimaryButton } from '../../common/PrimaryButton';
import { ServerPaginationBar } from '../../common/ServerPaginationBar';
import { CompanyLogoAvatar } from '../companies/CompanySharedComponents';
import { useAdminCompanies } from '../../../context/AdminCompaniesContext';
import { useAdminJobs } from '../../../context/AdminJobsContext';
import { useAdminStudents } from '../../../context/AdminStudentsContext';
import { useAuth } from '../../../context/AuthContext';
import type { AdminJobRecord } from '../../../data/adminJobsMockData';
import type { AdminStudentRecord } from '../../../data/adminStudentsMockData';
import { formatJobSalaryDisplay } from '../../../utils/adminJobsHelpers';
import {
  adminAssignmentsApi,
  type StudentJobAssignmentDto,
} from '../../../utils/assignmentApi';
import { adminJobsApi } from '../../../utils/jobApi';

const MODAL_PAGE_SIZE = 15;

interface AssignStudentJobsModalProps {
  student: AdminStudentRecord | null;
  onClose: () => void;
  onNotify?: (type: 'success' | 'error' | 'info', message: string) => void;
}

export function AssignStudentJobsModal({
  student,
  onClose,
  onNotify,
}: AssignStudentJobsModalProps) {
  const { adminToken } = useAuth();
  const { jobs: contextJobs } = useAdminJobs();
  const { companies } = useAdminCompanies();
  const companiesById = useMemo(
    () => Object.fromEntries(companies.map((c) => [c.id, c])),
    [companies]
  );
  const {
    assignmentsByStudentId,
    assignJobsToStudent,
    unassignJobFromStudent,
  } = useAdminStudents();

  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [onlyPublished, setOnlyPublished] = useState(true);
  const [selectedJobIds, setSelectedJobIds] = useState<string[]>([]);
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [removingJobId, setRemovingJobId] = useState<string | null>(null);
  const [localError, setLocalError] = useState<string | null>(null);

  // Server-side pagination state: Assigned Jobs (Section 1)
  const [assignedPage, setAssignedPage] = useState(1);
  const [assignedItems, setAssignedItems] = useState<StudentJobAssignmentDto[]>([]);
  const [assignedTotalElements, setAssignedTotalElements] = useState(0);
  const [assignedTotalPages, setAssignedTotalPages] = useState(0);
  const [assignedLoading, setAssignedLoading] = useState(false);

  // Server-side pagination state: Available Jobs (Section 2)
  const [availablePage, setAvailablePage] = useState(1);
  const [availableItems, setAvailableItems] = useState<AdminJobRecord[]>([]);
  const [availableTotalElements, setAvailableTotalElements] = useState(0);
  const [availableTotalPages, setAvailableTotalPages] = useState(0);
  const [availableLoading, setAvailableLoading] = useState(false);

  // Debounce search text to avoid firing a server query on every keystroke
  useEffect(() => {
    const handle = window.setTimeout(() => {
      setDebouncedSearch(search);
    }, 250);
    return () => window.clearTimeout(handle);
  }, [search]);

  // Reset modal state whenever opened for a different student
  useEffect(() => {
    if (student) {
      setSearch('');
      setDebouncedSearch('');
      setSelectedJobIds([]);
      setNotes('');
      setLocalError(null);
      setAssignedPage(1);
      setAvailablePage(1);
    }
  }, [student?.id]);

  const contextAssignments = useMemo(
    () => (student ? assignmentsByStudentId[student.id] ?? [] : []),
    [student, assignmentsByStudentId]
  );

  const loadAssignedPage = useCallback(
    async (pageNum: number) => {
      if (!student || !adminToken) return;
      setAssignedLoading(true);
      try {
        const res = await adminAssignmentsApi.listStudentAssignmentsPaged(
          student.id,
          pageNum - 1,
          MODAL_PAGE_SIZE,
          adminToken
        );
        if (res.totalPages > 0 && pageNum > res.totalPages) {
          setAssignedPage(res.totalPages);
          return;
        }
        setAssignedItems(res.items ?? []);
        setAssignedTotalElements(res.totalElements ?? 0);
        setAssignedTotalPages(res.totalPages ?? 0);
      } catch (err) {
        setLocalError(
          err instanceof Error ? err.message : 'Unable to load assigned jobs page.'
        );
      } finally {
        setAssignedLoading(false);
      }
    },
    [student, adminToken]
  );

  const loadAvailablePage = useCallback(
    async (pageNum: number) => {
      if (!student || !adminToken) return;
      setAvailableLoading(true);
      try {
        const res = await adminJobsApi.listAssignableJobs(adminToken, {
          studentId: student.id,
          search: debouncedSearch,
          onlyPublished,
          page: pageNum - 1,
          size: MODAL_PAGE_SIZE,
        });
        if (res.totalPages > 0 && pageNum > res.totalPages) {
          setAvailablePage(res.totalPages);
          return;
        }
        setAvailableItems(res.items ?? []);
        setAvailableTotalElements(res.totalElements ?? 0);
        setAvailableTotalPages(res.totalPages ?? 0);
      } catch (err) {
        setLocalError(
          err instanceof Error ? err.message : 'Unable to load assignable jobs page.'
        );
      } finally {
        setAvailableLoading(false);
      }
    },
    [student, adminToken, debouncedSearch, onlyPublished]
  );

  useEffect(() => {
    if (!student || !adminToken) return;
    void loadAssignedPage(assignedPage);
  }, [student, adminToken, assignedPage, loadAssignedPage]);

  useEffect(() => {
    if (!student || !adminToken) return;
    void loadAvailablePage(availablePage);
  }, [student, adminToken, availablePage, loadAvailablePage]);

  // Fallback client slicing when running offline without an adminToken
  const assignedJobIdSet = useMemo(
    () => new Set(contextAssignments.map((a) => a.jobId)),
    [contextAssignments]
  );

  const offlineAvailableJobs = useMemo(() => {
    if (adminToken) return [];
    const query = debouncedSearch.trim().toLowerCase();
    return contextJobs.filter((job) => {
      if (job.archived || assignedJobIdSet.has(job.id)) return false;
      if (onlyPublished && job.status !== 'Published') return false;
      if (!query) return true;
      const companyName = companiesById[job.companyId]?.name ?? '';
      return [job.title, job.jobCode, companyName, job.location, ...job.requiredSkills]
        .join(' ')
        .toLowerCase()
        .includes(query);
    });
  }, [adminToken, contextJobs, assignedJobIdSet, onlyPublished, debouncedSearch, companiesById]);

  const displayAssignedItems = adminToken
    ? assignedItems
    : contextAssignments.slice(
        (assignedPage - 1) * MODAL_PAGE_SIZE,
        assignedPage * MODAL_PAGE_SIZE
      );
  const displayAssignedTotal = adminToken ? assignedTotalElements : contextAssignments.length;
  const displayAssignedPages = adminToken
    ? assignedTotalPages
    : Math.ceil(contextAssignments.length / MODAL_PAGE_SIZE);

  const displayAvailableItems = adminToken
    ? availableItems
    : offlineAvailableJobs.slice(
        (availablePage - 1) * MODAL_PAGE_SIZE,
        availablePage * MODAL_PAGE_SIZE
      );
  const displayAvailableTotal = adminToken ? availableTotalElements : offlineAvailableJobs.length;
  const displayAvailablePages = adminToken
    ? availableTotalPages
    : Math.ceil(offlineAvailableJobs.length / MODAL_PAGE_SIZE);

  const toggleJobSelection = (jobId: string) => {
    setSelectedJobIds((prev) =>
      prev.includes(jobId) ? prev.filter((id) => id !== jobId) : [...prev, jobId]
    );
  };

  const handleAssignSelected = async () => {
    if (!student || selectedJobIds.length === 0) return;
    setSubmitting(true);
    setLocalError(null);
    try {
      const numericIds = selectedJobIds
        .map((id) => Number(id))
        .filter((n) => Number.isFinite(n) && n > 0);
      await assignJobsToStudent(student.id, numericIds, notes.trim() || undefined);
      const count = numericIds.length;
      setSelectedJobIds([]);
      setNotes('');
      await Promise.all([loadAssignedPage(1), loadAvailablePage(availablePage)]);
      setAssignedPage(1);
      onNotify?.(
        'success',
        `Assigned ${count} job opportunity${count === 1 ? '' : 's'} to ${student.fullName}.`
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to assign selected jobs.';
      setLocalError(msg);
      onNotify?.('error', msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleUnassign = async (jobId: string, jobTitle: string) => {
    if (!student) return;
    setRemovingJobId(jobId);
    setLocalError(null);
    try {
      await unassignJobFromStudent(student.id, jobId);
      await Promise.all([loadAssignedPage(assignedPage), loadAvailablePage(availablePage)]);
      onNotify?.('info', `Removed "${jobTitle}" assignment from ${student.fullName}.`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to unassign job.';
      setLocalError(msg);
      onNotify?.('error', msg);
    } finally {
      setRemovingJobId(null);
    }
  };

  return (
    <Modal
      isOpen={Boolean(student)}
      onClose={onClose}
      title={student ? `Assign Placement Jobs · ${student.fullName}` : 'Assign Placement Jobs'}
      subtitle={
        student
          ? `${student.studentId}${student.course ? ` · ${student.course}` : ''} — Only assigned live jobs appear in this student's portal.`
          : undefined
      }
      maxWidthClass="max-w-3xl"
      fullScreenMobile
      footer={
        <div className="w-full flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-2.5">
          <p className="text-xs text-slate-500">
            {selectedJobIds.length > 0
              ? `${selectedJobIds.length} job${selectedJobIds.length === 1 ? '' : 's'} selected to assign`
              : `${displayAssignedTotal} currently assigned`}
          </p>
          <div className="flex items-center justify-end gap-2">
            <PrimaryButton
              type="button"
              variant="secondary"
              fullWidth={false}
              onClick={onClose}
              className="min-h-[38px] px-4 text-xs"
            >
              Close
            </PrimaryButton>
            <PrimaryButton
              type="button"
              variant="brand"
              fullWidth={false}
              isLoading={submitting}
              disabled={selectedJobIds.length === 0 || submitting}
              leftIcon={<Send className="h-3.5 w-3.5" />}
              onClick={handleAssignSelected}
              className="min-h-[38px] px-4 text-xs"
            >
              Assign Selected Jobs
            </PrimaryButton>
          </div>
        </div>
      }
    >
      {student && (
        <div className="space-y-5">
          {localError && (
            <div
              role="alert"
              className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700"
            >
              {localError}
            </div>
          )}

          {/* Section 1: Currently Assigned Jobs (Server-side paged at 15 per page) */}
          <section className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">
                Currently Assigned Jobs ({displayAssignedTotal})
              </h3>
            </div>

            {assignedLoading && displayAssignedItems.length === 0 ? (
              <div className="rounded-xl border border-slate-200/80 bg-slate-50 px-4 py-5 text-center text-xs text-slate-500">
                Loading assigned jobs...
              </div>
            ) : displayAssignedTotal === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-4 text-xs text-slate-500">
                No placement jobs have been assigned to this student yet. Select one or more jobs below to publish them to their dashboard.
              </div>
            ) : (
              <div className="overflow-hidden rounded-xl border border-slate-200/90 bg-white">
                <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                  {displayAssignedItems.map((item) => {
                    const isApplied = item.assignmentStatus === 'Applied';
                    const comp = companiesById[item.companyId];
                    const fallbackInitials = (item.companyName || 'CP')
                      .split(/\s+/)
                      .slice(0, 2)
                      .map((p) => p[0] ?? '')
                      .join('')
                      .toUpperCase() || 'CP';
                    return (
                      <div
                        key={item.id}
                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-3.5 py-3 text-xs"
                      >
                        <div className="flex items-start gap-3 min-w-0">
                          <CompanyLogoAvatar
                            name={comp?.name ?? item.companyName}
                            initials={comp?.initials ?? fallbackInitials}
                            logoTint={comp?.logoTint ?? 'bg-blue-50 text-[#2563EB]'}
                            logoUrl={comp?.logoUrl}
                            size="sm"
                          />
                          <div className="min-w-0 space-y-0.5">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-mono text-[11px] font-semibold text-slate-500 tabular-nums">
                                {item.jobCode || `#${item.jobId}`}
                              </span>
                              <span className="font-semibold text-slate-900">{item.jobTitle}</span>
                              <span
                                className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10.5px] font-semibold ${
                                  isApplied
                                    ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/80'
                                    : 'bg-blue-50 text-[#2563EB] ring-1 ring-blue-200/80'
                                }`}
                              >
                                {isApplied && <CheckCircle2 className="h-3 w-3" aria-hidden="true" />}
                                {item.assignmentStatus}
                              </span>
                            </div>
                            <p className="text-slate-600">
                              {item.companyName}
                              {item.location ? ` · ${item.location}` : ''}
                              {item.salaryDisplay ? ` · ${item.salaryDisplay}` : ''}
                              {item.deadline ? ` · Deadline ${item.deadline}` : ''}
                            </p>
                            {item.notes && (
                              <p className="text-[11px] text-slate-500 italic">Note: {item.notes}</p>
                            )}
                          </div>
                        </div>

                        <div className="shrink-0 flex items-center gap-2">
                          <button
                            type="button"
                            disabled={isApplied || removingJobId === item.jobId}
                            onClick={() => void handleUnassign(item.jobId, item.jobTitle)}
                            title={
                              isApplied
                                ? 'Cannot unassign after student has applied'
                                : 'Remove job assignment'
                            }
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11.5px] font-medium text-rose-600 hover:bg-rose-50 disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{removingJobId === item.jobId ? 'Removing...' : 'Unassign'}</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <ServerPaginationBar
                  currentPage={assignedPage}
                  totalPages={displayAssignedPages}
                  totalItems={displayAssignedTotal}
                  pageSize={MODAL_PAGE_SIZE}
                  onPageChange={setAssignedPage}
                  isLoading={assignedLoading}
                  itemLabel="assigned"
                />
              </div>
            )}
          </section>

          {/* Section 2: Available Jobs to Assign (Server-side paged at 15 per page) */}
          <section className="space-y-3 pt-3 border-t border-slate-100">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">
                Available Jobs to Assign ({displayAvailableTotal})
              </h3>
              <label className="inline-flex items-center gap-2 text-xs text-slate-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={onlyPublished}
                  onChange={(e) => {
                    setOnlyPublished(e.target.checked);
                    setAvailablePage(1);
                  }}
                  className="rounded border-slate-300 text-[#2563EB] focus:ring-[#2563EB]"
                />
                <span>Published drives only</span>
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setAvailablePage(1);
                  }}
                  placeholder="Search role, company, location, or code..."
                  className="w-full h-9 rounded-xl border border-slate-200 bg-white pl-8 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#2563EB] focus:outline-none"
                />
              </div>

              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Optional note for student (e.g. Priority backend drive)"
                className="w-full h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#2563EB] focus:outline-none"
              />
            </div>

            {availableLoading && displayAvailableItems.length === 0 ? (
              <div className="rounded-xl border border-slate-200/80 bg-slate-50 px-4 py-6 text-center text-xs text-slate-500">
                Loading assignable jobs...
              </div>
            ) : displayAvailableTotal === 0 ? (
              <EmptyState
                icon={<Briefcase className="h-5 w-5" />}
                title="No unassigned jobs match"
                description={
                  onlyPublished
                    ? 'Create or publish a job in Job Management first, or uncheck "Published drives only".'
                    : 'All matching jobs are already assigned to this student.'
                }
              />
            ) : (
              <div className="overflow-hidden rounded-xl border border-slate-200/90 bg-white">
                <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                  {displayAvailableItems.map((job) => {
                    const checked = selectedJobIds.includes(job.id);
                    const comp = companiesById[job.companyId];
                    const companyName = comp?.name ?? 'Partner Company';
                    return (
                      <label
                        key={job.id}
                        className={`flex items-start gap-3 px-3.5 py-3 text-xs cursor-pointer transition-colors ${
                          checked ? 'bg-blue-50/60' : 'hover:bg-slate-50/80'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleJobSelection(job.id)}
                          className="mt-1 rounded border-slate-300 text-[#2563EB] focus:ring-[#2563EB]"
                        />
                        <CompanyLogoAvatar
                          name={companyName}
                          initials={comp?.initials ?? 'CP'}
                          logoTint={comp?.logoTint ?? 'bg-blue-50 text-[#2563EB]'}
                          logoUrl={comp?.logoUrl}
                          size="sm"
                        />
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-2 min-w-0">
                              <span className="font-mono text-[11px] font-semibold text-slate-500 tabular-nums">
                                {job.jobCode}
                              </span>
                              <span className="font-semibold text-slate-900 truncate">
                                {job.title}
                              </span>
                            </div>
                            <span
                              className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10.5px] font-semibold ${
                                job.status === 'Published'
                                  ? 'bg-emerald-50 text-emerald-700'
                                  : 'bg-slate-100 text-slate-600'
                              }`}
                            >
                              {job.status}
                            </span>
                          </div>
                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11.5px] text-slate-600">
                            <span className="font-medium text-slate-700">{companyName}</span>
                            <span>{job.location}</span>
                            <span>
                              {job.employmentType} · {job.workMode}
                            </span>
                            <span className="font-mono font-medium text-slate-800">
                              {formatJobSalaryDisplay(job)}
                            </span>
                          </div>
                        </div>
                      </label>
                    );
                  })}
                </div>

                <ServerPaginationBar
                  currentPage={availablePage}
                  totalPages={displayAvailablePages}
                  totalItems={displayAvailableTotal}
                  pageSize={MODAL_PAGE_SIZE}
                  onPageChange={setAvailablePage}
                  isLoading={availableLoading}
                  itemLabel="jobs"
                />
              </div>
            )}
          </section>
        </div>
      )}
    </Modal>
  );
}
