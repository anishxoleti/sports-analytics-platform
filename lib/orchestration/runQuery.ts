import type { ParsedQuery } from '@/types/ai';
import { getPlayerGames } from '@/lib/services/balldontlieService';
import { computePlayerSeasonAverage } from '@/lib/analytics/playerAverages';
import {
  computePlayerLastNGames,
  computePlayerHomeAwaySplit,
} from '@/lib/analytics/splits';

type AIResponse =
  | {
      mode: 'direct';
      title: string;
      summary: string;
      stats: Record<string, number>;
      sampleSize: number;
    }
  | {
      mode: 'proxy';
      title: string;
      summary: string;
      proxyUsed: string;
      stats: Record<string, number>;
      assumptions: string[];
    }
  | {
      mode: 'explanation_only';
      title: string;
      explanation: string;
    };


export async function runQuery(q: ParsedQuery): Promise<AIResponse> {
  const validation = validateQuery(q);
  if (!validation.ok) {
    return explanationOnly(validation.message!);
  }

  const games = await getPlayerGames(q.player);

  if (!games || games.length === 0) {
    return explanationOnly(
      `No game data available for ${q.player?.name}.`
    );
  }

  const direct = tryDirect(q, games);
  if (direct.ok) return direct.response;

  return explanationOnly(buildEducationalFallback(q));
}

function validateQuery(
  q: ParsedQuery
): { ok: boolean; message?: string } {
  if (!q.intent) {
    return { ok: false, message: 'Unable to determine intent.' };
  }

  if (q.intent !== 'explain_concept' && !q.player?.name) {
    return { ok: false, message: 'Player name is required.' };
  }

  return { ok: true };
}

function tryDirect(
  q: ParsedQuery,
  games: any[]
): { ok: true; response: AIResponse } | { ok: false } {
  console.log('TRY DIRECT INPUT', {
    intent: q.intent,
    stat: q.stat,
    location: q.location,
    gamesCount: games.length,
    sampleGame: games[0],
  });

  if (q.intent === 'player_trend' && q.stat) {
    const lastN = q.lastN ?? 5;

    const scopedGames = q.location
      ? games.filter(g => g.homeAway === q.location)
      : games;

    if (scopedGames.length < lastN) return { ok: false };


    const season = computePlayerSeasonAverage(q, scopedGames);
    const recent = computePlayerLastNGames(
      {
        intent: 'player_last_n',
        player: q.player,
        stat: q.stat,
        lastN,
        season: q.season,
      },
      scopedGames
    );

    if (!season || !recent) return { ok: false };

    const delta = Number(
      (recent.average - season.average).toFixed(1)
    );

    let direction: 'up' | 'down' | 'flat' = 'flat';
    if (delta > 1) direction = 'up';
    else if (delta < -1) direction = 'down';

    return {
      ok: true,
      response: {
        mode: 'direct',
        title: `${q.player!.name} – Trend Analysis`,
        summary: buildTrendSummary({
          name: q.player!.name,
          stat: q.stat,
          lastN,
          recentAvg: recent.average,
          seasonAvg: season.average,
          delta,
          direction,
          location: q.location,
        }),
        stats: {
          recent: recent.average,
          season: season.average,
          delta,
        },
        sampleSize: recent.sampleSize,
      },
    };
  }


  if (q.intent === 'player_season_avg' && q.stat && q.location) {
    const result = computePlayerHomeAwaySplit(
      q,
      games,
      q.location
    );

    if (!result) return { ok: false };

    return {
      ok: true,
      response: {
        mode: 'direct',
        title: `${q.player!.name} (${q.location})`,
        summary: `${q.player!.name} averages ${result.average} ${q.stat} in ${q.location} games.`,
        stats: {
          average: result.average,
        },
        sampleSize: result.sampleSize,
      },
    };
  }

  if (q.intent === 'player_season_avg' && q.stat) {
    const result = computePlayerSeasonAverage(q, games);
    if (!result) return { ok: false };

    const { average, gamesPlayed, totalGames } = result;

    return {
      ok: true,
      response: {
        mode: 'direct',
        title: `${q.player!.name} Season Average`,
        summary: `${q.player!.name} averages ${average} ${q.stat} when active.`,
        stats: { average },
        sampleSize: gamesPlayed,
      },
    };
  }

  if (q.intent === 'player_last_n' && q.stat && q.lastN) {
    const result = computePlayerLastNGames(q, games);
    if (!result) return { ok: false };

    return {
      ok: true,
      response: {
        mode: 'direct',
        title: `${q.player!.name} – Last ${q.lastN} Games`,
        summary: `${q.player!.name} averages ${result.average} ${q.stat} over the last ${q.lastN} games.`,
        stats: { average: result.average },
        sampleSize: result.sampleSize,
      },
    };
  }

  return { ok: false };
}

function buildTrendSummary({
  name,
  stat,
  lastN,
  recentAvg,
  seasonAvg,
  delta,
  direction,
  location,
}: {
  name: string;
  stat: string;
  lastN: number;
  recentAvg: number;
  seasonAvg: number;
  delta: number;
  direction: 'up' | 'down' | 'flat';
  location?: 'home' | 'away';
}) {
  const scope = location ? ` in ${location} games` : '';

  if (direction === 'up') {
    return `${name} is trending up${scope} in ${stat}. Over the last ${lastN} games, he’s averaging ${recentAvg} compared to a ${scope.trim()} season average of ${seasonAvg} (+${delta}).`;
  }

  if (direction === 'down') {
    return `${name} is trending down${scope} in ${stat}. Over the last ${lastN} games, he’s averaging ${recentAvg} compared to a ${scope.trim()} season average of ${seasonAvg} (${delta}).`;
  }

  return `${name} is performing in line with his${scope} season average in ${stat} over the last ${lastN} games.`;
}


function explanationOnly(message: string): AIResponse {
  return {
    mode: 'explanation_only',
    title: 'Analysis unavailable',
    explanation: message,
  };
}

function buildEducationalFallback(_q: ParsedQuery): string {
  return `This question cannot be answered with the currently available data.
Try asking about season averages, recent games, or trends.`;
}
