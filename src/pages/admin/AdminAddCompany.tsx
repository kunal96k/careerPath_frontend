import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  Building2,
  FileText,
  Handshake,
  ImagePlus,
  MapPin,
  RotateCcw,
  Save,
  ShieldCheck,
  Upload,
  UserPlus,
  X,
} from 'lucide-react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { CompanyLogoAvatar } from '../../components/admin/companies/CompanySharedComponents';
import {
  ConfirmDialog,
  StudentsPageHeader,
  ToastBanner,
} from '../../components/admin/students/StudentSharedComponents';
import { PrimaryButton } from '../../components/common/PrimaryButton';
import { useAdminCompanies } from '../../context/AdminCompaniesContext';
import { useAuth } from '../../context/AuthContext';
import {
  AGREEMENT_STATUS_OPTIONS,
  COMPANY_INDUSTRY_OPTIONS,
  COMPANY_SIZE_OPTIONS,
  COMPANY_STATUS_OPTIONS,
  COMPANY_TYPE_OPTIONS,
  HIRING_RELATIONSHIP_OPTIONS,
  PARTNERSHIP_STATUS_OPTIONS,
  type AgreementStatus,
  type CompanyAgreementDocument,
  type CompanySizeRange,
  type CompanyStatus,
  type CompanyTypeOption,
  type HiringPartnershipStatus,
  type HiringRelationshipType,
} from '../../data/adminCompaniesMockData';
import {
  findPossibleDuplicateCompanies,
  getCompanyInitials,
  getPrimaryRecruiterForCompany,
  getTodayIsoDate,
  validateAgreementDocumentFile,
  validateCompanyForm,
  validateCompanyLogoFile,
} from '../../utils/adminCompaniesHelpers';
import {
  customOptionsApi,
  mergeDropdownOptions,
  OTHER_OPTION_VALUE,
} from '../../utils/customOptionsApi';
import { formatFileSize } from '../../utils/adminStudentsHelpers';
import { filterDigitsOnly } from '../../utils/inputSecurity';

interface AddCompanyFormState {
  name: string;
  logoUrl: string;
  logoFileName: string;
  website: string;
  industry: string;
  companyType: CompanyTypeOption;
  description: string;
  yearEstablished: string;
  companySize: CompanySizeRange;
  addressLine1: string;
  addressLine2: string;
  city: string;
  state: string;
  pinCode: string;
  country: string;
  recruiterName: string;
  recruiterDesignation: string;
  recruiterEmail: string;
  recruiterMobile: string;
  recruiterAlternateMobile: string;
  partnershipStatus: HiringPartnershipStatus;
  hiringRelationshipType: HiringRelationshipType;
  preferredHiringRolesText: string;
  hiringDepartmentsText: string;
  requiredSkillsText: string;
  partnershipNotes: string;
  currentlyHiring: boolean;
  agreementStatus: AgreementStatus;
  agreementStartDate: string;
  agreementEndDate: string;
  agreementDocument: CompanyAgreementDocument | null;
  internalRemarks: string;
  companyStatus: CompanyStatus;
}

const INITIAL_FORM: AddCompanyFormState = {
  name: '',
  logoUrl: '',
  logoFileName: '',
  website: '',
  industry: COMPANY_INDUSTRY_OPTIONS[0],
  companyType: 'Product-Based',
  description: '',
  yearEstablished: '',
  companySize: '201–1,000 Employees',
  addressLine1: '',
  addressLine2: '',
  city: '',
  state: '',
  pinCode: '',
  country: 'India',
  recruiterName: '',
  recruiterDesignation: '',
  recruiterEmail: '',
  recruiterMobile: '',
  recruiterAlternateMobile: '',
  partnershipStatus: 'Active Partner',
  hiringRelationshipType: 'Campus Placement Partner',
  preferredHiringRolesText: '',
  hiringDepartmentsText: '',
  requiredSkillsText: '',
  partnershipNotes: '',
  currentlyHiring: true,
  agreementStatus: 'Not Available',
  agreementStartDate: '',
  agreementEndDate: '',
  agreementDocument: null,
  internalRemarks: '',
  companyStatus: 'Active',
};

