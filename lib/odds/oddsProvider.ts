// lib/odds/oddsProvider.ts

import { getPlayerPropOdds } from '@/lib/services/oddsService';
import { resolveOddsPlayerName } from './identityResolver';
import type { NormalizedPropOdds, PropStat } from '@/types/odds';


export type PropKey = 'points' | 'assists' | 'rebounds';

export type MarketIntent = {
  playerId: number;
  firstName: string;
  lastName: string;
  prop: PropKey;
};

export type MarketOddsResult =
  | { status: 'ok'; data: NormalizedPropOdds }
  | { status: 'unsupported'; reason: string }
  | { status: 'error'; error: string };

function mapPropToStat(prop: PropKey): PropStat {
  switch (prop) {
    case 'points':
      return 'points';
    case 'assists':
      return 'assists';
    case 'rebounds':
      return 'rebounds';
    default:
      throw new Error('Unsupported prop');
  }
}

export async function getMarketOdds(
  intent: MarketIntent
): Promise<MarketOddsResult> {
  const { playerId, firstName, lastName, prop } = intent;

  const oddsPlayerName = resolveOddsPlayerName(firstName, lastName);

  if (!oddsPlayerName) {
    return {
      status: 'unsupported',
      reason: 'Player not supported by odds provider',
    };
  }

  const stat = mapPropToStat(prop);

  try {
    const odds = await getPlayerPropOdds(
      String(playerId),
      oddsPlayerName,
      stat
    );

    return {
      status: 'ok',
      data: odds,
    };
  } catch (err: any) {
    return {
      status: 'error',
      error: err?.message ?? 'Failed to load odds',
    };
  }
}
