import type { ItemCategory, SelectOption } from '@/types';

export const ITEM_CATEGORIES: readonly SelectOption<ItemCategory>[] = [
  { value: 'electronics', label: 'Electronics & Chargers' },
  { value: 'documents_ids', label: 'Student IDs & Documents' },
  { value: 'keys_cards', label: 'Keys & Access Cards' },
  { value: 'bags_backpacks', label: 'Bags & Backpacks' },
  { value: 'clothing_accessories', label: 'Clothing & Accessories' },
  { value: 'books_stationery', label: 'Books & Stationery' },
  { value: 'jewelry_watches', label: 'Watches & Eyewear' },
  { value: 'other', label: 'Other Campus Items' },
] as const;

export const CATEGORY_LABEL_MAP: Record<string, string> = Object.fromEntries(
  ITEM_CATEGORIES.map((category) => [category.value, category.label]),
);