function splitCommaList(value: string): string[] {
  return value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

export function AdminAddCompany() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const editCompanyId = searchParams.get('edit');

  const { companies, contacts, getCompanyById, addCompany, updateCompany } = useAdminCompanies();
  const { authenticatedUser, adminToken } = useAuth();
  const existingCompany = editCompanyId ? getCompanyById(editCompanyId) : undefined;
  const isEditMode = Boolean(existingCompany);

  const [form, setForm] = useState<AddCompanyFormState>(INITIAL_FORM);
  const [customIndustry, setCustomIndustry] = useState('');
  const [savedDbIndustries, setSavedDbIndustries] = useState<string[]>([]);
  const [logoFile, setLogoFile] = useState<File | undefined>(undefined);
  const [agreementFile, setAgreementFile] = useState<File | undefined>(undefined);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [logoError, setLogoError] = useState<string | null>(null);
  const [agreementFileError, setAgreementFileError] = useState<string | null>(null);
  const [isDirty, setIsDirty] = useState(false);
  const [leaveConfirmOpen, setLeaveConfirmOpen] = useState(false);
  const [toast, setToast] = useState<{ type: 'success' | 'error' | 'info'; message: string } | null>(
    null
  );

  const logoInputRef = useRef<HTMLInputElement | null>(null);
  const agreementInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!adminToken) return;
    let cancelled = false;
    void customOptionsApi
      .listOptions(adminToken, 'COMPANY_INDUSTRY')
      .then((res) => {
        if (!cancelled && Array.isArray(res.options)) {
          setSavedDbIndustries(res.options);
        }
      })
      .catch(() => {
        // Keep built-in + directory industries when endpoint is unavailable.
      });
    return () => {
      cancelled = true;
    };
  }, [adminToken]);

  const industryOptions = useMemo(
    () =>
      mergeDropdownOptions(
        COMPANY_INDUSTRY_OPTIONS,
        savedDbIndustries,
        companies.map((c) => c.industry),
        existingCompany?.industry ? [existingCompany.industry] : []
      ),
    [savedDbIndustries, companies, existingCompany?.industry]
  );

  useEffect(() => {
    setLogoFile(undefined);
    setAgreementFile(undefined);
    setCustomIndustry('');
    if (!existingCompany) {
      setForm(INITIAL_FORM);
      setIsDirty(false);
      setErrors({});
      return;
    }

    const primary = getPrimaryRecruiterForCompany(existingCompany.id, contacts);
    setForm({
      name: existingCompany.name,
      logoUrl: existingCompany.logoUrl ?? '',
      logoFileName: existingCompany.logoUrl ? `${existingCompany.name}_logo` : '',
      website: existingCompany.website,
      industry: existingCompany.industry,
      companyType: existingCompany.companyType,
      description: existingCompany.description,
      yearEstablished: existingCompany.yearEstablished,
      companySize: existingCompany.companySize,
      addressLine1: existingCompany.address.addressLine1,
      addressLine2: existingCompany.address.addressLine2,
      city: existingCompany.address.city,
      state: existingCompany.address.state,
      pinCode: existingCompany.address.pinCode,
      country: existingCompany.address.country,
      recruiterName: primary?.fullName ?? '',
      recruiterDesignation: primary?.designation ?? '',
      recruiterEmail: primary?.officialEmail ?? '',
      recruiterMobile: primary?.mobileNumber ?? '',
      recruiterAlternateMobile: primary?.alternateMobile ?? '',
      partnershipStatus: existingCompany.partnershipStatus,
      hiringRelationshipType: existingCompany.hiringRelationshipType,
      preferredHiringRolesText: existingCompany.preferredHiringRoles.join(', '),
      hiringDepartmentsText: existingCompany.hiringDepartments.join(', '),
      requiredSkillsText: existingCompany.requiredSkills.join(', '),
      partnershipNotes: existingCompany.partnershipNotes,
      currentlyHiring: existingCompany.currentlyHiring,
      agreementStatus: existingCompany.agreement.status,
      agreementStartDate: existingCompany.agreement.startDate,
      agreementEndDate: existingCompany.agreement.endDate,
      agreementDocument: existingCompany.agreement.document,
      internalRemarks: existingCompany.agreement.internalRemarks,
      companyStatus: existingCompany.companyStatus,
    });
    setIsDirty(false);
    setErrors({});
  }, [existingCompany?.id]);

  const possibleDuplicates = useMemo(
    () =>
      findPossibleDuplicateCompanies(
        form.name,
        form.website,
        companies,
        existingCompany?.id
      ),
    [form.name, form.website, companies, existingCompany?.id]
  );

  const updateField = <K extends keyof AddCompanyFormState>(
    field: K,
    value: AddCompanyFormState[K]
  ) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setIsDirty(true);
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const validationErr = validateCompanyLogoFile({
      name: file.name,
      size: file.size,
      type: file.type,
    });
    if (validationErr) {
      setLogoError(validationErr);
      return;
    }
    setLogoError(null);
    setLogoFile(file);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        updateField('logoUrl', reader.result);
        updateField('logoFileName', file.name);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAgreementFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const validationErr = validateAgreementDocumentFile({
      name: file.name,
      size: file.size,
      type: file.type,
    });
    if (validationErr) {
      setAgreementFileError(validationErr);
      return;
    }
    setAgreementFileError(null);
    setAgreementFile(file);
    const actor =
      authenticatedUser?.fullName?.trim() || authenticatedUser?.email || 'Placement Cell Admin';
    const nextDoc: CompanyAgreementDocument = {
      id: `agr-doc-${Date.now()}`,
      fileName: file.name,
      fileSizeBytes: file.size,
      mimeType: file.type || 'application/pdf',
      uploadedDate: getTodayIsoDate(),
      uploadedBy: actor,
      summaryText: `Uploaded placement agreement document for ${form.name || 'company'}.`,
    };
    updateField('agreementDocument', nextDoc);
    if (form.agreementStatus === 'Not Available') {
      updateField('agreementStatus', 'Active');
    }
  };

  const buildPayload = (isDraft: boolean, resolvedIndustry?: string) => ({
    companyPayload: {
      name: form.name,
      logoUrl: form.logoUrl || undefined,
      website: form.website,
      industry:
        resolvedIndustry ??
        (form.industry === OTHER_OPTION_VALUE ? customIndustry.trim() : form.industry),
      companyType: form.companyType,
      description: form.description,
      yearEstablished: form.yearEstablished,
      companySize: form.companySize,
      address: {
        addressLine1: form.addressLine1,
        addressLine2: form.addressLine2,
        city: form.city,
        state: form.state,
        pinCode: form.pinCode,
        country: form.country || 'India',
      },
      partnershipStatus: form.partnershipStatus,
      hiringRelationshipType: form.hiringRelationshipType,
      preferredHiringRoles: splitCommaList(form.preferredHiringRolesText),
      hiringDepartments: splitCommaList(form.hiringDepartmentsText),
      requiredSkills: splitCommaList(form.requiredSkillsText),
      partnershipNotes: form.partnershipNotes,
      currentlyHiring: form.currentlyHiring && form.companyStatus === 'Active',
      companyStatus: isDraft ? 'On Hold' : form.companyStatus,
      agreement: {
        status: form.agreementStatus,
        startDate: form.agreementStatus === 'Not Available' ? '' : form.agreementStartDate,
        endDate: form.agreementStatus === 'Not Available' ? '' : form.agreementEndDate,
        document: form.agreementStatus === 'Not Available' ? null : form.agreementDocument,
        internalRemarks: form.internalRemarks,
      },
      isDraft,
    },
    recruiterPayload:
      form.recruiterName.trim() && form.recruiterEmail.trim()
        ? {
            fullName: form.recruiterName,
            designation: form.recruiterDesignation || 'Primary Recruiter',
            officialEmail: form.recruiterEmail,
            mobileNumber: form.recruiterMobile,
            alternateMobile: form.recruiterAlternateMobile,
          }
        : null,
  });

  const handleSubmit = async (isDraft: boolean) => {
    if (isSubmitting) return;
    const isCustomIndustry = form.industry === OTHER_OPTION_VALUE;
    const effectiveIndustry = isCustomIndustry ? customIndustry.trim() : form.industry;

    const validationErrors = validateCompanyForm({
      name: form.name,
      website: form.website,
      industry: effectiveIndustry,
      description: form.description,
      yearEstablished: form.yearEstablished,
      addressLine1: form.addressLine1,
      city: isDraft && !form.city.trim() ? 'Pune' : form.city,
      state: isDraft && !form.state.trim() ? 'Maharashtra' : form.state,
      pinCode: form.pinCode,
      country: form.country,
      recruiterName: form.recruiterName,
      recruiterDesignation: form.recruiterDesignation,
      recruiterEmail: form.recruiterEmail,
      recruiterMobile: form.recruiterMobile,
      recruiterAlternateMobile: form.recruiterAlternateMobile,
      agreementStatus: form.agreementStatus,
      agreementStartDate: form.agreementStartDate,
      agreementEndDate: form.agreementEndDate,
      internalRemarks: form.internalRemarks,
    });

    if (isDraft) {
      // Allow draft save as long as company name and format checks pass
      delete validationErrors.city;
      delete validationErrors.state;
      if (!isCustomIndustry) {
        delete validationErrors.industry;
      }
    }

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setToast({
        type: 'error',
        message: 'Please correct the highlighted validation errors before saving.',
      });
      return;
    }

    const { companyPayload, recruiterPayload } = buildPayload(isDraft, effectiveIndustry);

    setIsSubmitting(true);
    try {
      if (isCustomIndustry && effectiveIndustry && adminToken) {
        try {
          const savedOpts = await customOptionsApi.saveOption(
            adminToken,
            'COMPANY_INDUSTRY',
            effectiveIndustry
          );
          if (Array.isArray(savedOpts.options)) {
            setSavedDbIndustries(savedOpts.options);
          }
        } catch {
          // Continue saving company record even if custom option sync fails transiently.
        }
      }

      if (isEditMode && existingCompany) {
        await updateCompany(
          existingCompany.id,
          companyPayload,
          recruiterPayload,
          logoFile,
          agreementFile
        );
        setForm((prev) => ({ ...prev, industry: effectiveIndustry }));
        setCustomIndustry('');
        setLogoFile(undefined);
        setAgreementFile(undefined);
        setIsDirty(false);
        setToast({
          type: 'success',
          message: `${form.name.trim()} updated successfully in the company directory.`,
        });
      } else {
        await addCompany(companyPayload, recruiterPayload, logoFile, agreementFile);
        setLogoFile(undefined);
        setAgreementFile(undefined);
        setCustomIndustry('');
        setIsDirty(false);
        setToast({
          type: 'success',
          message: isDraft
            ? `${form.name.trim()} saved as a draft company record.`
            : `${form.name.trim()} added successfully to the hiring partners directory.`,
        });
        setForm(INITIAL_FORM);
        setErrors({});
      }
    } catch (err) {
      setToast({
        type: 'error',
        message: err instanceof Error ? err.message : 'Unable to save company details.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setForm(INITIAL_FORM);
    setCustomIndustry('');
    setLogoFile(undefined);
    setAgreementFile(undefined);
    setErrors({});
    setLogoError(null);
    setAgreementFileError(null);
    setIsDirty(false);
    setToast({ type: 'info', message: 'Form fields have been reset.' });
  };

  const handleCancel = () => {
    if (isDirty) {
      setLeaveConfirmOpen(true);
    } else {
      navigate('/admin/companies');
    }
  };

  return (
    <AdminLayout
      pageTitle={isEditMode ? 'Edit Company' : 'Add Company'}
      breadcrumbLabel="Companies"
    >
      <div className="space-y-5">
        <StudentsPageHeader
          title={isEditMode ? `Edit Company — ${existingCompany?.name}` : 'Add Company'}
          description="Register a hiring partner organization, primary recruiter contact, partnership focus, and optional agreement record."
          actions={
            <button
              type="button"
              onClick={handleCancel}
              className="inline-flex items-center gap-1.5 min-h-[40px] rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs sm:text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Back to All Companies</span>
            </button>
          }
        />

        <ToastBanner toast={toast} onDismiss={() => setToast(null)} />

        {possibleDuplicates.length > 0 && (
          <div
            role="alert"
            className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3.5 text-xs sm:text-sm text-amber-900"
          >
            <AlertTriangle className="h-4.5 w-4.5 text-amber-600 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <p className="font-semibold">Possible duplicate company detected</p>
              <p className="mt-0.5 text-xs text-amber-800 leading-relaxed">
                Matches existing record:{' '}
                <strong>{possibleDuplicates.map((c) => c.name).join(', ')}</strong>. Verify before
                creating a duplicate entry, or open the existing record to edit it.
              </p>
            </div>
          </div>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSubmit(false);
          }}
          noValidate
          className="space-y-5"
        >
          {/* Section A: Basic Company Information */}
          <section className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)] space-y-5">
            <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3.5">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-[#2563EB]">
                <Building2 className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <h3 className="font-display text-sm sm:text-base font-bold text-slate-900">
                  A. Basic Company Information
                </h3>
                <p className="text-xs text-slate-500">
                  Core organization identity, logo, industry classification, and company profile.
                </p>
              </div>
            </div>

            {/* Company Logo Upload */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-4 rounded-xl border border-slate-200/80 bg-slate-50/60 p-4">
              <CompanyLogoAvatar
                name={form.name || 'Company'}
                initials={getCompanyInitials(form.name || 'CO')}
                logoTint="bg-blue-50 text-[#2563EB]"
                logoUrl={form.logoUrl || undefined}
                size="xl"
              />
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-slate-900">Company Logo (Optional)</p>
                <p className="mt-0.5 text-[11px] text-slate-500">
                  Upload PNG, JPG, JPEG, or WEBP up to 2 MB. Initials avatar is shown automatically if omitted.
                </p>
                <div className="mt-2.5 flex flex-wrap items-center gap-2">
                  <input
                    ref={logoInputRef}
                    type="file"
                    accept=".png,.jpg,.jpeg,.webp"
                    onChange={handleLogoUpload}
                    aria-label="Upload company logo"
                    className="sr-only"
                  />
                  <button
                    type="button"
                    onClick={() => logoInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    <ImagePlus className="h-3.5 w-3.5 text-[#2563EB]" aria-hidden="true" />
                    <span>{form.logoUrl ? 'Change Logo' : 'Upload Logo'}</span>
                  </button>
                  {form.logoUrl && (
                    <button
                      type="button"
                      onClick={() => {
                        setLogoFile(undefined);
                        updateField('logoUrl', '');
                        updateField('logoFileName', '');
                      }}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50 cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Remove</span>
                    </button>
                  )}
                </div>
                {logoError && (
                  <p role="alert" className="mt-1.5 text-xs font-medium text-rose-600">
                    {logoError}
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label htmlFor="comp-name" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Company Name <span className="text-rose-500">*</span>
                </label>
                <input
                  id="comp-name"
                  type="text"
                  value={form.name}
                  onChange={(e) => updateField('name', e.target.value)}
                  placeholder="Enter company name"
                  aria-invalid={Boolean(errors.name)}
                  className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                    errors.name
                      ? 'border-rose-300 bg-rose-50/40 focus:ring-rose-500/20'
                      : 'border-slate-200 bg-white focus:border-[#2563EB] focus:ring-blue-500/15'
                  }`}
                />
                {errors.name && (
                  <p role="alert" className="mt-1 text-xs text-rose-600">
                    {errors.name}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="comp-website" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Company Website
                </label>
                <input
                  id="comp-website"
                  type="url"
                  value={form.website}
                  onChange={(e) => updateField('website', e.target.value)}
                  placeholder="Enter company website URL"
                  aria-invalid={Boolean(errors.website)}
                  className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                    errors.website
                      ? 'border-rose-300 bg-rose-50/40 focus:ring-rose-500/20'
                      : 'border-slate-200 bg-white focus:border-[#2563EB] focus:ring-blue-500/15'
                  }`}
                />
                {errors.website && (
                  <p role="alert" className="mt-1 text-xs text-rose-600">
                    {errors.website}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="comp-industry" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Industry <span className="text-rose-500">*</span>
                </label>
                <select
                  id="comp-industry"
                  value={form.industry}
                  onChange={(e) => {
                    const nextVal = e.target.value;
                    updateField('industry', nextVal);
                    if (nextVal !== OTHER_OPTION_VALUE) {
                      setCustomIndustry('');
                    }
                  }}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-blue-500/15 cursor-pointer"
                >
                  {industryOptions.map((ind) => (
                    <option key={ind} value={ind}>
                      {ind}
                    </option>
                  ))}
                  <option value={OTHER_OPTION_VALUE}>Other (Add Custom Industry)</option>
                </select>
                {form.industry === OTHER_OPTION_VALUE && (
                  <div className="mt-2 space-y-1">
                    <input
                      id="comp-custom-industry"
                      type="text"
                      maxLength={120}
                      value={customIndustry}
                      onChange={(e) => {
                        setCustomIndustry(e.target.value);
                        setIsDirty(true);
                        if (errors.industry) {
                          setErrors((prev) => {
                            const next = { ...prev };
                            delete next.industry;
                            return next;
                          });
                        }
                      }}
                      placeholder="Enter custom industry (e.g., Healthcare & BioTech)"
                      aria-label="Custom industry"
                      aria-invalid={Boolean(errors.industry)}
                      className={`w-full rounded-xl border px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                        errors.industry
                          ? 'border-rose-300 bg-rose-50/40 focus:ring-rose-500/20'
                          : 'border-slate-200 bg-white focus:border-[#2563EB] focus:ring-blue-500/15'
                      }`}
                    />
                    <p className="text-[11px] text-slate-500">
                      Added custom industries are saved in the database and appear in this dropdown next time.
                    </p>
                  </div>
                )}
                {errors.industry && (
                  <p role="alert" className="mt-1 text-xs text-rose-600">
                    {errors.industry}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="comp-type" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Company Type
                </label>
                <select
                  id="comp-type"
                  value={form.companyType}
                  onChange={(e) => updateField('companyType', e.target.value as CompanyTypeOption)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-blue-500/15 cursor-pointer"
                >
                  {COMPANY_TYPE_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="comp-year" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Year Established
                </label>
                <input
                  id="comp-year"
                  type="text"
                  inputMode="numeric"
                  maxLength={4}
                  value={form.yearEstablished}
                  onChange={(e) => updateField('yearEstablished', filterDigitsOnly(e.target.value, 4))}
                  placeholder="Enter founded year"
                  aria-invalid={Boolean(errors.yearEstablished)}
                  className={`w-full rounded-xl border px-3.5 py-2.5 text-sm font-mono text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                    errors.yearEstablished
                      ? 'border-rose-300 bg-rose-50/40 focus:ring-rose-500/20'
                      : 'border-slate-200 bg-white focus:border-[#2563EB] focus:ring-blue-500/15'
                  }`}
                />
                {errors.yearEstablished && (
                  <p role="alert" className="mt-1 text-xs text-rose-600">
                    {errors.yearEstablished}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="comp-size" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Company Size / Employee Range
                </label>
                <select
                  id="comp-size"
                  value={form.companySize}
                  onChange={(e) => updateField('companySize', e.target.value as CompanySizeRange)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-blue-500/15 cursor-pointer"
                >
                  {COMPANY_SIZE_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-2 lg:col-span-3">
                <label htmlFor="comp-desc" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Company Description
                </label>
                <textarea
                  id="comp-desc"
                  rows={3}
                  value={form.description}
                  onChange={(e) => updateField('description', e.target.value)}
                  placeholder="Brief overview of the company's products, engineering culture, and domain focus..."
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-blue-500/15"
                />
                {errors.description && (
                  <p role="alert" className="mt-1 text-xs text-rose-600">
                    {errors.description}
                  </p>
                )}
              </div>
            </div>
          </section>

          {/* Section B: Company Address */}
          <section className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)] space-y-5">
            <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3.5">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-700">
                <MapPin className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <h3 className="font-display text-sm sm:text-base font-bold text-slate-900">
                  B. Company Address
                </h3>
                <p className="text-xs text-slate-500">
                  Primary office or campus recruitment hub location.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="md:col-span-2">
                <label htmlFor="comp-addr1" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Address Line 1
                </label>
                <input
                  id="comp-addr1"
                  type="text"
                  value={form.addressLine1}
                  onChange={(e) => updateField('addressLine1', e.target.value)}
                  placeholder="Building / Plot number, Tech Park, Street"
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-blue-500/15"
                />
              </div>

              <div>
                <label htmlFor="comp-addr2" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Address Line 2
                </label>
                <input
                  id="comp-addr2"
                  type="text"
                  value={form.addressLine2}
                  onChange={(e) => updateField('addressLine2', e.target.value)}
                  placeholder="Area, Sector, or Landmark"
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-blue-500/15"
                />
              </div>

              <div>
                <label htmlFor="comp-city" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  City <span className="text-rose-500">*</span>
                </label>
                <input
                  id="comp-city"
                  type="text"
                  value={form.city}
                  onChange={(e) => updateField('city', e.target.value)}
                  placeholder="Enter city"
                  aria-invalid={Boolean(errors.city)}
                  className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                    errors.city
                      ? 'border-rose-300 bg-rose-50/40 focus:ring-rose-500/20'
                      : 'border-slate-200 bg-white focus:border-[#2563EB] focus:ring-blue-500/15'
                  }`}
                />
                {errors.city && (
                  <p role="alert" className="mt-1 text-xs text-rose-600">
                    {errors.city}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="comp-state" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  State <span className="text-rose-500">*</span>
                </label>
                <input
                  id="comp-state"
                  type="text"
                  value={form.state}
                  onChange={(e) => updateField('state', e.target.value)}
                  placeholder="Enter state"
                  aria-invalid={Boolean(errors.state)}
                  className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                    errors.state
                      ? 'border-rose-300 bg-rose-50/40 focus:ring-rose-500/20'
                      : 'border-slate-200 bg-white focus:border-[#2563EB] focus:ring-blue-500/15'
                  }`}
                />
                {errors.state && (
                  <p role="alert" className="mt-1 text-xs text-rose-600">
                    {errors.state}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="comp-pin" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    PIN Code
                  </label>
                  <input
                    id="comp-pin"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={form.pinCode}
                    onChange={(e) => updateField('pinCode', filterDigitsOnly(e.target.value, 6))}
                    placeholder="Enter postal / PIN code"
                    aria-invalid={Boolean(errors.pinCode)}
                    className={`w-full rounded-xl border px-3 py-2.5 text-sm font-mono text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                      errors.pinCode
                        ? 'border-rose-300 bg-rose-50/40 focus:ring-rose-500/20'
                        : 'border-slate-200 bg-white focus:border-[#2563EB] focus:ring-blue-500/15'
                    }`}
                  />
                  {errors.pinCode && (
                    <p role="alert" className="mt-1 text-xs text-rose-600">
                      {errors.pinCode}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="comp-country" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Country
                  </label>
                  <input
                    id="comp-country"
                    type="text"
                    value={form.country}
                    onChange={(e) => updateField('country', e.target.value)}
                    placeholder="Enter country"
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-blue-500/15"
                  />
                </div>
              </div>
            </div>
          </section>

          {/* Section C: Primary Recruiter Information */}
          <section className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)] space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3.5">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
                  <UserPlus className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="font-display text-sm sm:text-base font-bold text-slate-900">
                    C. Primary Recruiter Information
                  </h3>
                  <p className="text-xs text-slate-500">
                    Optional during initial setup. Additional recruiters can be added anytime under Company Contacts.
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label htmlFor="rec-name" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Recruiter Name
                </label>
                <input
                  id="rec-name"
                  type="text"
                  value={form.recruiterName}
                  onChange={(e) => updateField('recruiterName', e.target.value)}
                  placeholder="Enter HR contact name"
                  className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                    errors.recruiterName
                      ? 'border-rose-300 bg-rose-50/40 focus:ring-rose-500/20'
                      : 'border-slate-200 bg-white focus:border-[#2563EB] focus:ring-blue-500/15'
                  }`}
                />
                {errors.recruiterName && (
                  <p role="alert" className="mt-1 text-xs text-rose-600">
                    {errors.recruiterName}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="rec-desig" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Designation
                </label>
                <input
                  id="rec-desig"
                  type="text"
                  value={form.recruiterDesignation}
                  onChange={(e) => updateField('recruiterDesignation', e.target.value)}
                  placeholder="Enter HR designation"
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-blue-500/15"
                />
              </div>

              <div>
                <label htmlFor="rec-email" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Official Email
                </label>
                <input
                  id="rec-email"
                  type="email"
                  value={form.recruiterEmail}
                  onChange={(e) => updateField('recruiterEmail', e.target.value)}
                  placeholder="Enter HR email address"
                  className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                    errors.recruiterEmail
                      ? 'border-rose-300 bg-rose-50/40 focus:ring-rose-500/20'
                      : 'border-slate-200 bg-white focus:border-[#2563EB] focus:ring-blue-500/15'
                  }`}
                />
                {errors.recruiterEmail && (
                  <p role="alert" className="mt-1 text-xs text-rose-600">
                    {errors.recruiterEmail}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="rec-mobile" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Mobile Number
                </label>
                <input
                  id="rec-mobile"
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  value={form.recruiterMobile}
                  onChange={(e) => updateField('recruiterMobile', filterDigitsOnly(e.target.value, 10))}
                  placeholder="Enter mobile number"
                  className={`w-full rounded-xl border px-3.5 py-2.5 text-sm font-mono text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                    errors.recruiterMobile
                      ? 'border-rose-300 bg-rose-50/40 focus:ring-rose-500/20'
                      : 'border-slate-200 bg-white focus:border-[#2563EB] focus:ring-blue-500/15'
                  }`}
                />
                {errors.recruiterMobile && (
                  <p role="alert" className="mt-1 text-xs text-rose-600">
                    {errors.recruiterMobile}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="rec-alt-mobile" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Alternate Contact Number
                </label>
                <input
                  id="rec-alt-mobile"
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  value={form.recruiterAlternateMobile}
                  onChange={(e) =>
                    updateField('recruiterAlternateMobile', filterDigitsOnly(e.target.value, 10))
                  }
                  placeholder="Enter alternate contact number"
                  className={`w-full rounded-xl border px-3.5 py-2.5 text-sm font-mono text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                    errors.recruiterAlternateMobile
                      ? 'border-rose-300 bg-rose-50/40 focus:ring-rose-500/20'
                      : 'border-slate-200 bg-white focus:border-[#2563EB] focus:ring-blue-500/15'
                  }`}
                />
                {errors.recruiterAlternateMobile && (
                  <p role="alert" className="mt-1 text-xs text-rose-600">
                    {errors.recruiterAlternateMobile}
                  </p>
                )}
              </div>
            </div>
          </section>

          {/* Section D: Hiring Partnership Details */}
          <section className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)] space-y-5">
            <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3.5">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-[#2563EB]">
                <Handshake className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <h3 className="font-display text-sm sm:text-base font-bold text-slate-900">
                  D. Hiring Partnership Details
                </h3>
                <p className="text-xs text-slate-500">
                  Relationship tier, preferred roles, target departments, and technical stack requirements.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label htmlFor="part-status" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Partnership Status
                </label>
                <select
                  id="part-status"
                  value={form.partnershipStatus}
                  onChange={(e) =>
                    updateField('partnershipStatus', e.target.value as HiringPartnershipStatus)
                  }
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-blue-500/15 cursor-pointer"
                >
                  {PARTNERSHIP_STATUS_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="part-rel" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Hiring Relationship Type
                </label>
                <select
                  id="part-rel"
                  value={form.hiringRelationshipType}
                  onChange={(e) =>
                    updateField('hiringRelationshipType', e.target.value as HiringRelationshipType)
                  }
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-blue-500/15 cursor-pointer"
                >
                  {HIRING_RELATIONSHIP_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-end">
                <label className="flex items-center justify-between gap-3 w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-2.5 cursor-pointer">
                  <div>
                    <span className="block text-xs font-semibold text-slate-800">
                      Currently Hiring
                    </span>
                    <span className="block text-[11px] text-slate-500">
                      Include in active campus drives
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={form.currentlyHiring}
                    onChange={(e) => updateField('currentlyHiring', e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-[#2563EB] focus:ring-blue-500"
                  />
                </label>
              </div>

              <div>
                <label htmlFor="part-roles" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Preferred Hiring Roles
                </label>
                <input
                  id="part-roles"
                  type="text"
                  value={form.preferredHiringRolesText}
                  onChange={(e) => updateField('preferredHiringRolesText', e.target.value)}
                  placeholder="Comma-separated (e.g., SDE, QA Engineer)"
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-blue-500/15"
                />
              </div>

              <div>
                <label htmlFor="part-depts" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Hiring Departments
                </label>
                <input
                  id="part-depts"
                  type="text"
                  value={form.hiringDepartmentsText}
                  onChange={(e) => updateField('hiringDepartmentsText', e.target.value)}
                  placeholder="Comma-separated (e.g., Cloud, Data Platform)"
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-blue-500/15"
                />
              </div>

              <div>
                <label htmlFor="part-skills" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Skills / Technologies Required
                </label>
                <input
                  id="part-skills"
                  type="text"
                  value={form.requiredSkillsText}
                  onChange={(e) => updateField('requiredSkillsText', e.target.value)}
                  placeholder="Comma-separated (e.g., React, Java, SQL)"
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-blue-500/15"
                />
              </div>

              <div className="md:col-span-2 lg:col-span-3">
                <label htmlFor="part-notes" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Partnership Notes
                </label>
                <textarea
                  id="part-notes"
                  rows={2}
                  value={form.partnershipNotes}
                  onChange={(e) => updateField('partnershipNotes', e.target.value)}
                  placeholder="Eligibility preferences, campus drive schedules, or assessment patterns..."
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-blue-500/15"
                />
              </div>
            </div>
          </section>

          {/* Section E: Agreement Information */}
          <section className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)] space-y-5">
            <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3.5">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-700">
                <FileText className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <h3 className="font-display text-sm sm:text-base font-bold text-slate-900">
                  E. Agreement Information (Optional)
                </h3>
                <p className="text-xs text-slate-500">
                  Leave status as Not Available if the hiring partner operates without a formal signed MOU.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label htmlFor="agr-status" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Agreement Status
                </label>
                <select
                  id="agr-status"
                  value={form.agreementStatus}
                  onChange={(e) => updateField('agreementStatus', e.target.value as AgreementStatus)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-blue-500/15 cursor-pointer"
                >
                  {AGREEMENT_STATUS_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="agr-start" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Agreement Start Date
                </label>
                <input
                  id="agr-start"
                  type="date"
                  disabled={form.agreementStatus === 'Not Available'}
                  value={form.agreementStatus === 'Not Available' ? '' : form.agreementStartDate}
                  onChange={(e) => updateField('agreementStartDate', e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 disabled:bg-slate-100 disabled:text-slate-400 focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-blue-500/15"
                />
              </div>

              <div>
                <label htmlFor="agr-end" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Agreement End Date
                </label>
                <input
                  id="agr-end"
                  type="date"
                  disabled={form.agreementStatus === 'Not Available'}
                  value={form.agreementStatus === 'Not Available' ? '' : form.agreementEndDate}
                  onChange={(e) => updateField('agreementEndDate', e.target.value)}
                  aria-invalid={Boolean(errors.agreementEndDate)}
                  className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-900 disabled:bg-slate-100 disabled:text-slate-400 focus:outline-none focus:ring-2 ${
                    errors.agreementEndDate
                      ? 'border-rose-300 bg-rose-50/40 focus:ring-rose-500/20'
                      : 'border-slate-200 bg-white focus:border-[#2563EB] focus:ring-blue-500/15'
                  }`}
                />
                {errors.agreementEndDate && (
                  <p role="alert" className="mt-1 text-xs text-rose-600">
                    {errors.agreementEndDate}
                  </p>
                )}
              </div>
            </div>

            {form.agreementStatus !== 'Not Available' && (
              <div className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-4 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-semibold text-slate-900">
                      Agreement Document Upload (PDF Preferred)
                    </p>
                    <p className="text-[11px] text-slate-500">
                      Accepted formats: PDF, DOC, DOCX up to 10 MB.
                    </p>
                  </div>
                  <input
                    ref={agreementInputRef}
                    type="file"
                    accept=".pdf,.doc,.docx"
                    onChange={handleAgreementFileUpload}
                    aria-label="Upload agreement document"
                    className="sr-only"
                  />
                  <button
                    type="button"
                    onClick={() => agreementInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer self-start sm:self-auto"
                  >
                    <Upload className="h-3.5 w-3.5 text-[#2563EB]" aria-hidden="true" />
                    <span>{form.agreementDocument ? 'Replace File' : 'Upload Agreement PDF'}</span>
                  </button>
                </div>

                {form.agreementDocument && (
                  <div className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs">
                    <div className="flex items-center gap-2 min-w-0">
                      <FileText className="h-4 w-4 text-[#2563EB] shrink-0" aria-hidden="true" />
                      <span className="font-mono font-medium text-slate-900 truncate">
                        {form.agreementDocument.fileName}
                      </span>
                      <span className="text-slate-400 font-mono shrink-0">
                        ({formatFileSize(form.agreementDocument.fileSizeBytes)})
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setAgreementFile(undefined);
                        updateField('agreementDocument', null);
                      }}
                      aria-label="Remove uploaded agreement document"
                      className="text-slate-400 hover:text-rose-600 cursor-pointer"
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                )}

                {agreementFileError && (
                  <p role="alert" className="text-xs font-medium text-rose-600">
                    {agreementFileError}
                  </p>
                )}
              </div>
            )}

            <div>
              <label htmlFor="agr-remarks" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Internal Remarks
              </label>
              <textarea
                id="agr-remarks"
                rows={2}
                value={form.internalRemarks}
                onChange={(e) => updateField('internalRemarks', e.target.value)}
                placeholder="Notes on signing authority, renewal cycle, or special campus terms..."
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-blue-500/15"
              />
            </div>
          </section>

          {/* Section F: Company Status */}
          <section className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)] space-y-4">
            <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3.5">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-700">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <h3 className="font-display text-sm sm:text-base font-bold text-slate-900">
                  F. Company Status
                </h3>
                <p className="text-xs text-slate-500">
                  Control whether this organization is currently active in the placement portal.
                </p>
              </div>
            </div>

            <div
              role="radiogroup"
              aria-label="Company status selection"
              className="grid grid-cols-1 sm:grid-cols-3 gap-3"
            >
              {COMPANY_STATUS_OPTIONS.map((statusOption) => {
                const selected = form.companyStatus === statusOption;
                const caption =
                  statusOption === 'Active'
                    ? 'Visible & eligible for active placement drives'
                    : statusOption === 'On Hold'
                      ? 'Pending onboarding or partnership confirmation'
                      : 'Paused for the current placement cycle';
                return (
                  <button
                    key={statusOption}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => updateField('companyStatus', statusOption)}
                    className={`rounded-xl border p-3.5 text-left transition-colors cursor-pointer ${
                      selected
                        ? 'border-[#2563EB] bg-blue-50/50 ring-1 ring-blue-500/20'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <p className="text-xs font-bold text-slate-900">{statusOption}</p>
                    <p className="mt-1 text-[11px] text-slate-500 leading-snug">{caption}</p>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Form Action Footer */}
          <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3 rounded-2xl border border-slate-200/90 bg-white px-5 py-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleCancel}
                className="inline-flex items-center justify-center min-h-[40px] rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs sm:text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center justify-center gap-1.5 min-h-[40px] rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs sm:text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reset</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2.5">
              {!isEditMode && (
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => void handleSubmit(true)}
                  className="inline-flex items-center justify-center gap-1.5 min-h-[40px] rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-xs sm:text-sm font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-60 cursor-pointer"
                >
                  <Save className="h-4 w-4 text-slate-500" aria-hidden="true" />
                  <span>{isSubmitting ? 'Saving...' : 'Save as Draft'}</span>
                </button>
              )}
              <PrimaryButton
                type="submit"
                variant="brand"
                fullWidth={false}
                disabled={isSubmitting}
                className="min-h-[40px] whitespace-nowrap"
              >
                <Save className="h-4 w-4" aria-hidden="true" />
                <span>
                  {isSubmitting
                    ? 'Saving...'
                    : isEditMode
                      ? 'Update Company'
                      : 'Save Company'}
                </span>
              </PrimaryButton>
            </div>
          </div>
        </form>
      </div>

      <ConfirmDialog
        isOpen={leaveConfirmOpen}
        onClose={() => setLeaveConfirmOpen(false)}
        onConfirm={() => {
          setLeaveConfirmOpen(false);
          navigate('/admin/companies');
        }}
        title="Discard Unsaved Company Changes?"
        description="You have unsaved details in the company registration form. Leaving now will discard your entered information."
        confirmLabel="Leave Without Saving"
        cancelLabel="Stay on Form"
        tone="warning"
      />
    </AdminLayout>
  );
}
