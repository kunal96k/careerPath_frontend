import { ArrowUpRight, Building2, CalendarDays, Check, MailOpen, Trash2 } from 'lucide-react';
import type {
  NotificationActionType,
  StudentNotification,
} from '../../data/notificationsMockData';
import { Modal } from '../common/Modal';
import { PrimaryButton } from '../common/PrimaryButton';
import { NOTIFICATION_CATEGORY_META } from './NotificationCategoryMeta';

interface NotificationDetailsModalProps {
  notification: StudentNotification | null;
  onClose: () => void;
  onTriggerAction?: (notification: StudentNotification, actionType: NotificationActionType) => void;
  onToggleRead?: (id: string) => void;
  onRequestDismiss?: (notification: StudentNotification) => void;
}

export function NotificationDetailsModal({
  notification,
  onClose,
  onTriggerAction,
  onToggleRead,
  onRequestDismiss,
}: NotificationDetailsModalProps) {
  const meta = notification ? NOTIFICATION_CATEGORY_META[notification.category] : null;
  const Icon = meta?.icon;

  return (
    <Modal
      isOpen={Boolean(notification)}
      onClose={onClose}
      title={notification?.title ?? 'Notification Details'}
      subtitle={
        notification
          ? `${notification.createdDate} · ${notification.createdTime} (${notification.relativeTime})`
          : undefined
      }
      maxWidthClass="max-w-xl"
      fullScreenMobile
      footer={
        notification ? (
          <div className="w-full flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-2.5">
            <div className="flex items-center justify-center sm:justify-start gap-1">
              {onToggleRead && (
                <button
                  type="button"
                  onClick={() => onToggleRead(notification.id)}
                  className="inline-flex items-center justify-center gap-1.5 min-h-[38px] rounded-xl px-2.5 py-2 text-xs font-medium text-slate-600 hover:bg-slate-200/70 hover:text-slate-900 transition-colors cursor-pointer whitespace-nowrap"
                >
                  {notification.read ? (
                    <>
                      <MailOpen className="h-3.5 w-3.5 text-indigo-600 shrink-0" aria-hidden="true" />
                      <span>Mark Unread</span>
                    </>
                  ) : (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-600 shrink-0" aria-hidden="true" />
                      <span>Mark Read</span>
                    </>
                  )}
                </button>
              )}
              {onRequestDismiss && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onRequestDismiss(notification);
                  }}
                  className="inline-flex items-center justify-center gap-1.5 min-h-[38px] rounded-xl px-2.5 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Trash2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Dismiss</span>
                </button>
              )}
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 shrink-0">
              {notification.actionType &&
                notification.actionLabel &&
                notification.actionType !== 'view-announcement' &&
                onTriggerAction && (
                  <PrimaryButton
                    type="button"
                    fullWidth={false}
                    onClick={() => {
                      onClose();
                      onTriggerAction(notification, notification.actionType!);
                    }}
                    rightIcon={<ArrowUpRight className="h-4 w-4" />}
                    className="w-full sm:w-auto whitespace-nowrap"
                  >
                    {notification.actionLabel}
                  </PrimaryButton>
                )}

              <PrimaryButton
                type="button"
                variant={
                  notification.actionType &&
                  notification.actionType !== 'view-announcement' &&
                  onTriggerAction
                    ? 'secondary'
                    : 'primary'
                }
                fullWidth={false}
                onClick={onClose}
                className="w-full sm:w-auto whitespace-nowrap"
              >
                Close
              </PrimaryButton>
            </div>
          </div>
        ) : undefined
      }
    >
      {notification && meta && Icon && (
        <div className="space-y-5">
          {/* Category & Read Status Header */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex items-center gap-2">
              <span
                className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border ${meta.iconBoxClass}`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
              </span>
              <span
                className={`inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold ${meta.badgeClass}`}
              >
                {meta.label}
              </span>
            </div>

            <span
              className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                notification.read ? 'text-slate-500' : 'text-indigo-700 font-semibold'
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  notification.read ? 'bg-slate-300' : 'bg-indigo-600'
                }`}
                aria-hidden="true"
              />
              {notification.read ? 'Read' : 'Unread'}
            </span>
          </div>

          {/* Complete Message */}
          <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Update Details
            </p>
            <p className="text-sm text-slate-700 leading-relaxed">{notification.fullMessage}</p>
          </div>

          {/* Related Reference Metadata */}
          <dl className="rounded-xl border border-slate-200/80 bg-white divide-y divide-slate-100 text-xs sm:text-sm">
            {notification.companyName && (
              <div className="flex items-center justify-between gap-3 px-4 py-3">
                <dt className="inline-flex items-center gap-1.5 text-slate-500">
                  <Building2 className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                  Company
                </dt>
                <dd className="font-semibold text-slate-900 text-right">
                  {notification.companyName}
                </dd>
              </div>
            )}

            {notification.jobDesignation && (
              <div className="flex items-center justify-between gap-3 px-4 py-3">
                <dt className="text-slate-500">Role / Opportunity</dt>
                <dd className="font-medium text-slate-900 text-right">
                  {notification.jobDesignation}
                </dd>
              </div>
            )}

            {notification.applicationId && (
              <div className="flex items-center justify-between gap-3 px-4 py-3">
                <dt className="text-slate-500">Application ID</dt>
                <dd className="font-mono text-xs font-semibold text-slate-800 text-right">
                  {notification.applicationId}
                </dd>
              </div>
            )}

            <div className="flex items-center justify-between gap-3 px-4 py-3">
              <dt className="inline-flex items-center gap-1.5 text-slate-500">
                <CalendarDays className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                Received
              </dt>
              <dd className="font-mono text-xs text-slate-700 text-right tabular-nums">
                {notification.createdDate} · {notification.createdTime}
              </dd>
            </div>
          </dl>
        </div>
      )}
    </Modal>
  );
}
