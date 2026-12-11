# The Last Boring Slide — Modular 1:1 Source Reconstruction

Modular, unbundled **WebGL2 / Three.js (`0.187.0`) + GLSL 300 es** source reconstruction of *The Last Boring Slide* (originally created by `@flux` as a single 5 MB bundled artifact), decomposed into 26 clean Prettier-formatted ES Modules + externalized fonts & textures + an automated 1:1 pixel-diff visual regression test suite.

## What Changed vs the Single-File Bundle

- **No bundled Three.js**: Uses official `three@0.187.0` via npm (all 87 internal references AST-mapped to `THREE.*`).
- **No inline Base64 blobs**: Unpacked all 9 font files into `public/fonts/` and all 14 JPEG textures/thumbnails into `public/assets/`.
- **26 acyclic ES Modules**: Split by original responsibility and formatted with Prettier:

```
public/
├── fonts/                  # 9 unpacked fonts (Geist, GeistMono, Newsreader, Unbounded, Anton, JBMono, Pixel)
└── assets/                 # 14 unpacked textures (selectall-earth.jpg 4K + 13 overview thumbs)
src/
├── main.js                 # Clean entrypoint wiring bootstrap + deck + audio + 13 scenes + 10 transitions
├── styles.css              # Minimal presenter chrome
├── engine/
│   ├── math.js             # Math, easing, seeded RNG helpers
│   ├── gfx.js              # WebGL2 FBO manager, park() VRAM reclamation, fullscreen-triangle pass, 6-level Bloom + AgX
│   ├── fonts.js            # FontFace loader (loads from /fonts/)
│   ├── text.js             # GPU instanced per-glyph canvas-atlas text renderer
│   ├── view.js             # Virtual 1920x1080 orthographic view & selection overlay primitives
│   ├── deck.js             # Scene/Beat state machine, adaptive quality, pre-warm, deterministic test harness
│   ├── ui.js               # Presenter chrome (O overview, N notes, A autoplay, F fullscreen, ? help, #hash)
│   └── bootstrap.js        # WebGL2 boot & loading bar
├── audio/
│   └── engine.js           # Pure-JS procedural WebAudio DSP synthesizer & reverb IR generator
├── shared/
│   ├── officeKit.js        # Shared boring-slide primitives & animated cursor/selection widgets
│   └── chart.js            # METR task-horizon dataset & curve renderer
├── scenes/
│   ├── 01-office.js        # The Future of AI
│   ├── 02-tower.js         # The real chart (#tower-2)
│   ├── 03-boat.js          # Anchor
│   ├── 04-loop.js          # The loop
│   ├── 05-swarm.js         # A country of them
│   ├── 06-dominoes.js      # Thirty steps
│   ├── 07-calendar.js      # 2027
│   ├── 08-lamp.js          # How far you can see
│   ├── 09-selectall.js     # Select all
│   ├── 10-aim.js           # Aim
│   ├── 11-futures.js       # Two aims
│   ├── 12-pile.js          # You are here
│   └── 13-questions.js     # Any questions?
└── transitions/
    ├── fade.js             # Crossfade
    └── index.js            # portal-in, portal-out, fold, wash, flaps, slam, daybreak, line, tear
tests/
└── visual-diff.mjs         # Automated 17-case 1:1 pixel-diff regression test (all 13 scenes + transitions)
```

## Quick Start

```bash
npm install
npm run dev
```

Open `http://127.0.0.1:5173/` or `http://127.0.0.1:5173/#tower-2`.

## 1:1 Visual Regression Test

Run deterministic pixel-by-pixel comparison across all 13 scenes and transitions against the original artifact:

```bash
npm run test:visual
```

Verified results across all 17 checks: **100.00% pixel match** (16/17 bit-exact `MAE = 0.0000`, `PSNR = ∞ dB`; `04-loop` `PSNR = 102.1 dB`), **0 console/shader errors**.

## Controls

`→` / `Space` / Click: Next beat · `←` / Right-click: Previous beat · `A`: Autoplay · `O`: Overview · `N`: Speaker notes · `F`: Fullscreen · `?`: Help.
