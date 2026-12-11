# The Battle of Trafalgar — Modular 1:1 Source Reconstruction

Modular **TypeScript + Vite + Three.js (`0.128.0`) + WebGL** source reconstruction of *The Battle of Trafalgar* interactive naval film (originally a 161 KB single-file Claude Artifact).

## Architecture

```
src/
├── main.ts                 # Bootstrap, adaptive quality loop, opening map preview
├── styles.css              # Cinema HUD, ship's clock, subtitle bar & controls
├── core/
│   ├── runtime.ts          # Three.js renderer, uniforms U, Gerstner waves, dynamic cannon lights
│   └── environment.ts      # Filmic post-processing Post, sky, ocean mesh, GPU particles & FX
├── world/
│   ├── fleet.ts            # MeshBuilder, procedural multi-deck warship builder & 60-ship fleet
│   └── sets.ts             # Victory deck, Nelson's signal hoists, gun deck, orlop & Cape Trafalgar map
├── audio/
│   └── navalAudio.ts       # Procedural WebAudio engine (surf, hull creaks, broadsides, storm)
└── film/
    ├── choreography.ts     # Lighting presets ENV, tactical layouts LAY, camera rig & world labels
    ├── hud.ts              # Subtitles, ship's clock, progress pips & cues
    ├── scenes.ts           # Complete 14-act interactive naval storyboard
    └── controller.ts       # Pointer/keyboard/slider controls & scene progression
```

## Quick Start

```bash
npm install
npm run check
npm run dev
```

Open `http://127.0.0.1:5174/`.
