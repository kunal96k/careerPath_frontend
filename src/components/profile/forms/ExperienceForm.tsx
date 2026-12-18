import React, { useState } from 'react';
import type { ExperienceType, ProfileExperience } from '../../../data/studentProfileMockData';
import {
  LINE_LIMITS,
  sanitizePlainText,
  WORD_LIMITS,
} from '../../../utils/inputSecurity';
import { validateExperienceRecord } from '../../../utils/profileHelpers';
import { AutoResizeTextarea } from '../../common/AutoResizeTextarea';

interface ExperienceFormProps {
  formId: string;
  initialValue?: ProfileExperience | null;
  onSubmit: (data: Omit<ProfileExperience, 'id'>) => void;
}

const INPUT_CLASS =
  'w-full min-h-[42px] rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/20';
const LABEL_CLASS = 'block text-xs font-semibold text-slate-700 mb-1.5';

export function ExperienceForm({ formId, initialValue, onSubmit }: ExperienceFormProps) {
  const [organization, setOrganization] = useState(initialValue?.organization ?? '');
  const [designation, setDesignation] = useState(initialValue?.designation ?? '');
  const [employmentType, setEmploymentType] = useState<ExperienceType>(
    initialValue?.employmentType ?? 'Internship'
  );
  const [startDate, setStartDate] = useState(initialValue?.startDate ?? '');
  const [endDate, setEndDate] = useState(initialValue?.endDate ?? '');
  const [currentlyWorking, setCurrentlyWorking] = useState(
    initialValue?.currentlyWorking ?? false
  );
  const [location, setLocation] = useState(initialValue?.location ?? '');
  const [description, setDescription] = useState(initialValue?.description ?? '');
  const [responsibilitiesInput, setResponsibilitiesInput] = useState(
    initialValue?.responsibilities.join('\n') ?? ''
  );
  const [technologiesInput, setTechnologiesInput] = useState(
    initialValue?.technologies.join(', ') ?? ''
  );

  const [errors, setErrors] = useState<
    Partial<Record<keyof Omit<ProfileExperience, 'id'>, string>>
  >({});

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const rawResponsibilities = responsibilitiesInput
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);
    const rawTechnologies = technologiesInput
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);

    const rawPayload: Omit<ProfileExperience, 'id'> = {
      organization: organization.trim(),
      designation: designation.trim(),
      employmentType,
      startDate: startDate.trim(),
      endDate: currentlyWorking ? '' : endDate.trim(),
      currentlyWorking,
      location: location.trim(),
      description: description.trim(),
      responsibilities: rawResponsibilities,
      technologies: rawTechnologies,
    };

    const validationErrors = validateExperienceRecord(rawPayload);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    onSubmit({
      ...rawPayload,
      organization: sanitizePlainText(rawPayload.organization),
      designation: sanitizePlainText(rawPayload.designation),
      location: sanitizePlainText(rawPayload.location),
      description: sanitizePlainText(rawPayload.description, { multiline: true }),
      responsibilities: rawPayload.responsibilities
        .map((line) => sanitizePlainText(line))
        .filter(Boolean),
      technologies: rawPayload.technologies
        .map((item) => sanitizePlainText(item))
        .filter(Boolean),
    });
  };

  return (
    <form id={formId} onSubmit={handleSubmit} noValidate className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div>
          <label htmlFor="exp-org" className={LABEL_CLASS}>
            Organization Name *
          </label>
          <input
            id="exp-org"
            type="text"
            maxLength={100}
            value={organization}
            onChange={(e) => {
              setOrganization(e.target.value);
              if (errors.organization) setErrors((prev) => ({ ...prev, organization: undefined }));
            }}
            placeholder="e.g., NovaStack Labs"
            className={INPUT_CLASS}
          />
          {errors.organization && (
            <p className="mt-1 text-xs text-rose-600" role="alert">
              {errors.organization}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="exp-designation" className={LABEL_CLASS}>
            Job Designation *
          </label>
          <input
            id="exp-designation"
            type="text"
            maxLength={100}
            value={designation}
            onChange={(e) => {
              setDesignation(e.target.value);
              if (errors.designation) setErrors((prev) => ({ ...prev, designation: undefined }));
            }}
            placeholder="e.g., Software Development Intern"
            className={INPUT_CLASS}
          />
          {errors.designation && (
            <p className="mt-1 text-xs text-rose-600" role="alert">
              {errors.designation}
            </p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div>
          <label htmlFor="exp-type" className={LABEL_CLASS}>
            Employment Type *
          </label>
          <select
            id="exp-type"
            value={employmentType}
            onChange={(e) => setEmploymentType(e.target.value as ExperienceType)}
            className={INPUT_CLASS}
          >
            <option value="Internship">Internship</option>
            <option value="Work Experience">Work Experience</option>
            <option value="Freelance">Freelance</option>
          </select>
        </div>

        <div>
          <label htmlFor="exp-location" className={LABEL_CLASS}>
            Location *
          </label>
          <input
            id="exp-location"
            type="text"
            maxLength={80}
            value={location}
            onChange={(e) => {
              setLocation(e.target.value);
              if (errors.location) setErrors((prev) => ({ ...prev, location: undefined }));
            }}
            placeholder="e.g., Bengaluru · Hybrid"
            className={INPUT_CLASS}
          />
          {errors.location && (
            <p className="mt-1 text-xs text-rose-600" role="alert">
              {errors.location}
            </p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div>
          <label htmlFor="exp-start" className={LABEL_CLASS}>
            Start Date *
          </label>
          <input
            id="exp-start"
            type="month"
            value={startDate}
            onChange={(e) => {
              setStartDate(e.target.value);
              if (errors.startDate) setErrors((prev) => ({ ...prev, startDate: undefined }));
            }}
            className={`${INPUT_CLASS} font-mono`}
          />
          {errors.startDate && (
            <p className="mt-1 text-xs text-rose-600" role="alert">
              {errors.startDate}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="exp-end" className={LABEL_CLASS}>
            End Date {currentlyWorking ? '(Currently Working)' : '*'}
          </label>
          <input
            id="exp-end"
            type="month"
            value={currentlyWorking ? '' : endDate}
            disabled={currentlyWorking}
            onChange={(e) => {
              setEndDate(e.target.value);
              if (errors.endDate) setErrors((prev) => ({ ...prev, endDate: undefined }));
            }}
            className={`${INPUT_CLASS} font-mono disabled:bg-slate-50 disabled:text-slate-400`}
          />
          {errors.endDate && (
            <p className="mt-1 text-xs text-rose-600" role="alert">
              {errors.endDate}
            </p>
          )}
        </div>
      </div>

      <label className="inline-flex items-center gap-2.5 text-xs sm:text-sm font-medium text-slate-700 cursor-pointer">
        <input
          type="checkbox"
          checked={currentlyWorking}
          onChange={(e) => {
            setCurrentlyWorking(e.target.checked);
            if (e.target.checked) {
              setEndDate('');
              setErrors((prev) => ({ ...prev, endDate: undefined }));
            }
          }}
          className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
        />
        <span>I am currently working in this role</span>
      </label>

      <AutoResizeTextarea
        id="exp-desc"
        label="Role Summary"
        requiredMark
        minRows={3}
        maxWords={WORD_LIMITS.roleSummary}
        maxLines={LINE_LIMITS.roleSummary}
        value={description}
        onValueChange={(val) => {
          setDescription(val);
          if (errors.description) setErrors((prev) => ({ ...prev, description: undefined }));
        }}
        placeholder="Brief overview of your team, responsibilities, and measurable impact..."
        error={errors.description}
      />

      <AutoResizeTextarea
        id="exp-resp"
        label="Key Responsibilities"
        optionalLabel="one per line"
        minRows={4}
        maxWords={WORD_LIMITS.responsibilities}
        maxLines={LINE_LIMITS.responsibilities}
        value={responsibilitiesInput}
        onValueChange={(val) => {
          setResponsibilitiesInput(val);
          if (errors.responsibilities) {
            setErrors((prev) => ({ ...prev, responsibilities: undefined }));
          }
        }}
        placeholder="Built REST APIs in Spring Boot&#10;Improved query performance by 25%"
        error={errors.responsibilities}
      />

      <AutoResizeTextarea
        id="exp-tech"
        label="Technologies Used"
        optionalLabel="comma-separated"
        minRows={2}
        maxWords={WORD_LIMITS.technologies}
        maxLines={LINE_LIMITS.technologies}
        value={technologiesInput}
        onValueChange={(val) => {
          setTechnologiesInput(val);
          if (errors.technologies) setErrors((prev) => ({ ...prev, technologies: undefined }));
        }}
        placeholder="Java, Spring Boot, PostgreSQL, Docker"
        error={errors.technologies}
      />
    </form>
  );
}
