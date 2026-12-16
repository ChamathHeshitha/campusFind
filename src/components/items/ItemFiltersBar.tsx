import { RotateCcw, Search } from 'lucide-react';
import { Button, Input, Select } from '@/components/ui';
import { CAMPUS_LOCATIONS, ITEM_CATEGORIES } from '@/constants';
import type { ItemFilters, ItemStatus, ItemType } from '@/types';
import { cn } from '@/utils';

interface ItemFiltersBarProps {
  filters: ItemFilters;
  searchInput: string;
  onSearchChange: (value: string) => void;
  onFilterChange: (patch: Partial<ItemFilters>) => void;
  onReset: () => void;
}

const TYPE_TABS: ReadonlyArray<{ value: ItemType | 'all'; label: string }> = [
  { value: 'all', label: 'All Reports' },
  { value: 'lost', label: 'Lost' },
  { value: 'found', label: 'Found' },
];

const STATUS_OPTIONS = [
  { value: 'open', label: 'Active Only' },
  { value: 'claimed', label: 'Claim Pending' },
  { value: 'resolved', label: 'Resolved (Returned)' },
] as const;

export function ItemFiltersBar({
  filters,
  searchInput,
  onSearchChange,
  onFilterChange,
  onReset,
}: ItemFiltersBarProps) {
  const activeType = filters.type ?? 'all';

  return (
    <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-4 shadow-xs sm:p-5">
      <div className="flex flex-col gap-4">
        {/* Top Row: Type Toggle + Search */}
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div
            role="tablist"
            aria-label="Filter by report type"
            className="inline-flex rounded-xl bg-zinc-950 p-1 self-start border border-zinc-800"
          >
            {TYPE_TABS.map((tab) => {
              const isActive = activeType === tab.value;
              return (
                <button
                  key={tab.value}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => onFilterChange({ type: tab.value })}
                  className={cn(
                    'rounded-lg px-4 py-1.5 text-sm font-medium transition-all cursor-pointer',
                    isActive
                      ? 'bg-orange-500 text-white shadow-xs'
                      : 'text-zinc-400 hover:text-orange-400',
                  )}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="w-full lg:max-w-md">
            <Input
              value={searchInput}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder="Search items, descriptions, or buildings..."
              aria-label="Search lost and found items"
              leftIcon={<Search className="h-4 w-4" aria-hidden="true" />}
            />
          </div>
        </div>

        {/* Bottom Row: Category, Location, Status, Reset */}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Select
            aria-label="Filter by category"
            placeholder="All Categories"
            options={ITEM_CATEGORIES}
            value={filters.category ?? 'all'}
            onChange={(event) => onFilterChange({ category: event.target.value })}
          />

          <Select
            aria-label="Filter by campus location"
            placeholder="All Campus Locations"
            options={CAMPUS_LOCATIONS}
            value={filters.campusLocation ?? 'all'}
            onChange={(event) => onFilterChange({ campusLocation: event.target.value })}
          />

          <Select
            aria-label="Filter by case status"
            placeholder="All Statuses"
            options={STATUS_OPTIONS}
            value={filters.status ?? 'all'}
            onChange={(event) =>
              onFilterChange({ status: event.target.value as ItemStatus | 'all' })
            }
          />

          <Button
            variant="outline"
            onClick={onReset}
            leftIcon={<RotateCcw className="h-4 w-4" aria-hidden="true" />}
            className="w-full"
          >
            Reset Filters
          </Button>
        </div>
      </div>
    </div>
  );
}
