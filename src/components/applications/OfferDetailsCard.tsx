import { Award, CalendarClock, Info } from 'lucide-react';
import type { OfferDetails, OfferStatus } from '../../data/applicationsMockData';

interface OfferDetailsCardProps {
  company: string;
  designation: string;
  offer: OfferDetails;
  compact?: boolean;
}

const OFFER_STATUS_TONES: Record<OfferStatus, string> = {
  'Offer Received': 'bg-emerald-50 text-emerald-800 border-emerald-200',
  Accepted: 'bg-indigo-50 text-indigo-800 border-indigo-200',
  Declined: 'bg-rose-50 text-rose-800 border-rose-200',
  Expired: 'bg-slate-100 text-slate-600 border-slate-200',
};

export function OfferDetailsCard({
  company,
  designation,
  offer,
  compact = false,
}: OfferDetailsCardProps) {
  return (
    <div
      aria-label={`Offer details for ${designation} at ${company}`}
      className={`rounded-xl border border-emerald-200/90 bg-emerald-50/45 ${
        compact ? 'p-3.5 space-y-2.5' : 'p-4 space-y-3'
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-600 text-white">
            <Award className="h-4 w-4" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-emerald-950 truncate">
              {company} · {designation}
            </p>
            <p className="font-mono text-xs font-semibold text-emerald-800">
              {offer.offeredPackage}
            </p>
          </div>
        </div>

        <span
          className={`inline-flex items-center rounded-lg border px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap ${
            OFFER_STATUS_TONES[offer.offerStatus]
          }`}
        >
          {offer.offerStatus}
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-700">
        <span className="font-mono text-[11px]">
          Received: <strong className="text-slate-900">{offer.offerReceivedDate}</strong>
        </span>
        {offer.responseDeadline && (
          <span className="inline-flex items-center gap-1 font-mono text-[11px] text-amber-800">
            <CalendarClock className="h-3.5 w-3.5 text-amber-600" aria-hidden="true" />
            Response deadline: <strong>{offer.responseDeadline}</strong>
          </span>
        )}
      </div>

      <div className="flex items-start gap-2 rounded-lg border border-emerald-200/70 bg-white/80 dark:bg-slate-900/75 px-3 py-2 text-[11px] sm:text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
        <Info className="h-3.5 w-3.5 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
        <p>{offer.placementProcessNote}</p>
      </div>
    </div>
  );
}
