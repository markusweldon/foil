export type Suit = 'hearts' | 'diamonds' | 'clubs' | 'spades';

export type Rank =
  | 'A'
  | '2'
  | '3'
  | '4'
  | '5'
  | '6'
  | '7'
  | '8'
  | '9'
  | '10'
  | 'J'
  | 'Q'
  | 'K';

export type HandRank =
  | 'high_card'
  | 'pair'
  | 'two_pair'
  | 'three_of_a_kind'
  | 'straight'
  | 'flush'
  | 'full_house'
  | 'four_of_a_kind'
  | 'straight_flush';

export interface Card {
  id: string;
  suit: Suit;
  rank: Rank;
}

export type GamePhase = 'title' | 'playing' | 'won' | 'lost';

export interface RoundConfig {
  targetScore: number;
  handsAllowed: number;
}

export interface HandEvaluation {
  rank: HandRank;
  scoringCards: Card[];
}

export interface PlayResult {
  handRank: HandRank;
  baseScore: number;
  totalScore: number;
}

export const RANK_VALUES: Record<Rank, number> = {
  A: 14,
  '2': 2,
  '3': 3,
  '4': 4,
  '5': 5,
  '6': 6,
  '7': 7,
  '8': 8,
  '9': 9,
  '10': 10,
  J: 11,
  Q: 12,
  K: 13,
};

export const HAND_SIZE = 8;
export const MAX_PLAY_CARDS = 5;
export const MAX_DISCARD_CARDS = 3;
