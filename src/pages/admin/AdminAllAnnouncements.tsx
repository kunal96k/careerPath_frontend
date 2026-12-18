import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Archive,
  CalendarClock,
  CheckCircle2,
  Copy,
  Download,
  Edit3,
  Eye,
  FileEdit,
  Megaphone,
  Pin,
  Plus,
  RotateCcw,
  Search,
  Send,
  Trash2,
  Undo2,
} from 'lucide-react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import {
  AnnouncementDetailsModal,
  type AnnouncementDetailsTab,
} from '../../components/admin/announcements/AnnouncementDetailsModal';
import {
  AnnouncementCategoryBadge,
  AnnouncementStatusBadge,
  ScheduleAnnouncementModal,
} from '../../components/admin/announcements/AnnouncementSharedComponents';
import {
  PlacementsStatGrid,
  type PlacementStatItem,
} from '../../components/admin/placements/PlacementSharedComponents';
import {
  ConfirmDialog,
  StudentsPageHeader,
  TableErrorState,
  TableLoadingSkeleton,
  TablePagination,
  ToastBanner,
  downloadTextFile,
} from '../../components/admin/students/StudentSharedComponents';
import { PrimaryButton } from '../../components/common/PrimaryButton';
import { TableActionMenu } from '../../components/common/TableActionMenu';
import { useAdminAnnouncements } from '../../context/AdminAnnouncementsContext';
import { useAdminStudents } from '../../context/AdminStudentsContext';
import { adminAnnouncementsApi } from '../../utils/adminAnnouncementsApi';
import { useServerPagedList } from '../../hooks/useServerPagedList';
import {
  ANNOUNCEMENT_CATEGORIES,
  ANNOUNCEMENT_STATUS_OPTIONS,
  AUDIENCE_TYPE_OPTIONS,
  type AdminAnnouncementRecord,
  type AnnouncementCategory,
  type AnnouncementStatus,
  type AudienceType,
} from '../../data/adminAnnouncementsMockData';
import {
  computeAnnouncementStats,
  exportAnnouncementsToCsv,
  filterAndSortAnnouncements,
  formatAudienceLabel,
  resolveEffectiveAnnouncementStatus,
  type AnnouncementDateRange,
  type AnnouncementFilterCriteria,
  type AnnouncementSortOption,
} from '../../utils/adminAnnouncementsHelpers';
import { paginateItems } from '../../utils/adminStudentsHelpers';

