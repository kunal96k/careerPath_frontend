import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Bold,
  Building2,
  Eye,
  Heading2,
  List,
  Plus,
  Save,
  Send,
} from 'lucide-react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { StudentJobPreviewModal } from '../../components/admin/jobs/StudentJobPreviewModal';
import {
  ConfirmDialog,
  StudentsPageHeader,
  ToastBanner,
} from '../../components/admin/students/StudentSharedComponents';
import { PrimaryButton } from '../../components/common/PrimaryButton';
import {
  SearchableSelectField,
  type SearchableSelectOption,
} from '../../components/common/SearchableSelectField';
import { useAdminCompanies } from '../../context/AdminCompaniesContext';
import { useAdminJobs, type SaveJobPayload } from '../../context/AdminJobsContext';
import { useAuth } from '../../context/AuthContext';
import {
  JOB_CATEGORY_OPTIONS,
  JOB_EMPLOYMENT_TYPES,
  JOB_EXPERIENCE_LEVELS,
  JOB_SALARY_PERIODS,
  JOB_SALARY_TYPES,
  JOB_SALARY_VISIBILITY_OPTIONS,
  JOB_STATUS_OPTIONS,
  JOB_VISIBILITY_SCOPES,
  JOB_WORK_MODES,
  type AdminJobRecord,
  type AdminJobStatus,
  type JobEmploymentType,
  type JobExperienceLevel,
  type JobSalaryPeriod,
  type JobSalaryType,
  type JobSalaryVisibility,
  type JobVisibilityScope,
  type JobWorkMode,
} from '../../data/adminJobsMockData';
import { getTodayJobIsoDate, validateJobForm } from '../../utils/adminJobsHelpers';
import {
  customOptionsApi,
  mergeDropdownOptions,
  OTHER_OPTION_VALUE,
} from '../../utils/customOptionsApi';
import {
  filterDecimalOnly,
  filterDigitsOnly,
  validateSafeTextField,
} from '../../utils/inputSecurity';

interface JobFormState {
  title: string;
  companyId: string;
  department: string;
  category: string;
  employmentType: JobEmploymentType;
  workMode: JobWorkMode;
  openPositions: string;
  location: string;
  summary: string;
  description: string;
  responsibilitiesText: string;
  requiredSkillsText: string;
  preferredSkillsText: string;
  requiredQualifications: string;
  educationalRequirements: string;
  experienceLevel: JobExperienceLevel;
  experienceRequirements: string;
  salaryType: JobSalaryType;
  salaryMin: string;
  salaryMax: string;
  salaryPeriod: JobSalaryPeriod;
  salaryVisibility: JobSalaryVisibility;
  benefitsText: string;
  additionalCompensation: string;
  eligibleCourses: string[];
  eligibleBatches: string[];
  minimumQualification: string;
  minimumScore: string;
  maxBacklogs: string;
  additionalEligibilityInstructions: string;
  applicationStartDate: string;
  applicationDeadline: string;
  selectionProcessText: string;
  requiredDocumentsText: string;
  applicationInstructions: string;
  applicationContact: string;
  externalApplicationUrl: string;
  status: AdminJobStatus;
  featured: boolean;
  visibility: JobVisibilityScope;
  applicationsEnabled: boolean;
}

const EMPTY_FORM: JobFormState = {
  title: '',
  companyId: '',
  department: '',
  category: JOB_CATEGORY_OPTIONS[0],
  employmentType: 'Full-Time',
  workMode: 'Hybrid',
  openPositions: '5',
  location: '',
  summary: '',
  description: '',
  responsibilitiesText: '',
  requiredSkillsText: '',
  preferredSkillsText: '',
  requiredQualifications: 'B.E. / B.Tech / MCA',
  educationalRequirements: '',
  experienceLevel: 'Fresher',
  experienceRequirements: '',
  salaryType: 'Annual CTC',
  salaryMin: '',
  salaryMax: '',
  salaryPeriod: 'Per Annum (LPA)',
  salaryVisibility: 'Show Salary',
  benefitsText: '',
  additionalCompensation: '',
  eligibleCourses: [],
  eligibleBatches: [],
  minimumQualification: 'B.E. / B.Tech / MCA',
  minimumScore: '',
  maxBacklogs: '',
  additionalEligibilityInstructions: '',
  applicationStartDate: getTodayJobIsoDate(),
  applicationDeadline: '',
  selectionProcessText: 'Online Assessment\nTechnical Interview\nHR Discussion',
  requiredDocumentsText: 'Updated PDF Resume, Latest Marksheet',
  applicationInstructions: '',
  applicationContact: '',
  externalApplicationUrl: '',
  status: 'Published',
  featured: false,
  visibility: 'All Eligible Students',
  applicationsEnabled: true,
};

