import { Award, Building2, Calendar, GraduationCap, Landmark } from 'lucide-react';
import type { StudentEducationInfo } from '../../data/studentMockData';

interface EducationInformationProps {
  education: StudentEducationInfo;
}

export function EducationInformation({ education }: EducationInformationProps) {
  const rows = [
    { label: 'Qualification', value: education.qualification, icon: GraduationCap },
    { label: 'College / Institute', value: education.college, icon: Building2 },
    { label: 'University', value: education.university, icon: Landmark },
    { label: 'Passing Year', value: education.passingYear, icon: Calendar, mono: true },
    { label: 'Percentage / CGPA', value: education.score, icon: Award, mono: true },
  ];

  return (
    <section aria-label="Education information" className="space-y-3.5 pt-5 border-t border-slate-100">
      <h3 className="font-display text-sm font-bold text-slate-900">
        Education Information
      </h3>

      <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 text-xs">
        {rows.map((row) => {
          const Icon = row.icon;
          return (
            <div key={row.label} className="space-y-0.5 min-w-0">
              <dt className="flex items-center gap-1.5 text-slate-500 font-medium">
                <Icon className="h-3.5 w-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                <span>{row.label}</span>
              </dt>
              <dd
                className={`text-slate-900 font-medium text-sm leading-snug ${
                  row.mono ? 'font-mono tabular-nums text-[13px]' : ''
                }`}
              >
                {row.value}
              </dd>
            </div>
          );
        })}
      </dl>
    </section>
  );
}
