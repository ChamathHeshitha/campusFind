import { PlusCircle } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ItemFiltersBar, ItemGrid } from '@/components/items';
import { PageHeader } from '@/components/layout';
import { Button } from '@/components/ui';
import { useDebounce, useItems } from '@/hooks';
import type { ItemFilters } from '@/types';

const INITIAL_FILTERS: ItemFilters = {
  type: 'all',
  status: 'all',
  category: 'all',
  campusLocation: 'all',
};

export function BrowsePage() {
  const [searchInput, setSearchInput] = useState('');
  const [filters, setFilters] = useState<ItemFilters>(INITIAL_FILTERS);
  const debouncedSearch = useDebounce(searchInput, 300);

  const { items, isLoading, error, isConfigured, refetch } = useItems({
    ...filters,
    search: debouncedSearch,
  });

  const handleFilterChange = (patch: Partial<ItemFilters>) => {
    setFilters((prev) => ({ ...prev, ...patch }));
  };

  const handleReset = () => {
    setSearchInput('');
    setFilters(INITIAL_FILTERS);
  };

  return (
    <div>
      <PageHeader
        badge="Live Campus Directory"
        title="Browse Lost & Found Items"
        description="Search active lost reports, found belongings, and green resolved reunions across university buildings."
        actions={
          <Link to="/report">
            <Button leftIcon={<PlusCircle className="h-4 w-4" aria-hidden="true" />}>
              Report Item
            </Button>
          </Link>
        }
      />

      <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <ItemFiltersBar
          filters={filters}
          searchInput={searchInput}
          onSearchChange={setSearchInput}
          onFilterChange={handleFilterChange}
          onReset={handleReset}
        />

        <div className="flex items-center justify-between text-xs font-medium text-zinc-400">
          <span>
            {isLoading
              ? 'Querying Supabase...'
              : `Showing ${items.length} ${items.length === 1 ? 'report' : 'reports'}`}
          </span>
        </div>

        <ItemGrid
          items={items}
          isLoading={isLoading}
          error={error}
          isConfigured={isConfigured}
          emptyTitle="No matching items found"
          emptyDescription="Try clearing a filter or adjusting your search keywords, or submit a new campus report."
          onRetry={refetch}
        />
      </div>
    </div>
  );
}
