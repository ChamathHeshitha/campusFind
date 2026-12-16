import { CheckCircle2 } from 'lucide-react';
import { ITEM_STATUS_META, ITEM_TYPE_META } from '@/constants';
import type { ItemStatus, ItemType } from '@/types';
import { cn } from '@/utils';

interface ItemStatusBadgeProps {
  type: ItemType;
  status: ItemStatus;
}

export function ItemStatusBadge({ type, status }: ItemStatusBadgeProps) {
  const typeMeta = ITEM_TYPE_META[type];
  const statusMeta = ITEM_STATUS_META[status];

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <span
        className={cn(
          'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold',
          typeMeta.badgeClass,
        )}
      >
        <span className={cn('h-1.5 w-1.5 rounded-full', typeMeta.dotClass)} />
        {typeMeta.label}
      </span>

      <span
        className={cn(
          'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold',
          statusMeta.badgeClass,
        )}
      >
        {status === 'resolved' ? (
          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
        ) : (
          <span className={cn('h-1.5 w-1.5 rounded-full', statusMeta.dotClass)} />
        )}
        {statusMeta.label}
      </span>
    </div>
  );
}
