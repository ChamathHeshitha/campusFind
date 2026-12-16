import { ArrowRight, Calendar, MapPin, PackageSearch, Tag } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardFooter } from '@/components/ui';
import type { LostFoundItem } from '@/types';
import {
  cn,
  formatDisplayDate,
  formatRelativeTime,
  getCategoryLabel,
  truncateText,
} from '@/utils';
import { ItemStatusBadge } from './ItemStatusBadge';

interface ItemCardProps {
  item: LostFoundItem;
  footerActions?: ReactNode;
}

export function ItemCard({ item, footerActions }: ItemCardProps) {
  const isResolved = item.status === 'resolved';

  return (
    <Card
      hoverable
      className={cn(
        'flex h-full flex-col overflow-hidden',
        isResolved && 'border-emerald-500/40',
      )}
    >
      {/* Image or clean placeholder */}
      <div className="relative h-44 w-full overflow-hidden bg-zinc-950">
        {item.imageUrl ? (
          <img
            src={item.imageUrl}
            alt={item.title}
            className="h-full w-full object-cover"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-zinc-600">
            <PackageSearch className="h-9 w-9 text-orange-500/60" aria-hidden="true" />
            <span className="text-xs font-medium text-zinc-500">No photo uploaded</span>
          </div>
        )}
        <div className="absolute left-3 top-3">
          <ItemStatusBadge type={item.type} status={item.status} />
        </div>
      </div>

      <CardContent className="flex flex-1 flex-col gap-3">
        <div>
          <h3 className="line-clamp-1 text-base font-bold text-white">{item.title}</h3>
          <p className="mt-1 text-sm leading-relaxed text-zinc-400">
            {truncateText(item.description, 110)}
          </p>
        </div>

        <dl className="mt-auto space-y-1.5 pt-2 text-xs text-zinc-400">
          <div className="flex items-center gap-2">
            <Tag className="h-3.5 w-3.5 shrink-0 text-orange-400" aria-hidden="true" />
            <dd className="truncate">{getCategoryLabel(item.category)}</dd>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-orange-500" aria-hidden="true" />
            <dd className="truncate">{item.campusLocation}</dd>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="h-3.5 w-3.5 shrink-0 text-zinc-500" aria-hidden="true" />
            <dd>{formatDisplayDate(item.eventDate)}</dd>
          </div>
        </dl>
      </CardContent>

      <CardFooter className="flex flex-col gap-2.5 text-xs">
        <div className="flex w-full items-center justify-between">
          <span className="text-zinc-500">{formatRelativeTime(item.createdAt)}</span>
          <Link
            to={`/items/${item.id}`}
            className="inline-flex items-center gap-1 font-semibold text-orange-400 transition-colors hover:text-orange-300"
          >
            View details
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
        {footerActions && (
          <div className="flex w-full flex-wrap items-center gap-2 border-t border-zinc-800 pt-2.5">
            {footerActions}
          </div>
        )}
      </CardFooter>
    </Card>
  );
}
