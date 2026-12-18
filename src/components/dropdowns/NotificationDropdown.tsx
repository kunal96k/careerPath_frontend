import { useEffect, useRef, useState } from 'react';
import { Bell } from 'lucide-react';
import type { StudentNotification } from '../../data/notificationsMockData';
import { NOTIFICATION_CATEGORY_META } from '../notifications/NotificationCategoryMeta';

interface NotificationDropdownProps {
  notifications: StudentNotification[];
  unreadCount: number;
  onSelectNotification: (notification: StudentNotification) => void;
  onMarkAllRead: () => void;
  onViewAllNotifications: () => void;
}

export function NotificationDropdown({
  notifications,
  unreadCount,
  onSelectNotification,
  onMarkAllRead,
  onViewAllNotifications,
}: NotificationDropdownProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const latestNotifications = notifications.slice(0, 5);

  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={
          unreadCount > 0 ? `Open notifications (${unreadCount} unread)` : 'Open notifications'
        }
        aria-expanded={open}
        data-testid="header-notification-bell"
        className="relative inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200/80 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors cursor-pointer"
      >
        <Bell className="h-4.5 w-4.5" aria-hidden="true" />
        {unreadCount > 0 && (
          <span
            data-testid="header-unread-badge"
            aria-hidden="true"
            className="absolute -top-1 -right-1 inline-flex h-4.5 min-w-[18px] items-center justify-center rounded-full bg-indigo-600 px-1 font-mono text-[10px] font-semibold text-white tabular-nums"
          >
            {unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Recent notifications"
          className="fixed left-3 right-3 top-[70px] sm:absolute sm:left-auto sm:right-0 sm:top-full sm:mt-2 sm:w-[368px] rounded-2xl border border-slate-200/90 bg-white shadow-[0_20px_48px_-16px_rgba(15,23,42,0.2)] overflow-hidden z-40"
        >
          <div className="flex items-center justify-between border-b border-slate-200/80 px-4 py-3">
            <div>
              <p className="font-display text-sm font-semibold text-slate-900">Notifications</p>
              <p className="text-xs text-slate-500">
                {unreadCount > 0 ? `${unreadCount} unread updates` : 'All caught up'}
              </p>
            </div>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={onMarkAllRead}
                className="text-xs font-medium text-indigo-600 hover:text-indigo-700 cursor-pointer"
              >
                Mark all read
              </button>
            )}
          </div>

          {latestNotifications.length > 0 ? (
            <ul className="max-h-[340px] overflow-y-auto divide-y divide-slate-100">
              {latestNotifications.map((item) => {
                const meta = NOTIFICATION_CATEGORY_META[item.category];
                const Icon = meta.icon;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => {
                        setOpen(false);
                        onSelectNotification(item);
                      }}
                      className={`w-full flex items-start gap-3 px-4 py-3 text-left transition-colors cursor-pointer hover:bg-slate-50 ${
                        item.read ? 'bg-white' : 'bg-indigo-50/35'
                      }`}
                    >
                      <span
                        className={`mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${meta.iconBoxClass}`}
                      >
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-slate-900 truncate">
                            {item.title}
                          </span>
                          {!item.read && (
                            <span className="h-2 w-2 rounded-full bg-indigo-600 shrink-0" />
                          )}
                        </span>
                        <span className="mt-0.5 block text-xs text-slate-600 line-clamp-2 leading-relaxed">
                          {item.message}
                        </span>
                        <span className="mt-1 block font-mono text-[11px] text-slate-400">
                          {item.relativeTime} · {item.createdDate}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="px-4 py-8 text-center">
              <p className="text-xs font-semibold text-slate-800">You&apos;re All Caught Up!</p>
              <p className="mt-1 text-xs text-slate-500">No recent notifications right now.</p>
            </div>
          )}

          <div className="border-t border-slate-200/80 bg-slate-50/70 px-4 py-2.5 text-center">
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                onViewAllNotifications();
              }}
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 cursor-pointer"
            >
              View All Notifications
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
