import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Building2,
  Calendar,
  Clock,
  Download,
  Edit3,
  ExternalLink,
  Eye,
  FileText,
  Globe,
  Handshake,
  History,
  Mail,
  MapPin,
  Phone,
  Plus,
  Trash2,
  Upload,
  Users,
} from 'lucide-react';
import {
  AGREEMENT_STATUS_OPTIONS,
  type AgreementStatus,
  type CompanyRecord,
} from '../../../data/adminCompaniesMockData';
import { useAdminCompanies } from '../../../context/AdminCompaniesContext';
import {
  getTodayIsoDate,
  isAgreementExpired,
  validateAgreementDocumentFile,
} from '../../../utils/adminCompaniesHelpers';
import { formatFileSize, formatIsoDateDisplay } from '../../../utils/adminStudentsHelpers';
import { getSafeExternalUrl } from '../../../utils/inputSecurity';
import { Modal } from '../../common/Modal';
import { PrimaryButton } from '../../common/PrimaryButton';
import { ConfirmDialog } from '../students/StudentSharedComponents';
import {
  AgreementStatusBadge,
  CompanyAgreementPreviewModal,
  CompanyLogoAvatar,
  CompanyStatusBadge,
  ContactStatusBadge,
  ContactTypeBadge,
  PartnershipStatusBadge,
  RecruiterAvatar,
} from './CompanySharedComponents';

export type CompanyDetailsTab = 'overview' | 'contacts' | 'partnership' | 'agreements' | 'history';

interface CompanyDetailsModalProps {
  companyId: string | null;
  initialTab?: CompanyDetailsTab;
  isOpen: boolean;
  onClose: () => void;
  onEditCompany: (company: CompanyRecord) => void;
  onAddContactForCompany: (company: CompanyRecord) => void;
  onNotify?: (toast: { type: 'success' | 'error' | 'info'; message: string }) => void;
}

