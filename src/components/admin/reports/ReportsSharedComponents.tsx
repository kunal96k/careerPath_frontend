import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Calendar,
  ChevronDown,
  Database,
  Download,
  FileSpreadsheet,
  FileText,
  Filter,
  Loader2,
  RefreshCw,
  RotateCcw,
  Table2,
  TrendingUp,
} from 'lucide-react';
import type {
  DistributionRow,
  MonthlyCountTrendPoint,
} from '../../../utils/adminReportsHelpers';
import type { ReportExportFormat } from '../../../utils/reportExportHelpers';
import { PrimaryButton } from '../../common/PrimaryButton';

export interface ReportKpiItem {
  id: string;
  label: string;
  value: string;
  caption: string;
  icon: React.ComponentType<{ className?: string; 'aria-hidden'?: boolean }>;
  tone: 'blue' | 'emerald' | 'amber' | 'rose' | 'indigo' | 'slate';
}

const KPI_TONE_CLASSES: Record<ReportKpiItem['tone'], string> = {
  blue: 'bg-blue-50 text-[#2563EB]',
  emerald: 'bg-emerald-50 text-emerald-700',
  amber: 'bg-amber-50 text-amber-700',
  rose: 'bg-rose-50 text-rose-700',
  indigo: 'bg-indigo-50 text-indigo-700',
  slate: 'bg-slate-100 text-slate-700',
};

/**
 * Export dropdown supporting genuine Excel (.xlsx), PDF (.pdf), and CSV (.csv) exports
 * with brief loading feedback and keyboard / click-outside dismissal.
 */
export function ExportReportDropdown({
  onExport,
  disabled = false,
  label = 'Export Report',
}: {
  onExport: (format: ReportExportFormat) => void;
  disabled?: boolean;
  label?: string;
}) {
  const [open, setOpen] = useState(false);
  const [exportingFormat, setExportingFormat] = useState<ReportExportFormat | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onDocClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const handleSelect = (format: ReportExportFormat) => {
    setOpen(false);
    setExportingFormat(format);
    window.setTimeout(() => {
      onExport(format);
      setExportingFormat(null);
    }, 180);
  };

  return (
    <div ref={containerRef} className="relative inline-block">
      <PrimaryButton
        type="button"
        variant="brand"
        fullWidth={false}
        disabled={disabled || exportingFormat !== null}
        leftIcon={
          exportingFormat ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
          ) : (
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
          )
        }
        rightIcon={<ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />}
        onClick={() => setOpen((prev) => !prev)}
        className="min-h-[38px]"
      >
        {exportingFormat ? `Exporting ${exportingFormat.toUpperCase()}...` : label}
      </PrimaryButton>

      {open && (
        <div
          role="menu"
          aria-label="Export report formats"
          className="absolute right-0 mt-2 w-52 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg z-30"
        >
          <button
            type="button"
            role="menuitem"
            onClick={() => handleSelect('xlsx')}
            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <FileSpreadsheet className="h-4 w-4 text-emerald-600 shrink-0" aria-hidden="true" />
            <div>
              <p className="font-semibold text-slate-900">Excel (.xlsx)</p>
              <p className="text-[10px] text-slate-500">Workbook with KPIs &amp; table</p>
            </div>
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={() => handleSelect('pdf')}
            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <FileText className="h-4 w-4 text-rose-600 shrink-0" aria-hidden="true" />
            <div>
              <p className="font-semibold text-slate-900">PDF Report (.pdf)</p>
              <p className="text-[10px] text-slate-500">Formatted printable summary</p>
            </div>
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={() => handleSelect('csv')}
            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <Table2 className="h-4 w-4 text-[#2563EB] shrink-0" aria-hidden="true" />
            <div>
              <p className="font-semibold text-slate-900">CSV Data (.csv)</p>
              <p className="text-[10px] text-slate-500">Raw filtered table rows</p>
            </div>
          </button>
        </div>
      )}
    </div>
  );
}

/**
 * Common header for all Reports & Analytics pages with Last Updated timestamp,
 * transparent demonstration-dataset notice, and Export dropdown.
 */
