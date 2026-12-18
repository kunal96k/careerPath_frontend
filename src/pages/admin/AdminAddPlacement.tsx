import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  Award,
  Briefcase,
  Building2,
  Calendar,
  CheckCircle2,
  Eye,
  FileText,
  IndianRupee,
  Lock,
  RotateCcw,
  Save,
  Search,
  Trash2,
  Upload,
  UserCheck,
} from 'lucide-react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { PlacementDocumentPreviewModal } from '../../components/admin/placements/PlacementSharedComponents';
import {
  ConfirmDialog,
  StudentAvatar,
  StudentsPageHeader,
  ToastBanner,
} from '../../components/admin/students/StudentSharedComponents';
import { PrimaryButton } from '../../components/common/PrimaryButton';
import { useAdminApplications } from '../../context/AdminApplicationsContext';
import { useAdminCompanies } from '../../context/AdminCompaniesContext';
import { useAdminJobs } from '../../context/AdminJobsContext';
import {
  useAdminPlacements,
  type SavePlacementPayload,
} from '../../context/AdminPlacementsContext';
import { useAdminStudents } from '../../context/AdminStudentsContext';
import {
  ACADEMIC_YEAR_OPTIONS,
  CURRENCY_OPTIONS,
  JOINING_STATUS_OPTIONS,
  PLACEMENT_EMPLOYMENT_TYPES,
  PLACEMENT_STATUS_OPTIONS,
  PLACEMENT_WORK_MODES,
  SALARY_TYPE_OPTIONS,
  type AcademicYear,
  type JoiningStatus,
  type PlacementDocument,
  type PlacementDocumentCategory,
  type PlacementEmploymentType,
  type PlacementStatus,
  type PlacementWorkMode,
  type SalaryType,
} from '../../data/adminPlacementsMockData';
import {
  CURRENT_ACADEMIC_YEAR,
  PLACEMENTS_REFERENCE_DATE,
  detectDuplicateActivePlacement,
  validatePlacementDocumentFile,
  validatePlacementForm,
} from '../../utils/adminPlacementsHelpers';
import { formatIsoDateDisplay } from '../../utils/adminStudentsHelpers';

const DOCUMENT_CATEGORIES: PlacementDocumentCategory[] = [
  'Offer Letter',
  'Appointment Letter',
  'Joining Confirmation',
  'Other Supporting Document',
];

interface PlacementFormState {
  studentRecordId: string;
  companyId: string;
  jobId: string;
  applicationId: string;
  academicYear: AcademicYear;
  jobTitle: string;
  designation: string;
  department: string;
  employmentType: PlacementEmploymentType;
  workLocation: string;
  workMode: PlacementWorkMode;
  salaryType: SalaryType;
  annualCtcLpa: string;
  monthlyAmount: string;
  fixedComponentLpa: string;
  variableComponentLpa: string;
  additionalBenefits: string;
  currency: string;
  compensationRemarks: string;
  offerDate: string;
  offerAcceptanceDate: string;
  placementDate: string;
  expectedJoiningDate: string;
  actualJoiningDate: string;
  placementStatus: PlacementStatus;
  joiningStatus: JoiningStatus;
  internalRemarks: string;
  verificationNotes: string;
}

function createInitialFormState(): PlacementFormState {
  return {
    studentRecordId: '',
    companyId: '',
    jobId: '',
    applicationId: '',
    academicYear: CURRENT_ACADEMIC_YEAR,
    jobTitle: '',
    designation: '',
    department: '',
    employmentType: 'Full-Time',
    workLocation: '',
    workMode: 'Hybrid',
    salaryType: 'Annual CTC',
    annualCtcLpa: '',
    monthlyAmount: '',
    fixedComponentLpa: '',
    variableComponentLpa: '',
    additionalBenefits: '',
    currency: 'INR (₹)',
    compensationRemarks: '',
    offerDate: '',
    offerAcceptanceDate: '',
    placementDate: PLACEMENTS_REFERENCE_DATE,
    expectedJoiningDate: '',
    actualJoiningDate: '',
    placementStatus: 'Placement Confirmed',
    joiningStatus: 'Pending',
    internalRemarks: '',
    verificationNotes: '',
  };
}

