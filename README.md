# Padel Assistant

A voice-first assistant for padel coaches: talk for thirty seconds after a session, and get the
trainee's card, their skill map, the next plan from your own drills, and a message home.
The product spec is the PRD (v1.0 draft, December 2026).

This repo has two parts, served by one Vite + React app:

- **`/`** the site (`src/landing`): what the product does, for Jad and for later coaches.
- **`/#/app`** the app (`src/app`), phone first. It runs on demo data for now: holding the
  record button plays one of three sample notes (Sophie, Karim, Group B) until transcription
  and the AI backend are connected. Data is kept in the browser (localStorage).

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
```

## Design

- Colours are the PRD's (`src/styles/tokens.css`): ink, court, ball, clay, paper.
- Fonts: Fraunces for titles, Inter for text, JetBrains Mono for small labels.
- **Every colour change fades, never snaps.** Three 25-stop gradients ("Fades", mixed in OKLab
  by `scripts/fade.py`), buttons whose gradient colours glide on hover (registered CSS colour
  properties), and a page background that fades from one section's colour to the next as you
  scroll (`src/landing/useScrollFade.ts`).
- App screens follow the PRD rules: one primary action in thumb reach, targets of 48 px or more,
  high contrast for sunlight, the offline state always visible.

## Hosting

- **Now:** GitHub Pages, built and deployed by `.github/workflows/pages.yml` on every push to `main`.
- **Next:** Vercel, once the app needs a backend (speech-to-text and the AI calls need secret keys
  on a server, which GitHub Pages cannot hold). Routes use the URL hash, so the same build works
  on both.
