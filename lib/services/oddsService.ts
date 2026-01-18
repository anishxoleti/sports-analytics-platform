import type { NormalizedPropOdds, PropStat } from '@/types/odds';
import { fetchRawEventsWithOdds } from '@/lib/api/oddsApi';
import { resolveOddsPlayerName } from '@/lib/odds/identityResolver';

export async function getPlayerPropOdds(
  playerId: string,
  playerName: string,
  stat: PropStat
): Promise<NormalizedPropOdds> {
  const raw = await fetchRawEventsWithOdds();

  const events = raw?.data;
  if (!Array.isArray(events) || events.length === 0) {
    return emptyOdds(playerId, playerName, stat);
  }

  const resolvedQueryName = resolveOddsPlayerName(
    playerName.split(' ')[0],
    playerName.split(' ').slice(1).join(' ')
  );

  const event = events.find((ev: any) =>
    ev.players &&
    Object.values(ev.players).some((p: any) => {
      const resolvedOddsName = resolveOddsPlayerName(
        p?.name?.split(' ')[0] ?? '',
        p?.name?.split(' ').slice(1).join(' ') ?? ''
      );

      return resolvedOddsName === resolvedQueryName;
    })
  );

  if (!event || !event.players || !event.odds) {
    return emptyOdds(playerId, playerName, stat);
  }

  const playerEntry = Object.values(event.players).find((p: any) => {
    const resolvedOddsName = resolveOddsPlayerName(
      p?.name?.split(' ')[0] ?? '',
      p?.name?.split(' ').slice(1).join(' ') ?? ''
    );

    return resolvedOddsName === resolvedQueryName;
  });

  if (!playerEntry) {
    return emptyOdds(playerId, playerName, stat);
  }

  const oddsPlayerId = playerEntry.playerID;

  const statMarkets = Object.values(event.odds).filter(
    (odd: any) =>
      odd.playerID === oddsPlayerId &&
      odd.statID === stat &&
      odd.sideID === 'over' &&
      odd.bookOddsAvailable &&
      odd.bookOverUnder !== undefined
  );

  if (statMarkets.length === 0) {
    return emptyOdds(playerId, playerName, stat);
  }

  const market = statMarkets.reduce((best: any, current: any) => {
    const bestLine = Number(best.bookOverUnder);
    const currentLine = Number(current.bookOverUnder);
    return currentLine > bestLine ? current : best;
  });

  const currentLine = Number(market.bookOverUnder);
  const openedLine = market.openBookOverUnder
    ? Number(market.openBookOverUnder)
    : null;

  const marketOdds = Number(market.bookOdds);
  const fairOdds = Number(market.fairOdds);

  const expectedValuePct = calculateEV(
    marketOdds,
    fairOdds
  );

  return {
    playerId,
    playerName: playerEntry.name,
    stat,

    consensusLine: currentLine,
    consensusOdds: marketOdds,

    openedLine,
    currentLine,

    books: [
      {
        book: 'Market',
        line: currentLine,
        oddsAmerican: marketOdds,
      },
    ],

    fairOdds,
    expectedValuePct,
  };
}

function emptyOdds(
  playerId: string,
  playerName: string,
  stat: PropStat
): NormalizedPropOdds {
  return {
    playerId,
    playerName,
    stat,

    consensusLine: 0,
    consensusOdds: 0,

    openedLine: null,
    currentLine: 0,

    books: [],

    fairOdds: 0,
    expectedValuePct: 0,
  };
}

function calculateEV(
  marketOdds: number,
  fairOdds: number
): number {
  const marketProb = impliedProbability(marketOdds);
  const fairProb = impliedProbability(fairOdds);
  return Math.round((fairProb - marketProb) * 1000) / 10;
}

function impliedProbability(odds: number): number {
  return odds > 0
    ? 100 / (odds + 100)
    : -odds / (-odds + 100);
}
