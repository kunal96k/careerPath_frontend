import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import type { NotificationSettingsState } from '../../data/notificationsMockData';
import { lockPageScroll, unlockPageScroll } from '../../utils/scrollLock';
import { PrimaryButton } from '../common/PrimaryButton';

interface NotificationSettingsModalProps {
  isOpen: boolean;
  settings: NotificationSettingsState;
  onSave: (next: NotificationSettingsState) => void;
  onClose: () => void;
}

type SettingKey = keyof NotificationSettingsState;

interface SettingItem {
  key: SettingKey;
  label: string;
  description: string;
}

const SETTING_ITEMS: SettingItem[] = [
  {
    key: 'emailNotifications',
    label: 'Email Notifications',
    description: 'Receive placement updates and reminders on your registered email.',
  },
  {
    key: 'jobAlerts',
    label: 'Job Alerts',
    description: 'Get notified when new campus drives or matching roles are posted.',
  },
  {
    key: 'applicationAndInterviewUpdates',
    label: 'Application & Interview Updates',
    description: 'Instant alerts for shortlists, status changes, interview slots, and offers.',
  },
  {
    key: 'instituteAnnouncements',
    label: 'Institute Announcements',
    description: 'Important TechnoKraft Placement Cell notices and hiring schedules.',
  },
];

export function NotificationSettingsModal({
  isOpen,
  settings,
  onSave,
  onClose,
}: NotificationSettingsModalProps) {
  const [draft, setDraft] = useState<NotificationSettingsState>(settings);

  useEffect(() => {
    if (isOpen) {
      setDraft(settings);
    }
  }, [isOpen, settings]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    lockPageScroll();
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      unlockPageScroll();
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen || typeof document === 'undefined') return null;

  const toggleKey = (key: SettingKey) => {
    setDraft((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/45 backdrop-blur-[2px] p-0 sm:p-4"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="notification-settings-title"
        className="relative flex flex-col w-full sm:max-w-lg max-h-[88vh] bg-white border border-slate-200/90 rounded-t-2xl sm:rounded-2xl shadow-[0_24px_64px_-16px_rgba(15,23,42,0.28)] overflow-hidden"
      >
        {/* Mobile bottom-sheet drag indicator */}
        <div className="sm:hidden flex justify-center pt-2.5 pb-0.5 shrink-0">
          <span className="h-1 w-10 rounded-full bg-slate-300" aria-hidden="true" />
        </div>

        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-200/80 px-5 py-4 sm:px-6 shrink-0">
          <div className="min-w-0">
            <h2
              id="notification-settings-title"
              className="font-display text-base sm:text-lg font-semibold text-slate-900 leading-snug"
            >
              Notification Preferences
            </h2>
            <p className="mt-0.5 text-xs sm:text-sm text-slate-500 leading-relaxed">
              Choose which placement updates you want to receive.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close notification settings"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors cursor-pointer"
          >
            <X className="h-4.5 w-4.5" aria-hidden="true" />
          </button>
        </div>

        {/* Compact 4-Toggle Preference List */}
        <div className="flex-1 min-h-0 overflow-y-auto px-5 py-5 sm:px-6">
          <div className="rounded-xl border border-slate-200/80 bg-white divide-y divide-slate-100">
            {SETTING_ITEMS.map((item) => {
              const checked = draft[item.key];
              return (
                <div
                  key={item.key}
                  className="flex items-center justify-between gap-4 px-4 py-3.5"
                >
                  <div className="min-w-0">
                    <p className="text-xs sm:text-sm font-medium text-slate-900">
                      {item.label}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={checked}
                    aria-label={item.label}
                    onClick={() => toggleKey(item.key)}
                    className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-500/30 ${
                      checked ? 'bg-indigo-600' : 'bg-slate-200'
                    }`}
                  >
                    <span
                      className={`inline-block h-4.5 w-4.5 transform rounded-full bg-white shadow-xs transition-transform ${
                        checked ? 'translate-x-5.5' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-slate-200/80 bg-slate-50/70 px-5 py-3.5 sm:px-6 shrink-0 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2">
          <PrimaryButton
            type="button"
            variant="secondary"
            fullWidth={false}
            onClick={onClose}
            className="w-full sm:w-auto"
          >
            Cancel
          </PrimaryButton>
          <PrimaryButton
            type="button"
            fullWidth={false}
            onClick={() => {
              onSave(draft);
              onClose();
            }}
            className="w-full sm:w-auto"
          >
            Save Preferences
          </PrimaryButton>
        </div>
      </div>
    </div>,
    document.body
  );
}
