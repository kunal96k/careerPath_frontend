import React, { useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  Camera,
  CheckCircle2,
  RotateCcw,
  Save,
  Trash2,
  UserPlus,
} from 'lucide-react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import {
  ConfirmDialog,
  StudentAvatar,
  StudentsPageHeader,
  ToastBanner,
} from '../../components/admin/students/StudentSharedComponents';
import { PrimaryButton } from '../../components/common/PrimaryButton';
import { useAdminStudents } from '../../context/AdminStudentsContext';
import {
  INDIAN_STATES,
  REGISTRATION_SOURCES,
  type AdminStudentRecord,
  type RegistrationSource,
  type StudentAccountStatus,
  type StudentGender,
  type StudentVerificationStatus,
} from '../../data/adminStudentsMockData';
import {
  deriveStudentInitials,
  generateNextStudentId,
  pickAvatarTint,
  validateStudentForm,
  type StudentFormValues,
} from '../../utils/adminStudentsHelpers';
import { filterDigitsOnly } from '../../utils/inputSecurity';

function createDefaultFormValues(nextStudentId: string): StudentFormValues {
  return {
    firstName: '',
    middleName: '',
    lastName: '',
    dob: '',
    gender: '',
    email: '',
    alternateEmail: '',
    mobile: '',
    alternateMobile: '',
    avatarUrl: '',
    address: '',
    city: '',
    state: '',
    pinCode: '',
    country: '',
    studentId: nextStudentId,
    isExistingTechnoKraftStudent: false,
    course: '',
    batch: '',
    enrollmentDate: '',
    completionDate: '',
    qualification: '',
    college: '',
    careerObjective: '',
    preferredJobRole: '',
    preferredJobLocation: '',
    employmentPreference: '',
    accountStatus: 'Active',
    verificationStatus: 'Pending',
    registrationSource: 'Admin Portal',
    accountActivated: true,
  };
}

function studentToFormValues(student: AdminStudentRecord): StudentFormValues {
  return {
    firstName: student.firstName,
    middleName: student.middleName,
    lastName: student.lastName,
    dob: student.dob,
    gender: student.gender,
    email: student.email,
    alternateEmail: student.alternateEmail ?? '',
    mobile: student.mobile,
    alternateMobile: student.alternateMobile,
    avatarUrl: student.avatarUrl ?? '',
    address: student.address,
    city: student.city,
    state: student.state,
    pinCode: student.pinCode,
    country: student.country,
    studentId: student.studentId,
    isExistingTechnoKraftStudent:
      student.isExistingTechnoKraftStudent ?? Boolean(student.course),
    course: student.course,
    batch: student.batch,
    enrollmentDate: student.enrollmentDate,
    completionDate: student.completionDate,
    qualification: student.qualification,
    college: student.college,
    careerObjective: student.careerObjective ?? '',
    preferredJobRole: student.preferredJobRole ?? '',
    preferredJobLocation: student.preferredJobLocation ?? '',
    employmentPreference: student.employmentPreference ?? '',
    accountStatus: student.accountStatus,
    verificationStatus: student.verificationStatus,
    registrationSource: student.registrationSource,
    accountActivated: student.accountActivated,
  };
}

