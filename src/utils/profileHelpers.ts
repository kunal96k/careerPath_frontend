import type {
  EducationRecord,
  ProfileCertification,
  ProfileExperience,
  ProfilePersonalInfo,
  ProfileProject,
  ProfileSectionId,
  StudentProfileData,
} from '../data/studentProfileMockData';
import {
  containsUnsafeHtmlOrScript,
  getSafeExternalUrl,
  LINE_LIMITS,
  validateNumericMobile,
  validateNumericScore,
  validateSafeTextField,
  WORD_LIMITS,
} from './inputSecurity';

export type CompletionSectionStatus = 'completed' | 'pending' | 'optional';

export interface ProfileSectionCompletionItem {
  id: Exclude<ProfileSectionId, 'overview'>;
  label: string;
  status: CompletionSectionStatus;
  weight: number;
  earned: number;
  detail: string;
}

export interface ProfileCompletionSummary {
  percentage: number;
  sections: ProfileSectionCompletionItem[];
  completedCount: number;
  pendingCount: number;
  missingItems: string[];
  recommendations: string[];
}

export const MAX_RESUME_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
export const MAX_AVATAR_FILE_SIZE_BYTES = 2 * 1024 * 1024; // 2 MB
export const MIN_AVATAR_DIMENSION_PX = 200;
export const RECOMMENDED_AVATAR_DIMENSION_PX = 400;
export const ALLOWED_AVATAR_MIME_TYPES = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'] as const;
export const ALLOWED_AVATAR_EXTENSIONS = ['.png', '.jpg', '.jpeg', '.webp'] as const;

export function formatMonthYear(value: string): string {
  if (!value) return '';
  if (value === 'Present') return 'Present';
  const match = value.match(/^(\d{4})-(\d{2})$/);
  if (!match) return value;
  const year = match[1];
  const monthIdx = Number(match[2]) - 1;
  const months = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'May',
    'Jun',
    'Jul',
    'Aug',
    'Sep',
    'Oct',
    'Nov',
    'Dec',
  ];
  return months[monthIdx] ? `${months[monthIdx]} ${year}` : value;
}

