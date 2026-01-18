import {
  fetchPlayerGameStats,
  fetchPlayers,
} from '@/lib/api/balldontlie';

function normalize(str: string) {
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/-/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

async function resolvePlayerIdByName(
  fullName: string,
  season?: number
): Promise<number | null> {
  const normalizedTarget = normalize(fullName);
  const parts = normalizedTarget.split(' ');
  const lastName = parts[parts.length - 1];

  const response = await fetchPlayers(lastName);
  const players = response?.data;

  if (!Array.isArray(players) || players.length === 0) {
    return null;
  }

  const exact = players.find((p: any) => {
    const candidate = normalize(
      `${p.first_name} ${p.last_name}`
    );
    return candidate === normalizedTarget;
  });

  if (exact) return exact.id;

  if (parts.length === 1) {
    const lastNameMatches = players.filter(
      (p: any) => normalize(p.last_name) === lastName
    );

    const activeMatches: any[] = [];

    for (const p of lastNameMatches) {
      try {
        const gamesRes = await fetchPlayerGameStats(
          p.id,
          season
        );

        if (
          Array.isArray(gamesRes?.data) &&
          gamesRes.data.length > 0
        ) {
          activeMatches.push(p);
        }
      } catch {
        // ignore
      }
    }

    if (activeMatches.length === 1) {
      return activeMatches[0].id;
    }

    return null;
  }

  return null;
}


export async function getPlayerGames(player: { name: string }) {
  console.log('[getPlayerGames input]', player);

  if (!player?.name) {
    console.warn('getPlayerGames called without player name');
    return [];
  }

  const playerId = await resolvePlayerIdByName(player.name);

  if (!playerId) {
    console.warn('Could not resolve player ID for', player.name);
    return [];
  }

  const response = await fetchPlayerGameStats(playerId);
  const rawGames = response?.data;

  if (!Array.isArray(rawGames)) {
    return [];
  }

  return rawGames.map((g: any) => ({
    date: g.game?.date,
    opponentName: g.game?.opponent?.full_name,
    points: g.pts,
    assists: g.ast,
    rebounds: g.reb,
    minutes: g.min,

    homeAway:
      g.team?.id === g.game?.home_team_id
        ? 'home'
        : 'away',
  }));
}
