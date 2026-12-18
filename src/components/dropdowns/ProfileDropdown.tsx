import { useEffect, useRef, useState } from 'react';
import { ChevronDown, HelpCircle, KeyRound, Laptop, LogOut, Settings, User } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import type { DashboardStudent } from '../../data/dashboardMockData';

interface ProfileDropdownProps {
  student: DashboardStudent;
  onOpenViewProfile: () => void;
  onOpenAccountSettings: () => void;
  onOpenChangePassword?: () => void;
  onOpenSessions?: () => void;
  onOpenHelpSupport: () => void;
}

export function ProfileDropdown({
  student,
  onOpenViewProfile,
  onOpenAccountSettings,
  onOpenChangePassword,
  onOpenSessions,
  onOpenHelpSupport,
}: ProfileDropdownProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const navigate = useNavigate();
  const { signOut, activeSessionCount, maxSessionsPerUser } = useAuth();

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
        aria-label={`Open profile menu for ${student.fullName}`}
        aria-expanded={open}
        aria-haspopup="menu"
        className="flex items-center gap-2.5 rounded-xl border border-slate-200/80 bg-white pl-1.5 pr-2.5 py-1.5 hover:bg-slate-50 transition-colors cursor-pointer"
      >
        {student.avatarUrl?.trim() ? (
          <img
            src={student.avatarUrl}
            alt={student.fullName}
            className="h-7 w-7 rounded-lg object-cover border border-slate-200 shrink-0"
          />
        ) : (
          <span
            aria-hidden="true"
            className="h-7 w-7 rounded-lg bg-indigo-50 text-indigo-700 border border-indigo-200/80 inline-flex items-center justify-center font-mono text-[11px] font-bold shrink-0"
          >
            {(student.fullName?.trim().split(/\s+/).map((p) => p[0]).slice(0, 2).join('') || 'ST').toUpperCase()}
          </span>
        )}
        <span className="hidden sm:block text-left leading-tight">
          <span className="block text-xs font-semibold text-slate-900">{student.fullName}</span>
          <span className="block font-mono text-[11px] text-slate-500">{student.studentId}</span>
        </span>
        <ChevronDown
          className={`h-3.5 w-3.5 text-slate-400 transition-transform ${open ? 'rotate-180' : ''}`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div
          role="menu"
          aria-label="Student account menu"
          className="absolute right-0 mt-2 w-[264px] rounded-2xl border border-slate-200/90 bg-white shadow-[0_20px_48px_-16px_rgba(15,23,42,0.2)] overflow-hidden z-40"
        >
          {/* Student Header */}
          <div className="flex items-center gap-3 border-b border-slate-200/80 p-4 bg-slate-50/60">
            {student.avatarUrl?.trim() ? (
              <img
                src={student.avatarUrl}
                alt={student.fullName}
                className="h-10 w-10 rounded-xl object-cover border border-slate-200 shrink-0"
              />
            ) : (
              <span
                aria-hidden="true"
                className="h-10 w-10 rounded-xl bg-indigo-50 text-indigo-700 border border-indigo-200/80 inline-flex items-center justify-center font-mono text-xs font-bold shrink-0"
              >
                {(student.fullName?.trim().split(/\s+/).map((p) => p[0]).slice(0, 2).join('') || 'ST').toUpperCase()}
              </span>
            )}
            <div className="min-w-0">
              <p className="text-sm font-semibold text-slate-900 truncate">{student.fullName}</p>
              <p className="text-xs text-slate-500 truncate">{student.email}</p>
              <p className="mt-0.5 font-mono text-[11px] text-indigo-700">{student.studentId}</p>
            </div>
          </div>

          <div className="p-1.5 space-y-0.5">
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                onOpenViewProfile();
              }}
              className="w-full flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors cursor-pointer"
            >
              <User className="h-4 w-4 text-slate-400" aria-hidden="true" />
              <span>View Profile</span>
            </button>

            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                onOpenAccountSettings();
              }}
              className="w-full flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors cursor-pointer"
            >
              <Settings className="h-4 w-4 text-slate-400" aria-hidden="true" />
              <span>Account Settings</span>
            </button>

            {onOpenChangePassword && (
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setOpen(false);
                  onOpenChangePassword();
                }}
                className="w-full flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors cursor-pointer"
              >
                <KeyRound className="h-4 w-4 text-slate-400" aria-hidden="true" />
                <span>Change Password</span>
              </button>
            )}

            {onOpenSessions && (
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setOpen(false);
                  onOpenSessions();
                }}
                className="w-full flex items-center justify-between gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors cursor-pointer"
              >
                <span className="inline-flex items-center gap-2.5">
                  <Laptop className="h-4 w-4 text-slate-400" aria-hidden="true" />
                  <span>Active Devices</span>
                </span>
                <span className="font-mono text-[11px] text-indigo-700 tabular-nums">
                  {activeSessionCount}/{maxSessionsPerUser}
                </span>
              </button>
            )}

            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                onOpenHelpSupport();
              }}
              className="w-full flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors cursor-pointer"
            >
              <HelpCircle className="h-4 w-4 text-slate-400" aria-hidden="true" />
              <span>Help & Support</span>
            </button>
          </div>

          <div className="border-t border-slate-200/80 p-1.5">
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                void signOut().then(() => navigate('/login', { replace: true }));
              }}
              className="w-full flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
