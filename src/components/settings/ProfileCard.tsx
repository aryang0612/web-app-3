'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { User, Camera, Loader2, AlertCircle, Lock, Info, Building2 } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../../context/AuthContext';
import { SettingsAPI } from '../../lib/api/settings';
import { useProfile } from '../../lib/hooks/useProfile';

const profileSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().email('Invalid email address'),
  businessName: z.string().optional(),
});

type ProfileFormData = z.infer<typeof profileSchema>;

export default function ProfileCard() {
  const { user, session } = useAuth();
  const { profile, loading: profileLoading, updateProfile, refreshProfile, isGuest } = useProfile();
  const [isLoading, setIsLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [organizationName, setOrganizationName] = useState<string>('');
  const [loadingOrganization, setLoadingOrganization] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
    watch,
  } = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: '',
      email: '',
      businessName: '',
    },
  });

  // Set form values when profile data is loaded
  useEffect(() => {
    if (profile) {
      setValue('name', profile.full_name || profile.name || '');
      setValue('email', profile.email || '');
      setValue('businessName', profile.businessName || '');
      
      // Fetch organization name if user is authenticated
      if (!isGuest) {
        fetchOrganizationName();
      }
    }
  }, [profile, setValue, isGuest]);

  const fetchOrganizationName = async () => {
    try {
      setLoadingOrganization(true);
      
      // Hard code organization for Tina to RPF Accounting
      const userEmail = user?.email?.toLowerCase() || profile?.email?.toLowerCase() || '';
      const userName = profile?.full_name?.toLowerCase() || profile?.name?.toLowerCase() || '';
      
      if (userEmail.includes('tina') || userName.includes('tina')) {
        setOrganizationName('RPF Accounting');
      } else {
        // For other users, set a default organization or leave empty
        setOrganizationName('Not assigned');
      }
    } catch (error) {
      console.error('❌ Error setting organization:', error);
      setOrganizationName('Not assigned');
    } finally {
      setLoadingOrganization(false);
    }
  };

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Debug information
    console.log('🔍 Profile picture upload attempted:', {
      isGuest,
      hasUser: !!user,
      hasSession: !!session,
      profileId: profile?.id,
      userEmail: user?.email,
      sessionValid: session?.access_token ? 'Yes' : 'No'
    });

    // More robust guest user check
    if (isGuest || !user || profile?.id === 'guest_user') {
      console.log('🚫 Upload blocked: Guest user detected');
      toast.error('Please sign in to upload a profile picture');
      event.target.value = ''; // Clear the file input
      return;
    }

    // Additional safety check for authentication
    if (!user || !session) {
      console.log('🚫 Upload blocked: No authentication');
      toast.error('Authentication required. Please sign in to upload a profile picture');
      event.target.value = ''; // Clear the file input
      return;
    }

    try {
      // Validate file
      if (!file.type.startsWith('image/')) {
        toast.error('Please select a valid image file');
        event.target.value = ''; // Clear the file input
        return;
      }

      if (file.size > 5 * 1024 * 1024) {
        toast.error('Image size must be less than 5MB');
        event.target.value = ''; // Clear the file input
        return;
      }

      console.log('✅ Starting authenticated upload for user:', user.email);
      setIsUploading(true);
      setSelectedFile(file);
      
      // Upload to Supabase Storage (this already updates the profile)
      const imageUrl = await SettingsAPI.uploadProfilePicture(file);
      
      toast.success('Profile picture updated successfully');
      
      // Refresh profile to get the latest data
      refreshProfile();
      
    } catch (error) {
      console.error('💥 Image upload failed:', error);
      
      // More specific error handling
      if (error instanceof Error) {
        if (error.message.includes('Authentication required') || error.message.includes('401')) {
          toast.error('Please sign in to upload a profile picture');
        } else if (error.message.includes('Storage service not available')) {
          toast.error('Upload service is temporarily unavailable. Please try again later.');
        } else if (error.message.includes('Upload failed')) {
          toast.error('Failed to upload image. Please check your file and try again.');
        } else {
          toast.error('Failed to upload profile picture. Please try again.');
        }
      } else {
        toast.error('Failed to upload profile picture. Please try again.');
      }
    } finally {
      setIsUploading(false);
      setSelectedFile(null);
      // Clear the file input on error
      event.target.value = '';
    }
  };

  const handleProfileUpdate = async (updates: Partial<ProfileFormData & { profilePicture?: string }>) => {
    // Don't allow updates for guest users
    if (isGuest) {
      toast.error('Please sign in to update your profile');
      return;
    }

    try {
      setIsLoading(true);
      await updateProfile(updates);
      toast.success('Profile updated successfully');
      // Refresh profile data to ensure UI is updated
      refreshProfile();
      // Notify other components (e.g., NavigationBar) to refresh profile
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new Event('profile-updated'));
      }
    } catch (error) {
      console.error('Profile update failed:', error);
      if (error instanceof Error && error.message.includes('Authentication required')) {
        toast.error('Please sign in to update your profile');
      } else {
        toast.error('Failed to update profile');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const onSubmit = async (data: ProfileFormData) => {
    // Only submit name changes - email and businessName are read-only
    await handleProfileUpdate({ name: data.name });
  };

  const getInitials = (name: string) => {
    const names = name.split(' ');
    if (names.length === 1) {
      return names[0].charAt(0);
    }
    return names[0].charAt(0) + names[names.length - 1].charAt(0);
  };

  const handleRemoveImage = async () => {
    if (isGuest || !user || !session) {
      toast.error('Please sign in to remove your profile picture');
      return;
    }

    try {
      setIsUploading(true);
      await updateProfile({ profilePicture: '' });
      toast.success('Profile picture removed successfully');
      refreshProfile();
    } catch (error) {
      console.error('Failed to remove profile picture:', error);
      toast.error('Failed to remove profile picture. Please try again.');
    } finally {
      setIsUploading(false);
    }
  };

  if (profileLoading) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <div className="flex items-center justify-center h-48">
          <Loader2 className="w-8 h-8 animate-spin text-purple-600" />
        </div>
      </div>
    );
  }

  const isSaving = isLoading || isUploading;
  const uploading = isUploading;

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-slate-200/60 dark:border-gray-700/60 p-8">
      <div className="flex items-center space-x-3 mb-8">
        <div className="w-10 h-10 bg-purple-100 dark:bg-purple-900/30 rounded-lg flex items-center justify-center shadow-sm">
          <User className="w-5 h-5 text-purple-600 dark:text-purple-400" />
        </div>
        <div>
          <h2 className="text-xl font-semibold text-slate-900 dark:text-gray-100">Profile Settings</h2>
          <p className="text-sm text-slate-600 dark:text-gray-400">Manage your personal information and preferences</p>
        </div>
      </div>

      {/* Guest User Notice */}
      {isGuest && (
        <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-700/50 rounded-lg p-4 mb-6">
          <div className="flex items-center space-x-3">
            <Info className="w-5 h-5 text-blue-600 dark:text-blue-400 flex-shrink-0" />
            <div>
              <p className="text-sm font-medium text-blue-900 dark:text-blue-300">Guest Mode</p>
              <p className="text-sm text-blue-700 dark:text-blue-400">
                You're viewing as a guest. Sign in to save your profile changes and access all features.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Profile Form */}
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Profile Picture Section */}
        <div className="flex items-center space-x-6">
          <div className="relative">
                         <div className="w-20 h-20 bg-gradient-to-br from-purple-500 to-purple-600 rounded-full flex items-center justify-center overflow-hidden shadow-lg">
               {profile?.profilePicture ? (
                 <img
                   src={profile.profilePicture}
                   alt="Profile"
                   className="w-full h-full object-cover"
                 />
               ) : (
                 <span className="text-white text-2xl font-bold">
                   {profile?.full_name ? getInitials(profile.full_name) : 'U'}
                 </span>
               )}
            </div>
            {uploading && (
              <div className="absolute inset-0 bg-black bg-opacity-50 rounded-full flex items-center justify-center">
                <Loader2 className="w-6 h-6 text-white animate-spin" />
              </div>
            )}
          </div>
          <div>
            <h3 className="text-lg font-medium text-slate-900 dark:text-gray-100 mb-2">Profile Picture</h3>
            <div className="flex space-x-3">
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
                id="profile-upload"
                disabled={uploading || isGuest}
              />
              <label
                htmlFor="profile-upload"
                className={`px-4 py-2 text-sm font-medium rounded-lg border transition-all duration-200 cursor-pointer ${
                  uploading || isGuest
                    ? 'bg-slate-100 dark:bg-gray-700 text-slate-400 dark:text-gray-500 border-slate-200 dark:border-gray-600 cursor-not-allowed'
                    : 'bg-white dark:bg-gray-700 text-slate-700 dark:text-gray-300 border-slate-300 dark:border-gray-600 hover:bg-slate-50 dark:hover:bg-gray-600'
                }`}
              >
                {uploading ? 'Uploading...' : 'Upload'}
              </label>
                             {profile?.profilePicture && (
                 <button
                   type="button"
                   onClick={handleRemoveImage}
                   className="px-4 py-2 text-sm font-medium text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 transition-colors"
                   disabled={uploading || isGuest}
                 >
                   Remove
                 </button>
               )}
            </div>
          </div>
        </div>

        {/* Name Field */}
        <div>
          <label htmlFor="name" className="block text-sm font-medium text-slate-700 dark:text-gray-300 mb-2">
            Full Name
          </label>
          <input
            id="name"
            type="text"
            {...register('name')}
            className="w-full px-4 py-2 border border-slate-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-slate-900 dark:text-gray-100 placeholder:text-gray-400 focus:ring-2 focus:ring-purple-500 focus:border-transparent shadow-sm transition-all duration-200"
            placeholder="Enter your full name"
            disabled={isGuest}
          />
          {errors.name && <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.name.message}</p>}
        </div>

        {/* Email Field - Read-only */}
        <div>
          <label htmlFor="email" className="block text-sm font-medium text-slate-700 dark:text-gray-300 mb-2 flex items-center">
            <Lock className="w-4 h-4 mr-2 text-slate-400 dark:text-gray-500" />
            Email Address
          </label>
          <input
            id="email"
            type="email"
            {...register('email')}
            disabled
            className="w-full px-4 py-2 border border-slate-300 dark:border-gray-600 rounded-lg bg-slate-50 dark:bg-gray-700/50 text-slate-500 dark:text-gray-400 cursor-not-allowed"
          />
          <p className="mt-1 text-xs text-slate-500 dark:text-gray-400">
            {isGuest ? 'Sign in to see your email address' : 'Contact us to change your email address'}
          </p>
        </div>

        {/* Organization Field - Read-only */}
        <div>
          <label htmlFor="organization" className="block text-sm font-medium text-slate-700 dark:text-gray-300 mb-2 flex items-center">
            <Building2 className="w-4 h-4 mr-2 text-slate-400 dark:text-gray-500" />
            Organization
          </label>
          <input
            id="organization"
            type="text"
            value={loadingOrganization ? 'Loading...' : organizationName || 'Not assigned'}
            disabled
            className="w-full px-4 py-2 border border-slate-300 dark:border-gray-600 rounded-lg bg-slate-50 dark:bg-gray-700/50 text-slate-500 dark:text-gray-400 cursor-not-allowed"
          />
          <p className="mt-1 text-xs text-slate-500 dark:text-gray-400">
            {isGuest ? 'Sign in to see your organization' : 'Your organization is managed by your administrator'}
          </p>
        </div>

        {/* Submit Button */}
        <div className="flex items-center justify-between pt-6 border-t border-slate-200 dark:border-gray-700">
          <div className="flex items-center space-x-2">
            {isSaving && <Loader2 className="w-4 h-4 animate-spin text-purple-600 dark:text-purple-400" />}
            <span className="text-sm text-slate-600 dark:text-gray-400">
              {isSaving ? 'Saving...' : 'Changes are saved automatically'}
            </span>
          </div>
          <button
            type="submit"
            disabled={isSaving || isGuest}
            className={`px-6 py-2 rounded-lg font-medium transition-all duration-200 ${
              isSaving || isGuest
                ? 'bg-slate-100 dark:bg-gray-700 text-slate-400 dark:text-gray-500 cursor-not-allowed'
                : 'bg-purple-600 text-white hover:bg-purple-700 hover:shadow-md hover:shadow-purple-500/25 active:scale-95'
            }`}
          >
            {isSaving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </form>
    </div>
  );
} 