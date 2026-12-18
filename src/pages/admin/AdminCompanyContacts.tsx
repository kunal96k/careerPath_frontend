import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  Building2,
  Edit3,
  ExternalLink,
  Eye,
  Mail,
  Phone,
  Plus,
  Search,
  Trash2,
  UserCheck,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import {
  CompanyLogoAvatar,
  ContactStatusBadge,
  ContactTypeBadge,
  RecruiterAvatar,
} from '../../components/admin/companies/CompanySharedComponents';
import {
  ConfirmDialog,
  StudentsPageHeader,
  StudentStatsStrip,
  TableErrorState,
  TableLoadingSkeleton,
  TablePagination,
  ToastBanner,
  type StatStripItem,
} from '../../components/admin/students/StudentSharedComponents';
import { Modal } from '../../components/common/Modal';
import { PrimaryButton } from '../../components/common/PrimaryButton';
import { useAdminCompanies } from '../../context/AdminCompaniesContext';
import { adminCompaniesApi } from '../../utils/companyApi';
import { useServerPagedList } from '../../hooks/useServerPagedList';
import {
  CONTACT_STATUS_OPTIONS,
  CONTACT_TYPE_OPTIONS,
  type CompanyContactRecord,
  type CompanyContactStatus,
  type CompanyContactType,
} from '../../data/adminCompaniesMockData';
import {
  computeContactSummaryStats,
  filterCompanyContacts,
  findPossibleDuplicateContacts,
  getTodayIsoDate,
  validateContactForm,
} from '../../utils/adminCompaniesHelpers';
import { formatIsoDateDisplay, paginateItems } from '../../utils/adminStudentsHelpers';
import { filterDigitsOnly, getSafeExternalUrl } from '../../utils/inputSecurity';

interface ContactFormState {
  companyId: string;
  fullName: string;
  designation: string;
  officialEmail: string;
  mobileNumber: string;
  alternateMobile: string;
  contactType: CompanyContactType;
  linkedInUrl: string;
  internalNotes: string;
  status: CompanyContactStatus;
}

const EMPTY_CONTACT_FORM: ContactFormState = {
  companyId: '',
  fullName: '',
  designation: '',
  officialEmail: '',
  mobileNumber: '',
  alternateMobile: '',
  contactType: 'Primary Recruiter',
  linkedInUrl: '',
  internalNotes: '',
  status: 'Active',
};

