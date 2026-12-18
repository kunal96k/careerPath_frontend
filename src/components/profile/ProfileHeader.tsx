import { useState } from 'react';
import {
  Camera,
  CheckCircle2,
  Download,
  Edit3,
  Eye,
  GraduationCap,
  Mail,
  Phone,
  ShieldCheck,
} from 'lucide-react';
import type { ProfilePersonalInfo, ProfileResumeData } from '../../data/studentProfileMockData';
import { ProfilePhotoModal } from './modals/ProfilePhotoModal';

interface ProfileHeaderProps {
  personal: ProfilePersonalInfo;
  resume: ProfileResumeData | null;
  completionPercentage: number;
  onEditPersonal: () => void;
  onOpenPreview: () => void;
  onDownloadResume: () => void;
  onChangeAvatar: (dataUrl: string) => void;
  onUploadAvatarFile?: (file: File) => Promise<void> | void;
}

export function ProfileHeader({
  personal,
  resume,
  completionPercentage,
  onEditPersonal,
  onOpenPreview,
  onDownloadResume,
  onChangeAvatar,
  onUploadAvatarFile,
}: ProfileHeaderProps) {
  const [photoModalOpen, setPhotoModalOpen] = useState(false);

  const initials = [personal.firstName?.[0], personal.lastName?.[0]]
    .filter(Boolean)
    .join('')
    .toUpperCase() || 'ST';

  const isPlacementReady = completionPercentage >= 85;

  return (
    <section
      id="section-overview"
      aria-label="Student profile overview"
      className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
    >
      <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-5">
        {/* Left: Avatar & Core Identity */}
        <div className="flex flex-col sm:flex-row sm:items-start gap-4 min-w-0">
          <div className="flex flex-col items-center gap-1.5 self-start shrink-0">
            <div className="relative">
              <button
                type="button"
                onClick={() => setPhotoModalOpen(true)}
                aria-label={personal.avatarUrl ? 'Update profile photo and view guidelines' : 'Upload profile photo and view guidelines'}
                title="Upload profile photo & view guidelines"
                className="group relative block h-20 w-20 sm:h-22 sm:w-22 rounded-2xl overflow-hidden border border-slate-200 bg-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 cursor-pointer"
              >
                {personal.avatarUrl ? (
                  <img
                    src={personal.avatarUrl}
                    alt={personal.fullName}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div
                    aria-label={personal.fullName || 'Student'}
                    className="h-full w-full bg-indigo-50 text-indigo-700 flex items-center justify-center font-display text-xl font-bold"
                  >
                    {initials}
                  </div>
                )}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 flex items-center justify-center bg-slate-950/45 text-white opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <Camera className="h-5 w-5" />
                </span>
              </button>
              <button
                type="button"
                onClick={() => setPhotoModalOpen(true)}
                aria-label="Open profile photo uploader and guidelines"
                title="Upload photo & guidelines"
                className="absolute -bottom-1.5 -right-1.5 inline-flex h-8 w-8 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 shadow-xs hover:bg-slate-50 hover:text-indigo-600 transition-colors cursor-pointer"
              >
                <Camera className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
            <button
              type="button"
              onClick={() => setPhotoModalOpen(true)}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-600 hover:text-indigo-700 transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>Photo &amp; Guide</span>
            </button>
          </div>

          <div className="min-w-0 space-y-2">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
              <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 tracking-tight leading-snug">
                {personal.fullName}
              </h2>
              <span className="font-mono text-xs font-semibold text-indigo-700">
                {personal.studentId}
              </span>
              <span aria-hidden="true" className="hidden sm:inline text-slate-300">
                ·
              </span>
              <span
                className={`inline-flex items-center gap-1 text-xs font-semibold ${
                  isPlacementReady ? 'text-emerald-700' : 'text-amber-700'
                }`}
              >
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                {isPlacementReady ? 'Placement Ready' : 'Profile Needs Attention'}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs sm:text-sm text-slate-600">
              <span className="inline-flex items-center gap-1.5 font-medium text-slate-800">
                <GraduationCap className="h-4 w-4 text-indigo-600 shrink-0" aria-hidden="true" />
                <span>
                  {personal.isExistingTechnoKraftStudent
                    ? personal.technoKraftCourse || personal.trainingCourse
                    : personal.preferredJobRole}
                </span>
              </span>
              {personal.isExistingTechnoKraftStudent && (
                <>
                  <span aria-hidden="true" className="hidden sm:inline text-slate-300">
                    ·
                  </span>
                  <span>{personal.batch}</span>
                </>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-600">
              <span className="inline-flex items-center gap-1.5 min-w-0">
                <Mail className="h-3.5 w-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                <span className="truncate">{personal.registeredEmail}</span>
                <ShieldCheck
                  className="h-3.5 w-3.5 text-emerald-600 shrink-0"
                  aria-label="Verified institute email"
                />
              </span>
              <span className="inline-flex items-center gap-1.5 font-mono tabular-nums">
                <Phone className="h-3.5 w-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                <span>{personal.primaryMobile}</span>
              </span>
              <span className="font-mono text-xs font-semibold text-indigo-700 tabular-nums">
                Profile {completionPercentage}% Complete
              </span>
            </div>
          </div>
        </div>

        {/* Right: Primary Actions */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenPreview}
            className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 min-h-[42px] rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs sm:text-sm font-semibold text-slate-700 hover:bg-slate-50 hover:border-slate-300 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Eye className="h-4 w-4 text-slate-500 shrink-0" aria-hidden="true" />
            <span>Preview Profile</span>
          </button>

          <button
            type="button"
            onClick={onDownloadResume}
            className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 min-h-[42px] rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs sm:text-sm font-semibold text-slate-700 hover:bg-slate-50 hover:border-slate-300 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Download className="h-4 w-4 text-slate-500 shrink-0" aria-hidden="true" />
            <span>{resume ? 'Download Resume' : 'Upload Resume'}</span>
          </button>

          <button
            type="button"
            onClick={onEditPersonal}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 min-h-[42px] rounded-xl bg-indigo-600 px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-indigo-700 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Edit3 className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Edit Profile</span>
          </button>
        </div>
      </div>

      <ProfilePhotoModal
        isOpen={photoModalOpen}
        personal={personal}
        onClose={() => setPhotoModalOpen(false)}
        onChangeAvatar={onChangeAvatar}
        onUploadAvatarFile={onUploadAvatarFile}
      />
    </section>
  );
}
