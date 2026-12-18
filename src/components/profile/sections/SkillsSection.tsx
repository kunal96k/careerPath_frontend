import React, { useMemo, useState } from 'react';
import { Code2, Plus, Search, X } from 'lucide-react';
import {
  SKILL_CATEGORIES,
  SKILL_PROFICIENCIES,
  SUGGESTED_SKILLS_BY_CATEGORY,
  type ProfileSkill,
  type SkillCategory,
  type SkillProficiency,
} from '../../../data/studentProfileMockData';
import { sanitizePlainText, validateSafeTextField } from '../../../utils/inputSecurity';

interface SkillsSectionProps {
  skills: ProfileSkill[];
  onAddSkill: (name: string, category: SkillCategory, proficiency: SkillProficiency) => boolean;
  onUpdateProficiency: (id: string, proficiency: SkillProficiency) => void;
  onRemoveSkill: (id: string) => void;
}

const PROFICIENCY_STYLE: Record<SkillProficiency, string> = {
  Beginner: 'text-slate-600 bg-slate-100',
  Intermediate: 'text-blue-700 bg-blue-50',
  Advanced: 'text-indigo-700 bg-indigo-50',
};

const NEXT_PROFICIENCY: Record<SkillProficiency, SkillProficiency> = {
  Beginner: 'Intermediate',
  Intermediate: 'Advanced',
  Advanced: 'Beginner',
};

