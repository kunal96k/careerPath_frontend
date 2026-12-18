import { Megaphone } from 'lucide-react';
import type { PlacementAnnouncementData } from '../../data/dashboardMockData';

interface PlacementAnnouncementProps {
  announcement: PlacementAnnouncementData | null;
}

export function PlacementAnnouncement({ announcement }: PlacementAnnouncementProps) {
  if (!announcement) {
    return (
      <section
        aria-label="Placement announcement"
        className="rounded-2xl border border-indigo-200/70 bg-indigo-50/30 p-5 space-y-2.5"
      >
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-600/90 text-white">
            <Megaphone className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-indigo-700">
              Placement Updates
            </p>
            <h3 className="font-display text-sm font-semibold text-slate-900 leading-snug">
              No active announcements
            </h3>
          </div>
        </div>
        <p className="text-xs text-slate-600 leading-relaxed">
          Drive schedules, placement highlights, and important notices from the Training &amp; Placement Cell will appear here automatically.
        </p>
      </section>
    );
  }

  return (
    <section
      aria-label="Placement announcement"
      className="rounded-2xl border border-indigo-200/80 bg-indigo-50/40 p-5 space-y-3"
    >
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-600 text-white">
          <Megaphone className="h-4 w-4" aria-hidden="true" />
        </span>
        <span className="font-mono text-[11px] text-slate-500">{announcement.publishedDate}</span>
      </div>

      <div className="space-y-1.5">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-indigo-700">
          {announcement.badge}
        </p>
        <h3 className="font-display text-sm sm:text-base font-semibold text-slate-900 leading-snug">
          {announcement.title}
        </h3>
        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
          {announcement.description}
        </p>
      </div>

      <p className="pt-1 border-t border-indigo-200/60 text-[11px] font-medium text-slate-500">
        {announcement.author}
      </p>
    </section>
  );
}
