import { Edit3, ShieldCheck, User } from 'lucide-react';
import type { ProfilePersonalInfo } from '../../../data/studentProfileMockData';
import { formatDisplayDate } from '../../../utils/profileHelpers';
import { PersonalInformationForm } from '../forms/PersonalInformationForm';

interface PersonalInformationProps {
  personal: ProfilePersonalInfo;
  isEditing: boolean;
  onStartEdit: () => void;
  onSave: (next: ProfilePersonalInfo) => void;
  onCancel: () => void;
}

export function PersonalInformation({
  personal,
  isEditing,
  onStartEdit,
  onSave,
  onCancel,
}: PersonalInformationProps) {
  return (
    <section
      id="section-personal"
      aria-label="Personal information"
      className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)] space-y-5 scroll-mt-24"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0">
          <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-indigo-200/80 bg-indigo-50 text-indigo-600">
            <User className="h-4.5 w-4.5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h3 className="font-display text-base sm:text-lg font-bold text-slate-900">
              Personal Information
            </h3>
            <p className="text-xs sm:text-sm text-slate-500">
              Identity, contact details, address, and career preferences.
            </p>
          </div>
        </div>

        {!isEditing && (
          <button
            type="button"
            onClick={onStartEdit}
            aria-label="Edit Personal Information"
            className="inline-flex items-center gap-1.5 min-h-[38px] rounded-xl border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:border-slate-300 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Edit3 className="h-3.5 w-3.5 text-slate-500 shrink-0" aria-hidden="true" />
            <span>Edit</span>
          </button>
        )}
      </div>

      {isEditing ? (
        <PersonalInformationForm
          initialValue={personal}
          onSave={onSave}
          onCancel={onCancel}
        />
      ) : (
        <div className="space-y-5">
          {/* Career Objective */}
          <div className="rounded-xl bg-slate-50/70 border border-slate-200/70 p-4 space-y-1">
            <p className="text-xs font-semibold text-slate-500">Current Career Objective</p>
            <p className="text-sm text-slate-700 leading-relaxed">
              {personal.careerObjective || 'Not added yet'}
            </p>
          </div>

          {/* Basic & Contact Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="space-y-2.5">
              <h4 className="text-xs font-semibold text-slate-500 border-b border-slate-100 pb-1.5">
                Basic Details
              </h4>
              <dl className="space-y-2 text-xs sm:text-sm">
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="text-slate-500 shrink-0">Full Name</dt>
                  <dd className="font-semibold text-slate-900 text-right break-words">
                    {[personal.firstName, personal.middleName, personal.lastName]
                      .filter(Boolean)
                      .join(' ')}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="text-slate-500 shrink-0">Date of Birth</dt>
                  <dd className="font-mono text-xs sm:text-sm text-slate-800 text-right tabular-nums">
                    {formatDisplayDate(personal.dateOfBirth)}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="text-slate-500 shrink-0">Gender</dt>
                  <dd className="font-medium text-slate-800 text-right">{personal.gender}</dd>
                </div>
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="text-slate-500 shrink-0">Preferred Role</dt>
                  <dd className="font-medium text-slate-800 text-right">
                    {personal.preferredJobRole || 'Not added yet'}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="text-slate-500 shrink-0">Employment Preference</dt>
                  <dd className="font-medium text-slate-800 text-right">
                    {personal.employmentPreference}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="text-slate-500 shrink-0">TechnoKraft Student</dt>
                  <dd className="font-medium text-slate-800 text-right">
                    {personal.isExistingTechnoKraftStudent ? 'Yes' : 'No'}
                  </dd>
                </div>
                {personal.isExistingTechnoKraftStudent && (
                  <>
                    <div className="flex items-baseline justify-between gap-3">
                      <dt className="text-slate-500 shrink-0">TechnoKraft Course</dt>
                      <dd className="font-medium text-slate-800 text-right">
                        {personal.technoKraftCourse || 'Not provided'}
                      </dd>
                    </div>
                    <div className="flex items-baseline justify-between gap-3">
                      <dt className="text-slate-500 shrink-0">Completion Date</dt>
                      <dd className="font-mono text-xs sm:text-sm text-slate-800 text-right tabular-nums">
                        {formatDisplayDate(personal.technoKraftCompletionDate)}
                      </dd>
                    </div>
                    {personal.batch && (
                      <div className="flex items-baseline justify-between gap-3">
                        <dt className="text-slate-500 shrink-0">Batch</dt>
                        <dd className="font-medium text-slate-800 text-right">{personal.batch}</dd>
                      </div>
                    )}
                  </>
                )}
              </dl>
            </div>

            <div className="space-y-2.5">
              <h4 className="text-xs font-semibold text-slate-500 border-b border-slate-100 pb-1.5">
                Contact &amp; Location
              </h4>
              <dl className="space-y-2 text-xs sm:text-sm">
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="text-slate-500 shrink-0">Registered Email</dt>
                  <dd className="font-medium text-slate-900 text-right min-w-0 truncate">
                    <span className="inline-flex items-center gap-1 max-w-full">
                      <span className="truncate">{personal.registeredEmail}</span>
                      <ShieldCheck
                        className="h-3.5 w-3.5 text-emerald-600 shrink-0"
                        aria-label="Verified"
                      />
                    </span>
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="text-slate-500 shrink-0">Alternative Email</dt>
                  <dd className="text-slate-700 text-right truncate">
                    {personal.alternativeEmail || 'Not added'}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="text-slate-500 shrink-0">Primary Mobile</dt>
                  <dd className="font-mono text-xs sm:text-sm text-slate-900 text-right tabular-nums">
                    {personal.primaryMobile}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="text-slate-500 shrink-0">Alternative Mobile</dt>
                  <dd className="font-mono text-xs sm:text-sm text-slate-600 text-right tabular-nums">
                    {personal.alternativeMobile || 'Not added'}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="text-slate-500 shrink-0">Preferred Locations</dt>
                  <dd className="font-medium text-slate-800 text-right">
                    {personal.preferredJobLocation || 'Not added yet'}
                  </dd>
                </div>
              </dl>
            </div>
          </div>

          {/* Address Strip */}
          <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1 text-xs sm:text-sm">
            <span className="text-slate-500 font-medium shrink-0">Residential Address</span>
            <span className="text-slate-800 sm:text-right">
              {[personal.addressLine, personal.city, personal.state, personal.country]
                .filter(Boolean)
                .join(', ') || 'Not added yet'}
              {personal.pinCode && (
                <>
                  {' '}
                  — <span className="font-mono tabular-nums">{personal.pinCode}</span>
                </>
              )}
            </span>
          </div>
        </div>
      )}
    </section>
  );
}
