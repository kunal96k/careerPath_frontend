import { ArrowUpDown, ChevronDown, SlidersHorizontal } from 'lucide-react';
import type { ApplicationSortOption } from '../../data/applicationsMockData';
import { ApplicationSearch } from './ApplicationSearch';

interface ApplicationsHeaderProps {
  totalCount: number;
  filteredCount: number;
  lastUpdatedLabel: string;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onSearchClear: () => void;
  activeFilterCount: number;
  onOpenFilters: () => void;
  sortBy: ApplicationSortOption;
  onSortChange: (value: ApplicationSortOption) => void;
}

export function ApplicationsHeader({
  totalCount,
  filteredCount,
  lastUpdatedLabel,
  searchQuery,
  onSearchChange,
  onSearchClear,
  activeFilterCount,
  onOpenFilters,
  sortBy,
  onSortChange,
}: ApplicationsHeaderProps) {
  return (
    <section aria-label="My Applications overview" className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2">
        <div className="space-y-1">
          <h2 className="font-display text-2xl sm:text-[28px] font-bold tracking-tight text-slate-900 leading-tight">
            My Applications
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed max-w-2xl">
            Track your job applications, follow recruitment progress and stay updated on your career
            opportunities.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-500 shrink-0 pt-1 sm:pt-0">
          <span className="font-semibold text-slate-800 tabular-nums">
            {filteredCount === totalCount
              ? `${totalCount} total applications`
              : `${filteredCount} of ${totalCount} applications`}
          </span>
          <span aria-hidden="true" className="text-slate-300">
            ·
          </span>
          <span className="font-mono text-[11px] text-slate-500">
            Last updated {lastUpdatedLabel}
          </span>
        </div>
      </div>

      {/* Search, Filter Button & Sort Controls */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
        <ApplicationSearch
          value={searchQuery}
          onChange={onSearchChange}
          onClear={onSearchClear}
        />

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onOpenFilters}
            aria-label={
              activeFilterCount > 0
                ? `Open application filters (${activeFilterCount} active)`
                : 'Open application filters'
            }
            className={`sm:flex-none inline-flex items-center justify-center gap-2 min-h-[44px] rounded-xl border px-3.5 py-2 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
              activeFilterCount > 0
                ? 'border-indigo-300 bg-indigo-50/70 text-indigo-700 hover:bg-indigo-50'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <SlidersHorizontal className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Filters</span>
            {activeFilterCount > 0 && (
              <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-md bg-indigo-600 px-1.5 font-mono text-[11px] font-semibold text-white tabular-nums">
                {activeFilterCount}
              </span>
            )}
          </button>

          <div className="relative flex-1 sm:flex-none min-w-0">
            <label htmlFor="applications-sort-select" className="sr-only">
              Sort applications
            </label>
            <ArrowUpDown
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400"
              aria-hidden="true"
            />
            <select
              id="applications-sort-select"
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value as ApplicationSortOption)}
              className="w-full sm:w-auto min-h-[44px] appearance-none rounded-xl border border-slate-200 bg-white pl-9 pr-8 py-2 text-sm font-medium text-slate-700 hover:border-slate-300 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-colors cursor-pointer"
            >
              <option value="recent-applied">Recently Applied</option>
              <option value="oldest-applied">Oldest Applied</option>
              <option value="recent-updated">Recently Updated</option>
              <option value="company-asc">Company Name</option>
            </select>
            <ChevronDown
              className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400"
              aria-hidden="true"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