export function formatDisplayDate(isoDate: string): string {
  if (!isoDate) return 'Not provided';
  const match = isoDate.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return isoDate;
  const [, year, month, day] = match;
  const months = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'May',
    'Jun',
    'Jul',
    'Aug',
    'Sep',
    'Oct',
    'Nov',
    'Dec',
  ];
  const monthName = months[Number(month) - 1];
  return monthName ? `${monthName} ${Number(day)}, ${year}` : isoDate;
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${Math.round(kb)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

export function calculateProfileCompletion(profile: StudentProfileData): ProfileCompletionSummary {
  const { personal, education, skills, projects, certifications, experiences, resume } = profile;

  const missingItems: string[] = [];
  const recommendations: string[] = [];

  // 1. Personal Information (25%)
  const requiredPersonalFields = [
    personal.firstName,
    personal.lastName,
    personal.primaryMobile,
    personal.dateOfBirth,
    personal.gender,
    personal.addressLine,
    personal.city,
    personal.state,
    personal.country,
    personal.pinCode,
    personal.careerObjective,
    personal.preferredJobRole,
    personal.preferredJobLocation,
    ...(personal.isExistingTechnoKraftStudent
      ? [personal.technoKraftCourse, personal.technoKraftCompletionDate]
      : []),
  ];
  const filledPersonalCount = requiredPersonalFields.filter((v) => v.trim().length > 0).length;
  const personalComplete = filledPersonalCount === requiredPersonalFields.length;
  const personalEarned = Math.round((filledPersonalCount / requiredPersonalFields.length) * 25);
  if (!personalComplete) {
    missingItems.push('Complete personal & career preference details');
    recommendations.push('Fill in all required personal details, address, and career objective.');
  }

  // 2. Education (20%)
  const educationComplete = education.length > 0;
  const educationEarned = educationComplete ? 20 : 0;
  if (!educationComplete) {
    missingItems.push('Add at least one education record');
    recommendations.push('Add your degree, college, passing year, and CGPA in Education.');
  }

  // 3. Technical & Soft Skills (15%)
  const techSkillsCount = skills.filter((s) => s.category !== 'Soft Skills').length;
  const softSkillsCount = skills.filter((s) => s.category === 'Soft Skills').length;
  const skillsComplete = techSkillsCount >= 3 && softSkillsCount >= 1;
  const skillsEarned = skillsComplete
    ? 15
    : Math.min(14, techSkillsCount * 4 + (softSkillsCount > 0 ? 3 : 0));
  if (!skillsComplete) {
    missingItems.push('Add at least 3 technical skills and 1 soft skill');
    recommendations.push('List your core technical stack and soft skills to match recruiter filters.');
  }

  // 4. Projects (15%)
  const projectsComplete = projects.length >= 1;
  const projectsEarned = projectsComplete ? 15 : 0;
  if (!projectsComplete) {
    missingItems.push('Add at least one academic or personal project');
    recommendations.push('Showcase at least one project with technologies used and a GitHub link.');
  } else if (!projects.some((p) => Boolean(p.githubUrl?.trim()))) {
    recommendations.push('Attach a GitHub repository URL to at least one project.');
  }

  // 5. Certifications (10%)
  const certsComplete = certifications.length >= 1;
  const certsEarned = certsComplete ? 10 : 0;
  if (!certsComplete) {
    missingItems.push('Add a technical certification');
    recommendations.push('Include verified training or cloud certifications to stand out.');
  }

  // 6. Experience & Internships (Optional — never penalizes or triggers completion errors when empty)
  const hasExperience = experiences.length > 0;
  if (!hasExperience) {
    recommendations.push(
      'Optional: Add internships, part-time roles, or freelance work if applicable.'
    );
  }

  // 7. Resume (15%)
  const resumeComplete = Boolean(resume);
  const resumeEarned = resumeComplete ? 15 : 0;
  if (!resumeComplete) {
    missingItems.push('Upload your latest PDF resume');
    recommendations.push('Upload an up-to-date PDF resume so the placement cell can refer you.');
  }

  // Optional minor enhancement recommendation when core score is 100%
  if (missingItems.length === 0 && !personal.alternativeMobile.trim()) {
    recommendations.push('Add an alternative mobile number for backup interview coordination.');
  }

  const sections: ProfileSectionCompletionItem[] = [
    {
      id: 'personal',
      label: 'Personal Information',
      status: personalComplete ? 'completed' : 'pending',
      weight: 25,
      earned: personalEarned,
      detail: personalComplete ? 'Completed' : 'Incomplete fields',
    },
    {
      id: 'education',
      label: 'Education',
      status: educationComplete ? 'completed' : 'pending',
      weight: 20,
      earned: educationEarned,
      detail: educationComplete ? `${education.length} record${education.length > 1 ? 's' : ''}` : 'Pending',
    },
    {
      id: 'skills',
      label: 'Technical Skills',
      status: skillsComplete ? 'completed' : 'pending',
      weight: 15,
      earned: skillsEarned,
      detail: skillsComplete ? `${skills.length} skills listed` : 'Add core skills',
    },
    {
      id: 'projects',
      label: 'Projects',
      status: projectsComplete ? 'completed' : 'pending',
      weight: 15,
      earned: projectsEarned,
      detail: projectsComplete ? `${projects.length} project${projects.length > 1 ? 's' : ''}` : 'Pending',
    },
    {
      id: 'certifications',
      label: 'Certifications',
      status: certsComplete ? 'completed' : 'pending',
      weight: 10,
      earned: certsEarned,
      detail: certsComplete
        ? `${certifications.length} certificate${certifications.length > 1 ? 's' : ''}`
        : 'Pending',
    },
    {
      id: 'experience',
      label: 'Experience',
      status: hasExperience ? 'completed' : 'optional',
      weight: 0,
      earned: 0,
      detail: hasExperience
        ? `${experiences.length} entr${experiences.length > 1 ? 'ies' : 'y'}`
        : 'Optional · Fresher friendly',
    },
    {
      id: 'resume',
      label: 'Resume',
      status: resumeComplete ? 'completed' : 'pending',
      weight: 15,
      earned: resumeEarned,
      detail: resumeComplete ? 'PDF uploaded' : 'Pending upload',
    },
  ];

  const percentage = Math.min(
    100,
    Math.max(
      0,
      personalEarned + educationEarned + skillsEarned + projectsEarned + certsEarned + resumeEarned
    )
  );

  const completedCount = sections.filter((s) => s.status === 'completed').length;
  const pendingCount = sections.filter((s) => s.status === 'pending').length;

  return {
    percentage,
    sections,
    completedCount,
    pendingCount,
    missingItems,
    recommendations,
  };
}

export function validatePersonalInfo(
  draft: ProfilePersonalInfo
): Partial<Record<keyof ProfilePersonalInfo, string>> {
  const errors: Partial<Record<keyof ProfilePersonalInfo, string>> = {};

  const firstNameErr = validateSafeTextField(draft.firstName, {
    label: 'First name',
    required: true,
    maxLength: 50,
    maxWords: 5,
  });
  if (firstNameErr) errors.firstName = firstNameErr;

  const middleNameErr = validateSafeTextField(draft.middleName, {
    label: 'Middle name',
    maxLength: 50,
    maxWords: 5,
  });
  if (middleNameErr) errors.middleName = middleNameErr;

  const lastNameErr = validateSafeTextField(draft.lastName, {
    label: 'Last name',
    required: true,
    maxLength: 50,
    maxWords: 5,
  });
  if (lastNameErr) errors.lastName = lastNameErr;

  if (!draft.dateOfBirth.trim()) errors.dateOfBirth = 'Date of birth is required.';

  const primaryMobileErr = validateNumericMobile(draft.primaryMobile, true);
  if (primaryMobileErr) errors.primaryMobile = primaryMobileErr;

  if (draft.alternativeEmail.trim()) {
    if (
      containsUnsafeHtmlOrScript(draft.alternativeEmail) ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.alternativeEmail.trim())
    ) {
      errors.alternativeEmail = 'Enter a valid alternative email address.';
    }
  }

  const altMobileErr = validateNumericMobile(draft.alternativeMobile, false);
  if (altMobileErr) errors.alternativeMobile = altMobileErr;

  const addressErr = validateSafeTextField(draft.addressLine, {
    label: 'Address line',
    required: true,
    maxLength: 260,
    maxWords: WORD_LIMITS.addressLine,
    maxLines: LINE_LIMITS.addressLine,
  });
  if (addressErr) errors.addressLine = addressErr;

  const cityErr = validateSafeTextField(draft.city, {
    label: 'City',
    required: true,
    maxLength: 60,
    maxWords: 6,
  });
  if (cityErr) errors.city = cityErr;

  const stateErr = validateSafeTextField(draft.state, {
    label: 'State',
    required: true,
    maxLength: 60,
    maxWords: 6,
  });
  if (stateErr) errors.state = stateErr;

  const countryErr = validateSafeTextField(draft.country, {
    label: 'Country',
    required: true,
    maxLength: 60,
    maxWords: 6,
  });
  if (countryErr) errors.country = countryErr;

  if (!/^\d{5,6}$/.test(draft.pinCode.trim())) {
    errors.pinCode = 'Enter a valid 5 or 6-digit numeric PIN code.';
  }

  const objectiveErr = validateSafeTextField(draft.careerObjective, {
    label: 'Career objective',
    required: true,
    minLength: 20,
    maxWords: WORD_LIMITS.careerObjective,
    maxLines: LINE_LIMITS.careerObjective,
  });
  if (objectiveErr) errors.careerObjective = objectiveErr;

  const roleErr = validateSafeTextField(draft.preferredJobRole, {
    label: 'Preferred job role',
    required: true,
    maxLength: 80,
    maxWords: 12,
  });
  if (roleErr) errors.preferredJobRole = roleErr;

  const locationErr = validateSafeTextField(draft.preferredJobLocation, {
    label: 'Preferred job location',
    required: true,
    maxLength: 100,
    maxWords: 15,
  });
  if (locationErr) errors.preferredJobLocation = locationErr;

  if (draft.isExistingTechnoKraftStudent) {
    const courseErr = validateSafeTextField(draft.technoKraftCourse, {
      label: 'Course',
      required: true,
      maxLength: 100,
      maxWords: 15,
    });
    if (courseErr) errors.technoKraftCourse = courseErr;

    if (!draft.technoKraftCompletionDate.trim()) {
      errors.technoKraftCompletionDate = 'Completion date is required.';
    }

    if (draft.batch.trim()) {
      const batchErr = validateSafeTextField(draft.batch, {
        label: 'Batch',
        required: false,
        maxLength: 60,
        maxWords: 10,
      });
      if (batchErr) errors.batch = batchErr;
    }
  }

  return errors;
}

