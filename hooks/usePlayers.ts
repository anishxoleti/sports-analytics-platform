import { useEffect, useState } from 'react';
import { fetchPlayers, Player } from '@/lib/api/balldontlie';

export function usePlayers(search: string) {
  const [players, setPlayers] = useState<Player[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const trimmed = search.trim().toLowerCase();

    if (trimmed.length < 2) {
      setPlayers([]);
      setLoading(false);
      return;
    }

    const terms = trimmed.split(/\s+/);
    const apiQuery = terms[0];

    setLoading(true);

    const timeout = setTimeout(() => {
      fetchPlayers(apiQuery)
        .then(res => {
          const filtered = res.data.filter(p => {
            const first = p.first_name.toLowerCase();
            const last = p.last_name.toLowerCase();

            if (terms.length === 1) {
              return (
                first.startsWith(terms[0]) ||
                last.startsWith(terms[0])
              );
            }

            return (
              first.startsWith(terms[0]) &&
              last.startsWith(terms[1])
            );
          });

          setPlayers(filtered);
        })
        .catch(() => setPlayers([]))
        .finally(() => setLoading(false));
    }, 300);

    return () => clearTimeout(timeout);
  }, [search]);

  return { players, loading };
}
