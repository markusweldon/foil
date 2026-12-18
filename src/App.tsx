import { useEffect, useRef, useState } from 'react';
import { currents, useGameStore as game, canDiscard } from './store/gameStore';
import { sortByRank } from './game/deck';
import { boosts, preview } from './game/boost';
import { HAND_LABELS, HAND_SCORES } from './game/scoring';
import { ROUNDS } from './game/rounds';
import type { Card, HandRank } from './game/types';
import './neon.css';

const symbols = { hearts: '♥', diamonds: '♦', clubs: '♣', spades: '♠' };
const paths = {
  hearts:
    'M1 5H3V3H7V4H9V6H11V4H13V3H17V5H19V11H17V13H15V15H13V17H11V19H9V17H7V15H5V13H3V11H1Z',
  diamonds:
    'M9 0H11V2H13V4H15V6H17V8H19V12H17V14H15V16H13V18H11V20H9V18H7V16H5V14H3V12H1V8H3V6H5V4H7V2H9Z',
  clubs:
    'M7 1H13V3H15V7H13V9H14V8H18V10H20V15H18V17H13V15H11V17H13V19H7V17H9V15H7V17H2V15H0V10H2V8H6V9H7V7H5V3H7Z',
  spades:
    'M9 0H11V2H13V4H15V6H17V8H19V14H17V16H13V14H11V16H13V18H15V20H5V18H7V16H9V14H7V16H3V14H1V8H3V6H5V4H7V2H9Z',
};
function Face({ card }: { card: Card }) {
  const { rank, suit } = card;
  return (
    <button
      aria-label={rank + ' of ' + suit}
      className={'card ' + suit}
      onClick={() => game.getState().toggleSelect(card.id)}
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        e.currentTarget.style.setProperty(
          '--x',
          (100 * (e.clientX - r.left)) / r.width + '%',
        );
      }}
    >
      <b>
        {rank}
        <small>{symbols[suit]}</small>
      </b>
      <svg viewBox="0 0 20 21">
        <path d={paths[suit]} fill="currentColor" />
        <path
          d={
            suit === 'hearts'
              ? 'M3 6h2V5h2v2H5v2H3Z'
              : suit === 'clubs'
                ? 'M7 4h2V3h2v2H9v2H7Z'
                : 'M5 9h2V7h2v2H7v2H5Z'
          }
          fill="#fff9"
        />
      </svg>
      <b>
        {rank}
        <small>{symbols[suit]}</small>
      </b>
    </button>
  );
}

let audio: AudioContext | undefined;
function tone(freq: number) {
  try {
    const ctx = (audio ??= new AudioContext());
    const osc = ctx.createOscillator(),
      gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.13, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.19);
    osc.connect(gain).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.2);
  } catch {
    /* Audio is optional. */
  }
}

