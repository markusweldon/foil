import { useEffect, useRef, useState } from 'react';
import { currents, useGameStore as game, canDiscard } from './store/gameStore';
import { sortByRank } from './game/deck';
import { boosts, preview } from './game/boost';
import { HAND_LABELS, HAND_SCORES } from './game/scoring';
import { ROUNDS } from './game/rounds';
import type { Card, HandRank } from './game/types';
import { motion, MotionConfig } from 'framer-motion';
import './neon.css';

const symbols = { hearts: '♥', diamonds: '♦', clubs: '♣', spades: '♠' };
function Ornament({ back = false }: { back?: boolean }) {
  return (
    <svg className="engraving" aria-hidden="true" viewBox="0 0 100 144">
      <g fill="none" stroke="currentColor" strokeWidth=".6">
        <rect x="4" y="4" width="92" height="136" rx="6" />
        <path d="M28 7h14l8 4 8-4h14 M28 137h14l8-4 8 4h14" />
        {[0, 180].map((a) => (
          <g key={a} transform={'rotate(' + a + ' 50 72)'}>
            <path d="M7 43v22l3 7-3 7v22M67 12Q89 12 89 34M75 8H92V25M73 17Q84 17 84 28" />
            <path
              fill="currentColor"
              d="M82 18l1.5 4 4 1.5-4 1.5-1.5 4-1.5-4-4-1.5 4-1.5zM50 5l2 2-2 2-2-2z"
            />
          </g>
        ))}
        {back && (
          <>
            {Array.from({ length: 12 }, (_, i) => (
              <ellipse
                key={i}
                cx="50"
                cy="72"
                rx="17"
                ry="38"
                transform={'rotate(' + i * 15 + ' 50 72)'}
              />
            ))}
            <path d="M50 12L90 72L50 132L10 72Z M50 20L87 72L50 124L13 72Z" />
            <circle cx="50" cy="72" r="20" fill="#211444" />
            <path
              fill="currentColor"
              d="M50 54l4 14 12 4-12 4-4 14-4-14-12-4 12-4z"
            />
          </>
        )}
      </g>
    </svg>
  );
}
function Face({ card }: { card: Card }) {
  const { rank, suit } = card;
  const hot = game((s) => currents[s.current] === suit);
  return (
    <motion.button
      layoutId={card.id}
      transition={{ type: 'spring', stiffness: 410, damping: 34 }}
      aria-label={rank + ' of ' + suit}
      className={'card ' + suit + (hot ? ' hot' : '')}
      onClick={() => game.getState().toggleSelect(card.id)}
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        e.currentTarget.style.setProperty(
          '--x',
          (100 * (e.clientX - r.left)) / r.width + '%',
        );
      }}
    >
      <Ornament />
      <b>
        {rank}
        <small>{symbols[suit]}</small>
      </b>
      <span className="gem" />
      <b>
        {rank}
        <small>{symbols[suit]}</small>
      </b>
    </motion.button>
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
    <MotionConfig reducedMotion="user">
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
        <div className="dust" aria-hidden="true">
          {Array.from({ length: 26 }, (_, i) => (
            <i
              key={i}
              style={{
                left: ((i * 37) % 99) + '%',
                top: 10 + ((i * 19) % 48) + '%',
                animationDelay: -i * 1.73 + 's',
              }}
            />
          ))}
        </div>
        <header>
          <div className="logo">
            F<span>O</span>IL
          </div>
          <div className="round">
            <div>
              Round <strong>{s.roundIndex + 1}</strong> / {ROUNDS.length}
            </div>
            <div className="steps" aria-hidden="true">
              {ROUNDS.map((_, i) => (
                <i className={i <= s.roundIndex ? 'lit' : ''} key={i} />
              ))}
            </div>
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
            <button
              aria-label="How to play"
              onClick={() => show('How to play')}
            >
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
            <span role="img" aria-label={suit} className={suit}>
              <span className="gem" />
            </span>
            <div>
              <label>Bonus suit</label> +{s.mods.includes(7) ? 20 : 10} /
              card{' '}
            </div>
          </button>
        </aside>
        <div className="zone">
          <div className="slots">
            {Array.from({ length: 5 }, (_, i) => (
              <div key={i}>{picks[i] ? <Face card={picks[i]} /> : '✦'}</div>
            ))}
          </div>
          {s.lastPlay && (
            <div key={s.runTotal} className="burst" aria-hidden="true">
              +{s.lastPlay.result.totalScore}
              {Array.from({ length: 16 }, (_, i) => (
                <i key={i} style={{ rotate: i * 22.5 + 'deg' }} />
              ))}
            </div>
          )}
          <div className="hint" aria-live="polite">
            {next ? (
              <>
                {next.label} <em>+{next.result.totalScore}</em>
              </>
            ) : s.lastPlay ? (
              <span key={s.runTotal}>
                Last · {s.lastPlay.label}{' '}
                <em>+{s.lastPlay.result.totalScore}</em>
              </span>
            ) : (
              'Select up to 5 cards'
            )}
          </div>
        </div>
        <button className="deck" onClick={() => show('Draw pile')}>
          <div>
            <Ornament back />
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
              <svg viewBox="0 0 24 24">
                <path d="M3 6h18m-12 0V3h6v3M6 6l1 15h10l1-15m-8 4v7m4-7v7" />
              </svg>
              Discard
            </button>
            <button className="sort" onClick={() => sort(!bySuit)}>
              ⇅ Sort by {bySuit ? 'rank' : 'suit'}
            </button>
            <button className="play" disabled={!next} onClick={s.playSelected}>
              <svg viewBox="0 0 24 24">
                <path fill="currentColor" d="M6 4l13 8-13 8z" />
              </svg>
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
            <button
              className="close"
              aria-label="Close"
              onClick={() => show('')}
            >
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
                The bonus suit rotates after every play. Choose a permanent
                boost between rounds.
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
                {s.mods.includes(7) ? 20 : 10} points this hand. The suit
                changes after every play.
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
                <button className="upgrade" key={i} onClick={() => s.choose(i)}>
                  <span aria-hidden="true">
                    {['✧', '♦', '☾', '☀', '♛', '✵', '◎', 'ϟ'][i]}
                  </span>
                  <em>{boosts[i][0]}</em>
                  <br />
                  {boosts[i][1]}
                </button>
              ))}
            </>
          )}
          {panel === 'Restart run' && (
            <p>End this run and deal a fresh hand?</p>
          )}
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
    </MotionConfig>
  );
}
