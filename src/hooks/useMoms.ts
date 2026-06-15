import { useCallback } from 'react';
import { useAppStore } from '../store/store';
import { searchMoms } from '../api/api';

export function useMoms() {
  const { moms, setMoms, filters, position, setIsLoading } = useAppStore();

  const fetchMoms = useCallback(async () => {
    if (!position) return;

    setIsLoading(true);
    try {
      const results = await searchMoms(
        position.latitude,
        position.longitude,
        filters
      );
      setMoms(results);
    } catch (e) {
      console.error('Failed to fetch moms:', e);
    } finally {
      setIsLoading(false);
    }
  }, [position, filters, setMoms, setIsLoading]);

  return { moms, fetchMoms };
}