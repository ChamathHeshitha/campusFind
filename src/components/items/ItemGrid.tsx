import { PackageOpen, PlusCircle } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Alert, Button, EmptyState, Spinner } from '@/components/ui';
import type { LostFoundItem } from '@/types';
import { ItemCard } from './ItemCard';

interface ItemGridProps {
  items: LostFoundItem[];
  isLoading: boolean;
  error: string | null;
  isConfigured: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  onRetry?: () => void;
  renderItemActions?: (item: LostFoundItem) => ReactNode;
}

export function ItemGrid({
  items,
  isLoading,
  error,
  isConfigured,
  emptyTitle = 'No campus reports match your view',
  emptyDescription = 'Once students or staff submit reports in Supabase, they will appear here automatically.',
  onRetry,
  renderItemActions,
}: ItemGridProps) {
  if (isLoading) {
    return <Spinner label="Loading campus items from Supabase..." />;
  }

  if (error) {
    return (
      <Alert
        variant="error"
        title="Could not load items from Supabase"
        action={
          onRetry && (
            <Button variant="outline" size="sm" onClick={onRetry}>
              Try Again
            </Button>
          )
        }
      >
        {error}
      </Alert>
    );
  }

  if (items.length === 0) {
    return (
      <EmptyState
        icon={<PackageOpen className="h-6 w-6" aria-hidden="true" />}
        title={isConfigured ? emptyTitle : 'Supabase connection pending'}
        description={
          isConfigured
            ? emptyDescription
            : 'Configure your Supabase environment variables and database schema to browse live Lost & Found records.'
        }
        action={
          <Link to="/report">
            <Button leftIcon={<PlusCircle className="h-4 w-4" aria-hidden="true" />}>
              Report an Item
            </Button>
          </Link>
        }
      />
    );
  }

  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((item) => (
        <ItemCard
          key={item.id}
          item={item}
          footerActions={renderItemActions ? renderItemActions(item) : undefined}
        />
      ))}
    </div>
  );
}
