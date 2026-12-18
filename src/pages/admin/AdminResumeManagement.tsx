import React, { useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Clock,
  Download,
  Eye,
  FileCheck2,
  FileText,
  FileWarning,
  History,
  RotateCcw,
  Search,
  ShieldCheck,
  Upload,
  UserCircle2,
} from 'lucide-react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import {
  buildResumeDownloadContent,
  StudentResumePreviewModal,
} from '../../components/admin/students/StudentResumePreviewModal';
import {
  ConfirmDialog,
  downloadTextFile,
  ResumeAvailabilityBadge,
  StudentAvatar,
  StudentsPageHeader,
  StudentStatsStrip,
  TablePagination,
  ToastBanner,
  type StatStripItem,
} from '../../components/admin/students/StudentSharedComponents';
import { EmptyState } from '../../components/common/EmptyState';
import { Modal } from '../../components/common/Modal';
import { PrimaryButton } from '../../components/common/PrimaryButton';
import { useAdminStudents } from '../../context/AdminStudentsContext';
import {
  STUDENT_BATCHES,
  STUDENT_COURSES,
  type AdminStudentRecord,
} from '../../data/adminStudentsMockData';
import {
  computeResumeStats,
  filterResumes,
  formatFileSize,
  formatIsoDateDisplay,
  paginateItems,
  validateAdminResumeFile,
  type DateRangeFilter,
} from '../../utils/adminStudentsHelpers';

