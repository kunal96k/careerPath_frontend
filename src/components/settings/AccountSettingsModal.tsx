import { useEffect, useState } from 'react';
import { Check, Lock, Monitor, Moon, ShieldCheck, Sun } from 'lucide-react';
import type { AccountPreferences } from '../../context/PortalContext';
import { useTheme } from '../../context/ThemeContext';
import { useNotification } from '../../hooks/useNotification';
import type { StudentFullProfile } from '../../data/studentMockData';
import type { ThemeMode } from '../../utils/themeHelpers';
import { BrandLogo } from '../common/BrandLogo';
import { Modal } from '../common/Modal';
import { PrimaryButton } from '../common/PrimaryButton';

interface AccountSettingsModalProps {
  isOpen: boolean;
  profile: StudentFullProfile;
  preferences: AccountPreferences;
  onSavePreferences: (next: AccountPreferences) => void;
  onClose: () => void;
  onOpenChangePassword: () => void;
}

export function AccountSettingsModal({
  isOpen,
  profile,
  preferences,
  onSavePreferences,
  onClose,
  onOpenChangePassword,
}: AccountSettingsModalProps) {
  const { mode: themeMode, resolvedTheme, systemTheme, setMode: setThemeMode } = useTheme();
  const notify = useNotification();
  const [draft, setDraft] = useState<AccountPreferences>(preferences);

  useEffect(() => {
    if (isOpen) {
      setDraft(preferences);
    }
  }, [isOpen, preferences]);

  const handleSave = () => {
    onSavePreferences(draft);
    notify.success({
      title: 'Preferences Saved',
      message: 'Notification and account preferences saved successfully.',
    });
  };

  const toggleRows: Array<{
    key: keyof AccountPreferences;
    label: string;
    description: string;
  }> = [
    {
      key: 'emailNotifications',
      label: 'Email Notifications',
      description: 'Receive placement cell notices and general reminders via email.',
    },
    {
      key: 'jobAlerts',
      label: 'Job Alerts',
      description: 'Get notified when new roles match your cohort and technical skills.',
    },
    {
      key: 'applicationUpdates',
      label: 'Application Update Notifications',
      description: 'Instant alerts for shortlist decisions and interview schedule updates.',
    },
  ];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Account Settings"
      subtitle="Manage your CareerPath by TechnoKraft account, theme, and preferences"
      maxWidthClass="max-w-lg"
      footer={
        <div className="w-full flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2.5">
          <PrimaryButton
            type="button"
            variant="secondary"
            fullWidth={false}
            onClick={onClose}
            className="w-full sm:w-auto"
          >
            Close
          </PrimaryButton>
          <PrimaryButton
            type="button"
            fullWidth={false}
            onClick={handleSave}
            className="w-full sm:w-auto"
          >
            Save Preferences
          </PrimaryButton>
        </div>
      }
    >
      <div className="space-y-5">
        {/* Account Information */}
        <section className="space-y-2.5">
          <h3 className="font-display text-sm font-bold text-slate-900">
            Account Information
          </h3>
          <dl className="divide-y divide-slate-100 rounded-xl border border-slate-200/80 bg-slate-50/70 px-3.5">
            <div className="py-2.5 flex items-center justify-between gap-4 text-xs">
              <dt className="text-slate-500 font-medium">Student Name</dt>
              <dd className="font-semibold text-slate-900">{profile.personal.fullName}</dd>
            </div>
            <div className="py-2.5 flex items-center justify-between gap-4 text-xs">
              <dt className="text-slate-500 font-medium">Registered Email</dt>
              <dd className="font-medium text-slate-900 truncate">{profile.personal.email}</dd>
            </div>
            <div className="py-2.5 flex items-center justify-between gap-4 text-xs">
              <dt className="text-slate-500 font-medium">Student ID</dt>
              <dd className="font-mono tabular-nums font-medium text-slate-900">
                {profile.personal.studentId}
              </dd>
            </div>
          </dl>
        </section>

        {/* Security Settings */}
        <section className="space-y-2.5 pt-1 border-t border-slate-100">
          <h3 className="font-display text-sm font-bold text-slate-900 pt-2">
            Security Settings
          </h3>

          <div className="space-y-3 rounded-xl border border-slate-200/80 p-3.5">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-start gap-2.5 min-w-0">
                <Lock className="h-4 w-4 text-slate-400 shrink-0 mt-0.5" aria-hidden="true" />
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-slate-900">Password</p>
                  <p className="text-[11px] text-slate-500">{profile.lastPasswordChanged}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={onOpenChangePassword}
                className="inline-flex items-center min-h-[34px] rounded-lg border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                Change Password
              </button>
            </div>

            <div className="border-t border-slate-100 pt-3 flex items-center justify-between gap-3 text-xs">
              <span className="flex items-center gap-2 text-slate-600">
                <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0" aria-hidden="true" />
                <span>Email Verification Status</span>
              </span>
              <span className="font-semibold text-emerald-700">
                {profile.emailVerified ? 'Verified' : 'Pending'}
              </span>
            </div>

            <p className="text-[11px] text-slate-500 leading-relaxed">
              Your CareerPath by TechnoKraft account is protected under TechnoKraft security
              policies. Changing your password keeps this device signed in and logs out other devices.
            </p>
          </div>
        </section>

        {/* Appearance & Theme */}
        <section className="space-y-3 pt-1 border-t border-slate-100">
          <div className="flex items-center justify-between gap-2 pt-2">
            <div>
              <h3 className="font-display text-sm font-bold text-slate-900">
                Appearance &amp; Theme
              </h3>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Choose Light, Dark, or match your browser/device theme automatically.
              </p>
            </div>
            <span className="font-mono text-[11px] font-semibold text-indigo-600 shrink-0">
              {themeMode === 'system'
                ? `Device (${systemTheme === 'dark' ? 'Dark' : 'Light'})`
                : resolvedTheme === 'dark'
                  ? 'Dark'
                  : 'Light'}
            </span>
          </div>

          <div
            role="radiogroup"
            aria-label="Theme mode selection"
            className="grid grid-cols-1 sm:grid-cols-3 gap-2.5"
          >
            {(
              [
                {
                  id: 'system' as ThemeMode,
                  label: 'Device Default',
                  caption: `Auto · ${systemTheme === 'dark' ? 'Dark' : 'Light'}`,
                  previewTheme: systemTheme,
                  Icon: Monitor,
                },
                {
                  id: 'light' as ThemeMode,
                  label: 'Light Mode',
                  caption: 'Light logo & UI',
                  previewTheme: 'light' as const,
                  Icon: Sun,
                },
                {
                  id: 'dark' as ThemeMode,
                  label: 'Dark Mode',
                  caption: 'Dark logo & UI',
                  previewTheme: 'dark' as const,
                  Icon: Moon,
                },
              ]
            ).map((option) => {
              const selected = themeMode === option.id;
              const Icon = option.Icon;
              return (
                <button
                  key={option.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => setThemeMode(option.id)}
                  className={`relative flex sm:flex-col items-center sm:items-start gap-3 sm:gap-2.5 rounded-xl border p-3 text-left transition-colors cursor-pointer ${
                    selected
                      ? 'border-indigo-500 bg-indigo-50/70 ring-1 ring-indigo-500/30'
                      : 'border-slate-200/80 bg-slate-50/60 hover:border-indigo-300/80 hover:bg-indigo-50/40'
                  }`}
                >
                  <div className="flex items-center justify-between sm:w-full gap-2">
                    <BrandLogo
                      sizeClass="h-9 w-9"
                      radiusClass="rounded-xl"
                      forceTheme={option.previewTheme}
                      alt={`${option.label} CareerPath logo`}
                    />
                    <span
                      className={`hidden sm:inline-flex h-5 w-5 items-center justify-center rounded-full border ${
                        selected
                          ? 'border-indigo-600 bg-indigo-600 text-white'
                          : 'border-slate-300 bg-white text-slate-400'
                      }`}
                    >
                      {selected ? (
                        <Check className="h-3 w-3" aria-hidden="true" />
                      ) : (
                        <Icon className="h-3 w-3" aria-hidden="true" />
                      )}
                    </span>
                  </div>

                  <div className="min-w-0 flex-1 sm:w-full">
                    <p className="text-xs font-bold text-slate-900 truncate">{option.label}</p>
                    <p className="text-[11px] text-slate-500 truncate mt-0.5">{option.caption}</p>
                  </div>

                  <span
                    className={`sm:hidden inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                      selected
                        ? 'border-indigo-600 bg-indigo-600 text-white'
                        : 'border-slate-300 bg-white text-slate-400'
                    }`}
                  >
                    {selected ? (
                      <Check className="h-3 w-3" aria-hidden="true" />
                    ) : (
                      <Icon className="h-3 w-3" aria-hidden="true" />
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Notification Preferences */}
        <section className="space-y-2.5 pt-1 border-t border-slate-100">
          <h3 className="font-display text-sm font-bold text-slate-900 pt-2">
            Preferences
          </h3>

          <ul className="divide-y divide-slate-100">
            {toggleRows.map((row) => {
              const checked = draft[row.key];
              return (
                <li
                  key={row.key}
                  className="py-3 flex items-center justify-between gap-4"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-slate-900">{row.label}</p>
                    <p className="text-[11px] text-slate-500 leading-snug mt-0.5">
                      {row.description}
                    </p>
                  </div>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={checked}
                    aria-label={row.label}
                    onClick={() =>
                      setDraft((prev) => ({ ...prev, [row.key]: !prev[row.key] }))
                    }
                    className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 ${
                      checked ? 'bg-indigo-600' : 'bg-slate-200'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 rounded-full bg-white shadow-xs transition-transform ${
                        checked ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      </div>
    </Modal>
  );
}
