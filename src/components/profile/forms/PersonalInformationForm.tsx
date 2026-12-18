import React, { useState } from 'react';
import { Lock, ShieldCheck } from 'lucide-react';
import type {
  EmploymentPreference,
  ProfilePersonalInfo,
} from '../../../data/studentProfileMockData';
import {
  filterDigitsOnly,
  LINE_LIMITS,
  sanitizePlainText,
  WORD_LIMITS,
} from '../../../utils/inputSecurity';
import { validatePersonalInfo } from '../../../utils/profileHelpers';
import { AutoResizeTextarea } from '../../common/AutoResizeTextarea';
import { PrimaryButton } from '../../common/PrimaryButton';

interface PersonalInformationFormProps {
  initialValue: ProfilePersonalInfo;
  onSave: (next: ProfilePersonalInfo) => void;
  onCancel: () => void;
}

const INPUT_CLASS =
  'w-full min-h-[42px] rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-colors';

const LABEL_CLASS = 'block text-xs font-semibold text-slate-700 mb-1.5';

export function PersonalInformationForm({
  initialValue,
  onSave,
  onCancel,
}: PersonalInformationFormProps) {
  const [draft, setDraft] = useState<ProfilePersonalInfo>({
    ...initialValue,
    primaryMobile: filterDigitsOnly(initialValue.primaryMobile, 12),
    alternativeMobile: filterDigitsOnly(initialValue.alternativeMobile, 12),
    pinCode: filterDigitsOnly(initialValue.pinCode, 6),
  });
  const [errors, setErrors] = useState<Partial<Record<keyof ProfilePersonalInfo, string>>>({});

  const updateField = <K extends keyof ProfilePersonalInfo>(
    key: K,
    value: ProfilePersonalInfo[K]
  ) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: undefined }));
    }
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const validationErrors = validatePersonalInfo(draft);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    onSave({
      ...draft,
      technoKraftCourse: draft.isExistingTechnoKraftStudent
        ? sanitizePlainText(draft.technoKraftCourse)
        : '',
      technoKraftCompletionDate: draft.isExistingTechnoKraftStudent
        ? draft.technoKraftCompletionDate.trim()
        : '',
      batch: draft.isExistingTechnoKraftStudent
        ? sanitizePlainText(draft.batch)
        : '',
      firstName: sanitizePlainText(draft.firstName),
      middleName: sanitizePlainText(draft.middleName),
      lastName: sanitizePlainText(draft.lastName),
      alternativeEmail: sanitizePlainText(draft.alternativeEmail),
      primaryMobile: filterDigitsOnly(draft.primaryMobile, 12),
      alternativeMobile: filterDigitsOnly(draft.alternativeMobile, 12),
      addressLine: sanitizePlainText(draft.addressLine, { multiline: true }),
      city: sanitizePlainText(draft.city),
      state: sanitizePlainText(draft.state),
      country: sanitizePlainText(draft.country),
      pinCode: filterDigitsOnly(draft.pinCode, 6),
      careerObjective: sanitizePlainText(draft.careerObjective, { multiline: true }),
      preferredJobRole: sanitizePlainText(draft.preferredJobRole),
      preferredJobLocation: sanitizePlainText(draft.preferredJobLocation),
    });
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      {/* Basic Details */}
      <div className="space-y-3.5">
        <h4 className="text-xs font-semibold text-slate-500 border-b border-slate-100 pb-2">
          Basic Details
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          <div>
            <label htmlFor="pi-first-name" className={LABEL_CLASS}>
              First Name *
            </label>
            <input
              id="pi-first-name"
              type="text"
              maxLength={50}
              value={draft.firstName}
              onChange={(e) => updateField('firstName', e.target.value)}
              placeholder="Enter your first name"
              className={INPUT_CLASS}
            />
            {errors.firstName && (
              <p className="mt-1 text-xs text-rose-600" role="alert">
                {errors.firstName}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="pi-middle-name" className={LABEL_CLASS}>
              Middle Name
            </label>
            <input
              id="pi-middle-name"
              type="text"
              maxLength={50}
              value={draft.middleName}
              onChange={(e) => updateField('middleName', e.target.value)}
              placeholder="Enter your middle name"
              className={INPUT_CLASS}
            />
            {errors.middleName && (
              <p className="mt-1 text-xs text-rose-600" role="alert">
                {errors.middleName}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="pi-last-name" className={LABEL_CLASS}>
              Last Name *
            </label>
            <input
              id="pi-last-name"
              type="text"
              maxLength={50}
              value={draft.lastName}
              onChange={(e) => updateField('lastName', e.target.value)}
              placeholder="Enter your last name"
              className={INPUT_CLASS}
            />
            {errors.lastName && (
              <p className="mt-1 text-xs text-rose-600" role="alert">
                {errors.lastName}
              </p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label htmlFor="pi-dob" className={LABEL_CLASS}>
              Date of Birth *
            </label>
            <input
              id="pi-dob"
              type="date"
              value={draft.dateOfBirth}
              onChange={(e) => updateField('dateOfBirth', e.target.value)}
              className={`${INPUT_CLASS} font-mono`}
            />
            {errors.dateOfBirth && (
              <p className="mt-1 text-xs text-rose-600" role="alert">
                {errors.dateOfBirth}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="pi-gender" className={LABEL_CLASS}>
              Gender *
            </label>
            <select
              id="pi-gender"
              value={draft.gender}
              onChange={(e) =>
                updateField('gender', e.target.value as ProfilePersonalInfo['gender'])
              }
              className={INPUT_CLASS}
            >
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Non-binary">Non-binary</option>
              <option value="Prefer not to say">Prefer not to say</option>
            </select>
          </div>
        </div>
      </div>

      {/* TechnoKraft Institute Details */}
      <div className="space-y-3.5">
        <h4 className="text-xs font-semibold text-slate-500 border-b border-slate-100 pb-2">
          TechnoKraft Institute Details
        </h4>
        <fieldset className="space-y-2">
          <legend className={LABEL_CLASS}>
            Are you an existing TechnoKraft Institute student? *
          </legend>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label
              htmlFor="pi-tk-existing-yes"
              className={`flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-sm cursor-pointer transition-colors ${
                draft.isExistingTechnoKraftStudent
                  ? 'border-indigo-600 bg-indigo-50/70 text-indigo-900 font-semibold'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <input
                id="pi-tk-existing-yes"
                type="radio"
                name="isExistingTechnoKraftStudent"
                checked={draft.isExistingTechnoKraftStudent}
                onChange={() => updateField('isExistingTechnoKraftStudent', true)}
                className="h-4 w-4 text-indigo-600 focus:ring-indigo-500"
              />
              <span>Yes, existing TechnoKraft student</span>
            </label>

            <label
              htmlFor="pi-tk-existing-no"
              className={`flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-sm cursor-pointer transition-colors ${
                !draft.isExistingTechnoKraftStudent
                  ? 'border-indigo-600 bg-indigo-50/70 text-indigo-900 font-semibold'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <input
                id="pi-tk-existing-no"
                type="radio"
                name="isExistingTechnoKraftStudent"
                checked={!draft.isExistingTechnoKraftStudent}
                onChange={() => {
                  updateField('isExistingTechnoKraftStudent', false);
                  updateField('batch', '');
                  setErrors((prev) => ({
                    ...prev,
                    technoKraftCourse: undefined,
                    technoKraftCompletionDate: undefined,
                    batch: undefined,
                  }));
                }}
                className="h-4 w-4 text-indigo-600 focus:ring-indigo-500"
              />
              <span>No, skip TechnoKraft details</span>
            </label>
          </div>
        </fieldset>

        {draft.isExistingTechnoKraftStudent ? (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div>
              <label htmlFor="pi-tk-course" className={LABEL_CLASS}>
                Course *
              </label>
              <input
                id="pi-tk-course"
                type="text"
                maxLength={100}
                value={draft.technoKraftCourse}
                onChange={(e) => updateField('technoKraftCourse', e.target.value)}
                placeholder="e.g., Full-Stack Software Engineering"
                className={INPUT_CLASS}
              />
              {errors.technoKraftCourse && (
                <p className="mt-1 text-xs text-rose-600" role="alert">
                  {errors.technoKraftCourse}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="pi-tk-completion-date" className={LABEL_CLASS}>
                Completion Date *
              </label>
              <input
                id="pi-tk-completion-date"
                type="date"
                value={draft.technoKraftCompletionDate}
                onChange={(e) => updateField('technoKraftCompletionDate', e.target.value)}
                className={`${INPUT_CLASS} font-mono`}
              />
              {errors.technoKraftCompletionDate && (
                <p className="mt-1 text-xs text-rose-600" role="alert">
                  {errors.technoKraftCompletionDate}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="pi-tk-batch" className={LABEL_CLASS}>
                Batch <span className="font-normal text-slate-400">(Optional)</span>
              </label>
              <input
                id="pi-tk-batch"
                type="text"
                maxLength={60}
                value={draft.batch}
                onChange={(e) => updateField('batch', e.target.value)}
                placeholder="e.g., Batch A (2026)"
                className={INPUT_CLASS}
              />
              {errors.batch && (
                <p className="mt-1 text-xs text-rose-600" role="alert">
                  {errors.batch}
                </p>
              )}
            </div>
          </div>
        ) : (
          <p className="rounded-xl border border-slate-200/80 bg-slate-50/70 px-3.5 py-2.5 text-xs text-slate-500">
            TechnoKraft course, completion date, and batch are skipped because you are not an existing
            TechnoKraft Institute student.
          </p>
        )}
      </div>

      {/* Contact Information */}
      <div className="space-y-3.5">
        <h4 className="text-xs font-semibold text-slate-500 border-b border-slate-100 pb-2">
          Contact Information
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label htmlFor="pi-reg-email" className={LABEL_CLASS}>
              Registered Email (Verified)
            </label>
            <div className="relative">
              <input
                id="pi-reg-email"
                type="email"
                value={draft.registeredEmail}
                readOnly
                disabled
                aria-readonly="true"
                className="w-full min-h-[42px] rounded-xl border border-slate-200 bg-slate-50 pl-3.5 pr-24 py-2 text-sm text-slate-500 cursor-not-allowed"
              />
              <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                Verified
              </span>
            </div>
            <p className="mt-1 inline-flex items-center gap-1 text-[11px] text-slate-500">
              <Lock className="h-3 w-3 shrink-0" aria-hidden="true" />
              Institute email requires verified placement office approval to change.
            </p>
          </div>

          <div>
            <label htmlFor="pi-alt-email" className={LABEL_CLASS}>
              Alternative Email (Optional)
            </label>
            <input
              id="pi-alt-email"
              type="email"
              maxLength={100}
              value={draft.alternativeEmail}
              onChange={(e) => updateField('alternativeEmail', e.target.value)}
              placeholder="Enter alternate email address"
              className={INPUT_CLASS}
            />
            {errors.alternativeEmail && (
              <p className="mt-1 text-xs text-rose-600" role="alert">
                {errors.alternativeEmail}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="pi-mobile" className={LABEL_CLASS}>
              Primary Mobile Number *
            </label>
            <input
              id="pi-mobile"
              type="tel"
              inputMode="numeric"
              pattern="[0-9]*"
              maxLength={12}
              value={draft.primaryMobile}
              onChange={(e) => updateField('primaryMobile', filterDigitsOnly(e.target.value, 12))}
              placeholder="Enter your mobile number"
              className={`${INPUT_CLASS} font-mono`}
            />
            {errors.primaryMobile && (
              <p className="mt-1 text-xs text-rose-600" role="alert">
                {errors.primaryMobile}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="pi-alt-mobile" className={LABEL_CLASS}>
              Alternative Mobile Number (Optional)
            </label>
            <input
              id="pi-alt-mobile"
              type="tel"
              inputMode="numeric"
              pattern="[0-9]*"
              maxLength={12}
              value={draft.alternativeMobile}
              onChange={(e) =>
                updateField('alternativeMobile', filterDigitsOnly(e.target.value, 12))
              }
              placeholder="Enter alternate mobile number"
              className={`${INPUT_CLASS} font-mono`}
            />
            {errors.alternativeMobile && (
              <p className="mt-1 text-xs text-rose-600" role="alert">
                {errors.alternativeMobile}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Address */}
      <div className="space-y-3.5">
        <h4 className="text-xs font-semibold text-slate-500 border-b border-slate-100 pb-2">
          Address
        </h4>
        <AutoResizeTextarea
          id="pi-address"
          label="Address Line"
          requiredMark
          minRows={2}
          maxWords={WORD_LIMITS.addressLine}
          maxLines={LINE_LIMITS.addressLine}
          value={draft.addressLine}
          onValueChange={(val) => updateField('addressLine', val)}
          placeholder="House / Flat No., Street, Landmark"
          error={errors.addressLine}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          <div>
            <label htmlFor="pi-city" className={LABEL_CLASS}>
              City *
            </label>
            <input
              id="pi-city"
              type="text"
              maxLength={60}
              value={draft.city}
              onChange={(e) => updateField('city', e.target.value)}
              placeholder="Enter city"
              className={INPUT_CLASS}
            />
            {errors.city && (
              <p className="mt-1 text-xs text-rose-600" role="alert">
                {errors.city}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="pi-state" className={LABEL_CLASS}>
              State *
            </label>
            <input
              id="pi-state"
              type="text"
              maxLength={60}
              value={draft.state}
              onChange={(e) => updateField('state', e.target.value)}
              placeholder="Enter state"
              className={INPUT_CLASS}
            />
            {errors.state && (
              <p className="mt-1 text-xs text-rose-600" role="alert">
                {errors.state}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="pi-country" className={LABEL_CLASS}>
              Country *
            </label>
            <input
              id="pi-country"
              type="text"
              maxLength={60}
              value={draft.country}
              onChange={(e) => updateField('country', e.target.value)}
              placeholder="Enter country"
              className={INPUT_CLASS}
            />
            {errors.country && (
              <p className="mt-1 text-xs text-rose-600" role="alert">
                {errors.country}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="pi-pin" className={LABEL_CLASS}>
              PIN Code *
            </label>
            <input
              id="pi-pin"
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              maxLength={6}
              value={draft.pinCode}
              onChange={(e) => updateField('pinCode', filterDigitsOnly(e.target.value, 6))}
              placeholder="Enter 6-digit PIN code"
              className={`${INPUT_CLASS} font-mono`}
            />
            {errors.pinCode && (
              <p className="mt-1 text-xs text-rose-600" role="alert">
                {errors.pinCode}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Professional Information */}
      <div className="space-y-3.5">
        <h4 className="text-xs font-semibold text-slate-500 border-b border-slate-100 pb-2">
          Career Preferences
        </h4>
        <AutoResizeTextarea
          id="pi-objective"
          label="Current Career Objective"
          requiredMark
          minRows={4}
          maxWords={WORD_LIMITS.careerObjective}
          maxLines={LINE_LIMITS.careerObjective}
          value={draft.careerObjective}
          onValueChange={(val) => updateField('careerObjective', val)}
          placeholder="Summarize your technical focus, strengths, and target placement roles..."
          error={errors.careerObjective}
        />

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          <div>
            <label htmlFor="pi-role" className={LABEL_CLASS}>
              Preferred Job Role *
            </label>
            <input
              id="pi-role"
              type="text"
              maxLength={80}
              value={draft.preferredJobRole}
              onChange={(e) => updateField('preferredJobRole', e.target.value)}
              className={INPUT_CLASS}
            />
            {errors.preferredJobRole && (
              <p className="mt-1 text-xs text-rose-600" role="alert">
                {errors.preferredJobRole}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="pi-location" className={LABEL_CLASS}>
              Preferred Job Location *
            </label>
            <input
              id="pi-location"
              type="text"
              maxLength={100}
              value={draft.preferredJobLocation}
              onChange={(e) => updateField('preferredJobLocation', e.target.value)}
              className={INPUT_CLASS}
            />
            {errors.preferredJobLocation && (
              <p className="mt-1 text-xs text-rose-600" role="alert">
                {errors.preferredJobLocation}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="pi-emp-pref" className={LABEL_CLASS}>
              Employment Preference *
            </label>
            <select
              id="pi-emp-pref"
              value={draft.employmentPreference}
              onChange={(e) =>
                updateField('employmentPreference', e.target.value as EmploymentPreference)
              }
              className={INPUT_CLASS}
            >
              <option value="Full-time">Full-time</option>
              <option value="Internship">Internship</option>
              <option value="Full-time & Internship">Full-time &amp; Internship</option>
            </select>
          </div>
        </div>
      </div>

      {/* Form Actions */}
      <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2.5 pt-3 border-t border-slate-100">
        <PrimaryButton
          type="button"
          variant="secondary"
          fullWidth={false}
          onClick={onCancel}
          className="w-full sm:w-auto"
        >
          Cancel
        </PrimaryButton>
        <PrimaryButton type="submit" fullWidth={false} className="w-full sm:w-auto">
          Save Changes
        </PrimaryButton>
      </div>
    </form>
  );
}
