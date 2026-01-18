export type Stat = "points" | "assists" | "rebounds";

export type ParsedQuery = {
  intent:
    | "player_season_avg"
    | "player_last_n"
    | "player_vs_team"
    | "player_split"
    | "player_trend"
    | "player_compare"
    | "explain_concept";

  player?: { name: string };
  player2?: { name: string };
  team?: { name: string };

  stat?: Stat;
  season?: number;
  lastN?: number;

  split?: "home" | "away" | "b2b" | "rested" | "close" | "moderate" | "blowout";
};
