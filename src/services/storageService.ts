import { getSupabaseClient, STORAGE_BUCKETS } from '@/lib/supabase';
import type { ServiceResult } from '@/types';
import { validateImageFile } from '@/utils';

export interface UploadedImage {
  publicUrl: string;
  storagePath: string;
}

export const storageService = {
  async uploadItemImage(userId: string, file: File): Promise<ServiceResult<UploadedImage>> {
    const validationError = validateImageFile(file);
    if (validationError) {
      return { data: null, error: validationError };
    }

    try {
      const client = getSupabaseClient();
      const extension = file.name.split('.').pop()?.toLowerCase() ?? 'jpg';
      const uniqueName = `${crypto.randomUUID()}.${extension}`;
      const storagePath = `${userId}/${uniqueName}`;

      const { error: uploadError } = await client.storage
        .from(STORAGE_BUCKETS.ITEM_IMAGES)
        .upload(storagePath, file, {
          cacheControl: '3600',
          upsert: false,
        });

      if (uploadError) {
        return { data: null, error: uploadError.message };
      }

      const { data: urlData } = client.storage
        .from(STORAGE_BUCKETS.ITEM_IMAGES)
        .getPublicUrl(storagePath);

      return {
        data: {
          publicUrl: urlData.publicUrl,
          storagePath,
        },
        error: null,
      };
    } catch (err) {
      return {
        data: null,
        error: err instanceof Error ? err.message : 'Failed to upload image.',
      };
    }
  },

  async deleteItemImage(storagePath: string): Promise<ServiceResult<null>> {
    try {
      const client = getSupabaseClient();
      const { error } = await client.storage
        .from(STORAGE_BUCKETS.ITEM_IMAGES)
        .remove([storagePath]);

      return { data: null, error: error ? error.message : null };
    } catch (err) {
      return {
        data: null,
        error: err instanceof Error ? err.message : 'Failed to delete image.',
      };
    }
  },
};
