'use client';

import { useState, useEffect, useRef } from 'react';
import { useUserSettings, useUpdateUserSettings, useUserProfile, useUpdateUserProfile } from '@/lib/hooks/useUsers';
import PageHeader from '@/components/ui/PageHeader';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Alert from '@/components/ui/Alert';
import SettingsSkeleton from '@/components/skeletons/SettingsSkeleton';

type ProfileFormState = {
  internship: { isDoing: boolean; name: string | null; company: string | null; role: string | null };
  courses: Array<{ name: string; code: string }>;
  takesReligion: boolean;
};

export default function SettingsPage() {
  const [successMessage, setSuccessMessage] = useState('');
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    phone: '',
    bio: '',
  });
  const [profileData, setProfileData] = useState<ProfileFormState>({
    internship: { isDoing: false, name: '', company: '', role: '' },
    courses: [],
    takesReligion: false,
  });
  const hasInitialized = useRef(false);

  const { data: settingsData, isLoading } = useUserSettings();
  const { data: profileDataResponse } = useUserProfile();

  useEffect(() => {
    if (!settingsData || hasInitialized.current) return;

    const newFormData = {
      firstName: settingsData.user.firstName || '',
      lastName: settingsData.user.lastName || '',
      phone: settingsData.user.phone || '',
      bio: settingsData.user.bio || '',
    };

    const newProfileData: ProfileFormState = {
      internship: { isDoing: false, name: '', company: '', role: '' },
      courses: [],
      takesReligion: false,
    };

    const profileUser = profileDataResponse?.user as { internship?: { isDoing?: boolean; name?: string | null; company?: string | null; role?: string | null }; courses?: Array<{ name: string; code: string }>; takesReligion?: boolean } | null;
    if (profileUser) {
      newProfileData.internship = {
        isDoing: profileUser.internship?.isDoing || false,
        name: profileUser.internship?.name || '',
        company: profileUser.internship?.company || '',
        role: profileUser.internship?.role || '',
      };
      newProfileData.courses = profileUser.courses || [];
      newProfileData.takesReligion = profileUser.takesReligion || false;
    }

    setFormData(newFormData);
    setProfileData(newProfileData);
    hasInitialized.current = true;
  }, [settingsData, profileDataResponse]);

  const updateProfileMutation = useUpdateUserProfile();

  const handleProfileUpdate = () => {
    updateProfileMutation.mutate(profileData, {
      onSuccess: () => {
        setSuccessMessage('Profile updated successfully!');
        setTimeout(() => setSuccessMessage(''), 3000);
      },
    });
  };

  const updateMutation = useUpdateUserSettings();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateMutation.mutate(formData);
  };

  if (isLoading) {
    return (
      <div>
        <PageHeader title="Settings" description="Manage your account preferences" />
        <SettingsSkeleton />
      </div>
    );
  }

  return (
    <div>
      <PageHeader title="Settings" description="Manage your account preferences" />

      {successMessage && (
        <Alert variant="success" className="mb-6">
          {successMessage}
        </Alert>
      )}

      <div className="space-y-6">
        {/* Profile Information */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="mb-4 text-lg font-semibold text-slate-900">Profile Information</h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <Input
                  label="First Name"
                  type="text"
                  value={formData.firstName}
                  onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                  placeholder="Enter your first name"
                />
              </div>
              <div>
                <Input
                  label="Last Name"
                  type="text"
                  value={formData.lastName}
                  onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                  placeholder="Enter your last name"
                />
              </div>
            </div>

            <div>
              <Input
                label="Phone Number"
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="Enter your phone number"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Bio
              </label>
              <textarea
                value={formData.bio}
                onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                placeholder="Tell us about yourself"
                rows={4}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>

            <div className="flex justify-end">
              <Button
                type="submit"
                disabled={updateMutation.isPending}
              >
                {updateMutation.isPending ? 'Saving...' : 'Save Changes'}
              </Button>
            </div>
          </form>
        </div>

        {/* Account Information */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="mb-4 text-lg font-semibold text-slate-900">Account Information</h3>
          <div className="space-y-3">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Email
              </label>
              <input
                type="email"
                value={settingsData?.user?.email || ''}
                disabled
                className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-slate-900"
              />
              <p className="mt-1 text-xs text-slate-500">
                Email cannot be changed. Contact administrator for assistance.
              </p>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Role
              </label>
              <input
                type="text"
                value={settingsData?.user?.role || ''}
                disabled
                className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-slate-900 capitalize"
              />
              <p className="mt-1 text-xs text-slate-500">
                Your role is assigned by administrators.
              </p>
            </div>
          </div>
        </div>

        {/* Notification Preferences */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="mb-4 text-lg font-semibold text-slate-900">Notification Preferences</h3>
          <p className="text-sm text-slate-600">
            Manage how you receive notifications. More options coming soon.
          </p>
          <div className="mt-4 space-y-3">
            <div className="flex items-center justify-between rounded-lg bg-slate-50 p-3">
              <div>
                <p className="font-medium text-slate-900">Email Notifications</p>
                <p className="text-sm text-slate-500">Receive updates via email</p>
              </div>
              <span className="text-sm text-slate-400">Coming soon</span>
            </div>
            <div className="flex items-center justify-between rounded-lg bg-slate-50 p-3">
              <div>
                <p className="font-medium text-slate-900">Push Notifications</p>
                <p className="text-sm text-slate-500">Browser push notifications</p>
              </div>
              <span className="text-sm text-slate-400">Coming soon</span>
            </div>
          </div>
        </div>

        {/* Internship */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="mb-4 text-lg font-semibold text-slate-900">Internship</h3>
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                id="isDoingInternship"
                checked={profileData.internship.isDoing}
                onChange={(e) => setProfileData({
                  ...profileData,
                  internship: { ...profileData.internship, isDoing: e.target.checked }
                })}
                className="h-4 w-4 text-blue-600 rounded border-slate-300 focus:ring-blue-500"
              />
              <label htmlFor="isDoingInternship" className="text-sm font-medium text-slate-700">
                I am currently doing an internship
              </label>
            </div>
            {profileData.internship.isDoing && (
              <>
                <Input
                  label="Company Name"
                  type="text"
                  value={profileData.internship.company || ''}
                  onChange={(e) => setProfileData({
                    ...profileData,
                    internship: { ...profileData.internship, company: e.target.value }
                  })}
                  placeholder="Enter company name"
                />
                <Input
                  label="Role/Position"
                  type="text"
                  value={profileData.internship.role || ''}
                  onChange={(e) => setProfileData({
                    ...profileData,
                    internship: { ...profileData.internship, role: e.target.value }
                  })}
                  placeholder="Enter your role"
                />
              </>
            )}
          </div>
        </div>

        {/* Courses */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="mb-4 text-lg font-semibold text-slate-900">Courses</h3>
          <div className="space-y-3">
            {profileData.courses.map((course, index) => (
              <div key={index} className="flex gap-3">
                <Input
                  label="Course Name"
                  type="text"
                  value={course.name}
                  onChange={(e) => {
                    const newCourses = [...profileData.courses];
                    newCourses[index].name = e.target.value;
                    setProfileData({ ...profileData, courses: newCourses });
                  }}
                  placeholder="Course name"
                  className="flex-1"
                />
                <Input
                  label="Course Code"
                  type="text"
                  value={course.code}
                  onChange={(e) => {
                    const newCourses = [...profileData.courses];
                    newCourses[index].code = e.target.value;
                    setProfileData({ ...profileData, courses: newCourses });
                  }}
                  placeholder="Code"
                  className="w-32"
                />
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    const newCourses = profileData.courses.filter((_, i) => i !== index);
                    setProfileData({ ...profileData, courses: newCourses });
                  }}
                  className="mt-6"
                >
                  Remove
                </Button>
              </div>
            ))}
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setProfileData({
                ...profileData,
                courses: [...profileData.courses, { name: '', code: '' }]
              })}
            >
              Add Course
            </Button>
          </div>
        </div>

        {/* Religion */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="mb-4 text-lg font-semibold text-slate-900">Religion Course</h3>
          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              id="takesReligion"
              checked={profileData.takesReligion}
              onChange={(e) => setProfileData({ ...profileData, takesReligion: e.target.checked })}
              className="h-4 w-4 text-blue-600 rounded border-slate-300 focus:ring-blue-500"
            />
            <label htmlFor="takesReligion" className="text-sm font-medium text-slate-700">
              I am taking the religion course
            </label>
          </div>
        </div>

        {/* Save Profile Button */}
        <div className="flex justify-end">
          <Button
            onClick={handleProfileUpdate}
            disabled={updateProfileMutation.isPending}
          >
            {updateProfileMutation.isPending ? 'Saving...' : 'Save Profile Changes'}
          </Button>
        </div>
      </div>
    </div>
  );
}