export function SkillsSection({
  skills,
  onAddSkill,
  onUpdateProficiency,
  onRemoveSkill,
}: SkillsSectionProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [newSkillName, setNewSkillName] = useState('');
  const [newCategory, setNewCategory] = useState<SkillCategory>('Programming Languages');
  const [newProficiency, setNewProficiency] = useState<SkillProficiency>('Intermediate');
  const [formError, setFormError] = useState<string | null>(null);

  const filteredSkills = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return skills;
    return skills.filter(
      (s) => s.name.toLowerCase().includes(q) || s.category.toLowerCase().includes(q)
    );
  }, [skills, searchQuery]);

  const handleAddSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const skillError = validateSafeTextField(newSkillName, {
      label: 'Skill name',
      required: true,
      maxLength: 40,
      maxWords: 5,
    });
    if (skillError) {
      setFormError(skillError);
      return;
    }
    const cleanName = sanitizePlainText(newSkillName);
    const alreadyExists = skills.some(
      (s) => s.name.toLowerCase() === cleanName.toLowerCase() && s.category === newCategory
    );
    if (alreadyExists) {
      setFormError(`"${cleanName}" is already listed under ${newCategory}.`);
      return;
    }
    onAddSkill(cleanName, newCategory, newProficiency);
    setNewSkillName('');
    setFormError(null);
  };

  const quickSuggestions = useMemo(() => {
    const existing = new Set(skills.map((s) => s.name.toLowerCase()));
    return SUGGESTED_SKILLS_BY_CATEGORY[newCategory].filter(
      (name) => !existing.has(name.toLowerCase())
    );
  }, [skills, newCategory]);

  return (
    <section
      id="section-skills"
      aria-label="Technical and professional skills"
      className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)] space-y-5 scroll-mt-24"
    >
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0">
          <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-indigo-200/80 bg-indigo-50 text-indigo-600">
            <Code2 className="h-4.5 w-4.5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h3 className="font-display text-base sm:text-lg font-bold text-slate-900">
              Technical &amp; Professional Skills
            </h3>
            <p className="text-xs sm:text-sm text-slate-500">
              Add skills you genuinely use. Select any proficiency label to adjust its level.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            setShowAddForm((prev) => !prev);
            setFormError(null);
          }}
          className="inline-flex items-center gap-1.5 min-h-[38px] rounded-xl border border-indigo-200 bg-indigo-50/70 px-3.5 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100/70 transition-colors cursor-pointer whitespace-nowrap"
        >
          <Plus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{showAddForm ? 'Close Form' : 'Add Skill'}</span>
        </button>
      </div>

      {/* Add Skill Inline Form */}
      {showAddForm && (
        <form
          onSubmit={handleAddSubmit}
          className="rounded-xl border border-indigo-200/80 bg-indigo-50/35 p-4 space-y-3"
        >
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
            <div className="sm:col-span-4">
              <label htmlFor="skill-name-input" className="block text-xs font-semibold text-slate-700 mb-1">
                Skill Name
              </label>
              <input
                id="skill-name-input"
                type="text"
                maxLength={40}
                value={newSkillName}
                onChange={(e) => {
                  setNewSkillName(e.target.value);
                  if (formError) setFormError(null);
                }}
                placeholder="e.g., Spring Security, Kubernetes"
                className="w-full min-h-[40px] rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            <div className="sm:col-span-4">
              <label htmlFor="skill-category-select" className="block text-xs font-semibold text-slate-700 mb-1">
                Category
              </label>
              <select
                id="skill-category-select"
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value as SkillCategory)}
                className="w-full min-h-[40px] rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              >
                {SKILL_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="skill-proficiency-select" className="block text-xs font-semibold text-slate-700 mb-1">
                Proficiency
              </label>
              <select
                id="skill-proficiency-select"
                value={newProficiency}
                onChange={(e) => setNewProficiency(e.target.value as SkillProficiency)}
                className="w-full min-h-[40px] rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              >
                {SKILL_PROFICIENCIES.map((level) => (
                  <option key={level} value={level}>
                    {level}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2 flex items-end">
              <button
                type="submit"
                className="w-full min-h-[40px] rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700 transition-colors cursor-pointer whitespace-nowrap"
              >
                Add Skill
              </button>
            </div>
          </div>

          {formError && (
            <p className="text-xs text-rose-600 font-medium" role="alert">
              {formError}
            </p>
          )}

          {quickSuggestions.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              <span className="text-[11px] font-medium text-slate-500 mr-1">
                Suggestions for {newCategory}:
              </span>
              {quickSuggestions.map((suggested) => (
                <button
                  key={suggested}
                  type="button"
                  onClick={() => onAddSkill(suggested, newCategory, newProficiency)}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:border-indigo-300 hover:text-indigo-700 transition-colors cursor-pointer"
                >
                  <Plus className="h-3 w-3 text-slate-400" aria-hidden="true" />
                  <span>{suggested}</span>
                </button>
              ))}
            </div>
          )}
        </form>
      )}

      {/* Search Skills Input */}
      <div className="relative">
        <label htmlFor="skills-search-input" className="sr-only">
          Search skills
        </label>
        <Search
          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400"
          aria-hidden="true"
        />
        <input
          id="skills-search-input"
          type="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search skills by name or category..."
          className="w-full min-h-[40px] rounded-xl border border-slate-200 bg-slate-50/60 pl-10 pr-9 py-1.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            aria-label="Clear skill search"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 inline-flex h-6 w-6 items-center justify-center rounded-md text-slate-400 hover:bg-slate-200/70 hover:text-slate-700 cursor-pointer"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Categorized Skills Grid */}
      <div className="space-y-4">
        {SKILL_CATEGORIES.map((category) => {
          const categorySkills = filteredSkills.filter((s) => s.category === category);
          if (searchQuery.trim() && categorySkills.length === 0) return null;

          return (
            <div key={category} className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <h4 className="text-xs font-semibold text-slate-600">{category}</h4>
                <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                  {categorySkills.length}
                </span>
              </div>

              {categorySkills.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {categorySkills.map((skill) => (
                    <div
                      key={skill.id}
                      data-testid={`skill-chip-${skill.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200/90 bg-white pl-3 pr-1.5 py-1.5 text-xs shadow-[0_1px_1px_rgba(15,23,42,0.02)]"
                    >
                      <span className="font-semibold text-slate-800">{skill.name}</span>
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateProficiency(skill.id, NEXT_PROFICIENCY[skill.proficiency])
                        }
                        title={`Change proficiency for ${skill.name} (currently ${skill.proficiency})`}
                        aria-label={`Change proficiency for ${skill.name}, currently ${skill.proficiency}`}
                        className={`rounded-md px-1.5 py-0.5 text-[10px] font-semibold transition-colors cursor-pointer ${PROFICIENCY_STYLE[skill.proficiency]}`}
                      >
                        {skill.proficiency}
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemoveSkill(skill.id)}
                        aria-label={`Remove ${skill.name}`}
                        className="inline-flex h-5 w-5 items-center justify-center rounded-md text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-colors cursor-pointer"
                      >
                        <X className="h-3 w-3" aria-hidden="true" />
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-400">No skills added in this category yet.</p>
              )}
            </div>
          );
        })}

        {filteredSkills.length === 0 && searchQuery.trim() && (
          <p className="text-xs text-slate-500 text-center py-4">
            No skills matched &ldquo;{searchQuery}&rdquo;.
          </p>
        )}
      </div>
    </section>
  );
}
