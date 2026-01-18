import { useEffect, useState } from 'react';
import { fetchPlayerGameStats, GameStat } from '@/lib/api/balldontlie';

type MarginType = 'close' | 'moderate' | 'blowout';
type RestType = 'rested' | 'b2b';

type NormalizedGame = {
  game: string;
  date: string;
  points: number;
  assists: number;
  rebounds: number;
  minutesPlayed: number;
  homeAway: 'home' | 'away';
  opponentId: number;
  margin: MarginType;
  rest: RestType;
};

function getMarginType(diff: number): MarginType {
  if (diff <= 5) return 'close';
  if (diff <= 12) return 'moderate';
  return 'blowout';
}

function daysBetween(a: Date, b: Date) {
  return Math.round(
    (b.getTime() - a.getTime()) / (1000 * 60 * 60 * 24)
  );
}

function normalizeStats(stats: GameStat[]): NormalizedGame[] {
  const sorted = [...stats].sort(
    (a, b) =>
      new Date(a.game.date).getTime() -
      new Date(b.game.date).getTime()
  );

  return sorted.map((s, i) => {
    const isHome = s.team.id === s.game.home_team_id;

    const isoDate = s.game.date.split('T')[0];
    const [, month, day] = isoDate.split('-');

    const displayDate = `${Number(month)}/${Number(day)}`;

    const homeScore = s.game.home_team_score;
    const awayScore = s.game.visitor_team_score;
    const marginDiff = Math.abs(homeScore - awayScore);

    let rest: RestType = 'rested';
    if (i > 0) {
      const prevDate = new Date(sorted[i - 1].game.date);
      const currDate = new Date(s.game.date);
      if (daysBetween(prevDate, currDate) === 1) {
        rest = 'b2b';
      }
    }

    return {
      game: displayDate,
      date: isoDate,
      points: s.pts,
      assists: s.ast,
      rebounds: s.reb,
      minutesPlayed: Number(s.min) || 0,
      homeAway: isHome ? 'home' : 'away',
      opponentId: isHome
        ? s.game.visitor_team_id
        : s.game.home_team_id,
      margin: getMarginType(marginDiff),
      rest,
    };
  });
}


export function usePlayerStats(playerId: number) {
  const [games, setGames] = useState<NormalizedGame[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!playerId) return;

    setLoading(true);
    fetchPlayerGameStats(playerId)
      .then(res => setGames(normalizeStats(res.data)))
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, [playerId]);

  return { games, loading, error };
}
