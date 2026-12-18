import React, { useMemo, useState } from 'react';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eye,
  Users,
} from 'lucide-react';
import type {
  AdminInterviewRecord,
  InterviewStatus,
} from '../../../data/adminInterviewsMockData';
import {
  formatTimeRange,
  getMonthCalendarDays,
  getWeekDatesFromIso,
  shiftIsoDate,
  type InterviewLookupMaps,
} from '../../../utils/adminInterviewsHelpers';
import { getTodayIstIso } from '../../../utils/interviewRoundHelpers';
import { formatIsoDateDisplay } from '../../../utils/adminStudentsHelpers';
import {
  InterviewModeBadge,
  InterviewStatusBadge,
} from './InterviewSharedComponents';

export type CalendarViewMode = 'month' | 'week' | 'day';

const WEEKDAY_HEADERS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

function getStatusPillClasses(status: InterviewStatus): string {
  switch (status) {
    case 'Scheduled':
      return 'bg-blue-50 text-[#1D4ED8] border-blue-200 hover:bg-blue-100';
    case 'Rescheduled':
      return 'bg-amber-50 text-amber-900 border-amber-200 hover:bg-amber-100';
    case 'Completed':
      return 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100';
    case 'Cancelled':
      return 'bg-rose-50 text-rose-800 border-rose-200 hover:bg-rose-100';
    default:
      return 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200';
  }
}

function formatDayShortLabel(iso: string): { weekday: string; dayNum: number } {
  const d = new Date(`${iso}T00:00:00Z`);
  return {
    weekday: WEEKDAY_HEADERS[d.getUTCDay()],
    dayNum: d.getUTCDate(),
  };
}

