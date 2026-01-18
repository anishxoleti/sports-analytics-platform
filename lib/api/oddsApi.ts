
const BASE_URL = 'https://api.sportsgameodds.com';

const API_KEY = process.env.EXPO_PUBLIC_ODDS_API_KEY;

if (!API_KEY) {
  console.warn(
    'Missing EXPO_PUBLIC_ODDS_API_KEY. Did you add it to your env?'
  );
}

async function apiFetch<T>(endpoint: string): Promise<T> {
  const fullUrl = `${BASE_URL}${endpoint}`;

  console.log('ODDS API REQUEST:', fullUrl);

  const res = await fetch(fullUrl, {
    headers: {
      'x-api-key': API_KEY!,
    },
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`ODDS API error ${res.status}: ${text}`);
  }

  return res.json();
}

export async function fetchRawEventsWithOdds() {
  return apiFetch<any>(
'/v2/events?leagueID=NBA&oddsAvailable=true&limit=15'  );
}
