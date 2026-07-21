import { create } from 'zustand';
import { createDeck, drawCards, shuffleDeck } from '../game/deck';
import { evaluateHand } from '../game/poker';
import { getRoundConfig, isFinalRound } from '../game/rounds';
import { HAND_LABELS, scoreHand } from '../game/scoring';
import type { Card, GamePhase, HandRank, PlayResult } from '../game/types';
import { HAND_SIZE, MAX_DISCARD_CARDS, MAX_PLAY_CARDS } from '../game/types';

interface LastPlay {
  result: PlayResult;
  label: string;
}

interface GameState {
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

function dealToHand(deck: Card[], hand: Card[]): { deck: Card[]; hand: Card[] } {
  const needed = HAND_SIZE - hand.length;
  if (needed <= 0) return { deck, hand };
  const { drawn, remaining } = drawCards(deck, needed);
  return { deck: remaining, hand: [...hand, ...drawn] };
}

function startRound(roundIndex: number, deck: Card[]): Pick<
  GameState,
  'roundIndex' | 'roundScore' | 'handsRemaining' | 'hand' | 'deck' | 'targetScore' | 'discardUsed' | 'selectedIds' | 'lastPlay'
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
    });
  },

  toggleSelect: (cardId) => {
    const { phase, selectedIds } = get();
    if (phase !== 'playing') return;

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
    if (state.phase !== 'playing') return;
    if (state.discardUsed) return;
    if (state.selectedIds.length === 0 || state.selectedIds.length > MAX_DISCARD_CARDS) return;

    const selectedSet = new Set(state.selectedIds);
    const remainingHand = state.hand.filter((card) => !selectedSet.has(card.id));
    const { deck, hand } = dealToHand(state.deck, remainingHand);

    set({
      hand,
      deck,
      selectedIds: [],
      discardUsed: true,
      lastPlay: null,
    });
  },

  playSelected: () => {
    const state = get();
    if (state.phase !== 'playing') return;
    if (state.selectedIds.length === 0 || state.selectedIds.length > MAX_PLAY_CARDS) return;

    const selectedSet = new Set(state.selectedIds);
    const playedCards = state.hand.filter((card) => selectedSet.has(card.id));
    const evaluation = evaluateHand(playedCards);
    const baseScore = scoreHand(evaluation.rank);
    const totalScore = baseScore;
    const newRoundScore = state.roundScore + totalScore;
    const newRunTotal = state.runTotal + totalScore;
    const handsRemaining = state.handsRemaining - 1;

    const remainingHand = state.hand.filter((card) => !selectedSet.has(card.id));
    const { deck, hand } = dealToHand(state.deck, remainingHand);

    const lastPlay: LastPlay = {
      result: {
        handRank: evaluation.rank,
        baseScore,
        totalScore,
      },
      label: HAND_LABELS[evaluation.rank],
    };

    if (newRoundScore >= state.targetScore) {
      if (isFinalRound(state.roundIndex)) {
        set({
          phase: 'won',
          roundScore: newRoundScore,
          runTotal: newRunTotal,
          handsRemaining,
          hand,
          deck,
          selectedIds: [],
          discardUsed: false,
          lastPlay,
        });
        return;
      }

      const nextRound = startRound(state.roundIndex + 1, deck);
      set({
        phase: 'playing',
        runTotal: newRunTotal,
        ...nextRound,
        lastPlay,
      });
      return;
    }

    if (handsRemaining <= 0) {
      set({
        phase: 'lost',
        roundScore: newRoundScore,
        runTotal: newRunTotal,
        handsRemaining,
        hand,
        deck,
        selectedIds: [],
        lastPlay,
      });
      return;
    }

    set({
      roundScore: newRoundScore,
      runTotal: newRunTotal,
      handsRemaining,
      hand,
      deck,
      selectedIds: [],
      discardUsed: false,
      lastPlay,
    });
  },
}));

export function canDiscard(state: Pick<GameState, 'discardUsed' | 'selectedIds'>): boolean {
  return (
    !state.discardUsed &&
    state.selectedIds.length > 0 &&
    state.selectedIds.length <= MAX_DISCARD_CARDS
  );
}

export function canPlay(state: Pick<GameState, 'selectedIds'>): boolean {
  return state.selectedIds.length > 0 && state.selectedIds.length <= MAX_PLAY_CARDS;
}

export type { HandRank };
