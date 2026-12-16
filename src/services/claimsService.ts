import { getSupabaseClient } from '@/lib/supabase';
import type { ClaimRow, ClaimStatus, CreateClaimInput, ItemClaim, ItemType, ServiceResult } from '@/types';

type ClaimWithRelations = ClaimRow & {
  claimant?: { full_name: string } | null;
  item?: { title: string; type: ItemType; reporter_id: string } | null;
};

function mapClaimRow(row: ClaimWithRelations): ItemClaim {
  return {
    id: row.id,
    itemId: row.item_id,
    itemTitle: row.item?.title ?? undefined,
    itemType: row.item?.type ?? undefined,
    claimantId: row.claimant_id,
    claimantName: row.claimant?.full_name ?? undefined,
    status: row.status,
    proofDescription: row.proof_description,
    reviewerNotes: row.reviewer_notes,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export const claimsService = {
  async fetchMyClaims(claimantId: string): Promise<ServiceResult<ItemClaim[]>> {
    try {
      const client = getSupabaseClient();
      const { data, error } = await client
        .from('claims')
        .select('*, claimant:profiles(full_name), item:items(title, type, reporter_id)')
        .eq('claimant_id', claimantId)
        .order('created_at', { ascending: false });

      if (error) {
        return { data: null, error: error.message };
      }

      return {
        data: (data as unknown as ClaimWithRelations[]).map(mapClaimRow),
        error: null,
      };
    } catch (err) {
      return {
        data: null,
        error: err instanceof Error ? err.message : 'Failed to fetch your claims.',
      };
    }
  },

  async fetchIncomingClaims(reporterId: string): Promise<ServiceResult<ItemClaim[]>> {
    try {
      const client = getSupabaseClient();
      const { data, error } = await client
        .from('claims')
        .select('*, claimant:profiles(full_name), item:items!inner(title, type, reporter_id)')
        .eq('item.reporter_id', reporterId)
        .order('created_at', { ascending: false });

      if (error) {
        return { data: null, error: error.message };
      }

      return {
        data: (data as unknown as ClaimWithRelations[]).map(mapClaimRow),
        error: null,
      };
    } catch (err) {
      return {
        data: null,
        error: err instanceof Error ? err.message : 'Failed to fetch incoming requests.',
      };
    }
  },

  async fetchUserClaimForItem(
    itemId: string,
    claimantId: string,
  ): Promise<ServiceResult<ItemClaim | null>> {
    try {
      const client = getSupabaseClient();
      const { data, error } = await client
        .from('claims')
        .select('*, claimant:profiles(full_name)')
        .eq('item_id', itemId)
        .eq('claimant_id', claimantId)
        .maybeSingle();

      if (error) {
        return { data: null, error: error.message };
      }

      return {
        data: data ? mapClaimRow(data as unknown as ClaimWithRelations) : null,
        error: null,
      };
    } catch (err) {
      return {
        data: null,
        error: err instanceof Error ? err.message : 'Failed to check existing request.',
      };
    }
  },

  async submitClaim(
    claimantId: string,
    input: CreateClaimInput,
  ): Promise<ServiceResult<ItemClaim>> {
    try {
      const client = getSupabaseClient();
      const { data, error } = await client
        .from('claims')
        .insert({
          item_id: input.itemId,
          claimant_id: claimantId,
          proof_description: input.proofDescription.trim(),
        })
        .select('*, claimant:profiles(full_name), item:items(title, type, reporter_id)')
        .single();

      if (error) {
        return { data: null, error: error.message };
      }

      return { data: mapClaimRow(data as unknown as ClaimWithRelations), error: null };
    } catch (err) {
      return {
        data: null,
        error: err instanceof Error ? err.message : 'Failed to submit request.',
      };
    }
  },

  async updateClaimStatus(
    claimId: string,
    status: ClaimStatus,
    reviewerNotes?: string,
  ): Promise<ServiceResult<ItemClaim>> {
    try {
      const client = getSupabaseClient();
      const { data, error } = await client
        .from('claims')
        .update({
          status,
          reviewer_notes: reviewerNotes?.trim() || null,
        })
        .eq('id', claimId)
        .select('*, claimant:profiles(full_name), item:items(title, type, reporter_id)')
        .single();

      if (error) {
        return { data: null, error: error.message };
      }

      return { data: mapClaimRow(data as unknown as ClaimWithRelations), error: null };
    } catch (err) {
      return {
        data: null,
        error: err instanceof Error ? err.message : 'Failed to update request status.',
      };
    }
  },
};