export function AdminAddPlacement() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const editId = searchParams.get('edit');

  const { students } = useAdminStudents();
  const { companies } = useAdminCompanies();
  const { jobs } = useAdminJobs();
  const { applications } = useAdminApplications();
  const { placements, getPlacementById, addPlacement, updatePlacement } =
    useAdminPlacements();

  const existingRecord = editId ? getPlacementById(editId) : undefined;
  const isEditMode = Boolean(existingRecord);

  const [form, setForm] = useState<PlacementFormState>(() => createInitialFormState());
  const [documents, setDocuments] = useState<PlacementDocument[]>([]);
  const [studentSearch, setStudentSearch] = useState('');
  const [docCategory, setDocCategory] = useState<PlacementDocumentCategory>('Offer Letter');
  const [docError, setDocError] = useState<string | null>(null);
  const [pendingReplaceDoc, setPendingReplaceDoc] = useState<PlacementDocument | null>(null);
  const [previewDoc, setPreviewDoc] = useState<PlacementDocument | null>(null);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [duplicateOverrideConfirmed, setDuplicateOverrideConfirmed] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const [discardDialogOpen, setDiscardDialogOpen] = useState(false);
  const [toast, setToast] = useState<{
    type: 'success' | 'error' | 'info';
    message: string;
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (existingRecord) {
      setForm({
        studentRecordId: existingRecord.studentRecordId,
        companyId: existingRecord.companyId,
        jobId: existingRecord.jobId ?? '',
        applicationId: existingRecord.applicationId ?? '',
        academicYear: existingRecord.academicYear,
        jobTitle: existingRecord.jobTitle,
        designation: existingRecord.designation,
        department: existingRecord.department,
        employmentType: existingRecord.employmentType,
        workLocation: existingRecord.workLocation,
        workMode: existingRecord.workMode,
        salaryType: existingRecord.salaryType,
        annualCtcLpa:
          typeof existingRecord.annualCtcLpa === 'number'
            ? String(existingRecord.annualCtcLpa)
            : '',
        monthlyAmount:
          typeof existingRecord.monthlyAmount === 'number'
            ? String(existingRecord.monthlyAmount)
            : '',
        fixedComponentLpa:
          typeof existingRecord.fixedComponentLpa === 'number'
            ? String(existingRecord.fixedComponentLpa)
            : '',
        variableComponentLpa:
          typeof existingRecord.variableComponentLpa === 'number'
            ? String(existingRecord.variableComponentLpa)
            : '',
        additionalBenefits: existingRecord.additionalBenefits ?? '',
        currency: existingRecord.currency || 'INR (₹)',
        compensationRemarks: existingRecord.compensationRemarks ?? '',
        offerDate: existingRecord.offerDate,
        offerAcceptanceDate: existingRecord.offerAcceptanceDate ?? '',
        placementDate: existingRecord.placementDate,
        expectedJoiningDate: existingRecord.expectedJoiningDate ?? '',
        actualJoiningDate: existingRecord.actualJoiningDate ?? '',
        placementStatus: existingRecord.placementStatus,
        joiningStatus: existingRecord.joiningStatus,
        internalRemarks: existingRecord.internalRemarks,
        verificationNotes: existingRecord.verificationNotes,
      });
      setDocuments(existingRecord.documents);
      setIsDirty(false);
      setErrors({});
      setDuplicateOverrideConfirmed(false);
    }
  }, [existingRecord]);

  const filteredStudents = useMemo(() => {
    const q = studentSearch.trim().toLowerCase();
    if (!q) return students;
    return students.filter((s) =>
      `${s.fullName} ${s.studentId} ${s.course} ${s.batch} ${s.email}`
        .toLowerCase()
        .includes(q)
    );
  }, [students, studentSearch]);

  const selectedStudent = useMemo(
    () => students.find((s) => s.id === form.studentRecordId),
    [students, form.studentRecordId]
  );

  const selectedCompany = useMemo(
    () => companies.find((c) => c.id === form.companyId),
    [companies, form.companyId]
  );

  const companyJobs = useMemo(
    () => (form.companyId ? jobs.filter((j) => j.companyId === form.companyId) : []),
    [jobs, form.companyId]
  );

  const studentApplications = useMemo(
    () =>
      form.studentRecordId
        ? applications.filter((a) => a.studentRecordId === form.studentRecordId)
        : [],
    [applications, form.studentRecordId]
  );

  const duplicateCheck = useMemo(
    () =>
      detectDuplicateActivePlacement(
        {
          excludePlacementId: existingRecord?.id,
          studentRecordId: form.studentRecordId,
          companyId: form.companyId,
          designation: form.designation,
          academicYear: form.academicYear,
        },
        placements
      ),
    [
      existingRecord?.id,
      form.studentRecordId,
      form.companyId,
      form.designation,
      form.academicYear,
      placements,
    ]
  );

  const updateField = <K extends keyof PlacementFormState>(
    key: K,
    value: PlacementFormState[K]
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setIsDirty(true);
    setErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
    if (key === 'studentRecordId' || key === 'academicYear') {
      setDuplicateOverrideConfirmed(false);
    }
  };

  const handleSelectCompany = (companyId: string) => {
    const comp = companies.find((c) => c.id === companyId);
    const compLoc = comp ? `${comp.address.city}, ${comp.address.state}` : '';
    setForm((prev) => ({
      ...prev,
      companyId,
      jobId: '',
      workLocation: prev.workLocation || compLoc,
    }));
    setIsDirty(true);
    setErrors((prev) => {
      const next = { ...prev };
      delete next.companyId;
      return next;
    });
  };

  const handleSelectJob = (jobId: string) => {
    const job = jobs.find((j) => j.id === jobId);
    if (!job) {
      updateField('jobId', '');
      return;
    }
    const mappedEmp: PlacementEmploymentType =
      job.employmentType === 'Internship'
        ? 'Internship'
        : job.employmentType === 'Part-Time'
          ? 'Part-Time'
          : job.employmentType === 'Contract'
            ? 'Contract'
            : 'Full-Time';
    setForm((prev) => ({
      ...prev,
      jobId: job.id,
      jobTitle: job.title,
      designation: prev.designation || job.title,
      department: prev.department || job.department,
      employmentType: mappedEmp,
      workLocation: job.location || prev.workLocation,
      workMode: job.workMode,
      salaryType: mappedEmp === 'Internship' ? 'Internship Stipend' : prev.salaryType,
    }));
    setIsDirty(true);
    setErrors((prev) => {
      const next = { ...prev };
      delete next.designation;
      return next;
    });
  };

  const handleLinkApplication = (applicationId: string) => {
    const app = studentApplications.find((a) => a.id === applicationId);
    if (!app) {
      updateField('applicationId', '');
      return;
    }
    const job = jobs.find((j) => j.id === app.jobId);
    const comp = companies.find((c) => c.id === app.companyId);
    const compLoc = comp ? `${comp.address.city}, ${comp.address.state}` : '';
    setForm((prev) => ({
      ...prev,
      applicationId: app.id,
      companyId: app.companyId,
      jobId: app.jobId,
      jobTitle: job?.title ?? prev.jobTitle,
      designation: app.offer?.offeredDesignation ?? job?.title ?? prev.designation,
      department: job?.department ?? prev.department,
      workLocation: job?.location ?? (compLoc || prev.workLocation),
      workMode: job?.workMode ?? prev.workMode,
      offerDate: app.offer?.offerIssueDate ?? prev.offerDate,
    }));
    setIsDirty(true);
    setToast({
      type: 'info',
      message: `Pre-filled company and job details from application ${app.applicationCode}.`,
    });
  };

  const handleStatusChange = (status: PlacementStatus) => {
    let nextJoining = form.joiningStatus;
    if (status === 'Joined') nextJoining = 'Joined';
    else if (status === 'Not Joined' || status === 'Placement Cancelled')
      nextJoining = 'Not Joined';
    else if (status === 'Joining Pending' || status === 'Offer Accepted' || status === 'Placement Confirmed')
      nextJoining = 'Pending';

    setForm((prev) => ({
      ...prev,
      placementStatus: status,
      joiningStatus: nextJoining,
      actualJoiningDate:
        status === 'Joined' && !prev.actualJoiningDate
          ? PLACEMENTS_REFERENCE_DATE
          : prev.actualJoiningDate,
    }));
    setIsDirty(true);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setDocError(null);

    const check = validatePlacementDocumentFile({ name: file.name, size: file.size });
    if (!check.ok || !check.fileType) {
      setDocError(check.error ?? 'Invalid file selected.');
      e.target.value = '';
      return;
    }

    const newDoc: PlacementDocument = {
      id: `pdoc-${Date.now()}`,
      category: docCategory,
      fileName: file.name,
      fileType: check.fileType,
      fileSizeKb: Math.max(1, Math.round(file.size / 1024)),
      uploadedDate: PLACEMENTS_REFERENCE_DATE,
      uploadedBy: 'Kunal Patil',
    };

    const existingSameCat = documents.find((d) => d.category === docCategory);
    if (existingSameCat) {
      setPendingReplaceDoc(newDoc);
    } else {
      setDocuments((prev) => [...prev, newDoc]);
      setIsDirty(true);
      setToast({
        type: 'success',
        message: `Attached ${docCategory}: "${newDoc.fileName}".`,
      });
    }
    e.target.value = '';
  };

  const confirmReplaceDocument = () => {
    if (!pendingReplaceDoc) return;
    setDocuments((prev) => [
      ...prev.filter((d) => d.category !== pendingReplaceDoc.category),
      pendingReplaceDoc,
    ]);
    setIsDirty(true);
    setToast({
      type: 'info',
      message: `Replaced ${pendingReplaceDoc.category} with "${pendingReplaceDoc.fileName}".`,
    });
    setPendingReplaceDoc(null);
  };

  const handleRemoveDocument = (docId: string) => {
    setDocuments((prev) => prev.filter((d) => d.id !== docId));
    setIsDirty(true);
  };

  const buildPayload = (isDraft: boolean): SavePlacementPayload => ({
    studentRecordId: form.studentRecordId,
    companyId: form.companyId,
    jobId: form.jobId || undefined,
    applicationId: form.applicationId || undefined,
    academicYear: form.academicYear,
    jobTitle: form.jobTitle.trim() || form.designation.trim(),
    designation: form.designation.trim(),
    department: form.department.trim(),
    employmentType: form.employmentType,
    workLocation: form.workLocation.trim(),
    workMode: form.workMode,
    salaryType: form.salaryType,
    annualCtcLpa:
      form.salaryType === 'Annual CTC' && form.annualCtcLpa.trim()
        ? Number(form.annualCtcLpa)
        : undefined,
    monthlyAmount:
      form.salaryType !== 'Annual CTC' && form.monthlyAmount.trim()
        ? Number(form.monthlyAmount)
        : undefined,
    fixedComponentLpa:
      form.salaryType === 'Annual CTC' && form.fixedComponentLpa.trim()
        ? Number(form.fixedComponentLpa)
        : undefined,
    variableComponentLpa:
      form.salaryType === 'Annual CTC' && form.variableComponentLpa.trim()
        ? Number(form.variableComponentLpa)
        : undefined,
    additionalBenefits: form.additionalBenefits.trim() || undefined,
    currency: form.currency,
    compensationRemarks: form.compensationRemarks.trim() || undefined,
    offerDate: form.offerDate,
    offerAcceptanceDate: form.offerAcceptanceDate || undefined,
    placementDate: form.placementDate,
    expectedJoiningDate: form.expectedJoiningDate || undefined,
    actualJoiningDate: form.actualJoiningDate || undefined,
    placementStatus: form.placementStatus,
    joiningStatus: form.joiningStatus,
    documents,
    internalRemarks: form.internalRemarks.trim(),
    verificationNotes: form.verificationNotes.trim(),
    isDraft,
    companyName: selectedCompany?.name,
  });

  const handleSubmit = async (isDraft: boolean) => {
    if (isSubmitting) return;
    const validationErrors = validatePlacementForm({
      studentRecordId: form.studentRecordId,
      companyId: form.companyId,
      designation: form.designation,
      jobTitle: form.jobTitle,
      employmentType: form.employmentType,
      workMode: form.workMode,
      salaryType: form.salaryType,
      annualCtcLpa: form.annualCtcLpa,
      monthlyAmount: form.monthlyAmount,
      fixedComponentLpa: form.fixedComponentLpa,
      variableComponentLpa: form.variableComponentLpa,
      offerDate: form.offerDate,
      offerAcceptanceDate: form.offerAcceptanceDate,
      placementDate: form.placementDate,
      expectedJoiningDate: form.expectedJoiningDate,
      actualJoiningDate: form.actualJoiningDate,
      internalRemarks: form.internalRemarks,
      verificationNotes: form.verificationNotes,
    });

    const isActiveAttempt =
      !isDraft &&
      form.placementStatus !== 'Placement Cancelled' &&
      form.placementStatus !== 'Not Joined';

    if (isActiveAttempt && duplicateCheck.hasExactDuplicate) {
      validationErrors.duplicate =
        duplicateCheck.message ??
        'Duplicate active placement exists for this student, company, and designation.';
    } else if (
      isActiveAttempt &&
      duplicateCheck.hasOtherActivePlacement &&
      !duplicateOverrideConfirmed
    ) {
      validationErrors.duplicate =
        'Please confirm the duplicate active placement override checkbox before saving.';
    }

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setToast({
        type: 'error',
        message: 'Please resolve the highlighted validation errors before saving.',
      });
      return;
    }

    const payload = buildPayload(isDraft);
    setIsSubmitting(true);
    try {
      const outcome =
        isEditMode && existingRecord
          ? await updatePlacement(existingRecord.id, payload)
          : await addPlacement(payload);

      if (!outcome.ok) {
        setToast({
          type: 'error',
          message: outcome.error ?? 'Unable to save placement record. Please try again.',
        });
        return;
      }

      setIsDirty(false);
      const goToRecords =
        isDraft ||
        form.academicYear !== CURRENT_ACADEMIC_YEAR ||
        form.placementStatus === 'Placement Cancelled' ||
        form.placementStatus === 'Not Joined';

      navigate(goToRecords ? '/admin/placements/records' : '/admin/placements/students');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    if (existingRecord) {
      setForm({
        studentRecordId: existingRecord.studentRecordId,
        companyId: existingRecord.companyId,
        jobId: existingRecord.jobId ?? '',
        applicationId: existingRecord.applicationId ?? '',
        academicYear: existingRecord.academicYear,
        jobTitle: existingRecord.jobTitle,
        designation: existingRecord.designation,
        department: existingRecord.department,
        employmentType: existingRecord.employmentType,
        workLocation: existingRecord.workLocation,
        workMode: existingRecord.workMode,
        salaryType: existingRecord.salaryType,
        annualCtcLpa:
          typeof existingRecord.annualCtcLpa === 'number'
            ? String(existingRecord.annualCtcLpa)
            : '',
        monthlyAmount:
          typeof existingRecord.monthlyAmount === 'number'
            ? String(existingRecord.monthlyAmount)
            : '',
        fixedComponentLpa:
          typeof existingRecord.fixedComponentLpa === 'number'
            ? String(existingRecord.fixedComponentLpa)
            : '',
        variableComponentLpa:
          typeof existingRecord.variableComponentLpa === 'number'
            ? String(existingRecord.variableComponentLpa)
            : '',
        additionalBenefits: existingRecord.additionalBenefits ?? '',
        currency: existingRecord.currency || 'INR (₹)',
        compensationRemarks: existingRecord.compensationRemarks ?? '',
        offerDate: existingRecord.offerDate,
        offerAcceptanceDate: existingRecord.offerAcceptanceDate ?? '',
        placementDate: existingRecord.placementDate,
        expectedJoiningDate: existingRecord.expectedJoiningDate ?? '',
        actualJoiningDate: existingRecord.actualJoiningDate ?? '',
        placementStatus: existingRecord.placementStatus,
        joiningStatus: existingRecord.joiningStatus,
        internalRemarks: existingRecord.internalRemarks,
        verificationNotes: existingRecord.verificationNotes,
      });
      setDocuments(existingRecord.documents);
    } else {
      setForm(createInitialFormState());
      setDocuments([]);
      setStudentSearch('');
    }
    setErrors({});
    setDocError(null);
    setDuplicateOverrideConfirmed(false);
    setIsDirty(false);
    setToast({ type: 'info', message: 'Form fields have been reset.' });
  };

  const handleCancelClick = () => {
    if (isDirty) {
      setDiscardDialogOpen(true);
    } else {
      navigate('/admin/placements/students');
    }
  };

  const inputBase =
    'w-full min-h-[40px] rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20';
  const inputError = 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/20';

  return (
    <AdminLayout
      pageTitle={isEditMode ? 'Edit Placement Record' : 'Add Placement Record'}
      breadcrumbLabel="Placements"
    >
      <div className="space-y-5">
        <StudentsPageHeader
          title={
            isEditMode
              ? `Edit Placement · ${existingRecord?.placementCode}`
              : 'Add Placement Record'
          }
          description={
            isEditMode
              ? 'Update verified student placement details, compensation breakdown, joining milestones, and supporting documents.'
              : 'Record a verified student placement linked to existing institute students, hiring partners, and job openings.'
          }
          actions={
            <button
              type="button"
              onClick={handleCancelClick}
              className="inline-flex items-center gap-1.5 min-h-[38px] rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
              <span>Back to Placed Students</span>
            </button>
          }
        />

        <ToastBanner toast={toast} onDismiss={() => setToast(null)} />

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSubmit(false);
          }}
          noValidate
          className="space-y-5"
        >
          {/* Section A: Student Information */}
          <section className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)] space-y-4">
            <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-blue-50 text-[#2563EB]">
                <UserCheck className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <h3 className="font-display text-sm sm:text-base font-semibold text-slate-900">
                  A. Student Information
                </h3>
                <p className="text-xs text-slate-500">
                  Select a registered student to auto-populate cohort metadata and check active placements.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="plc-student-search"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Search Student Directory
                </label>
                <div className="relative">
                  <Search
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                    aria-hidden="true"
                  />
                  <input
                    id="plc-student-search"
                    type="search"
                    value={studentSearch}
                    onChange={(e) => setStudentSearch(e.target.value)}
                    placeholder="Filter by name, student ID, or course..."
                    className={`${inputBase} pl-9`}
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="plc-student-select"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Select Student <span className="text-rose-600">*</span>
                </label>
                <select
                  id="plc-student-select"
                  value={form.studentRecordId}
                  onChange={(e) => updateField('studentRecordId', e.target.value)}
                  className={`${inputBase} cursor-pointer ${
                    errors.studentRecordId ? inputError : ''
                  }`}
                >
                  <option value="">-- Choose student ({filteredStudents.length}) --</option>
                  {filteredStudents.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.fullName} ({s.studentId}) — {s.course}
                    </option>
                  ))}
                </select>
                {errors.studentRecordId && (
                  <p role="alert" className="mt-1 text-xs text-rose-600 font-medium">
                    {errors.studentRecordId}
                  </p>
                )}
              </div>
            </div>

            {/* Auto-populated Student Snapshot */}
            {selectedStudent && (
              <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <StudentAvatar
                      fullName={selectedStudent.fullName}
                      initials={selectedStudent.initials}
                      avatarTint={selectedStudent.avatarTint}
                      avatarUrl={selectedStudent.avatarUrl}
                      size="md"
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-slate-900 truncate">
                        {selectedStudent.fullName}
                      </p>
                      <p className="text-xs text-slate-500">
                        <span className="font-mono font-semibold text-slate-700">
                          {selectedStudent.studentId}
                        </span>{' '}
                        · {selectedStudent.course} ({selectedStudent.batch})
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
                    <span>Email: {selectedStudent.email}</span>
                    <span className="font-mono">Mobile: {selectedStudent.mobile}</span>
                  </div>
                </div>

                {studentApplications.length > 0 && (
                  <div className="border-t border-slate-200/70 pt-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                    <div className="text-xs text-slate-600">
                      <span className="font-semibold text-slate-800">
                        Linked Applications &amp; Offers ({studentApplications.length}):
                      </span>{' '}
                      Pre-fill company, role, and offer dates from an existing application.
                    </div>
                    <select
                      aria-label="Link existing student application"
                      value={form.applicationId}
                      onChange={(e) => handleLinkApplication(e.target.value)}
                      className="min-h-[34px] rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-800 cursor-pointer"
                    >
                      <option value="">-- Optional: Link Application --</option>
                      {studentApplications.map((app) => {
                        const compName =
                          companies.find((c) => c.id === app.companyId)?.name ?? 'Company';
                        const jobTitle =
                          jobs.find((j) => j.id === app.jobId)?.title ?? 'Role';
                        return (
                          <option key={app.id} value={app.id}>
                            {app.applicationCode} · {compName} ({jobTitle}) — {app.status}
                          </option>
                        );
                      })}
                    </select>
                  </div>
                )}
              </div>
            )}

            {/* Live Duplicate Active Placement Detection */}
            {(duplicateCheck.hasExactDuplicate || duplicateCheck.hasOtherActivePlacement) && (
              <div
                role="alert"
                className={`rounded-xl border p-4 space-y-2.5 ${
                  duplicateCheck.hasExactDuplicate
                    ? 'border-rose-200 bg-rose-50 text-rose-900'
                    : 'border-amber-200 bg-amber-50 text-amber-900'
                }`}
              >
                <div className="flex items-start gap-2.5">
                  <AlertTriangle
                    className={`h-4.5 w-4.5 shrink-0 mt-0.5 ${
                      duplicateCheck.hasExactDuplicate ? 'text-rose-600' : 'text-amber-600'
                    }`}
                    aria-hidden="true"
                  />
                  <div className="text-xs space-y-1">
                    <p className="font-semibold">
                      {duplicateCheck.hasExactDuplicate
                        ? 'Duplicate Active Placement Blocked'
                        : 'Active Placement Already Exists for This Student'}
                    </p>
                    <p className="leading-relaxed">{duplicateCheck.message}</p>
                  </div>
                </div>

                {!duplicateCheck.hasExactDuplicate && (
                  <label className="inline-flex items-start gap-2 text-xs font-medium cursor-pointer pl-7">
                    <input
                      type="checkbox"
                      checked={duplicateOverrideConfirmed}
                      onChange={(e) => {
                        setDuplicateOverrideConfirmed(e.target.checked);
                        setErrors((prev) => {
                          const next = { ...prev };
                          delete next.duplicate;
                          return next;
                        });
                      }}
                      className="mt-0.5 h-4 w-4 rounded border-amber-400 text-[#2563EB]"
                    />
                    <span>
                      I confirm this student is approved for an exceptional additional active placement in{' '}
                      {form.academicYear}.
                    </span>
                  </label>
                )}

                {errors.duplicate && (
                  <p className="pl-7 text-xs font-semibold text-rose-700">
                    {errors.duplicate}
                  </p>
                )}
              </div>
            )}
          </section>

          {/* Section B: Company & Job Information */}
          <section className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)] space-y-4">
            <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700">
                <Building2 className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <h3 className="font-display text-sm sm:text-base font-semibold text-slate-900">
                  B. Company &amp; Job Information
                </h3>
                <p className="text-xs text-slate-500">
                  Link the hiring partner and optionally select an active or closed job opening.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label
                  htmlFor="plc-company"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Hiring Company <span className="text-rose-600">*</span>
                </label>
                <select
                  id="plc-company"
                  value={form.companyId}
                  onChange={(e) => handleSelectCompany(e.target.value)}
                  className={`${inputBase} cursor-pointer ${
                    errors.companyId ? inputError : ''
                  }`}
                >
                  <option value="">-- Select Company --</option>
                  {companies.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.industry})
                    </option>
                  ))}
                </select>
                {errors.companyId && (
                  <p role="alert" className="mt-1 text-xs text-rose-600 font-medium">
                    {errors.companyId}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="plc-job"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Linked Job Opening (Optional)
                </label>
                <select
                  id="plc-job"
                  value={form.jobId}
                  disabled={!form.companyId}
                  onChange={(e) => handleSelectJob(e.target.value)}
                  className={`${inputBase} cursor-pointer disabled:bg-slate-50 disabled:text-slate-400`}
                >
                  <option value="">
                    {form.companyId
                      ? companyJobs.length > 0
                        ? `-- Select Job (${companyJobs.length}) --`
                        : 'No jobs found for company'
                      : 'Select a company first'}
                  </option>
                  {companyJobs.map((j) => (
                    <option key={j.id} value={j.id}>
                      {j.title} ({j.jobCode})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="plc-designation"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Designation <span className="text-rose-600">*</span>
                </label>
                <input
                  id="plc-designation"
                  type="text"
                  value={form.designation}
                  onChange={(e) => updateField('designation', e.target.value)}
                  placeholder="e.g., Associate Software Engineer"
                  className={`${inputBase} ${errors.designation ? inputError : ''}`}
                />
                {errors.designation && (
                  <p role="alert" className="mt-1 text-xs text-rose-600 font-medium">
                    {errors.designation}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="plc-job-title"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Job Title
                </label>
                <input
                  id="plc-job-title"
                  type="text"
                  value={form.jobTitle}
                  onChange={(e) => updateField('jobTitle', e.target.value)}
                  placeholder="Defaults to designation if blank"
                  className={inputBase}
                />
              </div>

              <div>
                <label
                  htmlFor="plc-department"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Department / Practice
                </label>
                <input
                  id="plc-department"
                  type="text"
                  value={form.department}
                  onChange={(e) => updateField('department', e.target.value)}
                  placeholder="e.g., Core Engineering, Cloud SRE"
                  className={inputBase}
                />
              </div>

              <div>
                <label
                  htmlFor="plc-emp-type"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Employment Type
                </label>
                <select
                  id="plc-emp-type"
                  value={form.employmentType}
                  onChange={(e) =>
                    updateField('employmentType', e.target.value as PlacementEmploymentType)
                  }
                  className={`${inputBase} cursor-pointer`}
                >
                  {PLACEMENT_EMPLOYMENT_TYPES.map((et) => (
                    <option key={et} value={et}>
                      {et}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="plc-location"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Work Location
                </label>
                <input
                  id="plc-location"
                  type="text"
                  value={form.workLocation}
                  onChange={(e) => updateField('workLocation', e.target.value)}
                  placeholder="e.g., Pune, Maharashtra"
                  className={inputBase}
                />
              </div>

              <div>
                <label
                  htmlFor="plc-work-mode"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Work Mode
                </label>
                <select
                  id="plc-work-mode"
                  value={form.workMode}
                  onChange={(e) =>
                    updateField('workMode', e.target.value as PlacementWorkMode)
                  }
                  className={`${inputBase} cursor-pointer`}
                >
                  {PLACEMENT_WORK_MODES.map((wm) => (
                    <option key={wm} value={wm}>
                      {wm}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </section>

          {/* Section C: Compensation Details */}
          <section className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)] space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                  <IndianRupee className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="font-display text-sm sm:text-base font-semibold text-slate-900">
                    C. Compensation Details
                  </h3>
                  <p className="text-xs text-slate-500">
                    Specify Annual CTC or Monthly Salary/Stipend accurately without mixing units.
                  </p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-600">
                <Lock className="h-3 w-3 text-slate-500" aria-hidden="true" />
                <span>Admin Confidential</span>
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label
                  htmlFor="plc-salary-type"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Salary Structure
                </label>
                <select
                  id="plc-salary-type"
                  value={form.salaryType}
                  onChange={(e) => updateField('salaryType', e.target.value as SalaryType)}
                  className={`${inputBase} cursor-pointer`}
                >
                  {SALARY_TYPE_OPTIONS.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="plc-currency"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Currency
                </label>
                <select
                  id="plc-currency"
                  value={form.currency}
                  onChange={(e) => updateField('currency', e.target.value)}
                  className={`${inputBase} cursor-pointer`}
                >
                  {CURRENCY_OPTIONS.map((cur) => (
                    <option key={cur} value={cur}>
                      {cur}
                    </option>
                  ))}
                </select>
              </div>

              {form.salaryType === 'Annual CTC' ? (
                <>
                  <div>
                    <label
                      htmlFor="plc-annual-ctc"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      Annual CTC (LPA)
                    </label>
                    <input
                      id="plc-annual-ctc"
                      type="number"
                      step="0.1"
                      min="0"
                      value={form.annualCtcLpa}
                      onChange={(e) => updateField('annualCtcLpa', e.target.value)}
                      placeholder="e.g., 8.4"
                      className={`${inputBase} font-mono ${
                        errors.annualCtcLpa ? inputError : ''
                      }`}
                    />
                    {errors.annualCtcLpa && (
                      <p role="alert" className="mt-1 text-xs text-rose-600 font-medium">
                        {errors.annualCtcLpa}
                      </p>
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label
                        htmlFor="plc-fixed-ctc"
                        className="block text-xs font-semibold text-slate-700 mb-1.5"
                      >
                        Fixed (LPA)
                      </label>
                      <input
                        id="plc-fixed-ctc"
                        type="number"
                        step="0.1"
                        min="0"
                        value={form.fixedComponentLpa}
                        onChange={(e) => updateField('fixedComponentLpa', e.target.value)}
                        placeholder="7.6"
                        className={`${inputBase} font-mono ${
                          errors.fixedComponentLpa ? inputError : ''
                        }`}
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="plc-var-ctc"
                        className="block text-xs font-semibold text-slate-700 mb-1.5"
                      >
                        Variable (LPA)
                      </label>
                      <input
                        id="plc-var-ctc"
                        type="number"
                        step="0.1"
                        min="0"
                        value={form.variableComponentLpa}
                        onChange={(e) => updateField('variableComponentLpa', e.target.value)}
                        placeholder="0.8"
                        className={`${inputBase} font-mono ${
                          errors.variableComponentLpa ? inputError : ''
                        }`}
                      />
                    </div>
                  </div>
                </>
              ) : (
                <div className="md:col-span-2">
                  <label
                    htmlFor="plc-monthly-amt"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    {form.salaryType === 'Internship Stipend'
                      ? 'Monthly Internship Stipend'
                      : 'Monthly Salary Amount'}
                  </label>
                  <input
                    id="plc-monthly-amt"
                    type="number"
                    step="500"
                    min="0"
                    value={form.monthlyAmount}
                    onChange={(e) => updateField('monthlyAmount', e.target.value)}
                    placeholder="e.g., 45000"
                    className={`${inputBase} font-mono ${
                      errors.monthlyAmount ? inputError : ''
                    }`}
                  />
                  {errors.monthlyAmount ? (
                    <p role="alert" className="mt-1 text-xs text-rose-600 font-medium">
                      {errors.monthlyAmount}
                    </p>
                  ) : (
                    <p className="mt-1 text-[11px] text-slate-500">
                      Tracked separately from Annual CTC averages so package reports remain accurate.
                    </p>
                  )}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="plc-benefits"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Additional Benefits (Optional)
                </label>
                <input
                  id="plc-benefits"
                  type="text"
                  value={form.additionalBenefits}
                  onChange={(e) => updateField('additionalBenefits', e.target.value)}
                  placeholder="e.g., Joining bonus, relocation support, medical insurance"
                  className={inputBase}
                />
              </div>
              <div>
                <label
                  htmlFor="plc-comp-remarks"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Compensation Remarks (Optional)
                </label>
                <input
                  id="plc-comp-remarks"
                  type="text"
                  value={form.compensationRemarks}
                  onChange={(e) => updateField('compensationRemarks', e.target.value)}
                  placeholder="e.g., Verified against signed annexure"
                  className={inputBase}
                />
              </div>
            </div>
          </section>

          {/* Section D: Placement Dates */}
          <section className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)] space-y-4">
            <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
                <Calendar className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <h3 className="font-display text-sm sm:text-base font-semibold text-slate-900">
                  D. Placement Dates &amp; Academic Year
                </h3>
                <p className="text-xs text-slate-500">
                  Acceptance, confirmation, and joining dates must follow the offer date chronologically.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label
                  htmlFor="plc-academic-year"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Academic Year <span className="text-rose-600">*</span>
                </label>
                <select
                  id="plc-academic-year"
                  value={form.academicYear}
                  onChange={(e) => updateField('academicYear', e.target.value as AcademicYear)}
                  className={`${inputBase} cursor-pointer font-mono`}
                >
                  {ACADEMIC_YEAR_OPTIONS.map((ay) => (
                    <option key={ay} value={ay}>
                      AY {ay}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="plc-offer-date"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Offer Date <span className="text-rose-600">*</span>
                </label>
                <input
                  id="plc-offer-date"
                  type="date"
                  value={form.offerDate}
                  onChange={(e) => updateField('offerDate', e.target.value)}
                  className={`${inputBase} font-mono ${errors.offerDate ? inputError : ''}`}
                />
                {errors.offerDate && (
                  <p role="alert" className="mt-1 text-xs text-rose-600 font-medium">
                    {errors.offerDate}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="plc-accept-date"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Offer Acceptance Date
                </label>
                <input
                  id="plc-accept-date"
                  type="date"
                  value={form.offerAcceptanceDate}
                  onChange={(e) => updateField('offerAcceptanceDate', e.target.value)}
                  className={`${inputBase} font-mono ${
                    errors.offerAcceptanceDate ? inputError : ''
                  }`}
                />
                {errors.offerAcceptanceDate && (
                  <p role="alert" className="mt-1 text-xs text-rose-600 font-medium">
                    {errors.offerAcceptanceDate}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="plc-confirm-date"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Placement Confirmation Date <span className="text-rose-600">*</span>
                </label>
                <input
                  id="plc-confirm-date"
                  type="date"
                  value={form.placementDate}
                  onChange={(e) => updateField('placementDate', e.target.value)}
                  className={`${inputBase} font-mono ${errors.placementDate ? inputError : ''}`}
                />
                {errors.placementDate && (
                  <p role="alert" className="mt-1 text-xs text-rose-600 font-medium">
                    {errors.placementDate}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="plc-expected-join"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Expected Joining Date
                </label>
                <input
                  id="plc-expected-join"
                  type="date"
                  value={form.expectedJoiningDate}
                  onChange={(e) => updateField('expectedJoiningDate', e.target.value)}
                  className={`${inputBase} font-mono ${
                    errors.expectedJoiningDate ? inputError : ''
                  }`}
                />
                {errors.expectedJoiningDate && (
                  <p role="alert" className="mt-1 text-xs text-rose-600 font-medium">
                    {errors.expectedJoiningDate}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="plc-actual-join"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Actual Joining Date
                </label>
                <input
                  id="plc-actual-join"
                  type="date"
                  value={form.actualJoiningDate}
                  onChange={(e) => updateField('actualJoiningDate', e.target.value)}
                  className={`${inputBase} font-mono ${
                    errors.actualJoiningDate ? inputError : ''
                  }`}
                />
                {errors.actualJoiningDate && (
                  <p role="alert" className="mt-1 text-xs text-rose-600 font-medium">
                    {errors.actualJoiningDate}
                  </p>
                )}
              </div>
            </div>
          </section>

          {/* Section E: Placement Documents */}
          <section className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)] space-y-4">
            <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
                <FileText className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <h3 className="font-display text-sm sm:text-base font-semibold text-slate-900">
                  E. Placement Documents (Optional)
                </h3>
                <p className="text-xs text-slate-500">
                  Upload verified Offer Letter, Appointment Letter, or Joining Confirmation (PDF, DOC, DOCX, PNG, JPG · max 5 MB).
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-end gap-3">
              <div className="flex-1 min-w-0">
                <label
                  htmlFor="plc-doc-cat"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Document Category
                </label>
                <select
                  id="plc-doc-cat"
                  value={docCategory}
                  onChange={(e) =>
                    setDocCategory(e.target.value as PlacementDocumentCategory)
                  }
                  className={`${inputBase} cursor-pointer`}
                >
                  {DOCUMENT_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.doc,.docx,.png,.jpg,.jpeg"
                  onChange={handleFileChange}
                  className="hidden"
                  aria-label="Upload placement document file"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 min-h-[40px] rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
                >
                  <Upload className="h-3.5 w-3.5 text-[#2563EB]" aria-hidden="true" />
                  <span>Upload {docCategory}</span>
                </button>
              </div>
            </div>

            {docError && (
              <p role="alert" className="text-xs text-rose-600 font-medium">
                {docError}
              </p>
            )}

            {documents.length > 0 ? (
              <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200/80">
                {documents.map((doc) => (
                  <li
                    key={doc.id}
                    className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-xs"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-[#2563EB]">
                        <FileText className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <p className="font-semibold text-slate-900 truncate">{doc.fileName}</p>
                        <p className="text-[11px] text-slate-500">
                          <span className="font-medium text-slate-700">{doc.category}</span> ·{' '}
                          {doc.fileType} ({doc.fileSizeKb} KB) · Uploaded{' '}
                          {formatIsoDateDisplay(doc.uploadedDate)}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => setPreviewDoc(doc)}
                        aria-label={`Preview ${doc.fileName}`}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                      >
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Preview</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemoveDocument(doc.id)}
                        aria-label={`Remove ${doc.fileName}`}
                        className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-[11px] font-semibold text-rose-700 hover:bg-rose-100 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Remove</span>
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="rounded-xl border border-dashed border-slate-200 bg-slate-50/50 px-4 py-3 text-xs text-slate-500">
                No documents attached yet. You can save the placement now and upload the offer or joining confirmation later.
              </p>
            )}
          </section>

          {/* Section F: Placement Status & Verification */}
          <section className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)] space-y-4">
            <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-blue-50 text-[#2563EB]">
                <Award className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <h3 className="font-display text-sm sm:text-base font-semibold text-slate-900">
                  F. Placement Status &amp; Verification
                </h3>
                <p className="text-xs text-slate-500">
                  Keep placement confirmation status, joining progress, and verification remarks up to date.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label
                  htmlFor="plc-status"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Placement Status
                </label>
                <select
                  id="plc-status"
                  value={form.placementStatus}
                  onChange={(e) => handleStatusChange(e.target.value as PlacementStatus)}
                  className={`${inputBase} cursor-pointer`}
                >
                  {PLACEMENT_STATUS_OPTIONS.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="plc-joining-status"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Joining Status
                </label>
                <select
                  id="plc-joining-status"
                  value={form.joiningStatus}
                  onChange={(e) => updateField('joiningStatus', e.target.value as JoiningStatus)}
                  className={`${inputBase} cursor-pointer`}
                >
                  {JOINING_STATUS_OPTIONS.map((js) => (
                    <option key={js} value={js}>
                      {js}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="plc-updated-by"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Updated By
                </label>
                <input
                  id="plc-updated-by"
                  type="text"
                  readOnly
                  value="Kunal Patil (Placement Cell Admin)"
                  className={`${inputBase} bg-slate-50 text-slate-600 cursor-default`}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="plc-remarks"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Internal Remarks
                </label>
                <textarea
                  id="plc-remarks"
                  rows={3}
                  value={form.internalRemarks}
                  onChange={(e) => updateField('internalRemarks', e.target.value)}
                  placeholder="Onboarding notes, relocation updates, or bond terms..."
                  className={`w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 ${
                    errors.internalRemarks ? inputError : ''
                  }`}
                />
                {errors.internalRemarks && (
                  <p role="alert" className="mt-1 text-xs text-rose-600 font-medium">
                    {errors.internalRemarks}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="plc-verification-notes"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Verification Notes
                </label>
                <textarea
                  id="plc-verification-notes"
                  rows={3}
                  value={form.verificationNotes}
                  onChange={(e) => updateField('verificationNotes', e.target.value)}
                  placeholder="Offer letter verification method, HR confirmation email, etc."
                  className={`w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 ${
                    errors.verificationNotes ? inputError : ''
                  }`}
                />
                {errors.verificationNotes && (
                  <p role="alert" className="mt-1 text-xs text-rose-600 font-medium">
                    {errors.verificationNotes}
                  </p>
                )}
              </div>
            </div>
          </section>

          {/* Action Bar */}
          <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3 rounded-2xl border border-slate-200/90 bg-white px-5 py-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleCancelClick}
                className="inline-flex items-center justify-center min-h-[40px] rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center justify-center gap-1.5 min-h-[40px] rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                <span>Reset</span>
              </button>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => void handleSubmit(true)}
                className="inline-flex items-center justify-center gap-1.5 min-h-[40px] rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer disabled:opacity-60"
              >
                <Briefcase className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                <span>Save as Draft</span>
              </button>
              <PrimaryButton
                type="submit"
                variant="brand"
                fullWidth={false}
                isLoading={isSubmitting}
                leftIcon={
                  isEditMode ? (
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Save className="h-4 w-4" aria-hidden="true" />
                  )
                }
                className="min-h-[40px]"
              >
                {isEditMode ? 'Update Placement' : 'Save Placement'}
              </PrimaryButton>
            </div>
          </div>
        </form>
      </div>

      {/* Confirm Replace Document */}
      <ConfirmDialog
        isOpen={Boolean(pendingReplaceDoc)}
        onClose={() => setPendingReplaceDoc(null)}
        onConfirm={confirmReplaceDocument}
        title="Replace Existing Document?"
        description={
          pendingReplaceDoc
            ? `A "${pendingReplaceDoc.category}" is already attached to this placement record. Replace it with "${pendingReplaceDoc.fileName}"?`
            : ''
        }
        confirmLabel="Replace Document"
        tone="warning"
      />

      {/* Confirm Unsaved Changes */}
      <ConfirmDialog
        isOpen={discardDialogOpen}
        onClose={() => setDiscardDialogOpen(false)}
        onConfirm={() => {
          setDiscardDialogOpen(false);
          navigate('/admin/placements/students');
        }}
        title="Discard Unsaved Placement Changes?"
        description="You have unsaved placement details in this form. Leaving now will discard your changes."
        confirmLabel="Discard & Leave"
        cancelLabel="Continue Editing"
        tone="danger"
      />

      {/* Preview Uploaded Document */}
      <PlacementDocumentPreviewModal
        document={previewDoc}
        placement={
          previewDoc
            ? {
                ...(existingRecord ?? {
                  id: 'draft-preview',
                  placementCode: 'PLC-NEW',
                  studentRecordId: form.studentRecordId,
                  companyId: form.companyId,
                  academicYear: form.academicYear,
                  jobTitle: form.jobTitle || form.designation || 'Draft Placement',
                  designation: form.designation || 'Draft Placement',
                  department: form.department,
                  employmentType: form.employmentType,
                  workLocation: form.workLocation,
                  workMode: form.workMode,
                  salaryType: form.salaryType,
                  currency: form.currency,
                  offerDate: form.offerDate || PLACEMENTS_REFERENCE_DATE,
                  placementDate: form.placementDate || PLACEMENTS_REFERENCE_DATE,
                  placementStatus: form.placementStatus,
                  joiningStatus: form.joiningStatus,
                  isVerifiedPlacement: false,
                  isHistorical: false,
                  isArchived: false,
                  documents,
                  internalRemarks: form.internalRemarks,
                  verificationNotes: form.verificationNotes,
                  updatedBy: 'Kunal Patil',
                  createdDate: PLACEMENTS_REFERENCE_DATE,
                  lastUpdated: PLACEMENTS_REFERENCE_DATE,
                  history: [],
                }),
              }
            : null
        }
        studentName={selectedStudent?.fullName ?? 'Selected Student'}
        companyName={selectedCompany?.name ?? 'Selected Company'}
        onClose={() => setPreviewDoc(null)}
        onDownloaded={(fileName) =>
          setToast({ type: 'success', message: `Downloaded "${fileName}".` })
        }
      />
    </AdminLayout>
  );
}
