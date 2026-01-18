export type PropStat = 'points' | 'assists' | 'rebounds';

export type SportsbookOdds = {
  book: string;
  line: number;
  oddsAmerican: number;
};

export type NormalizedPropOdds = {
  playerId: string;
  playerName: string;
  stat: PropStat;

  // Market-level info
  consensusLine: number;
  consensusOdds: number;

  // Opening vs current
  openedLine: number | null;
  currentLine: number;

  // Book-level odds
  books: SportsbookOdds[];

  // Pricing analysis
  fairOdds: number;
  expectedValuePct: number;
};
