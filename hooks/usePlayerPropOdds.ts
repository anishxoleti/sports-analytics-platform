import { useEffect, useState } from 'react';
import { getPlayerPropOdds } from '@/lib/services/oddsService';
import type { NormalizedPropOdds, PropStat } from '@/types/odds';

export function usePlayerPropOdds(
  playerId: string | undefined,
  playerName: string | undefined,
  stat: PropStat
) {
  const [data, setData] = useState<NormalizedPropOdds | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  useEffect(() => {
    if (!playerId || !playerName) return;

    let isMounted = true;

    (async () => {
      try {
        setLoading(true);
        setError(null);

        const result = await getPlayerPropOdds(
          playerId,
          playerName,
          stat
        );

        if (isMounted) {
          console.log('HOOK RESULT:', result);
          setData(result);
          setLastUpdated(new Date());
          setError(null);
        }
      } catch (err) {
        if (isMounted) {
          console.error(err);
          setError('Failed to load odds');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    })();

    return () => {
      isMounted = false;
    };
  }, [playerId, playerName, stat]);

  return {
    data,
    loading,
    error,
    lastUpdated,
  };
}
