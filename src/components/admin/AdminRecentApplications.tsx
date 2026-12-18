import { ArrowRight, ChevronRight, Filter, RotateCcw, Search, X } from 'lucide-react';
import {
  APPLICATION_STATUS_FILTER_OPTIONS,
  type AdminApplicationRecord,
} from '../../data/adminDashboardMockData';
import { StatusBadge } from '../common/StatusBadge';

interface AdminRecentApplicationsProps {
  applications: AdminApplicationRecord[];
  totalCount: number;
  searchQuery: string;
  statusFilter: string;
  onSearchChange: (value: string) => void;
  onStatusFilterChange: (status: string) => void;
  onResetFilters: () => void;
  onSelectApplication: (application: AdminApplicationRecord) => void;
  onViewAll: () => void;
}

export function AdminRecentApplications({
  applications,
  totalCount,
  searchQuery,
  statusFilter,
  onSearchChange,
  onStatusFilterChange,
  onResetFilters,
  onSelectApplication,
  onViewAll,
}: AdminRecentApplicationsProps) {
  const hasActiveFilter = searchQuery.trim().length > 0 || statusFilter !== 'All';

  return (
    <section
      id="admin-recent-applications"
      aria-label="Recent student applications"
      className="rounded-2xl border border-slate-200/90 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.03)] overflow-hidden"
    >
      {/* Header + Controls */}
      <div className="border-b border-slate-200/80 px-5 py-4 space-y-3.5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h3 className="font-display text-base font-semibold text-slate-900">
              Recent Applications
            </h3>
            <p className="text-xs text-slate-500">
              Showing{' '}
              <span className="font-mono font-semibold text-slate-700 tabular-nums">
                {applications.length}
              </span>{' '}
              of{' '}
              <span className="font-mono font-semibold text-slate-700 tabular-nums">
                {totalCount}
              </span>{' '}
              latest student submissions
            </p>
          </div>

          <button
            type="button"
            onClick={onViewAll}
            className="self-start sm:self-auto inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>View All Applications</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        {/* Search & Status Filter Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
          <div className="relative flex-1 min-w-0">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder="Filter by student name, ID, company, or role..."
              aria-label="Filter recent applications"
              className="h-10 w-full rounded-xl border border-slate-200/90 bg-slate-50/70 pl-9 pr-8 text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:bg-white focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Clear applications search"
                className="absolute right-2 top-1/2 -translate-y-1/2 inline-flex h-6 w-6 items-center justify-center rounded-md text-slate-400 hover:bg-slate-200/70 hover:text-slate-700 cursor-pointer"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="relative flex items-center flex-1 sm:flex-initial">
              <Filter
                className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-slate-400"
                aria-hidden="true"
              />
              <select
                value={statusFilter}
                onChange={(event) => onStatusFilterChange(event.target.value)}
                aria-label="Filter applications by status"
                className="h-10 w-full sm:w-auto min-w-[175px] rounded-xl border border-slate-200/90 bg-slate-50/70 pl-8 pr-8 text-xs font-medium text-slate-700 focus:bg-white focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 cursor-pointer"
              >
                {APPLICATION_STATUS_FILTER_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option === 'All' ? 'All Statuses' : option}
                  </option>
                ))}
              </select>
            </div>

            {hasActiveFilter && (
              <button
                type="button"
                onClick={onResetFilters}
                aria-label="Reset application filters"
                className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-slate-200/90 bg-white px-3 text-xs font-semibold text-slate-600 hover:bg-slate-50 hover:text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Empty Filter State */}
      {applications.length === 0 ? (
        <div className="px-5 py-12 text-center space-y-2.5">
          <p className="font-display text-sm font-semibold text-slate-900">
            No matching applications found
          </p>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Try adjusting your search keywords or selecting a different status filter.
          </p>
          <div className="pt-1">
            <button
              type="button"
              onClick={onResetFilters}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-indigo-600 hover:bg-indigo-50/60 transition-colors cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Clear Filters</span>
            </button>
          </div>
        </div>
      ) : (
        <>
          {/* Desktop Table (md+) */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="pl-5 pr-3 py-3 whitespace-nowrap">Student Name</th>
                  <th className="px-3 py-3 whitespace-nowrap">Student ID</th>
                  <th className="px-3 py-3 whitespace-nowrap">Company</th>
                  <th className="px-3 py-3 whitespace-nowrap">Job Role</th>
                  <th className="px-3 py-3 whitespace-nowrap">Applied</th>
                  <th className="px-3 py-3 whitespace-nowrap">Status</th>
                  <th className="pl-3 pr-5 py-3 text-right whitespace-nowrap">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {applications.map((app) => (
                  <tr key={app.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="pl-5 pr-3 py-3.5">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          aria-hidden="true"
                          className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border font-mono text-[11px] font-bold ${app.studentAvatarTint}`}
                        >
                          {app.studentInitials}
                        </span>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-slate-900 truncate">
                            {app.studentName}
                          </p>
                          <p className="text-[11px] text-slate-500 truncate max-w-[165px]">
                            {app.cohort}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3.5 font-mono text-xs text-slate-600 tabular-nums whitespace-nowrap">
                      {app.studentId}
                    </td>
                    <td className="px-3 py-3.5 text-xs sm:text-sm font-medium text-slate-800 max-w-[138px] truncate">
                      {app.company}
                    </td>
                    <td className="px-3 py-3.5 text-xs sm:text-sm text-slate-600 max-w-[175px] truncate">
                      {app.jobRole}
                    </td>
                    <td className="px-3 py-3.5 font-mono text-xs text-slate-500 tabular-nums whitespace-nowrap">
                      {app.appliedDate}
                    </td>
                    <td className="px-3 py-3.5">
                      <StatusBadge status={app.status} />
                    </td>
                    <td className="pl-3 pr-5 py-3.5 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onSelectApplication(app)}
                        aria-label={`View details for ${app.studentName} application to ${app.company}`}
                        className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-semibold text-indigo-600 hover:bg-indigo-50 transition-colors cursor-pointer"
                      >
                        <span>Details</span>
                        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Responsive Card List (< md) */}
          <div className="md:hidden divide-y divide-slate-100">
            {applications.map((app) => (
              <div key={app.id} className="px-4 py-3.5 space-y-2.5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-2.5 min-w-0">
                    <span
                      aria-hidden="true"
                      className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border font-mono text-xs font-bold ${app.studentAvatarTint}`}
                    >
                      {app.studentInitials}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 truncate">
                        {app.studentName}
                      </p>
                      <p className="font-mono text-[11px] text-slate-500 tabular-nums">
                        {app.studentId}
                      </p>
                    </div>
                  </div>
                  <StatusBadge status={app.status} />
                </div>

                <div className="text-xs text-slate-600 space-y-0.5 pl-11.5">
                  <p className="font-medium text-slate-800">{app.jobRole}</p>
                  <p className="text-slate-500">
                    {app.company} · <span className="font-mono">{app.appliedDate}</span>
                  </p>
                </div>

                <div className="pl-11.5 pt-0.5">
                  <button
                    type="button"
                    onClick={() => onSelectApplication(app)}
                    aria-label={`View details for ${app.studentName} application to ${app.company}`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700 cursor-pointer"
                  >
                    <span>View Details</span>
                    <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
