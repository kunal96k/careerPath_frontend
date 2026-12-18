import { Award, Briefcase, Code2, FolderGit2 } from 'lucide-react';
import type { StudentProfessionalInfo } from '../../data/studentMockData';

interface ProfessionalInformationProps {
  professional: StudentProfessionalInfo;
}

export function ProfessionalInformation({ professional }: ProfessionalInformationProps) {
  return (
    <section
      aria-label="Professional information"
      className="space-y-4 pt-5 border-t border-slate-100"
    >
      <h3 className="font-display text-sm font-bold text-slate-900">
        Professional Information
      </h3>

      <div className="space-y-3.5">
        {/* Technical & Soft Skills (clean unboxed lists) */}
        <div className="space-y-1">
          <p className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
            <Code2 className="h-3.5 w-3.5 text-indigo-600" aria-hidden="true" />
            <span>Technical Skills</span>
          </p>
          <p className="text-sm font-medium text-slate-800 leading-relaxed">
            {professional.technicalSkills.join(' · ')}
          </p>
        </div>

        <div className="space-y-1">
          <p className="text-xs font-medium text-slate-500">Soft Skills</p>
          <p className="text-sm text-slate-700 leading-relaxed">
            {professional.softSkills.join(' · ')}
          </p>
        </div>

        {/* Certifications */}
        <div className="space-y-2 pt-1">
          <p className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
            <Award className="h-3.5 w-3.5 text-indigo-600" aria-hidden="true" />
            <span>Certifications</span>
          </p>
          <ul className="divide-y divide-slate-100 border-t border-b border-slate-100">
            {professional.certifications.map((cert) => (
              <li
                key={cert.id}
                className="py-2 flex items-baseline justify-between gap-3 text-xs"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-slate-900">{cert.title}</p>
                  <p className="text-slate-500">{cert.issuer}</p>
                </div>
                <span className="font-mono tabular-nums text-slate-500 shrink-0">
                  {cert.year}
                </span>
              </li>
            ))}
          </ul>
        </div>

        {/* Projects */}
        <div className="space-y-2 pt-1">
          <p className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
            <FolderGit2 className="h-3.5 w-3.5 text-indigo-600" aria-hidden="true" />
            <span>Projects</span>
          </p>
          <ul className="space-y-2.5">
            {professional.projects.map((proj) => (
              <li key={proj.id} className="space-y-0.5">
                <p className="text-sm font-semibold text-slate-900">{proj.title}</p>
                <p className="text-xs font-medium text-indigo-700">{proj.techStack}</p>
                <p className="text-xs text-slate-600 leading-relaxed">{proj.summary}</p>
              </li>
            ))}
          </ul>
        </div>

        {/* Internship & Work Experience */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          <div className="space-y-1">
            <p className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
              <Briefcase className="h-3.5 w-3.5 text-indigo-600" aria-hidden="true" />
              <span>Internship Experience</span>
            </p>
            <p className="text-sm font-semibold text-slate-900">
              {professional.internshipExperience.role}
            </p>
            <p className="text-xs text-slate-500">
              {professional.internshipExperience.organization} ·{' '}
              <span className="font-mono tabular-nums">
                {professional.internshipExperience.duration}
              </span>
            </p>
            <p className="text-xs text-slate-600 leading-relaxed">
              {professional.internshipExperience.summary}
            </p>
          </div>

          <div className="space-y-1">
            <p className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
              <Briefcase className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
              <span>Work Experience</span>
            </p>
            <p className="text-sm font-semibold text-slate-900">
              {professional.workExperience.role}
            </p>
            <p className="text-xs text-slate-500">
              {professional.workExperience.organization} ·{' '}
              <span className="font-mono tabular-nums">
                {professional.workExperience.duration}
              </span>
            </p>
            <p className="text-xs text-slate-600 leading-relaxed">
              {professional.workExperience.summary}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
