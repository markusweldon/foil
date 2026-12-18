import type { Card } from './game/types';

const stamps = {
  hearts:
    'M1 2h4v1h2V2h4v1h1v4h-1v1h-1v1H9v1H8v1H7v1H5v-1H4v-1H3V9H2V8H1V7H0V3h1Z',
  diamonds: 'M5 0h2v2h2v2h1v1h1v2h-1v1H9v2H7v2H5v-2H3V8H2V7H1V5h1V4h1V2h2Z',
  clubs:
    'M4 0h4v1h1v3H8v1h3v1h1v3h-1v1H8V9H7v2h2v1H3v-1h2V9H4v1H1V9H0V6h1V5h3V4H3V1h1Z',
  spades:
    'M5 0h2v1h1v1h1v1h1v1h1v1h1v4h-1v1H8V9H7v2h2v1H3v-1h2V9H4v1H1V9H0V5h1V4h1V3h1V2h1V1h1Z',
};
export function Pip({ suit }: { suit: Card['suit'] }) {
  return (
    <svg aria-hidden="true" className="pip" viewBox="0 0 12 12">
      <path fill="currentColor" d={stamps[suit]} />
    </svg>
  );
}

// Pixel portraits use a shared silhouette and rank-specific headwear.
export function Cat({ rank = '' }: { rank?: string }) {
  return (
    <svg className="cat" aria-hidden="true" viewBox="0 0 32 30">
      <path
        fill="#10182d"
        d="M4 5h3v1h2v2h3v1h8V8h3V6h2V5h3v11h2v8h-2v2h-4v2H8v-2H4v-2H2v-8h2Z"
      />
      <path
        fill="#34405b"
        d="M5 6h2v2H6v6H5Zm20 0h2v8h-1V8h-1ZM11 10h10v1H11z"
      />
      <path fill="#ff887f" d="M6 9h1v1h2v2h1v1H6Zm20 0h-1v1h-2v2h-1v1h4Z" />
      <path fill="#ffeed1" d="M5 21h6v-1h3v-2h4v2h3v1h6v3h-3v2H8v-2H5Z" />
      <path fill="#f9636c" d="M14 20h4v1h-1v1h-2v-1h-1Z" />
      <path
        fill="#18182a"
        d="M15 22h2v1h-2zm-3 1h3v1h-3zm5 0h3v1h-3zM0 19h5v1H0zm27 0h5v1h-5zM1 22h6v1H1zm24 0h6v1h-6z"
      />
      {rank === 'J' ? (
        <>
          <path fill="#4ac6cc" d="M5 15h22v2h-1v3h-7v-3h-6v3H6v-3H5Z" />
          <path fill="#fff" d="M8 16h2v2H8zm13 0h2v2h-2z" />
        </>
      ) : (
        <g className="eyes">
          <path fill="#ffcf4b" d="M7 15h6v4H7zm12 0h6v4h-6z" />
          <path fill="#10182d" d="M9 15h2v4H9zm12 0h2v4h-2z" />
        </g>
      )}
      {rank === 'K' && (
        <>
          <path
            fill="#ffbc31"
            stroke="#8c482e"
            d="M9 3l4 2 3-4 3 4 4-2-1 7H10Z"
          />
          <path fill="#e33454" d="M15 6h2v2h-2Z" />
        </>
      )}
      {rank === 'Q' && (
        <path fill="#ff5472" stroke="#7e1b43" d="M11 5l5 2 5-2v7l-5-2-5 2Z" />
      )}
    </svg>
  );
}
const layouts: Record<string, number[][]> = {
  '2': [
    [0, 0],
    [0, 4],
  ],
  '3': [
    [0, 0],
    [0, 2],
    [0, 4],
  ],
  '4': [
    [-1, 0],
    [1, 0],
    [-1, 4],
    [1, 4],
  ],
  '6': [
    [-1, 0],
    [1, 0],
    [-1, 2],
    [1, 2],
    [-1, 4],
    [1, 4],
  ],
  '9': [
    [-1, 0],
    [1, 0],
    [-1, 1.33],
    [1, 1.33],
    [-1, 2.67],
    [1, 2.67],
    [-1, 4],
    [1, 4],
    [0, 2],
  ],
};
layouts['5'] = [...layouts['4'], [0, 2]];
layouts['7'] = [...layouts['6'], [0, 1]];
layouts['8'] = [...layouts['7'], [0, 3]];
layouts['10'] = [...layouts['9'].slice(0, 8), [0, 0.67], [0, 3.33]];
export function Print({ card: { suit, rank } }: { card: Card }) {
  const points = layouts[rank];
  return (
    <>
      {[0, 1].map((i) => (
        <b key={i}>
          {rank}
          <Pip suit={suit} />
        </b>
      ))}
      {points ? (
        <svg className="pips" viewBox="0 0 80 120">
          {points.map(([x, y], i) => (
            <path
              key={i}
              transform={
                'translate(' +
                (40 + x * 15) +
                ' ' +
                (20 + y * 20) +
                ') rotate(' +
                (y > 2 ? 180 : 0) +
                ') scale(1.34) translate(-6 -6)'
              }
              fill="currentColor"
              d={stamps[suit]}
            />
          ))}
        </svg>
      ) : rank === 'A' ? (
        <Pip suit={suit} />
      ) : (
        <div className="court">
          <Cat rank={rank} />
          <Pip suit={suit} />
        </div>
      )}
    </>
  );
}
