import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { StudentLayout } from '../components/layout/StudentLayout';
import { useNotification } from '../hooks/useNotification';
import { ProfileCompletion } from '../components/profile/ProfileCompletion';
import { ProfileHeader } from '../components/profile/ProfileHeader';
import { ProfileSectionNavigation } from '../components/profile/ProfileSectionNavigation';
import { ProfilePreviewModal } from '../components/profile/modals/ProfilePreviewModal';
import { CertificationsSection } from '../components/profile/sections/CertificationsSection';
import { EducationSection } from '../components/profile/sections/EducationSection';
import { ExperienceSection } from '../components/profile/sections/ExperienceSection';
import { PersonalInformation } from '../components/profile/sections/PersonalInformation';
import { ProjectsSection } from '../components/profile/sections/ProjectsSection';
import { ResumeSection } from '../components/profile/sections/ResumeSection';
import { SkillsSection } from '../components/profile/sections/SkillsSection';
import { useStudentProfile } from '../context/StudentProfileContext';
import type { ProfilePersonalInfo, ProfileSectionId } from '../data/studentProfileMockData';

const OBSERVED_SECTIONS: ProfileSectionId[] = [
  'overview',
  'personal',
  'education',
  'skills',
  'projects',
  'certifications',
  'experience',
  'resume',
];

