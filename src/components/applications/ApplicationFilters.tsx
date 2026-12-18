import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import {
  APPLICATION_CATEGORIES,
  APPLICATION_STATUS_LIST,
  APPLIED_DATE_RANGES,
  type AppliedDateRange,
  type JobCategory,
} from '../../data/applicationsMockData';
import type { ApplicationStatus } from '../../data/dashboardMockData';
import { JOB_FILTER_OPTIONS, type JobType } from '../../data/jobsMockData';
import {
  INITIAL_APPLICATION_FILTERS,
  type ApplicationAdvancedFilters,
} from '../../utils/applicationsFilter';
import { Modal } from '../common/Modal';
import { PrimaryButton } from '../common/PrimaryButton';

interface ApplicationFiltersProps {
  activeStatusTab: ApplicationStatus | 'All';
  onSelectStatusTab: (status: ApplicationStatus | 'All') => void;
  totalCount: number;
  statusCounts: Record<ApplicationStatus, number>;
  appliedFilters: ApplicationAdvancedFilters;
  onApplyFilters: (next: ApplicationAdvancedFilters) => void;
  onClearAllFilters: () => void;
  availableCompanies: string[];
  drawerOpen: boolean;
  onCloseDrawer: () => void;
}

export function ApplicationFilters({
  activeStatusTab,
  onSelectStatusTab,
  totalCount,
  statusCounts,
  appliedFilters,
  onApplyFilters,
  onClearAllFilters,
  availableCompanies,
  drawerOpen,
  onCloseDrawer,
}: ApplicationFiltersProps) {
  const [draft, setDraft] = useState<ApplicationAdvancedFilters>(appliedFilters);

  useEffect(() => {
    if (drawerOpen) {
      setDraft(appliedFilters);
    }
  }, [drawerOpen, appliedFilters]);

  const toggleStatus = (status: ApplicationStatus) => {
    setDraft((prev) => ({
      ...prev,
      statuses: prev.statuses.includes(status)
        ? prev.statuses.filter((s) => s !== status)
        : [...prev.statuses, status],
    }));
  };

  const toggleEmploymentType = (type: JobType) => {
    setDraft((prev) => ({
      ...prev,
      employmentTypes: prev.employmentTypes.includes(type)
        ? prev.employmentTypes.filter((t) => t !== type)
        : [...prev.employmentTypes, type],
    }));
  };

  const handleApply = () => {
    onApplyFilters(draft);
    onCloseDrawer();
  };

  const handleClear = () => {
    setDraft(INITIAL_APPLICATION_FILTERS);
    onClearAllFilters();
    onCloseDrawer();
  };

  const activeBadges: { label: string; onRemove: () => void }[] = [];
  for (const status of appliedFilters.statuses) {
    activeBadges.push({
      label: `Status: ${status}`,
      onRemove: () =>
        onApplyFilters({
          ...appliedFilters,
          statuses: appliedFilters.statuses.filter((s) => s !== status),
        }),
    });
  }
  for (const type of appliedFilters.employmentTypes) {
    activeBadges.push({
      label: `Type: ${type}`,
      onRemove: () =>
        onApplyFilters({
          ...appliedFilters,
          employmentTypes: appliedFilters.employmentTypes.filter((t) => t !== type),
        }),
    });
  }
  if (appliedFilters.appliedDateRange !== 'All') {
    activeBadges.push({
      label: `Applied: ${appliedFilters.appliedDateRange}`,
      onRemove: () => onApplyFilters({ ...appliedFilters, appliedDateRange: 'All' }),
    });
  }
  if (appliedFilters.company !== 'All') {
    activeBadges.push({
      label: `Company: ${appliedFilters.company}`,
      onRemove: () => onApplyFilters({ ...appliedFilters, company: 'All' }),
    });
  }
  if (appliedFilters.jobCategory !== 'All') {
    activeBadges.push({
      label: `Category: ${appliedFilters.jobCategory}`,
      onRemove: () => onApplyFilters({ ...appliedFilters, jobCategory: 'All' }),
    });
  }

  const tabs: { value: ApplicationStatus | 'All'; label: string; count: number }[] = [
    { value: 'All', label: 'All Applications', count: totalCount },
    ...APPLICATION_STATUS_LIST.map((status) => ({
      value: status,
      label: status,
      count: statusCounts[status] || 0,
    })),
  ];

  return (
    <div className="space-y-3 min-w-0">
      {/* Status Tabs: Fit to content and wrap cleanly across desktop, tablet, and mobile */}
      <div
        role="tablist"
        aria-label="Filter applications by status"
        className="inline-flex flex-wrap w-fit max-w-full items-center gap-1.5 rounded-2xl border border-slate-200/90 bg-white p-1.5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
      >
        {tabs.map((tab) => {
          const isSelected = activeStatusTab === tab.value;
          return (
            <button
              key={tab.value}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => onSelectStatusTab(tab.value)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 sm:py-2 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                isSelected
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`font-mono text-[11px] tabular-nums ${
                  isSelected ? 'text-indigo-100' : 'text-slate-400'
                }`}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Active Advanced Filter Indicators */}
      {activeBadges.length > 0 && (
        <div
          aria-label="Active application filters"
          className="flex flex-wrap items-center gap-2 text-xs"
        >
          <span className="text-slate-500 font-medium">Active filters:</span>
          {activeBadges.map((badge) => (
            <span
              key={badge.label}
              className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200/80 bg-indigo-50/70 px-2.5 py-1 font-medium text-indigo-800"
            >
              <span>{badge.label}</span>
              <button
                type="button"
                onClick={badge.onRemove}
                aria-label={`Remove ${badge.label}`}
                className="inline-flex h-4 w-4 items-center justify-center rounded hover:bg-indigo-100 text-indigo-600 cursor-pointer"
              >
                <X className="h-3 w-3" aria-hidden="true" />
              </button>
            </span>
          ))}
          <button
            type="button"
            onClick={onClearAllFilters}
            className="text-xs font-semibold text-slate-600 hover:text-slate-900 underline underline-offset-2 cursor-pointer ml-1"
          >
            Clear All
          </button>
        </div>
      )}

      {/* Advanced Filters Modal / Drawer */}
      <Modal
        isOpen={drawerOpen}
        onClose={onCloseDrawer}
        title="Filter Applications"
        subtitle="Narrow your tracked applications by status, role type, applied date, company, or category"
        maxWidthClass="max-w-xl"
        fullScreenMobile
        footer={
          <div className="w-full flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-2.5">
            <PrimaryButton
              type="button"
              variant="secondary"
              fullWidth={false}
              onClick={handleClear}
              className="w-full sm:w-auto"
            >
              Clear All
            </PrimaryButton>
            <PrimaryButton
              type="button"
              fullWidth={false}
              onClick={handleApply}
              className="w-full sm:w-auto"
            >
              Apply Filters
            </PrimaryButton>
          </div>
        }
      >
        <div className="space-y-6">
          {/* Application Status */}
          <fieldset className="space-y-2.5">
            <legend className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Application Status
            </legend>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {APPLICATION_STATUS_LIST.map((status) => {
                const checked = draft.statuses.includes(status);
                return (
                  <label
                    key={status}
                    className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-sm cursor-pointer transition-colors ${
                      checked
                        ? 'border-indigo-300 bg-indigo-50/60 text-indigo-900'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleStatus(status)}
                        className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                      />
                      <span className="truncate">{status}</span>
                    </span>
                    <span className="font-mono text-xs text-slate-400 tabular-nums">
                      {statusCounts[status] || 0}
                    </span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          {/* Employment Type */}
          <fieldset className="space-y-2.5">
            <legend className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Employment Type
            </legend>
            <div className="grid grid-cols-2 gap-2">
              {JOB_FILTER_OPTIONS.jobTypes.map((type) => {
                const checked = draft.employmentTypes.includes(type);
                return (
                  <label
                    key={type}
                    className={`flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-sm cursor-pointer transition-colors ${
                      checked
                        ? 'border-indigo-300 bg-indigo-50/60 text-indigo-900'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleEmploymentType(type)}
                      className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                    />
                    <span>{type}</span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          {/* Applied Date, Company & Job Category */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label
                htmlFor="filter-applied-date"
                className="block text-xs font-semibold uppercase tracking-wider text-slate-500"
              >
                Applied Date
              </label>
              <select
                id="filter-applied-date"
                value={draft.appliedDateRange}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    appliedDateRange: e.target.value as AppliedDateRange,
                  }))
                }
                className="w-full min-h-[42px] rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-800 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              >
                {APPLIED_DATE_RANGES.map((range) => (
                  <option key={range} value={range}>
                    {range === 'All' ? 'Any time' : range}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="filter-company"
                className="block text-xs font-semibold uppercase tracking-wider text-slate-500"
              >
                Company
              </label>
              <select
                id="filter-company"
                value={draft.company}
                onChange={(e) => setDraft((prev) => ({ ...prev, company: e.target.value }))}
                className="w-full min-h-[42px] rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-800 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              >
                <option value="All">All companies</option>
                {availableCompanies.map((company) => (
                  <option key={company} value={company}>
                    {company}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="filter-category"
                className="block text-xs font-semibold uppercase tracking-wider text-slate-500"
              >
                Job Category
              </label>
              <select
                id="filter-category"
                value={draft.jobCategory}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    jobCategory: e.target.value as JobCategory | 'All',
                  }))
                }
                className="w-full min-h-[42px] rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-800 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              >
                <option value="All">All categories</option>
                {APPLICATION_CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
}
