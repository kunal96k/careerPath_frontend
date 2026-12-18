import React from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, CheckCircle2 } from 'lucide-react';

export interface AuthBannerState {
  type: 'error' | 'success';
  title: string;
  message: string;
  actionLabel?: string;
  actionTo?: string;
}

interface AuthStatusBannerProps {
  banner: AuthBannerState | null;
}

export const AuthStatusBanner: React.FC<AuthStatusBannerProps> = ({ banner }) => {
  if (!banner) return null;

  const isSuccess = banner.type === 'success';

  return (
    <div
      role={isSuccess ? 'status' : 'alert'}
      aria-live={isSuccess ? 'polite' : 'assertive'}
      data-testid="auth-status-banner"
      className={`rounded-xl border px-3.5 py-2.5 flex items-start gap-2.5 text-left transition-all ${
        isSuccess
          ? 'border-emerald-300 bg-emerald-50/90 text-emerald-900'
          : 'border-rose-300 bg-rose-50/90 text-rose-900'
      }`}
    >
      {isSuccess ? (
        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
      ) : (
        <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" aria-hidden="true" />
      )}
      <div className="min-w-0 flex-1 space-y-0.5">
        <p className="text-xs font-semibold leading-snug">{banner.title}</p>
        <p
          className={`text-xs leading-relaxed ${
            isSuccess ? 'text-emerald-800' : 'text-rose-800'
          }`}
        >
          {banner.message}
        </p>
        {banner.actionLabel && banner.actionTo && (
          <Link
            to={banner.actionTo}
            className="inline-block pt-0.5 text-xs font-semibold text-[#2563EB] hover:text-[#1D4ED8] hover:underline underline-offset-2"
          >
            {banner.actionLabel}
          </Link>
        )}
      </div>
    </div>
  );
};
