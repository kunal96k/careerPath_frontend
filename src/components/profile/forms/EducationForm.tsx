import React, { useState } from 'react';
import type { EducationRecord, EducationStatus } from '../../../data/studentProfileMockData';
import {
  filterDecimalOnly,
  filterDigitsOnly,
  sanitizePlainText,
} from '../../../utils/inputSecurity';
import { validateEducationRecord } from '../../../utils/profileHelpers';

interface EducationFormProps {
  formId: string;
  initialValue?: EducationRecord | null;
  onSubmit: (data: Omit<EducationRecord, 'id'>) => void;
}

const INPUT_CLASS =
  'w-full min-h-[42px] rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/20';
const LABEL_CLASS = 'block text-xs font-semibold text-slate-700 mb-1.5';

function parseInitialScore(rawScore?: string): { numeric: string; unit: 'CGPA' | '%' } {
  if (!rawScore) return { numeric: '', unit: 'CGPA' };
  const isPercent = rawScore.includes('%');
  const numeric = filterDecimalOnly(rawScore, 6);
  return { numeric, unit: isPercent ? '%' : 'CGPA' };
}

export function EducationForm({ formId, initialValue, onSubmit }: EducationFormProps) {
  const parsedScore = parseInitialScore(initialValue?.score);

  const [draft, setDraft] = useState<Omit<EducationRecord, 'id'>>({
    qualification: initialValue?.qualification ?? 'Undergraduate',
    degreeName: initialValue?.degreeName ?? '',
    specialization: initialValue?.specialization ?? '',
    collegeName: initialValue?.collegeName ?? '',
    universityBoard: initialValue?.universityBoard ?? '',
    startYear: filterDigitsOnly(initialValue?.startYear ?? '', 4),
    passingYear: filterDigitsOnly(initialValue?.passingYear ?? '', 4),
    score: parsedScore.numeric,
    status: initialValue?.status ?? 'Completed',
  });
  const [scoreUnit, setScoreUnit] = useState<'CGPA' | '%'>(parsedScore.unit);

  const [errors, setErrors] = useState<Partial<Record<keyof Omit<EducationRecord, 'id'>, string>>>(
    {}
  );

  const updateField = <K extends keyof Omit<EducationRecord, 'id'>>(
    key: K,
    value: Omit<EducationRecord, 'id'>[K]
  ) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const formattedScore = draft.score.trim()
      ? scoreUnit === '%'
        ? `${draft.score.trim()}%`
        : `${draft.score.trim()} CGPA`
      : '';

    const candidate: Omit<EducationRecord, 'id'> = {
      ...draft,
      score: formattedScore,
    };

    const validationErrors = validateEducationRecord(candidate);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    onSubmit({
      ...candidate,
      qualification: sanitizePlainText(candidate.qualification),
      degreeName: sanitizePlainText(candidate.degreeName),
      specialization: sanitizePlainText(candidate.specialization),
      collegeName: sanitizePlainText(candidate.collegeName),
      universityBoard: sanitizePlainText(candidate.universityBoard),
      startYear: filterDigitsOnly(candidate.startYear, 4),
      passingYear: filterDigitsOnly(candidate.passingYear, 4),
      score: formattedScore,
    });
  };

  return (
    <form id={formId} onSubmit={handleSubmit} noValidate className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div>
          <label htmlFor="edu-qualification" className={LABEL_CLASS}>
            Qualification *
          </label>
          <select
            id="edu-qualification"
            value={draft.qualification}
            onChange={(e) => updateField('qualification', e.target.value)}
            className={INPUT_CLASS}
          >
            <option value="Postgraduate">Postgraduate</option>
            <option value="Undergraduate">Undergraduate</option>
            <option value="Diploma">Diploma</option>
            <option value="Higher Secondary (Class XII)">Higher Secondary (Class XII)</option>
            <option value="Secondary (Class X)">Secondary (Class X)</option>
          </select>
          {errors.qualification && (
            <p className="mt-1 text-xs text-rose-600" role="alert">
              {errors.qualification}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="edu-status" className={LABEL_CLASS}>
            Current Education Status *
          </label>
          <select
            id="edu-status"
            value={draft.status}
            onChange={(e) => updateField('status', e.target.value as EducationStatus)}
            className={INPUT_CLASS}
          >
            <option value="Completed">Completed</option>
            <option value="Pursuing">Pursuing</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div>
          <label htmlFor="edu-degree" className={LABEL_CLASS}>
            Degree / Course Name *
          </label>
          <input
            id="edu-degree"
            type="text"
            maxLength={100}
            value={draft.degreeName}
            onChange={(e) => updateField('degreeName', e.target.value)}
            placeholder="e.g., Bachelor of Engineering"
            className={INPUT_CLASS}
          />
          {errors.degreeName && (
            <p className="mt-1 text-xs text-rose-600" role="alert">
              {errors.degreeName}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="edu-spec" className={LABEL_CLASS}>
            Specialization *
          </label>
          <input
            id="edu-spec"
            type="text"
            maxLength={100}
            value={draft.specialization}
            onChange={(e) => updateField('specialization', e.target.value)}
            placeholder="e.g., Computer Science"
            className={INPUT_CLASS}
          />
          {errors.specialization && (
            <p className="mt-1 text-xs text-rose-600" role="alert">
              {errors.specialization}
            </p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div>
          <label htmlFor="edu-college" className={LABEL_CLASS}>
            College / Institute Name *
          </label>
          <input
            id="edu-college"
            type="text"
            maxLength={120}
            value={draft.collegeName}
            onChange={(e) => updateField('collegeName', e.target.value)}
            placeholder="e.g., TechnoKraft"
            className={INPUT_CLASS}
          />
          {errors.collegeName && (
            <p className="mt-1 text-xs text-rose-600" role="alert">
              {errors.collegeName}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="edu-university" className={LABEL_CLASS}>
            University / Board *
          </label>
          <input
            id="edu-university"
            type="text"
            maxLength={120}
            value={draft.universityBoard}
            onChange={(e) => updateField('universityBoard', e.target.value)}
            placeholder="e.g., Visvesvaraya Technological University"
            className={INPUT_CLASS}
          />
          {errors.universityBoard && (
            <p className="mt-1 text-xs text-rose-600" role="alert">
              {errors.universityBoard}
            </p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <div>
          <label htmlFor="edu-start-year" className={LABEL_CLASS}>
            Start Year *
          </label>
          <input
            id="edu-start-year"
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            maxLength={4}
            value={draft.startYear}
            onChange={(e) => updateField('startYear', filterDigitsOnly(e.target.value, 4))}
            placeholder="2022"
            className={`${INPUT_CLASS} font-mono`}
          />
          {errors.startYear && (
            <p className="mt-1 text-xs text-rose-600" role="alert">
              {errors.startYear}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="edu-pass-year" className={LABEL_CLASS}>
            Passing Year *
          </label>
          <input
            id="edu-pass-year"
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            maxLength={4}
            value={draft.passingYear}
            onChange={(e) => updateField('passingYear', filterDigitsOnly(e.target.value, 4))}
            placeholder="2026"
            className={`${INPUT_CLASS} font-mono`}
          />
          {errors.passingYear && (
            <p className="mt-1 text-xs text-rose-600" role="alert">
              {errors.passingYear}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="edu-score" className={LABEL_CLASS}>
            Percentage / CGPA *
          </label>
          <div className="flex items-stretch gap-1.5">
            <input
              id="edu-score"
              type="text"
              inputMode="decimal"
              maxLength={5}
              value={draft.score}
              onChange={(e) => updateField('score', filterDecimalOnly(e.target.value, 5))}
              placeholder={scoreUnit === 'CGPA' ? '8.6' : '88.5'}
              className={`${INPUT_CLASS} font-mono min-w-0`}
            />
            <select
              aria-label="Score unit"
              value={scoreUnit}
              onChange={(e) => {
                setScoreUnit(e.target.value as 'CGPA' | '%');
                if (errors.score) setErrors((prev) => ({ ...prev, score: undefined }));
              }}
              className="min-h-[42px] shrink-0 rounded-xl border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-700 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            >
              <option value="CGPA">CGPA</option>
              <option value="%">%</option>
            </select>
          </div>
          {errors.score && (
            <p className="mt-1 text-xs text-rose-600" role="alert">
              {errors.score}
            </p>
          )}
        </div>
      </div>
    </form>
  );
}
