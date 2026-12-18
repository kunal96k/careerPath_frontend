import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  Award,
  Briefcase,
  Code2,
  Download,
  Edit3,
  ExternalLink,
  Eye,
  FileText,
  GraduationCap,
  LayoutGrid,
  List,
  MapPin,
  RotateCcw,
  Save,
  Search,
  Settings2,
  UserCircle2,
} from 'lucide-react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { AssignStudentJobsModal } from '../../components/admin/students/AssignStudentJobsModal';
import {
  buildResumeDownloadContent,
  StudentResumePreviewModal,
} from '../../components/admin/students/StudentResumePreviewModal';
import {
  AccountStatusBadge,
  downloadTextFile,
  ResumeAvailabilityBadge,
  StudentAvatar,
  StudentsPageHeader,
  TablePagination,
  ToastBanner,
  VerificationStatusBadge,
} from '../../components/admin/students/StudentSharedComponents';
import { EmptyState } from '../../components/common/EmptyState';
import { Modal } from '../../components/common/Modal';
import { PrimaryButton } from '../../components/common/PrimaryButton';
import { useAdminStudents } from '../../context/AdminStudentsContext';
import {
  INDIAN_STATES,
  STUDENT_BATCHES,
  STUDENT_COURSES,
  type AdminStudentRecord,
  type StudentAccountStatus,
  type StudentGender,
  type StudentVerificationStatus,
} from '../../data/adminStudentsMockData';
import {
  calculateStudentProfileCompletion,
  filterAndSortStudentProfiles,
  formatFileSize,
  formatIsoDateDisplay,
  paginateItems,
  type ProfileCompletionBand,
  type ProfileSortOption,
} from '../../utils/adminStudentsHelpers';
import {
  containsUnsafeHtmlOrScript,
  filterDigitsOnly,
  getSafeExternalUrl,
} from '../../utils/inputSecurity';

type ProfileTabId = 'personal' | 'education-skills' | 'projects-certs' | 'experience-resume';