export function StudentProfile() {
  const {
    profile,
    completion,
    isLoading,
    error,
    isAuthenticated,
    refreshProfile,
    updatePersonalInfo,
    updateAvatarUrl,
    uploadAvatarFile,
    addEducation,
    updateEducation,
    deleteEducation,
    addSkill,
    updateSkillProficiency,
    removeSkill,
    addProject,
    updateProject,
    deleteProject,
    addCertification,
    updateCertification,
    deleteCertification,
    downloadCertificationFile,
    addAchievement,
    updateAchievement,
    deleteAchievement,
    addExperience,
    updateExperience,
    deleteExperience,
    uploadResumeFile,
    downloadResumeFile,
    deleteResume,
  } = useStudentProfile();

  const notify = useNotification();
  const [activeSection, setActiveSection] = useState<ProfileSectionId>('overview');
  const [isEditingPersonal, setIsEditingPersonal] = useState(false);
  const [previewModalOpen, setPreviewModalOpen] = useState(false);

  const showStatus = (message: string) => {
    notify.success(message);
  };

  const runAction = async (fn: () => Promise<void>, successMessage: string) => {
    try {
      await fn();
      showStatus(successMessage);
    } catch (err) {
      notify.error(err instanceof Error ? err.message : 'Unable to save changes.');
    }
  };

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;

    const elements = OBSERVED_SECTIONS.map((id) => document.getElementById(`section-${id}`)).filter(
      (el): el is HTMLElement => Boolean(el)
    );
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length > 0) {
          const sectionId = visible[0].target.id.replace('section-', '') as ProfileSectionId;
          setActiveSection(sectionId);
        }
      },
      { rootMargin: '-18% 0px -65% 0px', threshold: 0.05 }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [isAuthenticated, isLoading]);

  const handleSelectSection = (sectionId: ProfileSectionId) => {
    setActiveSection(sectionId);
    const el = document.getElementById(`section-${sectionId}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleEditPersonalFromHeader = () => {
    setIsEditingPersonal(true);
    handleSelectSection('personal');
  };

  const handleSavePersonal = (next: ProfilePersonalInfo) => {
    void runAction(async () => {
      await updatePersonalInfo(next);
      setIsEditingPersonal(false);
    }, 'Personal information updated successfully.');
  };

  const handleDownloadResume = () => {
    if (!profile.resume) {
      handleSelectSection('resume');
      return;
    }
    void runAction(
      () => downloadResumeFile(),
      `Downloading ${profile.resume.fileName}.`
    );
  };

  if (!isAuthenticated) {
    return (
      <StudentLayout pageTitle="My Profile" breadcrumbLabel="Career Profile">
        <div className="rounded-2xl border border-slate-200/90 bg-white p-8 text-center space-y-4">
          <h2 className="font-display text-xl font-bold text-slate-900">
            Sign In Required
          </h2>
          <p className="text-sm text-slate-600 max-w-md mx-auto">
            Please sign in with your account to view and manage your CareerPath profile and resume.
          </p>
          <Link
            to="/login"
            className="inline-flex items-center justify-center min-h-[42px] rounded-xl bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-700 transition-colors"
          >
            Go to Sign In
          </Link>
        </div>
      </StudentLayout>
    );
  }

  if (isLoading && !profile.personal.registeredEmail) {
    return (
      <StudentLayout pageTitle="My Profile" breadcrumbLabel="Career Profile">
        <div className="space-y-4">
          <div className="h-36 rounded-2xl border border-slate-200 bg-white animate-pulse" />
          <div className="h-64 rounded-2xl border border-slate-200 bg-white animate-pulse" />
        </div>
      </StudentLayout>
    );
  }

  return (
    <StudentLayout pageTitle="My Profile" breadcrumbLabel="Career Profile">
      <div className="space-y-5 sm:space-y-6">
        {error && (
          <div
            role="alert"
            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs sm:text-sm text-rose-800"
          >
            <span>{error}</span>
            <button
              type="button"
              onClick={() => void refreshProfile()}
              className="rounded-lg border border-rose-300 bg-white px-3 py-1 font-semibold text-rose-700 hover:bg-rose-50 cursor-pointer"
            >
              Retry
            </button>
          </div>
        )}

        {profile.personal.verificationStatus === 'Under Review' && profile.personal.requestedInfoNote && (
          <div
            role="status"
            className="rounded-xl border border-blue-200 bg-blue-50/90 px-4 py-3 text-xs sm:text-sm text-blue-950"
          >
            <p className="font-semibold">Additional Information Requested by Placement Cell</p>
            <p className="mt-1 leading-relaxed text-blue-900">{profile.personal.requestedInfoNote}</p>
          </div>
        )}

        {profile.personal.verificationStatus === 'Rejected' && profile.personal.rejectionReason && (
          <div
            role="alert"
            className="rounded-xl border border-rose-200 bg-rose-50/90 px-4 py-3 text-xs sm:text-sm text-rose-950"
          >
            <p className="font-semibold">Profile Verification Needs Attention</p>
            <p className="mt-1 leading-relaxed text-rose-900">{profile.personal.rejectionReason}</p>
          </div>
        )}

        <ProfileHeader
          personal={profile.personal}
          resume={profile.resume}
          completionPercentage={completion.percentage}
          onEditPersonal={handleEditPersonalFromHeader}
          onOpenPreview={() => setPreviewModalOpen(true)}
          onDownloadResume={handleDownloadResume}
          onChangeAvatar={(dataUrl) => {
            updateAvatarUrl(dataUrl);
            showStatus('Profile photo updated.');
          }}
          onUploadAvatarFile={async (file) => {
            try {
              await uploadAvatarFile(file);
              showStatus('Profile photo updated.');
            } catch (err) {
              notify.error(err instanceof Error ? err.message : 'Unable to update profile photo.');
              throw err;
            }
          }}
        />

        <div className="flex flex-col lg:flex-row lg:items-start gap-5 lg:gap-6">
          <ProfileSectionNavigation
            activeSection={activeSection}
            completion={completion}
            onSelectSection={handleSelectSection}
          />

          <div className="flex-1 min-w-0 space-y-5 sm:space-y-6">
            <ProfileCompletion
              completion={completion}
              onJumpToSection={handleSelectSection}
            />

            <PersonalInformation
              personal={profile.personal}
              isEditing={isEditingPersonal}
              onStartEdit={() => setIsEditingPersonal(true)}
              onSave={handleSavePersonal}
              onCancel={() => setIsEditingPersonal(false)}
            />

            <EducationSection
              records={profile.education}
              onAdd={(record) =>
                void runAction(() => addEducation(record), 'Education record added.')
              }
              onUpdate={(id, record) =>
                void runAction(() => updateEducation(id, record), 'Education record updated.')
              }
              onDelete={(id) =>
                void runAction(() => deleteEducation(id), 'Education record removed.')
              }
            />

            <SkillsSection
              skills={profile.skills}
              onAddSkill={(name, category, proficiency) => {
                void addSkill(name, category, proficiency);
                return true;
              }}
              onUpdateProficiency={(id, proficiency) =>
                void runAction(
                  () => updateSkillProficiency(id, proficiency),
                  'Skill proficiency updated.'
                )
              }
              onRemoveSkill={(id) =>
                void runAction(() => removeSkill(id), 'Skill removed from profile.')
              }
            />

            <ProjectsSection
              projects={profile.projects}
              onAdd={(record) =>
                void runAction(() => addProject(record), 'Project added to your portfolio.')
              }
              onUpdate={(id, record) =>
                void runAction(() => updateProject(id, record), 'Project details updated.')
              }
              onDelete={(id) =>
                void runAction(() => deleteProject(id), 'Project removed from your profile.')
              }
            />

            <CertificationsSection
              certifications={profile.certifications}
              achievements={profile.achievements}
              onAddCertification={(record) =>
                void runAction(() => addCertification(record), 'Certification added.')
              }
              onUpdateCertification={(id, record) =>
                void runAction(() => updateCertification(id, record), 'Certification updated.')
              }
              onDeleteCertification={(id) =>
                void runAction(() => deleteCertification(id), 'Certification removed.')
              }
              onDownloadCertificateFile={(cert) => downloadCertificationFile(cert)}
              onAddAchievement={(record) =>
                void runAction(() => addAchievement(record), 'Achievement added.')
              }
              onUpdateAchievement={(id, record) =>
                void runAction(() => updateAchievement(id, record), 'Achievement updated.')
              }
              onDeleteAchievement={(id) =>
                void runAction(() => deleteAchievement(id), 'Achievement removed.')
              }
              onNotifyStatus={showStatus}
            />

            <ExperienceSection
              experiences={profile.experiences}
              onAdd={(record) =>
                void runAction(() => addExperience(record), 'Experience record added.')
              }
              onUpdate={(id, record) =>
                void runAction(() => updateExperience(id, record), 'Experience record updated.')
              }
              onDelete={(id) =>
                void runAction(() => deleteExperience(id), 'Experience record removed.')
              }
            />

            <ResumeSection
              resume={profile.resume}
              personal={profile.personal}
              onUploadResumeFile={async (file) => {
                await uploadResumeFile(file);
                showStatus(`Active resume updated to ${file.name}.`);
              }}
              onDeleteResume={() =>
                void runAction(
                  () => deleteResume(),
                  'Profile resume removed. Previously submitted job applications keep their own resume copy.'
                )
              }
              onDownloadResume={handleDownloadResume}
            />
          </div>
        </div>
      </div>

      <ProfilePreviewModal
        isOpen={previewModalOpen}
        profile={profile}
        completionPercentage={completion.percentage}
        onClose={() => setPreviewModalOpen(false)}
      />
    </StudentLayout>
  );
}
