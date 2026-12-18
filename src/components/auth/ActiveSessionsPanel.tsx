import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Globe,
  Laptop,
  LogOut,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  Tablet,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../hooks/useNotification';
import { authApi, type ActiveSessionDto } from '../../utils/authApi';
import {
  formatSessionRelativeActivity,
  formatSessionTimestamp,
  parseSessionDevice,
  type SessionDeviceCategory,
} from '../../utils/sessionDeviceHelpers';

interface ActiveSessionsPanelProps {
  isActive: boolean;
  onAfterFullSignOut?: () => void;
  compact?: boolean;
}

function DeviceCategoryIcon({
  category,
  active,
}: {
  category: SessionDeviceCategory;
  active: boolean;
}) {
  const Icon =
    category === 'mobile' ? Smartphone : category === 'tablet' ? Tablet : Laptop;
  return (
    <span
      className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${
        active
          ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
          : 'bg-slate-100 border-slate-200/80 text-slate-600'
      }`}
      aria-hidden="true"
    >
      <Icon className="h-4 w-4" />
    </span>
  );
}

export function ActiveSessionsPanel({
  isActive,
  onAfterFullSignOut,
  compact = false,
}: ActiveSessionsPanelProps) {
  const navigate = useNavigate();
  const notify = useNotification();
  const {
    authenticatedUser,
    studentToken,
    adminToken,
    maxSessionsPerUser,
    signOut,
    signOutAll,
  } = useAuth();

  const token = authenticatedUser?.role === 'admin' ? adminToken : studentToken;
  const [sessions, setSessions] = useState<ActiveSessionDto[]>([]);
  const [loading, setLoading] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadSessions = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      const list = await authApi.listSessions(token);
      setSessions(list);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to load active device sessions.'
      );
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (isActive) {
      void loadSessions();
    }
  }, [isActive, loadSessions]);

  const currentSession = useMemo(
    () => sessions.find((s) => s.current) ?? null,
    [sessions]
  );
  const otherSessions = useMemo(
    () => sessions.filter((s) => !s.current),
    [sessions]
  );

  const handleRevoke = async (session: ActiveSessionDto) => {
    if (!token) return;
    setBusyId(session.sessionId);
    setError(null);
    try {
      const remaining = await authApi.revokeSession(session.sessionId, token);
      setSessions(remaining);
      if (session.current) {
        onAfterFullSignOut?.();
        await signOut();
        navigate('/login', { replace: true });
        return;
      }
      const parsed = parseSessionDevice(session.deviceInfo);
      notify.info({
        title: 'Device Logged Out',
        message: `Signed out "${parsed.label}" session.`,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to log out device.');
    } finally {
      setBusyId(null);
    }
  };

  const handleLogoutOthers = async () => {
    if (!token) return;
    setBusyId('OTHERS');
    setError(null);
    try {
      const remaining = await authApi.logoutOtherSessions(token);
      setSessions(remaining);
      notify.success({
        title: 'Other Devices Logged Out',
        message: 'All other active device sessions have been terminated.',
      });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to log out other devices.'
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleSignOutAll = async () => {
    setBusyId('ALL');
    onAfterFullSignOut?.();
    await signOutAll();
    notify.info({
      title: 'Signed Out Everywhere',
      message: 'All active sessions for your account have been terminated.',
    });
    navigate('/login', { replace: true });
  };

  const renderSessionRow = (s: ActiveSessionDto) => {
    const parsed = parseSessionDevice(s.deviceInfo);
    const activity = formatSessionRelativeActivity(s.lastAccessedAt, s.current);

    return (
      <div
        key={s.sessionId}
        className={`flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 px-3.5 py-2.5 ${
          s.current ? 'bg-emerald-50/40' : 'bg-white'
        }`}
      >
        <div className="flex items-start gap-2.5 min-w-0">
          <DeviceCategoryIcon category={parsed.category} active={s.current} />
          <div className="min-w-0 space-y-0.5">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-semibold text-slate-900 truncate max-w-[210px]">
                {parsed.label}
              </span>
              {s.current && (
                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200/80 bg-emerald-100/90 px-2 py-0.5 text-[10px] font-semibold text-emerald-800">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
                  This device
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-slate-600">
              <span className={s.current ? 'font-semibold text-emerald-700' : 'font-medium text-slate-600'}>
                {activity}
              </span>
              {s.ipAddress && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1 font-mono text-[10.5px] text-slate-700">
                    <Globe className="h-3 w-3 text-slate-500" aria-hidden="true" />
                    {s.ipAddress}
                  </span>
                </>
              )}
              <span aria-hidden="true">·</span>
              <span className="font-mono text-[10.5px]">
                Signed in {formatSessionTimestamp(s.createdAt)}
              </span>
            </div>
          </div>
        </div>

        <button
          type="button"
          disabled={Boolean(busyId)}
          onClick={() => void handleRevoke(s)}
          className="inline-flex shrink-0 self-end sm:self-center items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-rose-600 hover:bg-rose-50 hover:border-rose-200 disabled:opacity-50 cursor-pointer whitespace-nowrap"
        >
          <LogOut className="h-3 w-3" aria-hidden="true" />
          <span>{busyId === s.sessionId ? 'Logging out...' : 'Log out'}</span>
        </button>
      </div>
    );
  };

  return (
    <div className="space-y-3 text-xs">
      {/* Header Strip */}
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <h3 className="font-display text-xs font-bold uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5 text-[#2563EB]" aria-hidden="true" />
            <span>Where You&apos;re Logged In</span>
          </h3>
          {!compact && (
            <p className="text-[11px] text-slate-500 mt-0.5">
              Active devices signed into this account ({sessions.length} / {maxSessionsPerUser} max).
            </p>
          )}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <span className="rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-[11px] font-semibold text-slate-700 tabular-nums">
            {sessions.length}/{maxSessionsPerUser}
          </span>
          <button
            type="button"
            onClick={() => void loadSessions()}
            disabled={loading}
            aria-label="Refresh active sessions"
            title="Refresh sessions"
            className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 hover:bg-slate-50 hover:text-slate-800 disabled:opacity-50 cursor-pointer"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
          </button>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-rose-700 font-medium"
        >
          {error}
        </div>
      )}

      {loading && sessions.length === 0 ? (
        <div className="rounded-xl border border-slate-200/90 bg-slate-50/50 py-6 text-center text-slate-500">
          Loading active device sessions...
        </div>
      ) : sessions.length === 0 ? (
        <div className="rounded-xl border border-slate-200/90 bg-slate-50/50 py-6 text-center text-slate-500">
          No active sessions found.
        </div>
      ) : (
        <div className="max-h-[260px] overflow-y-auto divide-y divide-slate-100 rounded-xl border border-slate-200/90 bg-white">
          {currentSession && renderSessionRow(currentSession)}
          {otherSessions.map((s) => renderSessionRow(s))}
        </div>
      )}

      {sessions.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
          {otherSessions.length > 0 ? (
            <button
              type="button"
              disabled={Boolean(busyId)}
              onClick={() => void handleLogoutOthers()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50/80 px-3 py-1.5 text-[11.5px] font-semibold text-amber-800 hover:bg-amber-100 disabled:opacity-50 cursor-pointer whitespace-nowrap"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {busyId === 'OTHERS'
                  ? 'Logging out others...'
                  : `Log Out Other Devices (${otherSessions.length})`}
              </span>
            </button>
          ) : (
            <span className="text-[11px] text-slate-500">
              Only this device is currently signed in.
            </span>
          )}

          <button
            type="button"
            disabled={Boolean(busyId)}
            onClick={() => void handleSignOutAll()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50/70 px-3 py-1.5 text-[11.5px] font-semibold text-rose-700 hover:bg-rose-100 disabled:opacity-50 cursor-pointer whitespace-nowrap"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{busyId === 'ALL' ? 'Signing out...' : 'Log Out All Devices'}</span>
          </button>
        </div>
      )}
    </div>
  );
}
