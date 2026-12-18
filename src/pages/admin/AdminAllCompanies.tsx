import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  Briefcase,
  Building2,
  Download,
  Edit3,
  Eye,
  FileCheck2,
  FileText,
  Handshake,
  Plus,
  Power,
  RefreshCw,
  Search,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import {
  CompanyDetailsModal,
  type CompanyDetailsTab,
} from '../../components/admin/companies/CompanyDetailsModal';
import {
  AgreementStatusBadge,
  CompanyLogoAvatar,
  CompanyStatusBadge,
  PartnershipStatusBadge,
} from '../../components/admin/companies/CompanySharedComponents';
import {
  ConfirmDialog,
  StudentsPageHeader,
  StudentStatsStrip,
  TableErrorState,
  TableLoadingSkeleton,
  TablePagination,
  ToastBanner,
  downloadTextFile,
  type StatStripItem,
} from '../../components/admin/students/StudentSharedComponents';
import { PrimaryButton } from '../../components/common/PrimaryButton';
import { TableActionMenu } from '../../components/common/TableActionMenu';
import { useAdminCompanies } from '../../context/AdminCompaniesContext';
import { adminCompaniesApi } from '../../utils/companyApi';
import { useServerPagedList } from '../../hooks/useServerPagedList';
import {
  AGREEMENT_STATUS_OPTIONS,
  COMPANY_INDUSTRY_OPTIONS,
  COMPANY_STATUS_OPTIONS,
  PARTNERSHIP_STATUS_OPTIONS,
  type AgreementStatus,
  type CompanyRecord,
  type CompanyStatus,
  type HiringPartnershipStatus,
} from '../../data/adminCompaniesMockData';
import {
  computeCompanySummaryStats,
  exportCompaniesToCsv,
  filterAndSortCompanies,
  getPrimaryRecruiterForCompany,
  getTodayIsoDate,
  isAgreementExpired,
  type CompanySortOption,
} from '../../utils/adminCompaniesHelpers';
import { paginateItems } from '../../utils/adminStudentsHelpers';

