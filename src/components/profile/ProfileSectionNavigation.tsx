import {
  Award,
  Briefcase,
  CheckCircle2,
  Code2,
  FileText,
  FolderGit2,
  GraduationCap,
  LayoutGrid,
  User,
} from 'lucide-react';
import type { ProfileSectionId } from '../../data/studentProfileMockData';
import type { ProfileCompletionSummary } from '../../utils/profileHelpers';

interface ProfileSectionNavigationProps {
  activeSection: ProfileSectionId;
  completion: ProfileCompletionSummary;
  onSelectSection: (sectionId: ProfileSectionId) => void;
}

const SECTION_ITEMS: { id: ProfileSectionId; label: string; icon: typeof User }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutGrid },
  { id: 'personal', label: 'Personal Information', icon: User },
  { id: 'education', label: 'Education', icon: GraduationCap },
  { id: 'skills', label: 'Skills', icon: Code2 },
  { id: 'projects', label: 'Projects', icon: FolderGit2 },
  { id: 'certifications', label: 'Certifications', icon: Award },
  { id: 'experience', label: 'Experience', icon: Briefcase },
  { id: 'resume', label: 'Resume', icon: FileText },
];

export function ProfileSectionNavigation({
  activeSection,
  completion,
  onSelectSection,
}: ProfileSectionNavigationProps) {
  const statusMap = new Map(completion.sections.map((s) => [s.id, s.status]));

  return (
    <>
      {/* Mobile / Tablet Wrapping Section Navigation */}
      <nav
        aria-label="Profile sections"
        className="lg:hidden inline-flex flex-wrap w-fit max-w-full items-center gap-1.5 rounded-2xl border border-slate-200/90 bg-white p-1.5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
      >
        {SECTION_ITEMS.map((item) => {
          const isActive = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectSection(item.id)}
              aria-current={isActive ? 'true' : undefined}
              className={`inline-flex items-center gap-1.5 min-h-[36px] rounded-xl px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                isActive
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Desktop Left Sticky Section Menu */}
      <aside
        aria-label="Profile section navigation"
        className="hidden lg:block w-56 shrink-0 sticky top-24 self-start"
      >
        <div className="rounded-2xl border border-slate-200/90 bg-white p-2 shadow-[0_1px_2px_rgba(15,23,42,0.03)] space-y-0.5">
          <p className="px-3 pt-2 pb-1.5 text-[11px] font-semibold text-slate-400">
            Profile Sections
          </p>
          {SECTION_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            const status = item.id !== 'overview' ? statusMap.get(item.id) : undefined;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectSection(item.id)}
                aria-current={isActive ? 'true' : undefined}
                className={`w-full flex items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-left text-xs font-medium transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-indigo-50 text-indigo-700 font-semibold'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      isActive ? 'text-indigo-600' : 'text-slate-400'
                    }`}
                    aria-hidden="true"
                  />
                  <span className="truncate">{item.label}</span>
                </span>

                {status === 'completed' && (
                  <CheckCircle2
                    className="h-3.5 w-3.5 text-emerald-600 shrink-0"
                    aria-hidden="true"
                  />
                )}
                {status === 'pending' && (
                  <span className="text-[10px] font-semibold text-amber-700 shrink-0">
                    Pending
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </aside>
    </>
  );
}
