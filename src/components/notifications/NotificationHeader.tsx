import {
  ArrowUpDown,
  CalendarDays,
  CheckCheck,
  ChevronDown,
  RotateCcw,
  SlidersHorizontal,
} from 'lucide-react';
import type {
  NotificationDateFilter,
  NotificationSortOption,
} from '../../data/notificationsMockData';
import type { NotificationDateRange } from '../../utils/notificationsFilter';
import { NotificationSearch } from './NotificationSearch';

interface NotificationHeaderProps {
  totalCount: number;
  unreadCount: number;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onSearchClear: () => void;
  sortBy: NotificationSortOption;
  onSortChange: (value: NotificationSortOption) => void;
  dateRange: NotificationDateRange;
  onDateRangeChange: (next: NotificationDateRange) => void;
  hasActiveFilters: boolean;
  onClearFilters: () => void;
  onMarkAllRead: () => void;
  onOpenSettings: () => void;
}

export function NotificationHeader({
  totalCount,
  unreadCount,
  searchQuery,
  onSearchChange,
  onSearchClear,
  sortBy,
  onSortChange,
  dateRange,
  onDateRangeChange,
  hasActiveFilters,
  onClearFilters,
  onMarkAllRead,
  onOpenSettings,
}: NotificationHeaderProps) {
  return (
    <section aria-label="Notifications overview" className="space-y-4">
      <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-3">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="font-display text-2xl sm:text-[28px] font-bold tracking-tight text-slate-900 leading-tight">
              Notifications
            </h2>
            <span className="font-mono text-xs font-medium text-slate-500 tabular-nums">
              {totalCount} total ·{' '}
              <span className={unreadCount > 0 ? 'text-indigo-700 font-semibold' : 'text-slate-500'}>
                {unreadCount} unread
              </span>
            </span>
          </div>
          <p className="text-sm text-slate-600 leading-relaxed max-w-2xl">
            Stay updated with your job applications, interviews, opportunities and important
            announcements.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onMarkAllRead}
            disabled={unreadCount === 0}
            className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 min-h-[42px] rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs sm:text-sm font-semibold text-slate-700 hover:bg-slate-50 hover:border-slate-300 disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer whitespace-nowrap"
          >
            <CheckCheck className="h-4 w-4 text-indigo-600 shrink-0" aria-hidden="true" />
            <span>Mark All as Read</span>
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="Open notification settings"
            className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 min-h-[42px] rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs sm:text-sm font-semibold text-slate-700 hover:bg-slate-50 hover:border-slate-300 transition-colors cursor-pointer whitespace-nowrap"
          >
            <SlidersHorizontal className="h-4 w-4 text-slate-500 shrink-0" aria-hidden="true" />
            <span>Settings</span>
          </button>
        </div>
      </div>

      {/* Search, Date Filter, Sort & Clear Filters Bar */}
      <div className="space-y-2.5">
        <div className="flex flex-col md:flex-row items-stretch md:items-center gap-2.5">
          <NotificationSearch
            value={searchQuery}
            onChange={onSearchChange}
            onClear={onSearchClear}
          />

          <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 shrink-0">
            {/* Date Preset Filter */}
            <div className="relative flex-1 sm:flex-none min-w-[138px]">
              <label htmlFor="notifications-date-select" className="sr-only">
                Filter notifications by date
              </label>
              <CalendarDays
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400"
                aria-hidden="true"
              />
              <select
                id="notifications-date-select"
                value={dateRange.preset}
                onChange={(e) =>
                  onDateRangeChange({
                    ...dateRange,
                    preset: e.target.value as NotificationDateFilter,
                  })
                }
                className="w-full min-h-[44px] appearance-none rounded-xl border border-slate-200 bg-white pl-9 pr-8 py-2 text-sm font-medium text-slate-700 hover:border-slate-300 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-colors cursor-pointer"
              >
                <option value="all">All Dates</option>
                <option value="today">Today</option>
                <option value="last-7">Last 7 Days</option>
                <option value="last-30">Last 30 Days</option>
                <option value="custom">Custom Range</option>
              </select>
              <ChevronDown
                className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400"
                aria-hidden="true"
              />
            </div>

            {/* Sort Select */}
            <div className="relative flex-1 sm:flex-none min-w-[144px]">
              <label htmlFor="notifications-sort-select" className="sr-only">
                Sort notifications
              </label>
              <ArrowUpDown
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400"
                aria-hidden="true"
              />
              <select
                id="notifications-sort-select"
                value={sortBy}
                onChange={(e) => onSortChange(e.target.value as NotificationSortOption)}
                className="w-full min-h-[44px] appearance-none rounded-xl border border-slate-200 bg-white pl-9 pr-8 py-2 text-sm font-medium text-slate-700 hover:border-slate-300 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-colors cursor-pointer"
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="unread-first">Unread First</option>
              </select>
              <ChevronDown
                className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400"
                aria-hidden="true"
              />
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={onClearFilters}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 min-h-[44px] rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs sm:text-sm font-medium text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="h-3.5 w-3.5 text-slate-500 shrink-0" aria-hidden="true" />
                <span>Clear Filters</span>
              </button>
            )}
          </div>
        </div>

        {/* Custom Date Range Inputs */}
        {dateRange.preset === 'custom' && (
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 rounded-xl border border-slate-200/90 bg-white p-3">
            <div className="flex-1 flex items-center gap-2 min-w-0">
              <label
                htmlFor="notif-from-date"
                className="text-xs font-medium text-slate-500 shrink-0"
              >
                From
              </label>
              <input
                id="notif-from-date"
                type="date"
                value={dateRange.fromDate}
                onChange={(e) =>
                  onDateRangeChange({ ...dateRange, fromDate: e.target.value })
                }
                className="flex-1 min-w-0 min-h-[38px] rounded-lg border border-slate-200 bg-slate-50/50 px-2.5 text-xs font-mono text-slate-800 focus:border-indigo-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>
            <div className="flex-1 flex items-center gap-2 min-w-0">
              <label
                htmlFor="notif-to-date"
                className="text-xs font-medium text-slate-500 shrink-0"
              >
                To
              </label>
              <input
                id="notif-to-date"
                type="date"
                value={dateRange.toDate}
                onChange={(e) =>
                  onDateRangeChange({ ...dateRange, toDate: e.target.value })
                }
                className="flex-1 min-w-0 min-h-[38px] rounded-lg border border-slate-200 bg-slate-50/50 px-2.5 text-xs font-mono text-slate-800 focus:border-indigo-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
