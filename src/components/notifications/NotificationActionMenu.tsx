import { useEffect, useRef, useState } from 'react';
import { Check, MailOpen, MoreVertical, Trash2 } from 'lucide-react';
import type { StudentNotification } from '../../data/notificationsMockData';

interface NotificationActionMenuProps {
  notification: StudentNotification;
  onToggleRead: (id: string) => void;
  onRequestDismiss: (notification: StudentNotification) => void;
}

export function NotificationActionMenu({
  notification,
  onToggleRead,
  onRequestDismiss,
}: NotificationActionMenuProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  return (
    <div
      ref={containerRef}
      className="relative shrink-0"
      onClick={(e) => e.stopPropagation()}
    >
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={`Notification actions for ${notification.title}`}
        aria-haspopup="menu"
        aria-expanded={open}
        className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors cursor-pointer"
      >
        <MoreVertical className="h-4 w-4" aria-hidden="true" />
      </button>

      {open && (
        <div
          role="menu"
          aria-label="Notification actions"
          className="absolute right-0 top-full mt-1.5 w-48 rounded-xl border border-slate-200/90 bg-white py-1.5 shadow-[0_14px_34px_-12px_rgba(15,23,42,0.2)] z-30"
        >
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              onToggleRead(notification.id);
            }}
            className="w-full flex items-center gap-2.5 px-3.5 py-2 text-left text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
          >
            {notification.read ? (
              <>
                <MailOpen className="h-3.5 w-3.5 text-indigo-600 shrink-0" aria-hidden="true" />
                <span>Mark as Unread</span>
              </>
            ) : (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-600 shrink-0" aria-hidden="true" />
                <span>Mark as Read</span>
              </>
            )}
          </button>

          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              onRequestDismiss(notification);
            }}
            className="w-full flex items-center gap-2.5 px-3.5 py-2 text-left text-xs font-medium text-rose-600 hover:bg-rose-50/70 transition-colors cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Dismiss Notification</span>
          </button>
        </div>
      )}
    </div>
  );
}
