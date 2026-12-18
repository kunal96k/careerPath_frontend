import { useState } from 'react';
import { Edit3, GraduationCap, Plus, Trash2 } from 'lucide-react';
import type { EducationRecord } from '../../../data/studentProfileMockData';
import { DeleteConfirmationModal } from '../modals/DeleteConfirmationModal';
import { EducationModal } from '../modals/EducationModal';

interface EducationSectionProps {
  records: EducationRecord[];
  onAdd: (record: Omit<EducationRecord, 'id'>) => void;
  onUpdate: (id: string, record: Omit<EducationRecord, 'id'>) => void;
  onDelete: (id: string) => void;
}

export function EducationSection({
  records,
  onAdd,
  onUpdate,
  onDelete,
}: EducationSectionProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<EducationRecord | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<EducationRecord | null>(null);

  const openAdd = () => {
    setEditingRecord(null);
    setModalOpen(true);
  };

  const openEdit = (record: EducationRecord) => {
    setEditingRecord(record);
    setModalOpen(true);
  };

  const handleSave = (data: Omit<EducationRecord, 'id'>) => {
    if (editingRecord) {
      onUpdate(editingRecord.id, data);
    } else {
      onAdd(data);
    }
  };

  return (
    <section
      id="section-education"
      aria-label="Education information"
      className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)] space-y-5 scroll-mt-24"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0">
          <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-indigo-200/80 bg-indigo-50 text-indigo-600">
            <GraduationCap className="h-4.5 w-4.5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h3 className="font-display text-base sm:text-lg font-bold text-slate-900">
              Education
            </h3>
            <p className="text-xs sm:text-sm text-slate-500">
              Academic qualifications, institutions, passing years, and grades.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-1.5 min-h-[38px] rounded-xl border border-indigo-200 bg-indigo-50/70 px-3.5 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100/70 transition-colors cursor-pointer whitespace-nowrap"
        >
          <Plus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Add Education</span>
        </button>
      </div>

      {records.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {records.map((item) => (
            <article
              key={item.id}
              data-testid={`education-card-${item.id}`}
              className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-4 flex flex-col justify-between gap-3"
            >
              <div className="space-y-1.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold text-indigo-700">
                      {item.qualification} · {item.status}
                    </p>
                    <h4 className="mt-0.5 font-display text-sm sm:text-[15px] font-bold text-slate-900 leading-snug break-words">
                      {item.degreeName}
                    </h4>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => openEdit(item)}
                      aria-label={`Edit ${item.degreeName}`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-white hover:text-indigo-600 transition-colors cursor-pointer"
                    >
                      <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(item)}
                      aria-label={`Delete ${item.degreeName}`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-rose-50 hover:text-rose-600 transition-colors cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                <p className="text-xs text-slate-600">{item.specialization}</p>
                <p className="text-xs font-medium text-slate-800">{item.collegeName}</p>
                <p className="text-xs text-slate-500">{item.universityBoard}</p>
              </div>

              <div className="pt-2.5 border-t border-slate-200/70 flex items-center justify-between gap-2 font-mono text-xs tabular-nums">
                <span className="text-slate-500">
                  {item.startYear} – {item.passingYear}
                </span>
                <span className="font-semibold text-slate-900">{item.score}</span>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/50 px-5 py-8 text-center">
          <p className="text-sm font-semibold text-slate-800">No education records added yet</p>
          <p className="mt-1 text-xs text-slate-500">
            Add your degree, college, and CGPA to help recruiters verify academic eligibility.
          </p>
          <button
            type="button"
            onClick={openAdd}
            className="mt-3.5 inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700 transition-colors cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Add First Education</span>
          </button>
        </div>
      )}

      <EducationModal
        isOpen={modalOpen}
        editingRecord={editingRecord}
        onSave={handleSave}
        onClose={() => setModalOpen(false)}
      />

      <DeleteConfirmationModal
        isOpen={Boolean(deleteTarget)}
        title="Delete Education Record?"
        itemName={deleteTarget?.degreeName ?? ''}
        onConfirm={() => {
          if (deleteTarget) onDelete(deleteTarget.id);
          setDeleteTarget(null);
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </section>
  );
}
