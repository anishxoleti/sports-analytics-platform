import type { ParsedQuery } from '@/types/ai';


function sortByDateDesc(games: any[]) {
  return [...games].sort(
    (a, b) =>
      new Date(b.date).getTime() -
      new Date(a.date).getTime()
  );
}


export function computePlayerLastNGames(
  q: ParsedQuery,
  games: any[]
) {
  if (!q.stat || !q.lastN || !games.length) return null;

  const playedGames = games.filter(
    g =>
      Number(g.minutes) > 0 &&
      typeof g[q.stat] === 'number'
  );

  if (playedGames.length === 0) return null;

  const recentGames = sortByDateDesc(playedGames).slice(
    0,
    q.lastN
  );

  if (recentGames.length === 0) return null;

  const total = recentGames.reduce(
    (sum, g) => sum + g[q.stat],
    0
  );

  const average = total / recentGames.length;

  return {
    average: Number(average.toFixed(1)),
    sampleSize: recentGames.length,
    window: q.lastN,
  };
}


export function computePlayerHomeAwaySplit(
  q: ParsedQuery,
  games: any[],
  location: 'home' | 'away'
) {
  if (!q.stat || !games.length) return null;

  const filtered = games.filter(
    g =>
      g.homeAway === location &&
      Number(g.minutes) > 0 &&
      typeof g[q.stat] === 'number'
  );

  if (filtered.length === 0) return null;

  const total = filtered.reduce(
    (sum, g) => sum + g[q.stat],
    0
  );

  const average = total / filtered.length;

  return {
    average: Number(average.toFixed(1)),
    sampleSize: filtered.length,
    location,
  };
}
