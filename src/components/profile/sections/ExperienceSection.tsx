import { useState } from 'react';
import { Briefcase, Edit3, MapPin, Plus, Trash2 } from 'lucide-react';
import type { ProfileExperience } from '../../../data/studentProfileMockData';
import { formatMonthYear } from '../../../utils/profileHelpers';
import { DeleteConfirmationModal } from '../modals/DeleteConfirmationModal';
import { ExperienceModal } from '../modals/ExperienceModal';

interface ExperienceSectionProps {
  experiences: ProfileExperience[];
  onAdd: (record: Omit<ProfileExperience, 'id'>) => void;
  onUpdate: (id: string, record: Omit<ProfileExperience, 'id'>) => void;
  onDelete: (id: string) => void;
}

export function ExperienceSection({
  experiences,
  onAdd,
  onUpdate,
  onDelete,
}: ExperienceSectionProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<ProfileExperience | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ProfileExperience | null>(null);

  const openAdd = () => {
    setEditingRecord(null);
    setModalOpen(true);
  };

  return (
    <section
      id="section-experience"
      aria-label="Experience and internships"
      className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)] space-y-5 scroll-mt-24"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0">
          <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-indigo-200/80 bg-indigo-50 text-indigo-600">
            <Briefcase className="h-4.5 w-4.5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h3 className="font-display text-base sm:text-lg font-bold text-slate-900">
              Experience &amp; Internships
            </h3>
            <p className="text-xs sm:text-sm text-slate-500">
              Optional for freshers — add internships, part-time roles, or freelance work if applicable.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-1.5 min-h-[38px] rounded-xl border border-indigo-200 bg-indigo-50/70 px-3.5 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100/70 transition-colors cursor-pointer whitespace-nowrap"
        >
          <Plus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Add Experience</span>
        </button>
      </div>

      {experiences.length > 0 ? (
        <ol className="relative space-y-5 pl-6 before:absolute before:left-[9px] before:top-2 before:bottom-2 before:w-px before:bg-slate-200">
          {experiences.map((exp) => (
            <li key={exp.id} data-testid={`experience-item-${exp.id}`} className="relative">
              <span
                aria-hidden="true"
                className="absolute -left-6 top-1.5 flex h-5 w-5 items-center justify-center rounded-full border-2 border-indigo-600 bg-white"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-indigo-600" />
              </span>

              <div className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-4 space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold text-indigo-700">
                      {exp.employmentType}
                      {exp.currentlyWorking ? ' · Currently Working' : ''}
                    </p>
                    <h4 className="mt-0.5 font-display text-sm sm:text-[15px] font-bold text-slate-900 leading-snug">
                      {exp.designation}
                    </h4>
                    <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-600">
                      <span className="font-semibold text-slate-800">{exp.organization}</span>
                      <span aria-hidden="true" className="text-slate-300">
                        ·
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3 w-3 text-slate-400" aria-hidden="true" />
                        {exp.location}
                      </span>
                      <span aria-hidden="true" className="text-slate-300">
                        ·
                      </span>
                      <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                        {formatMonthYear(exp.startDate)} –{' '}
                        {exp.currentlyWorking ? 'Present' : formatMonthYear(exp.endDate)}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingRecord(exp);
                        setModalOpen(true);
                      }}
                      aria-label={`Edit ${exp.designation} at ${exp.organization}`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-white hover:text-indigo-600 transition-colors cursor-pointer"
                    >
                      <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(exp)}
                      aria-label={`Delete ${exp.designation} at ${exp.organization}`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-rose-50 hover:text-rose-600 transition-colors cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {exp.description}
                </p>

                {exp.responsibilities.length > 0 && (
                  <ul className="space-y-1 text-xs text-slate-600 list-disc pl-4">
                    {exp.responsibilities.map((item) => (
                      <li key={item} className="leading-relaxed">
                        {item}
                      </li>
                    ))}
                  </ul>
                )}

                {exp.technologies.length > 0 && (
                  <p className="pt-1 text-xs text-slate-500">
                    <span className="font-semibold text-slate-700">Technologies:</span>{' '}
                    {exp.technologies.join(' · ')}
                  </p>
                )}
              </div>
            </li>
          ))}
        </ol>
      ) : (
        <div className="rounded-xl border border-slate-200/80 bg-slate-50/50 px-5 py-7 text-center">
          <p className="text-sm font-semibold text-slate-800">
            No work or internship experience added
          </p>
          <p className="mt-1 text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
            This section is optional for freshers and does not reduce your profile completion score.
            Add internships or freelance projects anytime.
          </p>
          <button
            type="button"
            onClick={openAdd}
            className="mt-3.5 inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Add Experience</span>
          </button>
        </div>
      )}

      <ExperienceModal
        isOpen={modalOpen}
        editingRecord={editingRecord}
        onSave={(data) => {
          if (editingRecord) onUpdate(editingRecord.id, data);
          else onAdd(data);
        }}
        onClose={() => setModalOpen(false)}
      />

      <DeleteConfirmationModal
        isOpen={Boolean(deleteTarget)}
        title="Delete Experience Entry?"
        itemName={
          deleteTarget ? `${deleteTarget.designation} at ${deleteTarget.organization}` : ''
        }
        onConfirm={() => {
          if (deleteTarget) onDelete(deleteTarget.id);
          setDeleteTarget(null);
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </section>
  );
}
