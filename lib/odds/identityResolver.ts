
function normalizeName(name: string): string {
  return name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/-/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function makePlayerKey(firstName: string, lastName: string): string {
  return normalizeName(`${firstName} ${lastName}`).toLowerCase();
}


const ODDS_NAME_OVERRIDES: Record<string, string> = {
  // add only if needed
};

export function resolveOddsPlayerName(
  firstName: string,
  lastName: string
): string {
  const key = makePlayerKey(firstName, lastName);

  return (
    ODDS_NAME_OVERRIDES[key] ??
    normalizeName(`${firstName} ${lastName}`)
  );
}
