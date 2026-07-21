# Foil

A holographic poker roguelike MVP inspired by **Balatro**. Play poker hands from a parallel card row, stack your picks, and chase score targets across three increasingly brutal rounds — all on iridescent black foil cards that shift under your cursor.

![Foil gameplay — holographic cards on a trippy animated background](./public/screenshot.png)

## Play

**[foil.vercel.app](https://foil.vercel.app)** *(live after Vercel deploy)*

Or run locally:

```bash
git clone https://github.com/markusweldon/foil.git
cd foil
npm install
npm run dev
```

Open the URL Vite prints (usually `http://localhost:5173`).

## How to play

1. Click **Deal In** to start a run.
2. Select up to **5 cards** from your hand — they fly up and **stack** in the play zone.
3. Optionally **Discard** up to 3 cards once per hand, then redraw.
4. Click **Play Hand** to score the best poker hand from your selection.
5. Hit the round target before you run out of hands. Clear all **3 rounds** to win.

| Round | Target | Hands |
|-------|--------|-------|
| 1 | 100 | 4 |
| 2 | 200 | 4 |
| 3 | 350 | 4 |

## Scoring

| Hand | Points |
|------|--------|
| High card | 5 |
| Pair | 10 |
| Two pair | 20 |
| Three of a kind | 30 |
| Straight | 30 |
| Flush | 35 |
| Full house | 40 |
| Four of a kind | 60 |
| Straight flush | 100 |

## Stack

- **Vite** + **React 19** + **TypeScript**
- **Zustand** — game state
- **Framer Motion** — card deal, stack, and selection animations
- **CSS** — holographic foil shaders, trippy background (GPU-friendly)
- **Vitest** — poker hand evaluation tests

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start dev server |
| `npm run build` | Production build |
| `npm run preview` | Preview production build |
| `npm test` | Run tests |

## Deploy

Connected to **Vercel** via GitHub — pushes to `master` auto-deploy.

Build settings (auto-detected):
- **Build command:** `npm run build`
- **Output directory:** `dist`

## License

MIT
