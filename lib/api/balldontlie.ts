const BASE_URL = 'https://api.balldontlie.io/v1';

const API_KEY = process.env.EXPO_PUBLIC_BALLDONTLIE_KEY;

if (!API_KEY) {
  console.warn(
    'Missing EXPO_PUBLIC_BALLDONTLIE_KEY. Did you add it to your env?'
  );
}


export type Player = {
  id: number;
  first_name: string;
  last_name: string;
  team_id: number;
};

export type GameStat = {
  pts: number;
  ast: number;
  reb: number;
  team: {
    id: number;
  };
  game: {
    id: number;
    date: string;
    home_team_id: number;
    visitor_team_id: number;
  };
};

async function apiFetch<T>(endpoint: string): Promise<T> {
  const res = await fetch(`${BASE_URL}${endpoint}`, {
    headers: {
      Authorization: API_KEY!,
    },
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`BALLDONTLIE error ${res.status}: ${text}`);
  }

  return res.json();
}

export async function fetchPlayers(search: string) {
  const query = encodeURIComponent(search.trim());
  return apiFetch<{ data: Player[] }>(
    `/players?search=${query}`
  );
}

export async function fetchPlayerGameStats(playerId: number) {
  return apiFetch<{ data: GameStat[] }>(
    `/stats?player_ids[]=${playerId}&seasons[]=2025&per_page=100`
  );
}