export function validateEducationRecord(
  draft: Omit<EducationRecord, 'id'>
): Partial<Record<keyof Omit<EducationRecord, 'id'>, string>> {
  const errors: Partial<Record<keyof Omit<EducationRecord, 'id'>, string>> = {};

  const qualErr = validateSafeTextField(draft.qualification, {
    label: 'Qualification level',
    required: true,
    maxLength: 80,
  });
  if (qualErr) errors.qualification = qualErr;

  const degreeErr = validateSafeTextField(draft.degreeName, {
    label: 'Degree or course name',
    required: true,
    maxLength: 100,
    maxWords: 15,
  });
  if (degreeErr) errors.degreeName = degreeErr;

  const specErr = validateSafeTextField(draft.specialization, {
    label: 'Specialization',
    required: true,
    maxLength: 100,
    maxWords: 15,
  });
  if (specErr) errors.specialization = specErr;

  const collegeErr = validateSafeTextField(draft.collegeName, {
    label: 'College or institute name',
    required: true,
    maxLength: 120,
    maxWords: 20,
  });
  if (collegeErr) errors.collegeName = collegeErr;

  const univErr = validateSafeTextField(draft.universityBoard, {
    label: 'University or board',
    required: true,
    maxLength: 120,
    maxWords: 20,
  });
  if (univErr) errors.universityBoard = univErr;

  const startY = Number(draft.startYear);
  const passY = Number(draft.passingYear);
  if (!/^\d{4}$/.test(draft.startYear.trim()) || startY < 1990 || startY > 2035) {
    errors.startYear = 'Enter a valid 4-digit numeric start year (1990–2035).';
  }
  if (!/^\d{4}$/.test(draft.passingYear.trim()) || passY < 1990 || passY > 2035) {
    errors.passingYear = 'Enter a valid 4-digit numeric passing year (1990–2035).';
  } else if (!errors.startYear && passY < startY) {
    errors.passingYear = 'Passing year cannot be earlier than start year.';
  }

  const scoreErr = validateNumericScore(draft.score);
  if (scoreErr) errors.score = scoreErr;

  return errors;
}

