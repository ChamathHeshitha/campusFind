import { getSupabaseClient, supabase } from '@/lib/supabase';
import type {
  CreateItemInput,
  ItemFilters,
  ItemRow,
  ItemStats,
  ItemStatus,
  LostFoundItem,
  ServiceResult,
} from '@/types';
import { storageService } from './storageService';

type ItemWithReporter = ItemRow & {
  reporter?: { full_name: string } | null;
};

function mapItemRow(row: ItemWithReporter): LostFoundItem {
  return {
    id: row.id,
    reporterId: row.reporter_id,
    reporterName: row.reporter?.full_name ?? undefined,
    type: row.type,
    status: row.status,
    title: row.title,
    description: row.description,
    category: row.category,
    campusLocation: row.campus_location,
    locationDetails: row.location_details,
    eventDate: row.event_date,
    imageUrl: row.image_url,
    imagePath: row.image_path,
    contactPreference: row.contact_preference,
    resolvedAt: row.resolved_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export const itemsService = {
  async fetchItems(filters: ItemFilters = {}): Promise<ServiceResult<LostFoundItem[]>> {
    if (!supabase) {
      return { data: [], error: null };
    }

    try {
      let query = supabase
        .from('items')
        .select('*, reporter:profiles(full_name)')
        .neq('status', 'archived')
        .order('created_at', { ascending: false });

      if (filters.type && filters.type !== 'all') {
        query = query.eq('type', filters.type);
      }

      if (filters.status && filters.status !== 'all') {
        query = query.eq('status', filters.status);
      }

      if (filters.category && filters.category !== 'all') {
        query = query.eq('category', filters.category);
      }

      if (filters.campusLocation && filters.campusLocation !== 'all') {
        query = query.eq('campus_location', filters.campusLocation);
      }

      if (filters.search?.trim()) {
        const term = filters.search.trim();
        query = query.or(
          `title.ilike.%${term}%,description.ilike.%${term}%,campus_location.ilike.%${term}%`,
        );
      }

      if (filters.limit) {
        query = query.limit(filters.limit);
      }

      const { data, error } = await query;

      if (error) {
        return { data: null, error: error.message };
      }

      const items = (data as unknown as ItemWithReporter[]).map(mapItemRow);
      return { data: items, error: null };
    } catch (err) {
      return {
        data: null,
        error: err instanceof Error ? err.message : 'Unable to fetch items.',
      };
    }
  },

  async fetchItemById(itemId: string): Promise<ServiceResult<LostFoundItem>> {
    try {
      const client = getSupabaseClient();
      const { data, error } = await client
        .from('items')
        .select('*, reporter:profiles(full_name)')
        .eq('id', itemId)
        .maybeSingle();

      if (error) {
        return { data: null, error: error.message };
      }

      if (!data) {
        return { data: null, error: 'Item report not found.' };
      }

      return { data: mapItemRow(data as unknown as ItemWithReporter), error: null };
    } catch (err) {
      return {
        data: null,
        error: err instanceof Error ? err.message : 'Unable to load item details.',
      };
    }
  },

  async fetchMyItems(userId: string): Promise<ServiceResult<LostFoundItem[]>> {
    try {
      const client = getSupabaseClient();
      const { data, error } = await client
        .from('items')
        .select('*, reporter:profiles(full_name)')
        .eq('reporter_id', userId)
        .order('created_at', { ascending: false });

      if (error) {
        return { data: null, error: error.message };
      }

      return {
        data: (data as unknown as ItemWithReporter[]).map(mapItemRow),
        error: null,
      };
    } catch (err) {
      return {
        data: null,
        error: err instanceof Error ? err.message : 'Unable to fetch your reported items.',
      };
    }
  },

  async fetchItemStats(): Promise<ServiceResult<ItemStats>> {
    if (!supabase) {
      return {
        data: { totalLostOpen: 0, totalFoundOpen: 0, totalResolved: 0 },
        error: null,
      };
    }

    try {
      const [lostRes, foundRes, resolvedRes] = await Promise.all([
        supabase
          .from('items')
          .select('*', { count: 'exact', head: true })
          .eq('type', 'lost')
          .eq('status', 'open'),
        supabase
          .from('items')
          .select('*', { count: 'exact', head: true })
          .eq('type', 'found')
          .eq('status', 'open'),
        supabase
          .from('items')
          .select('*', { count: 'exact', head: true })
          .eq('status', 'resolved'),
      ]);

      const firstError = lostRes.error ?? foundRes.error ?? resolvedRes.error;
      if (firstError) {
        return { data: null, error: firstError.message };
      }

      return {
        data: {
          totalLostOpen: lostRes.count ?? 0,
          totalFoundOpen: foundRes.count ?? 0,
          totalResolved: resolvedRes.count ?? 0,
        },
        error: null,
      };
    } catch (err) {
      return {
        data: null,
        error: err instanceof Error ? err.message : 'Unable to load campus statistics.',
      };
    }
  },

  async createItem(
    reporterId: string,
    input: CreateItemInput,
  ): Promise<ServiceResult<LostFoundItem>> {
    try {
      const client = getSupabaseClient();
      let imageUrl: string | null = null;
      let imagePath: string | null = null;

      if (input.imageFile) {
        const uploadResult = await storageService.uploadItemImage(reporterId, input.imageFile);
        if (uploadResult.error) {
          return { data: null, error: uploadResult.error };
        }
        imageUrl = uploadResult.data?.publicUrl ?? null;
        imagePath = uploadResult.data?.storagePath ?? null;
      }

      const { data, error } = await client
        .from('items')
        .insert({
          reporter_id: reporterId,
          type: input.type,
          title: input.title.trim(),
          description: input.description.trim(),
          category: input.category,
          campus_location: input.campusLocation,
          location_details: input.locationDetails?.trim() || null,
          event_date: input.eventDate,
          image_url: imageUrl,
          image_path: imagePath,
          contact_preference: input.contactPreference ?? 'in_app',
        })
        .select('*, reporter:profiles(full_name)')
        .single();

      if (error) {
        if (imagePath) {
          await storageService.deleteItemImage(imagePath);
        }
        return { data: null, error: error.message };
      }

      return { data: mapItemRow(data as unknown as ItemWithReporter), error: null };
    } catch (err) {
      return {
        data: null,
        error: err instanceof Error ? err.message : 'Failed to create item report.',
      };
    }
  },

  async updateItemStatus(itemId: string, status: ItemStatus): Promise<ServiceResult<LostFoundItem>> {
    try {
      const client = getSupabaseClient();
      const { data, error } = await client
        .from('items')
        .update({
          status,
          resolved_at: status === 'resolved' ? new Date().toISOString() : null,
        })
        .eq('id', itemId)
        .select('*, reporter:profiles(full_name)')
        .single();

      if (error) {
        return { data: null, error: error.message };
      }

      return { data: mapItemRow(data as unknown as ItemWithReporter), error: null };
    } catch (err) {
      return {
        data: null,
        error: err instanceof Error ? err.message : 'Failed to update item status.',
      };
    }
  },

  async deleteItem(itemId: string, imagePath?: string | null): Promise<ServiceResult<null>> {
    try {
      const client = getSupabaseClient();
      const { error } = await client.from('items').delete().eq('id', itemId);

      if (error) {
        return { data: null, error: error.message };
      }

      if (imagePath) {
        await storageService.deleteItemImage(imagePath);
      }

      return { data: null, error: null };
    } catch (err) {
      return {
        data: null,
        error: err instanceof Error ? err.message : 'Failed to delete item report.',
      };
    }
  },
};