export function AdminResumeManagement() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialStudentId = searchParams.get('student');

  const { students, uploadOrReplaceResumeFile, downloadStudentResume } = useAdminStudents();

  const initialQuery = useMemo(() => {
    if (!initialStudentId) return '';
    const match = students.find((s) => s.id === initialStudentId);
    return match ? match.studentId : '';
  }, [initialStudentId, students]);

  const [search, setSearch] = useState(initialQuery);
  const [course, setCourse] = useState('All');
  const [batch, setBatch] = useState('All');
  const [availability, setAvailability] = useState<'all' | 'available' | 'missing'>('all');
  const [uploadDate, setUploadDate] = useState<DateRangeFilter>('all');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [previewStudent, setPreviewStudent] = useState<AdminStudentRecord | null>(null);
  const [historyStudentId, setHistoryStudentId] = useState<string | null>(null);

  // Admin Resume Upload / Replace state
  const [uploadTarget, setUploadTarget] = useState<AdminStudentRecord | null>(null);
  const [selectedFile, setSelectedFile] = useState<{
    file: File;
    name: string;
    size: number;
    fileType: 'PDF' | 'DOC' | 'DOCX';
  } | null>(null);
  const [uploadNote, setUploadNote] = useState('');
  const [uploadError, setUploadError] = useState('');
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [isUploading, setIsUploading] = useState(false);
  const [replaceConfirmOpen, setReplaceConfirmOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [toast, setToast] = useState<{ type: 'success' | 'error' | 'info'; message: string } | null>(
    null
  );

  const showToast = (type: 'success' | 'error' | 'info', message: string) => {
    setToast({ type, message });
    window.setTimeout(() => {
      setToast((curr) => (curr?.message === message ? null : curr));
    }, 4500);
  };

  const historyStudent = useMemo(
    () => (historyStudentId ? students.find((s) => s.id === historyStudentId) ?? null : null),
    [historyStudentId, students]
  );

  const stats = useMemo(() => computeResumeStats(students), [students]);

  const statItems: StatStripItem[] = [
    {
      id: 'total',
      label: 'Total Resumes',
      value: stats.totalResumes,
      caption: 'Tracked student resume slots',
      icon: FileText,
      tone: 'blue',
    },
    {
      id: 'available',
      label: 'Available Resumes',
      value: stats.availableResumes,
      caption: 'Ready for campus drive shortlisting',
      icon: FileCheck2,
      tone: 'emerald',
    },
    {
      id: 'missing',
      label: 'Missing Resumes',
      value: stats.missingResumes,
      caption: 'Students requiring resume upload',
      icon: FileWarning,
      tone: 'rose',
    },
    {
      id: 'recent',
      label: 'Recently Updated',
      value: stats.recentlyUpdated,
      caption: 'Updated within the last 7 days',
      icon: Clock,
      tone: 'indigo',
    },
  ];

  const filtered = useMemo(
    () =>
      filterResumes(students, {
        search,
        course,
        batch,
        availability,
        uploadDate,
      }),
    [students, search, course, batch, availability, uploadDate]
  );

  const paginated = useMemo(
    () => paginateItems(filtered, page, pageSize),
    [filtered, page, pageSize]
  );

  const handleDownloadResume = (student: AdminStudentRecord) => {
    if (!student.resume) return;
    void downloadStudentResume(student)
      .then(() => showToast('success', `Downloaded ${student.resume!.fileName}.`))
      .catch((err) => showToast('error', err instanceof Error ? err.message : 'Failed to download resume.'));
  };

  const openUploadModal = (student: AdminStudentRecord) => {
    setUploadTarget(student);
    setSelectedFile(null);
    setUploadNote('');
    setUploadError('');
    setUploadProgress(0);
    setIsUploading(false);
    setReplaceConfirmOpen(false);
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const result = validateAdminResumeFile({ name: file.name, size: file.size });
    if (!result.valid || !result.fileType) {
      setUploadError(result.error ?? 'Invalid resume file.');
      setSelectedFile(null);
      return;
    }
    setUploadError('');
    setSelectedFile({
      file,
      name: file.name,
      size: file.size,
      fileType: result.fileType,
    });
  };

  const executeUploadWithProgress = async () => {
    if (!uploadTarget || !selectedFile) return;
    setReplaceConfirmOpen(false);
    setIsUploading(true);
    setUploadProgress(35);

    try {
      await uploadOrReplaceResumeFile(uploadTarget.id, selectedFile.file, uploadNote.trim());
      setUploadProgress(100);
      const targetName = uploadTarget.fullName;
      const hadExisting = Boolean(uploadTarget.resume);
      const fileName = selectedFile.name;
      setIsUploading(false);
      setUploadTarget(null);
      showToast(
        'success',
        hadExisting
          ? `Replaced active resume for ${targetName}. Previous version preserved in Resume History.`
          : `Uploaded ${fileName} for ${targetName}.`
      );
    } catch (err) {
      setIsUploading(false);
      setUploadProgress(0);
      setUploadError(err instanceof Error ? err.message : 'Failed to upload resume.');
    }
  };

  const handleRequestUploadSubmit = () => {
    if (!uploadTarget) return;
    if (!selectedFile) {
      setUploadError('Please select a PDF, DOC, or DOCX resume file first.');
      return;
    }
    if (uploadTarget.resume) {
      setReplaceConfirmOpen(true);
      return;
    }
    executeUploadWithProgress();
  };

  const hasFilters =
    Boolean(search.trim()) ||
    course !== 'All' ||
    batch !== 'All' ||
    availability !== 'all' ||
    uploadDate !== 'all';

  return (
    <AdminLayout pageTitle="Resume Management" breadcrumbLabel="Students">
      <div className="space-y-5 sm:space-y-6">
        <ToastBanner toast={toast} onDismiss={() => setToast(null)} />

        <StudentsPageHeader
          title="Resume Management"
          description="Monitor resume readiness, identify missing uploads, preview or download CVs, and manage versioned replacements safely."
        />

        <StudentStatsStrip items={statItems} ariaLabel="Student resume summary metrics" />

        <section
          aria-label="Student resumes directory"
          className="rounded-2xl border border-slate-200/90 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.03)] overflow-hidden"
        >
          {/* Search & Filters */}
          <div className="border-b border-slate-200/80 p-4 sm:p-5 space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5">
              <div className="relative md:col-span-4">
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
                  placeholder="Search student name, ID, or file name..."
                  aria-label="Search student resumes"
                  className="w-full h-9 rounded-xl border border-slate-200 bg-slate-50/60 pl-10 pr-3.5 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-[#2563EB] focus:outline-none"
                />
              </div>
              <select
                aria-label="Filter resumes by course"
                value={course}
                onChange={(e) => {
                  setCourse(e.target.value);
                  setPage(1);
                }}
                className="md:col-span-2 h-9 rounded-xl border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 cursor-pointer"
              >
                <option value="All">All Courses</option>
                {STUDENT_COURSES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <select
                aria-label="Filter resumes by batch"
                value={batch}
                onChange={(e) => {
                  setBatch(e.target.value);
                  setPage(1);
                }}
                className="md:col-span-2 h-9 rounded-xl border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 cursor-pointer"
              >
                <option value="All">All Batches</option>
                {STUDENT_BATCHES.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
              <select
                aria-label="Filter by resume availability"
                value={availability}
                onChange={(e) => {
                  setAvailability(e.target.value as 'all' | 'available' | 'missing');
                  setPage(1);
                }}
                className="md:col-span-2 h-9 rounded-xl border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 cursor-pointer"
              >
                <option value="all">Availability: All</option>
                <option value="available">Available Only</option>
                <option value="missing">Missing Resume</option>
              </select>
              <select
                aria-label="Filter by resume upload date"
                value={uploadDate}
                onChange={(e) => {
                  setUploadDate(e.target.value as DateRangeFilter);
                  setPage(1);
                }}
                className="md:col-span-2 h-9 rounded-xl border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 cursor-pointer"
              >
                <option value="all">Updated: Any Date</option>
                <option value="7d">Last 7 Days</option>
                <option value="30d">Last 30 Days</option>
                <option value="90d">Last 90 Days</option>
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
                    setCourse('All');
                    setBatch('All');
                    setAvailability('all');
                    setUploadDate('all');
                    setPage(1);
                  }}
                  className="inline-flex items-center gap-1 font-semibold text-[#2563EB] hover:text-[#1D4ED8] cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Clear Filters</span>
                </button>
              </div>
            )}
          </div>

          {paginated.pageItems.length === 0 ? (
            <EmptyState
              icon={<FileText className="h-5 w-5" />}
              title="No matching resume records"
              description="Try clearing filters or switching the availability filter to view all students."
            />
          ) : (
            <>
              {/* Desktop Resume Table */}
              <div className="hidden lg:block overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200/80 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                      <th className="py-3 pl-4 pr-2.5">Student</th>
                      <th className="py-3 px-2.5 whitespace-nowrap">Student ID</th>
                      <th className="py-3 px-2.5">Course / Batch</th>
                      <th className="py-3 px-2.5">Resume File Name</th>
                      <th className="py-3 px-2.5 whitespace-nowrap">File Type</th>
                      <th className="py-3 px-2.5 whitespace-nowrap">File Size</th>
                      <th className="py-3 px-2.5 whitespace-nowrap">Last Updated</th>
                      <th className="py-3 pl-2.5 pr-4 text-right whitespace-nowrap">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {paginated.pageItems.map((student) => (
                      <tr key={student.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="py-3 pl-4 pr-2.5">
                          <div className="flex items-center gap-2.5 min-w-0 max-w-[175px]">
                            <StudentAvatar
                              fullName={student.fullName}
                              initials={student.initials}
                              avatarTint={student.avatarTint}
                              avatarUrl={student.avatarUrl}
                              size="sm"
                            />
                            <p className="font-semibold text-slate-900 truncate">
                              {student.fullName}
                            </p>
                          </div>
                        </td>
                        <td className="py-3 px-2.5 font-mono text-[11.5px] font-medium text-slate-700 tabular-nums whitespace-nowrap">
                          {student.studentId}
                        </td>
                        <td className="py-3 px-2.5">
                          <div className="max-w-[155px]">
                            <p className="font-medium text-slate-800 truncate">{student.course}</p>
                            <p className="text-[11px] text-slate-500 truncate">{student.batch}</p>
                          </div>
                        </td>
                        <td className="py-3 px-2.5">
                          {student.resume ? (
                            <div className="max-w-[190px]">
                              <p
                                title={student.resume.fileName}
                                className="font-medium text-slate-900 truncate"
                              >
                                {student.resume.fileName}
                              </p>
                              <p className="text-[11px] text-slate-500">
                                v{student.resume.version} · {student.resume.uploadedBy}
                              </p>
                            </div>
                          ) : (
                            <ResumeAvailabilityBadge available={false} />
                          )}
                        </td>
                        <td className="py-3 px-2.5 font-mono text-[11px] text-slate-700 whitespace-nowrap">
                          {student.resume ? student.resume.fileType : '—'}
                        </td>
                        <td className="py-3 px-2.5 font-mono text-[11px] text-slate-600 tabular-nums whitespace-nowrap">
                          {student.resume ? formatFileSize(student.resume.fileSizeKb) : '—'}
                        </td>
                        <td className="py-3 px-2.5 font-mono text-[11px] text-slate-600 tabular-nums whitespace-nowrap">
                          {student.resume ? formatIsoDateDisplay(student.resume.lastUpdated) : '—'}
                        </td>
                        <td className="py-3 pl-2.5 pr-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center justify-end gap-1.5">
                            {student.resume ? (
                              <>
                                <button
                                  type="button"
                                  onClick={() => setPreviewStudent(student)}
                                  title="Preview Resume"
                                  aria-label={`Preview resume for ${student.fullName}`}
                                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-blue-50 hover:text-[#2563EB] cursor-pointer"
                                >
                                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDownloadResume(student)}
                                  title="Download Resume"
                                  aria-label={`Download resume for ${student.fullName}`}
                                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-blue-50 hover:text-[#2563EB] cursor-pointer"
                                >
                                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setHistoryStudentId(student.id)}
                                  title="Resume History"
                                  aria-label={`View resume history for ${student.fullName}`}
                                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-indigo-50 hover:text-indigo-700 cursor-pointer"
                                >
                                  <History className="h-3.5 w-3.5" aria-hidden="true" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => openUploadModal(student)}
                                  title="Replace Resume"
                                  aria-label={`Replace resume for ${student.fullName}`}
                                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
                                >
                                  <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    navigate(`/admin/students/profiles?student=${student.id}`)
                                  }
                                  title="View Student Profile"
                                  aria-label={`View profile for ${student.fullName}`}
                                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
                                >
                                  <UserCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                                </button>
                              </>
                            ) : (
                              <>
                                <button
                                  type="button"
                                  onClick={() => openUploadModal(student)}
                                  className="inline-flex items-center gap-1 rounded-lg bg-[#2563EB] px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-[#1D4ED8] cursor-pointer"
                                >
                                  <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                                  <span>Upload</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    navigate(`/admin/students/profiles?student=${student.id}`)
                                  }
                                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                                >
                                  <span>View Student</span>
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Cards */}
              <div className="lg:hidden divide-y divide-slate-100">
                {paginated.pageItems.map((student) => (
                  <article key={student.id} className="p-4 space-y-3">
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
                            {student.studentId} · {student.batch}
                          </p>
                        </div>
                      </div>
                      <ResumeAvailabilityBadge available={Boolean(student.resume)} />
                    </div>

                    <p className="text-xs text-slate-700 truncate">{student.course}</p>

                    {student.resume ? (
                      <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 px-3 py-2 text-xs">
                        <p className="font-semibold text-slate-900 truncate">
                          {student.resume.fileName}
                        </p>
                        <p className="text-[11px] text-slate-500 font-mono tabular-nums mt-0.5">
                          {student.resume.fileType} · {formatFileSize(student.resume.fileSizeKb)} ·{' '}
                          {formatIsoDateDisplay(student.resume.lastUpdated)}
                        </p>
                      </div>
                    ) : (
                      <p className="text-xs text-rose-700">
                        Student has not uploaded a resume yet.
                      </p>
                    )}

                    <div className="flex flex-wrap items-center gap-2">
                      {student.resume ? (
                        <>
                          <button
                            type="button"
                            onClick={() => setPreviewStudent(student)}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 cursor-pointer"
                          >
                            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Preview</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDownloadResume(student)}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 cursor-pointer"
                          >
                            <Download className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Download</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setHistoryStudentId(student.id)}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 cursor-pointer"
                          >
                            <History className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>History</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => openUploadModal(student)}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 cursor-pointer"
                          >
                            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Replace</span>
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => openUploadModal(student)}
                          className="inline-flex items-center gap-1 rounded-lg bg-[#2563EB] px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
                        >
                          <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Upload Resume</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => navigate(`/admin/students/profiles?student=${student.id}`)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 cursor-pointer"
                      >
                        <span>View Student</span>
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

      {/* Preview Resume Modal */}
      <StudentResumePreviewModal
        student={previewStudent}
        onClose={() => setPreviewStudent(null)}
        onDownloaded={(name) => showToast('success', `Downloaded ${name}.`)}
      />

      {/* Resume Version History Modal */}
      <Modal
        isOpen={Boolean(historyStudent)}
        onClose={() => setHistoryStudentId(null)}
        title={`Resume History — ${historyStudent?.fullName ?? ''}`}
        subtitle="Historical resume versions used in submitted applications are permanently preserved."
        maxWidthClass="max-w-xl"
        fullScreenMobile
        footer={
          <PrimaryButton
            type="button"
            variant="secondary"
            fullWidth={false}
            onClick={() => setHistoryStudentId(null)}
            className="min-h-[38px] px-4 text-xs"
          >
            Close
          </PrimaryButton>
        }
      >
        {historyStudent && (
          <div className="space-y-3">
            <div className="flex items-start gap-2.5 rounded-xl border border-indigo-200/80 bg-indigo-50/70 px-3.5 py-2.5 text-xs text-indigo-900">
              <ShieldCheck className="h-4 w-4 text-indigo-600 shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                Uploading or replacing a resume creates a new version without overwriting resumes
                already submitted to recruiting companies.
              </span>
            </div>

            {historyStudent.resumeHistory.length === 0 ? (
              <p className="text-xs text-slate-500 py-4 text-center">
                No resume versions uploaded yet.
              </p>
            ) : (
              <ul className="space-y-2.5">
                {historyStudent.resumeHistory.map((ver, index) => (
                  <li
                    key={ver.id}
                    className="rounded-xl border border-slate-200/80 p-3.5 text-xs space-y-1.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="font-mono font-bold text-[#2563EB]">v{ver.version}</span>
                        <span className="font-semibold text-slate-900 truncate">
                          {ver.fileName}
                        </span>
                        {index === 0 && (
                          <span className="rounded-md bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700">
                            Active
                          </span>
                        )}
                      </div>
                      <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                        {ver.fileType} · {formatFileSize(ver.fileSizeKb)}
                      </span>
                    </div>
                    <p className="text-slate-600">{ver.note}</p>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 pt-0.5">
                      <span>
                        Uploaded {formatIsoDateDisplay(ver.uploadedDate)} by {ver.uploadedBy}
                      </span>
                      {ver.usedInApplicationsCount > 0 && (
                        <span className="font-semibold text-indigo-700">
                          Preserved for {ver.usedInApplicationsCount} application(s)
                        </span>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </Modal>

      {/* Upload / Replace Resume Modal */}
      <Modal
        isOpen={Boolean(uploadTarget)}
        onClose={() => !isUploading && setUploadTarget(null)}
        title={uploadTarget?.resume ? 'Replace Student Resume' : 'Upload Student Resume'}
        subtitle={
          uploadTarget
            ? `${uploadTarget.fullName} (${uploadTarget.studentId}) · PDF, DOC, or DOCX up to 5 MB`
            : undefined
        }
        maxWidthClass="max-w-lg"
        footer={
          <div className="w-full flex justify-end gap-2">
            <PrimaryButton
              type="button"
              variant="secondary"
              fullWidth={false}
              disabled={isUploading}
              onClick={() => setUploadTarget(null)}
              className="min-h-[40px] px-4 text-xs"
            >
              Cancel
            </PrimaryButton>
            <PrimaryButton
              type="button"
              variant="brand"
              fullWidth={false}
              isLoading={isUploading}
              onClick={handleRequestUploadSubmit}
              className="min-h-[40px] px-4 text-xs"
            >
              {uploadTarget?.resume ? 'Continue to Replace' : 'Upload Resume'}
            </PrimaryButton>
          </div>
        }
      >
        {uploadTarget && (
          <div className="space-y-4 text-xs">
            {uploadTarget.resume && (
              <div className="rounded-xl border border-amber-200 bg-amber-50/70 px-3.5 py-2.5 text-amber-900">
                Current active resume: <strong>{uploadTarget.resume.fileName}</strong> (v
                {uploadTarget.resume.version}). Uploading a replacement keeps this version archived
                in Resume History.
              </div>
            )}

            <div>
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                onChange={handleFileChange}
                className="hidden"
                aria-label="Choose resume file"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50/60 px-4 py-6 text-center hover:border-[#2563EB] hover:bg-blue-50/30 transition-colors cursor-pointer"
              >
                <Upload className="h-6 w-6 text-[#2563EB]" aria-hidden="true" />
                <div>
                  <p className="text-xs font-semibold text-slate-900">
                    {selectedFile ? selectedFile.name : 'Click to select resume file'}
                  </p>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    {selectedFile
                      ? `${selectedFile.fileType} · ${formatFileSize(Math.round(selectedFile.size / 1024))}`
                      : 'Accepted formats: PDF, DOC, DOCX · Max size 5 MB'}
                  </p>
                </div>
              </button>
              {uploadError && <p className="mt-1.5 text-xs text-rose-600">{uploadError}</p>}
            </div>

            <div>
              <label htmlFor="resume-upload-note" className="block font-semibold text-slate-700 mb-1">
                Version Note <span className="font-normal text-slate-400">(Optional)</span>
              </label>
              <input
                id="resume-upload-note"
                type="text"
                value={uploadNote}
                onChange={(e) => setUploadNote(e.target.value)}
                placeholder="e.g., Updated internship outcomes after placement review"
                className="w-full h-9 rounded-xl border border-slate-200 px-3 text-xs text-slate-900"
              />
            </div>

            {isUploading && (
              <div className="space-y-1.5">
                <div className="flex justify-between text-[11px] font-medium text-slate-600">
                  <span>Uploading resume...</span>
                  <span className="font-mono tabular-nums">{uploadProgress}%</span>
                </div>
                <div className="h-2 w-full rounded-full bg-slate-200 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#2563EB] transition-all duration-150"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Replace Resume Confirmation */}
      <ConfirmDialog
        isOpen={replaceConfirmOpen}
        onClose={() => setReplaceConfirmOpen(false)}
        onConfirm={executeUploadWithProgress}
        tone="warning"
        title="Confirm Resume Replacement"
        description={`Replace ${uploadTarget?.fullName ?? ''}'s active resume (${uploadTarget?.resume?.fileName ?? ''}) with ${selectedFile?.name ?? ''}? The existing version will be safely archived in Resume History and any previously submitted job applications will retain their original resume.`}
        confirmLabel="Replace Active Resume"
      />
    </AdminLayout>
  );
}
