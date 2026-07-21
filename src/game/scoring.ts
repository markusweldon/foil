import type { HandRank } from './types';

export const HAND_SCORES: Record<HandRank, number> = {
  high_card: 5,
  pair: 10,
  two_pair: 20,
  three_of_a_kind: 30,
  straight: 30,
  flush: 35,
  full_house: 40,
  four_of_a_kind: 60,
  straight_flush: 100,
};

export const HAND_LABELS: Record<HandRank, string> = {
  high_card: 'High Card',
  pair: 'Pair',
  two_pair: 'Two Pair',
  three_of_a_kind: 'Three of a Kind',
  straight: 'Straight',
  flush: 'Flush',
  full_house: 'Full House',
  four_of_a_kind: 'Four of a Kind',
  straight_flush: 'Straight Flush',
};

export function scoreHand(rank: HandRank, multiplier = 1): number {
  return HAND_SCORES[rank] * multiplier;
}