function jobToFormState(job: AdminJobRecord): JobFormState {
  return {
    title: job.title,
    companyId: job.companyId,
    department: job.department,
    category: job.category || JOB_CATEGORY_OPTIONS[0],
    employmentType: job.employmentType,
    workMode: job.workMode,
    openPositions: String(job.openPositions),
    location: job.location,
    summary: job.summary,
    description: job.description,
    responsibilitiesText: job.responsibilities.join('\n'),
    requiredSkillsText: job.requiredSkills.join(', '),
    preferredSkillsText: job.preferredSkills.join(', '),
    requiredQualifications: job.requiredQualifications,
    educationalRequirements: job.educationalRequirements,
    experienceLevel: job.experienceLevel,
    experienceRequirements: job.experienceRequirements,
    salaryType: job.salaryType,
    salaryMin: job.salaryMin,
    salaryMax: job.salaryMax,
    salaryPeriod: job.salaryPeriod,
    salaryVisibility: job.salaryVisibility,
    benefitsText: job.benefits.join(', '),
    additionalCompensation: job.additionalCompensation,
    eligibleCourses: [...job.eligibleCourses],
    eligibleBatches: [...job.eligibleBatches],
    minimumQualification: job.minimumQualification,
    minimumScore: job.minimumScore,
    maxBacklogs: job.maxBacklogs,
    additionalEligibilityInstructions: job.additionalEligibilityInstructions,
    applicationStartDate: job.applicationStartDate,
    applicationDeadline: job.applicationDeadline,
    selectionProcessText: job.selectionProcess.join('\n'),
    requiredDocumentsText: job.requiredDocuments.join(', '),
    applicationInstructions: job.applicationInstructions,
    applicationContact: job.applicationContact,
    externalApplicationUrl: job.externalApplicationUrl,
    status: job.status,
    featured: job.featured,
    visibility: job.visibility,
    applicationsEnabled: job.applicationsEnabled,
  };
}

