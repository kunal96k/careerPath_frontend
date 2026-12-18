import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Camera,
  Check,
  CheckCircle2,
  Eye,
  FileImage,
  Info,
  Loader2,
  ScanFace,
  ShieldCheck,
  Sparkles,
  Upload,
  X,
} from 'lucide-react';
import type { ProfilePersonalInfo } from '../../../data/studentProfileMockData';
import {
  evaluatePhotoDimensions,
  formatFileSize,
  MAX_AVATAR_FILE_SIZE_BYTES,
  validateProfilePhotoFile,
  type PhotoDimensionAssessment,
} from '../../../utils/profileHelpers';
import { Modal } from '../../common/Modal';
import { PrimaryButton } from '../../common/PrimaryButton';

interface ProfilePhotoModalProps {
  isOpen: boolean;
  personal: ProfilePersonalInfo;
  onClose: () => void;
  onChangeAvatar?: (dataUrl: string) => void;
  onUploadAvatarFile?: (file: File) => Promise<void> | void;
}

type GuidelineExampleVariant = 'good-centered' | 'good-lighting' | 'avoid-dark' | 'avoid-cropped';

interface GuidelineExampleCard {
  id: GuidelineExampleVariant;
  recommended: boolean;
  badgeLabel: string;
  title: string;
  description: string;
}

const GUIDELINE_EXAMPLES: GuidelineExampleCard[] = [
  {
    id: 'good-centered',
    recommended: true,
    badgeLabel: 'Recommended',
    title: 'Centered 1:1 Framing',
    description: 'Head and upper shoulders centered with space above your head.',
  },
  {
    id: 'good-lighting',
    recommended: true,
    badgeLabel: 'Recommended',
    title: 'Clear Face & Plain Backdrop',
    description: 'Even front light on a neutral light background, facing forward.',
  },
  {
    id: 'avoid-dark',
    recommended: false,
    badgeLabel: 'Avoid',
    title: 'Shadows, Glare, or Filters',
    description: 'Backlit silhouettes, dim lighting, or heavy social media filters.',
  },
  {
    id: 'avoid-cropped',
    recommended: false,
    badgeLabel: 'Avoid',
    title: 'Group Shots or Cut-Off Face',
    description: 'Multiple people, sunglasses/caps, or edges slicing off the head.',
  },
];

