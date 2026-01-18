export function computePlayerVsTeam(
  games: any[],
  teamName: string,
  stat: "points" | "assists" | "rebounds"
) {
  const filtered = games.filter(
    g =>
      g.opponentName?.toLowerCase() ===
      teamName.toLowerCase()
  );

  if (filtered.length === 0) return null;

  const total = filtered.reduce(
    (sum, g) => sum + g[stat],
    0
  );

  return {
    average: Number((total / filtered.length).toFixed(1)),
    sampleSize: filtered.length,
  };
}