function splitCommaList(val: string): string[] {
  return val
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

function splitLinesList(val: string): string[] {
  return val
    .split('\n')
    .map((s) => s.replace(/^[-•*]\s*/, '').trim())
    .filter(Boolean);
}

export function AdminCreateJob() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const editJobId = searchParams.get('edit');
  const { companies } = useAdminCompanies();
  const { getJobById, createJob, updateJob } = useAdminJobs();
  const { authenticatedUser, adminToken } = useAuth();

  const existingJob = useMemo(
    () => (editJobId ? getJobById(editJobId) : undefined),
    [editJobId, getJobById]
  );
  const isEditMode = Boolean(existingJob);

  const [form, setForm] = useState<JobFormState>(() =>
    existingJob ? jobToFormState(existingJob) : EMPTY_FORM
  );
  const [customCategory, setCustomCategory] = useState('');
  const [savedDbCategories, setSavedDbCategories] = useState<string[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isDirty, setIsDirty] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showLeaveConfirm, setShowLeaveConfirm] = useState(false);
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [toast, setToast] = useState<{ type: 'success' | 'error' | 'info'; message: string } | null>(
    null
  );

  const descriptionRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    if (!adminToken) return;
    let cancelled = false;
    void customOptionsApi
      .listOptions(adminToken, 'JOB_CATEGORY')
      .then((res) => {
        if (!cancelled && Array.isArray(res.options)) {
          setSavedDbCategories(res.options);
        }
      })
      .catch(() => {
        // Keep default categories if endpoint is unavailable.
      });
    return () => {
      cancelled = true;
    };
  }, [adminToken]);

  const categoryOptions = useMemo(
    () =>
      mergeDropdownOptions(
        JOB_CATEGORY_OPTIONS,
        savedDbCategories,
        existingJob?.category ? [existingJob.category] : []
      ),
    [savedDbCategories, existingJob?.category]
  );

  const companyOptions: SearchableSelectOption[] = useMemo(
    () =>
      companies.map((c) => ({
        value: c.id,
        label: c.address.city ? `${c.name} (${c.address.city})` : c.name,
        searchText: `${c.name} ${c.address.city} ${c.address.state}`,
      })),
    [companies]
  );

  useEffect(() => {
    setCustomCategory('');
    if (existingJob) {
      setForm(jobToFormState(existingJob));
      setErrors({});
      setIsDirty(false);
    } else if (!editJobId) {
      setForm(EMPTY_FORM);
      setErrors({});
      setIsDirty(false);
    }
  }, [existingJob, editJobId]);

  const selectedCompany = useMemo(
    () => companies.find((c) => c.id === form.companyId),
    [companies, form.companyId]
  );

  const updateField = <K extends keyof JobFormState>(key: K, value: JobFormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setIsDirty(true);
    if (errors[key]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  };

  const applyDescriptionSnippet = (kind: 'heading' | 'bullet' | 'bold') => {
    const el = descriptionRef.current;
    const current = form.description;
    if (!el) {
      const snippet =
        kind === 'heading'
          ? '\nRole Overview:\n'
          : kind === 'bullet'
            ? '\n- '
            : ' **Key Highlight** ';
      updateField('description', `${current}${snippet}`);
      return;
    }
    const start = el.selectionStart ?? current.length;
    const end = el.selectionEnd ?? current.length;
    const selected = current.slice(start, end);
    let inserted = '';
    if (kind === 'heading') {
      inserted = `\n${selected || 'Section Heading'}:\n`;
    } else if (kind === 'bullet') {
      inserted = `\n- ${selected || 'Responsibility or highlight'}`;
    } else {
      inserted = `**${selected || 'Key requirement'}**`;
    }
    const nextValue = `${current.slice(0, start)}${inserted}${current.slice(end)}`;
    updateField('description', nextValue);
  };

  const buildPayload = (statusOverride?: AdminJobStatus, resolvedCategory?: string): SaveJobPayload => {
    const finalStatus = statusOverride ?? form.status;
    const effectiveCategory =
      resolvedCategory ??
      (form.category === OTHER_OPTION_VALUE ? customCategory.trim() : form.category);
    return {
      title: form.title,
      companyId: form.companyId,
      department: form.department,
      category: effectiveCategory,
      employmentType: form.employmentType,
      workMode: form.workMode,
      openPositions: Math.max(1, Number(form.openPositions) || 1),
      location: form.location,
      summary: form.summary,
      description: form.description,
      responsibilities: splitLinesList(form.responsibilitiesText),
      requiredSkills: splitCommaList(form.requiredSkillsText),
      preferredSkills: splitCommaList(form.preferredSkillsText),
      requiredQualifications: form.requiredQualifications,
      educationalRequirements: form.educationalRequirements,
      experienceLevel: form.experienceLevel,
      experienceRequirements: form.experienceRequirements,
      salaryType: form.salaryType,
      salaryMin: form.salaryMin,
      salaryMax: form.salaryMax,
      salaryPeriod: form.salaryPeriod,
      salaryVisibility: form.salaryVisibility,
      benefits: splitCommaList(form.benefitsText),
      additionalCompensation: form.additionalCompensation,
      eligibleCourses: form.eligibleCourses,
      eligibleBatches: form.eligibleBatches,
      minimumQualification: form.minimumQualification,
      minimumScore: form.minimumScore,
      maxBacklogs: form.maxBacklogs,
      additionalEligibilityInstructions: form.additionalEligibilityInstructions,
      applicationStartDate: form.applicationStartDate,
      applicationDeadline: form.applicationDeadline,
      selectionProcess: splitLinesList(form.selectionProcessText),
      requiredDocuments: splitCommaList(form.requiredDocumentsText),
      applicationInstructions: form.applicationInstructions,
      applicationContact: form.applicationContact,
      externalApplicationUrl: form.externalApplicationUrl,
      status: finalStatus,
      featured: form.featured,
      visibility: form.visibility,
      applicationsEnabled:
        finalStatus === 'Published' ? form.applicationsEnabled : false,
    };
  };

  const previewRecord: AdminJobRecord = useMemo(() => {
    const payload = buildPayload();
    const todayIso = getTodayJobIsoDate();
    const actor =
      authenticatedUser?.fullName?.trim() || authenticatedUser?.email || 'Placement Cell Admin';
    return {
      ...payload,
      id: existingJob?.id ?? 'preview-draft',
      jobCode: existingJob?.jobCode ?? 'TK-JOB-PREVIEW',
      archived: false,
      applicationsCount: existingJob?.applicationsCount ?? 0,
      createdDate: existingJob?.createdDate ?? todayIso,
      lastUpdated: todayIso,
      publishedDate: payload.status === 'Published' ? todayIso : '',
      createdBy: existingJob?.createdBy ?? actor,
    };
  }, [form, existingJob, authenticatedUser]);

  const handleSubmit = async (mode: 'draft' | 'publish') => {
    if (isSubmitting) return;
    const isDraft = mode === 'draft';
    const isCustomCategory = form.category === OTHER_OPTION_VALUE;
    const effectiveCategory = isCustomCategory ? customCategory.trim() : form.category;

    const validationErrors = validateJobForm(
      {
        title: form.title,
        companyId: form.companyId,
        openPositions: form.openPositions,
        location: form.location,
        summary: form.summary,
        description: form.description,
        salaryVisibility: form.salaryVisibility,
        salaryMin: form.salaryMin,
        salaryMax: form.salaryMax,
        salaryPeriod: form.salaryPeriod,
        eligibleCourses: form.eligibleCourses,
        eligibleBatches: form.eligibleBatches,
        minimumQualification: form.minimumQualification,
        applicationStartDate: form.applicationStartDate,
        applicationDeadline: form.applicationDeadline,
        externalApplicationUrl: form.externalApplicationUrl,
      },
      { isDraft }
    );

    if (isCustomCategory) {
      const catErr = validateSafeTextField(effectiveCategory, {
        label: 'Custom job category',
        required: true,
        minLength: 2,
        maxLength: 120,
      });
      if (catErr) {
        validationErrors.category = catErr;
      }
    }

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setToast({
        type: 'error',
        message: 'Please correct the highlighted fields before continuing.',
      });
      return;
    }

    const targetStatus: AdminJobStatus = isDraft
      ? 'Draft'
      : form.status === 'Draft'
        ? 'Published'
        : form.status;
    const payload = buildPayload(targetStatus, effectiveCategory);

    setIsSubmitting(true);
    try {
      if (isCustomCategory && effectiveCategory && adminToken) {
        try {
          const savedOpts = await customOptionsApi.saveOption(
            adminToken,
            'JOB_CATEGORY',
            effectiveCategory
          );
          if (Array.isArray(savedOpts.options)) {
            setSavedDbCategories(savedOpts.options);
          }
        } catch {
          // Continue saving job posting even if custom option sync fails transiently.
        }
      }
      if (isEditMode && existingJob) {
        await updateJob(existingJob.id, payload);
        setIsDirty(false);
        setToast({
          type: 'success',
          message: isDraft
            ? `Saved "${payload.title}" as Draft.`
            : `Updated "${payload.title}" successfully.`,
        });
        window.setTimeout(() => {
          navigate(targetStatus === 'Published' ? '/admin/jobs/active' : '/admin/jobs');
        }, 450);
      } else {
        const created = await createJob(payload);
        setIsDirty(false);
        setToast({
          type: 'success',
          message: isDraft
            ? `Saved "${created.title}" (${created.jobCode}) as Draft.`
            : `Published "${created.title}" (${created.jobCode}) to eligible students.`,
        });
        window.setTimeout(() => {
          navigate(targetStatus === 'Published' ? '/admin/jobs/active' : '/admin/jobs');
        }, 450);
      }
    } catch (err) {
      setToast({
        type: 'error',
        message: err instanceof Error ? err.message : 'Unable to save job posting.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancelClick = () => {
    if (isDirty) {
      setShowLeaveConfirm(true);
    } else {
      navigate('/admin/jobs');
    }
  };

  const inputBaseClass = (hasError?: boolean) =>
    `w-full min-h-[40px] rounded-xl border bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
      hasError
        ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/20'
        : 'border-slate-200 focus:border-[#2563EB] focus:ring-[#2563EB]/20'
    }`;

  return (
    <AdminLayout pageTitle={isEditMode ? 'Edit Job Posting' : 'Create Job'}>
      <div className="space-y-5">
        <StudentsPageHeader
          title={isEditMode ? `Edit Job — ${existingJob?.title}` : 'Create New Job Posting'}
          description="Complete the job overview, description, compensation, student eligibility criteria, and publishing controls below."
          actions={
            <>
              <button
                type="button"
                onClick={handleCancelClick}
                className="inline-flex items-center gap-1.5 min-h-[40px] rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Back to All Jobs</span>
              </button>
              <button
                type="button"
                onClick={() => setShowPreviewModal(true)}
                className="inline-flex items-center gap-1.5 min-h-[40px] rounded-xl border border-blue-200 bg-blue-50/70 px-3.5 py-2 text-xs font-semibold text-[#2563EB] hover:bg-blue-100/70 cursor-pointer"
              >
                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Preview Job</span>
              </button>
            </>
          }
        />

        <ToastBanner toast={toast} onDismiss={() => setToast(null)} />

        {Object.keys(errors).length > 0 && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800"
          >
            <AlertCircle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <p className="font-semibold">
                {Object.keys(errors).length} validation{' '}
                {Object.keys(errors).length === 1 ? 'issue needs' : 'issues need'} attention:
              </p>
              <ul className="mt-1 list-disc pl-4 space-y-0.5">
                {Object.entries(errors).map(([key, msg]) => (
                  <li key={key}>{msg}</li>
                ))}
              </ul>
            </div>
          </div>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSubmit('publish');
          }}
          noValidate
          className="space-y-5"
        >
          {/* Section A: Basic Job Information */}
          <section className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)] space-y-4">
            <div className="border-b border-slate-100 pb-3">
              <h3 className="font-display text-base font-bold text-slate-900">
                A. Basic Job Information
              </h3>
              <p className="mt-0.5 text-xs text-slate-500">
                Core role identity, partner company selection, work mode, and opening count.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="md:col-span-2 lg:col-span-2">
                <label htmlFor="job-title" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Job Title <span className="text-rose-600">*</span>
                </label>
                <input
                  id="job-title"
                  type="text"
                  value={form.title}
                  onChange={(e) => updateField('title', e.target.value)}
                  placeholder="e.g. Associate Full-Stack Engineer"
                  aria-invalid={Boolean(errors.title)}
                  className={inputBaseClass(Boolean(errors.title))}
                />
                {errors.title && <p className="mt-1 text-xs text-rose-600">{errors.title}</p>}
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="job-company" className="block text-xs font-semibold text-slate-700">
                    Company <span className="text-rose-600">*</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => navigate('/admin/companies/add')}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#2563EB] hover:underline cursor-pointer"
                  >
                    <Building2 className="h-3 w-3" aria-hidden="true" />
                    <span>Add Company</span>
                  </button>
                </div>
                <SearchableSelectField
                  id="job-company"
                  value={form.companyId}
                  onChange={(nextCompanyId) => {
                    const comp = companies.find((c) => c.id === nextCompanyId);
                    updateField('companyId', nextCompanyId);
                    if (comp && !form.location.trim()) {
                      updateField(
                        'location',
                        [comp.address.city, comp.address.state].filter(Boolean).join(', ')
                      );
                    }
                  }}
                  options={companyOptions}
                  placeholder="Search partner company by name or city..."
                  emptyStateMessage="Data does not exist"
                  emptyDbHint="No partner companies found in database yet."
                  invalid={Boolean(errors.companyId)}
                  ariaLabel="Company"
                />
                {errors.companyId && (
                  <p className="mt-1 text-xs text-rose-600">{errors.companyId}</p>
                )}
              </div>

              <div>
                <label htmlFor="job-department" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Department / Function
                </label>
                <input
                  id="job-department"
                  type="text"
                  value={form.department}
                  onChange={(e) => updateField('department', e.target.value)}
                  placeholder="e.g. Platform Engineering"
                  className={inputBaseClass()}
                />
              </div>

              <div>
                <label htmlFor="job-category" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Job Category
                </label>
                <select
                  id="job-category"
                  value={form.category}
                  onChange={(e) => {
                    const nextVal = e.target.value;
                    updateField('category', nextVal);
                    if (nextVal !== OTHER_OPTION_VALUE) {
                      setCustomCategory('');
                    }
                  }}
                  className={`${inputBaseClass(Boolean(errors.category))} cursor-pointer`}
                >
                  {categoryOptions.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                  <option value={OTHER_OPTION_VALUE}>Other (Add Custom Job Category)</option>
                </select>
                {form.category === OTHER_OPTION_VALUE && (
                  <div className="mt-2 space-y-1">
                    <input
                      id="job-custom-category"
                      type="text"
                      maxLength={120}
                      value={customCategory}
                      onChange={(e) => {
                        setCustomCategory(e.target.value);
                        setIsDirty(true);
                        if (errors.category) {
                          setErrors((prev) => {
                            const next = { ...prev };
                            delete next.category;
                            return next;
                          });
                        }
                      }}
                      placeholder="Enter custom job category (e.g., Embedded Systems & IoT)"
                      aria-label="Custom job category"
                      aria-invalid={Boolean(errors.category)}
                      className={inputBaseClass(Boolean(errors.category))}
                    />
                    <p className="text-[11px] text-slate-500">
                      Added custom job categories are saved in the database and appear in this dropdown next time.
                    </p>
                  </div>
                )}
                {errors.category && <p className="mt-1 text-xs text-rose-600">{errors.category}</p>}
              </div>

              <div>
                <label htmlFor="job-location" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Job Location <span className="text-rose-600">*</span>
                </label>
                <input
                  id="job-location"
                  type="text"
                  value={form.location}
                  onChange={(e) => updateField('location', e.target.value)}
                  placeholder="e.g. Pune, MH"
                  aria-invalid={Boolean(errors.location)}
                  className={inputBaseClass(Boolean(errors.location))}
                />
                {errors.location && <p className="mt-1 text-xs text-rose-600">{errors.location}</p>}
              </div>

              <div>
                <label htmlFor="job-type" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Employment Type
                </label>
                <select
                  id="job-type"
                  value={form.employmentType}
                  onChange={(e) =>
                    updateField('employmentType', e.target.value as JobEmploymentType)
                  }
                  className={`${inputBaseClass()} cursor-pointer`}
                >
                  {JOB_EMPLOYMENT_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="job-mode" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Work Mode
                </label>
                <select
                  id="job-mode"
                  value={form.workMode}
                  onChange={(e) => updateField('workMode', e.target.value as JobWorkMode)}
                  className={`${inputBaseClass()} cursor-pointer`}
                >
                  {JOB_WORK_MODES.map((mode) => (
                    <option key={mode} value={mode}>
                      {mode}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="job-openings" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Number of Open Positions <span className="text-rose-600">*</span>
                </label>
                <input
                  id="job-openings"
                  type="text"
                  inputMode="numeric"
                  value={form.openPositions}
                  onChange={(e) => updateField('openPositions', filterDigitsOnly(e.target.value, 3))}
                  placeholder="e.g. 8"
                  aria-invalid={Boolean(errors.openPositions)}
                  className={`${inputBaseClass(Boolean(errors.openPositions))} font-mono tabular-nums`}
                />
                {errors.openPositions && (
                  <p className="mt-1 text-xs text-rose-600">{errors.openPositions}</p>
                )}
              </div>
            </div>
          </section>

          {/* Section B: Job Description */}
          <section className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)] space-y-4">
            <div className="border-b border-slate-100 pb-3">
              <h3 className="font-display text-base font-bold text-slate-900">
                B. Job Description &amp; Requirements
              </h3>
              <p className="mt-0.5 text-xs text-slate-500">
                Provide a crisp role summary, detailed responsibilities, technical skills, and experience expectations.
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <label htmlFor="job-summary" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Job Summary <span className="text-rose-600">*</span>
                </label>
                <textarea
                  id="job-summary"
                  rows={2}
                  value={form.summary}
                  onChange={(e) => updateField('summary', e.target.value)}
                  placeholder="Short 1–2 sentence overview shown on job cards and previews..."
                  aria-invalid={Boolean(errors.summary)}
                  className={inputBaseClass(Boolean(errors.summary))}
                />
                {errors.summary && <p className="mt-1 text-xs text-rose-600">{errors.summary}</p>}
              </div>

              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                  <label htmlFor="job-description" className="block text-xs font-semibold text-slate-700">
                    Detailed Job Description <span className="text-rose-600">*</span>
                  </label>
                  <div className="flex items-center gap-1" role="toolbar" aria-label="Description formatting">
                    <button
                      type="button"
                      onClick={() => applyDescriptionSnippet('heading')}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-100 cursor-pointer"
                    >
                      <Heading2 className="h-3 w-3" aria-hidden="true" />
                      <span>Heading</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => applyDescriptionSnippet('bullet')}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-100 cursor-pointer"
                    >
                      <List className="h-3 w-3" aria-hidden="true" />
                      <span>Bullet</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => applyDescriptionSnippet('bold')}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-100 cursor-pointer"
                    >
                      <Bold className="h-3 w-3" aria-hidden="true" />
                      <span>Highlight</span>
                    </button>
                  </div>
                </div>
                <textarea
                  ref={descriptionRef}
                  id="job-description"
                  rows={4}
                  value={form.description}
                  onChange={(e) => updateField('description', e.target.value)}
                  placeholder="Describe the engineering team, day-to-day scope, onboarding mentorship, and growth path..."
                  aria-invalid={Boolean(errors.description)}
                  className={inputBaseClass(Boolean(errors.description))}
                />
                {errors.description && (
                  <p className="mt-1 text-xs text-rose-600">{errors.description}</p>
                )}
              </div>

              <div>
                <label htmlFor="job-responsibilities" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Key Responsibilities (one per line)
                </label>
                <textarea
                  id="job-responsibilities"
                  rows={3}
                  value={form.responsibilitiesText}
                  onChange={(e) => updateField('responsibilitiesText', e.target.value)}
                  placeholder={'Build REST APIs using Node.js and Express\nCollaborate with designers to ship responsive React views'}
                  className={inputBaseClass()}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="job-req-skills" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Required Skills (comma-separated)
                  </label>
                  <input
                    id="job-req-skills"
                    type="text"
                    value={form.requiredSkillsText}
                    onChange={(e) => updateField('requiredSkillsText', e.target.value)}
                    placeholder="React, TypeScript, Node.js, SQL, Git"
                    className={inputBaseClass()}
                  />
                </div>

                <div>
                  <label htmlFor="job-pref-skills" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Preferred Skills (comma-separated)
                  </label>
                  <input
                    id="job-pref-skills"
                    type="text"
                    value={form.preferredSkillsText}
                    onChange={(e) => updateField('preferredSkillsText', e.target.value)}
                    placeholder="Docker, AWS, GraphQL"
                    className={inputBaseClass()}
                  />
                </div>

                <div>
                  <label htmlFor="job-req-qual" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Required Qualifications
                  </label>
                  <input
                    id="job-req-qual"
                    type="text"
                    value={form.requiredQualifications}
                    onChange={(e) => updateField('requiredQualifications', e.target.value)}
                    placeholder="B.E. / B.Tech / MCA / B.Sc. CS"
                    className={inputBaseClass()}
                  />
                </div>

                <div>
                  <label htmlFor="job-edu-req" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Educational Requirements
                  </label>
                  <input
                    id="job-edu-req"
                    type="text"
                    value={form.educationalRequirements}
                    onChange={(e) => updateField('educationalRequirements', e.target.value)}
                    placeholder="e.g. 2025/2026 Computer Science or IT graduates"
                    className={inputBaseClass()}
                  />
                </div>

                <div>
                  <label htmlFor="job-exp-level" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Experience Level
                  </label>
                  <select
                    id="job-exp-level"
                    value={form.experienceLevel}
                    onChange={(e) =>
                      updateField('experienceLevel', e.target.value as JobExperienceLevel)
                    }
                    className={`${inputBaseClass()} cursor-pointer`}
                  >
                    {JOB_EXPERIENCE_LEVELS.map((lvl) => (
                      <option key={lvl} value={lvl}>
                        {lvl}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="job-exp-req" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Experience Details
                  </label>
                  <input
                    id="job-exp-req"
                    type="text"
                    value={form.experienceRequirements}
                    onChange={(e) => updateField('experienceRequirements', e.target.value)}
                    placeholder="e.g. Freshers with deployed capstone project"
                    className={inputBaseClass()}
                  />
                </div>
              </div>
            </div>
          </section>

          {/* Section C: Salary and Benefits */}
          <section className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)] space-y-4">
            <div className="border-b border-slate-100 pb-3">
              <h3 className="font-display text-base font-bold text-slate-900">
                C. Salary &amp; Benefits
              </h3>
              <p className="mt-0.5 text-xs text-slate-500">
                Configure CTC or stipend range, student visibility rules, and additional benefits.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label htmlFor="job-salary-type" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Salary Type
                </label>
                <select
                  id="job-salary-type"
                  value={form.salaryType}
                  onChange={(e) => {
                    const nextType = e.target.value as JobSalaryType;
                    updateField('salaryType', nextType);
                    updateField(
                      'salaryPeriod',
                      nextType === 'Monthly Stipend' ? 'Per Month (INR)' : 'Per Annum (LPA)'
                    );
                  }}
                  className={`${inputBaseClass()} cursor-pointer`}
                >
                  {JOB_SALARY_TYPES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="job-salary-period" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Salary Period
                </label>
                <select
                  id="job-salary-period"
                  value={form.salaryPeriod}
                  onChange={(e) => updateField('salaryPeriod', e.target.value as JobSalaryPeriod)}
                  className={`${inputBaseClass()} cursor-pointer`}
                >
                  {JOB_SALARY_PERIODS.map((sp) => (
                    <option key={sp} value={sp}>
                      {sp}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="job-salary-min" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Minimum ({form.salaryPeriod === 'Per Month (INR)' ? 'INR' : 'LPA'})
                </label>
                <input
                  id="job-salary-min"
                  type="text"
                  inputMode="decimal"
                  value={form.salaryMin}
                  onChange={(e) => updateField('salaryMin', filterDecimalOnly(e.target.value))}
                  placeholder={form.salaryPeriod === 'Per Month (INR)' ? '30000' : '6.0'}
                  aria-invalid={Boolean(errors.salaryMin)}
                  className={`${inputBaseClass(Boolean(errors.salaryMin))} font-mono tabular-nums`}
                />
                {errors.salaryMin && (
                  <p className="mt-1 text-xs text-rose-600">{errors.salaryMin}</p>
                )}
              </div>

              <div>
                <label htmlFor="job-salary-max" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Maximum ({form.salaryPeriod === 'Per Month (INR)' ? 'INR' : 'LPA'})
                </label>
                <input
                  id="job-salary-max"
                  type="text"
                  inputMode="decimal"
                  value={form.salaryMax}
                  onChange={(e) => updateField('salaryMax', filterDecimalOnly(e.target.value))}
                  placeholder={form.salaryPeriod === 'Per Month (INR)' ? '40000' : '8.0'}
                  aria-invalid={Boolean(errors.salaryMax)}
                  className={`${inputBaseClass(Boolean(errors.salaryMax))} font-mono tabular-nums`}
                />
                {errors.salaryMax && (
                  <p className="mt-1 text-xs text-rose-600">{errors.salaryMax}</p>
                )}
              </div>

              <div>
                <label htmlFor="job-salary-vis" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Salary Visibility
                </label>
                <select
                  id="job-salary-vis"
                  value={form.salaryVisibility}
                  onChange={(e) =>
                    updateField('salaryVisibility', e.target.value as JobSalaryVisibility)
                  }
                  className={`${inputBaseClass()} cursor-pointer`}
                >
                  {JOB_SALARY_VISIBILITY_OPTIONS.map((vis) => (
                    <option key={vis} value={vis}>
                      {vis}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="job-benefits" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Benefits &amp; Perks (comma-separated)
                </label>
                <input
                  id="job-benefits"
                  type="text"
                  value={form.benefitsText}
                  onChange={(e) => updateField('benefitsText', e.target.value)}
                  placeholder="Health Insurance, Hybrid Allowance, Learning Budget"
                  className={inputBaseClass()}
                />
              </div>

              <div className="md:col-span-2">
                <label htmlFor="job-add-comp" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Additional Compensation Notes
                </label>
                <input
                  id="job-add-comp"
                  type="text"
                  value={form.additionalCompensation}
                  onChange={(e) => updateField('additionalCompensation', e.target.value)}
                  placeholder="e.g. Performance bonus up to 10% + relocation allowance"
                  className={inputBaseClass()}
                />
              </div>
            </div>
          </section>

          {/* Section D: Eligibility Criteria */}
          <section className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)] space-y-4">
            <div className="border-b border-slate-100 pb-3">
              <h3 className="font-display text-base font-bold text-slate-900">
                D. Student Eligibility Criteria
              </h3>
              <p className="mt-0.5 text-xs text-slate-500">
                Set academic qualification and optional minimum score criteria. Student visibility is managed through Admin assignments.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="job-min-qual" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Minimum Qualification <span className="text-rose-600">*</span>
                </label>
                <input
                  id="job-min-qual"
                  type="text"
                  value={form.minimumQualification}
                  onChange={(e) => updateField('minimumQualification', e.target.value)}
                  placeholder="B.E. / B.Tech / MCA"
                  aria-invalid={Boolean(errors.minimumQualification)}
                  className={inputBaseClass(Boolean(errors.minimumQualification))}
                />
                {errors.minimumQualification && (
                  <p className="mt-1 text-xs text-rose-600">{errors.minimumQualification}</p>
                )}
              </div>

              <div>
                <label htmlFor="job-min-score" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Minimum Percentage / CGPA
                </label>
                <input
                  id="job-min-score"
                  type="text"
                  value={form.minimumScore}
                  onChange={(e) => updateField('minimumScore', e.target.value)}
                  className={inputBaseClass()}
                />
              </div>

              <div className="md:col-span-2">
                <label htmlFor="job-elig-notes" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Additional Eligibility Instructions
                </label>
                <input
                  id="job-elig-notes"
                  type="text"
                  value={form.additionalEligibilityInstructions}
                  onChange={(e) =>
                    updateField('additionalEligibilityInstructions', e.target.value)
                  }
                  placeholder="e.g. Verified CareerPath resume and GitHub portfolio mandatory."
                  className={inputBaseClass()}
                />
              </div>
            </div>
          </section>

          {/* Section E: Application Details */}
          <section className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)] space-y-4">
            <div className="border-b border-slate-100 pb-3">
              <h3 className="font-display text-base font-bold text-slate-900">
                E. Application Details &amp; Schedule
              </h3>
              <p className="mt-0.5 text-xs text-slate-500">
                Define application window dates, selection stages, required documents, and coordinator contact.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label htmlFor="job-start-date" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Application Start Date <span className="text-rose-600">*</span>
                </label>
                <input
                  id="job-start-date"
                  type="date"
                  value={form.applicationStartDate}
                  onChange={(e) => updateField('applicationStartDate', e.target.value)}
                  aria-invalid={Boolean(errors.applicationStartDate)}
                  className={`${inputBaseClass(Boolean(errors.applicationStartDate))} font-mono`}
                />
                {errors.applicationStartDate && (
                  <p className="mt-1 text-xs text-rose-600">{errors.applicationStartDate}</p>
                )}
              </div>

              <div>
                <label htmlFor="job-deadline" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Application Deadline <span className="text-rose-600">*</span>
                </label>
                <input
                  id="job-deadline"
                  type="date"
                  value={form.applicationDeadline}
                  onChange={(e) => updateField('applicationDeadline', e.target.value)}
                  aria-invalid={Boolean(errors.applicationDeadline)}
                  className={`${inputBaseClass(Boolean(errors.applicationDeadline))} font-mono`}
                />
                {errors.applicationDeadline && (
                  <p className="mt-1 text-xs text-rose-600">{errors.applicationDeadline}</p>
                )}
              </div>

              <div>
                <label htmlFor="job-contact" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Application Contact Email / Person
                </label>
                <input
                  id="job-contact"
                  type="text"
                  value={form.applicationContact}
                  onChange={(e) => updateField('applicationContact', e.target.value)}
                  placeholder="Enter contact email address"
                  className={inputBaseClass()}
                />
              </div>

              <div>
                <label htmlFor="job-selection" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Selection Process Stages (one per line)
                </label>
                <textarea
                  id="job-selection"
                  rows={3}
                  value={form.selectionProcessText}
                  onChange={(e) => updateField('selectionProcessText', e.target.value)}
                  className={inputBaseClass()}
                />
              </div>

              <div>
                <label htmlFor="job-docs" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Required Documents (comma-separated)
                </label>
                <textarea
                  id="job-docs"
                  rows={3}
                  value={form.requiredDocumentsText}
                  onChange={(e) => updateField('requiredDocumentsText', e.target.value)}
                  className={inputBaseClass()}
                />
              </div>

              <div className="space-y-3">
                <div>
                  <label htmlFor="job-external-url" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    External Application Link (Optional)
                  </label>
                  <input
                    id="job-external-url"
                    type="url"
                    value={form.externalApplicationUrl}
                    onChange={(e) => updateField('externalApplicationUrl', e.target.value)}
                    placeholder="Enter application URL"
                    aria-invalid={Boolean(errors.externalApplicationUrl)}
                    className={inputBaseClass(Boolean(errors.externalApplicationUrl))}
                  />
                  {errors.externalApplicationUrl && (
                    <p className="mt-1 text-xs text-rose-600">{errors.externalApplicationUrl}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="job-instructions" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Application Instructions
                  </label>
                  <input
                    id="job-instructions"
                    type="text"
                    value={form.applicationInstructions}
                    onChange={(e) => updateField('applicationInstructions', e.target.value)}
                    placeholder="Ensure latest resume PDF is verified before applying."
                    className={inputBaseClass()}
                  />
                </div>
              </div>
            </div>
          </section>

          {/* Section F: Publishing Settings */}
          <section className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)] space-y-4">
            <div className="border-b border-slate-100 pb-3">
              <h3 className="font-display text-base font-bold text-slate-900">
                F. Publishing Settings
              </h3>
              <p className="mt-0.5 text-xs text-slate-500">
                Control job visibility scope, featured highlighting, and application intake state.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-start">
              <div>
                <label htmlFor="job-status" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Job Status
                </label>
                <select
                  id="job-status"
                  value={form.status}
                  onChange={(e) => updateField('status', e.target.value as AdminJobStatus)}
                  className={`${inputBaseClass()} cursor-pointer`}
                >
                  {JOB_STATUS_OPTIONS.filter((s) => s !== 'Expired').map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="job-visibility" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Student Visibility Scope
                </label>
                <select
                  id="job-visibility"
                  value={form.visibility}
                  onChange={(e) => updateField('visibility', e.target.value as JobVisibilityScope)}
                  className={`${inputBaseClass()} cursor-pointer`}
                >
                  {JOB_VISIBILITY_SCOPES.map((scope) => (
                    <option key={scope} value={scope}>
                      {scope}
                    </option>
                  ))}
                </select>
              </div>

              <label className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50/70 p-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.featured}
                  onChange={(e) => updateField('featured', e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#2563EB] focus:ring-[#2563EB]"
                />
                <span className="text-xs">
                  <strong className="block text-slate-900">Featured Job</strong>
                  <span className="text-slate-500">Pin near the top of student job feeds.</span>
                </span>
              </label>

              <label className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50/70 p-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.applicationsEnabled}
                  onChange={(e) => updateField('applicationsEnabled', e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#2563EB] focus:ring-[#2563EB]"
                />
                <span className="text-xs">
                  <strong className="block text-slate-900">Enable Applications</strong>
                  <span className="text-slate-500">Allow eligible students to apply immediately.</span>
                </span>
              </label>
            </div>
          </section>

          {/* Sticky / Clear Form Action Footer */}
          <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3 rounded-2xl border border-slate-200/90 bg-white px-5 py-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
            <button
              type="button"
              onClick={handleCancelClick}
              className="inline-flex items-center justify-center min-h-[42px] rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>

            <div className="flex flex-wrap items-center justify-end gap-2.5">
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => void handleSubmit('draft')}
                className="inline-flex items-center justify-center gap-1.5 min-h-[42px] rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-60 cursor-pointer"
              >
                <Save className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{isSubmitting ? 'Saving...' : 'Save as Draft'}</span>
              </button>
              <button
                type="button"
                onClick={() => setShowPreviewModal(true)}
                className="inline-flex items-center justify-center gap-1.5 min-h-[42px] rounded-xl border border-blue-200 bg-blue-50 px-4 py-2 text-xs font-semibold text-[#2563EB] hover:bg-blue-100 cursor-pointer"
              >
                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Preview Job</span>
              </button>
              <PrimaryButton
                type="submit"
                variant="brand"
                fullWidth={false}
                isLoading={isSubmitting}
                leftIcon={
                  isEditMode ? (
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <Send className="h-3.5 w-3.5" aria-hidden="true" />
                  )
                }
                className="min-h-[42px] px-5 text-xs"
              >
                {isEditMode ? 'Save & Update Job' : 'Publish Job'}
              </PrimaryButton>
            </div>
          </div>
        </form>
      </div>

      {/* Live Student-Facing Preview Modal */}
      <StudentJobPreviewModal
        job={previewRecord}
        company={selectedCompany}
        isOpen={showPreviewModal}
        onClose={() => setShowPreviewModal(false)}
      />

      {/* Unsaved Changes Leave Confirmation */}
      <ConfirmDialog
        isOpen={showLeaveConfirm}
        onClose={() => setShowLeaveConfirm(false)}
        onConfirm={() => {
          setShowLeaveConfirm(false);
          navigate('/admin/jobs');
        }}
        title="Discard Unsaved Job Changes?"
        description="You have unsaved edits on this job posting. Leave without saving, or return to save as a Draft."
        confirmLabel="Discard & Leave"
        cancelLabel="Continue Editing"
        tone="warning"
      />
    </AdminLayout>
  );
}