export function AdminCompanyContacts() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCompanyParam = searchParams.get('company') ?? 'All';
  const initialAddParam = searchParams.get('add') === '1';

  const {
    companies,
    contacts,
    isLoading,
    error,
    refreshDirectory,
    addContact,
    updateContact,
    deleteContact,
  } = useAdminCompanies();

  const [search, setSearch] = useState('');
  const [companyFilter, setCompanyFilter] = useState<string>(initialCompanyParam);
  const [designationFilter, setDesignationFilter] = useState<string>('All');
  const [statusFilter, setStatusFilter] = useState<'All' | CompanyContactStatus>('All');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const serverPaged = useServerPagedList({
    mode: 'admin',
    page: currentPage,
    pageSize,
    deps: [
      search,
      statusFilter,
      companyFilter,
      contacts.length,
    ],
    fetcher: (token, zeroBasedPage, size) =>
      adminCompaniesApi.listContactsPaged(token, {
        search,
        status: statusFilter,
        companyId: companyFilter,
        page: zeroBasedPage,
        size,
      }),
  });

  const [toast, setToast] = useState<{ type: 'success' | 'error' | 'info'; message: string } | null>(
    null
  );

  // Modals
  const [selectedContactId, setSelectedContactId] = useState<string | null>(null);
  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editingContact, setEditingContact] = useState<CompanyContactRecord | null>(null);
  const [form, setForm] = useState<ContactFormState>(EMPTY_CONTACT_FORM);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [deleteTarget, setDeleteTarget] = useState<CompanyContactRecord | null>(null);
  const [isSavingContact, setIsSavingContact] = useState(false);

  useEffect(() => {
    if (initialAddParam) {
      setEditingContact(null);
      setForm({
        ...EMPTY_CONTACT_FORM,
        companyId: initialCompanyParam !== 'All' ? initialCompanyParam : companies[0]?.id ?? '',
      });
      setFormErrors({});
      setFormModalOpen(true);
      const nextParams = new URLSearchParams(searchParams);
      nextParams.delete('add');
      setSearchParams(nextParams, { replace: true });
    }
  }, [initialAddParam]);

  const companyById = useMemo(() => {
    const map = new Map(companies.map((c) => [c.id, c]));
    return map;
  }, [companies]);

  const stats = useMemo(() => computeContactSummaryStats(contacts, getTodayIsoDate()), [contacts]);

  const designationOptions = useMemo(() => {
    const set = new Set<string>();
    contacts.forEach((c) => {
      if (c.designation) set.add(c.designation);
    });
    return Array.from(set).sort();
  }, [contacts]);

  const hasExtraClientFilters = designationFilter !== 'All';

  const filteredContacts = useMemo(
    () =>
      hasExtraClientFilters
        ? filterCompanyContacts(contacts, companies, {
            search,
            companyId: companyFilter,
            designation: designationFilter,
            status: statusFilter,
          })
        : serverPaged.items,
    [hasExtraClientFilters, contacts, companies, search, companyFilter, designationFilter, statusFilter, serverPaged.items]
  );

  const pagination = useMemo(
    () =>
      hasExtraClientFilters
        ? paginateItems(filteredContacts, currentPage, pageSize)
        : {
            pageItems: filteredContacts,
            currentPage: Math.min(Math.max(1, currentPage), serverPaged.totalPages),
            totalPages: serverPaged.totalPages,
            totalItems: serverPaged.totalItems,
            startIndex: serverPaged.startIndex,
            endIndex: serverPaged.endIndex,
          },
    [hasExtraClientFilters, filteredContacts, currentPage, pageSize, serverPaged]
  );

  const hasActiveFilters = Boolean(
    search.trim() ||
      companyFilter !== 'All' ||
      designationFilter !== 'All' ||
      statusFilter !== 'All'
  );

  const resetFilters = () => {
    setSearch('');
    setCompanyFilter('All');
    setDesignationFilter('All');
    setStatusFilter('All');
    setCurrentPage(1);
    if (searchParams.has('company')) {
      const nextParams = new URLSearchParams(searchParams);
      nextParams.delete('company');
      setSearchParams(nextParams, { replace: true });
    }
  };

  const duplicateContacts = useMemo(
    () =>
      findPossibleDuplicateContacts(
        form.officialEmail,
        form.mobileNumber,
        contacts,
        editingContact?.id
      ),
    [form.officialEmail, form.mobileNumber, contacts, editingContact?.id]
  );

  const openAddModal = (preselectedCompanyId?: string) => {
    setEditingContact(null);
    setForm({
      ...EMPTY_CONTACT_FORM,
      companyId:
        preselectedCompanyId ||
        (companyFilter !== 'All' ? companyFilter : companies[0]?.id ?? ''),
    });
    setFormErrors({});
    setFormModalOpen(true);
  };

  const openEditModal = (contact: CompanyContactRecord) => {
    setSelectedContactId(null);
    setEditingContact(contact);
    setForm({
      companyId: contact.companyId,
      fullName: contact.fullName,
      designation: contact.designation,
      officialEmail: contact.officialEmail,
      mobileNumber: contact.mobileNumber,
      alternateMobile: contact.alternateMobile,
      contactType: contact.contactType,
      linkedInUrl: contact.linkedInUrl,
      internalNotes: contact.internalNotes,
      status: contact.status,
    });
    setFormErrors({});
    setFormModalOpen(true);
  };

  const handleSaveContact = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSavingContact) return;
    const errs = validateContactForm({
      companyId: form.companyId,
      fullName: form.fullName,
      designation: form.designation,
      officialEmail: form.officialEmail,
      mobileNumber: form.mobileNumber,
      alternateMobile: form.alternateMobile,
      contactType: form.contactType,
      linkedInUrl: form.linkedInUrl,
      internalNotes: form.internalNotes,
    });
    if (Object.keys(errs).length > 0) {
      setFormErrors(errs);
      return;
    }

    setIsSavingContact(true);
    try {
      if (editingContact) {
        await updateContact(editingContact.id, form);
        setToast({
          type: 'success',
          message: `Updated recruiter contact ${form.fullName.trim()}.`,
        });
      } else {
        await addContact(form);
        setToast({
          type: 'success',
          message: `Added ${form.fullName.trim()} to company contacts.`,
        });
      }
      setFormModalOpen(false);
    } catch (err) {
      setToast({
        type: 'error',
        message: err instanceof Error ? err.message : 'Unable to save recruiter contact.',
      });
    } finally {
      setIsSavingContact(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    const name = deleteTarget.fullName;
    const targetId = deleteTarget.id;
    try {
      await deleteContact(targetId);
      if (selectedContactId === targetId) {
        setSelectedContactId(null);
      }
      setToast({
        type: 'success',
        message: `Removed ${name} from company contacts.`,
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

  const selectedContact = selectedContactId
    ? contacts.find((c) => c.id === selectedContactId) ?? null
    : null;
  const selectedContactCompany = selectedContact
    ? companyById.get(selectedContact.companyId)
    : undefined;

  const statCards: StatStripItem[] = [
    {
      id: 'total-contacts',
      label: 'Total Contacts',
      value: stats.totalContacts,
      caption: 'Recruiters & HR coordinators',
      icon: Users,
      tone: 'blue',
    },
    {
      id: 'active-recruiters',
      label: 'Active Recruiters',
      value: stats.activeRecruiters,
      caption: 'Reachable for campus drives',
      icon: UserCheck,
      tone: 'emerald',
    },
    {
      id: 'companies-with-contacts',
      label: 'Companies with Contacts',
      value: stats.companiesWithContacts,
      caption: `Out of ${companies.length} hiring partners`,
      icon: Building2,
      tone: 'indigo',
    },
    {
      id: 'recently-added',
      label: 'Recently Added Contacts',
      value: stats.recentlyAddedContacts,
      caption: 'Added in the last 30 days',
      icon: UserPlus,
      tone: 'amber',
    },
  ];

  return (
    <AdminLayout pageTitle="Company Contacts" breadcrumbLabel="Companies">
      <div className="space-y-5">
        <StudentsPageHeader
          title="Company Contacts"
          description="Manage recruiter details and communication contacts across hiring partner companies."
          actions={
            <PrimaryButton
              type="button"
              variant="brand"
              fullWidth={false}
              onClick={() => openAddModal()}
              className="min-h-[40px] whitespace-nowrap"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Add Contact</span>
            </PrimaryButton>
          }
        />

        <ToastBanner toast={toast} onDismiss={() => setToast(null)} />

        <StudentStatsStrip items={statCards} ariaLabel="Company contacts summary metrics" />

        {/* Directory Card */}
        <section
          aria-label="Company recruiter contacts directory"
          className="rounded-2xl border border-slate-200/90 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
        >
          {/* Search & Filters */}
          <div className="p-4 sm:p-5 border-b border-slate-200/80 space-y-3">
            <div className="relative">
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
                placeholder="Search by recruiter name, company, official email, or mobile number..."
                aria-label="Search company contacts by recruiter, company, email, or mobile"
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-10 pr-4 py-2.5 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-blue-500/15"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <select
                aria-label="Filter contacts by company"
                value={companyFilter}
                onChange={(e) => {
                  setCompanyFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="min-h-[38px] rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-blue-500/15 cursor-pointer"
              >
                <option value="All">Company: All Companies</option>
                {companies.map((comp) => (
                  <option key={comp.id} value={comp.id}>
                    {comp.name}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filter contacts by designation"
                value={designationFilter}
                onChange={(e) => {
                  setDesignationFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="min-h-[38px] rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-blue-500/15 cursor-pointer"
              >
                <option value="All">Designation: All Roles</option>
                {designationOptions.map((desig) => (
                  <option key={desig} value={desig}>
                    {desig}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filter contacts by status"
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value as 'All' | CompanyContactStatus);
                  setCurrentPage(1);
                }}
                className="min-h-[38px] rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-blue-500/15 cursor-pointer"
              >
                <option value="All">Status: All Statuses</option>
                {CONTACT_STATUS_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5 text-xs text-slate-500">
              <p className="font-mono tabular-nums">
                Showing <strong className="text-slate-900">{filteredContacts.length}</strong> of{' '}
                <strong className="text-slate-900">{contacts.length}</strong> recruiter contacts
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

          {isLoading ? (
            <TableLoadingSkeleton rows={6} />
          ) : error ? (
            <TableErrorState
              title="Unable to load company contacts"
              description={error}
              onRetry={() => void refreshDirectory()}
            />
          ) : filteredContacts.length === 0 ? (
            <div className="flex flex-col items-center justify-center text-center py-12 px-5">
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500 mb-3">
                <Users className="h-6 w-6" aria-hidden="true" />
              </span>
              <p className="font-display text-sm font-bold text-slate-900">
                No recruiter contacts match your filters
              </p>
              <p className="mt-1 text-xs text-slate-500 max-w-sm leading-relaxed">
                {hasActiveFilters
                  ? 'Clear active filters or add a new recruiter contact for the selected company.'
                  : 'Add HR managers, primary recruiters, and campus coordinators to keep outreach organized.'}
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
                  onClick={() => openAddModal()}
                  className="min-h-[38px] text-xs"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Add Contact</span>
                </PrimaryButton>
              </div>
            </div>
          ) : (
            <>
              {/* Desktop 9-Column Table (lg+) — sized cleanly to fit 1116px container */}
              <div className="hidden lg:block overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200/80 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                      <th className="py-3 pl-4 pr-2">Recruiter</th>
                      <th className="py-3 px-2">Company</th>
                      <th className="py-3 px-2">Designation</th>
                      <th className="py-3 px-2">Email Address</th>
                      <th className="py-3 px-2">Mobile</th>
                      <th className="py-3 px-2">Contact Type</th>
                      <th className="py-3 px-2">Status</th>
                      <th className="py-3 px-2">Updated</th>
                      <th className="py-3 pl-2 pr-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {pagination.pageItems.map((contact) => {
                      const company = companyById.get(contact.companyId);
                      return (
                        <tr
                          key={contact.id}
                          className="hover:bg-slate-50/70 transition-colors align-middle"
                        >
                          <td className="py-3 pl-4 pr-2 max-w-[145px]">
                            <div className="flex items-center gap-2.5 min-w-0">
                              <RecruiterAvatar
                                fullName={contact.fullName}
                                initials={contact.initials}
                                avatarTint={contact.avatarTint}
                                avatarUrl={contact.avatarUrl}
                                size="sm"
                              />
                              <button
                                type="button"
                                onClick={() => setSelectedContactId(contact.id)}
                                className="font-semibold text-slate-900 hover:text-[#2563EB] truncate text-left cursor-pointer"
                                title={contact.fullName}
                              >
                                {contact.fullName}
                              </button>
                            </div>
                          </td>

                          <td className="py-3 px-2 max-w-[130px]">
                            {company ? (
                              <div className="flex items-center gap-2 min-w-0">
                                <CompanyLogoAvatar
                                  name={company.name}
                                  initials={company.initials}
                                  logoTint={company.logoTint}
                                  logoUrl={company.logoUrl}
                                  size="xs"
                                />
                                <span className="font-medium text-slate-700 truncate" title={company.name}>
                                  {company.name}
                                </span>
                              </div>
                            ) : (
                              <span className="text-slate-400">Unknown</span>
                            )}
                          </td>

                          <td className="py-3 px-2 max-w-[125px]">
                            <p className="text-slate-600 truncate" title={contact.designation}>
                              {contact.designation}
                            </p>
                          </td>

                          <td className="py-3 px-2 max-w-[140px]">
                            <p className="text-slate-600 truncate" title={contact.officialEmail}>
                              {contact.officialEmail}
                            </p>
                          </td>

                          <td className="py-3 px-2 font-mono tabular-nums text-slate-700 whitespace-nowrap">
                            {contact.mobileNumber}
                          </td>

                          <td className="py-3 px-2">
                            <ContactTypeBadge type={contact.contactType} />
                          </td>

                          <td className="py-3 px-2">
                            <ContactStatusBadge status={contact.status} />
                          </td>

                          <td className="py-3 px-2 font-mono text-[11px] tabular-nums text-slate-500 whitespace-nowrap">
                            {formatIsoDateDisplay(contact.lastUpdated)}
                          </td>

                          <td className="py-3 pl-2 pr-4 text-right whitespace-nowrap">
                            <div className="inline-flex items-center justify-end gap-1">
                              <button
                                type="button"
                                onClick={() => setSelectedContactId(contact.id)}
                                aria-label={`View details for ${contact.fullName}`}
                                className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-[#2563EB] cursor-pointer"
                              >
                                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                onClick={() => openEditModal(contact)}
                                aria-label={`Edit contact ${contact.fullName}`}
                                className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900 cursor-pointer"
                              >
                                <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeleteTarget(contact)}
                                aria-label={`Delete contact ${contact.fullName}`}
                                className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-rose-200/80 bg-white text-rose-600 hover:bg-rose-50 cursor-pointer"
                              >
                                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile & Tablet Cards (< lg) */}
              <div className="lg:hidden divide-y divide-slate-100">
                {pagination.pageItems.map((contact) => {
                  const company = companyById.get(contact.companyId);
                  return (
                    <article key={contact.id} className="p-4 space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <RecruiterAvatar
                            fullName={contact.fullName}
                            initials={contact.initials}
                            avatarTint={contact.avatarTint}
                            avatarUrl={contact.avatarUrl}
                          />
                          <div className="min-w-0">
                            <button
                              type="button"
                              onClick={() => setSelectedContactId(contact.id)}
                              className="text-sm font-bold text-slate-900 hover:text-[#2563EB] truncate block text-left cursor-pointer"
                            >
                              {contact.fullName}
                            </button>
                            <p className="text-xs text-slate-500 truncate">{contact.designation}</p>
                          </div>
                        </div>
                        <ContactStatusBadge status={contact.status} />
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {company && (
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                            <CompanyLogoAvatar
                              name={company.name}
                              initials={company.initials}
                              logoTint={company.logoTint}
                              logoUrl={company.logoUrl}
                              size="xs"
                            />
                            <span>{company.name}</span>
                          </span>
                        )}
                        <ContactTypeBadge type={contact.contactType} />
                      </div>

                      <div className="rounded-xl bg-slate-50/80 px-3 py-2.5 text-xs text-slate-600 space-y-1">
                        <p className="flex items-center gap-2 truncate">
                          <Mail className="h-3.5 w-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                          <span className="truncate">{contact.officialEmail}</span>
                        </p>
                        <p className="flex items-center gap-2 font-mono tabular-nums">
                          <Phone className="h-3.5 w-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                          <span>{contact.mobileNumber}</span>
                        </p>
                      </div>

                      <div className="grid grid-cols-3 gap-2">
                        <button
                          type="button"
                          onClick={() => setSelectedContactId(contact.id)}
                          className="min-h-[38px] rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                        >
                          Details
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditModal(contact)}
                          className="min-h-[38px] rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(contact)}
                          className="min-h-[38px] rounded-lg border border-rose-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 cursor-pointer"
                        >
                          Delete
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

      {/* Contact Details Modal */}
      <Modal
        isOpen={Boolean(selectedContact)}
        onClose={() => setSelectedContactId(null)}
        title={selectedContact?.fullName ?? 'Contact Details'}
        subtitle={
          selectedContact
            ? `${selectedContact.designation} · ${selectedContactCompany?.name ?? 'Partner Company'}`
            : undefined
        }
        maxWidthClass="max-w-lg"
        fullScreenMobile
        footer={
          selectedContact && (
            <div className="w-full flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(selectedContact)}
                className="inline-flex items-center justify-center gap-1.5 min-h-[40px] rounded-xl border border-rose-200 bg-white px-4 py-2 text-xs sm:text-sm font-semibold text-rose-600 hover:bg-rose-50 cursor-pointer"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                <span>Delete</span>
              </button>
              <div className="flex items-center gap-2">
                <PrimaryButton
                  type="button"
                  variant="secondary"
                  fullWidth={false}
                  onClick={() => setSelectedContactId(null)}
                  className="min-h-[40px]"
                >
                  Close
                </PrimaryButton>
                <PrimaryButton
                  type="button"
                  variant="brand"
                  fullWidth={false}
                  onClick={() => openEditModal(selectedContact)}
                  className="min-h-[40px]"
                >
                  <Edit3 className="h-4 w-4" aria-hidden="true" />
                  <span>Edit Contact</span>
                </PrimaryButton>
              </div>
            </div>
          )
        }
      >
        {selectedContact && (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50/70 p-4">
              <div className="flex items-center gap-3 min-w-0">
                <RecruiterAvatar
                  fullName={selectedContact.fullName}
                  initials={selectedContact.initials}
                  avatarTint={selectedContact.avatarTint}
                  avatarUrl={selectedContact.avatarUrl}
                  size="lg"
                />
                <div className="min-w-0">
                  <p className="text-sm font-bold text-slate-900 truncate">
                    {selectedContact.fullName}
                  </p>
                  <p className="text-xs text-slate-500 truncate">{selectedContact.designation}</p>
                  <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                    <ContactTypeBadge type={selectedContact.contactType} />
                    <ContactStatusBadge status={selectedContact.status} />
                  </div>
                </div>
              </div>
            </div>

            {selectedContactCompany && (
              <div className="flex items-center gap-3 rounded-xl border border-slate-200/80 bg-white p-3.5">
                <CompanyLogoAvatar
                  name={selectedContactCompany.name}
                  initials={selectedContactCompany.initials}
                  logoTint={selectedContactCompany.logoTint}
                  logoUrl={selectedContactCompany.logoUrl}
                  size="md"
                />
                <div className="min-w-0">
                  <p className="text-[11px] font-medium text-slate-500">Associated Company</p>
                  <p className="text-xs font-bold text-slate-900 truncate">
                    {selectedContactCompany.name}
                  </p>
                  <p className="text-[11px] text-slate-500 truncate">
                    {selectedContactCompany.industry} · {selectedContactCompany.address.city}
                  </p>
                </div>
              </div>
            )}

            <dl className="divide-y divide-slate-100 rounded-xl border border-slate-200/80 px-4 text-xs">
              <div className="py-2.5 flex items-center justify-between gap-4">
                <dt className="text-slate-500 font-medium">Official Email</dt>
                <dd className="font-medium text-slate-900 truncate">{selectedContact.officialEmail}</dd>
              </div>
              <div className="py-2.5 flex items-center justify-between gap-4">
                <dt className="text-slate-500 font-medium">Mobile Number</dt>
                <dd className="font-mono tabular-nums font-medium text-slate-900">
                  {selectedContact.mobileNumber}
                </dd>
              </div>
              {selectedContact.alternateMobile && (
                <div className="py-2.5 flex items-center justify-between gap-4">
                  <dt className="text-slate-500 font-medium">Alternate Mobile</dt>
                  <dd className="font-mono tabular-nums font-medium text-slate-900">
                    {selectedContact.alternateMobile}
                  </dd>
                </div>
              )}
              {getSafeExternalUrl(selectedContact.linkedInUrl) && (
                <div className="py-2.5 flex items-center justify-between gap-4">
                  <dt className="text-slate-500 font-medium">LinkedIn Profile</dt>
                  <dd>
                    <a
                      href={getSafeExternalUrl(selectedContact.linkedInUrl)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-semibold text-[#2563EB] hover:underline"
                    >
                      <span>Open Profile</span>
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
                  </dd>
                </div>
              )}
              <div className="py-2.5 flex items-center justify-between gap-4">
                <dt className="text-slate-500 font-medium">Last Updated</dt>
                <dd className="font-mono tabular-nums text-slate-700">
                  {formatIsoDateDisplay(selectedContact.lastUpdated)}
                </dd>
              </div>
            </dl>

            <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5">
              <p className="text-[11px] font-semibold text-slate-700">Internal Notes</p>
              <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                {selectedContact.internalNotes || 'No internal notes recorded for this recruiter.'}
              </p>
            </div>
          </div>
        )}
      </Modal>

      {/* Add / Edit Contact Modal */}
      <Modal
        isOpen={formModalOpen}
        onClose={() => setFormModalOpen(false)}
        title={editingContact ? 'Edit Company Contact' : 'Add Company Contact'}
        subtitle="Associate recruiter and HR points-of-contact with any hiring partner company."
        maxWidthClass="max-w-2xl"
        fullScreenMobile
        footer={
          <div className="w-full flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2">
            <PrimaryButton
              type="button"
              variant="secondary"
              fullWidth={false}
              onClick={() => setFormModalOpen(false)}
              className="min-h-[40px] w-full sm:w-auto"
            >
              Cancel
            </PrimaryButton>
            <PrimaryButton
              type="submit"
              form="company-contact-form"
              variant="brand"
              fullWidth={false}
              className="min-h-[40px] w-full sm:w-auto"
            >
              <span>{editingContact ? 'Save Changes' : 'Save Contact'}</span>
            </PrimaryButton>
          </div>
        }
      >
        <form id="company-contact-form" onSubmit={handleSaveContact} noValidate className="space-y-4">
          {duplicateContacts.length > 0 && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900"
            >
              <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" aria-hidden="true" />
              <p>
                Possible duplicate contact found:{' '}
                <strong>{duplicateContacts.map((c) => c.fullName).join(', ')}</strong> already uses
                this email or mobile number.
              </p>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="sm:col-span-2">
              <label htmlFor="cf-company" className="block text-xs font-semibold text-slate-700 mb-1">
                Select Company <span className="text-rose-500">*</span>
              </label>
              <select
                id="cf-company"
                value={form.companyId}
                onChange={(e) => {
                  setForm((p) => ({ ...p, companyId: e.target.value }));
                  setFormErrors((p) => ({ ...p, companyId: '' }));
                }}
                className={`w-full rounded-xl border px-3 py-2.5 text-sm text-slate-900 cursor-pointer focus:outline-none focus:ring-2 ${
                  formErrors.companyId
                    ? 'border-rose-300 bg-rose-50/40 focus:ring-rose-500/20'
                    : 'border-slate-200 bg-white focus:border-[#2563EB] focus:ring-blue-500/15'
                }`}
              >
                <option value="">Choose a hiring partner company...</option>
                {companies.map((comp) => (
                  <option key={comp.id} value={comp.id}>
                    {comp.name} ({comp.address.city})
                  </option>
                ))}
              </select>
              {formErrors.companyId && (
                <p role="alert" className="mt-1 text-xs text-rose-600">
                  {formErrors.companyId}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="cf-name" className="block text-xs font-semibold text-slate-700 mb-1">
                Recruiter Full Name <span className="text-rose-500">*</span>
              </label>
              <input
                id="cf-name"
                type="text"
                value={form.fullName}
                onChange={(e) => {
                  setForm((p) => ({ ...p, fullName: e.target.value }));
                  setFormErrors((p) => ({ ...p, fullName: '' }));
                }}
                placeholder="Enter recruiter full name"
                className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                  formErrors.fullName
                    ? 'border-rose-300 bg-rose-50/40 focus:ring-rose-500/20'
                    : 'border-slate-200 bg-white focus:border-[#2563EB] focus:ring-blue-500/15'
                }`}
              />
              {formErrors.fullName && (
                <p role="alert" className="mt-1 text-xs text-rose-600">
                  {formErrors.fullName}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="cf-desig" className="block text-xs font-semibold text-slate-700 mb-1">
                Designation <span className="text-rose-500">*</span>
              </label>
              <input
                id="cf-desig"
                type="text"
                value={form.designation}
                onChange={(e) => {
                  setForm((p) => ({ ...p, designation: e.target.value }));
                  setFormErrors((p) => ({ ...p, designation: '' }));
                }}
                placeholder="Enter designation"
                className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                  formErrors.designation
                    ? 'border-rose-300 bg-rose-50/40 focus:ring-rose-500/20'
                    : 'border-slate-200 bg-white focus:border-[#2563EB] focus:ring-blue-500/15'
                }`}
              />
              {formErrors.designation && (
                <p role="alert" className="mt-1 text-xs text-rose-600">
                  {formErrors.designation}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="cf-email" className="block text-xs font-semibold text-slate-700 mb-1">
                Official Email <span className="text-rose-500">*</span>
              </label>
              <input
                id="cf-email"
                type="email"
                value={form.officialEmail}
                onChange={(e) => {
                  setForm((p) => ({ ...p, officialEmail: e.target.value }));
                  setFormErrors((p) => ({ ...p, officialEmail: '' }));
                }}
                placeholder="Enter official email address"
                className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                  formErrors.officialEmail
                    ? 'border-rose-300 bg-rose-50/40 focus:ring-rose-500/20'
                    : 'border-slate-200 bg-white focus:border-[#2563EB] focus:ring-blue-500/15'
                }`}
              />
              {formErrors.officialEmail && (
                <p role="alert" className="mt-1 text-xs text-rose-600">
                  {formErrors.officialEmail}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="cf-mobile" className="block text-xs font-semibold text-slate-700 mb-1">
                Mobile Number <span className="text-rose-500">*</span>
              </label>
              <input
                id="cf-mobile"
                type="tel"
                inputMode="numeric"
                maxLength={10}
                value={form.mobileNumber}
                onChange={(e) => {
                  setForm((p) => ({ ...p, mobileNumber: filterDigitsOnly(e.target.value, 10) }));
                  setFormErrors((p) => ({ ...p, mobileNumber: '' }));
                }}
                placeholder="Enter mobile number"
                className={`w-full rounded-xl border px-3.5 py-2.5 text-sm font-mono text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                  formErrors.mobileNumber
                    ? 'border-rose-300 bg-rose-50/40 focus:ring-rose-500/20'
                    : 'border-slate-200 bg-white focus:border-[#2563EB] focus:ring-blue-500/15'
                }`}
              />
              {formErrors.mobileNumber && (
                <p role="alert" className="mt-1 text-xs text-rose-600">
                  {formErrors.mobileNumber}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="cf-alt" className="block text-xs font-semibold text-slate-700 mb-1">
                Alternate Mobile Number
              </label>
              <input
                id="cf-alt"
                type="tel"
                inputMode="numeric"
                maxLength={10}
                value={form.alternateMobile}
                onChange={(e) => {
                  setForm((p) => ({ ...p, alternateMobile: filterDigitsOnly(e.target.value, 10) }));
                  setFormErrors((p) => ({ ...p, alternateMobile: '' }));
                }}
                placeholder="Optional alternate mobile"
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-mono text-slate-900 placeholder:text-slate-400 focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-blue-500/15"
              />
              {formErrors.alternateMobile && (
                <p role="alert" className="mt-1 text-xs text-rose-600">
                  {formErrors.alternateMobile}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="cf-type" className="block text-xs font-semibold text-slate-700 mb-1">
                Contact Type
              </label>
              <select
                id="cf-type"
                value={form.contactType}
                onChange={(e) =>
                  setForm((p) => ({ ...p, contactType: e.target.value as CompanyContactType }))
                }
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 cursor-pointer focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-blue-500/15"
              >
                {CONTACT_TYPE_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="cf-status" className="block text-xs font-semibold text-slate-700 mb-1">
                Contact Status
              </label>
              <select
                id="cf-status"
                value={form.status}
                onChange={(e) =>
                  setForm((p) => ({ ...p, status: e.target.value as CompanyContactStatus }))
                }
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 cursor-pointer focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-blue-500/15"
              >
                {CONTACT_STATUS_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="cf-linkedin" className="block text-xs font-semibold text-slate-700 mb-1">
                LinkedIn Profile (Optional)
              </label>
              <input
                id="cf-linkedin"
                type="url"
                value={form.linkedInUrl}
                onChange={(e) => {
                  setForm((p) => ({ ...p, linkedInUrl: e.target.value }));
                  setFormErrors((p) => ({ ...p, linkedInUrl: '' }));
                }}
                placeholder="https://linkedin.com/in/recruiter-name"
                className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                  formErrors.linkedInUrl
                    ? 'border-rose-300 bg-rose-50/40 focus:ring-rose-500/20'
                    : 'border-slate-200 bg-white focus:border-[#2563EB] focus:ring-blue-500/15'
                }`}
              />
              {formErrors.linkedInUrl && (
                <p role="alert" className="mt-1 text-xs text-rose-600">
                  {formErrors.linkedInUrl}
                </p>
              )}
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="cf-notes" className="block text-xs font-semibold text-slate-700 mb-1">
                Internal Notes
              </label>
              <textarea
                id="cf-notes"
                rows={2}
                value={form.internalNotes}
                onChange={(e) => setForm((p) => ({ ...p, internalNotes: e.target.value }))}
                placeholder="Preferred communication channel, panel role, or campus drive responsibilities..."
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-blue-500/15"
              />
            </div>
          </div>
        </form>
      </Modal>

      {/* Delete Contact Confirmation */}
      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        title={`Delete ${deleteTarget?.fullName ?? 'Contact'}?`}
        description={`Are you sure you want to remove ${deleteTarget?.fullName ?? 'this recruiter contact'} from ${deleteTarget ? companyById.get(deleteTarget.companyId)?.name ?? 'the company' : 'the company'}?`}
        confirmLabel="Delete Contact"
        tone="danger"
      />
    </AdminLayout>
  );
}
