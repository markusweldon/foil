<div align="center">

# FOIL

**Five rounds. Four hands per round. One suit that keeps changing.**

[![Play Foil](https://img.shields.io/badge/▶%20%20PLAY%20FOIL-5DF8CE?style=for-the-badge&labelColor=14233B)](https://playfoil.vercel.app/)

[![Foil gameplay — discarding a club, drawing a fifth heart, scoring a flush and choosing a boost](./docs/foil.gif)](https://playfoil.vercel.app/)

**[playfoil.vercel.app](https://playfoil.vercel.app/)** · [Still screenshot](./public/table.webp) · [Run locally](#run-locally)

</div>

## Chase the bonus suit

You’ve got four hearts and the bonus is on hearts. Play now and it moves to clubs. Discard instead and you get another shot at the flush while hearts still pay extra.

In Foil, the suit rotates after every **play**. A **discard** leaves it in place. In the replay above, the A♥ completes the flush for **121 points** — 35 for the flush, 36 in card values and 50 for five bonus hearts.

| Round | 01 | 02 | 03 | 04 | 05 |
| :--- | ---: | ---: | ---: | ---: | ---: |
| Target | 100 | 155 | 210 | 275 | 350 |

Each round starts with a fresh deck. Beat the target in four hands or fewer, then pick one of three boosts to keep for the rest of the run. Clear round five to win.

## Build a combo

- **Ruby + Wild Current** gives each scoring heart 30 bonus points when hearts have the bonus. Ruby adds 10 for red cards and Wild Current doubles the usual suit bonus to 20.
- **Echo + Afterburn** rewards a repeat finish. Match your previous hand type for 25 extra points, then triple the entire score on your fourth hand.

## At the table

| Action | Control |
| --- | --- |
| Preview a hand | Tap up to five cards or press `1`–`8`. Tap a selected card to return it. |
| Clear your selection | Press `Esc`. |
| Redraw | Select up to three cards and choose **Discard** once per hand. |
| Score | Choose **Play hand**. Only cards in the combination score, but every selected card leaves your hand. |
| Check your odds | Tap the deck to see which cards remain. |
| Check scoring and boosts | Tap **?** for base scores or the suit marked + for active boosts. |

## Run locally

```sh
git clone https://github.com/markusweldon/foil.git
cd foil
npm install
npm run dev
```

Run `npm test` for the Vitest suite and `npm run build` for the production bundle. Vercel deploys `master` to [playfoil.vercel.app](https://playfoil.vercel.app/).

Built with React, TypeScript, Zustand and Vite. [MIT](./LICENSE) · [Pixelify Sans license](./public/pixelify-sans.txt) · [Press Start 2P license](./public/press-start-2p.txt)
