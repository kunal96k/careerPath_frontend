import { ArrowUpDown, SlidersHorizontal } from 'lucide-react';
import type { JobSortOption } from '../../data/jobsMockData';
import { JobSearch } from './JobSearch';

interface JobsHeaderProps {
  totalCount: number;
  filteredCount: number;
  newCount: number;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onSearchClear: () => void;
  activeFilterCount: number;
  onOpenMobileFilters: () => void;
  sortBy: JobSortOption;
  onSortChange: (value: JobSortOption) => void;
}

export function JobsHeader({
  totalCount,
  filteredCount,
  newCount,
  searchQuery,
  onSearchChange,
  onSearchClear,
  activeFilterCount,
  onOpenMobileFilters,
  sortBy,
  onSortChange,
}: JobsHeaderProps) {
  return (
    <section aria-label="Explore job opportunities" className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2">
        <div className="space-y-1">
          <h2 className="font-display text-2xl sm:text-[28px] font-bold tracking-tight text-slate-900 leading-tight">
            Assigned Jobs
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed max-w-2xl">
            Review job opportunities assigned to your profile by the Placement Cell and submit your
            application directly.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-500 shrink-0 pt-1 sm:pt-0">
          <span className="font-semibold text-slate-800 tabular-nums">
            {filteredCount === totalCount
              ? `${totalCount} available jobs`
              : `${filteredCount} of ${totalCount} jobs`}
          </span>
          <span aria-hidden="true" className="text-slate-300">
            ·
          </span>
          <span className="font-semibold text-indigo-700 tabular-nums">
            {newCount} new opportunities
          </span>
        </div>
      </div>

      {/* Search, Filter Trigger & Sort Controls */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
        <JobSearch
          value={searchQuery}
          onChange={onSearchChange}
          onClear={onSearchClear}
        />

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onOpenMobileFilters}
            aria-label={
              activeFilterCount > 0
                ? `Open job filters (${activeFilterCount} active)`
                : 'Open job filters'
            }
            className="lg:hidden flex-1 sm:flex-none inline-flex items-center justify-center gap-2 min-h-[44px] rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap"
          >
            <SlidersHorizontal className="h-4 w-4 text-slate-500" aria-hidden="true" />
            <span>Filters</span>
            {activeFilterCount > 0 && (
              <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-md bg-indigo-600 px-1.5 font-mono text-[11px] font-semibold text-white tabular-nums">
                {activeFilterCount}
              </span>
            )}
          </button>

          <div className="relative flex-1 sm:flex-none">
            <label htmlFor="jobs-sort-select" className="sr-only">
              Sort jobs
            </label>
            <ArrowUpDown
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400"
              aria-hidden="true"
            />
            <select
              id="jobs-sort-select"
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value as JobSortOption)}
              className="w-full sm:w-auto min-h-[44px] appearance-none rounded-xl border border-slate-200 bg-white pl-9 pr-8 py-2 text-sm font-medium text-slate-700 hover:border-slate-300 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-colors cursor-pointer"
            >
              <option value="newest">Sort: Newest First</option>
              <option value="deadline">Sort: Closing Soon</option>
              <option value="salary-high">Sort: Highest Package</option>
            </select>
          </div>
        </div>
      </div>
    </section>
  );
}