function GuidelineExampleIllustration({ variant }: { variant: GuidelineExampleVariant }) {
  if (variant === 'good-centered') {
    return (
      <svg
        viewBox="0 0 120 120"
        className="h-full w-full"
        aria-hidden="true"
        role="presentation"
      >
        <rect width="120" height="120" rx="14" className="fill-slate-100 dark:fill-slate-800" />
        {/* Rule-of-thirds / safe-zone framing guide */}
        <circle
          cx="60"
          cy="60"
          r="46"
          fill="none"
          strokeDasharray="4 3"
          className="stroke-emerald-500/75"
          strokeWidth="1.5"
        />
        <line x1="60" y1="10" x2="60" y2="110" className="stroke-emerald-400/35" strokeWidth="1" />
        <line x1="10" y1="54" x2="110" y2="54" className="stroke-emerald-400/35" strokeWidth="1" />
        {/* Centered formal head & shoulders silhouette */}
        <path
          d="M27 112 C28 88, 43 79, 60 79 C77 79, 92 88, 93 112 Z"
          className="fill-indigo-600/85 dark:fill-indigo-400/80"
        />
        <path d="M51 79 L60 91 L69 79 Z" className="fill-white/90 dark:fill-slate-900/90" />
        <circle cx="60" cy="51" r="19" className="fill-amber-200 dark:fill-amber-300/90" />
        <path
          d="M41 49 C41 34, 79 34, 79 49 C74 41, 46 41, 41 49 Z"
          className="fill-slate-800 dark:fill-slate-950"
        />
        <circle cx="53.5" cy="52" r="1.8" className="fill-slate-800" />
        <circle cx="66.5" cy="52" r="1.8" className="fill-slate-800" />
        <path
          d="M55 60 Q60 63.5 65 60"
          fill="none"
          className="stroke-slate-700"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (variant === 'good-lighting') {
    return (
      <svg
        viewBox="0 0 120 120"
        className="h-full w-full"
        aria-hidden="true"
        role="presentation"
      >
        <defs>
          <radialGradient id="cpSoftLightBg" cx="50%" cy="42%" r="60%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#e2e8f0" stopOpacity="0.9" />
          </radialGradient>
        </defs>
        <rect width="120" height="120" rx="14" fill="url(#cpSoftLightBg)" />
        {/* Even studio glow ring */}
        <circle cx="60" cy="52" r="34" fill="none" className="stroke-emerald-500/45" strokeWidth="1.5" />
        {/* Clean studio portrait */}
        <path
          d="M28 112 C30 89, 44 81, 60 81 C76 81, 90 89, 92 112 Z"
          className="fill-slate-700"
        />
        <path d="M52 81 L60 93 L68 81 Z" className="fill-indigo-100" />
        <circle cx="60" cy="52" r="18.5" className="fill-amber-200" />
        <path d="M41.5 50 C42 35, 78 35, 78.5 50 C71 42, 49 42, 41.5 50 Z" className="fill-slate-900" />
        <circle cx="53.5" cy="53" r="1.8" className="fill-slate-800" />
        <circle cx="66.5" cy="53" r="1.8" className="fill-slate-800" />
        <path
          d="M55.5 60.5 Q60 63.5 64.5 60.5"
          fill="none"
          className="stroke-slate-700"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (variant === 'avoid-dark') {
    return (
      <svg
        viewBox="0 0 120 120"
        className="h-full w-full"
        aria-hidden="true"
        role="presentation"
      >
        <rect width="120" height="120" rx="14" className="fill-slate-800" />
        {/* Harsh backlight / distracting flare */}
        <circle cx="24" cy="24" r="18" className="fill-amber-300/45" />
        <circle cx="24" cy="24" r="8" className="fill-amber-200/80" />
        <path
          d="M32 112 C35 89, 46 82, 62 82 C78 82, 89 89, 92 112 Z"
          className="fill-slate-950"
        />
        <circle cx="62" cy="54" r="18" className="fill-slate-950" />
        <path
          d="M44 54 C52 54, 62 42, 62 36"
          fill="none"
          className="stroke-amber-300/35"
          strokeWidth="2"
        />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 120 120"
      className="h-full w-full"
      aria-hidden="true"
      role="presentation"
    >
      <rect width="120" height="120" rx="14" className="fill-rose-50 dark:fill-slate-800" />
      {/* Secondary background person */}
      <circle cx="88" cy="54" r="12" className="fill-slate-400/75" />
      <path d="M70 112 C72 95, 80 88, 92 88 C102 88, 108 94, 110 112 Z" className="fill-slate-400/70" />
      {/* Off-center cropped main person wearing dark glasses */}
      <circle cx="38" cy="26" r="20" className="fill-amber-200 dark:fill-amber-300/85" />
      <path d="M10 112 C12 72, 22 56, 40 56 C58 56, 67 74, 69 112 Z" className="fill-slate-600" />
      <rect x="23" y="21" width="13" height="7" rx="2" className="fill-slate-900" />
      <rect x="40" y="21" width="13" height="7" rx="2" className="fill-slate-900" />
      <line x1="36" y1="24" x2="40" y2="24" className="stroke-slate-900" strokeWidth="2" />
    </svg>
  );
}

export function ProfilePhotoModal({
  isOpen,
  personal,
  onClose,
  onChangeAvatar,
  onUploadAvatarFile,
}: ProfilePhotoModalProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const stagedObjectUrlRef = useRef<string | null>(null);
  const selectionSeqRef = useRef(0);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [stagedPreviewUrl, setStagedPreviewUrl] = useState<string | null>(null);
  const [dimensionInfo, setDimensionInfo] = useState<PhotoDimensionAssessment | null>(null);
  const [showSafeZoneOverlay, setShowSafeZoneOverlay] = useState(true);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const revokeStagedUrl = () => {
    if (stagedObjectUrlRef.current) {
      URL.revokeObjectURL(stagedObjectUrlRef.current);
      stagedObjectUrlRef.current = null;
    }
  };

  const resetStaging = () => {
    selectionSeqRef.current += 1;
    revokeStagedUrl();
    setSelectedFile(null);
    setStagedPreviewUrl(null);
    setDimensionInfo(null);
    setErrorMsg(null);
    setIsDragging(false);
  };

  useEffect(() => {
    if (!isOpen) {
      resetStaging();
      setIsUploading(false);
      setShowSafeZoneOverlay(true);
    }
    return () => {
      revokeStagedUrl();
    };
  }, [isOpen]);

  const handleClose = () => {
    if (isUploading) return;
    resetStaging();
    onClose();
  };

  const handleSelectFile = (file: File) => {
    setErrorMsg(null);
    const validation = validateProfilePhotoFile({
      name: file.name,
      type: file.type,
      size: file.size,
    });
    if (!validation.valid) {
      setErrorMsg(validation.error ?? 'Unsupported profile photo.');
      return;
    }

    const nextSeq = selectionSeqRef.current + 1;
    selectionSeqRef.current = nextSeq;
    const nextUrl = URL.createObjectURL(file);

    const probe = new Image();
    probe.onload = () => {
      if (selectionSeqRef.current !== nextSeq) {
        URL.revokeObjectURL(nextUrl);
        return;
      }
      revokeStagedUrl();
      stagedObjectUrlRef.current = nextUrl;
      setSelectedFile(file);
      setStagedPreviewUrl(nextUrl);
      setDimensionInfo(evaluatePhotoDimensions(probe.naturalWidth, probe.naturalHeight));
    };
    probe.onerror = () => {
      URL.revokeObjectURL(nextUrl);
      if (selectionSeqRef.current !== nextSeq) return;
      setErrorMsg('The selected file could not be decoded as a valid PNG, JPG, or WEBP image.');
    };
    probe.src = nextUrl;
  };

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      handleSelectFile(file);
    }
    event.target.value = '';
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    if (isUploading) return;
    const file = event.dataTransfer.files?.[0];
    if (file) {
      handleSelectFile(file);
    }
  };

  const handleConfirmUpload = async () => {
    if (!selectedFile || isUploading) return;
    setErrorMsg(null);
    setIsUploading(true);
    try {
      if (onUploadAvatarFile) {
        await onUploadAvatarFile(selectedFile);
      } else if (onChangeAvatar) {
        const reader = new FileReader();
        const dataUrl = await new Promise<string>((resolve, reject) => {
          reader.onload = () => {
            if (typeof reader.result === 'string') resolve(reader.result);
            else reject(new Error('Could not read image data.'));
          };
          reader.onerror = () => reject(new Error('Failed to read selected photo.'));
          reader.readAsDataURL(selectedFile);
        });
        onChangeAvatar(dataUrl);
      }
      resetStaging();
      onClose();
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Failed to upload profile photo. Please verify the file and try again.'
      );
    } finally {
      setIsUploading(false);
    }
  };

  const initials =
    [personal.firstName?.[0], personal.lastName?.[0]].filter(Boolean).join('').toUpperCase() ||
    'ST';
  const activePreviewUrl = stagedPreviewUrl || (personal.avatarUrl ? personal.avatarUrl : null);
  const maxSizeLabel = formatFileSize(MAX_AVATAR_FILE_SIZE_BYTES);

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Profile Photo & Upload Guidelines"
      subtitle="Preview how your headshot renders across recruiter views and check photo guidelines before uploading."
      maxWidthClass="max-w-4xl"
      fullScreenMobile
      footer={
        <div className="flex flex-wrap items-center justify-between gap-2.5 w-full">
          <p className="text-[11px] text-slate-500">
            Formats: PNG, JPG, WEBP · Max {maxSizeLabel} · Visible to Placement Cell & Hiring Partners
          </p>
          <div className="flex items-center gap-2 ml-auto">
            <button
              type="button"
              onClick={handleClose}
              disabled={isUploading}
              className="inline-flex items-center justify-center min-h-[40px] rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs sm:text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60 transition-colors cursor-pointer"
            >
              <span>Cancel</span>
            </button>
            <PrimaryButton
              type="button"
              fullWidth={false}
              disabled={!selectedFile || isUploading}
              onClick={() => void handleConfirmUpload()}
              className="min-h-[40px] px-4 py-2 text-xs sm:text-sm"
            >
              {isUploading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Uploading Photo...</span>
                </>
              ) : (
                <>
                  <Upload className="h-4 w-4" aria-hidden="true" />
                  <span>Upload & Save Photo</span>
                </>
              )}
            </PrimaryButton>
          </div>
        </div>
      }
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6">
        {/* Left Column: File Picker + Live Preview Before Upload */}
        <div className="lg:col-span-5 space-y-4">
          <div
            onDragOver={(e) => {
              e.preventDefault();
              if (!isUploading) setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            className={`rounded-2xl border border-dashed p-4 sm:p-5 text-center transition-colors ${
              isDragging
                ? 'border-indigo-500 bg-indigo-50/70'
                : 'border-slate-300 bg-slate-50/70 hover:border-slate-400'
            }`}
          >
            <input
              ref={fileInputRef}
              id="profile-photo-upload-input"
              type="file"
              accept=".png,.jpg,.jpeg,.webp,image/png,image/jpeg,image/webp"
              onChange={handleInputChange}
              className="sr-only"
              aria-label="Choose profile photo file"
            />

            <div className="mx-auto inline-flex h-10 w-10 items-center justify-center rounded-xl border border-indigo-200/80 bg-indigo-50 text-indigo-600">
              <Camera className="h-5 w-5" aria-hidden="true" />
            </div>

            <p className="mt-2.5 text-sm font-semibold text-slate-900">
              {selectedFile
                ? 'Photo staged for upload'
                : activePreviewUrl
                  ? 'Replace your profile photo'
                  : 'Upload your profile photo'}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Drag & drop an image or browse · PNG, JPG, WEBP up to {maxSizeLabel}
            </p>

            <div className="mt-3.5 flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                disabled={isUploading}
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center justify-center gap-1.5 min-h-[38px] rounded-xl bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-60 transition-colors cursor-pointer"
              >
                <FileImage className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{selectedFile ? 'Choose Another' : 'Select Photo'}</span>
              </button>

              {selectedFile && !isUploading && (
                <button
                  type="button"
                  onClick={resetStaging}
                  className="inline-flex items-center justify-center gap-1 min-h-[38px] rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Discard</span>
                </button>
              )}
            </div>
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50/90 px-3.5 py-2.5 text-xs text-rose-900"
            >
              <AlertCircle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" aria-hidden="true" />
              <p className="font-medium leading-relaxed">{errorMsg}</p>
            </div>
          )}

          {/* Live Preview Card */}
          <div className="rounded-2xl border border-slate-200/90 bg-white p-4 space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-800">
                <Eye className="h-3.5 w-3.5 text-indigo-600" aria-hidden="true" />
                <span>Live Profile Preview</span>
              </div>
              <label className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-600 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={showSafeZoneOverlay}
                  onChange={(e) => setShowSafeZoneOverlay(e.target.checked)}
                  className="h-3.5 w-3.5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                />
                <span>Framing guide</span>
              </label>
            </div>

            {/* Square + Circular Crop Simulation */}
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 space-y-3">
              <div className="flex items-center gap-3.5">
                <div className="relative h-20 w-20 shrink-0 rounded-2xl overflow-hidden border border-slate-200 bg-white">
                  {activePreviewUrl ? (
                    <img
                      src={activePreviewUrl}
                      alt={personal.fullName || 'Profile photo preview'}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="h-full w-full bg-indigo-50 text-indigo-700 flex items-center justify-center font-display text-lg font-bold">
                      {initials}
                    </div>
                  )}
                  {showSafeZoneOverlay && (
                    <svg
                      viewBox="0 0 80 80"
                      className="pointer-events-none absolute inset-0 h-full w-full"
                      aria-hidden="true"
                    >
                      <circle
                        cx="40"
                        cy="40"
                        r="31"
                        fill="none"
                        stroke="rgba(79, 70, 229, 0.72)"
                        strokeWidth="1.25"
                        strokeDasharray="3 3"
                      />
                      <line
                        x1="40"
                        y1="6"
                        x2="40"
                        y2="74"
                        stroke="rgba(79, 70, 229, 0.25)"
                        strokeWidth="1"
                      />
                      <line
                        x1="6"
                        y1="34"
                        x2="74"
                        y2="34"
                        stroke="rgba(79, 70, 229, 0.25)"
                        strokeWidth="1"
                      />
                    </svg>
                  )}
                </div>

                <div className="min-w-0 flex-1 space-y-1">
                  <p className="font-display text-sm font-bold text-slate-900 truncate">
                    {personal.fullName || 'Student Profile'}
                  </p>
                  <p className="font-mono text-[11px] font-semibold text-indigo-700">
                    {personal.studentId}
                  </p>
                  <p className="text-xs text-slate-500 truncate">
                    {personal.preferredJobRole || personal.technoKraftCourse || 'Candidate'}
                  </p>
                  <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-semibold text-indigo-700">
                    <ScanFace className="h-3 w-3" aria-hidden="true" />
                    <span>{stagedPreviewUrl ? 'New Selection' : 'Current Photo'}</span>
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 border-t border-slate-200/80 pt-2.5 text-[11px] text-slate-600">
                <div className="flex items-center gap-2 min-w-0">
                  {activePreviewUrl ? (
                    <img
                      src={activePreviewUrl}
                      alt=""
                      aria-hidden="true"
                      className="h-9 w-9 rounded-full object-cover border border-slate-200 shrink-0"
                    />
                  ) : (
                    <span className="h-9 w-9 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 inline-flex items-center justify-center font-mono text-xs font-bold shrink-0">
                      {initials}
                    </span>
                  )}
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-800 truncate">Header & Application Badge</p>
                    <p className="text-[10px] text-slate-500 truncate">
                      Center-cropped circular thumbnail preview
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Selected File & Dimension Check Readout */}
            {selectedFile && dimensionInfo && (
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-1.5 rounded-xl border border-slate-200/80 bg-slate-50/70 px-3 py-2 text-[11px]">
                  <span className="font-medium text-slate-700 truncate max-w-[165px]">
                    {selectedFile.name}
                  </span>
                  <span className="font-mono text-slate-600 tabular-nums">
                    {formatFileSize(selectedFile.size)} · {dimensionInfo.summaryLabel}
                  </span>
                </div>

                {dimensionInfo.warnings.length === 0 ? (
                  <div className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50/80 px-3 py-2 text-[11px] text-emerald-900">
                    <CheckCircle2
                      className="h-3.5 w-3.5 text-emerald-600 shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span className="font-medium">
                      Meets CareerPath resolution and 1:1 square framing guidelines.
                    </span>
                  </div>
                ) : (
                  <div className="space-y-1.5 rounded-xl border border-amber-200 bg-amber-50/80 px-3 py-2 text-[11px] text-amber-900">
                    <div className="flex items-center gap-1.5 font-semibold">
                      <AlertTriangle className="h-3.5 w-3.5 text-amber-600 shrink-0" aria-hidden="true" />
                      <span>Framing / Quality Notice</span>
                    </div>
                    <ul className="space-y-0.5 pl-4 list-disc">
                      {dimensionInfo.warnings.map((warning) => (
                        <li key={warning}>{warning}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Visual Preview of Guidelines & Technical Rules */}
        <div className="lg:col-span-7 space-y-4">
          <div className="rounded-2xl border border-slate-200/90 bg-white p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h3 className="font-display text-sm sm:text-base font-bold text-slate-900 flex items-center gap-1.5">
                  <Sparkles className="h-4 w-4 text-indigo-600 shrink-0" aria-hidden="true" />
                  <span>Photo Guidelines Preview</span>
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Use a clear, professional headshot—placement coordinators share your profile preview directly with recruiters.
                </p>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full border border-indigo-200/80 bg-indigo-50 px-2.5 py-1 text-[11px] font-semibold text-indigo-700">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Recruiter Ready</span>
              </span>
            </div>

            {/* 4 Visual Example Cards (Do's & Don'ts) */}
            <div className="grid grid-cols-2 gap-3">
              {GUIDELINE_EXAMPLES.map((example) => (
                <div
                  key={example.id}
                  className={`rounded-xl border p-2.5 sm:p-3 space-y-2 transition-colors ${
                    example.recommended
                      ? 'border-emerald-200/90 bg-emerald-50/50'
                      : 'border-rose-200/80 bg-rose-50/50'
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    <div className="relative h-14 w-14 sm:h-16 sm:w-16 shrink-0">
                      <GuidelineExampleIllustration variant={example.id} />
                      <span
                        className={`absolute -bottom-1 -right-1 inline-flex h-5 w-5 items-center justify-center rounded-full border-2 border-white text-white shadow-xs ${
                          example.recommended ? 'bg-emerald-600' : 'bg-rose-600'
                        }`}
                      >
                        {example.recommended ? (
                          <Check className="h-3 w-3" aria-hidden="true" />
                        ) : (
                          <X className="h-3 w-3" aria-hidden="true" />
                        )}
                      </span>
                    </div>

                    <div className="min-w-0 flex-1 space-y-1">
                      <span
                        className={`inline-block rounded-md px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                          example.recommended
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {example.badgeLabel}
                      </span>
                      <p className="text-xs font-semibold text-slate-900 leading-snug">
                        {example.title}
                      </p>
                    </div>
                  </div>
                  <p className="text-[11px] text-slate-600 leading-relaxed">
                    {example.description}
                  </p>
                </div>
              ))}
            </div>

            {/* Technical & Composition Specifications */}
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 space-y-2.5">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-800">
                <Info className="h-3.5 w-3.5 text-indigo-600 shrink-0" aria-hidden="true" />
                <span>Technical & Placement Cell Requirements</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                <div className="rounded-lg border border-slate-200/80 bg-white px-2.5 py-2">
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                    Formats
                  </p>
                  <p className="font-mono text-xs font-semibold text-slate-900 mt-0.5">
                    PNG · JPG · WEBP
                  </p>
                </div>
                <div className="rounded-lg border border-slate-200/80 bg-white px-2.5 py-2">
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                    Max File Size
                  </p>
                  <p className="font-mono text-xs font-semibold text-slate-900 mt-0.5">
                    2 MB (2,048 KB)
                  </p>
                </div>
                <div className="rounded-lg border border-slate-200/80 bg-white px-2.5 py-2">
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                    Ideal Size
                  </p>
                  <p className="font-mono text-xs font-semibold text-slate-900 mt-0.5">
                    400 × 400 px (1:1)
                  </p>
                </div>
              </div>

              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5 text-[11px] text-slate-600 pt-1">
                <li className="flex items-start gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>Keep eyes level and centered in the dashed safe zone</span>
                </li>
                <li className="flex items-start gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>Wear neat formal or smart-casual interview attire</span>
                </li>
                <li className="flex items-start gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>No watermarks, college stamps, text overlays, or GIFs</span>
                </li>
                <li className="flex items-start gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>Avoid photos below 200 × 200 px that pixelate in PDF cards</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
}
