import { useState } from 'react';
import {
  BellRing,
  Check,
  CheckCircle2,
  Copy,
  Download,
  FileCheck2,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { Modal } from './Modal';
import { PrimaryButton } from './PrimaryButton';

interface AppDownloadModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const APP_LINK = 'https://careerpath.tts.net.in/download';

const MOBILE_HIGHLIGHTS = [
  {
    icon: BellRing,
    title: 'Instant Interview Alerts',
    description: 'Never miss an interview slot, shortlist, or offer deadline.',
  },
  {
    icon: Zap,
    title: 'One-Tap Drive Apply',
    description: 'Apply to eligible TechnoKraft campus drives in seconds.',
  },
  {
    icon: FileCheck2,
    title: 'Live Application Tracker',
    description: 'Monitor every ATS stage and HR remark on the go.',
  },
  {
    icon: ShieldCheck,
    title: 'Verified Student Access',
    description: 'Secure TechnoKraft student portal with offline resume access.',
  },
];

export function AppDownloadModal({ isOpen, onClose }: AppDownloadModalProps) {
  const [downloadStatus, setDownloadStatus] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const handleDownloadAndroid = () => {
    setDownloadStatus(
      'Preparing CareerPath by TechnoKraft Android package (CareerPath-v1.0.0.apk · 14.2 MB)...'
    );
  };

  const handleCopyLink = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(APP_LINK);
      }
    } catch {
      // Clipboard API may be unavailable in restricted iframe contexts
    }
    setCopied(true);
    setDownloadStatus('App download link copied to clipboard.');
    window.setTimeout(() => setCopied(false), 2500);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Download CareerPath App"
      subtitle="CareerPath by TechnoKraft — stay connected with campus drives anywhere"
      maxWidthClass="max-w-lg"
      fullScreenMobile
      footer={
        <PrimaryButton
          type="button"
          variant="secondary"
          fullWidth={false}
          onClick={onClose}
          className="w-full sm:w-auto"
        >
          Close
        </PrimaryButton>
      }
    >
      <div className="space-y-5">
        {/* Brand Hero Banner */}
        <div className="rounded-2xl border border-indigo-200/80 bg-gradient-to-br from-indigo-50/80 via-white to-slate-50 p-4 flex items-center gap-3.5">
          <BrandLogo
            sizeClass="h-14 w-14"
            radiusClass="rounded-2xl"
            alt="CareerPath by TechnoKraft logo"
          />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
              <h3 className="font-display text-base font-bold text-slate-900">
                CareerPath by TechnoKraft
              </h3>
              <span className="font-mono text-[11px] font-semibold text-indigo-700">v1.0.0</span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed mt-0.5">
              Official Student Career &amp; Placement mobile app operated by{' '}
              <span className="font-semibold text-slate-800">TechnoKraft</span>.
            </p>
          </div>
        </div>

        {/* Status Feedback */}
        {downloadStatus && (
          <div
            role="status"
            aria-live="polite"
            className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-800"
          >
            <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
            <span className="leading-relaxed">{downloadStatus}</span>
          </div>
        )}

        {/* Android Download Action */}
        <div className="space-y-2.5">
          <p className="text-xs font-semibold text-slate-700">Download for Android</p>

          <button
            type="button"
            onClick={handleDownloadAndroid}
            className="w-full flex items-center justify-between gap-3 rounded-xl border border-indigo-200/90 bg-white p-3.5 text-left hover:border-indigo-300 hover:bg-indigo-50/40 transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-3 min-w-0">
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-xs">
                <Download className="h-4.5 w-4.5" aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-bold text-slate-900">Android App</span>
                <span className="block text-[11px] text-slate-500">
                  APK · Android 9.0+ · 14.2 MB
                </span>
              </span>
            </span>
            <span className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white shrink-0">
              Download APK
            </span>
          </button>
        </div>

        {/* Highlights Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1 border-t border-slate-100">
          {MOBILE_HIGHLIGHTS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="flex items-start gap-2.5 rounded-xl bg-slate-50/70 p-3"
              >
                <Icon className="h-4 w-4 text-indigo-600 shrink-0 mt-0.5" aria-hidden="true" />
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-slate-900">{item.title}</p>
                  <p className="text-[11px] text-slate-500 leading-snug mt-0.5">
                    {item.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Shareable Link Copy */}
        <div className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-3 flex items-center justify-between gap-2.5">
          <div className="min-w-0">
            <p className="text-[11px] font-medium text-slate-500">Direct Portal App Link</p>
            <p className="font-mono text-xs text-slate-800 truncate">{APP_LINK}</p>
          </div>
          <button
            type="button"
            onClick={handleCopyLink}
            className="inline-flex items-center gap-1.5 min-h-[36px] shrink-0 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                <span className="text-emerald-700">Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                <span>Copy</span>
              </>
            )}
          </button>
        </div>
      </div>
    </Modal>
  );
}
