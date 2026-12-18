import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  Bell,
  Building2,
  CalendarPlus,
  CheckCircle2,
  Lock,
  MapPin,
  Phone,
  Plus,
  Save,
  Trash2,
  UserCheck,
  Users,
  Video,
} from 'lucide-react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { ApplicationStatusBadge } from '../../components/admin/applications/ApplicationSharedComponents';
import { CompanyLogoAvatar } from '../../components/admin/companies/CompanySharedComponents';
import {
  ConfirmDialog,
  StudentAvatar,
  StudentsPageHeader,
  ToastBanner,
} from '../../components/admin/students/StudentSharedComponents';
import { PrimaryButton } from '../../components/common/PrimaryButton';
import { useAdminApplications } from '../../context/AdminApplicationsContext';
import { useAdminCompanies } from '../../context/AdminCompaniesContext';
import { useAdminInterviews } from '../../context/AdminInterviewsContext';
import { useAdminJobs } from '../../context/AdminJobsContext';
import { useAdminStudents } from '../../context/AdminStudentsContext';
import {
  INTERVIEW_MODE_OPTIONS,
  INTERVIEW_ROUND_OPTIONS,
  INTERVIEW_TYPE_OPTIONS,
  type InterviewMode,
  type InterviewPanelMember,
  type InterviewRound,
  type InterviewType,
} from '../../data/adminInterviewsMockData';
import {
  detectSchedulingConflicts,
  isPhysicalInterviewMode,
  isVirtualInterviewMode,
  validateInterviewForm,
} from '../../utils/adminInterviewsHelpers';
import {
  DEFAULT_VIRTUAL_PLATFORM,
  TECHNOKRAFT_OFFICE_ADDRESS,
  TECHNOKRAFT_OFFICE_VENUE_NAME,
  buildModeLogisticsDefaults,
  formatCompanyFullAddress,
  getTodayIstIso,
} from '../../utils/interviewRoundHelpers';