export function ReportsPageHeader({
  title,
  description,
  onExport,
  exportDisabled = false,
  lastUpdated,
}: {
  title: string;
  description: string;
  onExport: (format: ReportExportFormat) => void;
  exportDisabled?: boolean;
  lastUpdated?: string | null;
}) {
  return (
    <div className="rounded-2xl border border-slate-200/90 bg-white px-5 py-4 sm:px-6 sm:py-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="min-w-0">
          <h2 className="font-display text-lg sm:text-xl font-bold text-slate-900 tracking-tight leading-snug">
            {title}
          </h2>
          <p className="mt-0.5 text-xs sm:text-sm text-slate-500 leading-relaxed">
            {description}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <ExportReportDropdown onExport={onExport} disabled={exportDisabled} />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2.5 text-[11px] text-slate-500">
        <span className="inline-flex items-center gap-1.5">
          <Database className="h-3.5 w-3.5 text-[#2563EB]" aria-hidden="true" />
          <span>
            Live database analytics computed from CareerPath Students, Jobs, Applications &amp;
            Placements.
          </span>
        </span>
        <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-slate-600 shrink-0">
          <Calendar className="h-3 w-3 text-slate-400" aria-hidden="true" />
          <span>Last Updated: {lastUpdated || 'Live sync'}</span>
        </span>
      </div>
    </div>
  );
}

/**
 * Active reporting period & filter summary banner.
 */
export function ReportPeriodBanner({
  reportingPeriod,
  appliedFiltersText,
  recordCountLabel,
}: {
  reportingPeriod: string;
  appliedFiltersText: string;
  recordCountLabel: string;
}) {
  return (
    <div className="rounded-xl border border-blue-200/70 bg-blue-50/40 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 min-w-0">
        <span className="font-semibold text-[#172554]">Period: {reportingPeriod}</span>
        <span className="text-slate-300 hidden sm:inline">|</span>
        <span className="text-slate-600 truncate">Filters: {appliedFiltersText}</span>
      </div>
      <span className="font-mono text-[11px] font-semibold text-[#2563EB] shrink-0">
        {recordCountLabel}
      </span>
    </div>
  );
}

/**
 * Common Report Filter Toolbar wrapper with explicit Apply Filters and Reset Filters controls.
 */
