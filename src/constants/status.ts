import type { ItemStatus, ItemType } from '@/types';

export const ITEM_TYPE_META: Record<
  ItemType,
  { label: string; badgeClass: string; dotClass: string }
> = {
  lost: {
    label: 'Lost',
    badgeClass: 'bg-orange-500/20 text-orange-300 border-orange-500/40 backdrop-blur-xs',
    dotClass: 'bg-orange-500',
  },
  found: {
    label: 'Found',
    badgeClass: 'bg-zinc-900/90 text-orange-200 border-zinc-700 backdrop-blur-xs',
    dotClass: 'bg-orange-400',
  },
};

export const ITEM_STATUS_META: Record<
  ItemStatus,
  { label: string; badgeClass: string; dotClass: string }
> = {
  open: {
    label: 'Active',
    badgeClass: 'bg-zinc-900/90 text-zinc-200 border-zinc-700 backdrop-blur-xs',
    dotClass: 'bg-orange-400',
  },
  claimed: {
    label: 'Claim Pending',
    badgeClass: 'bg-amber-500/20 text-amber-300 border-amber-500/40 backdrop-blur-xs',
    dotClass: 'bg-amber-400',
  },
  resolved: {
    label: 'Resolved',
    badgeClass: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40 backdrop-blur-xs',
    dotClass: 'bg-emerald-400',
  },
  archived: {
    label: 'Archived',
    badgeClass: 'bg-zinc-800 text-zinc-400 border-zinc-700',
    dotClass: 'bg-zinc-500',
  },
};
