import { ArrowRight, ChevronRight } from 'lucide-react';
import type { ApplicationRecord } from '../../data/dashboardMockData';
import { StatusBadge } from '../common/StatusBadge';
import { CompanyLogoAvatar } from '../admin/companies/CompanySharedComponents';

interface RecentApplicationsProps {
  applications: ApplicationRecord[];
  onSelectApplication: (application: ApplicationRecord) => void;
  onViewAll: () => void;
}

export function RecentApplications({
  applications,
  onSelectApplication,
  onViewAll,
}: RecentApplicationsProps) {
  const visibleItems = applications.slice(0, 4);

  return (
    <section
      aria-label="Recent application activity"
      className="rounded-2xl border border-slate-200/90 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.03)] overflow-hidden"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-slate-200/80 px-5 py-4">
        <div>
          <h3 className="font-display text-base font-semibold text-slate-900">
            Recent Application Activity
          </h3>
          <p className="text-xs text-slate-500">
            Select any application to view its status summary.
          </p>
        </div>
        <button
          type="button"
          onClick={onViewAll}
          className="self-start sm:self-auto inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700 cursor-pointer"
        >
          <span>View All Applications</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>

      {/* Desktop Table */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-100 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <th className="px-5 py-3">Role &amp; Company</th>
              <th className="px-4 py-3">Applied Date</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-5 py-3 text-right">Summary</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {visibleItems.map((app) => (
              <tr key={app.id} className="hover:bg-slate-50/70 transition-colors">
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-3 min-w-0">
                    <CompanyLogoAvatar
                      name={app.company}
                      initials={app.companyInitials}
                      logoTint={app.companyTint}
                      logoUrl={app.companyLogoUrl}
                      size="md"
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 truncate">
                        {app.designation}
                      </p>
                      <p className="text-xs text-slate-500 truncate">
                        {app.company} · {app.location}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3.5 font-mono text-xs text-slate-600 whitespace-nowrap">
                  {app.appliedDate}
                </td>
                <td className="px-4 py-3.5">
                  <StatusBadge status={app.status} />
                </td>
                <td className="px-5 py-3.5 text-right">
                  <button
                    type="button"
                    onClick={() => onSelectApplication(app)}
                    aria-label={`View summary for ${app.designation} at ${app.company}`}
                    className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-indigo-600 hover:bg-indigo-50 transition-colors cursor-pointer"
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

      {/* Mobile Cards */}
      <div className="md:hidden divide-y divide-slate-100">
        {visibleItems.map((app) => (
          <button
            key={app.id}
            type="button"
            onClick={() => onSelectApplication(app)}
            className="w-full flex items-start justify-between gap-3 px-4 py-3.5 text-left hover:bg-slate-50 transition-colors cursor-pointer"
          >
            <div className="flex items-start gap-3 min-w-0">
              <span
                aria-hidden="true"
                className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border font-mono text-xs font-semibold ${app.companyTint}`}
              >
                {app.companyInitials}
              </span>
              <div className="min-w-0 space-y-1">
                <p className="text-sm font-semibold text-slate-900 truncate">{app.designation}</p>
                <p className="text-xs text-slate-500 truncate">
                  {app.company} · {app.location}
                </p>
                <div className="flex flex-wrap items-center gap-2 pt-0.5">
                  <StatusBadge status={app.status} />
                  <span className="font-mono text-[11px] text-slate-400">{app.appliedDate}</span>
                </div>
              </div>
            </div>
            <ChevronRight className="h-4 w-4 text-slate-400 shrink-0 mt-1" aria-hidden="true" />
          </button>
        ))}
      </div>
    </section>
  );
}