export function AdminAddStudent() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const editId = searchParams.get('edit');

  const {
    students,
    nextStudentIdPreview,
    draftStudent,
    saveDraftStudent,
    addStudent,
    updateStudentFromForm,
  } = useAdminStudents();

  const editingStudent = useMemo(
    () => (editId ? students.find((s) => s.id === editId) ?? null : null),
    [editId, students]
  );

  const suggestedId = nextStudentIdPreview || generateNextStudentId(students);

  const initialValues = useMemo(() => {
    if (editingStudent) return studentToFormValues(editingStudent);
    if (draftStudent) return draftStudent;
    return createDefaultFormValues(suggestedId);
  }, [editingStudent, draftStudent, suggestedId]);

  const [values, setValues] = useState<StudentFormValues>(initialValues);
  const [touched, setTouched] = useState<Partial<Record<keyof StudentFormValues, boolean>>>({});
  const [submittedOnce, setSubmittedOnce] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const [leaveConfirmOpen, setLeaveConfirmOpen] = useState(false);
  const [savedStudentRecord, setSavedStudentRecord] = useState<AdminStudentRecord | null>(null);
  const [toast, setToast] = useState<{ type: 'success' | 'error' | 'info'; message: string } | null>(
    null
  );
  const [avatarFile, setAvatarFile] = useState<File | undefined>(undefined);
  const photoInputRef = useRef<HTMLInputElement | null>(null);

  const validation = useMemo(
    () => validateStudentForm(values, students, editingStudent?.id),
    [values, students, editingStudent?.id]
  );

  const showFieldError = (field: keyof StudentFormValues) =>
    (submittedOnce || touched[field]) ? validation.errors[field] : undefined;

  const updateField = <K extends keyof StudentFormValues>(key: K, val: StudentFormValues[K]) => {
    setValues((prev) => ({ ...prev, [key]: val }));
    setIsDirty(true);
  };

  const markTouched = (key: keyof StudentFormValues) => {
    setTouched((prev) => ({ ...prev, [key]: true }));
  };

  const handlePhotoSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setToast({ type: 'error', message: 'Profile photo must be a JPG, PNG, or WEBP image.' });
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setToast({ type: 'error', message: 'Profile photo must be smaller than 2 MB.' });
      return;
    }
    setAvatarFile(file);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        updateField('avatarUrl', reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveDraft = () => {
    saveDraftStudent(values);
    setIsDirty(false);
    setToast({
      type: 'info',
      message: 'Student registration saved as draft. You can continue editing anytime.',
    });
  };

  const handleReset = () => {
    const fresh = editingStudent
      ? studentToFormValues(editingStudent)
      : createDefaultFormValues(generateNextStudentId(students));
    setValues(fresh);
    setTouched({});
    setSubmittedOnce(false);
    setIsDirty(false);
    setSavedStudentRecord(null);
    if (!editingStudent) saveDraftStudent(null);
    setToast({ type: 'info', message: 'Form fields have been reset.' });
  };

  const handleCancelClick = () => {
    if (isDirty) {
      setLeaveConfirmOpen(true);
      return;
    }
    navigate('/admin/students');
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSubmittedOnce(true);

    if (!validation.isValid) {
      setToast({
        type: 'error',
        message: 'Please fix the highlighted fields before saving the student record.',
      });
      return;
    }

    try {
      if (editingStudent) {
        const updated = await updateStudentFromForm(editingStudent.id, values, avatarFile);
        setIsDirty(false);
        setAvatarFile(undefined);
        if (updated) {
          setSavedStudentRecord(updated);
          setToast({
            type: 'success',
            message: `Updated ${updated.fullName} (${updated.studentId}) successfully.`,
          });
        }
        return;
      }

      const created = await addStudent(values, avatarFile);
      setSavedStudentRecord(created);
      setAvatarFile(undefined);
      setIsDirty(false);
      setSubmittedOnce(false);
      setTouched({});
      setToast({
        type: 'success',
        message: `Student ${created.fullName} (${created.studentId}) registered successfully.`,
      });
    } catch (err) {
      setToast({
        type: 'error',
        message: err instanceof Error ? err.message : 'Unable to save student record.',
      });
    }
  };

  const fullNamePreview = [values.firstName, values.middleName, values.lastName]
    .filter(Boolean)
    .join(' ') || 'New Student';

  const inputBaseClass = (hasError: boolean) =>
    `w-full h-10 rounded-xl border px-3.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 ${
      hasError
        ? 'border-rose-400 bg-rose-50/40 focus:border-rose-500 focus:ring-rose-500/20'
        : 'border-slate-200 bg-white focus:border-[#2563EB] focus:ring-blue-500/20'
    }`;

  return (
    <AdminLayout
      pageTitle={editingStudent ? 'Edit Student' : 'Add Student'}
      breadcrumbLabel="Students"
    >
      <div className="space-y-5 sm:space-y-6">
        <ToastBanner toast={toast} onDismiss={() => setToast(null)} />

        <StudentsPageHeader
          title={editingStudent ? `Edit Student — ${editingStudent.fullName}` : 'Add Student'}
          description={
            editingStudent
              ? 'Update student personal, address, academic, and portal account settings.'
              : 'Register a new student into the TechnoKraft placement portal.'
          }
          actions={
            <PrimaryButton
              type="button"
              variant="secondary"
              fullWidth={false}
              leftIcon={<ArrowLeft className="h-4 w-4" />}
              onClick={handleCancelClick}
              className="min-h-[40px] px-4 text-xs sm:text-sm"
            >
              Back to All Students
            </PrimaryButton>
          }
        />

        {/* Post-Save Quick Navigation Banner */}
        {savedStudentRecord && (
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/80 px-5 py-4">
            <div className="flex items-start gap-2.5 text-sm text-emerald-900">
              <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <p className="font-semibold">
                  {editingStudent ? 'Changes saved' : 'Student registered'}:{' '}
                  {savedStudentRecord.fullName} ({savedStudentRecord.studentId})
                </p>
                <p className="text-xs text-emerald-800/90 mt-0.5">
                  The record is immediately live across All Students, Verification, Profiles, and
                  Resume Management.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <PrimaryButton
                type="button"
                variant="secondary"
                fullWidth={false}
                onClick={() => navigate('/admin/students')}
                className="min-h-[38px] text-xs px-3.5"
              >
                View All Students
              </PrimaryButton>
              <PrimaryButton
                type="button"
                variant="brand"
                fullWidth={false}
                onClick={() =>
                  navigate(`/admin/students/profiles?student=${savedStudentRecord.id}`)
                }
                className="min-h-[38px] text-xs px-3.5"
              >
                Open Student Profile
              </PrimaryButton>
            </div>
          </div>
        )}

        {/* Duplicate Email / Mobile Warning Banner */}
        {(validation.warnings.duplicateEmail || validation.warnings.duplicateMobile) && (
          <div
            role="alert"
            className="rounded-2xl border border-amber-200 bg-amber-50/90 px-4 py-3.5 text-xs sm:text-sm text-amber-900 space-y-1"
          >
            <div className="flex items-center gap-2 font-semibold text-amber-900">
              <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0" aria-hidden="true" />
              <span>Potential Duplicate Record Detected</span>
            </div>
            {validation.warnings.duplicateEmail && <p>{validation.warnings.duplicateEmail}</p>}
            {validation.warnings.duplicateMobile && <p>{validation.warnings.duplicateMobile}</p>}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          {/* Section A: Personal Information */}
          <section className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)] space-y-5">
            <div className="border-b border-slate-100 pb-3">
              <h3 className="font-display text-base font-bold text-slate-900">
                A. Personal Information
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Only sign-up fields (Name, Email, Mobile, and TechnoKraft details) are required to create a login account. All other fields are optional and can be completed by the student after signing in.
              </p>
            </div>

            {/* Optional Profile Photo Row */}
            <div className="flex flex-wrap items-center gap-4">
              <StudentAvatar
                fullName={fullNamePreview}
                initials={deriveStudentInitials(values.firstName, values.lastName)}
                avatarTint={pickAvatarTint(fullNamePreview)}
                avatarUrl={values.avatarUrl || undefined}
                size="xl"
              />
              <div className="space-y-1.5">
                <p className="text-xs font-semibold text-slate-800">
                  Profile Photo <span className="font-normal text-slate-400">(Optional)</span>
                </p>
                <p className="text-[11px] text-slate-500">JPG, PNG, or WEBP up to 2 MB.</p>
                <div className="flex flex-wrap items-center gap-2 pt-0.5">
                  <input
                    ref={photoInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={handlePhotoSelect}
                    className="hidden"
                    aria-label="Upload profile photo"
                  />
                  <button
                    type="button"
                    onClick={() => photoInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{values.avatarUrl ? 'Change Photo' : 'Upload Photo'}</span>
                  </button>
                  {values.avatarUrl && (
                    <button
                      type="button"
                      onClick={() => updateField('avatarUrl', '')}
                      className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Remove</span>
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label htmlFor="stu-first-name" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  First Name <span className="text-rose-500">*</span>
                </label>
                <input
                  id="stu-first-name"
                  type="text"
                  value={values.firstName}
                  onChange={(e) => updateField('firstName', e.target.value)}
                  onBlur={() => markTouched('firstName')}
                  placeholder="Enter first name"
                  className={inputBaseClass(Boolean(showFieldError('firstName')))}
                />
                {showFieldError('firstName') && (
                  <p className="mt-1 text-xs text-rose-600">{showFieldError('firstName')}</p>
                )}
              </div>

              <div>
                <label htmlFor="stu-middle-name" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Middle Name <span className="font-normal text-slate-400">(Optional)</span>
                </label>
                <input
                  id="stu-middle-name"
                  type="text"
                  value={values.middleName}
                  onChange={(e) => updateField('middleName', e.target.value)}
                  onBlur={() => markTouched('middleName')}
                  placeholder="Enter middle name"
                  className={inputBaseClass(Boolean(showFieldError('middleName')))}
                />
                {showFieldError('middleName') && (
                  <p className="mt-1 text-xs text-rose-600">{showFieldError('middleName')}</p>
                )}
              </div>

              <div>
                <label htmlFor="stu-last-name" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Last Name <span className="text-rose-500">*</span>
                </label>
                <input
                  id="stu-last-name"
                  type="text"
                  value={values.lastName}
                  onChange={(e) => updateField('lastName', e.target.value)}
                  onBlur={() => markTouched('lastName')}
                  placeholder="Enter last name"
                  className={inputBaseClass(Boolean(showFieldError('lastName')))}
                />
                {showFieldError('lastName') && (
                  <p className="mt-1 text-xs text-rose-600">{showFieldError('lastName')}</p>
                )}
              </div>

              <div>
                <label htmlFor="stu-dob" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Date of Birth <span className="font-normal text-slate-400">(Optional)</span>
                </label>
                <input
                  id="stu-dob"
                  type="date"
                  value={values.dob}
                  onChange={(e) => updateField('dob', e.target.value)}
                  onBlur={() => markTouched('dob')}
                  className={inputBaseClass(Boolean(showFieldError('dob')))}
                />
                {showFieldError('dob') && (
                  <p className="mt-1 text-xs text-rose-600">{showFieldError('dob')}</p>
                )}
              </div>

              <div>
                <label htmlFor="stu-gender" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Gender <span className="font-normal text-slate-400">(Optional)</span>
                </label>
                <select
                  id="stu-gender"
                  value={values.gender}
                  onChange={(e) => updateField('gender', e.target.value as StudentGender | '')}
                  className={`${inputBaseClass(false)} cursor-pointer`}
                >
                  <option value="">Select gender (Optional)</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Non-binary">Non-binary</option>
                  <option value="Prefer not to say">Prefer not to say</option>
                </select>
              </div>

              <div>
                <label htmlFor="stu-email" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Email Address <span className="text-rose-500">*</span>
                </label>
                <input
                  id="stu-email"
                  type="email"
                  value={values.email}
                  onChange={(e) => updateField('email', e.target.value)}
                  onBlur={() => markTouched('email')}
                  placeholder="Enter student email address"
                  className={inputBaseClass(Boolean(showFieldError('email')))}
                />
                {showFieldError('email') && (
                  <p className="mt-1 text-xs text-rose-600">{showFieldError('email')}</p>
                )}
              </div>

              <div>
                <label htmlFor="stu-alt-email" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Alternative Email{' '}
                  <span className="font-normal text-slate-400">(Optional)</span>
                </label>
                <input
                  id="stu-alt-email"
                  type="email"
                  value={values.alternateEmail}
                  onChange={(e) => updateField('alternateEmail', e.target.value)}
                  onBlur={() => markTouched('alternateEmail')}
                  placeholder="Enter alternate email address"
                  className={inputBaseClass(Boolean(showFieldError('alternateEmail')))}
                />
                {showFieldError('alternateEmail') && (
                  <p className="mt-1 text-xs text-rose-600">{showFieldError('alternateEmail')}</p>
                )}
              </div>

              <div>
                <label htmlFor="stu-mobile" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Primary Mobile Number <span className="text-rose-500">*</span>
                </label>
                <input
                  id="stu-mobile"
                  type="tel"
                  inputMode="numeric"
                  value={values.mobile}
                  onChange={(e) => updateField('mobile', filterDigitsOnly(e.target.value, 10))}
                  onBlur={() => markTouched('mobile')}
                  placeholder="Enter mobile number"
                  className={inputBaseClass(Boolean(showFieldError('mobile')))}
                />
                {showFieldError('mobile') && (
                  <p className="mt-1 text-xs text-rose-600">{showFieldError('mobile')}</p>
                )}
              </div>

              <div>
                <label htmlFor="stu-alt-mobile" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Alternate Mobile Number{' '}
                  <span className="font-normal text-slate-400">(Optional)</span>
                </label>
                <input
                  id="stu-alt-mobile"
                  type="tel"
                  inputMode="numeric"
                  value={values.alternateMobile}
                  onChange={(e) =>
                    updateField('alternateMobile', filterDigitsOnly(e.target.value, 10))
                  }
                  onBlur={() => markTouched('alternateMobile')}
                  placeholder="Enter alternate mobile number"
                  className={inputBaseClass(Boolean(showFieldError('alternateMobile')))}
                />
                {showFieldError('alternateMobile') && (
                  <p className="mt-1 text-xs text-rose-600">{showFieldError('alternateMobile')}</p>
                )}
              </div>
            </div>
          </section>

          {/* Section B: Address Information */}
          <section className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)] space-y-4">
            <div className="border-b border-slate-100 pb-3">
              <h3 className="font-display text-base font-bold text-slate-900">
                B. Address Information{' '}
                <span className="text-xs font-normal text-slate-400">(Optional)</span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Current residential address. Students can fill or update this later from their dashboard.
              </p>
            </div>

            <div>
              <label htmlFor="stu-address" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Address <span className="font-normal text-slate-400">(Optional)</span>
              </label>
              <textarea
                id="stu-address"
                rows={2}
                value={values.address}
                onChange={(e) => updateField('address', e.target.value)}
                onBlur={() => markTouched('address')}
                placeholder="House / Flat number, street, area, landmark"
                className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 resize-y ${
                  showFieldError('address')
                    ? 'border-rose-400 bg-rose-50/40 focus:border-rose-500 focus:ring-rose-500/20'
                    : 'border-slate-200 bg-white focus:border-[#2563EB] focus:ring-blue-500/20'
                }`}
              />
              {showFieldError('address') && (
                <p className="mt-1 text-xs text-rose-600">{showFieldError('address')}</p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label htmlFor="stu-city" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  City <span className="font-normal text-slate-400">(Optional)</span>
                </label>
                <input
                  id="stu-city"
                  type="text"
                  value={values.city}
                  onChange={(e) => updateField('city', e.target.value)}
                  onBlur={() => markTouched('city')}
                  placeholder="Enter city"
                  className={inputBaseClass(Boolean(showFieldError('city')))}
                />
                {showFieldError('city') && (
                  <p className="mt-1 text-xs text-rose-600">{showFieldError('city')}</p>
                )}
              </div>

              <div>
                <label htmlFor="stu-state" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  State <span className="font-normal text-slate-400">(Optional)</span>
                </label>
                <select
                  id="stu-state"
                  value={values.state}
                  onChange={(e) => updateField('state', e.target.value)}
                  className={`${inputBaseClass(Boolean(showFieldError('state')))} cursor-pointer`}
                >
                  <option value="">Select state (Optional)</option>
                  {INDIAN_STATES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="stu-pin" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  PIN Code <span className="font-normal text-slate-400">(Optional)</span>
                </label>
                <input
                  id="stu-pin"
                  type="text"
                  inputMode="numeric"
                  value={values.pinCode}
                  onChange={(e) => updateField('pinCode', filterDigitsOnly(e.target.value, 6))}
                  onBlur={() => markTouched('pinCode')}
                  placeholder="Enter 6-digit PIN code"
                  className={inputBaseClass(Boolean(showFieldError('pinCode')))}
                />
                {showFieldError('pinCode') && (
                  <p className="mt-1 text-xs text-rose-600">{showFieldError('pinCode')}</p>
                )}
              </div>

              <div>
                <label htmlFor="stu-country" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Country <span className="font-normal text-slate-400">(Optional)</span>
                </label>
                <input
                  id="stu-country"
                  type="text"
                  value={values.country}
                  onChange={(e) => updateField('country', e.target.value)}
                  onBlur={() => markTouched('country')}
                  placeholder="Enter country"
                  className={inputBaseClass(Boolean(showFieldError('country')))}
                />
                {showFieldError('country') && (
                  <p className="mt-1 text-xs text-rose-600">{showFieldError('country')}</p>
                )}
              </div>
            </div>
          </section>

          {/* Section C: TechnoKraft Institute & Academic Information */}
          <section className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)] space-y-4">
            <div className="border-b border-slate-100 pb-3">
              <h3 className="font-display text-base font-bold text-slate-900">
                C. TechnoKraft Institute &amp; Academic Details
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Required only if the student is an existing TechnoKraft Institute student; otherwise skipped.
              </p>
            </div>

            <fieldset className="space-y-2">
              <legend className="block text-xs font-semibold text-slate-700">
                Is this an existing TechnoKraft Institute student?{' '}
                <span className="text-rose-500">*</span>
              </legend>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label
                  htmlFor="stu-tk-yes"
                  className={`flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-sm cursor-pointer transition-colors ${
                    values.isExistingTechnoKraftStudent
                      ? 'border-[#2563EB] bg-blue-50/70 text-[#172554] font-semibold'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <input
                    id="stu-tk-yes"
                    type="radio"
                    name="adminIsExistingTechnoKraftStudent"
                    checked={values.isExistingTechnoKraftStudent}
                    onChange={() => updateField('isExistingTechnoKraftStudent', true)}
                    className="h-4 w-4 text-[#2563EB] accent-[#2563EB]"
                  />
                  <span>Yes, existing TechnoKraft student</span>
                </label>

                <label
                  htmlFor="stu-tk-no"
                  className={`flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-sm cursor-pointer transition-colors ${
                    !values.isExistingTechnoKraftStudent
                      ? 'border-[#2563EB] bg-blue-50/70 text-[#172554] font-semibold'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <input
                    id="stu-tk-no"
                    type="radio"
                    name="adminIsExistingTechnoKraftStudent"
                    checked={!values.isExistingTechnoKraftStudent}
                    onChange={() => {
                      updateField('isExistingTechnoKraftStudent', false);
                      updateField('course', '');
                      updateField('completionDate', '');
                      updateField('batch', '');
                    }}
                    className="h-4 w-4 text-[#2563EB] accent-[#2563EB]"
                  />
                  <span>No, skip TechnoKraft details</span>
                </label>
              </div>
            </fieldset>

            {values.isExistingTechnoKraftStudent ? (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label htmlFor="stu-course" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Course <span className="text-rose-500">*</span>
                  </label>
                  <input
                    id="stu-course"
                    type="text"
                    maxLength={100}
                    value={values.course}
                    onChange={(e) => updateField('course', e.target.value)}
                    onBlur={() => markTouched('course')}
                    placeholder="e.g., Full-Stack Software Engineering"
                    className={inputBaseClass(Boolean(showFieldError('course')))}
                  />
                  {showFieldError('course') && (
                    <p className="mt-1 text-xs text-rose-600">{showFieldError('course')}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="stu-complete" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Completion Date <span className="text-rose-500">*</span>
                  </label>
                  <input
                    id="stu-complete"
                    type="date"
                    value={values.completionDate}
                    onChange={(e) => updateField('completionDate', e.target.value)}
                    onBlur={() => markTouched('completionDate')}
                    className={inputBaseClass(Boolean(showFieldError('completionDate')))}
                  />
                  {showFieldError('completionDate') && (
                    <p className="mt-1 text-xs text-rose-600">{showFieldError('completionDate')}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="stu-batch" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Batch <span className="font-normal text-slate-400">(Optional)</span>
                  </label>
                  <input
                    id="stu-batch"
                    type="text"
                    maxLength={60}
                    value={values.batch}
                    onChange={(e) => updateField('batch', e.target.value)}
                    onBlur={() => markTouched('batch')}
                    placeholder="e.g., Batch A (2026)"
                    className={inputBaseClass(Boolean(showFieldError('batch')))}
                  />
                  {showFieldError('batch') && (
                    <p className="mt-1 text-xs text-rose-600">{showFieldError('batch')}</p>
                  )}
                </div>
              </div>
            ) : (
              <p className="rounded-xl border border-slate-200/80 bg-slate-50/70 px-3.5 py-2.5 text-xs text-slate-500">
                Course, completion date, and batch are skipped because this student is not an existing
                TechnoKraft Institute student.
              </p>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-1">
              <div>
                <label htmlFor="stu-id" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Student ID / Registration Number{' '}
                  <span className="font-normal text-slate-400">(Optional)</span>
                </label>
                <input
                  id="stu-id"
                  type="text"
                  value={values.studentId}
                  onChange={(e) => updateField('studentId', e.target.value)}
                  onBlur={() => markTouched('studentId')}
                  placeholder="Enter student ID"
                  className={`${inputBaseClass(Boolean(showFieldError('studentId')))} font-mono`}
                />
                {showFieldError('studentId') && (
                  <p className="mt-1 text-xs text-rose-600">{showFieldError('studentId')}</p>
                )}
              </div>

              <div>
                <label htmlFor="stu-enroll" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Enrollment Date <span className="font-normal text-slate-400">(Optional)</span>
                </label>
                <input
                  id="stu-enroll"
                  type="date"
                  value={values.enrollmentDate}
                  onChange={(e) => updateField('enrollmentDate', e.target.value)}
                  onBlur={() => markTouched('enrollmentDate')}
                  className={inputBaseClass(Boolean(showFieldError('enrollmentDate')))}
                />
                {showFieldError('enrollmentDate') && (
                  <p className="mt-1 text-xs text-rose-600">{showFieldError('enrollmentDate')}</p>
                )}
              </div>

              <div>
                <label htmlFor="stu-qual" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Education Qualification{' '}
                  <span className="font-normal text-slate-400">(Optional)</span>
                </label>
                <input
                  id="stu-qual"
                  type="text"
                  value={values.qualification}
                  onChange={(e) => updateField('qualification', e.target.value)}
                  onBlur={() => markTouched('qualification')}
                  placeholder="Enter highest qualification"
                  className={inputBaseClass(Boolean(showFieldError('qualification')))}
                />
                {showFieldError('qualification') && (
                  <p className="mt-1 text-xs text-rose-600">{showFieldError('qualification')}</p>
                )}
              </div>

              <div className="sm:col-span-2 lg:col-span-3">
                <label htmlFor="stu-college" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  College / University <span className="font-normal text-slate-400">(Optional)</span>
                </label>
                <input
                  id="stu-college"
                  type="text"
                  value={values.college}
                  onChange={(e) => updateField('college', e.target.value)}
                  onBlur={() => markTouched('college')}
                  placeholder="Enter college or institute name"
                  className={inputBaseClass(Boolean(showFieldError('college')))}
                />
                {showFieldError('college') && (
                  <p className="mt-1 text-xs text-rose-600">{showFieldError('college')}</p>
                )}
              </div>
            </div>
          </section>

          {/* Section D: Career Preferences (Matches Student Profile) */}
          <section className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)] space-y-4">
            <div className="border-b border-slate-100 pb-3">
              <h3 className="font-display text-base font-bold text-slate-900">
                D. Career Preferences{' '}
                <span className="text-xs font-normal text-slate-400">(Optional)</span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Matches the Student Dashboard profile fields. Leave blank if the student will fill these after logging in.
              </p>
            </div>

            <div>
              <label htmlFor="stu-objective" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Career Objective <span className="font-normal text-slate-400">(Optional)</span>
              </label>
              <textarea
                id="stu-objective"
                rows={2}
                value={values.careerObjective}
                onChange={(e) => updateField('careerObjective', e.target.value)}
                onBlur={() => markTouched('careerObjective')}
                placeholder="Summarize technical focus, strengths, and target placement roles..."
                className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 resize-y ${
                  showFieldError('careerObjective')
                    ? 'border-rose-400 bg-rose-50/40 focus:border-rose-500 focus:ring-rose-500/20'
                    : 'border-slate-200 bg-white focus:border-[#2563EB] focus:ring-blue-500/20'
                }`}
              />
              {showFieldError('careerObjective') && (
                <p className="mt-1 text-xs text-rose-600">{showFieldError('careerObjective')}</p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label htmlFor="stu-pref-role" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Preferred Job Role <span className="font-normal text-slate-400">(Optional)</span>
                </label>
                <input
                  id="stu-pref-role"
                  type="text"
                  maxLength={80}
                  value={values.preferredJobRole}
                  onChange={(e) => updateField('preferredJobRole', e.target.value)}
                  placeholder="e.g., Full-Stack Developer"
                  className={inputBaseClass(Boolean(showFieldError('preferredJobRole')))}
                />
                {showFieldError('preferredJobRole') && (
                  <p className="mt-1 text-xs text-rose-600">{showFieldError('preferredJobRole')}</p>
                )}
              </div>

              <div>
                <label htmlFor="stu-pref-loc" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Preferred Job Location <span className="font-normal text-slate-400">(Optional)</span>
                </label>
                <input
                  id="stu-pref-loc"
                  type="text"
                  maxLength={100}
                  value={values.preferredJobLocation}
                  onChange={(e) => updateField('preferredJobLocation', e.target.value)}
                  placeholder="e.g., Pune, Bengaluru"
                  className={inputBaseClass(Boolean(showFieldError('preferredJobLocation')))}
                />
                {showFieldError('preferredJobLocation') && (
                  <p className="mt-1 text-xs text-rose-600">{showFieldError('preferredJobLocation')}</p>
                )}
              </div>

              <div>
                <label htmlFor="stu-emp-pref" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Employment Preference <span className="font-normal text-slate-400">(Optional)</span>
                </label>
                <select
                  id="stu-emp-pref"
                  value={values.employmentPreference}
                  onChange={(e) =>
                    updateField(
                      'employmentPreference',
                      e.target.value as StudentFormValues['employmentPreference']
                    )
                  }
                  className={`${inputBaseClass(false)} cursor-pointer`}
                >
                  <option value="">Not specified (Optional)</option>
                  <option value="Full-time">Full-time</option>
                  <option value="Internship">Internship</option>
                  <option value="Full-time & Internship">Full-time &amp; Internship</option>
                </select>
              </div>
            </div>
          </section>

          {/* Section E: Account Information */}
          <section className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)] space-y-4">
            <div className="border-b border-slate-100 pb-3">
              <h3 className="font-display text-base font-bold text-slate-900">
                E. Account Information
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Portal account activation and independent verification state.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label htmlFor="stu-account-status" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Account Status
                </label>
                <select
                  id="stu-account-status"
                  value={values.accountStatus}
                  onChange={(e) => {
                    const next = e.target.value as StudentAccountStatus;
                    updateField('accountStatus', next);
                    updateField('accountActivated', next === 'Active');
                  }}
                  className={`${inputBaseClass(false)} cursor-pointer`}
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>

              <div>
                <label htmlFor="stu-verify-status" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Verification Status
                </label>
                <select
                  id="stu-verify-status"
                  value={values.verificationStatus}
                  onChange={(e) =>
                    updateField('verificationStatus', e.target.value as StudentVerificationStatus)
                  }
                  className={`${inputBaseClass(false)} cursor-pointer`}
                >
                  <option value="Pending">Pending</option>
                  <option value="Under Review">Under Review</option>
                  <option value="Verified">Verified</option>
                  <option value="Rejected">Rejected</option>
                </select>
              </div>

              <div>
                <label htmlFor="stu-reg-source" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Registration Source
                </label>
                <select
                  id="stu-reg-source"
                  value={values.registrationSource}
                  onChange={(e) =>
                    updateField('registrationSource', e.target.value as RegistrationSource)
                  }
                  className={`${inputBaseClass(false)} cursor-pointer`}
                >
                  {REGISTRATION_SOURCES.map((src) => (
                    <option key={src} value={src}>
                      {src}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex items-center justify-between gap-4 rounded-xl border border-slate-200/80 bg-slate-50/70 px-4 py-3">
              <div>
                <p className="text-xs font-semibold text-slate-900">Account Activation</p>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Enable immediate Student Portal sign-in credentials upon saving.
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={values.accountActivated}
                aria-label="Toggle account activation"
                onClick={() => {
                  const next = !values.accountActivated;
                  updateField('accountActivated', next);
                  updateField('accountStatus', next ? 'Active' : 'Inactive');
                }}
                className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                  values.accountActivated ? 'bg-[#2563EB]' : 'bg-slate-300'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 rounded-full bg-white shadow-xs transition-transform ${
                    values.accountActivated ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
          </section>

          {/* Form Action Footer */}
          <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3 rounded-2xl border border-slate-200/90 bg-white px-5 py-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
            <div className="flex flex-wrap items-center gap-2">
              <PrimaryButton
                type="button"
                variant="secondary"
                fullWidth={false}
                onClick={handleCancelClick}
                className="min-h-[42px] px-4 text-xs sm:text-sm"
              >
                Cancel
              </PrimaryButton>
              <PrimaryButton
                type="button"
                variant="secondary"
                fullWidth={false}
                leftIcon={<RotateCcw className="h-4 w-4" />}
                onClick={handleReset}
                className="min-h-[42px] px-4 text-xs sm:text-sm"
              >
                Reset
              </PrimaryButton>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {!editingStudent && (
                <PrimaryButton
                  type="button"
                  variant="secondary"
                  fullWidth={false}
                  leftIcon={<Save className="h-4 w-4" />}
                  onClick={handleSaveDraft}
                  className="min-h-[42px] px-4 text-xs sm:text-sm"
                >
                  Save as Draft
                </PrimaryButton>
              )}
              <PrimaryButton
                type="submit"
                variant="brand"
                fullWidth={false}
                leftIcon={<UserPlus className="h-4 w-4" />}
                className="min-h-[42px] px-5 text-xs sm:text-sm"
              >
                {editingStudent ? 'Update Student' : 'Save Student'}
              </PrimaryButton>
            </div>
          </div>
        </form>
      </div>

      {/* Unsaved Changes Leave Confirmation */}
      <ConfirmDialog
        isOpen={leaveConfirmOpen}
        onClose={() => setLeaveConfirmOpen(false)}
        onConfirm={() => {
          setLeaveConfirmOpen(false);
          navigate('/admin/students');
        }}
        tone="warning"
        title="Discard Unsaved Changes?"
        description="You have unsaved student registration details. Leave without saving or stay to finish or save as a draft."
        confirmLabel="Leave Without Saving"
        cancelLabel="Stay on Form"
      />
    </AdminLayout>
  );
}
