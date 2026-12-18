import { useEffect, useState } from 'react';
import { Download, ShieldCheck } from 'lucide-react';
import { useAdminStudents } from '../../../context/AdminStudentsContext';
import type { AdminStudentRecord } from '../../../data/adminStudentsMockData';
import { formatFileSize, formatIsoDateDisplay } from '../../../utils/adminStudentsHelpers';
import { Modal } from '../../common/Modal';
import { PrimaryButton } from '../../common/PrimaryButton';
import { StudentProfileResumeSheet } from './StudentProfileResumeSheet';
import { downloadTextFile } from './StudentSharedComponents';

export function buildResumeDownloadContent(student: AdminStudentRecord): string {
  const lines = [
    `CAREERPATH BY TECHNOKRAFT — STUDENT RESUME`,
    `==================================================`,
    `Name: ${student.fullName}`,
    `Student ID: ${student.studentId}`,
    `Email: ${student.email} | Mobile: ${student.mobile}`,
    `Location: ${student.city}, ${student.state}, ${student.country}`,
    `Course: ${student.course} (${student.batch})`,
    ``,
    `SUMMARY`,
    student.resume?.summary ?? 'TechnoKraft Placement Candidate',
    ``,
    `EDUCATION`,
    ...student.education.map(
      (e) => `- ${e.qualification}, ${e.institution} (${e.university}) · ${e.passingYear} · ${e.score}`
    ),
    ``,
    `SKILLS`,
    `- Technical: ${student.skills.technical.join(', ') || 'N/A'}`,
    `- Languages: ${student.skills.languages.join(', ') || 'N/A'}`,
    `- Frameworks & Tools: ${student.skills.frameworksAndTools.join(', ') || 'N/A'}`,
    ``,
    `PROJECTS`,
    ...(student.projects.length > 0
      ? student.projects.map(
          (p) => `- ${p.title} [${p.technologies.join(', ')}]: ${p.description}`
        )
      : ['- No projects listed yet']),
    ``,
    `EXPERIENCE`,
    ...(student.experience.length > 0
      ? student.experience.map(
          (ex) => `- ${ex.role} at ${ex.company} (${ex.duration}): ${ex.description}`
        )
      : ['- Fresher / Academic Capstone Track']),
  ];
  return lines.join('\n');
}

export function StudentResumePreviewModal({
  student,
  onClose,
  onDownloaded,
}: {
  student: AdminStudentRecord | null;
  onClose: () => void;
  onDownloaded?: (fileName: string) => void;
}) {
  const { downloadStudentResume, fetchResumePreviewUrl } = useAdminStudents();
  const [activeTab, setActiveTab] = useState<'profile' | 'pdf'>('pdf');
  const [previewObjectUrl, setPreviewObjectUrl] = useState<string | null>(null);

  useEffect(() => {
    let activeUrl: string | null = null;
    let cancelled = false;
    setActiveTab(student?.resume?.fileType === 'PDF' ? 'pdf' : 'profile');
    if (student?.resume?.fileType === 'PDF') {
      void fetchResumePreviewUrl(student)
        .then((url) => {
          if (cancelled) {
            if (url) URL.revokeObjectURL(url);
            return;
          }
          activeUrl = url;
          setPreviewObjectUrl(url);
        })
        .catch(() => {
          if (!cancelled) setPreviewObjectUrl(null);
        });
    } else {
      setPreviewObjectUrl(null);
    }
    return () => {
      cancelled = true;
      if (activeUrl) URL.revokeObjectURL(activeUrl);
    };
  }, [student, fetchResumePreviewUrl]);

  if (!student || !student.resume) return null;

  const resume = student.resume;
  const handleDownload = () => {
    void downloadStudentResume(student)
      .then(() => onDownloaded?.(resume.fileName))
      .catch(() => {
        downloadTextFile(
          resume.fileName,
          buildResumeDownloadContent(student),
          'application/octet-stream'
        );
        onDownloaded?.(resume.fileName);
      });
  };

  return (
    <Modal
      isOpen={Boolean(student)}
      onClose={onClose}
      title="Resume Preview"
      subtitle={`${resume.fileName} · ${resume.fileType} · ${formatFileSize(resume.fileSizeKb)} · v${resume.version}`}
      maxWidthClass="max-w-3xl"
      fullScreenMobile
      footer={
        <div className="w-full flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-2.5">
          <span className="text-[11px] text-slate-500">
            Updated {formatIsoDateDisplay(resume.lastUpdated)} by {resume.uploadedBy}
          </span>
          <div className="flex items-center gap-2">
            <PrimaryButton
              type="button"
              variant="secondary"
              fullWidth={false}
              onClick={onClose}
              className="min-h-[40px]"
            >
              Close
            </PrimaryButton>
            <PrimaryButton
              type="button"
              variant="brand"
              fullWidth={false}
              leftIcon={<Download className="h-4 w-4" />}
              onClick={handleDownload}
              className="min-h-[40px]"
            >
              Download Resume
            </PrimaryButton>
          </div>
        </div>
      }
    >
      <div className="space-y-4">
        {resume.usedInApplicationsCount > 0 && (
          <div className="flex items-start gap-2.5 rounded-xl border border-indigo-200/80 bg-indigo-50/70 px-3.5 py-2.5 text-xs text-indigo-900">
            <ShieldCheck className="h-4 w-4 text-indigo-600 shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              This version is attached to{' '}
              <strong>{resume.usedInApplicationsCount} submitted job application(s)</strong>. Any
              future replacement archives this copy automatically in Resume History.
            </span>
          </div>
        )}

        {previewObjectUrl && (
          <div
            role="tablist"
            aria-label="Resume preview view"
            className="flex items-center gap-1 border-b border-slate-200 pb-px text-xs"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'pdf'}
              onClick={() => setActiveTab('pdf')}
              className={`px-3.5 py-2 font-semibold border-b-2 transition-colors cursor-pointer ${
                activeTab === 'pdf'
                  ? 'border-[#2563EB] text-[#2563EB]'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              Uploaded Resume File ({resume.fileType})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'profile'}
              onClick={() => setActiveTab('profile')}
              className={`px-3.5 py-2 font-semibold border-b-2 transition-colors cursor-pointer ${
                activeTab === 'profile'
                  ? 'border-[#2563EB] text-[#2563EB]'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              Full Profile Resume Data
            </button>
          </div>
        )}

        {activeTab === 'pdf' && previewObjectUrl ? (
          <iframe
            src={previewObjectUrl}
            title={`Resume preview for ${student.fullName}`}
            className="w-full h-[460px] rounded-xl border border-slate-200 bg-slate-50"
          />
        ) : (
          <StudentProfileResumeSheet student={student} />
        )}
      </div>
    </Modal>
  );
}
