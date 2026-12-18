import { expect, it } from 'vitest';
import { useGameStore as game } from '../src/store/gameStore';
import { preview } from '../src/game/boost';
import { createDeck } from '../src/game/deck';

it('only applies suit and boost effects to scoring cards', () => {
  const pair = createDeck()
    .filter((c) => c.rank === 'K' || c.id === '2-hearts')
    .filter((c) => !['clubs', 'diamonds'].includes(c.suit));
  expect(preview(pair, [0, 7], 'hearts', 2).result.totalScore).toBe(60);
});
it('drafts unique upgrades between five fresh decks and wins on the last hand', () => {
  game.getState().startRun();
  for (let i = 0; i < 5; i++) {
    const s = game.getState();
    expect(s.hand.length).toBe(8);
    expect(s.deck.length).toBe(44);
    expect(new Set(s.mods).size).toBe(i);
    game.setState({ handsRemaining: 1, roundScore: s.targetScore - 1 });
    s.toggleSelect(s.hand[0].id);
    s.playSelected();
    if (i < 4) {
      const { offers } = game.getState();
      expect(new Set(offers).size).toBe(3);
      s.choose(offers[0]);
    }
  }
  expect(game.getState().phase).toBe('won');
});
it('allows one redraw per hand and loses on exhausted hands', () => {
  const s = game.getState();
  s.startRun();
  game.setState({ targetScore: 150 });
  for (let i = 0; i < 4; i++) {
    const select = () => s.toggleSelect(game.getState().hand[0].id);
    select();
    s.discardSelected();
    select();
    s.discardSelected();
    expect(game.getState().selectedIds.length).toBe(1);
    s.playSelected();
  }
  expect(game.getState().phase).toBe('lost');
});
