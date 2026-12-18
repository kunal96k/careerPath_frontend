import type {
  DeadlineOption,
  EducationOption,
  ExperienceLevel,
  JobListing,
  JobSortOption,
  JobType,
  SalaryBand,
  WorkMode,
} from '../data/jobsMockData';

export interface JobFilterState {
  jobTypes: JobType[];
  workModes: WorkMode[];
  location: string;
  experienceLevel: ExperienceLevel | '';
  salaryBand: SalaryBand | '';
  skill: string;
  education: EducationOption | '';
  deadline: DeadlineOption;
}

export const INITIAL_JOB_FILTERS: JobFilterState = {
  jobTypes: [],
  workModes: [],
  location: '',
  experienceLevel: '',
  salaryBand: '',
  skill: '',
  education: '',
  deadline: 'All',
};

export function countActiveFilters(filters: JobFilterState): number {
  let count = 0;
  count += filters.jobTypes.length;
  count += filters.workModes.length;
  if (filters.location) count += 1;
  if (filters.experienceLevel) count += 1;
  if (filters.salaryBand) count += 1;
  if (filters.skill) count += 1;
  if (filters.education) count += 1;
  if (filters.deadline !== 'All') count += 1;
  return count;
}

export function matchesSearchQuery(job: JobListing, rawQuery: string): boolean {
  const query = rawQuery.trim().toLowerCase();
  if (!query) return true;

  const haystack = [
    job.designation,
    job.company,
    job.location,
    job.employmentType,
    job.workMode,
    ...job.skills,
  ]
    .join(' ')
    .toLowerCase();

  return haystack.includes(query);
}

export function filterAndSortJobs(
  jobs: JobListing[],
  searchQuery: string,
  filters: JobFilterState,
  sortBy: JobSortOption
): JobListing[] {
  const filtered = jobs.filter((job) => {
    if (!matchesSearchQuery(job, searchQuery)) return false;

    if (filters.jobTypes.length > 0 && !filters.jobTypes.includes(job.employmentType)) {
      return false;
    }

    if (filters.workModes.length > 0 && !filters.workModes.includes(job.workMode)) {
      return false;
    }

    if (filters.location && job.location !== filters.location) {
      return false;
    }

    if (filters.experienceLevel && job.experienceRequired !== filters.experienceLevel) {
      return false;
    }

    if (filters.salaryBand && job.salaryBand !== filters.salaryBand) {
      return false;
    }

    if (
      filters.skill &&
      !job.skills.some((s) => s.toLowerCase() === filters.skill.toLowerCase())
    ) {
      return false;
    }

    if (filters.education && !job.educationRequired.includes(filters.education)) {
      return false;
    }

    if (filters.deadline === 'Open Only' && !job.isOpen) {
      return false;
    }
    if (
      filters.deadline === 'Within 7 days' &&
      (!job.isOpen || job.daysUntilDeadline > 7)
    ) {
      return false;
    }
    if (
      filters.deadline === 'Within 14 days' &&
      (!job.isOpen || job.daysUntilDeadline > 14)
    ) {
      return false;
    }

    return true;
  });

  const sorted = [...filtered];
  sorted.sort((a, b) => {
    if (sortBy === 'newest') {
      return b.postedOrder - a.postedOrder;
    }
    if (sortBy === 'deadline') {
      // Open jobs with earliest upcoming deadline first, closed jobs at end
      if (a.isOpen !== b.isOpen) return a.isOpen ? -1 : 1;
      return a.daysUntilDeadline - b.daysUntilDeadline;
    }
    if (sortBy === 'salary-high') {
      return b.salarySortValue - a.salarySortValue;
    }
    return 0;
  });

  return sorted;
}

export function canApplyToJob(
  job: JobListing,
  appliedJobIds: string[]
): { allowed: boolean; reason?: string } {
  if (appliedJobIds.includes(job.id)) {
    return { allowed: false, reason: 'You have already applied for this role.' };
  }
  if (!job.isOpen) {
    return {
      allowed: false,
      reason: `Applications closed on ${job.deadline}.`,
    };
  }
  if (!job.eligible) {
    return {
      allowed: false,
      reason:
        job.ineligibleReason ??
        'Your current profile does not meet the employer eligibility criteria.',
    };
  }
  return { allowed: true };
}

export function countNewJobs(jobs: JobListing[]): number {
  return jobs.reduce((acc, job) => acc + (job.isNew && job.isOpen ? 1 : 0), 0);
}
