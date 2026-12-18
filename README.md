# Foil

A five-round neon poker roguelike. Pick up to five cards, preview the score, then play or redraw. Each round starts with a fresh deck and four hands. Clear targets of 100, 155, 210, 275 and 350 points. Pick one of three random boosts between rounds. Boosts stack for the duration of your run.

![Foil gameplay](./public/table.webp)

Only cards forming the best poker combination score. Add their ranks (capped at 10) to the hand base shown in Help. The glowing suit awards 10 extra points per scoring card of that suit and rotates after each play. Discard up to three cards once per hand. Click the deck to see remaining cards or the bonus to inspect your boosts. Keys 1–8 select cards and Escape clears a selection. Refresh starts a new run.

## Development

React, TypeScript, Zustand, Vite and Vitest. Run `npm install`, then `npm run dev`. Run `npm test` and `npm run build` before publishing. Vercel uses the Vite preset, production branch `master`, output directory `dist`.

MIT. Chakra Petch is distributed under the SIL Open Font License in public/chakra-license.txt.
