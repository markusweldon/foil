import { evaluateHand } from './poker';
import { HAND_LABELS, scoreHand } from './scoring';
import { RANK_VALUES, type Card } from './types';

export const boosts = [
  ['Overdrive', 'Double the base points of pairs and two pair.'],
  ['Ruby', 'Add 10 points per scoring heart or diamond.'],
  ['Midnight', 'Add 10 points per scoring club or spade.'],
  ['Afterburn', 'Triple your last hand each round.'],
  ['Royalty', 'Add 18 points per scoring J, Q or K.'],
  ['Spectrum', 'Double the base points of five-card combinations.'],
  ['Echo', 'Add 25 points when you repeat the previous hand type.'],
  ['Wild current', 'Double the bonus for the glowing suit.'],
];

export function preview(
  cards: Card[],
  mods: number[],
  suit: string,
  hands: number,
  previous?: string,
) {
  const { rank, scoringCards } = evaluateHand(cards);
  const baseScore = scoreHand(rank);
  const has = (id: number) => mods.includes(id);
  let points = baseScore;
  if (has(0) && (rank === 'pair' || rank === 'two_pair')) points += baseScore;
  if (has(5) && scoringCards.length === 5) points += baseScore;
  if (has(6) && previous === rank) points += 25;
  for (const c of scoringCards) {
    points += Math.min(10, RANK_VALUES[c.rank]);
    if (c.suit === suit) points += has(7) ? 20 : 10;
    if (has(['hearts', 'diamonds'].includes(c.suit) ? 1 : 2)) points += 10;
    if (has(4) && 'JQK'.includes(c.rank)) points += 18;
  }
  const totalScore = has(3) && hands === 1 ? 3 * points : points;
  return {
    label: HAND_LABELS[rank],
    result: { handRank: rank, baseScore, totalScore },
  };
}
