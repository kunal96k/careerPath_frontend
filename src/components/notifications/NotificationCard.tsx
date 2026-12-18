import { ArrowUpRight, Clock } from 'lucide-react';
import type {
  NotificationActionType,
  StudentNotification,
} from '../../data/notificationsMockData';
import { NotificationActionMenu } from './NotificationActionMenu';
import { NOTIFICATION_CATEGORY_META } from './NotificationCategoryMeta';

interface NotificationCardProps {
  notification: StudentNotification;
  onOpenDetails: (notification: StudentNotification) => void;
  onTriggerAction: (notification: StudentNotification, actionType: NotificationActionType) => void;
  onToggleRead: (id: string) => void;
  onRequestDismiss: (notification: StudentNotification) => void;
}

export function NotificationCard({
  notification,
  onOpenDetails,
  onTriggerAction,
  onToggleRead,
  onRequestDismiss,
}: NotificationCardProps) {
  const meta = NOTIFICATION_CATEGORY_META[notification.category];
  const Icon = meta.icon;
  const isUnread = !notification.read;

  const metadataParts = [
    notification.companyName,
    notification.jobDesignation,
    notification.applicationId,
  ].filter(Boolean);

  return (
    <article
      data-testid={`notification-card-${notification.id}`}
      data-unread={isUnread ? 'true' : 'false'}
      onClick={() => onOpenDetails(notification)}
      className={`group relative rounded-2xl border transition-all cursor-pointer ${
        isUnread
          ? 'border-indigo-200/90 bg-indigo-50/35 hover:border-indigo-300/90 hover:bg-indigo-50/50 shadow-[0_1px_3px_rgba(79,70,229,0.06)]'
          : 'border-slate-200/90 bg-white hover:border-slate-300/90 hover:shadow-[0_4px_14px_-6px_rgba(15,23,42,0.08)] shadow-[0_1px_2px_rgba(15,23,42,0.03)]'
      }`}
    >
      <div className="p-4 sm:p-5 flex items-start gap-3.5">
        {/* Category Icon */}
        <div
          className={`mt-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${meta.iconBoxClass}`}
        >
          <Icon className="h-4.5 w-4.5" aria-hidden="true" />
        </div>

        {/* Main Content */}
        <div className="min-w-0 flex-1 space-y-2">
          {/* Top Row: Category + Unread Dot + Menu */}
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <span
                  className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold ${meta.badgeClass}`}
                >
                  {meta.label}
                </span>
                {isUnread && (
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-indigo-700">
                    <span className="h-2 w-2 rounded-full bg-indigo-600" aria-hidden="true" />
                    Unread
                  </span>
                )}
              </div>

              <h3
                className={`font-display text-sm sm:text-[15px] leading-snug break-words ${
                  isUnread ? 'font-bold text-slate-900' : 'font-semibold text-slate-800'
                }`}
              >
                {notification.title}
              </h3>
            </div>

            <NotificationActionMenu
              notification={notification}
              onToggleRead={onToggleRead}
              onRequestDismiss={onRequestDismiss}
            />
          </div>

          {/* Message */}
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed break-words">
            {notification.message}
          </p>

          {/* Related Metadata + Timestamp */}
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 pt-0.5 text-xs text-slate-500">
            {metadataParts.length > 0 ? (
              <p className="font-medium text-slate-600 break-words">
                {metadataParts.join(' · ')}
              </p>
            ) : (
              <p className="font-medium text-slate-500">
                TechnoKraft · Placement Cell
              </p>
            )}

            <span className="inline-flex items-center gap-1 font-mono text-[11px] text-slate-400 tabular-nums shrink-0">
              <Clock className="h-3 w-3" aria-hidden="true" />
              {notification.createdDate} · {notification.createdTime}
            </span>
          </div>

          {/* Contextual Action Row */}
          <div
            className="pt-2 flex flex-wrap items-center gap-2"
            onClick={(e) => e.stopPropagation()}
          >
            {notification.actionType && notification.actionLabel && (
              <button
                type="button"
                onClick={() => onTriggerAction(notification, notification.actionType!)}
                className="inline-flex items-center gap-1.5 min-h-[36px] rounded-xl border border-indigo-200/90 bg-white px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-50 hover:border-indigo-300 transition-colors cursor-pointer"
              >
                <span>{notification.actionLabel}</span>
                <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              </button>
            )}

            {notification.secondaryActionType && notification.secondaryActionLabel && (
              <button
                type="button"
                onClick={() => onTriggerAction(notification, notification.secondaryActionType!)}
                className="inline-flex items-center gap-1.5 min-h-[36px] rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:border-slate-300 transition-colors cursor-pointer"
              >
                <span>{notification.secondaryActionLabel}</span>
              </button>
            )}

            {notification.category === 'job' && (
              <button
                type="button"
                onClick={() => onRequestDismiss(notification)}
                className="inline-flex items-center min-h-[36px] rounded-xl px-2.5 py-1.5 text-xs font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-700 transition-colors cursor-pointer"
              >
                Dismiss
              </button>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
