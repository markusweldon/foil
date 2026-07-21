import type { RoundConfig } from './types';

export const ROUNDS: RoundConfig[] = [
  { targetScore: 100, handsAllowed: 4 },
  { targetScore: 200, handsAllowed: 4 },
  { targetScore: 350, handsAllowed: 4 },
];

export function getRoundConfig(roundIndex: number): RoundConfig {
  return ROUNDS[roundIndex] ?? ROUNDS[ROUNDS.length - 1];
}

export function isFinalRound(roundIndex: number): boolean {
  return roundIndex >= ROUNDS.length - 1;
}