export function validateProjectRecord(
  draft: Omit<ProfileProject, 'id'>
): Partial<Record<keyof Omit<ProfileProject, 'id'>, string>> {
  const errors: Partial<Record<keyof Omit<ProfileProject, 'id'>, string>> = {};

  const titleErr = validateSafeTextField(draft.title, {
    label: 'Project title',
    required: true,
    maxLength: 100,
    maxWords: 15,
  });
  if (titleErr) errors.title = titleErr;

  const descErr = validateSafeTextField(draft.description, {
    label: 'Project description',
    required: true,
    minLength: 15,
    maxWords: WORD_LIMITS.projectDescription,
    maxLines: LINE_LIMITS.projectDescription,
  });
  if (descErr) errors.description = descErr;

  if (draft.technologies.length === 0) {
    errors.technologies = 'Add at least one technology used.';
  } else {
    const joinedTech = draft.technologies.join(', ');
    const techErr = validateSafeTextField(joinedTech, {
      label: 'Technologies used',
      maxWords: WORD_LIMITS.technologies,
      maxLines: LINE_LIMITS.technologies,
    });
    if (techErr) errors.technologies = techErr;
  }

  if (!draft.startDate.trim()) errors.startDate = 'Start date is required.';
  if (draft.projectUrl?.trim() && !getSafeExternalUrl(draft.projectUrl)) {
    errors.projectUrl = 'Enter a valid URL starting with https:// or http://';
  }
  if (draft.githubUrl?.trim() && !getSafeExternalUrl(draft.githubUrl)) {
    errors.githubUrl = 'Enter a valid GitHub URL starting with https://';
  }
  return errors;
}

