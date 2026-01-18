import type { ParsedQuery } from '@/types/ai';

export function computePlayerSeasonAverage(
  q: ParsedQuery,
  games: any[]
) {
  if (!q.stat || !games.length) return null;

  const playedGames = games.filter(
    g => Number(g.minutes) > 0 && typeof g[q.stat] === 'number'
  );

  if (playedGames.length === 0) return null;

  const total = playedGames.reduce(
    (sum, g) => sum + g[q.stat],
    0
  );

  const average = total / playedGames.length;

  return {
    average: Number(average.toFixed(1)),
    gamesPlayed: playedGames.length,
    totalGames: games.length,
  };
}
