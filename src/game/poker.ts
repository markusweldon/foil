import type { Card, HandEvaluation, HandRank } from './types';
import { RANK_VALUES } from './types';
import { sortByRank } from './deck';

function isFlush(cards: Card[]): boolean {
  if (cards.length < 5) return false;
  const suit = cards[0].suit;
  return cards.every((card) => card.suit === suit);
}

function isStraight(values: number[]): boolean {
  if (values.length < 5) return false;
  const unique = [...new Set(values)].sort((a, b) => b - a);
  if (unique.length < 5) return false;

  for (let i = 0; i <= unique.length - 5; i += 1) {
    const slice = unique.slice(i, i + 5);
    const isSequential = slice.every((value, index) => {
      if (index === 0) return true;
      return slice[index - 1] - value === 1;
    });
    if (isSequential) return true;
  }

  const wheel = [14, 5, 4, 3, 2];
  return wheel.every((value) => unique.includes(value));
}

function rankCounts(cards: Card[]): Map<number, number> {
  const counts = new Map<number, number>();
  for (const card of cards) {
    const value = RANK_VALUES[card.rank];
    counts.set(value, (counts.get(value) ?? 0) + 1);
  }
  return counts;
}

function cardsForValues(cards: Card[], values: number[]): Card[] {
  const sorted = sortByRank(cards);
  return sorted.filter((card) => values.includes(RANK_VALUES[card.rank]));
}

function evaluateFive(cards: Card[]): HandEvaluation {
  const sorted = sortByRank(cards);
  const values = sorted.map((card) => RANK_VALUES[card.rank]);
  const counts = rankCounts(sorted);
  const frequencyGroups = [...counts.entries()].sort((a, b) => {
    if (b[1] !== a[1]) return b[1] - a[1];
    return b[0] - a[0];
  });

  const flush = isFlush(sorted);
  const straight = isStraight(values);

  if (flush && straight) {
    return { rank: 'straight_flush', scoringCards: sorted };
  }

  if (frequencyGroups[0][1] === 4) {
    const quadValue = frequencyGroups[0][0];
    return {
      rank: 'four_of_a_kind',
      scoringCards: cardsForValues(sorted, [quadValue]),
    };
  }

  if (frequencyGroups[0][1] === 3 && frequencyGroups[1]?.[1] === 2) {
    return { rank: 'full_house', scoringCards: sorted };
  }

  if (flush) {
    return { rank: 'flush', scoringCards: sorted };
  }

  if (straight) {
    return { rank: 'straight', scoringCards: sorted };
  }

  if (frequencyGroups[0][1] === 3) {
    const tripValue = frequencyGroups[0][0];
    return {
      rank: 'three_of_a_kind',
      scoringCards: cardsForValues(sorted, [tripValue]),
    };
  }

  if (frequencyGroups[0][1] === 2 && frequencyGroups[1]?.[1] === 2) {
    const pairValues = [frequencyGroups[0][0], frequencyGroups[1][0]];
    return {
      rank: 'two_pair',
      scoringCards: cardsForValues(sorted, pairValues),
    };
  }

  if (frequencyGroups[0][1] === 2) {
    const pairValue = frequencyGroups[0][0];
    return {
      rank: 'pair',
      scoringCards: cardsForValues(sorted, [pairValue]),
    };
  }

  return { rank: 'high_card', scoringCards: [sorted[0]] };
}

function evaluateSmallHand(cards: Card[]): HandEvaluation {
  const sorted = sortByRank(cards);
  const counts = rankCounts(sorted);
  const frequencyGroups = [...counts.entries()].sort((a, b) => {
    if (b[1] !== a[1]) return b[1] - a[1];
    return b[0] - a[0];
  });

  if (frequencyGroups[0][1] === 4) {
    return {
      rank: 'four_of_a_kind',
      scoringCards: cardsForValues(sorted, [frequencyGroups[0][0]]),
    };
  }

  if (frequencyGroups[0][1] === 3) {
    return {
      rank: 'three_of_a_kind',
      scoringCards: cardsForValues(sorted, [frequencyGroups[0][0]]),
    };
  }

  if (frequencyGroups[0][1] === 2 && frequencyGroups[1]?.[1] === 2) {
    const pairValues = [frequencyGroups[0][0], frequencyGroups[1][0]];
    return {
      rank: 'two_pair',
      scoringCards: cardsForValues(sorted, pairValues),
    };
  }

  if (frequencyGroups[0][1] === 2) {
    return {
      rank: 'pair',
      scoringCards: cardsForValues(sorted, [frequencyGroups[0][0]]),
    };
  }

  return { rank: 'high_card', scoringCards: [sorted[0]] };
}

const RANK_PRIORITY: HandRank[] = [
  'high_card',
  'pair',
  'two_pair',
  'three_of_a_kind',
  'straight',
  'flush',
  'full_house',
  'four_of_a_kind',
  'straight_flush',
];

function rankPriority(rank: HandRank): number {
  return RANK_PRIORITY.indexOf(rank);
}

function isBetter(candidate: HandEvaluation, current: HandEvaluation): boolean {
  if (rankPriority(candidate.rank) !== rankPriority(current.rank)) {
    return rankPriority(candidate.rank) > rankPriority(current.rank);
  }
  return (
    RANK_VALUES[candidate.scoringCards[0].rank] >
    RANK_VALUES[current.scoringCards[0].rank]
  );
}

function generateCombinations(cards: Card[], size: number): Card[][] {
  const result: Card[][] = [];

  function backtrack(start: number, current: Card[]) {
    if (current.length === size) {
      result.push([...current]);
      return;
    }
    for (let i = start; i < cards.length; i += 1) {
      current.push(cards[i]);
      backtrack(i + 1, current);
      current.pop();
    }
  }

  backtrack(0, []);
  return result;
}

export function evaluateHand(cards: Card[]): HandEvaluation {
  if (cards.length === 0) {
    throw new Error('Cannot evaluate an empty hand');
  }

  if (cards.length < 5) {
    return evaluateSmallHand(cards);
  }

  let best = evaluateFive(generateCombinations(cards, 5)[0]);
  for (const combo of generateCombinations(cards, 5)) {
    const evaluation = evaluateFive(combo);
    if (isBetter(evaluation, best)) {
      best = evaluation;
    }
  }
  return best;
}

export function handRankLabel(rank: HandRank): string {
  return rank.replace(/_/g, ' ').replace(/\b\w/g, (char) => char.toUpperCase());
}
