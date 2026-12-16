import type { ClaimStatus, Database, ItemType } from './database';

export type ClaimRow = Database['public']['Tables']['claims']['Row'];

export interface ItemClaim {
  id: string;
  itemId: string;
  itemTitle?: string;
  itemType?: ItemType;
  claimantId: string;
  claimantName?: string;
  status: ClaimStatus;
  proofDescription: string;
  reviewerNotes: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateClaimInput {
  itemId: string;
  proofDescription: string;
}
