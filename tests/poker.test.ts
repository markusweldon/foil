import { describe, expect, it } from 'vitest';
import type { Card } from '../src/game/types';
import { evaluateHand } from '../src/game/poker';

function card(rank: Card['rank'], suit: Card['suit']): Card {
  return { id: `${rank}-${suit}`, rank, suit };
}

describe('evaluateHand', () => {
  it('detects high card', () => {
    const result = evaluateHand([
      card('A', 'hearts'),
      card('9', 'clubs'),
      card('7', 'diamonds'),
    ]);
    expect(result.rank).toBe('high_card');
  });

  it('detects pair', () => {
    const result = evaluateHand([
      card('K', 'hearts'),
      card('K', 'spades'),
      card('7', 'diamonds'),
    ]);
    expect(result.rank).toBe('pair');
  });

  it('detects two pair', () => {
    const result = evaluateHand([
      card('K', 'hearts'),
      card('K', 'spades'),
      card('7', 'diamonds'),
      card('7', 'clubs'),
    ]);
    expect(result.rank).toBe('two_pair');
  });

  it('detects three of a kind', () => {
    const result = evaluateHand([
      card('Q', 'hearts'),
      card('Q', 'spades'),
      card('Q', 'diamonds'),
      card('2', 'clubs'),
    ]);
    expect(result.rank).toBe('three_of_a_kind');
  });

  it('detects straight', () => {
    const result = evaluateHand([
      card('10', 'hearts'),
      card('9', 'spades'),
      card('8', 'diamonds'),
      card('7', 'clubs'),
      card('6', 'hearts'),
    ]);
    expect(result.rank).toBe('straight');
  });

  it('detects wheel straight', () => {
    const result = evaluateHand([
      card('A', 'hearts'),
      card('5', 'spades'),
      card('4', 'diamonds'),
      card('3', 'clubs'),
      card('2', 'hearts'),
    ]);
    expect(result.rank).toBe('straight');
  });

  it('detects flush', () => {
    const result = evaluateHand([
      card('A', 'hearts'),
      card('J', 'hearts'),
      card('9', 'hearts'),
      card('4', 'hearts'),
      card('2', 'hearts'),
    ]);
    expect(result.rank).toBe('flush');
  });

  it('detects full house', () => {
    const result = evaluateHand([
      card('K', 'hearts'),
      card('K', 'spades'),
      card('K', 'diamonds'),
      card('2', 'clubs'),
      card('2', 'hearts'),
    ]);
    expect(result.rank).toBe('full_house');
  });

  it('detects four of a kind', () => {
    const result = evaluateHand([
      card('8', 'hearts'),
      card('8', 'spades'),
      card('8', 'diamonds'),
      card('8', 'clubs'),
      card('2', 'hearts'),
    ]);
    expect(result.rank).toBe('four_of_a_kind');
  });

  it('detects straight flush', () => {
    const result = evaluateHand([
      card('9', 'hearts'),
      card('8', 'hearts'),
      card('7', 'hearts'),
      card('6', 'hearts'),
      card('5', 'hearts'),
    ]);
    expect(result.rank).toBe('straight_flush');
  });

  it('picks best hand from subset larger than five', () => {
    const result = evaluateHand([
      card('K', 'hearts'),
      card('K', 'spades'),
      card('9', 'diamonds'),
      card('7', 'clubs'),
      card('4', 'hearts'),
      card('2', 'spades'),
    ]);
    expect(result.rank).toBe('pair');
  });
});