function formatShortDate(iso?: string): string {
  if (!iso) return '—';
  const d = iso.slice(0, 10);
  const parsed = new Date(`${d}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return d;
  return parsed.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: '2-digit',
    timeZone: 'UTC',
  });
}

function createDefaultAnnouncementFilters(): AnnouncementFilterCriteria {
  return {
    search: '',
    category: 'All',
    status: 'All',
    audienceType: 'All',
    dateRange: 'All',
    creator: 'All',
    sortBy: 'newest',
  };
}

export function AdminAllAnnouncements() {
  const navigate = useNavigate();
  const { students } = useAdminStudents();
  const {
    announcements,
    publishAnnouncement,
    scheduleAnnouncement,
    unpublishAnnouncement,
    duplicateAnnouncement,
    archiveAnnouncement,
    deleteAnnouncement,
  } = useAdminAnnouncements();

  const [filters, setFilters] = useState<AnnouncementFilterCriteria>(() =>
    createDefaultAnnouncementFilters()
  );
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [loadError, setLoadError] = useState(false);

  const serverPaged = useServerPagedList({
    mode: 'admin',
    page,
    pageSize,
    deps: [
      filters.search,
      filters.status,
      filters.category,
      filters.audienceType,
      announcements.length,
    ],
    fetcher: (token, zeroBasedPage, size) =>
      adminAnnouncementsApi.listAnnouncementsPaged(token, {
        search: filters.search,
        status: filters.status,
        category: filters.category,
        audienceType: filters.audienceType,
        page: zeroBasedPage,
        size,
      }),
  });
  const [toast, setToast] = useState<{
    type: 'success' | 'error' | 'info';
    message: string;
  } | null>(null);

  const [detailsState, setDetailsState] = useState<{
    id: string;
    tab: AnnouncementDetailsTab;
  } | null>(null);
  const [scheduleTarget, setScheduleTarget] = useState<AdminAnnouncementRecord | null>(null);
  const [archiveTarget, setArchiveTarget] = useState<AdminAnnouncementRecord | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AdminAnnouncementRecord | null>(null);

  const creators = useMemo(
    () => Array.from(new Set(announcements.map((a) => a.createdBy))).sort(),
    [announcements]
  );

  const summaryStats = useMemo(
    () => computeAnnouncementStats(announcements),
    [announcements]
  );

  const hasExtraClientFilters =
    filters.dateRange !== 'All' || filters.creator !== 'All';

  const filtered = useMemo(
    () =>
      hasExtraClientFilters
        ? filterAndSortAnnouncements(announcements, filters)
        : filterAndSortAnnouncements(serverPaged.items, {
            ...filters,
            search: '',
            status: 'All',
            category: 'All',
            audienceType: 'All',
          }),
    [hasExtraClientFilters, announcements, serverPaged.items, filters]
  );

  const paginated = useMemo(
    () =>
      hasExtraClientFilters
        ? paginateItems(filtered, page, pageSize)
        : {
            pageItems: filtered,
            currentPage: Math.min(Math.max(1, page), serverPaged.totalPages),
            totalPages: serverPaged.totalPages,
            totalItems: serverPaged.totalItems,
            startIndex: serverPaged.startIndex,
            endIndex: serverPaged.endIndex,
          },
    [hasExtraClientFilters, filtered, page, pageSize, serverPaged]
  );

  const detailsAnnouncement = useMemo(
    () =>
      detailsState
        ? serverPaged.items.find((a) => a.id === detailsState.id) ??
          announcements.find((a) => a.id === detailsState.id) ??
          null
        : null,
    [serverPaged.items, announcements, detailsState]
  );

  useEffect(() => {
    setPage(1);
  }, [filters, pageSize]);

  const updateFilter = <K extends keyof AnnouncementFilterCriteria>(
    key: K,
    value: AnnouncementFilterCriteria[K]
  ) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const hasActiveFilters =
    filters.search.trim() !== '' ||
    filters.category !== 'All' ||
    filters.status !== 'All' ||
    filters.audienceType !== 'All' ||
    filters.dateRange !== 'All' ||
    filters.creator !== 'All' ||
    filters.sortBy !== 'newest';

  const clearFilters = () => setFilters(createDefaultAnnouncementFilters());

  const handleExport = () => {
    const csv = exportAnnouncementsToCsv(filtered);
    downloadTextFile(
      'careerpath-announcements.csv',
      csv,
      'text/csv;charset=utf-8'
    );
    setToast({
      type: 'success',
      message: `Exported ${filtered.length} announcement${filtered.length === 1 ? '' : 's'} to CSV.`,
    });
  };

  const handlePublish = async (item: AdminAnnouncementRecord) => {
    const res = await publishAnnouncement(item.id, true);
    if (!res.ok) {
      setToast({
        type: 'error',
        message: res.error ?? 'Unable to publish announcement.',
      });
      return;
    }
    setToast({
      type: 'success',
      message: `Published "${item.title}" to ${formatAudienceLabel(item)}.`,
    });
  };

  const handleUnpublish = async (item: AdminAnnouncementRecord) => {
    const res = await unpublishAnnouncement(item.id);
    if (!res.ok) {
      setToast({
        type: 'error',
        message: res.error ?? 'Unable to unpublish announcement.',
      });
      return;
    }
    setToast({
      type: 'info',
      message: `Unpublished "${item.title}" and moved back to Drafts.`,
    });
  };

  const handleDuplicate = async (item: AdminAnnouncementRecord) => {
    const res = await duplicateAnnouncement(item.id);
    if (!res.ok || !res.record) {
      setToast({
        type: 'error',
        message: res.error ?? 'Unable to duplicate announcement.',
      });
      return;
    }
    setToast({
      type: 'success',
      message: `Duplicated "${item.title}" as draft (${res.record.code}).`,
    });
  };

  const statItems: PlacementStatItem[] = [
    {
      id: 'total-ann',
      label: 'Total Announcements',
      value: summaryStats.total,
      caption: 'All active, draft & archived notices',
      icon: Megaphone,
      tone: 'blue',
    },
    {
      id: 'published-ann',
      label: 'Published',
      value: summaryStats.published,
      caption: 'Live on Student Dashboard',
      icon: CheckCircle2,
      tone: 'emerald',
    },
    {
      id: 'drafts-ann',
      label: 'Drafts',
      value: summaryStats.drafts,
      caption: 'Hidden from students until published',
      icon: FileEdit,
      tone: 'amber',
    },
    {
      id: 'scheduled-ann',
      label: 'Scheduled',
      value: summaryStats.scheduled,
      caption: 'Queued for future auto-publish',
      icon: CalendarClock,
      tone: 'indigo',
    },
  ];

  return (
    <AdminLayout pageTitle="All Announcements" breadcrumbLabel="Announcements">
      <div className="space-y-5">
        <StudentsPageHeader
          title="All Announcements"
          description="Create, publish, and manage important updates for students."
          actions={
            <>
              <button
                type="button"
                onClick={handleExport}
                className="inline-flex items-center gap-1.5 min-h-[38px] rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                <Download className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                <span>Export Announcements</span>
              </button>
              <PrimaryButton
                type="button"
                variant="brand"
                fullWidth={false}
                leftIcon={<Plus className="h-3.5 w-3.5" aria-hidden="true" />}
                onClick={() => navigate('/admin/announcements/create')}
                className="min-h-[38px] text-xs"
              >
                Create Announcement
              </PrimaryButton>
            </>
          }
        />

        <ToastBanner toast={toast} onDismiss={() => setToast(null)} />

        <PlacementsStatGrid
          items={statItems}
          columns={4}
          ariaLabel="Announcements summary statistics"
        />

        {/* Search & Filter Toolbar */}
        <section
          aria-label="Filter announcements"
          className="rounded-2xl border border-slate-200/90 bg-white p-4 sm:p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] space-y-3.5"
        >
          <div className="flex flex-col lg:flex-row gap-3">
            <div className="relative flex-1 min-w-0">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="search"
                aria-label="Search announcements"
                value={filters.search}
                onChange={(e) => updateFilter('search', e.target.value)}
                placeholder="Search by announcement title or content..."
                className="w-full min-h-[40px] rounded-xl border border-slate-200 bg-slate-50/70 pl-10 pr-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#2563EB] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
              />
            </div>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex items-center justify-center gap-1.5 min-h-[40px] rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 shrink-0 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                <span>Clear Filters</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-2.5">
            <select
              aria-label="Filter by announcement category"
              value={filters.category}
              onChange={(e) =>
                updateFilter('category', e.target.value as 'All' | AnnouncementCategory)
              }
              className="min-h-[38px] rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-[#2563EB] focus:outline-none cursor-pointer"
            >
              <option value="All">All Categories</option>
              {ANNOUNCEMENT_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by publication status"
              value={filters.status}
              onChange={(e) =>
                updateFilter('status', e.target.value as 'All' | AnnouncementStatus)
              }
              className="min-h-[38px] rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-[#2563EB] focus:outline-none cursor-pointer"
            >
              <option value="All">All Statuses</option>
              {ANNOUNCEMENT_STATUS_OPTIONS.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by target audience"
              value={filters.audienceType}
              onChange={(e) =>
                updateFilter('audienceType', e.target.value as 'All' | AudienceType)
              }
              className="min-h-[38px] rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-[#2563EB] focus:outline-none cursor-pointer"
            >
              <option value="All">All Audiences</option>
              {AUDIENCE_TYPE_OPTIONS.map((au) => (
                <option key={au} value={au}>
                  {au}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by publication date"
              value={filters.dateRange}
              onChange={(e) =>
                updateFilter('dateRange', e.target.value as AnnouncementDateRange)
              }
              className="min-h-[38px] rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-[#2563EB] focus:outline-none cursor-pointer"
            >
              <option value="All">All Dates</option>
              <option value="Last 7 Days">Last 7 Days</option>
              <option value="Last 30 Days">Last 30 Days</option>
              <option value="This Year">Year 2026</option>
            </select>

            <select
              aria-label="Filter by creator"
              value={filters.creator}
              onChange={(e) => updateFilter('creator', e.target.value)}
              className="min-h-[38px] rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-[#2563EB] focus:outline-none cursor-pointer"
            >
              <option value="All">All Creators</option>
              {creators.map((cr) => (
                <option key={cr} value={cr}>
                  {cr}
                </option>
              ))}
            </select>

            <select
              aria-label="Sort announcements"
              value={filters.sortBy}
              onChange={(e) =>
                updateFilter('sortBy', e.target.value as AnnouncementSortOption)
              }
              className="min-h-[38px] rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-[#2563EB] focus:outline-none cursor-pointer"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
            </select>
          </div>
        </section>

        {/* Listing Section */}
        <section
          aria-label="Announcements directory"
          className="rounded-2xl border border-slate-200/90 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.03)] overflow-hidden"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/80 px-4 sm:px-5 py-3.5 bg-slate-50/40 text-xs text-slate-600">
            <div>
              <strong className="font-mono text-slate-900">{filtered.length}</strong>{' '}
              announcement{filtered.length === 1 ? '' : 's'}
              {hasActiveFilters ? ' matching filters' : ''}
            </div>
            <span className="text-[11px] text-slate-500">
              Draft, Scheduled &amp; Expired notices remain hidden from Student Dashboards
            </span>
          </div>

          {isLoading ? (
            <TableLoadingSkeleton rows={5} />
          ) : loadError ? (
            <TableErrorState
              title="Unable to load announcements"
              description="Retry to restore the latest student communications."
              onRetry={() => {
                setLoadError(false);
                setIsLoading(true);
                window.setTimeout(() => setIsLoading(false), 250);
              }}
            />
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center text-center py-12 px-5">
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500 mb-3">
                <Megaphone className="h-6 w-6" aria-hidden="true" />
              </span>
              <p className="font-display text-sm font-semibold text-slate-900">
                No announcements found
              </p>
              <p className="mt-1 text-xs text-slate-500 max-w-sm leading-relaxed">
                {hasActiveFilters
                  ? 'Clear or adjust your filters to view other announcements.'
                  : 'Create your first announcement to notify students about upcoming drives or workshops.'}
              </p>
              <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    Clear All Filters
                  </button>
                )}
                <PrimaryButton
                  type="button"
                  variant="brand"
                  fullWidth={false}
                  leftIcon={<Plus className="h-3.5 w-3.5" aria-hidden="true" />}
                  onClick={() => navigate('/admin/announcements/create')}
                  className="min-h-[36px] text-xs"
                >
                  Create Announcement
                </PrimaryButton>
              </div>
            </div>
          ) : (
            <>
              {/* Desktop Compact Table (<= 1118px) */}
              <div className="hidden lg:block overflow-visible">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200/80 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                      <th className="px-2.5 py-2.5">Announcement Title</th>
                      <th className="px-2 py-2.5 whitespace-nowrap">Category</th>
                      <th className="px-2 py-2.5">Target Audience</th>
                      <th className="px-2 py-2.5 whitespace-nowrap">Created By</th>
                      <th className="px-2 py-2.5 whitespace-nowrap">Created</th>
                      <th className="px-2 py-2.5 whitespace-nowrap">Publish</th>
                      <th className="px-2 py-2.5 whitespace-nowrap">Expiry</th>
                      <th className="px-2 py-2.5 whitespace-nowrap">Status</th>
                      <th className="px-2.5 py-2.5 text-right whitespace-nowrap">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {paginated.pageItems.map((item) => {
                      const effStatus = resolveEffectiveAnnouncementStatus(item);

                      return (
                        <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                          <td className="px-2.5 py-2.5">
                            <div className="flex items-start gap-1.5 min-w-0">
                              {item.isPinned && (
                                <Pin
                                  className="h-3.5 w-3.5 text-rose-500 shrink-0 mt-0.5"
                                  aria-label="Pinned announcement"
                                />
                              )}
                              <div className="min-w-0">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setDetailsState({ id: item.id, tab: 'details' })
                                  }
                                  className="font-semibold text-slate-900 hover:text-[#2563EB] truncate block max-w-[205px] text-left cursor-pointer"
                                >
                                  {item.title}
                                </button>
                                <p className="text-[11px] text-slate-500 truncate max-w-[205px]">
                                  {item.code} · {item.shortDescription || item.content}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="px-2 py-2.5">
                            <AnnouncementCategoryBadge category={item.category} />
                          </td>
                          <td className="px-2 py-2.5 text-slate-700 max-w-[125px] truncate">
                            {formatAudienceLabel(item)}
                          </td>
                          <td className="px-2 py-2.5 text-slate-700 whitespace-nowrap">
                            {item.createdBy}
                          </td>
                          <td className="px-2 py-2.5 font-mono text-[11px] text-slate-600 whitespace-nowrap">
                            {formatShortDate(item.createdDate)}
                          </td>
                          <td className="px-2 py-2.5 font-mono text-[11px] text-slate-600 whitespace-nowrap">
                            {formatShortDate(item.publishDateTime)}
                          </td>
                          <td className="px-2 py-2.5 font-mono text-[11px] text-slate-600 whitespace-nowrap">
                            {formatShortDate(item.expiryDateTime)}
                          </td>
                          <td className="px-2 py-2.5">
                            <AnnouncementStatusBadge status={effStatus} />
                          </td>
                          <td className="px-2.5 py-2.5 text-right">
                            <div className="relative inline-flex items-center justify-end gap-1">
                              <button
                                type="button"
                                onClick={() =>
                                  setDetailsState({ id: item.id, tab: 'details' })
                                }
                                aria-label={`View announcement ${item.title}`}
                                title="View Announcement"
                                className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:border-blue-300 hover:text-[#2563EB] cursor-pointer"
                              >
                                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                              <TableActionMenu
                                isOpen={openMenuId === item.id}
                                onToggle={() =>
                                  setOpenMenuId((prev) => (prev === item.id ? null : item.id))
                                }
                                onClose={() => setOpenMenuId(null)}
                                triggerAriaLabel={`More actions for ${item.title}`}
                                iconVariant="vertical"
                                menuClassName="w-48 text-left text-xs"
                              >
                                <button
                                  type="button"
                                  role="menuitem"
                                  onClick={() => {
                                    setOpenMenuId(null);
                                    setDetailsState({ id: item.id, tab: 'details' });
                                  }}
                                  className="w-full flex items-center gap-2 px-3 py-2 text-slate-700 hover:bg-slate-50 cursor-pointer"
                                >
                                  <Eye className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                                  <span>View Announcement</span>
                                </button>
                                <button
                                  type="button"
                                  role="menuitem"
                                  onClick={() => {
                                    setOpenMenuId(null);
                                    navigate(`/admin/announcements/create?edit=${item.id}`);
                                  }}
                                  className="w-full flex items-center gap-2 px-3 py-2 text-slate-700 hover:bg-slate-50 cursor-pointer"
                                >
                                  <Edit3 className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                                  <span>Edit Announcement</span>
                                </button>
                                <button
                                  type="button"
                                  role="menuitem"
                                  onClick={() => {
                                    setOpenMenuId(null);
                                    setDetailsState({ id: item.id, tab: 'preview' });
                                  }}
                                  className="w-full flex items-center gap-2 px-3 py-2 text-slate-700 hover:bg-slate-50 cursor-pointer"
                                >
                                  <Megaphone className="h-3.5 w-3.5 text-[#2563EB]" aria-hidden="true" />
                                  <span>Preview Student View</span>
                                </button>
                                {effStatus !== 'Published' && effStatus !== 'Archived' && (
                                  <button
                                    type="button"
                                    role="menuitem"
                                    onClick={() => {
                                      setOpenMenuId(null);
                                      handlePublish(item);
                                    }}
                                    className="w-full flex items-center gap-2 px-3 py-2 text-emerald-700 hover:bg-emerald-50 cursor-pointer"
                                  >
                                    <Send className="h-3.5 w-3.5" aria-hidden="true" />
                                    <span>Publish</span>
                                  </button>
                                )}
                                {effStatus !== 'Archived' && (
                                  <button
                                    type="button"
                                    role="menuitem"
                                    onClick={() => {
                                      setOpenMenuId(null);
                                      setScheduleTarget(item);
                                    }}
                                    className="w-full flex items-center gap-2 px-3 py-2 text-slate-700 hover:bg-slate-50 cursor-pointer"
                                  >
                                    <CalendarClock className="h-3.5 w-3.5 text-indigo-600" aria-hidden="true" />
                                    <span>Schedule</span>
                                  </button>
                                )}
                                {effStatus === 'Published' && (
                                  <button
                                    type="button"
                                    role="menuitem"
                                    onClick={() => {
                                      setOpenMenuId(null);
                                      handleUnpublish(item);
                                    }}
                                    className="w-full flex items-center gap-2 px-3 py-2 text-amber-800 hover:bg-amber-50 cursor-pointer"
                                  >
                                    <Undo2 className="h-3.5 w-3.5" aria-hidden="true" />
                                    <span>Unpublish</span>
                                  </button>
                                )}
                                <button
                                  type="button"
                                  role="menuitem"
                                  onClick={() => {
                                    setOpenMenuId(null);
                                    handleDuplicate(item);
                                  }}
                                  className="w-full flex items-center gap-2 px-3 py-2 text-slate-700 hover:bg-slate-50 cursor-pointer"
                                >
                                  <Copy className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                                  <span>Duplicate</span>
                                </button>
                                {effStatus !== 'Archived' && (
                                  <button
                                    type="button"
                                    role="menuitem"
                                    onClick={() => {
                                      setOpenMenuId(null);
                                      setArchiveTarget(item);
                                    }}
                                    className="w-full flex items-center gap-2 px-3 py-2 text-slate-700 hover:bg-slate-50 cursor-pointer"
                                  >
                                    <Archive className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                                    <span>Archive</span>
                                  </button>
                                )}
                                <div className="my-1 border-t border-slate-100" />
                                <button
                                  type="button"
                                  role="menuitem"
                                  onClick={() => {
                                    setOpenMenuId(null);
                                    setDeleteTarget(item);
                                  }}
                                  className="w-full flex items-center gap-2 px-3 py-2 text-rose-700 hover:bg-rose-50 cursor-pointer"
                                >
                                  <Trash2 className="h-3.5 w-3.5 text-rose-600" aria-hidden="true" />
                                  <span>Delete</span>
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

              {/* Mobile Cards */}
              <div className="lg:hidden divide-y divide-slate-100">
                {paginated.pageItems.map((item) => {
                  const effStatus = resolveEffectiveAnnouncementStatus(item);
                  return (
                    <article key={item.id} className="p-4 space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5 mb-1">
                            <AnnouncementCategoryBadge category={item.category} />
                            <AnnouncementStatusBadge status={effStatus} />
                          </div>
                          <p className="text-sm font-bold text-slate-900 leading-snug">
                            {item.title}
                          </p>
                        </div>
                      </div>
                      <p className="text-xs text-slate-600 line-clamp-2">
                        {item.shortDescription || item.content}
                      </p>
                      <div className="grid grid-cols-2 gap-2 rounded-xl border border-slate-200/80 bg-slate-50/70 p-2.5 text-[11px]">
                        <div>
                          <span className="text-slate-500">Audience: </span>
                          <strong className="text-slate-800">{formatAudienceLabel(item)}</strong>
                        </div>
                        <div>
                          <span className="text-slate-500">Publish: </span>
                          <strong className="font-mono text-slate-800">
                            {formatShortDate(item.publishDateTime)}
                          </strong>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setDetailsState({ id: item.id, tab: 'details' })}
                          className="flex-1 min-h-[36px] rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                        >
                          View Details
                        </button>
                        <button
                          type="button"
                          onClick={() => setDetailsState({ id: item.id, tab: 'preview' })}
                          className="flex-1 min-h-[36px] rounded-xl border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-[#2563EB] hover:bg-blue-100 cursor-pointer"
                        >
                          Preview
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>

              <TablePagination
                currentPage={paginated.currentPage}
                totalPages={paginated.totalPages}
                totalItems={paginated.totalItems}
                startIndex={paginated.startIndex}
                endIndex={paginated.endIndex}
                pageSize={pageSize}
                onPageChange={setPage}
                onPageSizeChange={setPageSize}
              />
            </>
          )}
        </section>
      </div>

      {/* Details & Student Preview Modal */}
      <AnnouncementDetailsModal
        announcement={detailsAnnouncement}
        students={students}
        isOpen={Boolean(detailsAnnouncement)}
        initialTab={detailsState?.tab ?? 'details'}
        onClose={() => setDetailsState(null)}
        onEdit={(ann) => navigate(`/admin/announcements/create?edit=${ann.id}`)}
        onPublish={handlePublish}
        onUnpublish={handleUnpublish}
        onDuplicate={handleDuplicate}
        onArchive={(ann) => {
          setDetailsState(null);
          setArchiveTarget(ann);
        }}
      />

      {/* Schedule Modal */}
      <ScheduleAnnouncementModal
        announcement={scheduleTarget}
        onClose={() => setScheduleTarget(null)}
        onConfirmSchedule={async (pubDt, expDt) => {
          if (!scheduleTarget) return;
          const res = await scheduleAnnouncement(scheduleTarget.id, pubDt, expDt);
          if (!res.ok) {
            setToast({
              type: 'error',
              message: res.error ?? 'Unable to schedule announcement.',
            });
            return;
          }
          setToast({
            type: 'success',
            message: `Scheduled "${scheduleTarget.title}" for ${pubDt.replace('T', ' ')}.`,
          });
          setScheduleTarget(null);
        }}
      />

      {/* Archive Confirm */}
      <ConfirmDialog
        isOpen={Boolean(archiveTarget)}
        onClose={() => setArchiveTarget(null)}
        onConfirm={async () => {
          if (!archiveTarget) return;
          const res = await archiveAnnouncement(archiveTarget.id);
          if (!res.ok) {
            setToast({
              type: 'error',
              message: res.error ?? 'Unable to archive announcement.',
            });
            return;
          }
          setToast({
            type: 'info',
            message: `Archived announcement "${archiveTarget.title}".`,
          });
          setArchiveTarget(null);
        }}
        title="Archive Announcement?"
        description={
          archiveTarget
            ? `Archive "${archiveTarget.title}"? Archived notices are removed from active student views while keeping full history.`
            : ''
        }
        confirmLabel="Archive"
        tone="primary"
      />

      {/* Delete Confirm */}
      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={async () => {
          if (!deleteTarget) return;
          const res = await deleteAnnouncement(deleteTarget.id);
          if (!res.ok) {
            setToast({
              type: 'error',
              message: res.error ?? 'Unable to delete announcement.',
            });
            return;
          }
          setToast({
            type: 'info',
            message: `Deleted announcement "${deleteTarget.title}".`,
          });
          setDeleteTarget(null);
        }}
        title="Delete Announcement Permanently?"
        description={
          deleteTarget
            ? `Are you sure you want to delete "${deleteTarget.title}" (${deleteTarget.code})? This action cannot be undone.`
            : ''
        }
        confirmLabel="Delete Announcement"
        tone="danger"
      />
    </AdminLayout>
  );
}
