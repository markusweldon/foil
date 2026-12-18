export const ROUNDS = [100, 155, 210, 275, 350].map((targetScore) => ({
  targetScore,
  handsAllowed: 4,
}));

export function getRoundConfig(roundIndex: number) {
  return ROUNDS[roundIndex] ?? ROUNDS[ROUNDS.length - 1];
}

export function isFinalRound(roundIndex: number) {
  return roundIndex >= ROUNDS.length - 1;
}
