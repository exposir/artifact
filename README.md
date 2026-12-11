# The Last Boring Slide (Open-Source Recreation)

An open-source, clean-room **WebGL2 / Three.js + GLSL 300 es** interactive presentation engine and 13-scene talk on the intelligence explosion — inspired by *@flux*'s viral Claude Artifact *The Last Boring Slide*.

Opens as a dull default white slide, then starts editing itself and expanding into 13 real-time 3D/shader scenes linked by 10 custom GPU transitions and a 100% procedural WebAudio synthesizer.

## Architecture

```
src/
├── main.ts                 # Bootstrap wiring Deck + 13 scenes + 10 transitions + Audio + UI
├── engine/
│   ├── gfx.ts              # WebGL2 FBO manager, park() VRAM reclamation, fullscreen-triangle GLSL pass, 6-level Kawase HDR Bloom + AgX tone mapping
│   ├── text.ts             # GPU instanced per-glyph canvas-atlas text renderer (transform, bokeh blur, HDR gain)
│   ├── view.ts             # Virtual 1920x1080 orthographic coordinate space
│   ├── deck.ts             # Scene/Beat state machine, live thumbnails, adaptive quality, #scene-beat routing
│   ├── ui.ts               # Presenter HUD (Overview, Notes, Help, Autoplay, Fullscreen, Mute)
│   └── audio.ts            # Procedural WebAudio synth (ambient pads, convolution reverb IR, transition soundscapes)
├── shared/
│   └── metrChart.ts        # METR task-horizon dataset & Canvas2D texture painter
├── transitions/
│   └── index.ts            # 10 GPU transitions: fade, portal-in, portal-out, fold, wash, flaps, slam, daybreak, line, tear
└── scenes/
    ├── 01-office.ts        # The Future of AI
    ├── 02-tower.ts         # The real chart (#tower-2)
    ├── 03-boat.ts          # Anchor
    ├── 04-loop.ts          # The loop
    ├── 05-swarm.ts         # A country of them
    ├── 06-dominoes.ts      # Thirty steps
    ├── 07-calendar.ts      # 2027
    ├── 08-lamp.ts          # How far you can see
    ├── 09-selectall.ts     # Select all
    ├── 10-aim.ts           # Aim
    ├── 11-futures.ts       # Two aims
    ├── 12-pile.ts          # You are here
    └── 13-questions.ts     # Any questions?
```

## Controls

| Key / Action | Effect |
| --- | --- |
| `→` / `Space` / Click | Next beat / scene |
| `←` / `Backspace` / Right-click | Previous beat / scene |
| `A` | Toggle autoplay |
| `O` | Toggle 13-slide overview grid |
| `N` | Toggle speaker notes |
| `F` | Toggle fullscreen |
| `M` | Toggle procedural audio mute |
| `?` | Toggle shortcut help |
| `#scene-beat` URL hash | Direct jump (e.g. `/#tower-2`) |

## Quick Start

```bash
npm install
npm run dev
```

Open `http://127.0.0.1:5173/#tower-2` or `http://127.0.0.1:5173/`.
