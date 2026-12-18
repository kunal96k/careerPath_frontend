import {
  Award,
  Briefcase,
  ExternalLink,
  FileText,
  FolderGit2,
  GraduationCap,
  Mail,
  MapPin,
  Phone,
  Sparkles,
} from 'lucide-react';
import type { AdminStudentRecord } from '../../../data/adminStudentsMockData';
import { getSafeExternalUrl } from '../../../utils/inputSecurity';

interface StudentProfileResumeSheetProps {
  student?: AdminStudentRecord;
  submittedSummary?: string;
  skillsSnapshot?: string[];
}

/**
 * Formatted full student profile resume sheet rendered inside both
 * SubmittedResumeModal and StudentResumePreviewModal.
 */
export function StudentProfileResumeSheet({
  student,
  submittedSummary,
  skillsSnapshot,
}: StudentProfileResumeSheetProps) {
  const fullLocation = student
    ? [
        student.address,
        student.city,
        student.state,
        student.pinCode,
        student.country,
      ]
        .map((s) => (s ?? '').trim())
        .filter(Boolean)
        .join(', ')
    : '';

  const objective = student?.careerObjective?.trim() || student?.resume?.summary?.trim() || '';
  const summaryText = (submittedSummary ?? '').trim();

  const hasCategorizedSkills =
    Boolean(student) &&
    (student!.skills.technical.length > 0 ||
      student!.skills.languages.length > 0 ||
      student!.skills.frameworksAndTools.length > 0 ||
      student!.skills.other.length > 0);

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 space-y-5 text-xs">
      {/* Header: Candidate Identity & Contact */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 border-b border-slate-200 pb-4">
        <div className="min-w-0 space-y-1">
          <h3 className="font-display text-lg font-bold text-slate-900">
            {student?.fullName ?? 'Candidate'}
          </h3>
          {(student?.course || student?.batch) && (
            <p className="text-xs font-medium text-slate-700">
              {[student?.course, student?.batch].filter(Boolean).join(' · ')}
            </p>
          )}
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600 pt-0.5">
            {student?.email && (
              <span className="inline-flex items-center gap-1">
                <Mail className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                {student.email}
                {student.alternateEmail ? ` (${student.alternateEmail})` : ''}
              </span>
            )}
            {student?.mobile && (
              <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                <Phone className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                {student.mobile}
                {student.alternateMobile ? ` / ${student.alternateMobile}` : ''}
              </span>
            )}
          </div>
          {fullLocation && (
            <p className="inline-flex items-start gap-1 text-xs text-slate-500">
              <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{fullLocation}</span>
            </p>
          )}
        </div>

        <div className="flex flex-col sm:items-end gap-1 shrink-0">
          {student?.studentId && (
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold text-slate-700">
              <FileText className="h-3.5 w-3.5 text-[#2563EB]" aria-hidden="true" />
              <span>{student.studentId}</span>
            </span>
          )}
          {(student?.preferredJobRole || student?.employmentPreference || student?.preferredJobLocation) && (
            <p className="text-[11px] text-slate-500 text-left sm:text-right">
              {[
                student.preferredJobRole,
                student.employmentPreference,
                student.preferredJobLocation,
              ]
                .filter(Boolean)
                .join(' · ')}
            </p>
          )}
        </div>
      </div>

      {/* Career Objective / Submitted Summary */}
      {(summaryText || objective) && (
        <section className="space-y-2">
          <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            {summaryText ? 'Career Objective & Submission Summary' : 'Profile Summary & Career Objective'}
          </h4>
          {summaryText && (
            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed whitespace-pre-line">
              {summaryText}
            </p>
          )}
          {objective && objective !== summaryText && (
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed whitespace-pre-line">
              {objective}
            </p>
          )}
        </section>
      )}

      {/* Skills Snapshot & Full Profile Skills */}
      {(hasCategorizedSkills || (skillsSnapshot && skillsSnapshot.length > 0)) && (
        <section className="space-y-2 border-t border-slate-100 pt-4">
          <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5 text-[#2563EB]" aria-hidden="true" />
            <span>Skills Profile</span>
          </h4>
          <div className="space-y-1.5 text-xs text-slate-700">
            {student && student.skills.technical.length > 0 && (
              <p>
                <strong className="text-slate-900">Core Technical:</strong>{' '}
                {student.skills.technical.join(', ')}
              </p>
            )}
            {student && student.skills.languages.length > 0 && (
              <p>
                <strong className="text-slate-900">Programming Languages:</strong>{' '}
                {student.skills.languages.join(', ')}
              </p>
            )}
            {student && student.skills.frameworksAndTools.length > 0 && (
              <p>
                <strong className="text-slate-900">Frameworks &amp; Tools:</strong>{' '}
                {student.skills.frameworksAndTools.join(', ')}
              </p>
            )}
            {student && student.skills.other.length > 0 && (
              <p>
                <strong className="text-slate-900">Other Skills:</strong>{' '}
                {student.skills.other.join(', ')}
              </p>
            )}
            {!hasCategorizedSkills && skillsSnapshot && skillsSnapshot.length > 0 && (
              <p className="font-medium text-slate-800">{skillsSnapshot.join(' · ')}</p>
            )}
          </div>
        </section>
      )}

      {/* Education */}
      {student && student.education.length > 0 && (
        <section className="space-y-2 border-t border-slate-100 pt-4">
          <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
            <GraduationCap className="h-3.5 w-3.5 text-[#2563EB]" aria-hidden="true" />
            <span>Academic Education</span>
          </h4>
          <div className="space-y-2">
            {student.education.map((edu) => (
              <div
                key={edu.id}
                className="flex flex-wrap items-baseline justify-between gap-2 text-xs"
              >
                <div>
                  <span className="font-semibold text-slate-900">{edu.qualification}</span>
                  {edu.institution && (
                    <span className="text-slate-600"> — {edu.institution}</span>
                  )}
                  {edu.university && (
                    <span className="text-slate-500"> ({edu.university})</span>
                  )}
                </div>
                <span className="font-mono text-slate-600 tabular-nums">
                  {[edu.passingYear, edu.score].filter(Boolean).join(' · ') || '—'}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Projects */}
      {student && student.projects.length > 0 && (
        <section className="space-y-2 border-t border-slate-100 pt-4">
          <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
            <FolderGit2 className="h-3.5 w-3.5 text-[#2563EB]" aria-hidden="true" />
            <span>Projects</span>
          </h4>
          <div className="space-y-3">
            {student.projects.map((proj) => {
              const safeLive = getSafeExternalUrl(proj.liveUrl);
              const safeRepo = getSafeExternalUrl(proj.repoUrl);
              return (
                <div key={proj.id} className="space-y-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-semibold text-slate-900">
                      {proj.title}{' '}
                      {proj.technologies.length > 0 && (
                        <span className="font-normal text-slate-500">
                          ({proj.technologies.join(', ')})
                        </span>
                      )}
                    </p>
                    <div className="flex items-center gap-2.5 text-[11px]">
                      {safeLive && (
                        <a
                          href={safeLive}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[#2563EB] hover:underline"
                        >
                          <span>Live</span>
                          <ExternalLink className="h-3 w-3" aria-hidden="true" />
                        </a>
                      )}
                      {safeRepo && (
                        <a
                          href={safeRepo}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[#2563EB] hover:underline"
                        >
                          <span>GitHub</span>
                          <ExternalLink className="h-3 w-3" aria-hidden="true" />
                        </a>
                      )}
                    </div>
                  </div>
                  {proj.description && (
                    <p className="text-slate-600 leading-relaxed whitespace-pre-line">
                      {proj.description}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Experience & Internships */}
      {student && student.experience.length > 0 && (
        <section className="space-y-2 border-t border-slate-100 pt-4">
          <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
            <Briefcase className="h-3.5 w-3.5 text-[#2563EB]" aria-hidden="true" />
            <span>Experience &amp; Internships</span>
          </h4>
          <div className="space-y-2.5">
            {student.experience.map((ex) => (
              <div key={ex.id} className="space-y-0.5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="font-semibold text-slate-900">
                    {ex.role} — <span className="font-medium text-slate-700">{ex.company}</span>
                  </p>
                  <span className="font-mono text-[11px] text-slate-500">
                    {[ex.type, ex.duration].filter(Boolean).join(' · ')}
                  </span>
                </div>
                {ex.description && (
                  <p className="text-slate-600 leading-relaxed whitespace-pre-line">
                    {ex.description}
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Certifications */}
      {student && student.certifications.length > 0 && (
        <section className="space-y-2 border-t border-slate-100 pt-4">
          <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
            <Award className="h-3.5 w-3.5 text-[#2563EB]" aria-hidden="true" />
            <span>Certifications</span>
          </h4>
          <div className="space-y-1.5">
            {student.certifications.map((cert) => (
              <div
                key={cert.id}
                className="flex flex-wrap items-baseline justify-between gap-2 text-xs"
              >
                <span className="text-slate-800">
                  <strong>{cert.name}</strong>
                  {cert.organization ? ` — ${cert.organization}` : ''}
                </span>
                {cert.issueDate && (
                  <span className="font-mono text-slate-500 tabular-nums">{cert.issueDate}</span>
                )}
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
