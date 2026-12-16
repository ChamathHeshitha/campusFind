import { useCallback, useEffect, useState } from 'react';
import { env } from '@/lib/env';
import { itemsService } from '@/services';
import type { ItemStats } from '@/types';

const EMPTY_STATS: ItemStats = {
  totalLostOpen: 0,
  totalFoundOpen: 0,
  totalResolved: 0,
};

export function useItemStats() {
  const [stats, setStats] = useState<ItemStats>(EMPTY_STATS);
  const [isLoading, setIsLoading] = useState<boolean>(env.isSupabaseConfigured);
  const [error, setError] = useState<string | null>(null);

  const refetch = useCallback(async () => {
    if (!env.isSupabaseConfigured) {
      setStats(EMPTY_STATS);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    const result = await itemsService.fetchItemStats();
    if (result.error) {
      setError(result.error);
    } else if (result.data) {
      setStats(result.data);
      setError(null);
    }
    setIsLoading(false);
  }, []);

  useEffect(() => {
    if (!env.isSupabaseConfigured) {
      return;
    }

    let isMounted = true;

    void itemsService.fetchItemStats().then((result) => {
      if (!isMounted) return;
      if (result.error) {
        setError(result.error);
      } else if (result.data) {
        setStats(result.data);
        setError(null);
      }
      setIsLoading(false);
    });

    return () => {
      isMounted = false;
    };
  }, []);

  return {
    stats,
    isLoading,
    error,
    isConfigured: env.isSupabaseConfigured,
    refetch,
  };
}