export function validateCertificationRecord(
  draft: Omit<ProfileCertification, 'id'>
): Partial<Record<keyof Omit<ProfileCertification, 'id'>, string>> {
  const errors: Partial<Record<keyof Omit<ProfileCertification, 'id'>, string>> = {};

  const nameErr = validateSafeTextField(draft.name, {
    label: 'Certification name',
    required: true,
    maxLength: 120,
    maxWords: 20,
  });
  if (nameErr) errors.name = nameErr;

  const orgErr = validateSafeTextField(draft.issuingOrganization, {
    label: 'Issuing organization',
    required: true,
    maxLength: 100,
    maxWords: 15,
  });
  if (orgErr) errors.issuingOrganization = orgErr;

  if (!draft.issueDate.trim()) errors.issueDate = 'Issue date is required.';

  if (draft.credentialId?.trim()) {
    const credIdErr = validateSafeTextField(draft.credentialId, {
      label: 'Credential ID',
      maxLength: 60,
      maxWords: 6,
    });
    if (credIdErr) errors.credentialId = credIdErr;
  }

  if (draft.credentialUrl?.trim() && !getSafeExternalUrl(draft.credentialUrl)) {
    errors.credentialUrl = 'Enter a valid credential URL starting with https://';
  }
  return errors;
}

export function validateExperienceRecord(
  draft: Omit<ProfileExperience, 'id'>
): Partial<Record<keyof Omit<ProfileExperience, 'id'>, string>> {
  const errors: Partial<Record<keyof Omit<ProfileExperience, 'id'>, string>> = {};

  const orgErr = validateSafeTextField(draft.organization, {
    label: 'Organization name',
    required: true,
    maxLength: 100,
    maxWords: 15,
  });
  if (orgErr) errors.organization = orgErr;

  const desigErr = validateSafeTextField(draft.designation, {
    label: 'Job designation',
    required: true,
    maxLength: 100,
    maxWords: 15,
  });
  if (desigErr) errors.designation = desigErr;

  if (!draft.startDate.trim()) errors.startDate = 'Start date is required.';
  if (!draft.currentlyWorking && !draft.endDate.trim()) {
    errors.endDate = 'End date is required unless currently working here.';
  }

  const locErr = validateSafeTextField(draft.location, {
    label: 'Location',
    required: true,
    maxLength: 80,
    maxWords: 12,
  });
  if (locErr) errors.location = locErr;

  const descErr = validateSafeTextField(draft.description, {
    label: 'Role summary',
    required: true,
    minLength: 15,
    maxWords: WORD_LIMITS.roleSummary,
    maxLines: LINE_LIMITS.roleSummary,
  });
  if (descErr) errors.description = descErr;

  if (draft.responsibilities.length > 0) {
    const respText = draft.responsibilities.join('\n');
    const respErr = validateSafeTextField(respText, {
      label: 'Key responsibilities',
      maxWords: WORD_LIMITS.responsibilities,
      maxLines: LINE_LIMITS.responsibilities,
    });
    if (respErr) errors.responsibilities = respErr;
  }

  if (draft.technologies.length > 0) {
    const techText = draft.technologies.join(', ');
    const techErr = validateSafeTextField(techText, {
      label: 'Technologies used',
      maxWords: WORD_LIMITS.technologies,
      maxLines: LINE_LIMITS.technologies,
    });
    if (techErr) errors.technologies = techErr;
  }

  return errors;
}

