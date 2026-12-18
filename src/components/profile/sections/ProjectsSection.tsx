import { useState } from 'react';
import { Edit3, ExternalLink, Eye, FolderGit2, Github, Plus, Trash2 } from 'lucide-react';
import type { ProfileProject } from '../../../data/studentProfileMockData';
import { getSafeExternalUrl } from '../../../utils/inputSecurity';
import { formatMonthYear } from '../../../utils/profileHelpers';
import { Modal } from '../../common/Modal';
import { PrimaryButton } from '../../common/PrimaryButton';
import { DeleteConfirmationModal } from '../modals/DeleteConfirmationModal';
import { ProjectModal } from '../modals/ProjectModal';

interface ProjectsSectionProps {
  projects: ProfileProject[];
  onAdd: (record: Omit<ProfileProject, 'id'>) => void;
  onUpdate: (id: string, record: Omit<ProfileProject, 'id'>) => void;
  onDelete: (id: string) => void;
}

export function ProjectsSection({
  projects,
  onAdd,
  onUpdate,
  onDelete,
}: ProjectsSectionProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<ProfileProject | null>(null);
  const [viewingProject, setViewingProject] = useState<ProfileProject | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ProfileProject | null>(null);

  const openAdd = () => {
    setEditingRecord(null);
    setModalOpen(true);
  };

  const openEdit = (record: ProfileProject) => {
    setEditingRecord(record);
    setModalOpen(true);
  };

  return (
    <section
      id="section-projects"
      aria-label="Projects section"
      className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)] space-y-5 scroll-mt-24"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0">
          <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-indigo-200/80 bg-indigo-50 text-indigo-600">
            <FolderGit2 className="h-4.5 w-4.5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h3 className="font-display text-base sm:text-lg font-bold text-slate-900">
              Projects
            </h3>
            <p className="text-xs sm:text-sm text-slate-500">
              Showcase hands-on engineering builds, tech stacks, and code repositories.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-1.5 min-h-[38px] rounded-xl border border-indigo-200 bg-indigo-50/70 px-3.5 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100/70 transition-colors cursor-pointer whitespace-nowrap"
        >
          <Plus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Add Project</span>
        </button>
      </div>

      {projects.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {projects.map((proj) => (
            <article
              key={proj.id}
              data-testid={`project-card-${proj.id}`}
              className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-4 flex flex-col justify-between gap-3.5"
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-mono text-[11px] text-slate-500 tabular-nums">
                      {proj.projectType} · {formatMonthYear(proj.startDate)} –{' '}
                      {formatMonthYear(proj.endDate)}
                    </p>
                    <h4 className="mt-0.5 font-display text-sm sm:text-[15px] font-bold text-slate-900 leading-snug break-words">
                      {proj.title}
                    </h4>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => openEdit(proj)}
                      aria-label={`Edit ${proj.title}`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-white hover:text-indigo-600 transition-colors cursor-pointer"
                    >
                      <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(proj)}
                      aria-label={`Delete ${proj.title}`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-rose-50 hover:text-rose-600 transition-colors cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                <p className="text-xs text-slate-600 leading-relaxed line-clamp-3">
                  {proj.description}
                </p>

                <p className="text-xs text-slate-600 pt-0.5">
                  <span className="font-semibold text-slate-800">Tech:</span>{' '}
                  {proj.technologies.join(' · ')}
                </p>
              </div>

              <div className="pt-2.5 border-t border-slate-200/70 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-3 text-xs">
                  {(() => {
                    const safeGithub = getSafeExternalUrl(proj.githubUrl);
                    return safeGithub ? (
                      <a
                        href={safeGithub}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-medium text-slate-700 hover:text-indigo-700 transition-colors"
                      >
                        <Github className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>GitHub</span>
                      </a>
                    ) : null;
                  })()}
                  {(() => {
                    const safeLive = getSafeExternalUrl(proj.projectUrl);
                    return safeLive ? (
                      <a
                        href={safeLive}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-medium text-indigo-700 hover:underline"
                      >
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Live Demo</span>
                      </a>
                    ) : null;
                  })()}
                </div>

                <button
                  type="button"
                  onClick={() => setViewingProject(proj)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-700 hover:text-indigo-800 cursor-pointer whitespace-nowrap"
                >
                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>View Details</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/50 px-5 py-8 text-center">
          <p className="text-sm font-semibold text-slate-800">No projects showcased yet</p>
          <p className="mt-1 text-xs text-slate-500">
            Add capstone or personal projects so recruiters can evaluate your practical skills.
          </p>
          <button
            type="button"
            onClick={openAdd}
            className="mt-3.5 inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700 transition-colors cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Add First Project</span>
          </button>
        </div>
      )}

      {/* View Project Details Modal */}
      <Modal
        isOpen={Boolean(viewingProject)}
        onClose={() => setViewingProject(null)}
        title={viewingProject?.title ?? 'Project Details'}
        subtitle={
          viewingProject
            ? `${viewingProject.projectType} Project · ${formatMonthYear(viewingProject.startDate)} – ${formatMonthYear(viewingProject.endDate)}`
            : undefined
        }
        maxWidthClass="max-w-xl"
        fullScreenMobile
        footer={
          <PrimaryButton
            type="button"
            fullWidth={false}
            onClick={() => setViewingProject(null)}
            className="w-full sm:w-auto"
          >
            Close
          </PrimaryButton>
        }
      >
        {viewingProject && (
          <div className="space-y-4">
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 space-y-1.5">
              <p className="text-xs font-semibold text-slate-500">Project Overview</p>
              <p className="text-sm text-slate-700 leading-relaxed">
                {viewingProject.description}
              </p>
            </div>

            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-slate-500">Technologies Used</p>
              <p className="text-sm font-medium text-slate-900">
                {viewingProject.technologies.join(' · ')}
              </p>
            </div>

            {viewingProject.imageLabel && (
              <div className="rounded-xl border border-slate-200/80 bg-white px-4 py-3 text-xs text-slate-600">
                Attached Cover: <span className="font-mono font-medium text-slate-800">{viewingProject.imageLabel}</span>
              </div>
            )}

            {(() => {
              const safeGithub = getSafeExternalUrl(viewingProject.githubUrl);
              const safeLive = getSafeExternalUrl(viewingProject.projectUrl);
              if (!safeGithub && !safeLive) return null;
              return (
                <div className="flex flex-wrap items-center gap-2.5 pt-2">
                  {safeGithub && (
                    <a
                      href={safeGithub}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 min-h-[38px] rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
                    >
                      <Github className="h-4 w-4" aria-hidden="true" />
                      <span>Open GitHub Repository</span>
                    </a>
                  )}
                  {safeLive && (
                    <a
                      href={safeLive}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 min-h-[38px] rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700 transition-colors"
                    >
                      <ExternalLink className="h-4 w-4" aria-hidden="true" />
                      <span>Visit Live Demo</span>
                    </a>
                  )}
                </div>
              );
            })()}
          </div>
        )}
      </Modal>

      <ProjectModal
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
        title="Delete Project?"
        itemName={deleteTarget?.title ?? ''}
        onConfirm={() => {
          if (deleteTarget) onDelete(deleteTarget.id);
          setDeleteTarget(null);
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </section>
  );
}