export function ReportFilterCard({
  ariaLabel,
  hasPendingChanges,
  hasActiveFilters,
  onApply,
  onReset,
  children,
}: {
  ariaLabel: string;
  hasPendingChanges: boolean;
  hasActiveFilters: boolean;
  onApply: () => void;
  onReset: () => void;
  children: React.ReactNode;
}) {
  return (
    <section
      aria-label={ariaLabel}
      className="rounded-2xl border border-slate-200/90 bg-white p-4 sm:p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] space-y-3.5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
          <Filter className="h-3.5 w-3.5 text-[#2563EB]" aria-hidden="true" />
          <span>Report Filters</span>
          {hasPendingChanges && (
            <span className="rounded-md border border-amber-200 bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-800">
              Unapplied changes
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onReset}
            disabled={!hasActiveFilters && !hasPendingChanges}
            className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset Filters</span>
          </button>
          <PrimaryButton
            type="button"
            variant="brand"
            fullWidth={false}
            onClick={onApply}
            className="min-h-[34px] px-3.5 text-xs"
          >
            Apply Filters
          </PrimaryButton>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">{children}</div>
    </section>
  );
}

/**
 * Responsive KPI cards grid for 6 or 7 report summary KPIs.
 */
export function ReportKpiGrid({
  items,
  ariaLabel,
  columnsClass = 'grid-cols-2 sm:grid-cols-3 xl:grid-cols-6',
}: {
  items: ReportKpiItem[];
  ariaLabel: string;
  columnsClass?: string;
}) {
  return (
    <section aria-label={ariaLabel} className={`grid gap-3.5 ${columnsClass}`}>
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <article
            key={item.id}
            className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)] flex flex-col justify-between gap-2.5 min-w-0"
          >
            <div className="flex items-start justify-between gap-2">
              <p className="text-[11px] font-medium text-slate-500 leading-snug line-clamp-2">
                {item.label}
              </p>
              <span
                className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${KPI_TONE_CLASSES[item.tone]}`}
                aria-hidden="true"
              >
                <Icon className="h-4 w-4" />
              </span>
            </div>
            <div>
              <p className="font-mono text-xl sm:text-2xl font-bold text-slate-900 tabular-nums leading-none">
                {item.value}
              </p>
              <p className="mt-1.5 text-[11px] text-slate-500 truncate">{item.caption}</p>
            </div>
          </article>
        );
      })}
    </section>
  );
}

export function ReportChartCard({
  title,
  subtitle,
  rightBadge,
  children,
}: {
  title: string;
  subtitle: string;
  rightBadge?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] flex flex-col gap-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="font-display text-sm sm:text-base font-bold text-slate-900 leading-snug">
            {title}
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>
        </div>
        {rightBadge && <div className="shrink-0">{rightBadge}</div>}
      </div>
      <div className="flex-1">{children}</div>
    </section>
  );
}

/**
 * Interactive SVG Monthly Trend Bar Comparison Chart (current vs previous period).
 */
export function ReportMonthlyBarChart({
  points,
  currentLabel,
  previousLabel,
  growthPercent,
  barColor = '#2563EB',
}: {
  points: MonthlyCountTrendPoint[];
  currentLabel: string;
  previousLabel: string;
  growthPercent?: number;
  barColor?: string;
}) {
  const maxVal = Math.max(
    1,
    ...points.map((p) => Math.max(p.count, p.previousCount))
  );
  const chartHeight = 152;
  const chartWidth = 420;
  const colW = chartWidth / Math.max(1, points.length);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
        <div className="flex items-center gap-4">
          <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
            <span
              className="h-2.5 w-2.5 rounded-sm"
              style={{ backgroundColor: barColor }}
              aria-hidden="true"
            />
            <span>{currentLabel}</span>
          </span>
          <span className="inline-flex items-center gap-1.5 font-medium text-slate-500">
            <span className="h-2.5 w-2.5 rounded-sm bg-slate-200" aria-hidden="true" />
            <span>{previousLabel}</span>
          </span>
        </div>
        {typeof growthPercent === 'number' && (
          <span className="inline-flex items-center gap-1 rounded-md border border-emerald-200 bg-emerald-50 px-2 py-0.5 font-mono text-[11px] font-semibold text-emerald-700">
            <TrendingUp className="h-3 w-3" aria-hidden="true" />
            <span>{growthPercent >= 0 ? `+${growthPercent}%` : `${growthPercent}%`} trend</span>
          </span>
        )}
      </div>

      <svg
        viewBox={`0 0 ${chartWidth} ${chartHeight + 28}`}
        className="w-full h-48 overflow-visible"
        role="img"
        aria-label={`${currentLabel} monthly trend chart`}
      >
        {[0, 0.25, 0.5, 0.75, 1].map((ratio, idx) => {
          const y = chartHeight - ratio * (chartHeight - 18) + 4;
          return (
            <line
              key={idx}
              x1={0}
              x2={chartWidth}
              y1={y}
              y2={y}
              strokeDasharray="3 3"
              strokeWidth="1"
              className="stroke-slate-200 dark:stroke-slate-700/80"
            />
          );
        })}

        {points.map((pt, idx) => {
          const cx = idx * colW + colW / 2;
          const prevH = Math.max(2, (pt.previousCount / maxVal) * (chartHeight - 24));
          const curH = Math.max(2, (pt.count / maxVal) * (chartHeight - 24));
          return (
            <g key={pt.monthKey}>
              <rect
                x={cx - 17}
                y={chartHeight - prevH + 4}
                width={14}
                height={prevH}
                rx={4}
                className="fill-slate-200 dark:fill-slate-700"
              />
              <rect
                x={cx + 1}
                y={chartHeight - curH + 4}
                width={16}
                height={curH}
                rx={4}
                fill={barColor}
              />
              <text
                x={cx + 9}
                y={chartHeight - curH - 1}
                textAnchor="middle"
                fontSize="10"
                fontWeight="700"
                className="fill-slate-900 dark:fill-slate-100"
              >
                {pt.count}
              </text>
              <text
                x={cx}
                y={chartHeight + 20}
                textAnchor="middle"
                fontSize="11"
                className="fill-slate-500 dark:fill-slate-400"
              >
                {pt.monthLabel}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

const DONUT_HEX_MAP: Record<string, string> = {
  'bg-emerald-500': '#10B981',
  'bg-amber-500': '#F59E0B',
  'bg-[#2563EB]': '#2563EB',
  'bg-indigo-500': '#6366F1',
  'bg-teal-500': '#14B8A6',
  'bg-rose-500': '#F43F5E',
  'bg-slate-400': '#94A3B8',
};

/**
 * Clean SVG Donut Chart + Breakdown Legend.
 */
export function ReportDonutChart({
  rows,
  centerLabel,
  centerValue,
}: {
  rows: DistributionRow[];
  centerLabel: string;
  centerValue: string;
}) {
  const total = rows.reduce((s, r) => s + r.count, 0);
  const radius = 50;
  const circumference = 2 * Math.PI * radius;

  let cumulative = 0;
  const segments = rows
    .filter((r) => r.count > 0)
    .map((r) => {
      const fraction = total > 0 ? r.count / total : 0;
      const dashLength = fraction * circumference;
      const dashOffset = -cumulative * circumference;
      cumulative += fraction;
      return {
        ...r,
        stroke: DONUT_HEX_MAP[r.barClass ?? ''] ?? '#2563EB',
        dashArray: `${dashLength} ${circumference - dashLength}`,
        dashOffset,
      };
    });

  return (
    <div className="flex flex-col sm:flex-row items-center gap-5">
      <div className="relative h-36 w-36 shrink-0">
        <svg viewBox="0 0 132 132" className="h-full w-full -rotate-90" role="img" aria-label={centerLabel}>
          <circle
            cx="66"
            cy="66"
            r={radius}
            fill="none"
            strokeWidth="16"
            className="stroke-slate-100 dark:stroke-slate-800"
          />
          {segments.map((seg) => (
            <circle
              key={seg.label}
              cx="66"
              cy="66"
              r={radius}
              fill="none"
              stroke={seg.stroke}
              strokeWidth="16"
              strokeDasharray={seg.dashArray}
              strokeDashoffset={seg.dashOffset}
            />
          ))}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
          <span className="font-mono text-xl font-bold text-slate-900 tabular-nums leading-none">
            {centerValue}
          </span>
          <span className="mt-1 text-[10px] font-medium text-slate-500">{centerLabel}</span>
        </div>
      </div>

      <div className="flex-1 w-full space-y-2">
        {rows.map((row) => (
          <div key={row.label} className="flex items-center justify-between gap-2 text-xs">
            <span className="flex items-center gap-2 min-w-0">
              <span
                className={`h-2.5 w-2.5 rounded-sm shrink-0 ${row.barClass ?? 'bg-[#2563EB]'}`}
                aria-hidden="true"
              />
              <span className="text-slate-700 font-medium truncate">{row.label}</span>
            </span>
            <span className="font-mono text-slate-800 font-semibold tabular-nums shrink-0">
              {row.count}{' '}
              <span className="text-slate-400 font-normal">({row.percentage}%)</span>
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ReportLoadingState({ label = 'Loading live analytics...' }: { label?: string }) {
  return (
    <section className="rounded-2xl border border-slate-200/90 bg-white px-6 py-12 text-center space-y-2.5">
      <Loader2 className="h-6 w-6 animate-spin text-[#2563EB] mx-auto" aria-hidden="true" />
      <p className="text-sm font-semibold text-slate-800">{label}</p>
      <p className="text-xs text-slate-500">
        Aggregating live CareerPath database records and cohort metrics...
      </p>
    </section>
  );
}

export function ReportErrorBanner({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <div
      role="alert"
      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800"
    >
      <div className="flex items-center gap-2 min-w-0">
        <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" aria-hidden="true" />
        <span className="font-medium truncate">{message}</span>
      </div>
      <button
        type="button"
        onClick={onRetry}
        className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-rose-700 hover:bg-rose-100/60 cursor-pointer shrink-0"
      >
        <RefreshCw className="h-3 w-3" aria-hidden="true" />
        <span>Retry</span>
      </button>
    </div>
  );
}