export function validateResumeFile(file: {
  name: string;
  type: string;
  size: number;
}): { valid: boolean; error?: string } {
  const lowerName = file.name.toLowerCase();
  const isPdf = file.type === 'application/pdf' || lowerName.endsWith('.pdf');
  if (!isPdf) {
    return {
      valid: false,
      error: 'Only PDF files (.pdf) are supported for profile resumes.',
    };
  }
  if (file.size <= 0) {
    return {
      valid: false,
      error: 'The selected PDF file appears to be empty.',
    };
  }
  if (file.size > MAX_RESUME_FILE_SIZE_BYTES) {
    return {
      valid: false,
      error: 'Resume file size exceeds the 5 MB maximum limit.',
    };
  }
  return { valid: true };
}

export function validateProfilePhotoFile(file: {
  name: string;
  type: string;
  size: number;
}): { valid: boolean; error?: string } {
  const lowerName = file.name.trim().toLowerCase();
  const normalizedType = file.type.trim().toLowerCase();
  const hasAllowedExtension = ALLOWED_AVATAR_EXTENSIONS.some((ext) => lowerName.endsWith(ext));
  const hasAllowedMime =
    normalizedType.length > 0 &&
    (ALLOWED_AVATAR_MIME_TYPES as readonly string[]).includes(normalizedType);

  if (normalizedType.length > 0 && !hasAllowedMime) {
    return {
      valid: false,
      error: 'Only PNG, JPG, JPEG, or WEBP images are supported for profile photos.',
    };
  }
  if (!hasAllowedExtension && (!normalizedType || !hasAllowedMime)) {
    return {
      valid: false,
      error: 'Only PNG, JPG, JPEG, or WEBP images are supported for profile photos.',
    };
  }
  if (lowerName.includes('.') && !hasAllowedExtension) {
    return {
      valid: false,
      error: 'Unsupported image extension. Choose a .png, .jpg, .jpeg, or .webp file.',
    };
  }
  if (file.size <= 0) {
    return {
      valid: false,
      error: 'The selected profile photo appears to be empty.',
    };
  }
  if (file.size > MAX_AVATAR_FILE_SIZE_BYTES) {
    return {
      valid: false,
      error: 'Profile photo size exceeds the 2 MB maximum limit.',
    };
  }
  return { valid: true };
}

export interface PhotoDimensionAssessment {
  validDimensions: boolean;
  isMinimumMet: boolean;
  isRecommendedResolution: boolean;
  isSquareAligned: boolean;
  warnings: string[];
  summaryLabel: string;
}

export function evaluatePhotoDimensions(
  width: number,
  height: number
): PhotoDimensionAssessment {
  if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) {
    return {
      validDimensions: false,
      isMinimumMet: false,
      isRecommendedResolution: false,
      isSquareAligned: false,
      warnings: ['Could not read image dimensions. Choose a valid PNG, JPG, or WEBP image.'],
      summaryLabel: 'Invalid image',
    };
  }

  const w = Math.round(width);
  const h = Math.round(height);
  const minSide = Math.min(w, h);
  const aspectRatio = Math.max(w / h, h / w);
  const isMinimumMet = minSide >= MIN_AVATAR_DIMENSION_PX;
  const isRecommendedResolution = minSide >= RECOMMENDED_AVATAR_DIMENSION_PX;
  const isSquareAligned = aspectRatio <= 1.35;
  const warnings: string[] = [];

  if (!isMinimumMet) {
    warnings.push(
      `Resolution (${w} × ${h} px) is below the ${MIN_AVATAR_DIMENSION_PX} × ${MIN_AVATAR_DIMENSION_PX} px minimum and may appear blurry.`
    );
  } else if (!isRecommendedResolution) {
    warnings.push(
      `Acceptable clarity (${w} × ${h} px). At least ${RECOMMENDED_AVATAR_DIMENSION_PX} × ${RECOMMENDED_AVATAR_DIMENSION_PX} px is recommended.`
    );
  }

  if (!isSquareAligned) {
    warnings.push(
      `Non-square aspect ratio (${w} × ${h} px) will be center-cropped to a 1:1 square/circle avatar.`
    );
  }

  return {
    validDimensions: true,
    isMinimumMet,
    isRecommendedResolution,
    isSquareAligned,
    warnings,
    summaryLabel: `${w} × ${h} px`,
  };
}
