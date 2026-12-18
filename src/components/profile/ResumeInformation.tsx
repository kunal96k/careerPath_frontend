import { useState } from 'react';
import { CheckCircle2, Download, Eye, EyeOff, FileText } from 'lucide-react';
import type { StudentFullProfile } from '../../data/studentMockData';

interface ResumeInformationProps {
  profile: StudentFullProfile;
}

export function ResumeInformation({ profile }: ResumeInformationProps) {
  const [showPreview, setShowPreview] = useState(false);
  const [downloadedNotice, setDownloadedNotice] = useState(false);

  const handleDownload = () => {
    const content = [
      `${profile.personal.fullName} (${profile.personal.studentId})`,
      `${profile.personal.email} | ${profile.personal.mobile}`,
      profile.personal.address,
      '',
      'EDUCATION',
      `${profile.education.qualification} — ${profile.education.college} (${profile.education.passingYear})`,
      `Score: ${profile.education.score}`,
      '',
      'TECHNICAL SKILLS',
      profile.professional.technicalSkills.join(', '),
      '',
      'EXPERIENCE',
      `${profile.professional.internshipExperience.role} at ${profile.professional.internshipExperience.organization} (${profile.professional.internshipExperience.duration})`,
      profile.professional.internshipExperience.summary,
    ].join('\n');

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = profile.resume.fileName.replace(/\.pdf$/i, '.txt');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setDownloadedNotice(true);
    window.setTimeout(() => setDownloadedNotice(false), 3000);
  };

  return (
    <section
      aria-label="Resume information"
      className="space-y-3.5 pt-5 border-t border-slate-100"
    >
      <h3 className="font-display text-sm font-bold text-slate-900">
        Resume Information
      </h3>

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-xl bg-slate-50 border border-slate-200/80 p-3.5">
        <div className="flex items-start gap-3 min-w-0">
          <span
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-100"
            aria-hidden="true"
          >
            <FileText className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-slate-900 truncate">
              {profile.resume.fileName}
            </p>
            <p className="text-xs text-slate-500 font-mono tabular-nums">
              Uploaded {profile.resume.uploadedAt} · {profile.resume.fileSize}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setShowPreview((prev) => !prev)}
            className="inline-flex items-center justify-center gap-1.5 min-h-[38px] rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            {showPreview ? (
              <>
                <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Hide Preview</span>
              </>
            ) : (
              <>
                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Resume Preview</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center justify-center gap-1.5 min-h-[38px] rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 transition-colors cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Download Resume</span>
          </button>
        </div>
      </div>

      {downloadedNotice && (
        <p role="status" className="flex items-center gap-1.5 text-xs font-medium text-emerald-700">
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Resume summary downloaded to your device.</span>
        </p>
      )}

      {showPreview && (
        <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-2.5 text-xs">
          <div className="flex items-baseline justify-between gap-2 border-b border-slate-100 pb-2">
            <div>
              <p className="font-display text-sm font-bold text-slate-900">
                {profile.personal.fullName}
              </p>
              <p className="text-slate-600">{profile.resume.headline}</p>
            </div>
            <span className="font-mono tabular-nums text-[11px] text-slate-400">
              Preview
            </span>
          </div>
          <p className="text-slate-600 leading-relaxed">{profile.resume.summary}</p>
          <p className="text-slate-700">
            <span className="font-semibold">Core Stack:</span>{' '}
            {profile.professional.technicalSkills.join(' · ')}
          </p>
        </div>
      )}
    </section>
  );
}