export function AdminStudentProfiles() {
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedIdParam = searchParams.get('student');

  const {
    students,
    assignmentsByStudentId,
    updateStudentProfile,
    updateStudentStatuses,
    downloadStudentResume,
  } = useAdminStudents();

  const [search, setSearch] = useState('');
  const [course, setCourse] = useState('All');
  const [batch, setBatch] = useState('All');
  const [completionBand, setCompletionBand] = useState<ProfileCompletionBand>('all');
  const [sortBy, setSortBy] = useState<ProfileSortOption>('completion-desc');
  const [viewMode, setViewMode] = useState<'cards' | 'table'>('cards');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(6);

  const [activeTab, setActiveTab] = useState<ProfileTabId>('personal');
  const [previewResumeStudent, setPreviewResumeStudent] = useState<AdminStudentRecord | null>(null);
  const [assignJobsTarget, setAssignJobsTarget] = useState<AdminStudentRecord | null>(null);

  // Explicit Edit Profile modal state (prevents accidental overwrites)
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editDraft, setEditDraft] = useState<{
    firstName: string;
    middleName: string;
    lastName: string;
    dob: string;
    gender: StudentGender | '';
    email: string;
    alternateEmail: string;
    mobile: string;
    alternateMobile: string;
    address: string;
    city: string;
    state: string;
    pinCode: string;
    country: string;
    isExistingTechnoKraftStudent: boolean;
    course: string;
    completionDate: string;
    batch: string;
    careerObjective: string;
    preferredJobRole: string;
    preferredJobLocation: string;
    employmentPreference: '' | 'Full-time' | 'Internship' | 'Full-time & Internship';
    technicalSkills: string;
    languages: string;
    frameworksAndTools: string;
    otherSkills: string;
  } | null>(null);
  const [editError, setEditError] = useState('');

  // Explicit Update Student Status modal state
  const [statusModalOpen, setStatusModalOpen] = useState(false);
  const [statusDraft, setStatusDraft] = useState<{
    accountStatus: StudentAccountStatus;
    verificationStatus: StudentVerificationStatus;
    remarks: string;
  } | null>(null);

  const [toast, setToast] = useState<{ type: 'success' | 'error' | 'info'; message: string } | null>(
    null
  );

  const showToast = (type: 'success' | 'error' | 'info', message: string) => {
    setToast({ type, message });
    window.setTimeout(() => {
      setToast((curr) => (curr?.message === message ? null : curr));
    }, 4500);
  };

  const selectedStudent = useMemo(
    () => (selectedIdParam ? students.find((s) => s.id === selectedIdParam) ?? null : null),
    [selectedIdParam, students]
  );

  const filtered = useMemo(
    () =>
      filterAndSortStudentProfiles(students, {
        search,
        course,
        batch,
        completionBand,
        sortBy,
      }),
    [students, search, course, batch, completionBand, sortBy]
  );

  const paginated = useMemo(
    () => paginateItems(filtered, page, pageSize),
    [filtered, page, pageSize]
  );

  const openProfile = (studentId: string) => {
    setActiveTab('personal');
    setSearchParams({ student: studentId });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const closeProfile = () => {
    setSearchParams({});
  };

  const openEditProfileModal = (student: AdminStudentRecord) => {
    setEditError('');
    setEditDraft({
      firstName: student.firstName,
      middleName: student.middleName,
      lastName: student.lastName,
      dob: student.dob,
      gender: student.gender,
      email: student.email,
      alternateEmail: student.alternateEmail ?? '',
      mobile: student.mobile,
      alternateMobile: student.alternateMobile,
      address: student.address,
      city: student.city,
      state: student.state,
      pinCode: student.pinCode,
      country: student.country,
      isExistingTechnoKraftStudent:
        student.isExistingTechnoKraftStudent ?? Boolean(student.course),
      course: student.course,
      completionDate: student.completionDate,
      batch: student.batch,
      careerObjective: student.careerObjective ?? '',
      preferredJobRole: student.preferredJobRole ?? '',
      preferredJobLocation: student.preferredJobLocation ?? '',
      employmentPreference: student.employmentPreference ?? '',
      technicalSkills: student.skills.technical.join(', '),
      languages: student.skills.languages.join(', '),
      frameworksAndTools: student.skills.frameworksAndTools.join(', '),
      otherSkills: student.skills.other.join(', '),
    });
    setEditModalOpen(true);
  };

  const handleSaveProfileEdit = () => {
    if (!selectedStudent || !editDraft) return;
    if (!editDraft.firstName.trim() || !editDraft.lastName.trim() || !editDraft.email.trim()) {
      setEditError('First name, last name, and email address are required.');
      return;
    }
    if (
      editDraft.isExistingTechnoKraftStudent &&
      (!editDraft.course.trim() || !editDraft.completionDate.trim())
    ) {
      setEditError(
        'Course and completion date are required for existing TechnoKraft Institute students.'
      );
      return;
    }
    const textValues = [
      editDraft.firstName,
      editDraft.middleName,
      editDraft.lastName,
      editDraft.email,
      editDraft.alternateEmail,
      editDraft.address,
      editDraft.city,
      editDraft.course,
      editDraft.batch,
      editDraft.careerObjective,
      editDraft.preferredJobRole,
      editDraft.preferredJobLocation,
      editDraft.technicalSkills,
      editDraft.languages,
      editDraft.frameworksAndTools,
      editDraft.otherSkills,
    ];
    if (textValues.some((v) => containsUnsafeHtmlOrScript(v))) {
      setEditError('Profile fields cannot contain HTML tags or unsafe script characters.');
      return;
    }
    if (editDraft.mobile.replace(/\D/g, '').length < 10) {
      setEditError('Enter a valid 10-digit primary mobile number.');
      return;
    }
    if (editDraft.pinCode.trim() && !/^\d{5,6}$/.test(editDraft.pinCode.trim())) {
      setEditError('Enter a valid 5 or 6-digit numeric PIN code.');
      return;
    }

    const splitCsv = (raw: string) =>
      raw
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

    const computedFullName = [editDraft.firstName, editDraft.middleName, editDraft.lastName]
      .map((s) => s.trim())
      .filter(Boolean)
      .join(' ');

    void updateStudentProfile(selectedStudent.id, {
      firstName: editDraft.firstName,
      middleName: editDraft.middleName,
      lastName: editDraft.lastName,
      fullName: computedFullName,
      dob: editDraft.dob,
      gender: editDraft.gender,
      email: editDraft.email,
      alternateEmail: editDraft.alternateEmail,
      mobile: editDraft.mobile,
      alternateMobile: editDraft.alternateMobile,
      address: editDraft.address,
      city: editDraft.city,
      state: editDraft.state,
      pinCode: editDraft.pinCode,
      country: editDraft.country,
      isExistingTechnoKraftStudent: editDraft.isExistingTechnoKraftStudent,
      course: editDraft.isExistingTechnoKraftStudent ? editDraft.course : '',
      completionDate: editDraft.isExistingTechnoKraftStudent ? editDraft.completionDate : '',
      batch: editDraft.isExistingTechnoKraftStudent ? editDraft.batch : '',
      careerObjective: editDraft.careerObjective,
      preferredJobRole: editDraft.preferredJobRole,
      preferredJobLocation: editDraft.preferredJobLocation,
      employmentPreference: editDraft.employmentPreference,
      education: selectedStudent.education,
      skills: {
        technical: splitCsv(editDraft.technicalSkills),
        languages: splitCsv(editDraft.languages),
        frameworksAndTools: splitCsv(editDraft.frameworksAndTools),
        other: splitCsv(editDraft.otherSkills),
      },
      projects: selectedStudent.projects,
      certifications: selectedStudent.certifications,
      experience: selectedStudent.experience,
    })
      .then(() => {
        setEditModalOpen(false);
        setEditDraft(null);
        showToast('success', `Saved profile updates for ${computedFullName}.`);
      })
      .catch((err) => {
        setEditError(err instanceof Error ? err.message : 'Unable to save profile updates.');
      });
  };

  const openStatusModal = (student: AdminStudentRecord) => {
    setStatusDraft({
      accountStatus: student.accountStatus,
      verificationStatus: student.verificationStatus,
      remarks: student.internalRemarks,
    });
    setStatusModalOpen(true);
  };

  const handleSaveStatusUpdate = () => {
    if (!selectedStudent || !statusDraft) return;
    void updateStudentStatuses(selectedStudent.id, statusDraft)
      .then(() => {
        setStatusModalOpen(false);
        setStatusDraft(null);
        showToast(
          'success',
          `Updated ${selectedStudent.fullName}'s statuses (Account: ${statusDraft.accountStatus}, Verification: ${statusDraft.verificationStatus}).`
        );
      })
      .catch((err) => {
        showToast('error', err instanceof Error ? err.message : 'Unable to update statuses.');
      });
  };

  const handleDownloadResume = (student: AdminStudentRecord) => {
    if (!student.resume) return;
    void downloadStudentResume(student)
      .then(() => showToast('success', `Downloaded ${student.resume!.fileName}.`))
      .catch((err) => showToast('error', err instanceof Error ? err.message : 'Failed to download resume.'));
  };

  const completionPercent = selectedStudent
    ? calculateStudentProfileCompletion(selectedStudent)
    : 0;

  return (
    <AdminLayout
      pageTitle={selectedStudent ? `Profile — ${selectedStudent.fullName}` : 'Student Profiles'}
      breadcrumbLabel="Students"
    >
      <div className="space-y-5 sm:space-y-6">
        <ToastBanner toast={toast} onDismiss={() => setToast(null)} />

        {selectedStudent ? (
          /* ======================== DETAILED PROFILE VIEW ======================== */
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={closeProfile}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Back to Student Profiles</span>
              </button>

              <div className="flex flex-wrap items-center gap-2">
                <PrimaryButton
                  type="button"
                  variant="secondary"
                  fullWidth={false}
                  leftIcon={<Briefcase className="h-3.5 w-3.5" />}
                  onClick={() => setAssignJobsTarget(selectedStudent)}
                  className="min-h-[38px] px-3.5 text-xs"
                >
                  Assign Jobs ({(assignmentsByStudentId[selectedStudent.id] ?? []).length})
                </PrimaryButton>
                <PrimaryButton
                  type="button"
                  variant="secondary"
                  fullWidth={false}
                  leftIcon={<Settings2 className="h-3.5 w-3.5" />}
                  onClick={() => openStatusModal(selectedStudent)}
                  className="min-h-[38px] px-3.5 text-xs"
                >
                  Update Student Status
                </PrimaryButton>
                {selectedStudent.resume && (
                  <>
                    <PrimaryButton
                      type="button"
                      variant="secondary"
                      fullWidth={false}
                      leftIcon={<Eye className="h-3.5 w-3.5" />}
                      onClick={() => setPreviewResumeStudent(selectedStudent)}
                      className="min-h-[38px] px-3.5 text-xs"
                    >
                      View Resume
                    </PrimaryButton>
                    <PrimaryButton
                      type="button"
                      variant="secondary"
                      fullWidth={false}
                      leftIcon={<Download className="h-3.5 w-3.5" />}
                      onClick={() => handleDownloadResume(selectedStudent)}
                      className="min-h-[38px] px-3.5 text-xs"
                    >
                      Download Resume
                    </PrimaryButton>
                  </>
                )}
                <PrimaryButton
                  type="button"
                  variant="brand"
                  fullWidth={false}
                  leftIcon={<Edit3 className="h-3.5 w-3.5" />}
                  onClick={() => openEditProfileModal(selectedStudent)}
                  className="min-h-[38px] px-4 text-xs"
                >
                  Edit Profile
                </PrimaryButton>
              </div>
            </div>

            {/* Profile Overview Card */}
            <section
              aria-label="Profile overview"
              className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)] space-y-5"
            >
              <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                <div className="flex items-start gap-4 min-w-0">
                  <StudentAvatar
                    fullName={selectedStudent.fullName}
                    initials={selectedStudent.initials}
                    avatarTint={selectedStudent.avatarTint}
                    avatarUrl={selectedStudent.avatarUrl}
                    size="xl"
                  />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-display text-lg sm:text-xl font-bold text-slate-900">
                        {selectedStudent.fullName}
                      </h2>
                      <span className="font-mono text-xs text-slate-500 tabular-nums">
                        {selectedStudent.studentId}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm font-medium text-slate-700 mt-0.5">
                      {(selectedStudent.isExistingTechnoKraftStudent ?? Boolean(selectedStudent.course))
                        ? selectedStudent.course || 'TechnoKraft Student'
                        : 'External / Non-TechnoKraft Student'}
                      {selectedStudent.batch ? ` · ${selectedStudent.batch}` : ''}
                    </p>
                    <p className="text-xs text-slate-500 mt-1 break-all sm:break-normal">
                      {selectedStudent.email} · {selectedStudent.mobile}
                    </p>
                    <div className="mt-2.5 flex flex-wrap items-center gap-2">
                      <AccountStatusBadge status={selectedStudent.accountStatus} />
                      <VerificationStatusBadge status={selectedStudent.verificationStatus} />
                      <ResumeAvailabilityBadge available={Boolean(selectedStudent.resume)} />
                    </div>
                  </div>
                </div>

                {/* Profile Completion Meter */}
                <div className="w-full lg:w-64 shrink-0 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-700">Profile Completion</span>
                    <span className="font-mono font-bold text-[#2563EB] tabular-nums">
                      {completionPercent}%
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-slate-200 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#2563EB] transition-all duration-300"
                      style={{ width: `${completionPercent}%` }}
                    />
                  </div>
                  <p className="text-[11px] text-slate-500">
                    {completionPercent === 100
                      ? 'Placement-ready complete profile'
                      : 'Complete missing skills, projects, or resume'}
                  </p>
                </div>
              </div>

              {/* Section Navigation Tabs */}
              <div
                role="tablist"
                aria-label="Student profile sections"
                className="flex flex-wrap items-center gap-1.5 border-t border-slate-100 pt-4"
              >
                {(
                  [
                    { id: 'personal' as const, label: 'Personal Information' },
                    { id: 'education-skills' as const, label: 'Education & Skills' },
                    { id: 'projects-certs' as const, label: 'Projects & Certifications' },
                    { id: 'experience-resume' as const, label: 'Experience & Resume' },
                  ]
                ).map((tab) => {
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setActiveTab(tab.id)}
                      className={`rounded-xl px-3.5 py-2 text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                        active
                          ? 'bg-indigo-50 text-indigo-700'
                          : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Tab 1: Personal Information */}
            {activeTab === 'personal' && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                <section className="rounded-2xl border border-slate-200/90 bg-white p-5 space-y-4">
                  <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                    <UserCircle2 className="h-4.5 w-4.5 text-[#2563EB]" aria-hidden="true" />
                    <h3 className="font-display text-sm font-bold text-slate-900">
                      Personal Information
                    </h3>
                  </div>
                  <dl className="divide-y divide-slate-100 text-xs">
                    <div className="py-2.5 flex justify-between gap-4">
                      <dt className="text-slate-500">Full Name</dt>
                      <dd className="font-semibold text-slate-900 text-right">
                        {selectedStudent.fullName}
                      </dd>
                    </div>
                    <div className="py-2.5 flex justify-between gap-4">
                      <dt className="text-slate-500">Date of Birth</dt>
                      <dd className="font-mono text-slate-900 tabular-nums">
                        {formatIsoDateDisplay(selectedStudent.dob)}
                      </dd>
                    </div>
                    <div className="py-2.5 flex justify-between gap-4">
                      <dt className="text-slate-500">Gender</dt>
                      <dd className="text-slate-900">{selectedStudent.gender || '—'}</dd>
                    </div>
                    <div className="py-2.5 flex justify-between gap-4">
                      <dt className="text-slate-500">Email Address</dt>
                      <dd className="text-slate-900 text-right break-all">
                        {selectedStudent.email}
                      </dd>
                    </div>
                    <div className="py-2.5 flex justify-between gap-4">
                      <dt className="text-slate-500">Alternative Email</dt>
                      <dd className="text-slate-700 text-right break-all">
                        {selectedStudent.alternateEmail || '—'}
                      </dd>
                    </div>
                    <div className="py-2.5 flex justify-between gap-4">
                      <dt className="text-slate-500">Primary Mobile</dt>
                      <dd className="font-mono text-slate-900 tabular-nums">
                        {selectedStudent.mobile}
                      </dd>
                    </div>
                    <div className="py-2.5 flex justify-between gap-4">
                      <dt className="text-slate-500">Alternate Mobile</dt>
                      <dd className="font-mono text-slate-700 tabular-nums">
                        {selectedStudent.alternateMobile || '—'}
                      </dd>
                    </div>
                    <div className="py-2.5 flex justify-between gap-4">
                      <dt className="text-slate-500">Existing TechnoKraft Student</dt>
                      <dd className="font-medium text-slate-900">
                        {(selectedStudent.isExistingTechnoKraftStudent ??
                        Boolean(selectedStudent.course))
                          ? 'Yes'
                          : 'No'}
                      </dd>
                    </div>
                    {(selectedStudent.isExistingTechnoKraftStudent ??
                      Boolean(selectedStudent.course)) && (
                      <>
                        <div className="py-2.5 flex justify-between gap-4">
                          <dt className="text-slate-500">TechnoKraft Course</dt>
                          <dd className="text-slate-900 text-right">
                            {selectedStudent.course || '—'}
                          </dd>
                        </div>
                        <div className="py-2.5 flex justify-between gap-4">
                          <dt className="text-slate-500">Completion Date</dt>
                          <dd className="font-mono text-slate-900 tabular-nums">
                            {formatIsoDateDisplay(selectedStudent.completionDate)}
                          </dd>
                        </div>
                      </>
                    )}
                  </dl>
                </section>

                <section className="rounded-2xl border border-slate-200/90 bg-white p-5 space-y-4">
                  <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                    <MapPin className="h-4.5 w-4.5 text-[#2563EB]" aria-hidden="true" />
                    <h3 className="font-display text-sm font-bold text-slate-900">
                      Address &amp; Career Preferences
                    </h3>
                  </div>
                  <dl className="divide-y divide-slate-100 text-xs">
                    <div className="py-2.5 flex justify-between gap-4">
                      <dt className="text-slate-500">Street Address</dt>
                      <dd className="text-slate-900 text-right">
                        {selectedStudent.address || '—'}
                      </dd>
                    </div>
                    <div className="py-2.5 flex justify-between gap-4">
                      <dt className="text-slate-500">City &amp; State</dt>
                      <dd className="text-slate-900 text-right">
                        {[selectedStudent.city, selectedStudent.state].filter(Boolean).join(', ') ||
                          '—'}
                      </dd>
                    </div>
                    <div className="py-2.5 flex justify-between gap-4">
                      <dt className="text-slate-500">PIN / Country</dt>
                      <dd className="font-mono text-slate-900 tabular-nums text-right">
                        {[selectedStudent.pinCode, selectedStudent.country]
                          .filter(Boolean)
                          .join(' · ') || '—'}
                      </dd>
                    </div>
                    <div className="py-2.5 flex justify-between gap-4">
                      <dt className="text-slate-500">Preferred Role</dt>
                      <dd className="text-slate-900 text-right">
                        {selectedStudent.preferredJobRole || '—'}
                      </dd>
                    </div>
                    <div className="py-2.5 flex justify-between gap-4">
                      <dt className="text-slate-500">Preferred Locations</dt>
                      <dd className="text-slate-900 text-right">
                        {selectedStudent.preferredJobLocation || '—'}
                      </dd>
                    </div>
                    <div className="py-2.5 flex justify-between gap-4">
                      <dt className="text-slate-500">Employment Preference</dt>
                      <dd className="text-slate-900 text-right">
                        {selectedStudent.employmentPreference || '—'}
                      </dd>
                    </div>
                    <div className="py-2.5 flex justify-between gap-4">
                      <dt className="text-slate-500">Registration Source</dt>
                      <dd className="text-slate-900">{selectedStudent.registrationSource}</dd>
                    </div>
                  </dl>
                </section>
              </div>
            )}

            {/* Tab 2: Education & Skills */}
            {activeTab === 'education-skills' && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                <section className="rounded-2xl border border-slate-200/90 bg-white p-5 space-y-4">
                  <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                    <GraduationCap className="h-4.5 w-4.5 text-[#2563EB]" aria-hidden="true" />
                    <h3 className="font-display text-sm font-bold text-slate-900">Education</h3>
                  </div>
                  {selectedStudent.education.length === 0 ? (
                    <p className="text-xs text-slate-500">No education records added yet.</p>
                  ) : (
                    <div className="space-y-3">
                      {selectedStudent.education.map((edu) => (
                        <div
                          key={edu.id}
                          className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-3.5 text-xs space-y-1"
                        >
                          <div className="flex flex-wrap items-baseline justify-between gap-2">
                            <p className="font-bold text-slate-900">{edu.qualification}</p>
                            <span className="font-mono font-semibold text-[#2563EB] tabular-nums">
                              {edu.passingYear} · {edu.score}
                            </span>
                          </div>
                          <p className="text-slate-700 font-medium">{edu.institution}</p>
                          <p className="text-slate-500">{edu.university}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </section>

                <section className="rounded-2xl border border-slate-200/90 bg-white p-5 space-y-4">
                  <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                    <Code2 className="h-4.5 w-4.5 text-[#2563EB]" aria-hidden="true" />
                    <h3 className="font-display text-sm font-bold text-slate-900">Skills</h3>
                  </div>
                  <div className="space-y-3.5 text-xs">
                    {[
                      { label: 'Technical Skills', items: selectedStudent.skills.technical },
                      { label: 'Programming Languages', items: selectedStudent.skills.languages },
                      {
                        label: 'Frameworks & Tools',
                        items: selectedStudent.skills.frameworksAndTools,
                      },
                      { label: 'Other Skills', items: selectedStudent.skills.other },
                    ].map((group) => (
                      <div key={group.label}>
                        <p className="font-semibold text-slate-700 mb-1">{group.label}</p>
                        {group.items.length > 0 ? (
                          <p className="text-slate-600 leading-relaxed">
                            {group.items.join(' · ')}
                          </p>
                        ) : (
                          <p className="text-slate-400 italic">Not listed yet</p>
                        )}
                      </div>
                    ))}
                  </div>
                </section>
              </div>
            )}

            {/* Tab 3: Projects & Certifications */}
            {activeTab === 'projects-certs' && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                <section className="rounded-2xl border border-slate-200/90 bg-white p-5 space-y-4">
                  <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                    <Code2 className="h-4.5 w-4.5 text-[#2563EB]" aria-hidden="true" />
                    <h3 className="font-display text-sm font-bold text-slate-900">
                      Projects ({selectedStudent.projects.length})
                    </h3>
                  </div>
                  {selectedStudent.projects.length === 0 ? (
                    <EmptyState
                      icon={<Code2 className="h-5 w-5" />}
                      title="No projects added yet"
                      description="This student has not published portfolio projects to their profile."
                    />
                  ) : (
                    <div className="space-y-3.5">
                      {selectedStudent.projects.map((proj) => {
                        const safeLive = getSafeExternalUrl(proj.liveUrl);
                        const safeRepo = getSafeExternalUrl(proj.repoUrl);
                        return (
                          <article
                            key={proj.id}
                            className="rounded-xl border border-slate-200/80 p-4 space-y-2 text-xs"
                          >
                            <h4 className="font-bold text-slate-900 text-sm">{proj.title}</h4>
                            <p className="text-slate-600 leading-relaxed">{proj.description}</p>
                            <p className="text-[11px] font-medium text-slate-500">
                              <strong className="text-slate-700">Technologies:</strong>{' '}
                              {proj.technologies.join(' · ')}
                            </p>
                            {(safeLive || safeRepo) && (
                              <div className="flex flex-wrap items-center gap-3 pt-1">
                                {safeLive && (
                                  <a
                                    href={safeLive}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 font-semibold text-[#2563EB] hover:underline"
                                  >
                                    <span>Live Demo</span>
                                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                                  </a>
                                )}
                                {safeRepo && (
                                  <a
                                    href={safeRepo}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 font-semibold text-slate-700 hover:text-slate-900 hover:underline"
                                  >
                                    <span>Source Repository</span>
                                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                                  </a>
                                )}
                              </div>
                            )}
                          </article>
                        );
                      })}
                    </div>
                  )}
                </section>

                <section className="rounded-2xl border border-slate-200/90 bg-white p-5 space-y-4">
                  <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                    <Award className="h-4.5 w-4.5 text-[#2563EB]" aria-hidden="true" />
                    <h3 className="font-display text-sm font-bold text-slate-900">
                      Certifications &amp; Achievements ({selectedStudent.certifications.length})
                    </h3>
                  </div>
                  {selectedStudent.certifications.length === 0 ? (
                    <EmptyState
                      icon={<Award className="h-5 w-5" />}
                      title="No certifications uploaded"
                      description="Verified certificates and awards added by the student will appear here."
                    />
                  ) : (
                    <div className="space-y-3">
                      {selectedStudent.certifications.map((cert) => (
                        <div
                          key={cert.id}
                          className="rounded-xl border border-slate-200/80 p-3.5 text-xs space-y-1"
                        >
                          <div className="flex items-baseline justify-between gap-2">
                            <p className="font-bold text-slate-900">{cert.name}</p>
                            <span className="font-mono text-[11px] text-slate-500 tabular-nums shrink-0">
                              {formatIsoDateDisplay(cert.issueDate)}
                            </span>
                          </div>
                          <p className="text-slate-600">{cert.organization}</p>
                          {cert.attachmentName && (
                            <p className="inline-flex items-center gap-1.5 text-[11px] font-medium text-indigo-700 pt-1">
                              <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>{cert.attachmentName}</span>
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              </div>
            )}

            {/* Tab 4: Experience & Resume */}
            {activeTab === 'experience-resume' && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                <section className="rounded-2xl border border-slate-200/90 bg-white p-5 space-y-4">
                  <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                    <Briefcase className="h-4.5 w-4.5 text-[#2563EB]" aria-hidden="true" />
                    <h3 className="font-display text-sm font-bold text-slate-900">
                      Experience ({selectedStudent.experience.length})
                    </h3>
                  </div>
                  {selectedStudent.experience.length === 0 ? (
                    <EmptyState
                      icon={<Briefcase className="h-5 w-5" />}
                      title="No work or internship experience listed"
                      description="Candidate is currently on the academic capstone fresher placement track."
                    />
                  ) : (
                    <div className="space-y-3">
                      {selectedStudent.experience.map((exp) => (
                        <article
                          key={exp.id}
                          className="rounded-xl border border-slate-200/80 p-4 text-xs space-y-1.5"
                        >
                          <div className="flex flex-wrap items-baseline justify-between gap-2">
                            <p className="font-bold text-slate-900 text-sm">
                              {exp.role}{' '}
                              <span className="font-normal text-slate-500">· {exp.type}</span>
                            </p>
                            <span className="font-mono text-[11px] text-slate-500">
                              {exp.duration}
                            </span>
                          </div>
                          <p className="font-semibold text-indigo-700">{exp.company}</p>
                          <p className="text-slate-600 leading-relaxed">{exp.description}</p>
                        </article>
                      ))}
                    </div>
                  )}
                </section>

                <section className="rounded-2xl border border-slate-200/90 bg-white p-5 space-y-4">
                  <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                    <FileText className="h-4.5 w-4.5 text-[#2563EB]" aria-hidden="true" />
                    <h3 className="font-display text-sm font-bold text-slate-900">Resume</h3>
                  </div>
                  {selectedStudent.resume ? (
                    <div className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-4 space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-slate-900 truncate">
                            {selectedStudent.resume.fileName}
                          </p>
                          <p className="mt-0.5 text-xs text-slate-500 font-mono tabular-nums">
                            {selectedStudent.resume.fileType} ·{' '}
                            {formatFileSize(selectedStudent.resume.fileSizeKb)} · Uploaded{' '}
                            {formatIsoDateDisplay(selectedStudent.resume.lastUpdated)}
                          </p>
                        </div>
                        <ResumeAvailabilityBadge available />
                      </div>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        {selectedStudent.resume.summary}
                      </p>
                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <PrimaryButton
                          type="button"
                          variant="secondary"
                          fullWidth={false}
                          leftIcon={<Eye className="h-3.5 w-3.5" />}
                          onClick={() => setPreviewResumeStudent(selectedStudent)}
                          className="min-h-[38px] px-3.5 text-xs"
                        >
                          Preview Resume
                        </PrimaryButton>
                        <PrimaryButton
                          type="button"
                          variant="brand"
                          fullWidth={false}
                          leftIcon={<Download className="h-3.5 w-3.5" />}
                          onClick={() => handleDownloadResume(selectedStudent)}
                          className="min-h-[38px] px-3.5 text-xs"
                        >
                          Download Resume
                        </PrimaryButton>
                      </div>
                    </div>
                  ) : (
                    <EmptyState
                      icon={<FileText className="h-5 w-5" />}
                      title="No resume uploaded yet"
                      description="Use Resume Management to upload a resume or remind this student before upcoming campus drives."
                    />
                  )}
                </section>
              </div>
            )}
          </div>
        ) : (
          /* ======================== PROFILES LISTING VIEW ======================== */
          <>
            <StudentsPageHeader
              title="Student Profiles"
              description="Review complete candidate portfolios, profile readiness scores, skills, projects, and resumes."
              actions={
                <div className="inline-flex items-center gap-1 rounded-xl bg-slate-100 p-1">
                  <button
                    type="button"
                    onClick={() => setViewMode('cards')}
                    aria-label="Card view"
                    className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium cursor-pointer ${
                      viewMode === 'cards'
                        ? 'bg-white text-slate-900 shadow-2xs font-semibold'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Cards</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('table')}
                    aria-label="Table view"
                    className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium cursor-pointer ${
                      viewMode === 'table'
                        ? 'bg-white text-slate-900 shadow-2xs font-semibold'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <List className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Table</span>
                  </button>
                </div>
              }
            />

            <section className="rounded-2xl border border-slate-200/90 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.03)] overflow-hidden">
              {/* Filter Bar */}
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
                      placeholder="Search student name, ID, email, or course..."
                      aria-label="Search student profiles"
                      className="w-full h-9 rounded-xl border border-slate-200 bg-slate-50/60 pl-10 pr-3.5 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-[#2563EB] focus:outline-none"
                    />
                  </div>
                  <select
                    aria-label="Filter profiles by course"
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
                    aria-label="Filter profiles by batch"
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
                    aria-label="Filter by profile completion"
                    value={completionBand}
                    onChange={(e) => {
                      setCompletionBand(e.target.value as ProfileCompletionBand);
                      setPage(1);
                    }}
                    className="md:col-span-2 h-9 rounded-xl border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 cursor-pointer"
                  >
                    <option value="all">Completion: Any</option>
                    <option value="complete">100% Complete</option>
                    <option value="high">75% – 99%</option>
                    <option value="medium">50% – 74%</option>
                    <option value="low">Below 50%</option>
                  </select>
                  <select
                    aria-label="Sort student profiles"
                    value={sortBy}
                    onChange={(e) => {
                      setSortBy(e.target.value as ProfileSortOption);
                      setPage(1);
                    }}
                    className="md:col-span-2 h-9 rounded-xl border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 cursor-pointer"
                  >
                    <option value="completion-desc">Sort: Highest %</option>
                    <option value="completion-asc">Sort: Lowest %</option>
                    <option value="name-asc">Sort: Name (A–Z)</option>
                    <option value="id-asc">Sort: Student ID</option>
                  </select>
                </div>

                {(search || course !== 'All' || batch !== 'All' || completionBand !== 'all') && (
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span>
                      Showing <strong className="text-slate-900">{filtered.length}</strong> profile(s)
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setSearch('');
                        setCourse('All');
                        setBatch('All');
                        setCompletionBand('all');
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
                  icon={<UserCircle2 className="h-5 w-5" />}
                  title="No student profiles match"
                  description="Try adjusting the completion band, course, or batch filter to view profiles."
                />
              ) : viewMode === 'cards' ? (
                <div className="p-4 sm:p-5 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                  {paginated.pageItems.map((student) => {
                    const pct = calculateStudentProfileCompletion(student);
                    const skillPreview = [
                      ...student.skills.languages,
                      ...student.skills.frameworksAndTools,
                    ].slice(0, 4);

                    return (
                      <article
                        key={student.id}
                        className="rounded-2xl border border-slate-200/90 bg-white p-4 hover:border-indigo-200 transition-colors flex flex-col justify-between gap-4"
                      >
                        <div className="space-y-3">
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
                                <h3 className="text-sm font-bold text-slate-900 truncate">
                                  {student.fullName}
                                </h3>
                                <p className="font-mono text-[11px] text-slate-500 tabular-nums">
                                  {student.studentId}
                                </p>
                              </div>
                            </div>
                            <VerificationStatusBadge status={student.verificationStatus} />
                          </div>

                          <div className="text-xs space-y-1">
                            <p className="font-medium text-slate-800 truncate">{student.course}</p>
                            <p className="text-slate-500 truncate">
                              {student.batch} · {student.city}
                            </p>
                          </div>

                          {/* Completion Bar */}
                          <div className="space-y-1">
                            <div className="flex items-center justify-between text-[11px]">
                              <span className="text-slate-500 font-medium">Profile Completion</span>
                              <span className="font-mono font-bold text-slate-900 tabular-nums">
                                {pct}%
                              </span>
                            </div>
                            <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                              <div
                                className={`h-full rounded-full ${
                                  pct >= 85
                                    ? 'bg-emerald-500'
                                    : pct >= 60
                                      ? 'bg-[#2563EB]'
                                      : 'bg-amber-500'
                                }`}
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>

                          <p className="text-[11px] text-slate-500 truncate">
                            {skillPreview.length > 0
                              ? `Skills: ${skillPreview.join(' · ')}`
                              : 'Skills not yet completed'}
                          </p>
                        </div>

                        <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
                          <AccountStatusBadge status={student.accountStatus} />
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => setAssignJobsTarget(student)}
                              className="inline-flex items-center gap-1 rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 cursor-pointer"
                            >
                              <Briefcase className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>{(assignmentsByStudentId[student.id] ?? []).length} Jobs</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => openProfile(student.id)}
                              className="inline-flex items-center gap-1 rounded-lg bg-[#2563EB] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#1D4ED8] cursor-pointer"
                            >
                              <span>View Profile</span>
                            </button>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200/80 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                        <th className="py-3 pl-4 pr-3">Student</th>
                        <th className="py-3 px-3">Student ID</th>
                        <th className="py-3 px-3">Course / Batch</th>
                        <th className="py-3 px-3">Completion</th>
                        <th className="py-3 px-3">Verification</th>
                        <th className="py-3 px-3">Resume</th>
                        <th className="py-3 pl-3 pr-4 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-xs">
                      {paginated.pageItems.map((student) => {
                        const pct = calculateStudentProfileCompletion(student);
                        return (
                          <tr key={student.id} className="hover:bg-slate-50/70">
                            <td className="py-3 pl-4 pr-3">
                              <div className="flex items-center gap-2.5">
                                <StudentAvatar
                                  fullName={student.fullName}
                                  initials={student.initials}
                                  avatarTint={student.avatarTint}
                                  avatarUrl={student.avatarUrl}
                                  size="sm"
                                />
                                <span className="font-semibold text-slate-900">
                                  {student.fullName}
                                </span>
                              </div>
                            </td>
                            <td className="py-3 px-3 font-mono text-slate-700 tabular-nums whitespace-nowrap">
                              {student.studentId}
                            </td>
                            <td className="py-3 px-3">
                              <p className="font-medium text-slate-800">{student.course}</p>
                              <p className="text-[11px] text-slate-500">{student.batch}</p>
                            </td>
                            <td className="py-3 px-3 font-mono font-semibold text-slate-900 tabular-nums">
                              {pct}%
                            </td>
                            <td className="py-3 px-3">
                              <VerificationStatusBadge status={student.verificationStatus} />
                            </td>
                            <td className="py-3 px-3">
                              <ResumeAvailabilityBadge available={Boolean(student.resume)} />
                            </td>
                            <td className="py-3 pl-3 pr-4 text-right">
                              <div className="inline-flex items-center justify-end gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => setAssignJobsTarget(student)}
                                  className="inline-flex items-center gap-1 rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 cursor-pointer"
                                >
                                  <Briefcase className="h-3 w-3" aria-hidden="true" />
                                  <span>
                                    {(assignmentsByStudentId[student.id] ?? []).length > 0
                                      ? `${(assignmentsByStudentId[student.id] ?? []).length} Jobs`
                                      : 'Assign Jobs'}
                                  </span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => openProfile(student.id)}
                                  className="inline-flex items-center rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#2563EB] hover:bg-blue-50 cursor-pointer"
                                >
                                  Open Profile
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}

              {paginated.pageItems.length > 0 && (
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
              )}
            </section>
          </>
        )}
      </div>

      {/* Explicit Edit Profile Modal (Prevents Accidental Overwrite) */}
      <Modal
        isOpen={editModalOpen && Boolean(editDraft)}
        onClose={() => setEditModalOpen(false)}
        title="Edit Student Profile"
        subtitle="Changes are applied only when you explicitly click Save Profile Changes."
        maxWidthClass="max-w-2xl"
        fullScreenMobile
        footer={
          <div className="w-full flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2">
            <PrimaryButton
              type="button"
              variant="secondary"
              fullWidth={false}
              onClick={() => setEditModalOpen(false)}
              className="min-h-[40px] px-4 text-xs"
            >
              Cancel
            </PrimaryButton>
            <PrimaryButton
              type="button"
              variant="brand"
              fullWidth={false}
              leftIcon={<Save className="h-3.5 w-3.5" />}
              onClick={handleSaveProfileEdit}
              className="min-h-[40px] px-4 text-xs"
            >
              Save Profile Changes
            </PrimaryButton>
          </div>
        }
      >
        {editDraft && (
          <div className="space-y-4 text-xs">
            {editError && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-rose-700 font-medium">
                {editError}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label htmlFor="prof-edit-first-name" className="block font-semibold text-slate-700 mb-1">
                  First Name <span className="text-rose-500">*</span>
                </label>
                <input
                  id="prof-edit-first-name"
                  type="text"
                  value={editDraft.firstName}
                  onChange={(e) => setEditDraft({ ...editDraft, firstName: e.target.value })}
                  className="w-full h-9 rounded-xl border border-slate-200 px-3 text-slate-900"
                />
              </div>
              <div>
                <label htmlFor="prof-edit-middle-name" className="block font-semibold text-slate-700 mb-1">
                  Middle Name <span className="font-normal text-slate-400">(Optional)</span>
                </label>
                <input
                  id="prof-edit-middle-name"
                  type="text"
                  value={editDraft.middleName}
                  onChange={(e) => setEditDraft({ ...editDraft, middleName: e.target.value })}
                  className="w-full h-9 rounded-xl border border-slate-200 px-3 text-slate-900"
                />
              </div>
              <div>
                <label htmlFor="prof-edit-last-name" className="block font-semibold text-slate-700 mb-1">
                  Last Name <span className="text-rose-500">*</span>
                </label>
                <input
                  id="prof-edit-last-name"
                  type="text"
                  value={editDraft.lastName}
                  onChange={(e) => setEditDraft({ ...editDraft, lastName: e.target.value })}
                  className="w-full h-9 rounded-xl border border-slate-200 px-3 text-slate-900"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="prof-edit-email" className="block font-semibold text-slate-700 mb-1">
                  Email Address <span className="text-rose-500">*</span>
                </label>
                <input
                  id="prof-edit-email"
                  type="email"
                  value={editDraft.email}
                  onChange={(e) => setEditDraft({ ...editDraft, email: e.target.value })}
                  className="w-full h-9 rounded-xl border border-slate-200 px-3 text-slate-900"
                />
              </div>
              <div>
                <label htmlFor="prof-edit-alt-email" className="block font-semibold text-slate-700 mb-1">
                  Alternative Email <span className="font-normal text-slate-400">(Optional)</span>
                </label>
                <input
                  id="prof-edit-alt-email"
                  type="email"
                  value={editDraft.alternateEmail}
                  onChange={(e) => setEditDraft({ ...editDraft, alternateEmail: e.target.value })}
                  className="w-full h-9 rounded-xl border border-slate-200 px-3 text-slate-900"
                />
              </div>
              <div>
                <label htmlFor="prof-edit-mobile" className="block font-semibold text-slate-700 mb-1">
                  Primary Mobile <span className="text-rose-500">*</span>
                </label>
                <input
                  id="prof-edit-mobile"
                  type="tel"
                  value={editDraft.mobile}
                  onChange={(e) =>
                    setEditDraft({ ...editDraft, mobile: filterDigitsOnly(e.target.value, 10) })
                  }
                  className="w-full h-9 rounded-xl border border-slate-200 px-3 text-slate-900 font-mono"
                />
              </div>
              <div>
                <label htmlFor="prof-edit-alt-mobile" className="block font-semibold text-slate-700 mb-1">
                  Alternative Mobile <span className="font-normal text-slate-400">(Optional)</span>
                </label>
                <input
                  id="prof-edit-alt-mobile"
                  type="tel"
                  value={editDraft.alternateMobile}
                  onChange={(e) =>
                    setEditDraft({
                      ...editDraft,
                      alternateMobile: filterDigitsOnly(e.target.value, 10),
                    })
                  }
                  className="w-full h-9 rounded-xl border border-slate-200 px-3 text-slate-900 font-mono"
                />
              </div>
              <div>
                <label htmlFor="prof-edit-dob" className="block font-semibold text-slate-700 mb-1">
                  Date of Birth <span className="font-normal text-slate-400">(Optional)</span>
                </label>
                <input
                  id="prof-edit-dob"
                  type="date"
                  value={editDraft.dob}
                  onChange={(e) => setEditDraft({ ...editDraft, dob: e.target.value })}
                  className="w-full h-9 rounded-xl border border-slate-200 px-3 text-slate-900 font-mono"
                />
              </div>
              <div>
                <label htmlFor="prof-edit-gender" className="block font-semibold text-slate-700 mb-1">
                  Gender <span className="font-normal text-slate-400">(Optional)</span>
                </label>
                <select
                  id="prof-edit-gender"
                  value={editDraft.gender}
                  onChange={(e) =>
                    setEditDraft({ ...editDraft, gender: e.target.value as StudentGender | '' })
                  }
                  className="w-full h-9 rounded-xl border border-slate-200 bg-white px-3 text-slate-900"
                >
                  <option value="">Not specified</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Non-binary">Non-binary</option>
                  <option value="Prefer not to say">Prefer not to say</option>
                </select>
              </div>
            </div>

            {/* TechnoKraft Institute Details */}
            <div className="space-y-3 border-t border-slate-100 pt-3">
              <fieldset className="space-y-2">
                <legend className="font-semibold text-slate-800">
                  Existing TechnoKraft Institute student? <span className="text-rose-500">*</span>
                </legend>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <label
                    htmlFor="prof-edit-tk-yes"
                    className={`flex items-center gap-2 rounded-xl border px-3 py-2 cursor-pointer ${
                      editDraft.isExistingTechnoKraftStudent
                        ? 'border-[#2563EB] bg-blue-50/70 text-[#172554] font-semibold'
                        : 'border-slate-200 bg-white text-slate-700'
                    }`}
                  >
                    <input
                      id="prof-edit-tk-yes"
                      type="radio"
                      name="profEditExistingTk"
                      checked={editDraft.isExistingTechnoKraftStudent}
                      onChange={() =>
                        setEditDraft({ ...editDraft, isExistingTechnoKraftStudent: true })
                      }
                      className="h-4 w-4 accent-[#2563EB]"
                    />
                    <span>Yes, existing student</span>
                  </label>
                  <label
                    htmlFor="prof-edit-tk-no"
                    className={`flex items-center gap-2 rounded-xl border px-3 py-2 cursor-pointer ${
                      !editDraft.isExistingTechnoKraftStudent
                        ? 'border-[#2563EB] bg-blue-50/70 text-[#172554] font-semibold'
                        : 'border-slate-200 bg-white text-slate-700'
                    }`}
                  >
                    <input
                      id="prof-edit-tk-no"
                      type="radio"
                      name="profEditExistingTk"
                      checked={!editDraft.isExistingTechnoKraftStudent}
                      onChange={() =>
                        setEditDraft({
                          ...editDraft,
                          isExistingTechnoKraftStudent: false,
                          course: '',
                          completionDate: '',
                          batch: '',
                        })
                      }
                      className="h-4 w-4 accent-[#2563EB]"
                    />
                    <span>No, skip TechnoKraft details</span>
                  </label>
                </div>
              </fieldset>

              {editDraft.isExistingTechnoKraftStudent && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label htmlFor="prof-edit-course" className="block font-semibold text-slate-700 mb-1">
                      Course <span className="text-rose-500">*</span>
                    </label>
                    <input
                      id="prof-edit-course"
                      type="text"
                      value={editDraft.course}
                      onChange={(e) => setEditDraft({ ...editDraft, course: e.target.value })}
                      placeholder="e.g., Full-Stack Software Engineering"
                      className="w-full h-9 rounded-xl border border-slate-200 bg-white px-3 text-slate-900"
                    />
                  </div>
                  <div>
                    <label htmlFor="prof-edit-complete" className="block font-semibold text-slate-700 mb-1">
                      Completion Date <span className="text-rose-500">*</span>
                    </label>
                    <input
                      id="prof-edit-complete"
                      type="date"
                      value={editDraft.completionDate}
                      onChange={(e) =>
                        setEditDraft({ ...editDraft, completionDate: e.target.value })
                      }
                      className="w-full h-9 rounded-xl border border-slate-200 bg-white px-3 text-slate-900 font-mono"
                    />
                  </div>
                  <div>
                    <label htmlFor="prof-edit-batch" className="block font-semibold text-slate-700 mb-1">
                      Batch <span className="font-normal text-slate-400">(Optional)</span>
                    </label>
                    <input
                      id="prof-edit-batch"
                      type="text"
                      maxLength={60}
                      value={editDraft.batch}
                      onChange={(e) => setEditDraft({ ...editDraft, batch: e.target.value })}
                      placeholder="e.g., Batch A (2026)"
                      className="w-full h-9 rounded-xl border border-slate-200 bg-white px-3 text-slate-900"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Address & Career Preferences (Optional) */}
            <div className="space-y-3 border-t border-slate-100 pt-3">
              <p className="font-semibold text-slate-800">
                Address &amp; Career Preferences{' '}
                <span className="font-normal text-slate-400">(Optional)</span>
              </p>
              <div>
                <label htmlFor="prof-edit-address" className="block text-slate-600 mb-1">
                  Address
                </label>
                <input
                  id="prof-edit-address"
                  type="text"
                  value={editDraft.address}
                  onChange={(e) => setEditDraft({ ...editDraft, address: e.target.value })}
                  className="w-full h-9 rounded-xl border border-slate-200 px-3 text-slate-900"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div>
                  <label htmlFor="prof-edit-city" className="block text-slate-600 mb-1">
                    City
                  </label>
                  <input
                    id="prof-edit-city"
                    type="text"
                    value={editDraft.city}
                    onChange={(e) => setEditDraft({ ...editDraft, city: e.target.value })}
                    className="w-full h-9 rounded-xl border border-slate-200 px-3 text-slate-900"
                  />
                </div>
                <div>
                  <label htmlFor="prof-edit-state" className="block text-slate-600 mb-1">
                    State
                  </label>
                  <select
                    id="prof-edit-state"
                    value={editDraft.state}
                    onChange={(e) => setEditDraft({ ...editDraft, state: e.target.value })}
                    className="w-full h-9 rounded-xl border border-slate-200 bg-white px-3 text-slate-900"
                  >
                    <option value="">Select state</option>
                    {INDIAN_STATES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="prof-edit-country" className="block text-slate-600 mb-1">
                    Country
                  </label>
                  <input
                    id="prof-edit-country"
                    type="text"
                    value={editDraft.country}
                    onChange={(e) => setEditDraft({ ...editDraft, country: e.target.value })}
                    className="w-full h-9 rounded-xl border border-slate-200 px-3 text-slate-900"
                  />
                </div>
                <div>
                  <label htmlFor="prof-edit-pin" className="block text-slate-600 mb-1">
                    PIN Code
                  </label>
                  <input
                    id="prof-edit-pin"
                    type="text"
                    value={editDraft.pinCode}
                    onChange={(e) =>
                      setEditDraft({ ...editDraft, pinCode: filterDigitsOnly(e.target.value, 6) })
                    }
                    className="w-full h-9 rounded-xl border border-slate-200 px-3 text-slate-900 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="prof-edit-emp-pref" className="block text-slate-600 mb-1">
                    Employment Preference
                  </label>
                  <select
                    id="prof-edit-emp-pref"
                    value={editDraft.employmentPreference}
                    onChange={(e) =>
                      setEditDraft({
                        ...editDraft,
                        employmentPreference: e.target.value as
                          | ''
                          | 'Full-time'
                          | 'Internship'
                          | 'Full-time & Internship',
                      })
                    }
                    className="w-full h-9 rounded-xl border border-slate-200 bg-white px-3 text-slate-900"
                  >
                    <option value="">Not specified</option>
                    <option value="Full-time">Full-time</option>
                    <option value="Internship">Internship</option>
                    <option value="Full-time & Internship">Full-time &amp; Internship</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="prof-edit-role" className="block text-slate-600 mb-1">
                    Preferred Job Role
                  </label>
                  <input
                    id="prof-edit-role"
                    type="text"
                    value={editDraft.preferredJobRole}
                    onChange={(e) =>
                      setEditDraft({ ...editDraft, preferredJobRole: e.target.value })
                    }
                    className="w-full h-9 rounded-xl border border-slate-200 px-3 text-slate-900"
                  />
                </div>
                <div>
                  <label htmlFor="prof-edit-loc" className="block text-slate-600 mb-1">
                    Preferred Job Location
                  </label>
                  <input
                    id="prof-edit-loc"
                    type="text"
                    value={editDraft.preferredJobLocation}
                    onChange={(e) =>
                      setEditDraft({ ...editDraft, preferredJobLocation: e.target.value })
                    }
                    className="w-full h-9 rounded-xl border border-slate-200 px-3 text-slate-900"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="prof-edit-objective" className="block text-slate-600 mb-1">
                  Career Objective
                </label>
                <textarea
                  id="prof-edit-objective"
                  rows={2}
                  value={editDraft.careerObjective}
                  onChange={(e) =>
                    setEditDraft({ ...editDraft, careerObjective: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-slate-900"
                />
              </div>
            </div>

            <div className="space-y-3 border-t border-slate-100 pt-3">
              <p className="font-semibold text-slate-800">Skills (comma-separated)</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="prof-edit-lang" className="block text-slate-600 mb-1">
                    Programming Languages
                  </label>
                  <input
                    id="prof-edit-lang"
                    type="text"
                    value={editDraft.languages}
                    onChange={(e) => setEditDraft({ ...editDraft, languages: e.target.value })}
                    className="w-full h-9 rounded-xl border border-slate-200 px-3 text-slate-900"
                  />
                </div>
                <div>
                  <label htmlFor="prof-edit-fw" className="block text-slate-600 mb-1">
                    Frameworks &amp; Tools
                  </label>
                  <input
                    id="prof-edit-fw"
                    type="text"
                    value={editDraft.frameworksAndTools}
                    onChange={(e) =>
                      setEditDraft({ ...editDraft, frameworksAndTools: e.target.value })
                    }
                    className="w-full h-9 rounded-xl border border-slate-200 px-3 text-slate-900"
                  />
                </div>
                <div>
                  <label htmlFor="prof-edit-tech" className="block text-slate-600 mb-1">
                    Technical Skills
                  </label>
                  <input
                    id="prof-edit-tech"
                    type="text"
                    value={editDraft.technicalSkills}
                    onChange={(e) =>
                      setEditDraft({ ...editDraft, technicalSkills: e.target.value })
                    }
                    className="w-full h-9 rounded-xl border border-slate-200 px-3 text-slate-900"
                  />
                </div>
                <div>
                  <label htmlFor="prof-edit-other" className="block text-slate-600 mb-1">
                    Other Skills
                  </label>
                  <input
                    id="prof-edit-other"
                    type="text"
                    value={editDraft.otherSkills}
                    onChange={(e) => setEditDraft({ ...editDraft, otherSkills: e.target.value })}
                    className="w-full h-9 rounded-xl border border-slate-200 px-3 text-slate-900"
                  />
                </div>
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Update Student Status Modal */}
      <Modal
        isOpen={statusModalOpen && Boolean(statusDraft)}
        onClose={() => setStatusModalOpen(false)}
        title="Update Student Status"
        subtitle="Account activation and document verification are managed independently."
        maxWidthClass="max-w-md"
        footer={
          <div className="w-full flex justify-end gap-2">
            <PrimaryButton
              type="button"
              variant="secondary"
              fullWidth={false}
              onClick={() => setStatusModalOpen(false)}
              className="min-h-[38px] px-4 text-xs"
            >
              Cancel
            </PrimaryButton>
            <PrimaryButton
              type="button"
              variant="brand"
              fullWidth={false}
              onClick={handleSaveStatusUpdate}
              className="min-h-[38px] px-4 text-xs"
            >
              Save Status
            </PrimaryButton>
          </div>
        }
      >
        {statusDraft && (
          <div className="space-y-4 text-xs">
            <div>
              <label htmlFor="upd-acc-status" className="block font-semibold text-slate-700 mb-1.5">
                Account Status
              </label>
              <select
                id="upd-acc-status"
                value={statusDraft.accountStatus}
                onChange={(e) =>
                  setStatusDraft({
                    ...statusDraft,
                    accountStatus: e.target.value as StudentAccountStatus,
                  })
                }
                className="w-full h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900"
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
            <div>
              <label
                htmlFor="upd-verif-status"
                className="block font-semibold text-slate-700 mb-1.5"
              >
                Verification Status
              </label>
              <select
                id="upd-verif-status"
                value={statusDraft.verificationStatus}
                onChange={(e) =>
                  setStatusDraft({
                    ...statusDraft,
                    verificationStatus: e.target.value as StudentVerificationStatus,
                  })
                }
                className="w-full h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900"
              >
                <option value="Pending">Pending</option>
                <option value="Under Review">Under Review</option>
                <option value="Verified">Verified</option>
                <option value="Rejected">Rejected</option>
              </select>
            </div>
            <div>
              <label htmlFor="upd-remarks" className="block font-semibold text-slate-700 mb-1.5">
                Coordinator Remarks
              </label>
              <textarea
                id="upd-remarks"
                rows={2}
                value={statusDraft.remarks}
                onChange={(e) => setStatusDraft({ ...statusDraft, remarks: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900"
              />
            </div>
          </div>
        )}
      </Modal>

      {/* Resume Preview Modal */}
      <StudentResumePreviewModal
        student={previewResumeStudent}
        onClose={() => setPreviewResumeStudent(null)}
        onDownloaded={(name) => showToast('success', `Downloaded ${name}.`)}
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