export function AdminAllCompanies() {
  const navigate = useNavigate();
  const {
    companies,
    contacts,
    isLoading: contextLoading,
    error: contextError,
    refreshDirectory,
    setCompanyStatus,
    deleteCompany,
  } = useAdminCompanies();

  const [search, setSearch] = useState('');
  const [companyStatusFilter, setCompanyStatusFilter] = useState<'All' | CompanyStatus>('All');
  const [industryFilter, setIndustryFilter] = useState<'All' | string>('All');
  const [partnershipFilter, setPartnershipFilter] = useState<'All' | HiringPartnershipStatus>('All');
  const [agreementFilter, setAgreementFilter] = useState<'All' | AgreementStatus>('All');
  const [sortBy, setSortBy] = useState<CompanySortOption>('dateAdded-desc');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [pageContacts, setPageContacts] = useState(contacts);

  const serverPaged = useServerPagedList<CompanyRecord>({
    mode: 'admin',
    page: currentPage,
    pageSize,
    deps: [
      search,
      companyStatusFilter,
      industryFilter,
      partnershipFilter,
      agreementFilter,
      companies.length,
    ],
    fetcher: async (token, zeroBasedPage, size) => {
      const res = await adminCompaniesApi.listDirectory(token, {
        search,
        companyStatus: companyStatusFilter,
        industry: industryFilter,
        partnershipStatus: partnershipFilter,
        agreementStatus: agreementFilter,
        page: zeroBasedPage,
        size,
      });
      setPageContacts(res.contacts ?? contacts);
      return {
        items: res.companies,
        totalElements: res.totalElements,
        totalPages: res.totalPages,
      };
    },
  });

  const hydratedLogosById = useMemo(
    () => new Map(companies.map((c) => [c.id, c.logoUrl])),
    [companies]
  );

  const displayCompanies = useMemo(
    () =>
      filterAndSortCompanies(
        serverPaged.items.map((c) => ({
          ...c,
          logoUrl: hydratedLogosById.get(c.id) || c.logoUrl || '',
        })),
        pageContacts,
        {
          search: '',
          companyStatus: 'All',
          industry: 'All',
          partnershipStatus: 'All',
          agreementStatus: 'All',
          sortBy,
        }
      ),
    [serverPaged.items, hydratedLogosById, pageContacts, sortBy]
  );

  const [isRefreshing, setIsRefreshing] = useState(false);
  const [toast, setToast] = useState<{ type: 'success' | 'error' | 'info'; message: string } | null>(
    null
  );

  // Row dropdown menu state
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  // Company details modal state
  const [detailsCompanyId, setDetailsCompanyId] = useState<string | null>(null);
  const [detailsTab, setDetailsTab] = useState<CompanyDetailsTab>('overview');

  // Confirmation dialog states
  const [statusTarget, setStatusTarget] = useState<CompanyRecord | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CompanyRecord | null>(null);

  const isLoading = (contextLoading || isRefreshing || serverPaged.isLoading) && displayCompanies.length === 0;
  const hasError = Boolean(contextError || serverPaged.error);
  const stats = useMemo(
    () => computeCompanySummaryStats(companies, getTodayIsoDate()),
    [companies]
  );

  const industryOptions = useMemo(() => {
    const set = new Set<string>(COMPANY_INDUSTRY_OPTIONS);
    companies.forEach((c) => {
      if (c.industry) set.add(c.industry);
    });
    return Array.from(set).sort();
  }, [companies]);

  const filteredCompanies = displayCompanies;

  const pagination = useMemo(
    () => ({
      pageItems: displayCompanies,
      currentPage: Math.min(Math.max(1, currentPage), serverPaged.totalPages),
      totalPages: serverPaged.totalPages,
      totalItems: serverPaged.totalItems,
      startIndex: serverPaged.startIndex,
      endIndex: serverPaged.endIndex,
    }),
    [displayCompanies, currentPage, serverPaged]
  );

  const hasActiveFilters = Boolean(
    search.trim() ||
      companyStatusFilter !== 'All' ||
      industryFilter !== 'All' ||
      partnershipFilter !== 'All' ||
      agreementFilter !== 'All'
  );

  const resetFilters = () => {
    setSearch('');
    setCompanyStatusFilter('All');
    setIndustryFilter('All');
    setPartnershipFilter('All');
    setAgreementFilter('All');
    setSortBy('dateAdded-desc');
    setCurrentPage(1);
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      serverPaged.reload();
      await refreshDirectory();
      setToast({ type: 'info', message: 'Company directory refreshed with latest records.' });
    } catch (err) {
      setToast({
        type: 'error',
        message: err instanceof Error ? err.message : 'Unable to refresh company directory.',
      });
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleExportCsv = () => {
    if (filteredCompanies.length === 0) {
      setToast({ type: 'error', message: 'No matching companies available to export.' });
      return;
    }
    const csv = exportCompaniesToCsv(filteredCompanies, contacts);
    downloadTextFile(
      `CareerPath_Companies_${new Date().toISOString().slice(0, 10)}.csv`,
      csv,
      'text/csv;charset=utf-8'
    );
    setToast({
      type: 'success',
      message: `Exported ${filteredCompanies.length} compan${filteredCompanies.length === 1 ? 'y' : 'ies'} to CSV.`,
    });
  };

  const openDetails = (company: CompanyRecord, tab: CompanyDetailsTab = 'overview') => {
    setOpenMenuId(null);
    setDetailsCompanyId(company.id);
    setDetailsTab(tab);
  };

  const handleConfirmStatusToggle = async () => {
    if (!statusTarget) return;
    const nextStatus: CompanyStatus = statusTarget.companyStatus === 'Active' ? 'Inactive' : 'Active';
    const name = statusTarget.name;
    try {
      await setCompanyStatus(statusTarget.id, nextStatus);
      setToast({
        type: 'success',
        message: `${name} marked as ${nextStatus}.`,
      });
    } catch (err) {
      setToast({
        type: 'error',
        message: err instanceof Error ? err.message : `Unable to update status for ${name}.`,
      });
    } finally {
      setStatusTarget(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    const name = deleteTarget.name;
    try {
      await deleteCompany(deleteTarget.id);
      setToast({
        type: 'success',
        message: `Removed ${name} and its associated records from the company directory.`,
      });
    } catch (err) {
      setToast({
        type: 'error',
        message: err instanceof Error ? err.message : `Unable to remove ${name}.`,
      });
    } finally {
      setDeleteTarget(null);
    }
  };

  const statCards: StatStripItem[] = [
    {
      id: 'total-companies',
      label: 'Total Companies',
      value: stats.totalCompanies,
      caption: 'Registered hiring organizations',
      icon: Building2,
      tone: 'blue',
    },
    {
      id: 'active-partners',
      label: 'Active Hiring Partners',
      value: stats.activeHiringPartners,
      caption: 'Confirmed placement collaborators',
      icon: Handshake,
      tone: 'indigo',
    },
    {
      id: 'active-agreements',
      label: 'Active Agreements',
      value: stats.activeAgreements,
      caption: 'Valid signed MOUs on record',
      icon: FileCheck2,
      tone: 'emerald',
    },
    {
      id: 'currently-hiring',
      label: 'Currently Hiring',
      value: stats.currentlyHiring,
      caption: 'Open for 2026–27 campus drives',
      icon: Briefcase,
      tone: 'amber',
    },
  ];

  return (
    <AdminLayout pageTitle="All Companies" breadcrumbLabel="Companies">
      <div className="space-y-5">
        <StudentsPageHeader
          title="All Companies"
          description="Manage hiring partners, company information, recruiter relationships, and placement agreements."
          actions={
            <>
              <button
                type="button"
                onClick={handleExportCsv}
                className="inline-flex items-center justify-center gap-1.5 min-h-[40px] rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs sm:text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Download className="h-4 w-4 text-slate-500" aria-hidden="true" />
                <span>Export Companies</span>
              </button>
              <PrimaryButton
                type="button"
                variant="brand"
                fullWidth={false}
                onClick={() => navigate('/admin/companies/add')}
                className="min-h-[40px] whitespace-nowrap"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Add Company</span>
              </PrimaryButton>
            </>
          }
        />

        <ToastBanner toast={toast} onDismiss={() => setToast(null)} />

        <StudentStatsStrip items={statCards} ariaLabel="Company management summary metrics" />

        {/* Main Directory Card */}
        <section
          aria-label="Hiring partner companies directory"
          className="rounded-2xl border border-slate-200/90 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.03)] overflow-visible"
        >
          {/* Search & Multi-Facet Filter Toolbar */}
          <div className="p-4 sm:p-5 border-b border-slate-200/80 space-y-3">
            <div className="flex flex-col lg:flex-row lg:items-center gap-2.5">
              <div className="relative flex-1 min-w-0">
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setCurrentPage(1);
                  }}
                  placeholder="Search by company name, industry, recruiter name, or email..."
                  aria-label="Search companies by name, industry, recruiter, or email"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-10 pr-4 py-2.5 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-blue-500/15"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <select
                  aria-label="Sort companies"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as CompanySortOption)}
                  className="min-h-[40px] rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-blue-500/15 cursor-pointer"
                >
                  <option value="dateAdded-desc">Sort: Newest Added</option>
                  <option value="dateAdded-asc">Sort: Oldest Added</option>
                  <option value="name-asc">Sort: Company Name (A–Z)</option>
                  <option value="name-desc">Sort: Company Name (Z–A)</option>
                </select>

                <button
                  type="button"
                  onClick={handleRefresh}
                  aria-label="Refresh company list"
                  className="inline-flex items-center gap-1.5 min-h-[40px] rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`} aria-hidden="true" />
                  <span className="hidden sm:inline">Refresh</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              <select
                aria-label="Filter by company status"
                value={companyStatusFilter}
                onChange={(e) => {
                  setCompanyStatusFilter(e.target.value as 'All' | CompanyStatus);
                  setCurrentPage(1);
                }}
                className="min-h-[38px] rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-blue-500/15 cursor-pointer"
              >
                <option value="All">Status: All Statuses</option>
                {COMPANY_STATUS_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filter by industry"
                value={industryFilter}
                onChange={(e) => {
                  setIndustryFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="min-h-[38px] rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-blue-500/15 cursor-pointer"
              >
                <option value="All">Industry: All Industries</option>
                {industryOptions.map((ind) => (
                  <option key={ind} value={ind}>
                    {ind}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filter by hiring partnership status"
                value={partnershipFilter}
                onChange={(e) => {
                  setPartnershipFilter(e.target.value as 'All' | HiringPartnershipStatus);
                  setCurrentPage(1);
                }}
                className="min-h-[38px] rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-blue-500/15 cursor-pointer"
              >
                <option value="All">Partnership: All Types</option>
                {PARTNERSHIP_STATUS_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filter by agreement status"
                value={agreementFilter}
                onChange={(e) => {
                  setAgreementFilter(e.target.value as 'All' | AgreementStatus);
                  setCurrentPage(1);
                }}
                className="min-h-[38px] rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-blue-500/15 cursor-pointer"
              >
                <option value="All">Agreement: All Statuses</option>
                {AGREEMENT_STATUS_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5 text-xs text-slate-500">
              <p className="font-mono tabular-nums">
                Showing <strong className="text-slate-900">{pagination.totalItems}</strong> of{' '}
                <strong className="text-slate-900">{Math.max(companies.length, pagination.totalItems)}</strong> companies
              </p>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center gap-1 font-semibold text-[#2563EB] hover:text-[#1D4ED8] cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Clear all filters</span>
                </button>
              )}
            </div>
          </div>

          {/* Content States */}
          {isLoading ? (
            <TableLoadingSkeleton rows={6} />
          ) : hasError ? (
            <TableErrorState
              title="Unable to load hiring partner companies"
              description="A temporary issue interrupted loading the companies directory. Retry to restore the latest partner records."
              onRetry={handleRefresh}
            />
          ) : filteredCompanies.length === 0 ? (
            <div className="flex flex-col items-center justify-center text-center py-12 px-5">
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500 mb-3">
                <Building2 className="h-6 w-6" aria-hidden="true" />
              </span>
              <p className="font-display text-sm font-bold text-slate-900">
                No matching companies found
              </p>
              <p className="mt-1 text-xs text-slate-500 max-w-sm leading-relaxed">
                {hasActiveFilters
                  ? 'Try adjusting your search keywords or clearing one of the active status, industry, or agreement filters.'
                  : 'Get started by adding your first hiring partner organization to the TechnoKraft placement directory.'}
              </p>
              <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    Clear All Filters
                  </button>
                )}
                <PrimaryButton
                  type="button"
                  variant="brand"
                  fullWidth={false}
                  onClick={() => navigate('/admin/companies/add')}
                  className="min-h-[38px] text-xs"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Add Company</span>
                </PrimaryButton>
              </div>
            </div>
          ) : (
            <>
              {/* Desktop 9-Column Responsive Table (lg+) — sized cleanly to fit 1116px desktop viewport */}
              <div className="hidden lg:block overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200/80 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                      <th className="py-3 pl-4 pr-2">Company</th>
                      <th className="py-3 px-2">Industry</th>
                      <th className="py-3 px-2">Location</th>
                      <th className="py-3 px-2">Primary Recruiter</th>
                      <th className="py-3 px-2">Contact Email</th>
                      <th className="py-3 px-2">Hiring Partnership</th>
                      <th className="py-3 px-2">Agreement</th>
                      <th className="py-3 px-2">Status</th>
                      <th className="py-3 pl-2 pr-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {pagination.pageItems.map((company) => {
                      const primaryRecruiter = getPrimaryRecruiterForCompany(company.id, contacts);
                      const expired = isAgreementExpired(company.agreement);
                      const isMenuOpen = openMenuId === company.id;

                      return (
                        <tr
                          key={company.id}
                          className="hover:bg-slate-50/70 transition-colors align-middle"
                        >
                          <td className="py-3 pl-4 pr-2 max-w-[175px]">
                            <div className="flex items-center gap-2.5 min-w-0">
                              <CompanyLogoAvatar
                                name={company.name}
                                initials={company.initials}
                                logoTint={company.logoTint}
                                logoUrl={company.logoUrl}
                                size="sm"
                              />
                              <div className="min-w-0">
                                <button
                                  type="button"
                                  onClick={() => openDetails(company, 'overview')}
                                  className="block w-full text-left font-semibold text-slate-900 hover:text-[#2563EB] truncate cursor-pointer"
                                  title={company.name}
                                >
                                  {company.name}
                                </button>
                                <p
                                  className="text-[11px] text-slate-500 truncate"
                                  title={company.website}
                                >
                                  {company.website
                                    ? company.website.replace(/^https?:\/\/(www\.)?/i, '')
                                    : company.companyType}
                                </p>
                              </div>
                            </div>
                          </td>

                          <td className="py-3 px-2 max-w-[125px]">
                            <p className="text-slate-700 truncate" title={company.industry}>
                              {company.industry}
                            </p>
                          </td>

                          <td className="py-3 px-2 max-w-[100px]">
                            <p
                              className="text-slate-700 truncate"
                              title={`${company.address.city}, ${company.address.state}`}
                            >
                              {company.address.city}
                            </p>
                            <p className="text-[11px] text-slate-400 truncate">
                              {company.address.state}
                            </p>
                          </td>

                          <td className="py-3 px-2 max-w-[115px]">
                            {primaryRecruiter ? (
                              <p
                                className="font-medium text-slate-800 truncate"
                                title={primaryRecruiter.fullName}
                              >
                                {primaryRecruiter.fullName}
                              </p>
                            ) : (
                              <span className="text-slate-400 italic">Unassigned</span>
                            )}
                          </td>

                          <td className="py-3 px-2 max-w-[138px]">
                            {primaryRecruiter ? (
                              <p
                                className="text-slate-600 truncate"
                                title={primaryRecruiter.officialEmail}
                              >
                                {primaryRecruiter.officialEmail}
                              </p>
                            ) : (
                              <span className="text-slate-400">—</span>
                            )}
                          </td>

                          <td className="py-3 px-2">
                            <PartnershipStatusBadge status={company.partnershipStatus} />
                          </td>

                          <td className="py-3 px-2">
                            <AgreementStatusBadge
                              status={company.agreement.status}
                              expiredOverride={expired}
                            />
                          </td>

                          <td className="py-3 px-2">
                            <CompanyStatusBadge status={company.companyStatus} />
                          </td>

                          <td className="py-3 pl-2 pr-4 text-right">
                            <div className="relative inline-block text-left">
                              <TableActionMenu
                                isOpen={isMenuOpen}
                                onToggle={() =>
                                  setOpenMenuId((prev) => (prev === company.id ? null : company.id))
                                }
                                onClose={() => setOpenMenuId(null)}
                                triggerAriaLabel={`Actions for ${company.name}`}
                                menuAriaLabel={`Company actions for ${company.name}`}
                                triggerSize="md"
                                menuClassName="w-48 text-left"
                              >
                                <button
                                  type="button"
                                  role="menuitem"
                                  onClick={() => openDetails(company, 'overview')}
                                  className="flex w-full items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                                >
                                  <Eye className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                                  <span>View Company</span>
                                </button>
                                <button
                                  type="button"
                                  role="menuitem"
                                  onClick={() => {
                                    setOpenMenuId(null);
                                    navigate(`/admin/companies/add?edit=${company.id}`);
                                  }}
                                  className="flex w-full items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                                >
                                  <Edit3 className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                                  <span>Edit Company</span>
                                </button>
                                <button
                                  type="button"
                                  role="menuitem"
                                  onClick={() => {
                                    setOpenMenuId(null);
                                    navigate(`/admin/companies/contacts?company=${company.id}`);
                                  }}
                                  className="flex w-full items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                                >
                                  <Users className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                                  <span>Manage Contacts</span>
                                </button>
                                <button
                                  type="button"
                                  role="menuitem"
                                  onClick={() => openDetails(company, 'agreements')}
                                  className="flex w-full items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                                >
                                  <FileText className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                                  <span>View Agreements</span>
                                </button>
                                <div className="my-1 border-t border-slate-100" />
                                <button
                                  type="button"
                                  role="menuitem"
                                  onClick={() => {
                                    setOpenMenuId(null);
                                    setStatusTarget(company);
                                  }}
                                  className="flex w-full items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                                >
                                  <Power className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                                  <span>
                                    {company.companyStatus === 'Active' ? 'Deactivate' : 'Activate'}
                                  </span>
                                </button>
                                <button
                                  type="button"
                                  role="menuitem"
                                  onClick={() => {
                                    setOpenMenuId(null);
                                    setDeleteTarget(company);
                                  }}
                                  className="flex w-full items-center gap-2.5 px-3.5 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 cursor-pointer"
                                >
                                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                  <span>Delete Company</span>
                                </button>
                              </TableActionMenu>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile & Tablet Card Listing (< lg) */}
              <div className="lg:hidden divide-y divide-slate-100">
                {pagination.pageItems.map((company) => {
                  const primaryRecruiter = getPrimaryRecruiterForCompany(company.id, contacts);
                  const expired = isAgreementExpired(company.agreement);

                  return (
                    <article key={company.id} className="p-4 space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <CompanyLogoAvatar
                            name={company.name}
                            initials={company.initials}
                            logoTint={company.logoTint}
                            logoUrl={company.logoUrl}
                          />
                          <div className="min-w-0">
                            <button
                              type="button"
                              onClick={() => openDetails(company, 'overview')}
                              className="text-sm font-bold text-slate-900 hover:text-[#2563EB] truncate block text-left cursor-pointer"
                            >
                              {company.name}
                            </button>
                            <p className="text-xs text-slate-500 truncate">
                              {company.industry} · {company.address.city}
                            </p>
                          </div>
                        </div>
                        <CompanyStatusBadge status={company.companyStatus} />
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        <PartnershipStatusBadge status={company.partnershipStatus} />
                        <AgreementStatusBadge
                          status={company.agreement.status}
                          expiredOverride={expired}
                        />
                      </div>

                      <div className="rounded-xl bg-slate-50/80 px-3 py-2.5 text-xs text-slate-600 space-y-1">
                        <p className="truncate">
                          <span className="text-slate-400">Recruiter: </span>
                          <span className="font-medium text-slate-800">
                            {primaryRecruiter?.fullName ?? 'Unassigned'}
                          </span>
                        </p>
                        {primaryRecruiter && (
                          <p className="truncate text-[11px] text-slate-500">
                            {primaryRecruiter.officialEmail}
                          </p>
                        )}
                      </div>

                      {expired && (
                        <div className="flex items-center gap-1.5 text-[11px] font-medium text-rose-700">
                          <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>Agreement expired — renewal required</span>
                        </div>
                      )}

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => openDetails(company, 'overview')}
                          className="min-h-[38px] rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                        >
                          View Details
                        </button>
                        <button
                          type="button"
                          onClick={() => navigate(`/admin/companies/contacts?company=${company.id}`)}
                          className="min-h-[38px] rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                        >
                          Contacts
                        </button>
                        <button
                          type="button"
                          onClick={() => openDetails(company, 'agreements')}
                          className="min-h-[38px] rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                        >
                          Agreement
                        </button>
                        <button
                          type="button"
                          onClick={() => setStatusTarget(company)}
                          className="min-h-[38px] rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                        >
                          {company.companyStatus === 'Active' ? 'Deactivate' : 'Activate'}
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>

              <TablePagination
                currentPage={pagination.currentPage}
                totalPages={pagination.totalPages}
                totalItems={pagination.totalItems}
                startIndex={pagination.startIndex}
                endIndex={pagination.endIndex}
                pageSize={pageSize}
                onPageChange={setCurrentPage}
                onPageSizeChange={(size) => {
                  setPageSize(size);
                  setCurrentPage(1);
                }}
              />
            </>
          )}
        </section>
      </div>

      {/* Company Details View Modal */}
      <CompanyDetailsModal
        companyId={detailsCompanyId}
        initialTab={detailsTab}
        isOpen={Boolean(detailsCompanyId)}
        onClose={() => setDetailsCompanyId(null)}
        onEditCompany={(company) => navigate(`/admin/companies/add?edit=${company.id}`)}
        onAddContactForCompany={(company) => {
          setDetailsCompanyId(null);
          navigate(`/admin/companies/contacts?company=${company.id}&add=1`);
        }}
        onNotify={(msg) => setToast(msg)}
      />

      {/* Activate / Deactivate Confirmation */}
      <ConfirmDialog
        isOpen={Boolean(statusTarget)}
        onClose={() => setStatusTarget(null)}
        onConfirm={handleConfirmStatusToggle}
        title={
          statusTarget?.companyStatus === 'Active'
            ? `Deactivate ${statusTarget.name}?`
            : `Activate ${statusTarget?.name ?? 'Company'}?`
        }
        description={
          statusTarget?.companyStatus === 'Active'
            ? `Deactivating ${statusTarget.name} pauses active campus hiring drives for this partner while preserving its contacts, agreement documents, and historical records.`
            : `Activating ${statusTarget?.name ?? 'this company'} restores it to the active hiring partners list.`
        }
        confirmLabel={statusTarget?.companyStatus === 'Active' ? 'Deactivate Company' : 'Activate Company'}
        tone={statusTarget?.companyStatus === 'Active' ? 'warning' : 'primary'}
      />

      {/* Delete Company Confirmation */}
      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        title={`Delete ${deleteTarget?.name ?? 'Company'}?`}
        description={`This will permanently remove ${deleteTarget?.name ?? 'this company'}, its associated recruiter contacts, and its agreement record from the placement directory. This action cannot be undone.`}
        confirmLabel="Delete Company"
        tone="danger"
      />
    </AdminLayout>
  );
}
