import React, { useEffect, useState } from 'react';
import { CheckCircle2, FileText, Mail, MapPin } from 'lucide-react';
import {
  APPLICATION_STATUS_FILTER_OPTIONS,
  type AdminApplicationRecord,
  type AdminQuickAction,
  type DistributionStatus,
} from '../../data/adminDashboardMockData';
import { sanitizePlainText } from '../../utils/inputSecurity';
import { Modal } from '../common/Modal';
import { PrimaryButton } from '../common/PrimaryButton';
import { StatusBadge } from '../common/StatusBadge';

interface AdminApplicationDetailsModalProps {
  application: AdminApplicationRecord | null;
  onClose: () => void;
  onUpdateStatus: (applicationId: string, nextStatus: DistributionStatus) => void;
}

export function AdminApplicationDetailsModal({
  application,
  onClose,
  onUpdateStatus,
}: AdminApplicationDetailsModalProps) {
  const [selectedStatus, setSelectedStatus] = useState<DistributionStatus>('Applied');
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    if (application) {
      setSelectedStatus(application.status);
      setSavedNotice(false);
    }
  }, [application]);

  const handleSaveStatus = () => {
    if (!application) return;
    onUpdateStatus(application.id, selectedStatus);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2400);
  };

  const validStatuses = APPLICATION_STATUS_FILTER_OPTIONS.filter(
    (item): item is DistributionStatus => item !== 'All'
  );

  return (
    <Modal
      isOpen={Boolean(application)}
      onClose={onClose}
      title={application ? `${application.studentName} — Application Details` : 'Application Details'}
      subtitle={
        application ? `${application.jobRole} at ${application.company}` : undefined
      }
      maxWidthClass="max-w-lg"
      footer={
        <div className="w-full flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2.5">
          <PrimaryButton
            type="button"
            variant="secondary"
            fullWidth={false}
            onClick={onClose}
            className="w-full sm:w-auto min-h-[40px]"
          >
            Close
          </PrimaryButton>
          <PrimaryButton
            type="button"
            variant="brand"
            fullWidth={false}
            onClick={handleSaveStatus}
            disabled={!application || selectedStatus === application.status}
            className="w-full sm:w-auto min-h-[40px]"
          >
            Update Status
          </PrimaryButton>
        </div>
      }
    >
      {application && (
        <div className="space-y-4">
          {savedNotice && (
            <div
              role="status"
              className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-800"
            >
              <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" aria-hidden="true" />
              <span>Application stage updated to {selectedStatus}.</span>
            </div>
          )}

          <div className="flex items-start justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5">
            <div className="flex items-center gap-3 min-w-0">
              <span
                className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border font-mono text-xs font-bold ${application.studentAvatarTint}`}
              >
                {application.studentInitials}
              </span>
              <div className="min-w-0">
                <p className="text-sm font-bold text-slate-900 truncate">
                  {application.studentName}
                </p>
                <p className="text-xs text-slate-500 truncate">
                  {application.cohort} · CGPA {application.cgpa}
                </p>
              </div>
            </div>
            <StatusBadge status={application.status} />
          </div>

          <dl className="divide-y divide-slate-100 rounded-xl border border-slate-200/80 px-3.5 text-xs">
            <div className="py-2.5 flex items-center justify-between gap-4">
              <dt className="text-slate-500 font-medium">Student ID</dt>
              <dd className="font-mono tabular-nums font-semibold text-slate-900">
                {application.studentId}
              </dd>
            </div>
            <div className="py-2.5 flex items-center justify-between gap-4">
              <dt className="text-slate-500 font-medium flex items-center gap-1.5">
                <Mail className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                Email
              </dt>
              <dd className="text-slate-800 truncate">{application.studentEmail}</dd>
            </div>
            <div className="py-2.5 flex items-center justify-between gap-4">
              <dt className="text-slate-500 font-medium flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                Role &amp; Location
              </dt>
              <dd className="text-slate-900 font-medium text-right">
                {application.company} · {application.location}
              </dd>
            </div>
            <div className="py-2.5 flex items-center justify-between gap-4">
              <dt className="text-slate-500 font-medium">Compensation</dt>
              <dd className="font-mono font-semibold text-slate-900">{application.packageRange}</dd>
            </div>
            <div className="py-2.5 flex items-center justify-between gap-4">
              <dt className="text-slate-500 font-medium">Applied Date</dt>
              <dd className="font-mono tabular-nums text-slate-700">{application.appliedDate}</dd>
            </div>
            <div className="py-2.5 flex items-center justify-between gap-4">
              <dt className="text-slate-500 font-medium flex items-center gap-1.5">
                <FileText className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                Resume
              </dt>
              <dd className="font-mono text-[11px] text-indigo-700 truncate">
                {application.resumeFile}
              </dd>
            </div>
          </dl>

          <div className="space-y-1.5">
            <label
              htmlFor="admin-application-stage"
              className="block text-xs font-semibold text-slate-700"
            >
              Update Application Stage
            </label>
            <select
              id="admin-application-stage"
              value={selectedStatus}
              onChange={(event) => setSelectedStatus(event.target.value as DistributionStatus)}
              className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs sm:text-sm font-medium text-slate-800 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            >
              {validStatuses.map((statusOption) => (
                <option key={statusOption} value={statusOption}>
                  {statusOption}
                </option>
              ))}
            </select>
          </div>

          <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 space-y-1">
            <p className="text-[11px] font-semibold text-slate-700">Coordinator Note</p>
            <p className="text-xs text-slate-600 leading-relaxed">{application.coordinatorNote}</p>
          </div>
        </div>
      )}
    </Modal>
  );
}

export interface QuickJobPayload {
  title: string;
  company: string;
  location: string;
  employmentType: 'Full-Time' | 'Internship' | 'Contract';
  packageRange: string;
}

interface AdminQuickActionModalProps {
  action: AdminQuickAction | null;
  onClose: () => void;
  onCreateDemoJob: (payload: QuickJobPayload) => void;
  onLogQuickAction: (action: AdminQuickAction, summary: string) => void;
}

export function AdminQuickActionModal({
  action,
  onClose,
  onCreateDemoJob,
  onLogQuickAction,
}: AdminQuickActionModalProps) {
  const [title, setTitle] = useState('');
  const [company, setCompany] = useState('');
  const [location, setLocation] = useState('Pune · Hybrid');
  const [employmentType, setEmploymentType] = useState<'Full-Time' | 'Internship' | 'Contract'>(
    'Full-Time'
  );
  const [packageRange, setPackageRange] = useState('6.0 – 7.5 LPA');
  const [primaryInput, setPrimaryInput] = useState('');
  const [secondaryInput, setSecondaryInput] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (action) {
      setTitle('');
      setCompany('');
      setLocation('Pune · Hybrid');
      setEmploymentType('Full-Time');
      setPackageRange('6.0 – 7.5 LPA');
      setPrimaryInput('');
      setSecondaryInput('');
      setErrorMessage(null);
    }
  }, [action]);

  if (!action) return null;

  const isCreateJob = action.id === 'create-job';

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setErrorMessage(null);

    if (isCreateJob) {
      const cleanTitle = sanitizePlainText(title);
      const cleanCompany = sanitizePlainText(company);
      const cleanLocation = sanitizePlainText(location) || 'Pune · Hybrid';
      const cleanPackage = sanitizePlainText(packageRange) || '6.0 LPA';

      if (!cleanTitle || !cleanCompany) {
        setErrorMessage('Please enter both the job title and company name.');
        return;
      }

      onCreateDemoJob({
        title: cleanTitle,
        company: cleanCompany,
        location: cleanLocation,
        employmentType,
        packageRange: cleanPackage,
      });
      onClose();
      return;
    }

    const cleanPrimary = sanitizePlainText(primaryInput);
    const cleanSecondary = sanitizePlainText(secondaryInput);
    if (!cleanPrimary) {
      setErrorMessage('Please enter the required reference detail to record this quick action.');
      return;
    }

    onLogQuickAction(
      action,
      cleanSecondary ? `${cleanPrimary} · ${cleanSecondary}` : cleanPrimary
    );
    onClose();
  };

  const fieldLabels: Record<string, { primary: string; primaryPh: string; secondary: string; secondaryPh: string }> = {
    'add-student': {
      primary: 'Student Full Name',
      primaryPh: 'Enter student full name',
      secondary: 'Cohort / Track',
      secondaryPh: 'Enter course and batch',
    },
    'add-company': {
      primary: 'Company Name',
      primaryPh: 'Enter company name',
      secondary: 'Primary Location / Sector',
      secondaryPh: 'Enter city and industry',
    },
    'schedule-interview': {
      primary: 'Student Name & Company',
      primaryPh: 'Enter student name and company',
      secondary: 'Date & Round',
      secondaryPh: 'Enter interview date and round',
    },
    'update-placement': {
      primary: 'Placed Student & Company',
      primaryPh: 'Enter student name and employer',
      secondary: 'Offered Role & CTC',
      secondaryPh: 'Enter job role and package',
    },
  };

  const labels = fieldLabels[action.id] ?? {
    primary: 'Record Title',
    primaryPh: 'Enter record title',
    secondary: 'Additional Context',
    secondaryPh: 'Optional details',
  };

  return (
    <Modal
      isOpen={Boolean(action)}
      onClose={onClose}
      title={action.modalTitle}
      subtitle={action.modalSubtitle}
      maxWidthClass="max-w-md"
      footer={
        <div className="w-full flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2.5">
          <PrimaryButton
            type="button"
            variant="secondary"
            fullWidth={false}
            onClick={onClose}
            className="w-full sm:w-auto min-h-[40px]"
          >
            Cancel
          </PrimaryButton>
          <PrimaryButton
            type="submit"
            form="admin-quick-action-form"
            variant="brand"
            fullWidth={false}
            className="w-full sm:w-auto min-h-[40px]"
          >
            {isCreateJob ? 'Publish Opening' : 'Confirm & Save'}
          </PrimaryButton>
        </div>
      }
    >
      <form id="admin-quick-action-form" onSubmit={handleSubmit} className="space-y-4">
        {errorMessage && (
          <div
            role="alert"
            className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700"
          >
            {errorMessage}
          </div>
        )}

        {isCreateJob ? (
          <>
            <div className="space-y-1.5">
              <label htmlFor="quick-job-title" className="block text-xs font-semibold text-slate-700">
                Job Title <span className="text-rose-500">*</span>
              </label>
              <input
                id="quick-job-title"
                type="text"
                maxLength={80}
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="Enter job title"
                className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="quick-job-company" className="block text-xs font-semibold text-slate-700">
                Company Name <span className="text-rose-500">*</span>
              </label>
              <input
                id="quick-job-company"
                type="text"
                maxLength={80}
                value={company}
                onChange={(event) => setCompany(event.target.value)}
                placeholder="Enter company name"
                className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label htmlFor="quick-job-type" className="block text-xs font-semibold text-slate-700">
                  Employment Type
                </label>
                <select
                  id="quick-job-type"
                  value={employmentType}
                  onChange={(event) =>
                    setEmploymentType(event.target.value as 'Full-Time' | 'Internship' | 'Contract')
                  }
                  className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                >
                  <option value="Full-Time">Full-Time</option>
                  <option value="Internship">Internship</option>
                  <option value="Contract">Contract</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="quick-job-package" className="block text-xs font-semibold text-slate-700">
                  Package / Stipend
                </label>
                <input
                  id="quick-job-package"
                  type="text"
                  maxLength={40}
                  value={packageRange}
                  onChange={(event) => setPackageRange(event.target.value)}
                  placeholder="Enter compensation range"
                  className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="quick-job-location" className="block text-xs font-semibold text-slate-700">
                Location
              </label>
              <input
                id="quick-job-location"
                type="text"
                maxLength={60}
                value={location}
                onChange={(event) => setLocation(event.target.value)}
                placeholder="Enter location and work mode"
                className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>
          </>
        ) : (
          <>
            <div className="space-y-1.5">
              <label htmlFor="quick-action-primary" className="block text-xs font-semibold text-slate-700">
                {labels.primary} <span className="text-rose-500">*</span>
              </label>
              <input
                id="quick-action-primary"
                type="text"
                maxLength={90}
                value={primaryInput}
                onChange={(event) => setPrimaryInput(event.target.value)}
                placeholder={labels.primaryPh}
                className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="quick-action-secondary" className="block text-xs font-semibold text-slate-700">
                {labels.secondary}
              </label>
              <input
                id="quick-action-secondary"
                type="text"
                maxLength={90}
                value={secondaryInput}
                onChange={(event) => setSecondaryInput(event.target.value)}
                placeholder={labels.secondaryPh}
                className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            <p className="rounded-xl border border-slate-200/80 bg-slate-50/70 px-3.5 py-2.5 text-xs text-slate-500 leading-relaxed">
              This quick demonstration updates your live dashboard metrics immediately. Full module
              workflows will connect to this action in the upcoming release.
            </p>
          </>
        )}
      </form>
    </Modal>
  );
}
