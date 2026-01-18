import { useMemo } from 'react';
import { usePlayerStats } from '@/hooks/usePlayerStats';
import { TREND_PLAYERS } from '@/lib/constants/trendPlayers';

type TrendDirection = 'up' | 'down';

type TrendPlayer = {
  id: string;
  name: string;
  stat: string;
  trend: TrendDirection;
};

type TrendSection = {
  title: 'Points' | 'Assists' | 'Rebounds';
  data: TrendPlayer[];
};


function average(values: number[]): number {
  return values.reduce((a, b) => a + b, 0) / values.length;
}

function computeTrend(
  games: any[],
  statKey: 'points' | 'assists' | 'rebounds'
): { label: string; trend: TrendDirection } {
  const validGames = games.filter(g => g.minutesPlayed > 0);

  if (validGames.length < 5) {
    return { label: '—', trend: 'down' };
  }

  const last5 = validGames.slice(-5).map(g => g[statKey]);
  const last10 = validGames.slice(-10).map(g => g[statKey]);

  const last5Avg = average(last5);
  const last10Avg = average(last10);

  return {
    label: `${last5Avg.toFixed(1)} ${statKey[0].toUpperCase()}PG`,
    trend: last5Avg > last10Avg ? 'up' : 'down',
  };
}

export function useComputedTrends(): TrendSection[] {
  const pointStats = TREND_PLAYERS.points.map(p => ({
    player: p,
    stats: usePlayerStats(p.id),
  }));

  const assistStats = TREND_PLAYERS.assists.map(p => ({
    player: p,
    stats: usePlayerStats(p.id),
  }));

  const reboundStats = TREND_PLAYERS.rebounds.map(p => ({
    player: p,
    stats: usePlayerStats(p.id),
  }));

  return useMemo(() => {
    function buildSection(
      title: TrendSection['title'],
      key: 'points' | 'assists' | 'rebounds',
      entries: typeof pointStats
    ): TrendSection {
      return {
        title,
        data: entries.map(({ player, stats }) => {
          const result = computeTrend(stats.games, key);

          return {
            id: String(player.id),
            name: player.name,
            stat: result.label,
            trend: result.trend,
          };
        }),
      };
    }

    return [
      buildSection('Points', 'points', pointStats),
      buildSection('Assists', 'assists', assistStats),
      buildSection('Rebounds', 'rebounds', reboundStats),
    ];
  }, [
    pointStats.map(p => p.stats.games.length).join(','),
    assistStats.map(p => p.stats.games.length).join(','),
    reboundStats.map(p => p.stats.games.length).join(','),
  ]);
}
