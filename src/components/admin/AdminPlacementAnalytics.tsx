import { useState } from 'react';
import type {
  ApplicationStatusCount,
  DistributionStatus,
  MonthlyPlacementTrend,
  PlacementOverviewMetrics,
} from '../../data/adminDashboardMockData';
import {
  calculatePlacementPercentage,
  calculateStatusShare,
  sumStatusCounts,
} from '../../utils/adminDashboardHelpers';

interface AdminPlacementAnalyticsProps {
  overview: PlacementOverviewMetrics;
  monthlyTrends: MonthlyPlacementTrend[];
  statusDistribution: ApplicationStatusCount[];
  activeStatusFilter: string;
  onSelectStatusFilter: (status: DistributionStatus) => void;
}

type TrendMetricKey = 'placed' | 'interviews' | 'applications';

const METRIC_LABELS: Record<TrendMetricKey, { label: string; unit: string; color: string }> = {
  placed: { label: 'Placements', unit: 'students placed', color: '#2563EB' },
  interviews: { label: 'Interviews', unit: 'interviews held', color: '#4F46E5' },
  applications: { label: 'Applications', unit: 'applications', color: '#0EA5E9' },
};

export function AdminPlacementAnalytics({
  overview,
  monthlyTrends,
  statusDistribution,
  activeStatusFilter,
  onSelectStatusFilter,
}: AdminPlacementAnalyticsProps) {
  const [selectedMetric, setSelectedMetric] = useState<TrendMetricKey>('placed');
  const [hoveredIndex, setHoveredIndex] = useState<number>(monthlyTrends.length - 2);

  const placementRate = calculatePlacementPercentage(
    overview.placedStudents,
    overview.totalStudents
  );
  const totalDistributionCount = sumStatusCounts(statusDistribution);

  const metricConfig = METRIC_LABELS[selectedMetric];
  const values = monthlyTrends.map((point) => point[selectedMetric]);
  const maxVal = Math.max(...values, 1);
  // Nice rounded y-axis ceiling
  const yMax = Math.ceil(maxVal / 10) * 10 || 10;

  // SVG chart coordinate system
  const svgW = 540;
  const svgH = 196;
  const padLeft = 36;
  const padRight = 16;
  const padTop = 18;
  const padBottom = 30;
  const plotW = svgW - padLeft - padRight;
  const plotH = svgH - padTop - padBottom;
  const stepX = plotW / Math.max(monthlyTrends.length, 1);

  const activePoint = monthlyTrends[hoveredIndex] ?? monthlyTrends[monthlyTrends.length - 1];

  const linePoints = monthlyTrends
    .map((point, idx) => {
      const cx = padLeft + stepX * idx + stepX / 2;
      const cy = padTop + plotH - (point[selectedMetric] / yMax) * plotH;
      return `${cx},${cy}`;
    })
    .join(' ');

  return (
    <section
      id="admin-placement-analytics"
      aria-label="Placement analytics and application distribution"
      className="grid grid-cols-1 xl:grid-cols-12 gap-5 sm:gap-6 items-stretch"
    >
      {/* Left: Placement Overview & Monthly Placement Trends */}
      <div className="xl:col-span-7 rounded-2xl border border-slate-200/90 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.03)] flex flex-col overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-200/80 px-5 py-4">
          <div>
            <h3 className="font-display text-base font-semibold text-slate-900">
              Placement Overview &amp; Monthly Trends
            </h3>
            <p className="text-xs text-slate-500">
              Cohort placement conversion and month-wise hiring momentum.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Monthly chart metric selector"
            className="inline-flex items-center gap-1 rounded-xl bg-slate-100 p-1 self-start sm:self-auto"
          >
            {(['placed', 'interviews', 'applications'] as TrendMetricKey[]).map((key) => {
              const active = selectedMetric === key;
              return (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedMetric(key)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                    active
                      ? 'bg-white text-slate-900 shadow-2xs font-semibold'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {METRIC_LABELS[key].label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Placement Overview Summary Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-100 border-b border-slate-100 bg-slate-50/40">
          <div className="px-4 py-3">
            <p className="text-[11px] font-medium text-slate-500">Total Students</p>
            <p className="mt-0.5 font-mono text-base sm:text-lg font-bold text-slate-900 tabular-nums">
              {overview.totalStudents.toLocaleString()}
            </p>
          </div>
          <div className="px-4 py-3">
            <p className="text-[11px] font-medium text-slate-500">Placed Students</p>
            <p className="mt-0.5 font-mono text-base sm:text-lg font-bold text-emerald-700 tabular-nums">
              {overview.placedStudents.toLocaleString()}
            </p>
          </div>
          <div className="px-4 py-3">
            <p className="text-[11px] font-medium text-slate-500">Seeking Placement</p>
            <p className="mt-0.5 font-mono text-base sm:text-lg font-bold text-slate-900 tabular-nums">
              {overview.seekingPlacement.toLocaleString()}
            </p>
          </div>
          <div className="px-4 py-3">
            <p className="text-[11px] font-medium text-slate-500">Placement Rate</p>
            <div className="mt-0.5 flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
              <p className="font-mono text-base sm:text-lg font-bold text-[#2563EB] dark:text-indigo-300 tabular-nums">
                {placementRate}%
              </p>
              <span className="text-[11px] text-slate-400 font-mono whitespace-nowrap">
                Avg {overview.averagePackageLpa}
              </span>
            </div>
          </div>
        </div>

        {/* Interactive Chart Area */}
        <div className="p-5 flex-1 flex flex-col justify-between gap-3">
          {/* Active Tooltip Readout Strip */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 text-slate-600">
              <span className="font-semibold text-slate-900">{activePoint.month} 2026</span>
              <span aria-hidden="true" className="text-slate-300">
                ·
              </span>
              <span className="font-mono font-semibold text-indigo-700 tabular-nums">
                {activePoint[selectedMetric]} {metricConfig.unit}
              </span>
            </div>
            <div className="flex items-center gap-3 text-[11px] text-slate-500 font-mono tabular-nums">
              <span>Placed: {activePoint.placed}</span>
              <span aria-hidden="true" className="text-slate-300">
                ·
              </span>
              <span>Interviews: {activePoint.interviews}</span>
            </div>
          </div>

          {/* Responsive SVG Bar + Trend Line Chart */}
          <div className="w-full overflow-x-auto">
            <svg
              viewBox={`0 0 ${svgW} ${svgH}`}
              role="img"
              aria-label={`Monthly ${metricConfig.label.toLowerCase()} trend from June to December 2026`}
              className="w-full h-[196px] min-w-[300px] select-none"
            >
              {/* Horizontal Gridlines & Y-Axis Labels */}
              {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
                const y = padTop + plotH * (1 - ratio);
                const labelVal = Math.round(yMax * ratio);
                return (
                  <g key={ratio}>
                    <line
                      x1={padLeft}
                      y1={y}
                      x2={svgW - padRight}
                      y2={y}
                      stroke="currentColor"
                      className="text-slate-200 dark:text-slate-700/70"
                      strokeWidth="1"
                      strokeDasharray={ratio === 0 ? undefined : '3 3'}
                    />
                    <text
                      x={padLeft - 8}
                      y={y + 3.5}
                      textAnchor="end"
                      className="fill-slate-400 text-[10px] font-mono"
                    >
                      {labelVal}
                    </text>
                  </g>
                );
              })}

              {/* Bars */}
              {monthlyTrends.map((point, idx) => {
                const val = point[selectedMetric];
                const barW = Math.min(34, stepX * 0.46);
                const barH = Math.max(3, (val / yMax) * plotH);
                const x = padLeft + stepX * idx + (stepX - barW) / 2;
                const y = padTop + plotH - barH;
                const isSelected = idx === hoveredIndex;

                return (
                  <g
                    key={point.month}
                    onMouseEnter={() => setHoveredIndex(idx)}
                    onClick={() => setHoveredIndex(idx)}
                    className="cursor-pointer"
                  >
                    {/* Invisible wider hover target */}
                    <rect
                      x={padLeft + stepX * idx}
                      y={padTop}
                      width={stepX}
                      height={plotH + padBottom}
                      fill="transparent"
                    />
                    <rect
                      x={x}
                      y={y}
                      width={barW}
                      height={barH}
                      rx={6}
                      fill={metricConfig.color}
                      fillOpacity={isSelected ? 0.92 : 0.22}
                      className="transition-opacity duration-150"
                    />
                    <text
                      x={padLeft + stepX * idx + stepX / 2}
                      y={svgH - 8}
                      textAnchor="middle"
                      className={`text-[11px] font-medium ${
                        isSelected
                          ? 'fill-slate-900 dark:fill-slate-100 font-semibold'
                          : 'fill-slate-500 dark:fill-slate-400'
                      }`}
                    >
                      {point.month}
                    </text>
                  </g>
                );
              })}

              {/* Trend Polyline */}
              <polyline
                fill="none"
                stroke={metricConfig.color}
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={linePoints}
                className="pointer-events-none"
              />

              {/* Data Nodes */}
              {monthlyTrends.map((point, idx) => {
                const cx = padLeft + stepX * idx + stepX / 2;
                const cy = padTop + plotH - (point[selectedMetric] / yMax) * plotH;
                const isSelected = idx === hoveredIndex;

                return (
                  <circle
                    key={`node-${point.month}`}
                    cx={cx}
                    cy={cy}
                    r={isSelected ? 4.5 : 3}
                    stroke={metricConfig.color}
                    strokeWidth={isSelected ? 2.5 : 2}
                    className="fill-white dark:fill-slate-900 pointer-events-none"
                  />
                );
              })}
            </svg>
          </div>
        </div>
      </div>

      {/* Right: Application Status Distribution */}
      <div className="xl:col-span-5 rounded-2xl border border-slate-200/90 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.03)] flex flex-col overflow-hidden">
        <div className="flex items-center justify-between gap-2 border-b border-slate-200/80 px-5 py-4">
          <div>
            <h3 className="font-display text-base font-semibold text-slate-900">
              Application Status Distribution
            </h3>
            <p className="text-xs text-slate-500">
              Click any stage to filter recent applications below.
            </p>
          </div>
          <span className="font-mono text-xs font-semibold text-slate-700 tabular-nums shrink-0">
            {totalDistributionCount.toLocaleString()} total
          </span>
        </div>

        <div className="p-5 flex-1 flex flex-col justify-center space-y-3">
          {statusDistribution.map((item) => {
            const share = calculateStatusShare(item.count, totalDistributionCount);
            const isSelected = activeStatusFilter === item.status;

            return (
              <button
                key={item.status}
                type="button"
                onClick={() => onSelectStatusFilter(item.status)}
                aria-pressed={isSelected}
                className={`w-full text-left rounded-xl px-2.5 py-1.5 -mx-2.5 transition-colors cursor-pointer ${
                  isSelected ? 'bg-indigo-50/70' : 'hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span
                    className={`font-medium ${
                      isSelected ? 'text-indigo-700 font-semibold' : 'text-slate-700'
                    }`}
                  >
                    {item.status}
                  </span>
                  <span className="font-mono text-xs text-slate-600 tabular-nums">
                    <strong className="font-semibold text-slate-900">
                      {item.count.toLocaleString()}
                    </strong>{' '}
                    <span className="text-slate-400">({share}%)</span>
                  </span>
                </div>

                <div className="mt-1.5 h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${item.barClass} transition-all duration-200`}
                    style={{ width: `${Math.max(4, share)}%` }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
