# EverQuest Class Build Randomizer

A lightweight, static web app for generating randomized multiclass EverQuest
builds. Built with vanilla HTML, CSS, and JavaScript (ES2022 modules) — no
frameworks, no build step, no backend.

## Features (this build covers PRD versions 1 & 2)

- Weighted randomization of a Primary class from any enabled subset of the
  16 classes (1★–4★ weights, mapped to 1/2/3/5).
- Optional Locked Secondary, with the PRD's conflict rule enforced: if the
  lock is rolled as Primary, the app surfaces an error and asks you to
  reroll or change settings rather than silently resolving it.
- Animated "rune tablet" rolling sequence (Primary, then each Secondary,
  staggered) with a soft magical glow.
- Copy Build to clipboard, one-click Favorite, and a scrollable 20-entry
  History panel (newest first).
- Shareable URLs for both a specific build (`?primary=...&secondary=...`)
  and a full settings configuration (`?en=...&w=...&locked=...`).
- All preferences (enabled classes, weights, locked secondary, history,
  favorites) persist automatically via `localStorage`, versioned for
  future migrations.
- Fully responsive (320px and up), keyboard accessible, with visible focus
  states and ARIA labeling throughout.

## Running locally

No build tools or dependencies are required. Just open `index.html`
directly in a browser, or serve the folder with any static file server,
e.g.:

```
python3 -m http.server 8000
```

then visit `http://localhost:8000`.

## Deploying to GitHub Pages

1. Push this folder to a GitHub repository.
2. In the repo settings, enable GitHub Pages and point it at the branch
   (root directory).
3. No build step is needed — the site is served as-is.

## Project structure

```
eq-class-randomizer/
├── index.html
├── css/
│   ├── reset.css        # Browser reset
│   ├── variables.css     # Design tokens (colors, type, spacing)
│   ├── layout.css        # Page structure, responsive grid
│   ├── cards.css         # Class cards + rune-tablet build display
│   ├── controls.css      # Buttons, selects, toasts, errors
│   ├── animations.css    # Keyframes
│   └── history.css       # History / Favorites panels
├── js/
│   ├── app.js            # Entry point, event wiring
│   ├── state.js          # Single source-of-truth state object
│   ├── constants.js      # Class list, weights, storage keys, timings
│   ├── randomizer.js     # Pure weighted-randomization logic
│   ├── probability.js    # Probability calculation
│   ├── validation.js     # Settings validation
│   ├── storage.js        # localStorage wrapper (versioned, corruption-safe)
│   ├── history.js        # Build history (pure array ops)
│   ├── favorites.js      # Favorites (pure array ops, dedupe)
│   ├── share.js          # Shareable URL build/parse
│   ├── animation.js      # Rolling/toast animation, DOM elements passed in
│   ├── ui.js              # The only module that touches the DOM
│   └── utils.js           # Generic helpers
└── assets/                # Icons/backgrounds/logo (currently using inline SVG monograms)
```

## Architecture notes

Follows the TDD's design principles: state is the single source of truth,
business logic modules (`randomizer.js`, `validation.js`, `probability.js`,
`history.js`, `favorites.js`, `share.js`, `storage.js`) are pure and never
touch the DOM, and `ui.js` is the only module that reads or writes markup.
`app.js` orchestrates the flow between them on each user action.

## Not yet built (V3 / nice-to-haves)

Party generator, statistics dashboard, lucky-streak display, challenge
mode, and JSON import/export were intentionally left out of this pass to
keep the initial build focused on V1+V2 scope. The architecture (isolated,
single-responsibility modules) is set up to add them without modifying
existing modules beyond their intended responsibilities, per the TDD's
extension guidelines.