export default function App() {
  const s = game();
  const [panel, show] = useState('');
  const [sound, mute] = useState(true);
  const [bySuit, sort] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const suit = currents[s.current];
  const hand = sortByRank(s.hand);
  if (bySuit) hand.sort((a, b) => a.suit.localeCompare(b.suit));
  const picks = s.selectedIds.map((id) => hand.find((c) => c.id === id)!);
  const next = picks.length
    ? preview(
        picks,
        s.mods,
        suit,
        s.handsRemaining,
        s.lastPlay?.result.handRank,
      )
    : null;
  const modal =
    panel ||
    (s.offers.length
      ? 'Round clear'
      : s.phase === 'lost'
        ? 'Run over'
        : s.phase === 'won'
          ? 'Victory'
          : '');
  useEffect(() => {
    if (game.getState().phase === 'title') game.getState().startRun();
  }, []);
  useEffect(() => {
    if (modal) dialog.current?.showModal();
    else dialog.current?.close();
  }, [modal]);
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (modal || e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 'Escape') s.clearSelection();
      else if (/^[1-8]$/.test(e.key))
        s.toggleSelect(hand[Number(e.key) - 1].id);
      else if (e.key === 'Enter' && !(e.target instanceof HTMLButtonElement))
        s.playSelected();
    }
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  });
  return (
    <main
      onClick={(e) => {
        if (sound && (e.target as Element).closest('button'))
          tone(
            (e.target as Element).closest('.play')
              ? 880
              : 440 + picks.length * 65,
          );
      }}
    >
      <header>
        <div className="logo">
          FOIL<sup>✦</sup>
        </div>
        <div className="round">
          ROUND <strong>0{s.roundIndex + 1}</strong> / 0{ROUNDS.length}
        </div>
        <nav>
          <button
            aria-label="Sound"
            aria-pressed={sound}
            onClick={() => {
              mute(!sound);
              if (!sound) tone(440);
            }}
          >
            <svg viewBox="0 0 24 24">
              <path d="M3 9H7L12 5V19L7 15H3Z" />
              <path
                d={
                  sound
                    ? 'M15 9Q18 12 15 15M18 6Q24 12 18 18'
                    : 'M16 10l5 5m0-5-5 5'
                }
              />
            </svg>
          </button>
          <button aria-label="How to play" onClick={() => show('How to play')}>
            ?
          </button>
          <button aria-label="Menu" onClick={() => show('Menu')}>
            <svg viewBox="0 0 24 24">
              <path d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
        </nav>
      </header>
      <aside>
        <section>
          <label>Round score</label>
          <strong key={s.roundScore}>{s.roundScore}</strong>
          <div className="meter">
            <div
              style={{
                width:
                  Math.min(100, (s.roundScore * 100) / s.targetScore) + '%',
              }}
            />
          </div>
          <label>
            Target <em>{s.targetScore}</em>
          </label>
        </section>
        <section className="stats">
          <label>
            Hands <strong>{s.handsRemaining}</strong>
          </label>
          <label>
            Discards <strong>{+!s.discardUsed}</strong>
          </label>
        </section>
        <button className="bonus" onClick={() => show('Boosts')}>
          <span className={suit}>{symbols[suit]}</span> +
          {s.mods.includes(7) ? 20 : 10} / card <i>ⓘ</i>
        </button>
      </aside>
      <div className="zone">
        <div className="slots">
          {Array.from({ length: 5 }, (_, i) => (
            <div key={i}>{picks[i] ? <Face card={picks[i]} /> : '✦'}</div>
          ))}
        </div>
        <div className="hint" aria-live="polite">
          {next ? (
            <>
              {next.label} <em>+{next.result.totalScore}</em>
            </>
          ) : s.lastPlay ? (
            <span key={s.runTotal}>
              Last · {s.lastPlay.label} <em>+{s.lastPlay.result.totalScore}</em>
            </span>
          ) : (
            'Select up to 5 cards'
          )}
        </div>
      </div>
      <button className="deck" onClick={() => show('Draw pile')}>
        <div>
          <span>♠</span>
        </div>
        {s.deck.length} / 52
      </button>
      <div className="tray">
        <div className="hand">
          {hand.map((c) => (
            <div key={c.id}>
              {!s.selectedIds.includes(c.id) && <Face card={c} />}
            </div>
          ))}
        </div>
        <div className="actions">
          <button
            className="discard"
            disabled={!canDiscard(s)}
            onClick={s.discardSelected}
          >
            Discard
          </button>
          <button className="sort" onClick={() => sort(!bySuit)}>
            ⇅ Sort by {bySuit ? 'rank' : 'suit'}
          </button>
          <button className="play" disabled={!next} onClick={s.playSelected}>
            Play hand
          </button>
        </div>
      </div>
      <dialog
        ref={dialog}
        onCancel={(e) => {
          e.preventDefault();
          show('');
        }}
      >
        {panel && (
          <button className="close" aria-label="Close" onClick={() => show('')}>
            ×
          </button>
        )}
        <h2>{modal}</h2>
        {panel === 'How to play' && (
          <>
            <p>
              Beat each target in four hands. Choose up to five cards. Tap a
              raised card to return it. Once per hand, discard up to three and
              draw replacements.
            </p>
            <p>
              Score the base below plus the value of each card in the
              combination (10 maximum, including aces). Extra cards are spent.
              The bonus suit rotates after every play. Choose a permanent boost
              between rounds.
            </p>
            {Object.entries(HAND_SCORES).map(([k, v]) => (
              <div className="row" key={k}>
                {HAND_LABELS[k as HandRank]} <em>{v}</em>
              </div>
            ))}
          </>
        )}
        {panel === 'Menu' && (
          <>
            <p>Run score · {s.runTotal}</p>
            {['How to play', 'Boosts', 'Restart run'].map((x) => (
              <button key={x} onClick={() => show(x)}>
                {x}
              </button>
            ))}
          </>
        )}
        {panel === 'Boosts' && (
          <>
            <p>
              Each scoring {suit.slice(0, -1)} adds{' '}
              {s.mods.includes(7) ? 20 : 10} points this hand. The suit changes
              after every play.
            </p>
            <p>Clear a round to pick a boost for the rest of your run.</p>
            {s.mods.map((i) => (
              <p key={i}>
                <em>{boosts[i][0]}</em> {boosts[i][1]}
              </p>
            ))}
          </>
        )}
        {panel === 'Draw pile' &&
          currents.map((x) => (
            <p key={x}>
              <em className={x}>{symbols[x]}</em>{' '}
              {sortByRank(s.deck.filter((c) => c.suit === x))
                .map((c) => c.rank)
                .join(' ') || '—'}
            </p>
          ))}
        {!panel && (
          <p>
            Round score {s.roundScore} / {s.targetScore} · Run total{' '}
            {s.runTotal}
          </p>
        )}
        {!panel && !!s.offers.length && (
          <>
            <p>Choose a boost for the rest of the run</p>
            {s.offers.map((i) => (
              <button key={i} onClick={() => s.choose(i)}>
                <em>{boosts[i][0]}</em>
                <br />
                {boosts[i][1]}
              </button>
            ))}
          </>
        )}
        {panel === 'Restart run' && <p>End this run and deal a fresh hand?</p>}
        {(panel === 'Restart run' || (!panel && !s.offers.length)) && (
          <button
            className="play"
            onClick={() => {
              s.startRun();
              show('');
            }}
          >
            New run
          </button>
        )}
      </dialog>
    </main>
  );
}
