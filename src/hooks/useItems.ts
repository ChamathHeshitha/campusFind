import { useCallback, useEffect, useState } from 'react';
import { env } from '@/lib/env';
import { itemsService } from '@/services';
import type { ItemFilters, LostFoundItem } from '@/types';

interface UseItemsResult {
  items: LostFoundItem[];
  isLoading: boolean;
  error: string | null;
  isConfigured: boolean;
  refetch: () => Promise<void>;
}

export function useItems(filters: ItemFilters = {}): UseItemsResult {
  const [items, setItems] = useState<LostFoundItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(env.isSupabaseConfigured);
  const [error, setError] = useState<string | null>(null);

  const { search, type, status, category, campusLocation, limit } = filters;

  const refetch = useCallback(async () => {
    if (!env.isSupabaseConfigured) {
      setItems([]);
      setIsLoading(false);
      setError(null);
      return;
    }

    setIsLoading(true);
    setError(null);

    const result = await itemsService.fetchItems({
      search,
      type,
      status,
      category,
      campusLocation,
      limit,
    });

    if (result.error) {
      setError(result.error);
      setItems([]);
    } else {
      setItems(result.data ?? []);
    }

    setIsLoading(false);
  }, [search, type, status, category, campusLocation, limit]);

  useEffect(() => {
    if (!env.isSupabaseConfigured) {
      return;
    }

    let isMounted = true;

    void itemsService
      .fetchItems({ search, type, status, category, campusLocation, limit })
      .then((result) => {
        if (!isMounted) return;
        if (result.error) {
          setError(result.error);
          setItems([]);
        } else {
          setError(null);
          setItems(result.data ?? []);
        }
        setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [search, type, status, category, campusLocation, limit]);

  return {
    items,
    isLoading,
    error,
    isConfigured: env.isSupabaseConfigured,
    refetch,
  };
}
