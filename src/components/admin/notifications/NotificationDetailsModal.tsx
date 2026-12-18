import { ArrowUpRight, Clock, Mail, MailOpen, Trash2 } from 'lucide-react';
import type { AdminNotificationRecord } from '../../../data/adminNotificationsMockData';
import { Modal } from '../../common/Modal';
import { PrimaryButton } from '../../common/PrimaryButton';
import { NOTIFICATION_CATEGORY_META } from './notificationCategoryMeta';

interface NotificationDetailsModalProps {
  notification: AdminNotificationRecord | null;
  onClose: () => void;
  onToggleRead: (id: string) => void;
  onDismiss: (id: string) => void;
  onNavigateRelated: (route: string) => void;
}

export function NotificationDetailsModal({
  notification,
  onClose,
  onToggleRead,
  onDismiss,
  onNavigateRelated,
}: NotificationDetailsModalProps) {
  if (!notification) return null;

  const meta = NOTIFICATION_CATEGORY_META[notification.category];
  const CategoryIcon = meta.icon;

  return (
    <Modal
      isOpen={Boolean(notification)}
      onClose={onClose}
      title="Notification Details"
      maxWidthClass="max-w-lg"
      footer={
        <div className="w-full flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onToggleRead(notification.id)}
              data-testid="modal-toggle-read-btn"
              className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl border border-[#E2E8F0] dark:border-[#334155] bg-[#FFFFFF] dark:bg-[#172033] px-3.5 py-2 text-xs font-semibold text-[#334155] dark:text-[#F8FAFC] hover:bg-[#F8FAFC] dark:hover:bg-[#1E293B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6]/40 transition-colors cursor-pointer whitespace-nowrap"
            >
              {notification.read ? (
                <>
                  <Mail
                    className="h-3.5 w-3.5 text-[#64748B] dark:text-[#94A3B8]"
                    aria-hidden="true"
                  />
                  <span>Mark as Unread</span>
                </>
              ) : (
                <>
                  <MailOpen
                    className="h-3.5 w-3.5 text-[#2563EB] dark:text-[#60A5FA]"
                    aria-hidden="true"
                  />
                  <span>Mark as Read</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                onDismiss(notification.id);
                onClose();
              }}
              data-testid="modal-dismiss-btn"
              className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl border border-[#FECDD3] dark:border-[#F87171]/35 bg-[#FFFFFF] dark:bg-[#172033] px-3.5 py-2 text-xs font-semibold text-[#DC2626] dark:text-[#F87171] hover:bg-[#FEF2F2] dark:hover:bg-[#EF4444]/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F87171]/40 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Dismiss</span>
            </button>
          </div>

          <div className="flex items-center justify-end gap-2">
            {notification.relatedRoute ? (
              <PrimaryButton
                type="button"
                variant="brand"
                fullWidth={false}
                onClick={() => {
                  const route = notification.relatedRoute!;
                  onClose();
                  onNavigateRelated(route);
                }}
                rightIcon={<ArrowUpRight className="h-4 w-4" />}
                className="w-full sm:w-auto min-h-[38px] text-xs px-4 py-2"
              >
                {notification.relatedActionLabel ?? 'View Related Record'}
              </PrimaryButton>
            ) : (
              <PrimaryButton
                type="button"
                variant="secondary"
                fullWidth={false}
                onClick={onClose}
                className="w-full sm:w-auto min-h-[38px] text-xs px-4 py-2"
              >
                Close
              </PrimaryButton>
            )}
          </div>
        </div>
      }
    >
      <div className="space-y-5" data-testid="admin-notification-details-modal">
        {/* Header Summary */}
        <div className="flex items-start gap-3.5">
          <span
            className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${meta.iconBoxClass}`}
            aria-hidden="true"
          >
            <CategoryIcon className="h-5 w-5" />
          </span>

          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
              <span className={`font-semibold ${meta.textClass}`}>
                {notification.category}
              </span>
              <span className="text-[#CBD5E1] dark:text-[#475569]" aria-hidden="true">
                ·
              </span>
              <span
                className={
                  notification.read
                    ? 'font-medium text-[#64748B] dark:text-[#94A3B8]'
                    : 'font-semibold text-[#2563EB] dark:text-[#60A5FA]'
                }
              >
                {notification.read ? 'Read' : 'Unread'}
              </span>
            </div>

            <h3 className="font-display text-base sm:text-lg font-bold text-[#172554] dark:text-[#F8FAFC] leading-snug">
              {notification.title}
            </h3>

            <p className="flex items-center gap-1.5 font-mono text-xs text-[#64748B] dark:text-[#94A3B8] tabular-nums pt-0.5">
              <Clock
                className="h-3.5 w-3.5 text-[#94A3B8] dark:text-[#94A3B8] shrink-0"
                aria-hidden="true"
              />
              <span>{notification.dateTimeFull}</span>
            </p>
          </div>
        </div>

        {/* Complete Message */}
        <div className="border-t border-[#F1F5F9] dark:border-[#334155]/80 pt-4">
          <p className="text-sm text-[#334155] dark:text-[#CBD5E1] leading-relaxed whitespace-pre-line">
            {notification.fullMessage}
          </p>
        </div>

        {/* Related Module Metadata */}
        <dl className="border-t border-[#F1F5F9] dark:border-[#334155]/80 pt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div>
            <dt className="text-[#64748B] dark:text-[#94A3B8] font-medium">Category</dt>
            <dd className="mt-0.5 font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
              {notification.category}
            </dd>
          </div>
          {notification.relatedModule && (
            <div>
              <dt className="text-[#64748B] dark:text-[#94A3B8] font-medium">
                Related Module
              </dt>
              <dd className="mt-0.5 font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                {notification.relatedModule}
              </dd>
            </div>
          )}
        </dl>
      </div>
    </Modal>
  );
}