export function CompanyDetailsModal({
  companyId,
  initialTab = 'overview',
  isOpen,
  onClose,
  onEditCompany,
  onAddContactForCompany,
  onNotify,
}: CompanyDetailsModalProps) {
  const {
    getCompanyById,
    getContactsByCompanyId,
    updateCompanyAgreement,
    removeCompanyAgreementDocument,
    downloadAgreementDocument,
    fetchAgreementPreviewUrl,
  } = useAdminCompanies();

  const company = companyId ? getCompanyById(companyId) : undefined;
  const companyContacts = company ? getContactsByCompanyId(company.id) : [];

  const [activeTab, setActiveTab] = useState<CompanyDetailsTab>(initialTab);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isLoadingPreview, setIsLoadingPreview] = useState(false);

  // Agreement edit state
  const [editingAgreement, setEditingAgreement] = useState(false);
  const [agrStatus, setAgrStatus] = useState<AgreementStatus>('Not Available');
  const [agrStart, setAgrStart] = useState('');
  const [agrEnd, setAgrEnd] = useState('');
  const [agrRemarks, setAgrRemarks] = useState('');
  const [agrError, setAgrError] = useState<string | null>(null);
  const [isSavingAgreement, setIsSavingAgreement] = useState(false);

  // Replace / Delete document confirmation
  const [pendingRawFile, setPendingRawFile] = useState<File | null>(null);
  const [confirmReplaceOpen, setConfirmReplaceOpen] = useState(false);
  const [confirmDeleteDocOpen, setConfirmDeleteDocOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab);
      setEditingAgreement(false);
      setAgrError(null);
    }
  }, [isOpen, initialTab, companyId]);

  useEffect(() => {
    if (company) {
      setAgrStatus(company.agreement.status);
      setAgrStart(company.agreement.startDate);
      setAgrEnd(company.agreement.endDate);
      setAgrRemarks(company.agreement.internalRemarks);
    }
  }, [company]);

  useEffect(() => {
    if (!previewOpen || !company) {
      setPreviewUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return null;
      });
      return;
    }

    let cancelled = false;
    setIsLoadingPreview(true);
    void fetchAgreementPreviewUrl(company)
      .then((url) => {
        if (cancelled) {
          if (url) URL.revokeObjectURL(url);
          return;
        }
        setPreviewUrl((prev) => {
          if (prev) URL.revokeObjectURL(prev);
          return url;
        });
      })
      .catch(() => {
        if (!cancelled) setPreviewUrl(null);
      })
      .finally(() => {
        if (!cancelled) setIsLoadingPreview(false);
      });

    return () => {
      cancelled = true;
    };
  }, [previewOpen, company, fetchAgreementPreviewUrl]);

  if (!company) return null;

  const todayIso = getTodayIsoDate();
  const expired = isAgreementExpired(company.agreement, todayIso);
  const safeWebsite = getSafeExternalUrl(company.website);

  const tabs: Array<{
    id: CompanyDetailsTab;
    label: string;
    Icon: typeof Building2;
    count?: number;
  }> = [
    { id: 'overview', label: 'Overview', Icon: Building2 },
    { id: 'contacts', label: 'Recruiter Contacts', Icon: Users, count: companyContacts.length },
    { id: 'partnership', label: 'Hiring Partnership', Icon: Handshake },
    { id: 'agreements', label: 'Agreements', Icon: FileText },
    { id: 'history', label: 'Company History', Icon: History, count: company.history.length },
  ];

  const handleDownloadAgreement = async () => {
    try {
      await downloadAgreementDocument(company);
      onNotify?.({
        type: 'info',
        message: `Downloaded agreement record for ${company.name}.`,
      });
    } catch (err) {
      onNotify?.({
        type: 'error',
        message: err instanceof Error ? err.message : 'Unable to download agreement document.',
      });
    }
  };

  const uploadOrConfirmDocument = async (file: File) => {
    setIsSavingAgreement(true);
    setAgrError(null);
    try {
      await updateCompanyAgreement(
        company.id,
        {
          status: company.agreement.status === 'Not Available' ? 'Active' : company.agreement.status,
          startDate: company.agreement.startDate || todayIso,
          endDate: company.agreement.endDate,
          internalRemarks: company.agreement.internalRemarks,
        },
        file
      );
      onNotify?.({
        type: 'success',
        message: `Uploaded ${file.name} for ${company.name}.`,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to upload agreement document.';
      setAgrError(msg);
      onNotify?.({ type: 'error', message: msg });
    } finally {
      setIsSavingAgreement(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const validationErr = validateAgreementDocumentFile({
      name: file.name,
      size: file.size,
      type: file.type,
    });
    if (validationErr) {
      setAgrError(validationErr);
      return;
    }
    setAgrError(null);

    if (company.agreement.document) {
      setPendingRawFile(file);
      setConfirmReplaceOpen(true);
    } else {
      void uploadOrConfirmDocument(file);
    }
  };

  const handleConfirmReplaceDocument = async () => {
    if (!pendingRawFile) return;
    const file = pendingRawFile;
    setConfirmReplaceOpen(false);
    setPendingRawFile(null);
    await uploadOrConfirmDocument(file);
  };

  const handleConfirmDeleteDocument = async () => {
    setIsSavingAgreement(true);
    try {
      await removeCompanyAgreementDocument(company.id);
      setConfirmDeleteDocOpen(false);
      onNotify?.({
        type: 'info',
        message: `Removed agreement document from ${company.name}.`,
      });
    } catch (err) {
      onNotify?.({
        type: 'error',
        message: err instanceof Error ? err.message : 'Unable to remove agreement document.',
      });
    } finally {
      setIsSavingAgreement(false);
    }
  };

  const handleSaveAgreementMeta = async () => {
    if (agrStatus !== 'Not Available' && agrStart && agrEnd && agrEnd < agrStart) {
      setAgrError('Agreement expiry date cannot be earlier than the start date.');
      return;
    }
    setAgrError(null);
    setIsSavingAgreement(true);
    try {
      await updateCompanyAgreement(company.id, {
        status: agrStatus,
        startDate: agrStatus === 'Not Available' ? '' : agrStart,
        endDate: agrStatus === 'Not Available' ? '' : agrEnd,
        internalRemarks: agrRemarks,
      });
      setEditingAgreement(false);
      onNotify?.({
        type: 'success',
        message: `Updated agreement details for ${company.name}.`,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to update agreement details.';
      setAgrError(msg);
      onNotify?.({ type: 'error', message: msg });
    } finally {
      setIsSavingAgreement(false);
    }
  };

  return (
    <>
      <Modal
        isOpen={isOpen}
        onClose={onClose}
        title={company.name}
        subtitle={`${company.industry} · ${company.address.city}, ${company.address.state}`}
        maxWidthClass="max-w-4xl"
        fullScreenMobile
        footer={
          <div className="w-full flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-2.5">
            <span className="text-xs text-slate-500 font-mono tabular-nums">
              Added {formatIsoDateDisplay(company.dateAdded)} · Updated{' '}
              {formatIsoDateDisplay(company.lastUpdated)}
            </span>
            <div className="flex items-center gap-2">
              <PrimaryButton
                type="button"
                variant="secondary"
                fullWidth={false}
                onClick={onClose}
                className="min-h-[40px]"
              >
                Close
              </PrimaryButton>
              <PrimaryButton
                type="button"
                variant="brand"
                fullWidth={false}
                onClick={() => {
                  onClose();
                  onEditCompany(company);
                }}
                className="min-h-[40px]"
              >
                <Edit3 className="h-4 w-4" aria-hidden="true" />
                <span>Edit Company</span>
              </PrimaryButton>
            </div>
          </div>
        }
      >
        <div className="space-y-5">
          {/* Header Identity Strip */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border border-slate-200/80 bg-slate-50/70 p-4">
            <div className="flex items-center gap-3.5 min-w-0">
              <CompanyLogoAvatar
                name={company.name}
                initials={company.initials}
                logoTint={company.logoTint}
                logoUrl={company.logoUrl}
                size="xl"
              />
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-display text-base font-bold text-slate-900 truncate">
                    {company.name}
                  </h3>
                  <CompanyStatusBadge status={company.companyStatus} />
                  <PartnershipStatusBadge status={company.partnershipStatus} />
                </div>
                <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                  <span>{company.companyType}</span>
                  <span aria-hidden="true">·</span>
                  <span>{company.companySize}</span>
                  {safeWebsite && (
                    <>
                      <span aria-hidden="true">·</span>
                      <a
                        href={safeWebsite}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[#2563EB] hover:underline font-medium"
                      >
                        <span>{company.website.replace(/^https?:\/\/(www\.)?/i, '')}</span>
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </a>
                    </>
                  )}
                </div>
              </div>
            </div>
            {company.currentlyHiring && company.companyStatus === 'Active' && (
              <span className="inline-flex items-center self-start sm:self-center rounded-md border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs font-semibold text-[#2563EB] whitespace-nowrap">
                Currently Hiring
              </span>
            )}
          </div>

          {/* Section Tabs */}
          <div
            role="tablist"
            aria-label="Company details sections"
            className="flex items-center gap-1 overflow-x-auto border-b border-slate-200 pb-px"
          >
            {tabs.map((tab) => {
              const Icon = tab.Icon;
              const selected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold whitespace-nowrap border-b-2 transition-colors cursor-pointer shrink-0 ${
                    selected
                      ? 'border-[#2563EB] text-[#2563EB]'
                      : 'border-transparent text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{tab.label}</span>
                  {typeof tab.count === 'number' && (
                    <span
                      className={`ml-0.5 font-mono text-[11px] tabular-nums ${
                        selected ? 'text-[#2563EB]' : 'text-slate-400'
                      }`}
                    >
                      ({tab.count})
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* TAB 1: Overview */}
          {activeTab === 'overview' && (
            <div className="space-y-4">
              <div>
                <h4 className="text-xs font-semibold text-slate-900">Company Overview</h4>
                <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                  {company.description || 'No company description provided yet.'}
                </p>
              </div>

              <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
                <div className="rounded-xl border border-slate-200/80 bg-white px-3.5 py-3">
                  <dt className="text-slate-500 font-medium">Industry</dt>
                  <dd className="mt-1 font-semibold text-slate-900">{company.industry}</dd>
                </div>
                <div className="rounded-xl border border-slate-200/80 bg-white px-3.5 py-3">
                  <dt className="text-slate-500 font-medium">Company Size</dt>
                  <dd className="mt-1 font-semibold text-slate-900">{company.companySize}</dd>
                </div>
                <div className="rounded-xl border border-slate-200/80 bg-white px-3.5 py-3">
                  <dt className="text-slate-500 font-medium">Year Established</dt>
                  <dd className="mt-1 font-mono font-semibold text-slate-900 tabular-nums">
                    {company.yearEstablished || '—'}
                  </dd>
                </div>
                <div className="rounded-xl border border-slate-200/80 bg-white px-3.5 py-3">
                  <dt className="text-slate-500 font-medium">Website</dt>
                  <dd className="mt-1 font-medium text-slate-900 truncate">
                    {safeWebsite ? (
                      <a
                        href={safeWebsite}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[#2563EB] hover:underline"
                      >
                        <Globe className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span className="truncate">{company.website}</span>
                      </a>
                    ) : (
                      'Not provided'
                    )}
                  </dd>
                </div>
                <div className="rounded-xl border border-slate-200/80 bg-white px-3.5 py-3 sm:col-span-2">
                  <dt className="text-slate-500 font-medium">Office Location</dt>
                  <dd className="mt-1 font-medium text-slate-900 flex items-start gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>
                      {[
                        company.address.addressLine1,
                        company.address.addressLine2,
                        company.address.city,
                        company.address.state,
                        company.address.pinCode,
                        company.address.country,
                      ]
                        .filter(Boolean)
                        .join(', ')}
                    </span>
                  </dd>
                </div>
              </dl>
            </div>
          )}

          {/* TAB 2: Recruiter Contacts */}
          {activeTab === 'contacts' && (
            <div className="space-y-3.5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h4 className="text-xs font-semibold text-slate-900">
                    Associated Recruiter Contacts ({companyContacts.length})
                  </h4>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Primary recruiter and additional HR / placement coordinators for {company.name}.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onAddContactForCompany(company)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#2563EB] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#1D4ED8] transition-colors cursor-pointer self-start sm:self-auto whitespace-nowrap"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Add Contact</span>
                </button>
              </div>

              {companyContacts.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/60 px-5 py-8 text-center">
                  <p className="text-sm font-semibold text-slate-800">No recruiter contacts assigned</p>
                  <p className="mt-1 text-xs text-slate-500">
                    Add a primary recruiter or HR manager to track campus communication for {company.name}.
                  </p>
                  <button
                    type="button"
                    onClick={() => onAddContactForCompany(company)}
                    className="mt-3.5 inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Add First Contact</span>
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {companyContacts.map((contact) => (
                    <div
                      key={contact.id}
                      className="rounded-xl border border-slate-200/90 bg-white p-4 space-y-3"
                    >
                      <div className="flex items-start justify-between gap-2.5">
                        <div className="flex items-center gap-3 min-w-0">
                          <RecruiterAvatar
                            fullName={contact.fullName}
                            initials={contact.initials}
                            avatarTint={contact.avatarTint}
                            avatarUrl={contact.avatarUrl}
                          />
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-slate-900 truncate">
                              {contact.fullName}
                            </p>
                            <p className="text-xs text-slate-500 truncate">{contact.designation}</p>
                          </div>
                        </div>
                        <ContactStatusBadge status={contact.status} />
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <ContactTypeBadge type={contact.contactType} />
                      </div>

                      <div className="space-y-1.5 text-xs text-slate-600 pt-1 border-t border-slate-100">
                        <p className="flex items-center gap-2 truncate">
                          <Mail className="h-3.5 w-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                          <span className="truncate">{contact.officialEmail}</span>
                        </p>
                        <p className="flex items-center gap-2 font-mono tabular-nums">
                          <Phone className="h-3.5 w-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                          <span>
                            {contact.mobileNumber}
                            {contact.alternateMobile ? ` · Alt: ${contact.alternateMobile}` : ''}
                          </span>
                        </p>
                      </div>

                      {contact.internalNotes && (
                        <p className="text-[11px] text-slate-500 leading-relaxed bg-slate-50 rounded-lg px-2.5 py-2">
                          {contact.internalNotes}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: Hiring Partnership */}
          {activeTab === 'partnership' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div className="rounded-xl border border-slate-200/80 bg-white px-3.5 py-3">
                  <p className="text-slate-500 font-medium">Partnership Status</p>
                  <div className="mt-1.5">
                    <PartnershipStatusBadge status={company.partnershipStatus} />
                  </div>
                </div>
                <div className="rounded-xl border border-slate-200/80 bg-white px-3.5 py-3">
                  <p className="text-slate-500 font-medium">Relationship Type</p>
                  <p className="mt-1.5 font-semibold text-slate-900">
                    {company.hiringRelationshipType}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200/80 bg-white px-3.5 py-3">
                  <p className="text-slate-500 font-medium">Hiring Activity</p>
                  <p className="mt-1.5 font-semibold text-slate-900">
                    {company.currentlyHiring && company.companyStatus === 'Active'
                      ? 'Actively Hiring This Cycle'
                      : 'Not Actively Hiring'}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                <div className="rounded-xl border border-slate-200/80 bg-white p-4">
                  <h4 className="font-semibold text-slate-900">Preferred Job Roles</h4>
                  {company.preferredHiringRoles.length > 0 ? (
                    <ul className="mt-2 space-y-1.5 text-slate-600">
                      {company.preferredHiringRoles.map((role) => (
                        <li key={role} className="leading-snug">
                          • {role}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-2 text-slate-400">No roles specified</p>
                  )}
                </div>

                <div className="rounded-xl border border-slate-200/80 bg-white p-4">
                  <h4 className="font-semibold text-slate-900">Hiring Departments</h4>
                  {company.hiringDepartments.length > 0 ? (
                    <ul className="mt-2 space-y-1.5 text-slate-600">
                      {company.hiringDepartments.map((dept) => (
                        <li key={dept} className="leading-snug">
                          • {dept}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-2 text-slate-400">No departments specified</p>
                  )}
                </div>

                <div className="rounded-xl border border-slate-200/80 bg-white p-4">
                  <h4 className="font-semibold text-slate-900">Required Skills & Tech</h4>
                  {company.requiredSkills.length > 0 ? (
                    <p className="mt-2 text-slate-600 leading-relaxed">
                      {company.requiredSkills.join(' · ')}
                    </p>
                  ) : (
                    <p className="mt-2 text-slate-400">No skills specified</p>
                  )}
                </div>
              </div>

              <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4">
                <h4 className="text-xs font-semibold text-slate-900">Internal Partnership Remarks</h4>
                <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                  {company.partnershipNotes || 'No internal partnership notes recorded.'}
                </p>
              </div>
            </div>
          )}

          {/* TAB 4: Agreements */}
          {activeTab === 'agreements' && (
            <div className="space-y-4">
              {expired && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800"
                >
                  <AlertTriangle className="h-4 w-4 shrink-0 text-rose-600 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="font-semibold">Expired Placement Agreement</p>
                    <p className="mt-0.5 text-rose-700">
                      This company&apos;s agreement expired on{' '}
                      <span className="font-mono font-semibold">
                        {company.agreement.endDate
                          ? formatIsoDateDisplay(company.agreement.endDate)
                          : 'its end date'}
                      </span>
                      . Update dates or upload a renewed PDF agreement below.
                    </p>
                  </div>
                </div>
              )}

              {agrError && (
                <div
                  role="alert"
                  className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700"
                >
                  {agrError}
                </div>
              )}

              <div className="rounded-xl border border-slate-200/90 bg-white p-4 sm:p-5 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <h4 className="text-sm font-bold text-slate-900">Placement Agreement Status</h4>
                    <AgreementStatusBadge
                      status={company.agreement.status}
                      expiredOverride={expired}
                    />
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingAgreement((prev) => !prev);
                        setAgrError(null);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                      <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{editingAgreement ? 'Cancel Update' : 'Update Agreement'}</span>
                    </button>
                  </div>
                </div>

                {editingAgreement ? (
                  <div className="space-y-3.5 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label
                          htmlFor="modal-agr-status"
                          className="block text-xs font-semibold text-slate-700 mb-1"
                        >
                          Agreement Status
                        </label>
                        <select
                          id="modal-agr-status"
                          value={agrStatus}
                          onChange={(e) => setAgrStatus(e.target.value as AgreementStatus)}
                          className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                        >
                          {AGREEMENT_STATUS_OPTIONS.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label
                          htmlFor="modal-agr-start"
                          className="block text-xs font-semibold text-slate-700 mb-1"
                        >
                          Start Date
                        </label>
                        <input
                          id="modal-agr-start"
                          type="date"
                          disabled={agrStatus === 'Not Available'}
                          value={agrStatus === 'Not Available' ? '' : agrStart}
                          onChange={(e) => setAgrStart(e.target.value)}
                          className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 disabled:bg-slate-100 disabled:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="modal-agr-end"
                          className="block text-xs font-semibold text-slate-700 mb-1"
                        >
                          Expiry Date
                        </label>
                        <input
                          id="modal-agr-end"
                          type="date"
                          disabled={agrStatus === 'Not Available'}
                          value={agrStatus === 'Not Available' ? '' : agrEnd}
                          onChange={(e) => setAgrEnd(e.target.value)}
                          className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 disabled:bg-slate-100 disabled:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                        />
                      </div>
                    </div>
                    <div>
                      <label
                        htmlFor="modal-agr-remarks"
                        className="block text-xs font-semibold text-slate-700 mb-1"
                      >
                        Internal Remarks
                      </label>
                      <textarea
                        id="modal-agr-remarks"
                        rows={2}
                        value={agrRemarks}
                        onChange={(e) => setAgrRemarks(e.target.value)}
                        placeholder="Add legal review status, renewal timeline, or MOU notes..."
                        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                      />
                    </div>
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingAgreement(false)}
                        className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={handleSaveAgreementMeta}
                        className="rounded-lg bg-[#2563EB] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#1D4ED8] cursor-pointer"
                      >
                        Save Agreement Changes
                      </button>
                    </div>
                  </div>
                ) : (
                  <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div className="rounded-lg bg-slate-50 px-3.5 py-2.5 border border-slate-100">
                      <dt className="text-slate-500 font-medium flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                        <span>Start Date</span>
                      </dt>
                      <dd className="mt-1 font-mono font-semibold text-slate-900 tabular-nums">
                        {company.agreement.startDate
                          ? formatIsoDateDisplay(company.agreement.startDate)
                          : 'Not applicable'}
                      </dd>
                    </div>
                    <div className="rounded-lg bg-slate-50 px-3.5 py-2.5 border border-slate-100">
                      <dt className="text-slate-500 font-medium flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                        <span>Expiry Date</span>
                      </dt>
                      <dd
                        className={`mt-1 font-mono font-semibold tabular-nums ${
                          expired ? 'text-rose-700' : 'text-slate-900'
                        }`}
                      >
                        {company.agreement.endDate
                          ? formatIsoDateDisplay(company.agreement.endDate)
                          : 'Not applicable'}
                      </dd>
                    </div>
                  </dl>
                )}

                {/* Agreement Document Panel */}
                <div className="pt-2 border-t border-slate-100 space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-slate-900">Agreement Document (PDF)</p>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".pdf,.doc,.docx"
                      onChange={handleFileChange}
                      aria-label="Upload agreement document"
                      className="sr-only"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer self-start sm:self-auto"
                    >
                      <Upload className="h-3.5 w-3.5 text-[#2563EB]" aria-hidden="true" />
                      <span>
                        {company.agreement.document ? 'Replace Document' : 'Upload Agreement PDF'}
                      </span>
                    </button>
                  </div>

                  {company.agreement.document ? (
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5">
                      <div className="flex items-start gap-3 min-w-0">
                        <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#2563EB]">
                          <FileText className="h-5 w-5" aria-hidden="true" />
                        </span>
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-slate-900 break-all">
                            {company.agreement.document.fileName}
                          </p>
                          <p className="mt-0.5 text-[11px] text-slate-500 font-mono tabular-nums">
                            {formatFileSize(company.agreement.document.fileSizeBytes)} · Uploaded{' '}
                            {formatIsoDateDisplay(company.agreement.document.uploadedDate)} by{' '}
                            {company.agreement.document.uploadedBy}
                          </p>
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => setPreviewOpen(true)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                        >
                          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Preview</span>
                        </button>
                        <button
                          type="button"
                          onClick={handleDownloadAgreement}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                        >
                          <Download className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Download</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteDocOpen(true)}
                          aria-label="Delete agreement document"
                          className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-50 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/50 px-4 py-5 text-center">
                      <p className="text-xs font-semibold text-slate-700">
                        No formal agreement document on file
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-500">
                        Not every hiring partner requires a signed MOU. Upload a PDF document whenever
                        a formal agreement is signed.
                      </p>
                    </div>
                  )}
                </div>

                {company.agreement.internalRemarks && (
                  <div className="rounded-lg bg-slate-50 px-3.5 py-2.5 border border-slate-100">
                    <p className="text-[11px] font-semibold text-slate-700">Agreement Remarks</p>
                    <p className="mt-0.5 text-xs text-slate-600 leading-relaxed">
                      {company.agreement.internalRemarks}
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 5: Company History */}
          {activeTab === 'history' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-semibold text-slate-900">
                  Recorded Administrative Activity ({company.history.length})
                </h4>
              </div>
              {company.history.length === 0 ? (
                <p className="rounded-xl border border-slate-200 bg-slate-50/60 px-4 py-6 text-center text-xs text-slate-500">
                  No administrative activity has been logged for this company yet.
                </p>
              ) : (
                <ol className="divide-y divide-slate-100 rounded-xl border border-slate-200/80 bg-white">
                  {company.history.map((event) => (
                    <li key={event.id} className="px-4 py-3.5 flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-900">{event.action}</p>
                        <p className="mt-0.5 text-xs text-slate-600 leading-relaxed">{event.details}</p>
                      </div>
                      <div className="text-[11px] text-slate-500 sm:text-right shrink-0">
                        <p className="font-medium text-slate-700">{event.actor}</p>
                        <p className="font-mono tabular-nums">{event.timestamp}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              )}
            </div>
          )}
        </div>
      </Modal>

      <CompanyAgreementPreviewModal
        company={company}
        isOpen={previewOpen}
        onClose={() => setPreviewOpen(false)}
        onDownload={() => void handleDownloadAgreement()}
        previewUrl={previewUrl}
        isLoadingPreview={isLoadingPreview}
      />

      <ConfirmDialog
        isOpen={confirmReplaceOpen}
        onClose={() => {
          setConfirmReplaceOpen(false);
          setPendingRawFile(null);
        }}
        onConfirm={() => void handleConfirmReplaceDocument()}
        title="Replace Agreement Document?"
        description={`Replacing the existing agreement document (${company.agreement.document?.fileName ?? 'current file'}) with ${pendingRawFile?.name ?? 'the new file'} will update the active file on record for ${company.name}.`}
        confirmLabel={isSavingAgreement ? 'Uploading...' : 'Replace Document'}
        tone="warning"
      />

      <ConfirmDialog
        isOpen={confirmDeleteDocOpen}
        onClose={() => setConfirmDeleteDocOpen(false)}
        onConfirm={() => void handleConfirmDeleteDocument()}
        title="Delete Agreement Document?"
        description={`Are you sure you want to remove ${company.agreement.document?.fileName ?? 'this agreement document'} from ${company.name}? You can upload a new PDF anytime.`}
        confirmLabel={isSavingAgreement ? 'Removing...' : 'Delete Document'}
        tone="danger"
      />
    </>
  );
}
