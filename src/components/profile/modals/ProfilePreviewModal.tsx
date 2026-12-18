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
  ShieldCheck,
} from 'lucide-react';
import {
  SKILL_CATEGORIES,
  type StudentProfileData,
} from '../../../data/studentProfileMockData';
import { getSafeExternalUrl } from '../../../utils/inputSecurity';
import { formatDisplayDate, formatMonthYear } from '../../../utils/profileHelpers';
import { Modal } from '../../common/Modal';
import { PrimaryButton } from '../../common/PrimaryButton';

interface ProfilePreviewModalProps {
  isOpen: boolean;
  profile: StudentProfileData;
  completionPercentage: number;
  onClose: () => void;
}

export function ProfilePreviewModal({
  isOpen,
  profile,
  completionPercentage,
  onClose,
}: ProfilePreviewModalProps) {
  const { personal, education, skills, projects, certifications, achievements, experiences, resume } =
    profile;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Candidate Profile Preview"
      subtitle="Read-only view of how placement coordinators and recruiters see your profile."
      maxWidthClass="max-w-3xl"
      fullScreenMobile
      footer={
        <PrimaryButton
          type="button"
          fullWidth={false}
          onClick={onClose}
          className="w-full sm:w-auto"
        >
          Close Preview
        </PrimaryButton>
      }
    >
      <div className="space-y-6">
        {/* Candidate Banner */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-4 pb-5 border-b border-slate-200/80">
          {personal.avatarUrl?.trim() ? (
            <img
              src={personal.avatarUrl}
              alt={personal.fullName}
              className="h-18 w-18 rounded-2xl object-cover border border-slate-200 shrink-0"
            />
          ) : (
            <span
              aria-hidden="true"
              className="h-18 w-18 rounded-2xl bg-indigo-50 text-indigo-700 border border-indigo-200/80 inline-flex items-center justify-center font-mono text-xl font-bold shrink-0"
            >
              {(personal.firstName?.[0] || personal.fullName?.[0] || 'S').toUpperCase()}
              {(personal.lastName?.[0] || '').toUpperCase()}
            </span>
          )}
          <div className="min-w-0 flex-1 space-y-1.5">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
              <h3 className="font-display text-xl font-bold text-slate-900">{personal.fullName}</h3>
              <span className="font-mono text-xs font-semibold text-indigo-700">
                {personal.studentId}
              </span>
              <span aria-hidden="true" className="text-slate-300">
                ·
              </span>
              <span className="font-mono text-xs text-slate-500 tabular-nums">
                {completionPercentage}% Complete
              </span>
            </div>

            <p className="text-sm font-medium text-slate-700">
              {personal.isExistingTechnoKraftStudent
                ? `${personal.preferredJobRole} · ${personal.technoKraftCourse || personal.trainingCourse} (${personal.batch})`
                : `${personal.preferredJobRole} · ${personal.employmentPreference}`}
            </p>
            {personal.isExistingTechnoKraftStudent && personal.technoKraftCompletionDate && (
              <p className="text-xs text-slate-500">
                TechnoKraft Course Completed:{' '}
                <span className="font-mono font-medium text-slate-700">
                  {formatDisplayDate(personal.technoKraftCompletionDate)}
                </span>
              </p>
            )}

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
              <span className="inline-flex items-center gap-1">
                <Mail className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                {personal.registeredEmail}
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
              </span>
              <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                <Phone className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                {personal.primaryMobile}
              </span>
              {(personal.city || personal.state) && (
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                  {[personal.city, personal.state].filter(Boolean).join(', ')}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Career Objective */}
        <section className="space-y-1.5">
          <h4 className="text-xs font-semibold text-slate-500">Career Objective</h4>
          <p className="text-sm text-slate-700 leading-relaxed">{personal.careerObjective}</p>
          <p className="text-xs text-slate-500 pt-1">
            Preferred Locations: <span className="font-medium text-slate-700">{personal.preferredJobLocation}</span> ·{' '}
            Employment Type: <span className="font-medium text-slate-700">{personal.employmentPreference}</span>
          </p>
        </section>

        {/* Education */}
        <section className="space-y-2.5 pt-4 border-t border-slate-100">
          <h4 className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500">
            <GraduationCap className="h-4 w-4 text-indigo-600" aria-hidden="true" />
            Education
          </h4>
          {education.length > 0 ? (
            <div className="space-y-3">
              {education.map((edu) => (
                <div key={edu.id} className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      {edu.degreeName} — {edu.specialization}
                    </p>
                    <p className="text-xs text-slate-600">
                      {edu.collegeName} · {edu.universityBoard}
                    </p>
                  </div>
                  <div className="font-mono text-xs text-slate-600 sm:text-right tabular-nums shrink-0">
                    {edu.startYear} – {edu.passingYear} · <span className="font-semibold text-slate-900">{edu.score}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-500">No education records listed.</p>
          )}
        </section>

        {/* Skills */}
        <section className="space-y-2.5 pt-4 border-t border-slate-100">
          <h4 className="text-xs font-semibold text-slate-500">Skills &amp; Competencies</h4>
          <div className="space-y-2">
            {SKILL_CATEGORIES.map((category) => {
              const items = skills.filter((s) => s.category === category);
              if (items.length === 0) return null;
              return (
                <div key={category} className="text-xs leading-relaxed">
                  <span className="font-semibold text-slate-800">{category}: </span>
                  <span className="text-slate-600">
                    {items.map((item) => `${item.name} (${item.proficiency})`).join(' · ')}
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        {/* Projects */}
        <section className="space-y-2.5 pt-4 border-t border-slate-100">
          <h4 className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500">
            <FolderGit2 className="h-4 w-4 text-indigo-600" aria-hidden="true" />
            Projects
          </h4>
          {projects.length > 0 ? (
            <div className="space-y-3.5">
              {projects.map((proj) => (
                <div key={proj.id} className="space-y-1">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p className="text-sm font-semibold text-slate-900">{proj.title}</p>
                    <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                      {proj.projectType} · {formatMonthYear(proj.startDate)} – {formatMonthYear(proj.endDate)}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">{proj.description}</p>
                  <p className="text-xs text-slate-500">
                    <span className="font-medium text-slate-700">Tech:</span> {proj.technologies.join(' · ')}
                  </p>
                  {(() => {
                    const safeGithub = getSafeExternalUrl(proj.githubUrl);
                    const safeLive = getSafeExternalUrl(proj.projectUrl);
                    if (!safeGithub && !safeLive) return null;
                    return (
                      <div className="flex flex-wrap items-center gap-3 pt-0.5 text-xs">
                        {safeGithub && (
                          <a
                            href={safeGithub}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 font-medium text-indigo-600 hover:underline"
                          >
                            GitHub <ExternalLink className="h-3 w-3" aria-hidden="true" />
                          </a>
                        )}
                        {safeLive && (
                          <a
                            href={safeLive}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 font-medium text-indigo-600 hover:underline"
                          >
                            Live Demo <ExternalLink className="h-3 w-3" aria-hidden="true" />
                          </a>
                        )}
                      </div>
                    );
                  })()}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-500">No projects listed.</p>
          )}
        </section>

        {/* Experience */}
        {experiences.length > 0 && (
          <section className="space-y-2.5 pt-4 border-t border-slate-100">
            <h4 className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500">
              <Briefcase className="h-4 w-4 text-indigo-600" aria-hidden="true" />
              Experience &amp; Internships
            </h4>
            <div className="space-y-3.5">
              {experiences.map((exp) => (
                <div key={exp.id} className="space-y-1">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p className="text-sm font-semibold text-slate-900">
                      {exp.designation} · {exp.organization}
                    </p>
                    <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                      {formatMonthYear(exp.startDate)} –{' '}
                      {exp.currentlyWorking ? 'Present' : formatMonthYear(exp.endDate)}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500">
                    {exp.employmentType} · {exp.location}
                  </p>
                  <p className="text-xs text-slate-600 leading-relaxed">{exp.description}</p>
                  {exp.responsibilities.length > 0 && (
                    <ul className="list-disc pl-4 space-y-0.5 text-xs text-slate-600">
                      {exp.responsibilities.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Certifications & Achievements */}
        {(certifications.length > 0 || achievements.length > 0) && (
          <section className="space-y-2.5 pt-4 border-t border-slate-100">
            <h4 className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500">
              <Award className="h-4 w-4 text-indigo-600" aria-hidden="true" />
              Certifications &amp; Achievements
            </h4>
            <div className="space-y-2">
              {certifications.map((cert) => (
                <div
                  key={cert.id}
                  className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1 text-xs"
                >
                  <p className="font-semibold text-slate-900">
                    {cert.name}{' '}
                    <span className="font-normal text-slate-600">· {cert.issuingOrganization}</span>
                  </p>
                  <span className="font-mono text-[11px] text-slate-500 tabular-nums shrink-0">
                    Issued {formatMonthYear(cert.issueDate)}
                  </span>
                </div>
              ))}
              {achievements.map((ach) => (
                <div key={ach.id} className="text-xs pt-1">
                  <p className="font-semibold text-slate-900">
                    {ach.title}{' '}
                    <span className="font-mono font-normal text-slate-500">
                      · {formatMonthYear(ach.date)}
                    </span>
                  </p>
                  <p className="text-slate-600 mt-0.5">{ach.description}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Resume */}
        <section className="space-y-2 pt-4 border-t border-slate-100">
          <h4 className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500">
            <FileText className="h-4 w-4 text-indigo-600" aria-hidden="true" />
            Resume on File
          </h4>
          {resume ? (
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div>
                <p className="font-semibold text-slate-900">{resume.fileName}</p>
                <p className="text-slate-500 font-mono tabular-nums mt-0.5">
                  {resume.fileFormat} · {resume.fileSize} · Uploaded {resume.uploadedAt}
                </p>
              </div>
            </div>
          ) : (
            <p className="text-xs text-amber-700">No resume uploaded yet.</p>
          )}
        </section>
      </div>
    </Modal>
  );
}
