import type { ParsedQuery } from '@/types/ai';

const PLAYER_ALIASES: Record<string, string> = {
  lebron: 'LeBron James',
  jokic: 'Nikola Jokic',
  luka: 'Luka Doncic',
  giannis: 'Giannis Antetokounmpo',
  curry: 'Stephen Curry',
  steph: 'Stephen Curry',
  kd: 'Kevin Durant',
  durant: 'Kevin Durant',
  ad: 'Anthony Davis',
  tatum: 'Jayson Tatum',
  embiid: 'Joel Embiid',
  shai: 'Shai Gilgeous-Alexander',
  booker: 'Devin Booker',
  dame: 'Damian Lillard',
  kyrie: 'Kyrie Irving',
  brunson: 'Jalen Brunson',
  ant: 'Anthony Edwards',
  edwards: 'Anthony Edwards',
  jimmy: 'Jimmy Butler',
  kawhi: 'Kawhi Leonard',
};

const TEAM_ALIASES: Record<string, string> = {
  cavs: 'Cleveland Cavaliers',
  cleveland: 'Cleveland Cavaliers',
  lakers: 'Los Angeles Lakers',
  lal: 'Los Angeles Lakers',
  warriors: 'Golden State Warriors',
  gsw: 'Golden State Warriors',
  suns: 'Phoenix Suns',
  bucks: 'Milwaukee Bucks',
  heat: 'Miami Heat',
  knicks: 'New York Knicks',
  nets: 'Brooklyn Nets',
  celtics: 'Boston Celtics',
  sixers: 'Philadelphia 76ers',
  mavs: 'Dallas Mavericks',
  nuggets: 'Denver Nuggets',
  wolves: 'Minnesota Timberwolves',
};

const LOCATION_KEYWORDS = {
  home: ['home', 'at home'],
  away: ['away', 'on the road', 'road'],
};

const NAME_STOPWORDS = new Set([
  'average',
  'avg',
  'season',
  'this',
  'last',
  'game',
  'games',
  'points',
  'assists',
  'rebounds',
  'stats',
  'best',
  'top',
  'most',
  'least',
  'leader',
  'leaders',
  'who',
  'whos',
  'what',
  'whats',
  'show',
  'tell',
  'compare',
  'vs',
  'against',
  'in',
  'the',
  'a',
  'an',
]);

const QUESTION_PREFIXES = [
  'is',
  'are',
  'was',
  'were',
  'does',
  'do',
  'did',
  'has',
  'have',
];


const TREND_VERBS = new Set([
  'trend',
  'trending',
  'tending',
  'hot',
  'cold',
  'up',
  'down',
  'lately',
]);

const LOCATION_WORDS = new Set([
  'home',
  'away',
  'road',
  'on',
  'at',
]);


export async function parseQuestion(
  userQuestion: string
): Promise<ParsedQuery> {
  console.log('[PARSE QUESTION RAW]', userQuestion);

  const q = userQuestion.toLowerCase().trim();
  const tokens = q.split(/\s+/);

  let stat: ParsedQuery['stat'] | undefined;

  if (q.includes('point')) stat = 'points';
  else if (q.includes('assist')) stat = 'assists';
  else if (q.includes('rebound')) stat = 'rebounds';

  const lastNMatch = q.match(/\blast\s+(\d+)\b/);
  const lastN = lastNMatch ? Number(lastNMatch[1]) : undefined;

  const isTrendQuery =
    tokens.some(t =>
      TREND_VERBS.has(t.replace(/[^\w]/g, ''))
    );

  let location: 'home' | 'away' | undefined;

  for (const [key, phrases] of Object.entries(
    LOCATION_KEYWORDS
  )) {
    if (phrases.some(p => q.includes(p))) {
      location = key as 'home' | 'away';
      break;
    }
  }

  let season: number | undefined;

  if (q.includes('last season')) season = 2023;
  else if (q.includes('this season')) season = 2024;
  else {
    const yearMatch = q.match(/\b(20\d{2})\b/);
    if (yearMatch) season = Number(yearMatch[1]);
  }

  let playerName: string | undefined;

  for (const key of Object.keys(PLAYER_ALIASES)) {
    if (tokens.includes(key)) {
      playerName = PLAYER_ALIASES[key];
      break;
    }
  }

  if (!playerName && (stat || isTrendQuery)) {
    const cutoffIndex = stat ? q.indexOf(stat) : q.length;

    if (cutoffIndex > 0) {
      const rawCandidate = q
        .slice(0, cutoffIndex)
        .replace(/\blast\s+\d+\b/g, '')
        .replace(/[^\w\s]/g, '')
        .trim();

      let words = rawCandidate
        .split(' ')
        .filter(
          w =>
            w &&
            !NAME_STOPWORDS.has(w) &&
            !TREND_VERBS.has(w) &&
            !LOCATION_WORDS.has(w)
        );

      while (
        words.length &&
        QUESTION_PREFIXES.includes(words[0])
      ) {
        words.shift();
      }

      const looksLikeName =
        words.length >= 1 &&
        words.every(w => /^[a-z]+$/.test(w));

      if (looksLikeName) {
        playerName = words
          .map(w => w.charAt(0).toUpperCase() + w.slice(1))
          .join(' ');
      }
    }
  }

  let teamName: string | undefined;

  for (const key of Object.keys(TEAM_ALIASES)) {
    if (q.includes(`vs ${key}`) || q.includes(`against ${key}`)) {
      teamName = TEAM_ALIASES[key];
      break;
    }
  }

  if (playerName && isTrendQuery) {
    return {
      intent: 'player_trend',
      player: { name: playerName },
      stat: stat ?? 'points',
      lastN: lastN ?? 5,
      season,
      location,
    };
  }

  if (playerName && stat && lastN) {
    return {
      intent: 'player_last_n',
      player: { name: playerName },
      stat,
      lastN,
      season,
      location,
    };
  }

  if (playerName && stat && teamName) {
    return {
      intent: 'player_vs_team',
      player: { name: playerName },
      team: { name: teamName },
      stat,
      season,
      location,
    };
  }

  if (playerName && stat) {
    return {
      intent: 'player_season_avg',
      player: { name: playerName },
      stat,
      season,
      location,
    };
  }
  return {
    intent: 'explanation_only',
    explanation:
      'I could not confidently understand that question. Try asking about a player’s points, assists, or rebounds.',
  };
}