function createEmptyPanelMember(isPrimary = false): InterviewPanelMember {
  return {
    id: `pm-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    name: '',
    designation: '',
    company: '',
    email: '',
    contactNumber: '',
    memberType: 'External Interviewer',
    isPrimary,
  };
}

export function AdminScheduleInterview() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const editId = searchParams.get('edit');
  const prefillAppId = searchParams.get('applicationId');

  const { students } = useAdminStudents();
  const { companies } = useAdminCompanies();
  const { jobs } = useAdminJobs();
  const { applications } = useAdminApplications();
  const { interviews, getInterviewById, scheduleInterview, updateInterview } =
    useAdminInterviews();

  const editingRecord = useMemo(
    () => (editId ? getInterviewById(editId) ?? null : null),
    [editId, getInterviewById]
  );

  const studentsById = useMemo(
    () => new Map(students.map((s) => [s.id, s])),
    [students]
  );
  const companiesById = useMemo(
    () => new Map(companies.map((c) => [c.id, c])),
    [companies]
  );
  const jobsById = useMemo(() => new Map(jobs.map((j) => [j.id, j])), [jobs]);
  const applicationsById = useMemo(
    () => new Map(applications.map((a) => [a.id, a])),
    [applications]
  );

  // Section A state
  const [companyFilter, setCompanyFilter] = useState<string>('All');
  const [jobFilter, setJobFilter] = useState<string>('All');
  const [appSearch, setAppSearch] = useState('');
  const [includeNonShortlisted, setIncludeNonShortlisted] = useState(false);
  const [applicationId, setApplicationId] = useState('');
  const [overrideNonShortlisted, setOverrideNonShortlisted] = useState(false);

  const todayIso = useMemo(() => getTodayIstIso(), []);

  // Section B state
  const [title, setTitle] = useState('');
  const [round, setRound] = useState<InterviewRound>('Technical Interview');
  const [interviewType, setInterviewType] = useState<InterviewType>('Technical');
  const [mode, setMode] = useState<InterviewMode>('Virtual');
  const [date, setDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [timeZone, setTimeZone] = useState('IST (UTC+05:30)');
  const [meetingPlatform, setMeetingPlatform] = useState(DEFAULT_VIRTUAL_PLATFORM);
  const [meetingUrl, setMeetingUrl] = useState('');
  const [meetingInstructions, setMeetingInstructions] = useState('');
  const [venue, setVenue] = useState('');
  const [address, setAddress] = useState('');
  const [reportingInstructions, setReportingInstructions] = useState('');
  const [phoneContactDetails, setPhoneContactDetails] = useState('');
  const [callingInstructions, setCallingInstructions] = useState('');

  // Section C state
  const [panelName, setPanelName] = useState('');
  const [panelMembers, setPanelMembers] = useState<InterviewPanelMember[]>([
    createEmptyPanelMember(true),
  ]);

  // Section D state
  const [instructionsForStudent, setInstructionsForStudent] = useState('');
  const [documentsToBring, setDocumentsToBring] = useState('');
  const [preparationGuidelines, setPreparationGuidelines] = useState('');
  const [internalAdminNotes, setInternalAdminNotes] = useState('');

  // Section E state
  const [notifyStudent, setNotifyStudent] = useState(true);
  const [notifyPanel, setNotifyPanel] = useState(false);
  const [sendEmail, setSendEmail] = useState(true);
  const [sendInApp, setSendInApp] = useState(true);

  // Conflict override, errors, dirty tracking
  const [overrideConflicts, setOverrideConflicts] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isDirty, setIsDirty] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmCancelOpen, setConfirmCancelOpen] = useState(false);
  const [toast, setToast] = useState<{
    type: 'success' | 'error' | 'info';
    message: string;
  } | null>(null);

  // Hydrate when editing or scheduling next round
  useEffect(() => {
    if (editingRecord) {
      setApplicationId(editingRecord.applicationId);
      setCompanyFilter(editingRecord.companyId);
      setJobFilter(editingRecord.jobId);
      setTitle(editingRecord.title);
      setRound(editingRecord.round);
      setInterviewType(editingRecord.interviewType);
      setMode(editingRecord.mode);
      setDate(editingRecord.date);
      setStartTime(editingRecord.startTime);
      setEndTime(editingRecord.endTime);
      setTimeZone(editingRecord.timeZone);
      setMeetingPlatform(editingRecord.meetingPlatform ?? DEFAULT_VIRTUAL_PLATFORM);
      setMeetingUrl(editingRecord.meetingUrl ?? '');
      setMeetingInstructions(editingRecord.meetingInstructions ?? '');
      setVenue(editingRecord.venue ?? '');
      setAddress(editingRecord.address ?? '');
      setReportingInstructions(editingRecord.reportingInstructions ?? '');
      setPhoneContactDetails(editingRecord.phoneContactDetails ?? '');
      setCallingInstructions(editingRecord.callingInstructions ?? '');
      setPanelName(editingRecord.panelName);
      setPanelMembers(
        editingRecord.panelMembers.length > 0
          ? editingRecord.panelMembers
          : [createEmptyPanelMember(true)]
      );
      setInstructionsForStudent(editingRecord.instructionsForStudent);
      setDocumentsToBring(editingRecord.documentsToBring);
      setPreparationGuidelines(editingRecord.preparationGuidelines);
      setInternalAdminNotes(editingRecord.internalAdminNotes);
      setNotifyStudent(editingRecord.notifyStudent);
      setNotifyPanel(editingRecord.notifyPanel);
      setSendEmail(editingRecord.sendEmail);
      setSendInApp(editingRecord.sendInApp);
      setIsDirty(false);
      setErrors({});
      return;
    }

    if (prefillAppId) {
      const app = applicationsById.get(prefillAppId);
      if (app) {
        setApplicationId(app.id);
        setCompanyFilter(app.companyId);
        setJobFilter(app.jobId);
        if (app.status !== 'Shortlisted' && app.status !== 'Selected') {
          setIncludeNonShortlisted(true);
        }
        const job = jobsById.get(app.jobId);
        const company = companiesById.get(app.companyId);
        const priorRounds = interviews.filter((i) => i.applicationId === app.id).length;
        setRound(priorRounds >= 1 ? 'HR Interview' : 'Technical Interview');
        setTitle(
          `${company?.name ?? 'Partner'} — ${job?.title ?? 'Role'} Round ${priorRounds + 1}`
        );
        setPanelName(`${company?.name ?? 'Hiring Partner'} Interview Panel`);
      }
    }
  }, [editingRecord, prefillAppId, applicationsById, jobsById, companiesById, interviews]);

  const visibleJobs = useMemo(
    () =>
      companyFilter === 'All'
        ? jobs
        : jobs.filter((j) => j.companyId === companyFilter),
    [jobs, companyFilter]
  );

  const eligibleApplications = useMemo(() => {
    const q = appSearch.trim().toLowerCase();
    return applications.filter((app) => {
      if (
        !includeNonShortlisted &&
        app.id !== applicationId &&
        app.status !== 'Shortlisted' &&
        app.status !== 'Selected'
      ) {
        return false;
      }
      if (companyFilter !== 'All' && app.companyId !== companyFilter) return false;
      if (jobFilter !== 'All' && app.jobId !== jobFilter) return false;
      if (q) {
        const stu = studentsById.get(app.studentRecordId);
        const job = jobsById.get(app.jobId);
        const comp = companiesById.get(app.companyId);
        const hay = [
          app.applicationCode,
          stu?.fullName ?? '',
          stu?.studentId ?? '',
          job?.title ?? '',
          comp?.name ?? '',
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [
    applications,
    includeNonShortlisted,
    applicationId,
    companyFilter,
    jobFilter,
    appSearch,
    studentsById,
    jobsById,
    companiesById,
  ]);

  const selectedApplication = applicationId ? applicationsById.get(applicationId) : undefined;
  const selectedStudent = selectedApplication
    ? studentsById.get(selectedApplication.studentRecordId)
    : undefined;
  const selectedJob = selectedApplication ? jobsById.get(selectedApplication.jobId) : undefined;
  const selectedCompany = selectedApplication
    ? companiesById.get(selectedApplication.companyId)
    : undefined;

  const isNonShortlistedSelected =
    Boolean(selectedApplication) &&
    selectedApplication?.status !== 'Shortlisted' &&
    selectedApplication?.status !== 'Selected';

  const priorApplicationInterviews = useMemo(
    () =>
      selectedApplication
        ? interviews.filter(
            (i) => i.applicationId === selectedApplication.id && i.id !== editingRecord?.id
          )
        : [],
    [interviews, selectedApplication, editingRecord]
  );

  // Live scheduling conflict detection
  const liveConflicts = useMemo(() => {
    if (!selectedApplication || !date || !startTime || !endTime) return [];
    const filledMembers = panelMembers.filter((m) => m.name.trim() || m.email.trim());
    return detectSchedulingConflicts(
      {
        excludeInterviewId: editingRecord?.id,
        studentRecordId: selectedApplication.studentRecordId,
        jobId: selectedApplication.jobId,
        round,
        date,
        startTime,
        endTime,
        panelName,
        panelMembers: filledMembers,
      },
      interviews
    );
  }, [
    selectedApplication,
    editingRecord,
    round,
    date,
    startTime,
    endTime,
    panelName,
    panelMembers,
    interviews,
  ]);

  const markDirty = () => {
    if (!isDirty) setIsDirty(true);
  };

  const handleSelectApplication = (appId: string) => {
    setApplicationId(appId);
    setOverrideNonShortlisted(false);
    setErrors((prev) => ({ ...prev, applicationId: '', nonShortlisted: '' }));
    markDirty();
    const app = applicationsById.get(appId);
    if (app && !editingRecord) {
      const comp = companiesById.get(app.companyId);
      const job = jobsById.get(app.jobId);
      if (!panelName.trim() && comp) {
        setPanelName(`${comp.name} Interview Panel`);
      }
      if (!title.trim() && comp && job) {
        setTitle(`${comp.name} ${job.title} — ${round}`);
      }
      setPanelMembers((prev) =>
        prev.map((m, idx) =>
          idx === 0 && !m.company.trim() && comp ? { ...m, company: comp.name } : m
        )
      );
      if (mode === 'On-Campus (Company)') {
        const defaults = buildModeLogisticsDefaults('On-Campus (Company)', comp);
        setVenue(defaults.venueName);
        setAddress(defaults.venueAddress);
      }
    }
  };

  const updatePanelMember = <K extends keyof InterviewPanelMember>(
    id: string,
    key: K,
    value: InterviewPanelMember[K]
  ) => {
    markDirty();
    setPanelMembers((prev) =>
      prev.map((m) => (m.id === id ? { ...m, [key]: value } : m))
    );
    setErrors((prev) => ({ ...prev, panelMembers: '' }));
  };

  const setPrimaryMember = (id: string) => {
    markDirty();
    setPanelMembers((prev) => prev.map((m) => ({ ...m, isPrimary: m.id === id })));
  };

  const addPanelMember = () => {
    markDirty();
    setPanelMembers((prev) => [
      ...prev,
      {
        ...createEmptyPanelMember(prev.length === 0),
        company: selectedCompany?.name ?? '',
      },
    ]);
  };

  const removePanelMember = (id: string) => {
    markDirty();
    setPanelMembers((prev) => {
      const next = prev.filter((m) => m.id !== id);
      if (next.length > 0 && !next.some((m) => m.isPrimary)) {
        next[0] = { ...next[0], isPrimary: true };
      }
      return next;
    });
  };

  const handleSubmit = async (saveAsDraft: boolean) => {
    if (isSubmitting) return;
    const validMembers = panelMembers.filter((m) => m.name.trim().length > 0);
    const nextErrors = validateInterviewForm({
      applicationId,
      title,
      round,
      interviewType,
      mode,
      date,
      startTime,
      endTime,
      meetingPlatform,
      meetingUrl,
      venue,
      phoneContactDetails,
      panelName,
      panelMembers: validMembers,
      instructionsForStudent,
      internalAdminNotes,
    });

    if (isNonShortlistedSelected && !overrideNonShortlisted) {
      nextErrors.nonShortlisted =
        'Confirm admin authorization to schedule an interview for a non-shortlisted application.';
    }

    if (liveConflicts.length > 0 && !overrideConflicts) {
      nextErrors.conflicts =
        'Resolve the detected scheduling conflict or authorize a conflict override.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setToast({
        type: 'error',
        message: 'Please correct the highlighted fields before saving the interview schedule.',
      });
      return;
    }

    if (!selectedApplication) return;

    const normalizedMembers = validMembers.map((m, idx) => ({
      ...m,
      isPrimary: validMembers.some((v) => v.isPrimary) ? m.isPrimary : idx === 0,
    }));

    const isVirtual = isVirtualInterviewMode(mode);
    const isPhysical = isPhysicalInterviewMode(mode);
    const physicalDefaults =
      mode === 'On-Campus (Company)'
        ? buildModeLogisticsDefaults('On-Campus (Company)', selectedCompany)
        : mode === 'On Technokraft Office'
          ? buildModeLogisticsDefaults('On Technokraft Office', selectedCompany)
          : null;

    const resolvedVenue = venue.trim() || physicalDefaults?.venueName || '';
    const resolvedAddress = address.trim() || physicalDefaults?.venueAddress || '';

    const payload = {
      applicationId: selectedApplication.id,
      studentRecordId: selectedApplication.studentRecordId,
      jobId: selectedApplication.jobId,
      companyId: selectedApplication.companyId,
      title: title.trim(),
      round,
      interviewType,
      mode,
      date,
      startTime,
      endTime,
      timeZone,
      meetingPlatform: isVirtual ? meetingPlatform.trim() : undefined,
      meetingUrl: isVirtual ? meetingUrl.trim() : undefined,
      meetingInstructions: isVirtual ? meetingInstructions.trim() : undefined,
      venue: isPhysical ? resolvedVenue : undefined,
      address: isPhysical ? resolvedAddress : undefined,
      reportingInstructions: isPhysical ? reportingInstructions.trim() : undefined,
      phoneContactDetails: mode === 'Phone' ? phoneContactDetails.trim() : undefined,
      callingInstructions: mode === 'Phone' ? callingInstructions.trim() : undefined,
      panelName: panelName.trim() || `${selectedCompany?.name ?? 'Partner'} Interview Panel`,
      panelMembers: normalizedMembers,
      instructionsForStudent: instructionsForStudent.trim(),
      documentsToBring: documentsToBring.trim(),
      preparationGuidelines: preparationGuidelines.trim(),
      internalAdminNotes: internalAdminNotes.trim(),
      notifyStudent,
      notifyPanel,
      sendEmail,
      sendInApp,
      isDraft: saveAsDraft,
      allowConflictOverride: overrideConflicts,
      companyName: selectedCompany?.name,
      jobTitle: selectedJob?.title,
    };

    setIsSubmitting(true);
    try {
      const outcome = editingRecord
        ? await updateInterview(editingRecord.id, payload)
        : await scheduleInterview(payload);
      if (!outcome.ok) {
        setToast({
          type: 'error',
          message: outcome.error || 'Could not save interview schedule. Please try again.',
        });
        return;
      }
      setIsDirty(false);
      navigate(editingRecord || !saveAsDraft ? '/admin/interviews/upcoming' : '/admin/interviews');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancelClick = () => {
    if (isDirty) {
      setConfirmCancelOpen(true);
    } else {
      navigate('/admin/interviews');
    }
  };

  return (
    <AdminLayout pageTitle={editingRecord ? 'Edit Interview Schedule' : 'Schedule Interview'}>
      <div className="space-y-5">
        <StudentsPageHeader
          title={editingRecord ? `Edit Schedule — ${editingRecord.interviewCode}` : 'Schedule Interview'}
          description={
            editingRecord
              ? 'Update interview timing, logistics, panel members, or preparation guidelines.'
              : 'Coordinate a new interview round for shortlisted student applications with live conflict detection.'
          }
          actions={
            <button
              type="button"
              onClick={handleCancelClick}
              className="inline-flex items-center gap-1.5 min-h-[40px] rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
              <span>Back to Interviews</span>
            </button>
          }
        />

        <ToastBanner toast={toast} onDismiss={() => setToast(null)} />

        <form
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            handleSubmit(false);
          }}
          className="space-y-5"
        >
          {/* Section A: Select Application */}
          <section
            aria-label="Select student application"
            className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div>
                <h2 className="font-display text-sm font-bold text-slate-900">
                  A. Select Application
                </h2>
                <p className="text-xs text-slate-500">
                  Interviews are linked to student applications (Shortlisted or Selected candidates recommended).
                </p>
              </div>
              <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeNonShortlisted}
                  onChange={(e) => setIncludeNonShortlisted(e.target.checked)}
                  className="rounded border-slate-300"
                />
                <span>Include non-shortlisted applications</span>
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div>
                <label htmlFor="sched-company" className="block font-semibold text-slate-700 mb-1">
                  Filter by Company
                </label>
                <select
                  id="sched-company"
                  value={companyFilter}
                  onChange={(e) => {
                    setCompanyFilter(e.target.value);
                    setJobFilter('All');
                  }}
                  className="w-full min-h-[38px] rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-800 cursor-pointer"
                >
                  <option value="All">All Hiring Companies</option>
                  {companies.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="sched-job" className="block font-semibold text-slate-700 mb-1">
                  Filter by Job Opening
                </label>
                <select
                  id="sched-job"
                  value={jobFilter}
                  onChange={(e) => setJobFilter(e.target.value)}
                  className="w-full min-h-[38px] rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-800 cursor-pointer"
                >
                  <option value="All">All Jobs</option>
                  {visibleJobs.map((j) => (
                    <option key={j.id} value={j.id}>
                      {j.title}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="sched-app-search" className="block font-semibold text-slate-700 mb-1">
                  Search Candidate
                </label>
                <input
                  id="sched-app-search"
                  type="search"
                  value={appSearch}
                  onChange={(e) => setAppSearch(e.target.value)}
                  placeholder="Student name, ID, or code..."
                  className="w-full min-h-[38px] rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs"
                />
              </div>
            </div>

            <div className="text-xs">
              <label htmlFor="sched-application" className="block font-semibold text-slate-700 mb-1">
                Student Application <span className="text-rose-600">*</span>
              </label>
              <select
                id="sched-application"
                value={applicationId}
                onChange={(e) => handleSelectApplication(e.target.value)}
                className="w-full min-h-[40px] rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-900 cursor-pointer"
              >
                <option value="">Select a student application...</option>
                {eligibleApplications.map((app) => {
                  const stu = studentsById.get(app.studentRecordId);
                  const comp = companiesById.get(app.companyId);
                  const job = jobsById.get(app.jobId);
                  return (
                    <option key={app.id} value={app.id}>
                      {stu?.fullName ?? 'Student'} ({stu?.studentId}) — {job?.title} @ {comp?.name}{' '}
                      [{app.status}] ({app.applicationCode})
                    </option>
                  );
                })}
              </select>
              {errors.applicationId && (
                <p role="alert" className="mt-1 text-rose-600">
                  {errors.applicationId}
                </p>
              )}
            </div>

            {selectedApplication && selectedStudent && (
              <div className="rounded-xl border border-slate-200/80 bg-slate-50/75 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-3 min-w-0">
                  <StudentAvatar
                    fullName={selectedStudent.fullName}
                    initials={selectedStudent.initials}
                    avatarTint={selectedStudent.avatarTint}
                    avatarUrl={selectedStudent.avatarUrl}
                    size="md"
                  />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-display text-sm font-bold text-slate-900">
                        {selectedStudent.fullName}
                      </p>
                      <span className="font-mono text-[11px] text-slate-500">
                        {selectedStudent.studentId}
                      </span>
                      <ApplicationStatusBadge status={selectedApplication.status} />
                    </div>
                    <p className="mt-0.5 text-slate-600 truncate">
                      {selectedStudent.course} · {selectedStudent.batch} ·{' '}
                      <strong>{selectedJob?.title}</strong> at {selectedCompany?.name}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {selectedCompany && (
                    <CompanyLogoAvatar
                      name={selectedCompany.name}
                      initials={selectedCompany.initials}
                      logoTint={selectedCompany.logoTint}
                      logoUrl={selectedCompany.logoUrl}
                      size="sm"
                    />
                  )}
                  <div className="text-left sm:text-right">
                    <p className="font-mono text-[11px] font-semibold text-slate-700">
                      {selectedApplication.applicationCode}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      {priorApplicationInterviews.length} prior round
                      {priorApplicationInterviews.length === 1 ? '' : 's'} linked
                    </p>
                  </div>
                </div>
              </div>
            )}

            {isNonShortlistedSelected && (
              <div
                role="alert"
                className="rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-xs text-amber-950 space-y-2"
              >
                <p className="font-semibold flex items-center gap-1.5">
                  <AlertTriangle className="h-4 w-4 text-amber-700 shrink-0" aria-hidden="true" />
                  <span>
                    Application status is "{selectedApplication?.status}" (not Shortlisted/Selected).
                  </span>
                </p>
                <label className="flex items-center gap-2 font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={overrideNonShortlisted}
                    onChange={(e) => {
                      setOverrideNonShortlisted(e.target.checked);
                      setErrors((prev) => ({ ...prev, nonShortlisted: '' }));
                    }}
                    className="rounded border-amber-400"
                  />
                  <span>Authorize exceptional interview scheduling for this application</span>
                </label>
                {errors.nonShortlisted && (
                  <p className="text-rose-700 font-medium">{errors.nonShortlisted}</p>
                )}
              </div>
            )}
          </section>

          {/* Section B: Interview Details */}
          <section
            aria-label="Interview details and mode"
            className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] space-y-4 text-xs"
          >
            <div className="border-b border-slate-100 pb-3">
              <h2 className="font-display text-sm font-bold text-slate-900">
                B. Interview Details
              </h2>
              <p className="text-xs text-slate-500">
                Define round classification, schedule slot, and mode-specific joining details.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
              <div className="md:col-span-3">
                <label htmlFor="sched-title" className="block font-semibold text-slate-700 mb-1">
                  Interview Title <span className="text-rose-600">*</span>
                </label>
                <input
                  id="sched-title"
                  type="text"
                  value={title}
                  onChange={(e) => {
                    setTitle(e.target.value);
                    setErrors((prev) => ({ ...prev, title: '' }));
                    markDirty();
                  }}
                  placeholder="Enter interview round title"
                  className="w-full min-h-[40px] rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
                />
                {errors.title && (
                  <p role="alert" className="mt-1 text-rose-600">
                    {errors.title}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="sched-round" className="block font-semibold text-slate-700 mb-1">
                  Interview Round <span className="text-rose-600">*</span>
                </label>
                <select
                  id="sched-round"
                  value={round}
                  onChange={(e) => {
                    setRound(e.target.value as InterviewRound);
                    markDirty();
                  }}
                  className="w-full min-h-[38px] rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs cursor-pointer"
                >
                  {INTERVIEW_ROUND_OPTIONS.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="sched-type" className="block font-semibold text-slate-700 mb-1">
                  Interview Type <span className="text-rose-600">*</span>
                </label>
                <select
                  id="sched-type"
                  value={interviewType}
                  onChange={(e) => {
                    setInterviewType(e.target.value as InterviewType);
                    markDirty();
                  }}
                  className="w-full min-h-[38px] rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs cursor-pointer"
                >
                  {INTERVIEW_TYPE_OPTIONS.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-3">
                <span className="block font-semibold text-slate-700 mb-1">
                  Interview Mode <span className="text-rose-600">*</span>
                </span>
                <div
                  className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2"
                  role="radiogroup"
                  aria-label="Interview mode"
                >
                  {INTERVIEW_MODE_OPTIONS.map((m) => {
                    const active = mode === m;
                    const Icon = isVirtualInterviewMode(m)
                      ? Video
                      : m === 'On-Campus (Company)'
                        ? Building2
                        : isPhysicalInterviewMode(m)
                          ? MapPin
                          : Phone;
                    return (
                      <button
                        key={m}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => {
                          setMode(m);
                          if (
                            m === 'Virtual' ||
                            m === 'On-Campus (Company)' ||
                            m === 'On Technokraft Office' ||
                            m === 'Other Venue'
                          ) {
                            const defaults = buildModeLogisticsDefaults(m, selectedCompany);
                            if (m === 'Virtual') {
                              if (!meetingPlatform.trim()) {
                                setMeetingPlatform(defaults.platformName);
                              }
                            } else {
                              setVenue(defaults.venueName);
                              setAddress(defaults.venueAddress);
                            }
                          }
                          setErrors((prev) => ({
                            ...prev,
                            meetingUrl: '',
                            venue: '',
                            phoneContactDetails: '',
                          }));
                          markDirty();
                        }}
                        className={`inline-flex items-center justify-center gap-1.5 min-h-[40px] rounded-xl border px-2.5 py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                          active
                            ? 'border-[#2563EB] bg-blue-50 text-[#2563EB]'
                            : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>{m}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label htmlFor="sched-date" className="block font-semibold text-slate-700 mb-1">
                  Interview Date <span className="text-rose-600">*</span>
                </label>
                <input
                  id="sched-date"
                  type="date"
                  min={todayIso}
                  value={date}
                  onChange={(e) => {
                    setDate(e.target.value);
                    setErrors((prev) => ({ ...prev, date: '' }));
                    markDirty();
                  }}
                  className="w-full min-h-[38px] rounded-xl border border-slate-200 bg-white px-3 py-1.5 font-mono text-xs"
                />
                {errors.date && (
                  <p role="alert" className="mt-1 text-rose-600">
                    {errors.date}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="sched-start" className="block font-semibold text-slate-700 mb-1">
                  Start Time <span className="text-rose-600">*</span>
                </label>
                <input
                  id="sched-start"
                  type="time"
                  value={startTime}
                  onChange={(e) => {
                    setStartTime(e.target.value);
                    setErrors((prev) => ({ ...prev, startTime: '', endTime: '' }));
                    markDirty();
                  }}
                  className="w-full min-h-[38px] rounded-xl border border-slate-200 bg-white px-3 py-1.5 font-mono text-xs"
                />
                {errors.startTime && (
                  <p role="alert" className="mt-1 text-rose-600">
                    {errors.startTime}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="sched-end" className="block font-semibold text-slate-700 mb-1">
                  End Time <span className="text-rose-600">*</span>
                </label>
                <input
                  id="sched-end"
                  type="time"
                  value={endTime}
                  onChange={(e) => {
                    setEndTime(e.target.value);
                    setErrors((prev) => ({ ...prev, endTime: '' }));
                    markDirty();
                  }}
                  className="w-full min-h-[38px] rounded-xl border border-slate-200 bg-white px-3 py-1.5 font-mono text-xs"
                />
                {errors.endTime && (
                  <p role="alert" className="mt-1 text-rose-600">
                    {errors.endTime}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="sched-tz" className="block font-semibold text-slate-700 mb-1">
                  Time Zone
                </label>
                <select
                  id="sched-tz"
                  value={timeZone}
                  onChange={(e) => {
                    setTimeZone(e.target.value);
                    markDirty();
                  }}
                  className="w-full min-h-[38px] rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs cursor-pointer"
                >
                  <option value="IST (UTC+05:30)">IST (UTC+05:30)</option>
                  <option value="UTC (UTC+00:00)">UTC (UTC+00:00)</option>
                  <option value="EST (UTC-05:00)">EST (UTC-05:00)</option>
                  <option value="PST (UTC-08:00)">PST (UTC-08:00)</option>
                </select>
              </div>
            </div>

            {/* Mode-Specific Logistics */}
            {isVirtualInterviewMode(mode) && (
              <div className="rounded-xl border border-sky-200/80 bg-sky-50/50 p-4 grid grid-cols-1 md:grid-cols-2 gap-3.5">
                <div>
                  <label htmlFor="sched-platform" className="block font-semibold text-sky-900 mb-1">
                    Platform Name <span className="font-normal text-sky-700">(Optional)</span>
                  </label>
                  <input
                    id="sched-platform"
                    type="text"
                    value={meetingPlatform}
                    onChange={(e) => {
                      setMeetingPlatform(e.target.value);
                      markDirty();
                    }}
                    placeholder={DEFAULT_VIRTUAL_PLATFORM}
                    className="w-full min-h-[38px] rounded-xl border border-sky-200 bg-white px-3 py-1.5 text-xs"
                  />
                </div>
                <div>
                  <label htmlFor="sched-meet-url" className="block font-semibold text-sky-900 mb-1">
                    Meeting Link / URL <span className="font-normal text-sky-700">(Optional)</span>
                  </label>
                  <input
                    id="sched-meet-url"
                    type="url"
                    value={meetingUrl}
                    onChange={(e) => {
                      setMeetingUrl(e.target.value);
                      setErrors((prev) => ({ ...prev, meetingUrl: '' }));
                      markDirty();
                    }}
                    placeholder="https://teams.microsoft.com/l/meetup-join/..."
                    className="w-full min-h-[38px] rounded-xl border border-sky-200 bg-white px-3 py-1.5 text-xs"
                  />
                  {errors.meetingUrl && (
                    <p role="alert" className="mt-1 text-rose-600">
                      {errors.meetingUrl}
                    </p>
                  )}
                </div>
                <div className="md:col-span-2">
                  <label htmlFor="sched-meet-instr" className="block font-semibold text-sky-900 mb-1">
                    Meeting Instructions
                  </label>
                  <textarea
                    id="sched-meet-instr"
                    rows={2}
                    value={meetingInstructions}
                    onChange={(e) => {
                      setMeetingInstructions(e.target.value);
                      markDirty();
                    }}
                    placeholder="Join 10 minutes early, test microphone/webcam, keep IDE ready..."
                    className="w-full rounded-xl border border-sky-200 bg-white px-3 py-2 text-xs"
                  />
                </div>
              </div>
            )}

            {isPhysicalInterviewMode(mode) && (
              <div className="rounded-xl border border-violet-200/80 bg-violet-50/50 p-4 space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[11px] font-semibold text-violet-900">
                    Address Prefill ({mode}):
                  </span>
                  {selectedCompany && (
                    <button
                      type="button"
                      onClick={() => {
                        setVenue(selectedCompany.name);
                        setAddress(formatCompanyFullAddress(selectedCompany));
                        setErrors((prev) => ({ ...prev, venue: '' }));
                        markDirty();
                      }}
                      className="rounded-lg border border-violet-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-violet-800 hover:bg-violet-100 cursor-pointer whitespace-nowrap"
                    >
                      Use Company Address ({selectedCompany.name})
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setVenue(TECHNOKRAFT_OFFICE_VENUE_NAME);
                      setAddress(TECHNOKRAFT_OFFICE_ADDRESS);
                      setErrors((prev) => ({ ...prev, venue: '' }));
                      markDirty();
                    }}
                    className="rounded-lg border border-violet-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-violet-800 hover:bg-violet-100 cursor-pointer whitespace-nowrap"
                  >
                    Use TechnoKraft Office (Nashik)
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                <div>
                  <label htmlFor="sched-venue" className="block font-semibold text-violet-900 mb-1">
                    Venue Name{' '}
                    {mode === 'Other Venue' || mode === 'Offline' ? (
                      <span className="text-rose-600">*</span>
                    ) : (
                      <span className="font-normal text-violet-700">(Prefilled)</span>
                    )}
                  </label>
                  <input
                    id="sched-venue"
                    type="text"
                    value={venue}
                    onChange={(e) => {
                      setVenue(e.target.value);
                      setErrors((prev) => ({ ...prev, venue: '' }));
                      markDirty();
                    }}
                    placeholder={
                      mode === 'Other Venue'
                        ? 'Enter external venue or hall name'
                        : 'e.g., TechnoKraft Placement Hall A'
                    }
                    className="w-full min-h-[38px] rounded-xl border border-violet-200 bg-white px-3 py-1.5 text-xs"
                  />
                  {errors.venue && (
                    <p role="alert" className="mt-1 text-rose-600">
                      {errors.venue}
                    </p>
                  )}
                </div>
                <div>
                  <label htmlFor="sched-address" className="block font-semibold text-violet-900 mb-1">
                    Full Venue Address
                  </label>
                  <input
                    id="sched-address"
                    type="text"
                    value={address}
                    onChange={(e) => {
                      setAddress(e.target.value);
                      markDirty();
                    }}
                    placeholder="Street, building, city, PIN..."
                    className="w-full min-h-[38px] rounded-xl border border-violet-200 bg-white px-3 py-1.5 text-xs"
                  />
                </div>
                <div className="md:col-span-2">
                  <label htmlFor="sched-report" className="block font-semibold text-violet-900 mb-1">
                    Reporting Instructions
                  </label>
                  <textarea
                    id="sched-report"
                    rows={2}
                    value={reportingInstructions}
                    onChange={(e) => {
                      setReportingInstructions(e.target.value);
                      markDirty();
                    }}
                    placeholder="Report 20 minutes early with formal attire and printed resume copies..."
                    className="w-full rounded-xl border border-violet-200 bg-white px-3 py-2 text-xs"
                  />
                </div>
                </div>
              </div>
            )}

            {mode === 'Phone' && (
              <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-4 grid grid-cols-1 md:grid-cols-2 gap-3.5">
                <div>
                  <label htmlFor="sched-phone" className="block font-semibold text-slate-800 mb-1">
                    Contact Details <span className="text-rose-600">*</span>
                  </label>
                  <input
                    id="sched-phone"
                    type="text"
                    value={phoneContactDetails}
                    onChange={(e) => {
                      setPhoneContactDetails(e.target.value);
                      setErrors((prev) => ({ ...prev, phoneContactDetails: '' }));
                      markDirty();
                    }}
                    placeholder="Enter interview phone number"
                    className="w-full min-h-[38px] rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs"
                  />
                  {errors.phoneContactDetails && (
                    <p role="alert" className="mt-1 text-rose-600">
                      {errors.phoneContactDetails}
                    </p>
                  )}
                </div>
                <div>
                  <label htmlFor="sched-call-instr" className="block font-semibold text-slate-800 mb-1">
                    Calling Instructions
                  </label>
                  <input
                    id="sched-call-instr"
                    type="text"
                    value={callingInstructions}
                    onChange={(e) => {
                      setCallingInstructions(e.target.value);
                      markDirty();
                    }}
                    placeholder="Recruiter calls registered mobile; ensure clear reception..."
                    className="w-full min-h-[38px] rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs"
                  />
                </div>
              </div>
            )}

            {/* Live Scheduling Conflict Warning */}
            {liveConflicts.length > 0 && (
              <div
                role="alert"
                className="rounded-xl border border-amber-300 bg-amber-50 p-4 space-y-2 text-amber-950"
              >
                <div className="flex items-start gap-2.5">
                  <AlertTriangle className="h-4.5 w-4.5 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="font-display text-sm font-bold text-amber-950">
                      Scheduling Conflict Detected ({liveConflicts.length})
                    </p>
                    <ul className="mt-1.5 list-disc pl-4 space-y-1">
                      {liveConflicts.map((c, idx) => (
                        <li key={idx}>{c.message}</li>
                      ))}
                    </ul>
                  </div>
                </div>
                <label className="flex items-center gap-2 pt-1.5 border-t border-amber-200 font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={overrideConflicts}
                    onChange={(e) => {
                      setOverrideConflicts(e.target.checked);
                      setErrors((prev) => ({ ...prev, conflicts: '' }));
                    }}
                    className="rounded border-amber-400"
                  />
                  <span>Authorize scheduling conflict override and proceed anyway</span>
                </label>
                {errors.conflicts && (
                  <p className="text-rose-700 font-medium">{errors.conflicts}</p>
                )}
              </div>
            )}
          </section>

          {/* Section C: Interview Panel */}
          <section
            aria-label="Interview panel members"
            className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] space-y-4 text-xs"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div>
                <h2 className="font-display text-sm font-bold text-slate-900 flex items-center gap-1.5">
                  <Users className="h-4 w-4 text-[#2563EB]" aria-hidden="true" />
                  <span>C. Interview Panel</span>
                </h2>
                <p className="text-xs text-slate-500">
                  Assign one or more external company interviewers and internal placement coordinators.
                </p>
              </div>
              <button
                type="button"
                onClick={addPanelMember}
                className="inline-flex items-center gap-1.5 min-h-[36px] rounded-xl border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-[#2563EB] hover:bg-blue-100 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Add Panel Member</span>
              </button>
            </div>

            <div>
              <label htmlFor="sched-panel-name" className="block font-semibold text-slate-700 mb-1">
                Panel Name
              </label>
              <input
                id="sched-panel-name"
                type="text"
                value={panelName}
                onChange={(e) => {
                  setPanelName(e.target.value);
                  markDirty();
                }}
                placeholder="Enter interview panel name"
                className="w-full sm:max-w-md min-h-[38px] rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs"
              />
            </div>

            {errors.panelMembers && (
              <p role="alert" className="text-rose-600 font-medium">
                {errors.panelMembers}
              </p>
            )}

            <div className="space-y-3">
              {panelMembers.map((member, index) => (
                <div
                  key={member.id}
                  className={`rounded-xl border p-4 space-y-3 ${
                    member.isPrimary
                      ? 'border-blue-200 bg-blue-50/25'
                      : 'border-slate-200/80 bg-slate-50/40'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="font-semibold text-slate-800">
                        Panel Member #{index + 1}
                      </span>
                      <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#2563EB] cursor-pointer">
                        <input
                          type="radio"
                          name="primary-interviewer"
                          checked={member.isPrimary}
                          onChange={() => setPrimaryMember(member.id)}
                        />
                        <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Primary Interviewer</span>
                      </label>
                    </div>
                    {panelMembers.length > 1 && (
                      <button
                        type="button"
                        aria-label={`Remove panel member ${index + 1}`}
                        onClick={() => removePanelMember(member.id)}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-600 hover:text-rose-700 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Remove</span>
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    <div>
                      <label
                        htmlFor={`pm-name-${member.id}`}
                        className="block font-medium text-slate-700 mb-1"
                      >
                        Interviewer Name <span className="text-rose-600">*</span>
                      </label>
                      <input
                        id={`pm-name-${member.id}`}
                        type="text"
                        value={member.name}
                        onChange={(e) => updatePanelMember(member.id, 'name', e.target.value)}
                        placeholder="Enter interviewer full name"
                        className="w-full min-h-[36px] rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor={`pm-desig-${member.id}`}
                        className="block font-medium text-slate-700 mb-1"
                      >
                        Designation
                      </label>
                      <input
                        id={`pm-desig-${member.id}`}
                        type="text"
                        value={member.designation}
                        onChange={(e) =>
                          updatePanelMember(member.id, 'designation', e.target.value)
                        }
                        placeholder="Enter designation"
                        className="w-full min-h-[36px] rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor={`pm-comp-${member.id}`}
                        className="block font-medium text-slate-700 mb-1"
                      >
                        Company / Organization
                      </label>
                      <input
                        id={`pm-comp-${member.id}`}
                        type="text"
                        value={member.company}
                        onChange={(e) => updatePanelMember(member.id, 'company', e.target.value)}
                        placeholder="Enter company or institute"
                        className="w-full min-h-[36px] rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor={`pm-email-${member.id}`}
                        className="block font-medium text-slate-700 mb-1"
                      >
                        Email
                      </label>
                      <input
                        id={`pm-email-${member.id}`}
                        type="email"
                        value={member.email}
                        onChange={(e) => updatePanelMember(member.id, 'email', e.target.value)}
                        placeholder="Enter email address"
                        className="w-full min-h-[36px] rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor={`pm-phone-${member.id}`}
                        className="block font-medium text-slate-700 mb-1"
                      >
                        Contact Number
                      </label>
                      <input
                        id={`pm-phone-${member.id}`}
                        type="tel"
                        value={member.contactNumber}
                        onChange={(e) =>
                          updatePanelMember(member.id, 'contactNumber', e.target.value)
                        }
                        placeholder="Enter mobile number"
                        className="w-full min-h-[36px] rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-mono text-xs"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor={`pm-type-${member.id}`}
                        className="block font-medium text-slate-700 mb-1"
                      >
                        Member Role
                      </label>
                      <select
                        id={`pm-type-${member.id}`}
                        value={member.memberType}
                        onChange={(e) =>
                          updatePanelMember(
                            member.id,
                            'memberType',
                            e.target.value as InterviewPanelMember['memberType']
                          )
                        }
                        className="w-full min-h-[36px] rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs cursor-pointer"
                      >
                        <option value="External Interviewer">External Interviewer</option>
                        <option value="Internal Coordinator">Internal Coordinator</option>
                      </select>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Section D: Additional Instructions & Private Notes */}
          <section
            aria-label="Additional instructions and private notes"
            className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] space-y-4 text-xs"
          >
            <div className="border-b border-slate-100 pb-3">
              <h2 className="font-display text-sm font-bold text-slate-900">
                D. Additional Instructions &amp; Notes
              </h2>
              <p className="text-xs text-slate-500">
                Student instructions are shared with candidates; internal notes remain strictly private to placement staff.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="sched-stu-instr" className="block font-semibold text-slate-700 mb-1">
                  Instructions for Student
                </label>
                <textarea
                  id="sched-stu-instr"
                  rows={3}
                  value={instructionsForStudent}
                  onChange={(e) => {
                    setInstructionsForStudent(e.target.value);
                    markDirty();
                  }}
                  placeholder="Key topics to review, login protocol, or presentation guidelines..."
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
                />
              </div>

              <div>
                <label htmlFor="sched-docs" className="block font-semibold text-slate-700 mb-1">
                  Documents to Bring
                </label>
                <textarea
                  id="sched-docs"
                  rows={3}
                  value={documentsToBring}
                  onChange={(e) => {
                    setDocumentsToBring(e.target.value);
                    markDirty();
                  }}
                  placeholder="Resume PDF/printouts, college ID, marksheets, project links..."
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
                />
              </div>

              <div>
                <label htmlFor="sched-prep" className="block font-semibold text-slate-700 mb-1">
                  Preparation Guidelines
                </label>
                <textarea
                  id="sched-prep"
                  rows={3}
                  value={preparationGuidelines}
                  onChange={(e) => {
                    setPreparationGuidelines(e.target.value);
                    markDirty();
                  }}
                  placeholder="Recommended practice topics, coding environment, or case study format..."
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
                />
              </div>

              <div className="rounded-xl border border-amber-200/80 bg-amber-50/50 p-3">
                <label
                  htmlFor="sched-internal-notes"
                  className="flex items-center gap-1.5 font-semibold text-amber-900 mb-1"
                >
                  <Lock className="h-3.5 w-3.5 text-amber-700" aria-hidden="true" />
                  <span>Private Internal Admin Notes (Hidden from student)</span>
                </label>
                <textarea
                  id="sched-internal-notes"
                  rows={3}
                  value={internalAdminNotes}
                  onChange={(e) => {
                    setInternalAdminNotes(e.target.value);
                    markDirty();
                  }}
                  placeholder="Placement officer coordination notes, mock test observations, or recruiter remarks..."
                  className="w-full rounded-lg border border-amber-200 bg-white px-3 py-2 text-xs"
                />
              </div>
            </div>
          </section>

          {/* Section E: Notification Settings */}
          <section
            aria-label="Notification settings"
            className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] space-y-3 text-xs"
          >
            <div className="border-b border-slate-100 pb-2.5">
              <h2 className="font-display text-sm font-bold text-slate-900 flex items-center gap-1.5">
                <Bell className="h-4 w-4 text-[#2563EB]" aria-hidden="true" />
                <span>E. Notification Settings</span>
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                {
                  id: 'notif-student',
                  label: 'Notify Student',
                  desc: 'Send schedule alert to candidate',
                  checked: notifyStudent,
                  disabled: false,
                  setter: (next: boolean) => {
                    setNotifyStudent(next);
                    if (!next) {
                      setSendEmail(false);
                      setSendInApp(false);
                    }
                  },
                },
                {
                  id: 'notif-email',
                  label: 'Send Email Notification',
                  desc: 'Deliver schedule details via email',
                  checked: notifyStudent && sendEmail,
                  disabled: !notifyStudent,
                  setter: setSendEmail,
                },
                {
                  id: 'notif-inapp',
                  label: 'Send In-App Notification',
                  desc: 'Publish to CareerPath notifications',
                  checked: notifyStudent && sendInApp,
                  disabled: !notifyStudent,
                  setter: setSendInApp,
                },
              ].map((opt) => (
                <label
                  key={opt.id}
                  className={`flex items-start gap-2.5 rounded-xl border border-slate-200/80 bg-slate-50/50 p-3 transition-colors ${
                    opt.disabled
                      ? 'opacity-55 cursor-not-allowed'
                      : 'cursor-pointer hover:bg-slate-50'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={opt.checked}
                    disabled={opt.disabled}
                    onChange={(e) => {
                      opt.setter(e.target.checked);
                      markDirty();
                    }}
                    className="mt-0.5 rounded border-slate-300"
                  />
                  <div>
                    <p className="font-semibold text-slate-900">{opt.label}</p>
                    <p className="text-[11px] text-slate-500">{opt.desc}</p>
                  </div>
                </label>
              ))}
            </div>
          </section>

          {/* Form Footer Actions */}
          <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3 rounded-2xl border border-slate-200/90 bg-white px-5 py-4">
            <button
              type="button"
              onClick={handleCancelClick}
              className="inline-flex items-center justify-center min-h-[40px] rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
              {!editingRecord && (
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => void handleSubmit(true)}
                  className="inline-flex items-center justify-center gap-1.5 min-h-[40px] rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer whitespace-nowrap disabled:opacity-60"
                >
                  <Save className="h-3.5 w-3.5 text-slate-500 shrink-0" aria-hidden="true" />
                  <span>Save as Draft</span>
                </button>
              )}
              <PrimaryButton
                type="submit"
                variant="brand"
                fullWidth={false}
                isLoading={isSubmitting}
                leftIcon={
                  editingRecord ? (
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <CalendarPlus className="h-3.5 w-3.5" aria-hidden="true" />
                  )
                }
                className="min-h-[40px] px-5 text-xs whitespace-nowrap"
              >
                {editingRecord ? 'Update Schedule' : 'Schedule Interview'}
              </PrimaryButton>
            </div>
          </div>
        </form>
      </div>

      <ConfirmDialog
        isOpen={confirmCancelOpen}
        onClose={() => setConfirmCancelOpen(false)}
        onConfirm={() => {
          setConfirmCancelOpen(false);
          navigate('/admin/interviews');
        }}
        title="Discard Unsaved Interview Schedule?"
        description="You have unsaved interview details in this form. Leaving now will discard your changes."
        confirmLabel="Discard Changes"
        tone="danger"
      />
    </AdminLayout>
  );
}
