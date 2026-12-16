import type { Database, ItemStatus, ItemType } from './database';

export type ItemRow = Database['public']['Tables']['items']['Row'];
export type ItemInsert = Database['public']['Tables']['items']['Insert'];
export type ItemUpdate = Database['public']['Tables']['items']['Update'];

export type ItemCategory =
  | 'electronics'
  | 'documents_ids'
  | 'keys_cards'
  | 'bags_backpacks'
  | 'clothing_accessories'
  | 'books_stationery'
  | 'jewelry_watches'
  | 'other';

export interface LostFoundItem {
  id: string;
  reporterId: string;
  reporterName?: string;
  type: ItemType;
  status: ItemStatus;
  title: string;
  description: string;
  category: ItemCategory | string;
  campusLocation: string;
  locationDetails: string | null;
  eventDate: string;
  imageUrl: string | null;
  imagePath: string | null;
  contactPreference: string | null;
  resolvedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateItemInput {
  type: ItemType;
  title: string;
  description: string;
  category: ItemCategory | string;
  campusLocation: string;
  locationDetails?: string;
  eventDate: string;
  imageFile?: File | null;
  contactPreference?: string;
}

export interface UpdateItemInput {
  title?: string;
  description?: string;
  category?: ItemCategory | string;
  campusLocation?: string;
  locationDetails?: string | null;
  eventDate?: string;
  status?: ItemStatus;
  resolvedAt?: string | null;
}

export interface ItemFilters {
  search?: string;
  type?: ItemType | 'all';
  status?: ItemStatus | 'all';
  category?: string;
  campusLocation?: string;
  limit?: number;
}

export interface ItemStats {
  totalLostOpen: number;
  totalFoundOpen: number;
  totalResolved: number;
}