export function InterviewCalendarView({
  interviews,
  lookups,
  onSelectInterview,
  referenceDate = getTodayIstIso(),
}: {
  interviews: AdminInterviewRecord[];
  lookups: InterviewLookupMaps;
  onSelectInterview: (interview: AdminInterviewRecord) => void;
  referenceDate?: string;
}) {
  const [viewMode, setViewMode] = useState<CalendarViewMode>('month');
  const [anchorDate, setAnchorDate] = useState<string>(referenceDate);
  const [selectedDate, setSelectedDate] = useState<string>(referenceDate);

  const interviewsByDate = useMemo(() => {
    const map = new Map<string, AdminInterviewRecord[]>();
    for (const item of interviews) {
      const list = map.get(item.date) ?? [];
      list.push(item);
      map.set(item.date, list);
    }
    for (const [, list] of map) {
      list.sort((a, b) => a.startTime.localeCompare(b.startTime));
    }
    return map;
  }, [interviews]);

  const anchorParts = useMemo(() => {
    const [y, m] = anchorDate.split('-').map(Number);
    return { year: y || 2026, monthIndex: (m || 12) - 1 };
  }, [anchorDate]);

  const monthCells = useMemo(
    () => getMonthCalendarDays(anchorParts.year, anchorParts.monthIndex),
    [anchorParts]
  );

  const weekDates = useMemo(() => getWeekDatesFromIso(anchorDate), [anchorDate]);

  const handleNavigate = (direction: -1 | 1) => {
    if (viewMode === 'month') {
      const next = new Date(
        Date.UTC(anchorParts.year, anchorParts.monthIndex + direction, 1)
      );
      const iso = next.toISOString().slice(0, 10);
      setAnchorDate(iso);
      setSelectedDate(iso);
    } else if (viewMode === 'week') {
      const nextIso = shiftIsoDate(anchorDate, direction * 7);
      setAnchorDate(nextIso);
      setSelectedDate(nextIso);
    } else {
      const nextIso = shiftIsoDate(anchorDate, direction);
      setAnchorDate(nextIso);
      setSelectedDate(nextIso);
    }
  };

  const handleToday = () => {
    setAnchorDate(referenceDate);
    setSelectedDate(referenceDate);
  };

  const periodTitle = useMemo(() => {
    if (viewMode === 'month') {
      return `${MONTH_NAMES[anchorParts.monthIndex]} ${anchorParts.year}`;
    }
    if (viewMode === 'week') {
      return `${formatIsoDateDisplay(weekDates[0])} – ${formatIsoDateDisplay(weekDates[6])}`;
    }
    return formatIsoDateDisplay(anchorDate);
  }, [viewMode, anchorParts, weekDates, anchorDate]);

  const selectedDateInterviews = interviewsByDate.get(selectedDate) ?? [];
  const dayViewInterviews = interviewsByDate.get(anchorDate) ?? [];

  return (
    <div className="space-y-4">
      {/* Calendar Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3.5">
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center rounded-xl border border-slate-200 bg-white overflow-hidden">
            <button
              type="button"
              aria-label="Previous period"
              onClick={() => handleNavigate(-1)}
              className="inline-flex h-8 w-8 items-center justify-center text-slate-600 hover:bg-slate-50 cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={handleToday}
              className="h-8 px-3 text-xs font-semibold text-slate-700 border-x border-slate-200 hover:bg-slate-50 cursor-pointer"
            >
              Today
            </button>
            <button
              type="button"
              aria-label="Next period"
              onClick={() => handleNavigate(1)}
              className="inline-flex h-8 w-8 items-center justify-center text-slate-600 hover:bg-slate-50 cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
          <h3 className="font-display text-sm sm:text-base font-bold text-slate-900">
            {periodTitle}
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Status Legend */}
          <div className="hidden md:flex items-center gap-2.5 text-[11px] font-medium text-slate-600">
            <span className="inline-flex items-center gap-1">
              <span className="h-2.5 w-2.5 rounded-full bg-[#2563EB]" aria-hidden="true" />
              Scheduled
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2.5 w-2.5 rounded-full bg-amber-500" aria-hidden="true" />
              Rescheduled
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" aria-hidden="true" />
              Completed
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2.5 w-2.5 rounded-full bg-rose-500" aria-hidden="true" />
              Cancelled
            </span>
          </div>

          <div
            role="group"
            aria-label="Calendar view mode"
            className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-0.5"
          >
            {(['month', 'week', 'day'] as CalendarViewMode[]).map((m) => (
              <button
                key={m}
                type="button"
                aria-pressed={viewMode === m}
                onClick={() => setViewMode(m)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-colors cursor-pointer ${
                  viewMode === m
                    ? 'bg-white text-[#2563EB] shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {m}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* MONTH VIEW */}
      {viewMode === 'month' && (
        <div className="space-y-4">
          <div className="overflow-x-auto">
            <div className="min-w-[640px]">
              <div className="grid grid-cols-7 border-b border-slate-200 bg-slate-50/70 rounded-t-xl">
                {WEEKDAY_HEADERS.map((day) => (
                  <div
                    key={day}
                    className="py-2 text-center text-[11px] font-semibold uppercase tracking-wider text-slate-500"
                  >
                    {day}
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-7 border-x border-b border-slate-200/90 rounded-b-xl overflow-hidden divide-x divide-y divide-slate-100">
                {monthCells.map((cell) => {
                  const dayItems = interviewsByDate.get(cell.iso) ?? [];
                  const isToday = cell.iso === referenceDate;
                  const isSelected = cell.iso === selectedDate;
                  return (
                    <div
                      key={cell.iso}
                      className={`min-h-[96px] p-1.5 flex flex-col gap-1 transition-colors ${
                        !cell.inCurrentMonth ? 'bg-slate-50/60' : 'bg-white'
                      } ${isSelected ? 'ring-2 ring-inset ring-[#2563EB]/40 bg-blue-50/20' : ''}`}
                    >
                      <button
                        type="button"
                        onClick={() => setSelectedDate(cell.iso)}
                        className="flex items-center justify-between w-full text-left px-1 py-0.5 rounded-md hover:bg-slate-100/70 cursor-pointer"
                      >
                        <span
                          className={`inline-flex h-6 w-6 items-center justify-center rounded-full font-mono text-[11px] font-bold ${
                            isToday
                              ? 'bg-[#2563EB] text-white'
                              : cell.inCurrentMonth
                                ? 'text-slate-800'
                                : 'text-slate-400'
                          }`}
                        >
                          {cell.dayNum}
                        </span>
                        {dayItems.length > 0 && (
                          <span className="font-mono text-[10px] font-semibold text-slate-500">
                            {dayItems.length}
                          </span>
                        )}
                      </button>

                      <div className="space-y-1">
                        {dayItems.slice(0, 2).map((item) => {
                          const stu = lookups.studentsById.get(item.studentRecordId);
                          const comp = lookups.companiesById.get(item.companyId);
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => onSelectInterview(item)}
                              title={`${item.startTime} · ${stu?.fullName ?? 'Student'} @ ${comp?.name ?? 'Company'} (${item.round})`}
                              className={`w-full text-left rounded-md border px-1.5 py-1 text-[10.5px] leading-tight transition-colors cursor-pointer truncate ${getStatusPillClasses(
                                item.status
                              )}`}
                            >
                              <span className="font-mono font-bold mr-1">{item.startTime}</span>
                              <span className="font-semibold">
                                {stu?.fullName?.split(' ')[0] ?? 'Student'}
                              </span>
                              <span className="opacity-75"> · {comp?.name ?? ''}</span>
                            </button>
                          );
                        })}
                        {dayItems.length > 2 && (
                          <button
                            type="button"
                            onClick={() => setSelectedDate(cell.iso)}
                            className="w-full text-left px-1.5 text-[10px] font-semibold text-[#2563EB] hover:underline cursor-pointer"
                          >
                            +{dayItems.length - 2} more
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Selected Date Agenda Strip */}
          <div className="rounded-xl border border-slate-200/90 bg-slate-50/70 p-4 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <p className="font-display text-xs font-bold text-slate-900">
                Agenda for {formatIsoDateDisplay(selectedDate)}{' '}
                <span className="font-mono text-slate-500 font-medium">
                  ({selectedDateInterviews.length} interview
                  {selectedDateInterviews.length === 1 ? '' : 's'})
                </span>
              </p>
            </div>
            {selectedDateInterviews.length === 0 ? (
              <p className="text-xs text-slate-500 py-2">
                No interviews scheduled on {formatIsoDateDisplay(selectedDate)}.
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {selectedDateInterviews.map((item) => {
                  const stu = lookups.studentsById.get(item.studentRecordId);
                  const comp = lookups.companiesById.get(item.companyId);
                  const job = lookups.jobsById.get(item.jobId);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onSelectInterview(item)}
                      className="text-left rounded-xl border border-slate-200 bg-white p-3 hover:border-[#2563EB]/50 transition-colors flex items-start justify-between gap-3 cursor-pointer"
                    >
                      <div className="min-w-0 space-y-0.5 text-xs">
                        <p className="font-semibold text-slate-900 truncate">
                          {stu?.fullName ?? 'Student'} — {item.round}
                        </p>
                        <p className="text-slate-600 truncate">
                          {job?.title} · {comp?.name}
                        </p>
                        <p className="font-mono text-[11px] text-slate-500">
                          {formatTimeRange(item.startTime, item.endTime)}
                        </p>
                      </div>
                      <div className="flex flex-col items-end gap-1 shrink-0">
                        <InterviewStatusBadge status={item.status} />
                        <InterviewModeBadge mode={item.mode} />
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* WEEK VIEW */}
      {viewMode === 'week' && (
        <div className="grid grid-cols-1 md:grid-cols-7 gap-2.5">
          {weekDates.map((iso) => {
            const { weekday, dayNum } = formatDayShortLabel(iso);
            const dayItems = interviewsByDate.get(iso) ?? [];
            const isToday = iso === referenceDate;
            return (
              <div
                key={iso}
                className={`rounded-xl border p-2.5 min-h-[200px] flex flex-col gap-2 ${
                  isToday
                    ? 'border-[#2563EB]/50 bg-blue-50/20'
                    : 'border-slate-200/90 bg-white'
                }`}
              >
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <span className="text-[11px] font-semibold uppercase text-slate-500">
                    {weekday}
                  </span>
                  <span
                    className={`inline-flex h-6 w-6 items-center justify-center rounded-full font-mono text-xs font-bold ${
                      isToday ? 'bg-[#2563EB] text-white' : 'text-slate-800'
                    }`}
                  >
                    {dayNum}
                  </span>
                </div>

                {dayItems.length === 0 ? (
                  <p className="text-[11px] text-slate-400 py-4 text-center">No slots</p>
                ) : (
                  <div className="space-y-2">
                    {dayItems.map((item) => {
                      const stu = lookups.studentsById.get(item.studentRecordId);
                      const comp = lookups.companiesById.get(item.companyId);
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => onSelectInterview(item)}
                          className={`w-full text-left rounded-lg border p-2 text-[11px] space-y-0.5 transition-colors cursor-pointer ${getStatusPillClasses(
                            item.status
                          )}`}
                        >
                          <p className="font-mono font-bold">
                            {item.startTime}–{item.endTime}
                          </p>
                          <p className="font-semibold truncate">
                            {stu?.fullName ?? 'Student'}
                          </p>
                          <p className="truncate opacity-80">{comp?.name}</p>
                          <p className="text-[10px] opacity-75 truncate">{item.round}</p>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* DAY VIEW */}
      {viewMode === 'day' && (
        <div className="space-y-3">
          {dayViewInterviews.length === 0 ? (
            <div className="flex flex-col items-center justify-center text-center py-12 px-5 rounded-xl border border-dashed border-slate-200">
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-100 text-slate-500 mb-2.5">
                <CalendarIcon className="h-5 w-5" aria-hidden="true" />
              </span>
              <h4 className="font-display text-sm font-bold text-slate-900">
                No interviews scheduled on {formatIsoDateDisplay(anchorDate)}
              </h4>
              <p className="mt-1 text-xs text-slate-500">
                Use the arrows above to jump to another date or return to Today.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {dayViewInterviews.map((item) => {
                const stu = lookups.studentsById.get(item.studentRecordId);
                const comp = lookups.companiesById.get(item.companyId);
                const job = lookups.jobsById.get(item.jobId);
                return (
                  <article
                    key={item.id}
                    className="rounded-xl border border-slate-200/90 bg-white p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-[#2563EB]/40 transition-colors"
                  >
                    <div className="flex items-start gap-3.5 min-w-0">
                      <div className="rounded-xl bg-blue-50 px-3 py-2 text-center shrink-0">
                        <p className="font-mono text-xs font-bold text-[#2563EB]">
                          {item.startTime}
                        </p>
                        <p className="font-mono text-[10px] text-slate-500">{item.endTime}</p>
                      </div>
                      <div className="min-w-0 space-y-1 text-xs">
                        <div className="flex flex-wrap items-center gap-2">
                          <h4 className="font-display text-sm font-bold text-slate-900">
                            {stu?.fullName ?? 'Student'}
                          </h4>
                          <InterviewStatusBadge status={item.status} />
                          <InterviewModeBadge mode={item.mode} />
                        </div>
                        <p className="text-slate-700">
                          <strong>{item.round}</strong> · {job?.title} at{' '}
                          <strong>{comp?.name}</strong>
                        </p>
                        <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500">
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3 w-3" aria-hidden="true" />
                            {formatTimeRange(item.startTime, item.endTime)}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Users className="h-3 w-3" aria-hidden="true" />
                            {item.panelName} ({item.panelMembers.length})
                          </span>
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onSelectInterview(item)}
                      className="inline-flex items-center justify-center gap-1.5 min-h-[36px] rounded-xl border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#2563EB] hover:bg-blue-50 shrink-0 cursor-pointer"
                    >
                      <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>View Details</span>
                    </button>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
