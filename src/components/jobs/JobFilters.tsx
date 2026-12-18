import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { SlidersHorizontal, X } from 'lucide-react';
import {
  JOB_FILTER_OPTIONS,
  type DeadlineOption,
  type EducationOption,
  type ExperienceLevel,
  type JobType,
  type SalaryBand,
  type WorkMode,
} from '../../data/jobsMockData';
import {
  countActiveFilters,
  INITIAL_JOB_FILTERS,
  type JobFilterState,
} from '../../utils/jobsFilter';
import { lockPageScroll, unlockPageScroll } from '../../utils/scrollLock';
import { PrimaryButton } from '../common/PrimaryButton';

interface JobFiltersProps {
  appliedFilters: JobFilterState;
  onApplyFilters: (next: JobFilterState) => void;
  onClearAll: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function JobFilters({
  appliedFilters,
  onApplyFilters,
  onClearAll,
  mobileOpen,
  onCloseMobile,
}: JobFiltersProps) {
  const [draft, setDraft] = useState<JobFilterState>(appliedFilters);

  useEffect(() => {
    setDraft(appliedFilters);
  }, [appliedFilters, mobileOpen]);

  useEffect(() => {
    if (!mobileOpen) return;

    lockPageScroll();

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onCloseMobile();
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => {
      unlockPageScroll();
      document.removeEventListener('keydown', handleEscape);
    };
  }, [mobileOpen, onCloseMobile]);

  const toggleJobType = (type: JobType) => {
    setDraft((prev) => ({
      ...prev,
      jobTypes: prev.jobTypes.includes(type)
        ? prev.jobTypes.filter((item) => item !== type)
        : [...prev.jobTypes, type],
    }));
  };

  const toggleWorkMode = (mode: WorkMode) => {
    setDraft((prev) => ({
      ...prev,
      workModes: prev.workModes.includes(mode)
        ? prev.workModes.filter((item) => item !== mode)
        : [...prev.workModes, mode],
    }));
  };

  const handleApply = () => {
    onApplyFilters(draft);
    if (mobileOpen) {
      onCloseMobile();
    }
  };

  const handleClear = () => {
    setDraft(INITIAL_JOB_FILTERS);
    onClearAll();
    if (mobileOpen) {
      onCloseMobile();
    }
  };

  const draftCount = countActiveFilters(draft);

  const selectClass =
    'w-full min-h-[40px] rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-800 hover:border-slate-300 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-colors';

  const renderFilterForm = (idPrefix: string) => (
    <div className="space-y-4">
      {/* Job Type */}
      <fieldset className="space-y-2">
        <legend className="text-xs font-semibold text-slate-800">Job Type</legend>
        <div className="grid grid-cols-2 gap-1.5">
          {JOB_FILTER_OPTIONS.jobTypes.map((type) => (
            <label
              key={type}
              className="flex items-center gap-2 min-h-[34px] text-xs text-slate-700 cursor-pointer select-none"
            >
              <input
                type="checkbox"
                checked={draft.jobTypes.includes(type)}
                onChange={() => toggleJobType(type)}
                className="h-4 w-4 rounded border-slate-300 text-indigo-600 accent-indigo-600 cursor-pointer"
              />
              <span>{type}</span>
            </label>
          ))}
        </div>
      </fieldset>

      {/* Work Mode */}
      <fieldset className="space-y-2 pt-3 border-t border-slate-100">
        <legend className="text-xs font-semibold text-slate-800">Work Mode</legend>
        <div className="grid grid-cols-3 gap-1.5">
          {JOB_FILTER_OPTIONS.workModes.map((mode) => (
            <label
              key={mode}
              className="flex items-center gap-1.5 min-h-[34px] text-xs text-slate-700 cursor-pointer select-none"
            >
              <input
                type="checkbox"
                checked={draft.workModes.includes(mode)}
                onChange={() => toggleWorkMode(mode)}
                className="h-4 w-4 rounded border-slate-300 text-indigo-600 accent-indigo-600 cursor-pointer"
              />
              <span>{mode}</span>
            </label>
          ))}
        </div>
      </fieldset>

      {/* Location */}
      <div className="space-y-1.5 pt-3 border-t border-slate-100">
        <label
          htmlFor={`${idPrefix}-location`}
          className="block text-xs font-semibold text-slate-800"
        >
          Location
        </label>
        <select
          id={`${idPrefix}-location`}
          value={draft.location}
          onChange={(e) => setDraft((prev) => ({ ...prev, location: e.target.value }))}
          className={selectClass}
        >
          <option value="">All locations</option>
          {JOB_FILTER_OPTIONS.locations.map((loc) => (
            <option key={loc} value={loc}>
              {loc}
            </option>
          ))}
        </select>
      </div>

      {/* Experience Level */}
      <div className="space-y-1.5">
        <label
          htmlFor={`${idPrefix}-experience`}
          className="block text-xs font-semibold text-slate-800"
        >
          Experience Level
        </label>
        <select
          id={`${idPrefix}-experience`}
          value={draft.experienceLevel}
          onChange={(e) =>
            setDraft((prev) => ({
              ...prev,
              experienceLevel: e.target.value as ExperienceLevel | '',
            }))
          }
          className={selectClass}
        >
          <option value="">Any experience</option>
          {JOB_FILTER_OPTIONS.experienceLevels.map((exp) => (
            <option key={exp} value={exp}>
              {exp}
            </option>
          ))}
        </select>
      </div>

      {/* Salary Range */}
      <div className="space-y-1.5">
        <label
          htmlFor={`${idPrefix}-salary`}
          className="block text-xs font-semibold text-slate-800"
        >
          Salary Range
        </label>
        <select
          id={`${idPrefix}-salary`}
          value={draft.salaryBand}
          onChange={(e) =>
            setDraft((prev) => ({
              ...prev,
              salaryBand: e.target.value as SalaryBand | '',
            }))
          }
          className={selectClass}
        >
          <option value="">Any package</option>
          {JOB_FILTER_OPTIONS.salaryBands.map((band) => (
            <option key={band} value={band}>
              {band}
            </option>
          ))}
        </select>
      </div>

      {/* Required Skills */}
      <div className="space-y-1.5">
        <label
          htmlFor={`${idPrefix}-skill`}
          className="block text-xs font-semibold text-slate-800"
        >
          Required Skills
        </label>
        <select
          id={`${idPrefix}-skill`}
          value={draft.skill}
          onChange={(e) => setDraft((prev) => ({ ...prev, skill: e.target.value }))}
          className={selectClass}
        >
          <option value="">All skills</option>
          {JOB_FILTER_OPTIONS.skills.map((skill) => (
            <option key={skill} value={skill}>
              {skill}
            </option>
          ))}
        </select>
      </div>

      {/* Education Qualification */}
      <div className="space-y-1.5">
        <label
          htmlFor={`${idPrefix}-education`}
          className="block text-xs font-semibold text-slate-800"
        >
          Education Qualification
        </label>
        <select
          id={`${idPrefix}-education`}
          value={draft.education}
          onChange={(e) =>
            setDraft((prev) => ({
              ...prev,
              education: e.target.value as EducationOption | '',
            }))
          }
          className={selectClass}
        >
          <option value="">Any qualification</option>
          {JOB_FILTER_OPTIONS.educations.map((edu) => (
            <option key={edu} value={edu}>
              {edu}
            </option>
          ))}
        </select>
      </div>

      {/* Application Deadline */}
      <div className="space-y-1.5">
        <label
          htmlFor={`${idPrefix}-deadline`}
          className="block text-xs font-semibold text-slate-800"
        >
          Application Deadline
        </label>
        <select
          id={`${idPrefix}-deadline`}
          value={draft.deadline}
          onChange={(e) =>
            setDraft((prev) => ({
              ...prev,
              deadline: e.target.value as DeadlineOption,
            }))
          }
          className={selectClass}
        >
          {JOB_FILTER_OPTIONS.deadlines.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sticky Left Filter Panel */}
      <aside
        aria-label="Job filters"
        className="hidden lg:block lg:sticky lg:top-20 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] space-y-5"
      >
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 text-indigo-600" aria-hidden="true" />
            <h3 className="font-display text-sm font-bold text-slate-900">Filters</h3>
            {draftCount > 0 && (
              <span className="font-mono text-xs font-semibold text-indigo-600 tabular-nums">
                ({draftCount})
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={handleClear}
            className="text-xs font-medium text-slate-500 hover:text-indigo-600 transition-colors cursor-pointer"
          >
            Clear All
          </button>
        </div>

        {renderFilterForm('desktop-filter')}

        <div className="pt-2 flex flex-col gap-2">
          <PrimaryButton type="button" onClick={handleApply}>
            Apply Filters
          </PrimaryButton>
        </div>
      </aside>

      {/* Mobile Bottom Sheet Filter Drawer */}
      {typeof document !== 'undefined' &&
        createPortal(
          <div
            className={`fixed inset-0 z-50 lg:hidden transition-opacity duration-200 ${
              mobileOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
            }`}
            aria-hidden={!mobileOpen}
          >
            <div
              onClick={onCloseMobile}
              className="fixed inset-0 bg-slate-900/45 backdrop-blur-[2px]"
            />

            <div
              role="dialog"
              aria-modal={mobileOpen}
              aria-label="Filter jobs"
              className={`fixed inset-x-0 bottom-0 z-10 max-h-[88dvh] flex flex-col rounded-t-3xl bg-white border-t border-slate-200 shadow-2xl transition-transform duration-200 ease-out ${
                mobileOpen ? 'translate-y-0' : 'translate-y-full'
              }`}
            >
              <div className="pt-2.5 pb-1 flex justify-center shrink-0" aria-hidden="true">
                <span className="h-1.5 w-10 rounded-full bg-slate-200" />
              </div>

              <div className="flex items-center justify-between px-5 py-3 border-b border-slate-100 shrink-0">
                <div className="flex items-center gap-2">
                  <SlidersHorizontal className="h-4 w-4 text-indigo-600" aria-hidden="true" />
                  <h3 className="font-display text-base font-bold text-slate-900">
                    Filter Opportunities
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={onCloseMobile}
                  aria-label="Close job filters"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 cursor-pointer"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>

              <div className="flex-1 min-h-0 overflow-y-auto px-5 py-4">
                {renderFilterForm('mobile-filter')}
              </div>

              <div className="border-t border-slate-100 bg-slate-50/80 px-5 py-3.5 shrink-0 flex items-center gap-3">
                <PrimaryButton
                  type="button"
                  variant="secondary"
                  onClick={handleClear}
                  className="flex-1"
                >
                  Clear All
                </PrimaryButton>
                <PrimaryButton type="button" onClick={handleApply} className="flex-1">
                  Apply Filters
                </PrimaryButton>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
