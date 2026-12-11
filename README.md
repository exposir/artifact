# artifact

A curated collection of reverse-engineered, modularized, and runnable interactive web artifacts.

## Directory

| Directory | Description | Tech Stack | Local Preview |
| --- | --- | --- | --- |
| [`portal/`](./portal) | `claude.ai/explore`-styled showcase homepage (single source of truth for `page.exposir.workers.dev/artifact/`) | Vanilla HTML/CSS/JS | Static `portal/index.html` |
| [`last-boring-slide/`](./last-boring-slide) | 1:1 full TypeScript reconstruction of *The Last Boring Slide* (117 TS files, EN + ZH `zh.html`, 17/17 pixel-exact visual diff) | TypeScript 5.9, Vite 6.2, Three.js `0.187.0`, GLSL 300 es, WebAudio | `cd last-boring-slide && npm run dev` (`:5173`) |
| [`zheng-he-voyages/`](./zheng-he-voyages) | Original WebGPU interactive film of *Zheng He's Seven Voyages* (62 Ming treasure ships, Compute Shader particles, AgX Bloom, pentatonic WebAudio, ZH+EN) | TypeScript 5.9, Vite 6.2, Three.js `0.187.0` WebGPURenderer + TSL | `cd zheng-he-voyages && npm run dev` (`:5175`) |
| [`zheng-he-voyages/`](./zheng-he-voyages) | Original WebGPU interactive film of *Zheng He's Seven Voyages* (62 Ming treasure ships, Compute Shader particles, AgX Bloom, pentatonic WebAudio, ZH+EN) | TypeScript 5.9, Vite 6.2, Three.js `0.187.0` WebGPURenderer + TSL | `cd zheng-he-voyages && npm run dev` (`:5175`) |
| [`battle-of-trafalgar/`](./battle-of-trafalgar) | 1:1 modular TypeScript reconstruction of *The Battle of Trafalgar* interactive naval film (11 TS files, 60 warships, 14 acts, procedural naval WebAudio) | TypeScript 5.9, Vite 6.2, Three.js `0.128.0`, WebGL, WebAudio | `cd battle-of-trafalgar && npm run dev` (`:5174`) |
