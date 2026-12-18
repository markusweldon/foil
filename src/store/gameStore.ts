import { create } from 'zustand';
import { createDeck, drawCards, shuffleDeck } from '../game/deck';
import { boosts, preview } from '../game/boost';
import { getRoundConfig, isFinalRound } from '../game/rounds';

import type { Card, GamePhase, HandRank, PlayResult } from '../game/types';
import { HAND_SIZE, MAX_DISCARD_CARDS, MAX_PLAY_CARDS } from '../game/types';

interface LastPlay {
  result: PlayResult;
  label: string;
}

export const currents = ['hearts', 'clubs', 'diamonds', 'spades'] as const;
interface GameState {
  mods: number[];
  offers: number[];
  current: number;
  choose: (id: number) => void;
  phase: GamePhase;
  roundIndex: number;
  roundScore: number;
  runTotal: number;
  handsRemaining: number;
  hand: Card[];
  deck: Card[];
  selectedIds: string[];
  discardUsed: boolean;
  lastPlay: LastPlay | null;
  targetScore: number;
  startRun: () => void;
  toggleSelect: (cardId: string) => void;
  clearSelection: () => void;
  discardSelected: () => void;
  playSelected: () => void;
}

function dealToHand(
  deck: Card[],
  hand: Card[],
): { deck: Card[]; hand: Card[] } {
  const needed = HAND_SIZE - hand.length;
  if (needed <= 0) return { deck, hand };
  const { drawn, remaining } = drawCards(deck, needed);
  return { deck: remaining, hand: [...hand, ...drawn] };
}

function startRound(
  roundIndex: number,
  deck: Card[],
): Pick<
  GameState,
  | 'roundIndex'
  | 'roundScore'
  | 'handsRemaining'
  | 'hand'
  | 'deck'
  | 'targetScore'
  | 'discardUsed'
  | 'selectedIds'
  | 'lastPlay'
> {
  const config = getRoundConfig(roundIndex);
  const { drawn, remaining } = drawCards(deck, HAND_SIZE);
  return {
    roundIndex,
    roundScore: 0,
    handsRemaining: config.handsAllowed,
    hand: drawn,
    deck: remaining,
    targetScore: config.targetScore,
    discardUsed: false,
    selectedIds: [],
    lastPlay: null,
  };
}

export const useGameStore = create<GameState>((set, get) => ({
  mods: [],
  offers: [],
  current: 0,
  choose: (id) => {
    const state = get();
    if (!state.offers.includes(id)) return;
    set({
      ...startRound(state.roundIndex + 1, shuffleDeck(createDeck())),
      offers: [],
      mods: [...state.mods, id],
      current: (state.current + 1) % 4,
    });
  },
  phase: 'title',
  roundIndex: 0,
  roundScore: 0,
  runTotal: 0,
  handsRemaining: 4,
  hand: [],
  deck: [],
  selectedIds: [],
  discardUsed: false,
  lastPlay: null,
  targetScore: 100,

  startRun: () => {
    const deck = shuffleDeck(createDeck());
    set({
      phase: 'playing',
      runTotal: 0,
      ...startRound(0, deck),
      mods: [],
      offers: [],
      current: 0,
    });
  },

  toggleSelect: (cardId) => {
    const { phase, selectedIds } = get();
    if (
      get().offers.length ||
      !get().hand.some((c) => c.id === cardId) ||
      phase !== 'playing'
    )
      return;

    if (selectedIds.includes(cardId)) {
      set({ selectedIds: selectedIds.filter((id) => id !== cardId) });
      return;
    }

    if (selectedIds.length >= MAX_PLAY_CARDS) return;
    set({ selectedIds: [...selectedIds, cardId] });
  },

  clearSelection: () => set({ selectedIds: [] }),

  discardSelected: () => {
    const state = get();
    if (state.offers.length || state.phase !== 'playing') return;
    if (state.discardUsed) return;
    if (
      state.selectedIds.length === 0 ||
      state.selectedIds.length > MAX_DISCARD_CARDS
    )
      return;

    const selectedSet = new Set(state.selectedIds);
    const remainingHand = state.hand.filter(
      (card) => !selectedSet.has(card.id),
    );
    const { deck, hand } = dealToHand(state.deck, remainingHand);

    set({
      hand,
      deck,
      selectedIds: [],
      discardUsed: true,
      lastPlay: state.lastPlay,
    });
  },

  playSelected: () => {
    const state = get();
    if (state.offers.length || state.phase !== 'playing') return;
    if (
      state.selectedIds.length === 0 ||
      state.selectedIds.length > MAX_PLAY_CARDS
    )
      return;

    const selectedSet = new Set(state.selectedIds);
    const playedCards = state.hand.filter((card) => selectedSet.has(card.id));
    const lastPlay = preview(
      playedCards,
      state.mods,
      currents[state.current],
      state.handsRemaining,
      state.lastPlay?.result.handRank,
    );
    const { totalScore } = lastPlay.result;
    const newRoundScore = state.roundScore + totalScore;
    const newRunTotal = state.runTotal + totalScore;
    const handsRemaining = state.handsRemaining - 1;

    const remainingHand = state.hand.filter(
      (card) => !selectedSet.has(card.id),
    );
    const { deck, hand } = dealToHand(state.deck, remainingHand);

    const cleared = newRoundScore >= state.targetScore;
    const offers: number[] = [];
    if (cleared && !isFinalRound(state.roundIndex)) {
      const pool = boosts
        .map((_, i) => i)
        .filter((i) => !state.mods.includes(i));
      while (offers.length < 3) {
        offers.push(...pool.splice(Math.floor(Math.random() * pool.length), 1));
      }
    }
    set({
      phase: cleared
        ? offers.length
          ? 'playing'
          : 'won'
        : handsRemaining
          ? 'playing'
          : 'lost',
      roundScore: newRoundScore,
      runTotal: newRunTotal,
      handsRemaining,
      hand,
      deck,
      selectedIds: [],
      discardUsed: false,
      lastPlay,
      offers,
      current: (state.current + 1) % currents.length,
    });
  },
}));

export function canDiscard(
  state: Pick<GameState, 'discardUsed' | 'selectedIds'>,
): boolean {
  return (
    !state.discardUsed &&
    state.selectedIds.length > 0 &&
    state.selectedIds.length <= MAX_DISCARD_CARDS
  );
}

export function canPlay(state: Pick<GameState, 'selectedIds'>): boolean {
  return (
    state.selectedIds.length > 0 && state.selectedIds.length <= MAX_PLAY_CARDS
  );
}

export type { HandRank };
