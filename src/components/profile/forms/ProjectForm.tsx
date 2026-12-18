import React, { useState } from 'react';
import { Upload } from 'lucide-react';
import type { ProfileProject, ProjectType } from '../../../data/studentProfileMockData';
import {
  getSafeExternalUrl,
  LINE_LIMITS,
  sanitizePlainText,
  WORD_LIMITS,
} from '../../../utils/inputSecurity';
import { validateProjectRecord } from '../../../utils/profileHelpers';
import { AutoResizeTextarea } from '../../common/AutoResizeTextarea';

interface ProjectFormProps {
  formId: string;
  initialValue?: ProfileProject | null;
  onSubmit: (data: Omit<ProfileProject, 'id'>) => void;
}

const INPUT_CLASS =
  'w-full min-h-[42px] rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/20';
const LABEL_CLASS = 'block text-xs font-semibold text-slate-700 mb-1.5';

export function ProjectForm({ formId, initialValue, onSubmit }: ProjectFormProps) {
  const [title, setTitle] = useState(initialValue?.title ?? '');
  const [description, setDescription] = useState(initialValue?.description ?? '');
  const [techInput, setTechInput] = useState(initialValue?.technologies.join(', ') ?? '');
  const [projectType, setProjectType] = useState<ProjectType>(
    initialValue?.projectType ?? 'Personal'
  );
  const [startDate, setStartDate] = useState(initialValue?.startDate ?? '');
  const [endDate, setEndDate] = useState(initialValue?.endDate ?? '');
  const [projectUrl, setProjectUrl] = useState(initialValue?.projectUrl ?? '');
  const [githubUrl, setGithubUrl] = useState(initialValue?.githubUrl ?? '');
  const [imageLabel, setImageLabel] = useState(initialValue?.imageLabel ?? '');

  const [errors, setErrors] = useState<Partial<Record<keyof Omit<ProfileProject, 'id'>, string>>>(
    {}
  );

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const technologies = techInput
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);

    const payload: Omit<ProfileProject, 'id'> = {
      title: title.trim(),
      description: description.trim(),
      technologies,
      projectType,
      startDate: startDate.trim(),
      endDate: endDate.trim() || 'Present',
      projectUrl: projectUrl.trim() || undefined,
      githubUrl: githubUrl.trim() || undefined,
      imageLabel: imageLabel.trim() || undefined,
    };

    const validationErrors = validateProjectRecord(payload);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    onSubmit({
      ...payload,
      title: sanitizePlainText(payload.title),
      description: sanitizePlainText(payload.description, { multiline: true }),
      technologies: payload.technologies.map((item) => sanitizePlainText(item)).filter(Boolean),
      projectUrl: getSafeExternalUrl(payload.projectUrl),
      githubUrl: getSafeExternalUrl(payload.githubUrl),
      imageLabel: payload.imageLabel ? sanitizePlainText(payload.imageLabel) : undefined,
    });
  };

  return (
    <form id={formId} onSubmit={handleSubmit} noValidate className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <div className="sm:col-span-2">
          <label htmlFor="proj-title" className={LABEL_CLASS}>
            Project Title *
          </label>
          <input
            id="proj-title"
            type="text"
            maxLength={100}
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (errors.title) setErrors((prev) => ({ ...prev, title: undefined }));
            }}
            placeholder="e.g., Smart Attendance Portal"
            className={INPUT_CLASS}
          />
          {errors.title && (
            <p className="mt-1 text-xs text-rose-600" role="alert">
              {errors.title}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="proj-type" className={LABEL_CLASS}>
            Project Type *
          </label>
          <select
            id="proj-type"
            value={projectType}
            onChange={(e) => setProjectType(e.target.value as ProjectType)}
            className={INPUT_CLASS}
          >
            <option value="Capstone">Capstone</option>
            <option value="Academic">Academic</option>
            <option value="Personal">Personal</option>
            <option value="Internship">Internship</option>
          </select>
        </div>
      </div>

      <AutoResizeTextarea
        id="proj-desc"
        label="Project Description"
        requiredMark
        minRows={4}
        maxWords={WORD_LIMITS.projectDescription}
        maxLines={LINE_LIMITS.projectDescription}
        value={description}
        onValueChange={(val) => {
          setDescription(val);
          if (errors.description) setErrors((prev) => ({ ...prev, description: undefined }));
        }}
        placeholder="Describe what you built, your role, and the impact or technical highlights..."
        error={errors.description}
      />

      <AutoResizeTextarea
        id="proj-tech"
        label="Technologies Used"
        requiredMark
        optionalLabel="comma-separated"
        minRows={2}
        maxWords={WORD_LIMITS.technologies}
        maxLines={LINE_LIMITS.technologies}
        value={techInput}
        onValueChange={(val) => {
          setTechInput(val);
          if (errors.technologies) setErrors((prev) => ({ ...prev, technologies: undefined }));
        }}
        placeholder="Java, Spring Boot, React, PostgreSQL"
        error={errors.technologies}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div>
          <label htmlFor="proj-start" className={LABEL_CLASS}>
            Start Date *
          </label>
          <input
            id="proj-start"
            type="month"
            value={startDate}
            onChange={(e) => {
              setStartDate(e.target.value);
              if (errors.startDate) setErrors((prev) => ({ ...prev, startDate: undefined }));
            }}
            className={`${INPUT_CLASS} font-mono`}
          />
          {errors.startDate && (
            <p className="mt-1 text-xs text-rose-600" role="alert">
              {errors.startDate}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="proj-end" className={LABEL_CLASS}>
            End Date (leave empty if ongoing)
          </label>
          <input
            id="proj-end"
            type="month"
            value={endDate === 'Present' ? '' : endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className={`${INPUT_CLASS} font-mono`}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div>
          <label htmlFor="proj-github" className={LABEL_CLASS}>
            GitHub Repository URL (Optional)
          </label>
          <input
            id="proj-github"
            type="url"
            maxLength={250}
            value={githubUrl}
            onChange={(e) => {
              setGithubUrl(e.target.value);
              if (errors.githubUrl) setErrors((prev) => ({ ...prev, githubUrl: undefined }));
            }}
            placeholder="https://github.com/username/repo"
            className={INPUT_CLASS}
          />
          {errors.githubUrl && (
            <p className="mt-1 text-xs text-rose-600" role="alert">
              {errors.githubUrl}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="proj-url" className={LABEL_CLASS}>
            Live Demo URL (Optional)
          </label>
          <input
            id="proj-url"
            type="url"
            maxLength={250}
            value={projectUrl}
            onChange={(e) => {
              setProjectUrl(e.target.value);
              if (errors.projectUrl) setErrors((prev) => ({ ...prev, projectUrl: undefined }));
            }}
            placeholder="https://your-project-demo.app"
            className={INPUT_CLASS}
          />
          {errors.projectUrl && (
            <p className="mt-1 text-xs text-rose-600" role="alert">
              {errors.projectUrl}
            </p>
          )}
        </div>
      </div>

      <div>
        <label htmlFor="proj-image-upload" className={LABEL_CLASS}>
          Project Screenshot / Cover (Optional)
        </label>
        <div className="flex items-center justify-between gap-3 rounded-xl border border-dashed border-slate-300 bg-slate-50/70 px-3.5 py-2.5">
          <span className="text-xs text-slate-600 truncate">
            {imageLabel || 'No image attached (PNG or JPG)'}
          </span>
          <label
            htmlFor="proj-image-upload"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer shrink-0"
          >
            <Upload className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
            <span>Attach</span>
          </label>
          <input
            id="proj-image-upload"
            type="file"
            accept="image/*"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) setImageLabel(sanitizePlainText(file.name));
            }}
            className="sr-only"
          />
        </div>
      </div>
    </form>
  );
}
