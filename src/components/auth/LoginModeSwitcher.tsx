import { GraduationCap, ShieldCheck } from 'lucide-react';
import { LOGIN_MODE_COPY, type LoginMode } from '../../utils/authService';

interface LoginModeSwitcherProps {
  mode: LoginMode;
  onChange: (mode: LoginMode) => void;
  disabled?: boolean;
}

const MODES: { value: LoginMode; icon: typeof GraduationCap }[] = [
  { value: 'student', icon: GraduationCap },
  { value: 'admin', icon: ShieldCheck },
];

export function LoginModeSwitcher({
  mode,
  onChange,
  disabled = false,
}: LoginModeSwitcherProps) {
  return (
    <div
      role="tablist"
      aria-label="Select sign in mode"
      className="grid grid-cols-2 gap-1 rounded-xl border border-slate-200/90 bg-slate-100/90 p-1"
    >
      {MODES.map(({ value, icon: Icon }) => {
        const isActive = mode === value;
        const copy = LOGIN_MODE_COPY[value];

        return (
          <button
            key={value}
            type="button"
            role="tab"
            id={`login-mode-tab-${value}`}
            aria-selected={isActive}
            disabled={disabled}
            onClick={() => onChange(value)}
            className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg px-2 sm:px-3 py-2 text-[13px] sm:text-sm whitespace-nowrap transition-all duration-150 cursor-pointer disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:ring-offset-1 ${
              isActive
                ? 'bg-white text-[#172554] font-semibold shadow-[0_1px_3px_rgba(15,23,42,0.08)] ring-1 ring-slate-200/80'
                : 'text-slate-600 hover:text-slate-900 font-medium'
            }`}
          >
            <Icon
              className={`h-4 w-4 shrink-0 transition-colors duration-150 ${
                isActive ? 'text-[#2563EB]' : 'text-slate-400'
              }`}
              aria-hidden="true"
            />
            <span>{copy.tabLabel}</span>
          </button>
        );
      })}
    </div>
  );
}
