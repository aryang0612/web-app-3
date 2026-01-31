import { getSupabaseClient } from '../supabase';

export interface UploadResult {
  url: string;
  path: string;
}

/**
 * Upload a profile picture to Supabase Storage
 * @param file The image file to upload
 * @param userId The user ID to use for the file path
 * @returns Promise with the uploaded file URL and path
 */
export async function uploadProfilePicture(file: File, userId: string): Promise<UploadResult> {
  const supabase = getSupabaseClient();
  
  if (!supabase) {
    throw new Error('Supabase client not available');
  }

  // Validate file type
  if (!file.type.startsWith('image/')) {
    throw new Error('File must be an image');
  }

  // Validate file size (5MB limit)
  if (file.size > 5 * 1024 * 1024) {
    throw new Error('File size must be less than 5MB');
  }

  // Get file extension
  const fileExt = file.name.split('.').pop();
  const fileName = `${userId}/profile.${fileExt}`;

  try {
    // Upload the file to Supabase Storage
    const { data, error } = await supabase.storage
      .from('profile-pictures')
      .upload(fileName, file, {
        cacheControl: '3600',
        upsert: true // Replace existing file
      });

    if (error) {
      console.error('Upload error:', error);
      throw new Error(`Upload failed: ${error.message}`);
    }

    // Get the public URL
    const { data: { publicUrl } } = supabase.storage
      .from('profile-pictures')
      .getPublicUrl(data.path);

    return {
      url: publicUrl,
      path: data.path
    };
  } catch (error) {
    console.error('Error uploading file:', error);
    throw error;
  }
}

/**
 * Delete a profile picture from Supabase Storage
 * @param path The file path to delete
 */
export async function deleteProfilePicture(path: string): Promise<void> {
  const supabase = getSupabaseClient();
  
  if (!supabase) {
    throw new Error('Supabase client not available');
  }

  try {
    const { error } = await supabase.storage
      .from('profile-pictures')
      .remove([path]);

    if (error) {
      console.error('Delete error:', error);
      throw new Error(`Delete failed: ${error.message}`);
    }
  } catch (error) {
    console.error('Error deleting file:', error);
    throw error;
  }
}

/**
 * Validate image file before upload
 * @param file The file to validate
 * @returns Promise that resolves if file is valid, rejects with error message if not
 */
export function validateImageFile(file: File): Promise<void> {
  return new Promise((resolve, reject) => {
    // Check file type
    if (!file.type.startsWith('image/')) {
      reject(new Error('Please select a valid image file'));
      return;
    }

    // Check file size (5MB limit)
    if (file.size > 5 * 1024 * 1024) {
      reject(new Error('Image size must be less than 5MB'));
      return;
    }

    // Check if it's actually an image by trying to load it
    const img = new Image();
    const url = URL.createObjectURL(file);
    
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve();
    };
    
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Invalid image file'));
    };
    
    img.src = url;
  });
} 