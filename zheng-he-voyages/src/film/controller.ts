/**
 * [INPUT]: 依赖 core 的类型与缓动、three/webgpu 的向量、env/layouts/scenes 的剧本数据和 hud DOM 层。
 * [OUTPUT]: 提供 createFilmController、FilmController、VoyageInfo 与 window.__voyage 调试句柄。
 * [POS]: film/ 的总状态机，串联场景、环境、舰队、镜头、音频、字幕、滑块、环视和双语 UI。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */
import { Vector3 } from "three/webgpu";
import type {
  AudioSystem,
  CameraPose,
  EnvPreset,
  FilmContext,
  FilmState,
  Lang,
  RenderSystem,
  SceneDef,
  ShipTargetPose,
  SliderConfig,
  WorldSystem,
} from "../core/types";
import { clamp, damp, lerp, smoothstep } from "../core/math";
import { pick } from "../i18n";
import { ENV_PRESETS, cloneEnv, lerpEnv } from "./env";
import { FLEET_LAYOUTS } from "./layouts";
import { SCENES, WORLD_LABELS } from "./scenes";
import { createHud, type Hud } from "./hud";

const BEAT_SECONDS = 6.8;

export interface VoyageInfo {
  sceneIndex: number;
  sceneId: string;
  sceneCount: number;
  era: string;
  year: string;
  beatIndex: number;
  beatCount: number;
  time: number;
  lang: Lang;
  paused: boolean;
  running: boolean;
}

export interface VoyageDebugHandle {
  go(index: number): VoyageInfo;
  info(): VoyageInfo;
  next(): VoyageInfo;
  previous(): VoyageInfo;
}

export interface FilmController {
  readonly state: FilmState;
  readonly ctx: FilmContext;
  readonly context: FilmContext;
  readonly hud: Hud;
  start(): void;
  stop(): void;
  update(dt: number): void;
  go(index: number): void;
  next(): void;
  previous(): void;
  info(): VoyageInfo;
  destroy(): void;
}

declare global {
  interface Window {
    __voyage?: VoyageDebugHandle;
  }
}

const initialState = (): FilmState => ({
  sceneIndex: 0,
  beatIndex: 0,
  t: 0,
  beatT: 0,
  transK: 1,
  transDur: 1,
  live: true,
  idle: 0,
  autoAt: Number.POSITIVE_INFINITY,
  sliderVal: 0,
  starFingers: 7,
  orbitYaw: 0.6,
  orbitPitch: 0.24,
  orbitDown: false,
  shake: 0,
  flash: 0,
  fade: 0,
  routeProgress: 0,
  harborVis: 0,
  astrolabeVis: 0,
});

export function createFilmController(
  render: RenderSystem,
  world: WorldSystem,
  audio: AudioSystem,
  lang: Lang,
): FilmController {
  const state = initialState();
  let scene = SCENES[0];
  const env = cloneEnv(ENV_PRESETS[scene.env]);
  let envTarget = cloneEnv(ENV_PRESETS[scene.env]);
  let filmTime = 0;
  let nextBolt = 5.5;
  let hintZh = scene.hint ?? "";
  let hintEn = scene.hintEn ?? "";
  let running = false;
  let raf = 0;
  let lastNow = 0;
  let audioReady = false;
  let dragX = 0;
  let dragY = 0;
  let dragged = false;
  const events = new AbortController();
  const project = new Vector3();
  const viewDir = new Vector3();
  const targetPose: ShipTargetPose = {
    x: 0,
    z: 0,
    heading: 0,
    sailFill: 0,
    lantern: 0,
    vis: 1,
  };
  const camFrom: CameraPose = {
    pos: new Vector3(0, 50, 90),
    target: new Vector3(0, 4, 10),
    fov: 42,
    roll: 0,
  };
  const camTo: CameraPose = {
    pos: new Vector3(0, 50, 90),
    target: new Vector3(0, 4, 10),
    fov: 42,
    roll: 0,
  };
  const canvas = render.renderer.domElement;

  const showHint = (): void => hud.setHint(pick(hintZh, hintEn, lang));

  const hud = createHud(lang, {
    onNext: () => next(),
    onPrevious: () => previous(),
    onToggleAuto: () => toggleAuto(),
    onToggleMute: () => toggleMute(),
    onFullscreen: () => toggleFullscreen(),
    onGo: (index) => go(index),
    onSlider: (id, value) => setSlider(id, value),
  });

  const context: FilmContext = {
    render,
    world,
    audio,
    state,
    env,
    lang,
    setHint(zh, en) {
      hintZh = zh;
      hintEn = en;
      showHint();
    },
    addShake(amount) {
      state.shake = Math.max(state.shake, amount);
    },
    triggerFlash(amount) {
      state.flash = Math.max(state.flash, amount);
    },
  };

  const ensureAudio = (): void => {
    if (audioReady) return;
    audioReady = true;
    audio.init();
  };

  const estimateScene = (def: SceneDef): number => {
    return (def.textAt ?? 0.8) + def.beats.length * BEAT_SECONDS + 3.8;
  };

  const snapshotCamera = (): void => {
    camFrom.pos.copy(render.camera.position);
    render.camera.getWorldDirection(viewDir);
    camFrom.target.copy(render.camera.position).addScaledVector(viewDir, 24);
    camFrom.fov = render.camera.fov;
    camFrom.roll = scene.id === "orbit-flagship" ? 0 : camFrom.roll;
  };

  const enterScene = (index: number, immediate: boolean): void => {
    const count = SCENES.length;
    const nextIndex = ((Math.floor(index) % count) + count) % count;
    const nextScene = SCENES[nextIndex];
    if (!immediate) {
      scene.leave?.(context);
      snapshotCamera();
    }

    scene = nextScene;
    state.sceneIndex = nextIndex;
    state.t = 0;
    state.beatT = 0;
    state.beatIndex = 0;
    state.transDur = Math.max(0.05, scene.trans);
    state.transK = immediate ? 1 : 0;
    state.fade = immediate ? 0 : scene.veil ? 0.42 : 0.24;
    state.sliderVal = scene.slider?.initial ?? scene.layoutArg ?? 0;
    if (scene.slider?.id === "starboard") state.starFingers = Math.round(scene.slider.initial);
    hintZh = scene.hint ?? "";
    hintEn = scene.hintEn ?? "";
    envTarget = cloneEnv(ENV_PRESETS[scene.env]);
    nextBolt = 5.5;

    if (immediate) {
      lerpEnv(env, envTarget, 1, env);
      scene.cam(0, camFrom, context);
    }

    hud.setScene(scene, lang);
    hud.setProgress(nextIndex);
    hud.setSlider(scene.slider ?? null, state.sliderVal, lang);
    hud.setAuto(state.live, lang);
    hud.setMuted(audio.muted, lang);
    showHint();
    audio.mix(scene.mix, immediate ? 0.08 : Math.min(1.1, scene.trans));

    if (scene.id === "departure" && !immediate) audio.gong(1);
    if (scene.id === "monsoon" && !immediate) {
      audio.thunder(0.8);
      context.triggerFlash(0.5);
    }

    state.autoAt = state.live ? filmTime + estimateScene(scene) : Number.POSITIVE_INFINITY;
    scene.enter?.(context);
    updateSubtitle();
  };

  const setSlider = (id: SliderConfig["id"], value: number): void => {
    if (!scene.slider || scene.slider.id !== id) return;
    state.sliderVal = clamp(value, scene.slider.min, scene.slider.max);
    if (id === "starboard") state.starFingers = Math.round(state.sliderVal);
    state.idle = 0;
    if (state.live) state.autoAt = Math.max(state.autoAt, filmTime + 7);
    hud.setSlider(scene.slider, state.sliderVal, lang);
  };

  const toggleAuto = (): void => {
    state.live = !state.live;
    state.autoAt = state.live ? filmTime + 7 : Number.POSITIVE_INFINITY;
    hud.setAuto(state.live, lang);
  };

  const toggleMute = (): void => {
    ensureAudio();
    audio.setMuted(!audio.muted);
    hud.setMuted(audio.muted, lang);
  };

  const toggleFullscreen = (): void => {
    ensureAudio();
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => undefined);
    } else {
      document.exitFullscreen?.().catch(() => undefined);
    }
  };

  const go = (index: number): void => {
    ensureAudio();
    enterScene(index, !running);
  };

  const next = (): void => go(state.sceneIndex + 1);
  const previous = (): void => go(state.sceneIndex - 1);

  const applyFleet = (dt: number): void => {
    const layout = FLEET_LAYOUTS[scene.layout] ?? FLEET_LAYOUTS.grandColumn;
    const arg = scene.slider?.id === "formation" ? state.sliderVal : scene.layoutArg ?? 0;
    const k = dt > 0 ? damp(2.3, dt) : 1;
    for (const ship of world.ships) {
      layout(ship, state.t, arg, targetPose);
      ship.x = lerp(ship.x, targetPose.x, k);
      ship.z = lerp(ship.z, targetPose.z, k);
      const delta = Math.atan2(
        Math.sin(targetPose.heading - ship.heading),
        Math.cos(targetPose.heading - ship.heading),
      );
      ship.heading += delta * k;
      ship.sailFill = lerp(ship.sailFill, targetPose.sailFill, k);
      ship.lantern = lerp(ship.lantern, targetPose.lantern, k);
      ship.vis = lerp(ship.vis, targetPose.vis, k);
    }
  };

  const updateSubtitle = (): void => {
    const start = scene.textAt ?? 0.8;
    const elapsed = Math.max(0, state.beatT - start);
    const rawIndex = Math.floor(elapsed / BEAT_SECONDS);
    state.beatIndex = clamp(rawIndex, 0, scene.beats.length - 1);
    const beat = scene.beats[state.beatIndex];
    const beatElapsed = rawIndex >= scene.beats.length ? BEAT_SECONDS : elapsed - state.beatIndex * BEAT_SECONDS;
    hud.setBeat(beat.h, beat.p, beat.hEn, beat.pEn, lang, Math.max(0, beatElapsed));
  };

  const updateCamera = (): void => {
    scene.cam(state.t, camTo, context);
    if (!scene.orbit) {
      const yaw = (state.orbitYaw - 0.6) * 0.42;
      const lift = (state.orbitPitch - 0.24) * 8;
      if (Math.abs(yaw) > 0.0001 || Math.abs(lift) > 0.0001) {
        const dx = camTo.pos.x - camTo.target.x;
        const dz = camTo.pos.z - camTo.target.z;
        const cos = Math.cos(yaw);
        const sin = Math.sin(yaw);
        camTo.pos.x = camTo.target.x + dx * cos - dz * sin;
        camTo.pos.z = camTo.target.z + dx * sin + dz * cos;
        camTo.pos.y += lift;
      }
    }
    const blend = smoothstep(0, 1, state.transK);
    const px = state.transK < 1 ? lerp(camFrom.pos.x, camTo.pos.x, blend) : camTo.pos.x;
    const py = state.transK < 1 ? lerp(camFrom.pos.y, camTo.pos.y, blend) : camTo.pos.y;
    const pz = state.transK < 1 ? lerp(camFrom.pos.z, camTo.pos.z, blend) : camTo.pos.z;
    const tx = state.transK < 1 ? lerp(camFrom.target.x, camTo.target.x, blend) : camTo.target.x;
    const ty = state.transK < 1 ? lerp(camFrom.target.y, camTo.target.y, blend) : camTo.target.y;
    const tz = state.transK < 1 ? lerp(camFrom.target.z, camTo.target.z, blend) : camTo.target.z;
    const fov = state.transK < 1 ? lerp(camFrom.fov, camTo.fov, blend) : camTo.fov;
    const roll = state.transK < 1 ? lerp(camFrom.roll, camTo.roll, blend) : camTo.roll;
    const shake = state.shake;

    render.camera.position.set(
      px + Math.sin(filmTime * 61.7) * shake * 0.52,
      py + Math.sin(filmTime * 53.1 + 1.7) * shake * 0.38,
      pz + Math.cos(filmTime * 47.9) * shake * 0.3,
    );
    render.camera.lookAt(tx, ty, tz);
    render.camera.rotateZ(roll);
    render.camera.fov = fov;
    render.camera.updateProjectionMatrix();
    render.camera.updateMatrixWorld();

    if (state.transK >= 1) {
      camFrom.pos.copy(camTo.pos);
      camFrom.target.copy(camTo.target);
      camFrom.fov = camTo.fov;
      camFrom.roll = camTo.roll;
    }
  };

  const updateLabels = (): void => {
    const width = canvas.clientWidth || window.innerWidth;
    const height = canvas.clientHeight || window.innerHeight;
    for (const label of WORLD_LABELS) {
      const anchored = label.anchor(project, context);
      let visible = false;
      let x = 0;
      let y = 0;
      if (anchored) {
        project.project(render.camera);
        visible =
          project.z > -1 &&
          project.z < 1 &&
          Math.abs(project.x) < 1.12 &&
          Math.abs(project.y) < 1.12;
        x = (project.x * 0.5 + 0.5) * width + (label.ax ?? 0);
        y = (-project.y * 0.5 + 0.5) * height + (label.ay ?? 0);
      }
      hud.setLabel(
        label.id,
        label.cls,
        pick(label.html, label.htmlEn, lang),
        x,
        y,
        visible,
      );
    }
  };

  const update = (rawDt: number): void => {
    const dt = clamp(rawDt, 0, 0.05);
    filmTime += dt;
    state.t += dt;
    state.beatT += dt;
    state.idle += dt;
    if (state.live && filmTime >= state.autoAt) {
      enterScene(state.sceneIndex + 1, false);
    }

    if (state.transK < 1) {
      state.transK = Math.min(1, state.transK + dt / state.transDur);
    }
    const colorK = dt > 0 ? damp(1.55, dt) : 1;
    lerpEnv(env, envTarget, colorK, env);

    const harborTarget = scene.id === "malacca" || scene.id === "calicut" ? 1 : 0;
    const astroTarget = scene.id === "qianxing" ? 1 : 0;
    state.harborVis = lerp(state.harborVis, harborTarget, dt > 0 ? damp(2.4, dt) : 1);
    state.astrolabeVis = lerp(state.astrolabeVis, astroTarget, dt > 0 ? damp(2.6, dt) : 1);
    if (scene.id === "voyage-map") {
      state.routeProgress = clamp(0.42 + smoothstep(0, 8, state.t) * 0.58, 0, 1);
    } else if (scene.id === "chart-intro") {
      state.routeProgress = clamp(0.18 + smoothstep(0, 12, state.t) * 0.38, 0, 0.56);
    } else {
      state.routeProgress = clamp((state.sceneIndex + state.transK) / (SCENES.length - 1), 0, 1);
    }

    scene.update?.(state.t, dt, context);
    applyFleet(dt);
    world.updateLighting?.(filmTime, env);
    world.updateFleet(filmTime, env.swell, env.chop, env.chartMode);
    world.updateMap(filmTime, env.chartMode, state.routeProgress);
    world.updateHarbor(filmTime, state.harborVis);
    world.updateAstrolabe(filmTime, state.astrolabeVis, state.starFingers);

    if (scene.id === "monsoon" && state.t >= nextBolt) {
      nextBolt += 5.6 + (state.sceneIndex % 3) * 0.4;
      audio.thunder(0.72);
      context.triggerFlash(0.86);
      context.addShake(0.52);
    }

    updateCamera();
    updateSubtitle();
    updateLabels();
    audio.tick(dt);
    render.applyEnv(env, filmTime);
    state.fade = scene.id === "epilogue" ? smoothstep(8, 22, state.t) * 0.16 : state.fade * Math.exp(-5 * dt);
    hud.setFade(state.fade);
    hud.setFlash(state.flash * 0.92);
    render.render(filmTime, dt, env, state.fade, state.flash);
    state.flash *= Math.exp(-6.2 * dt);
    state.shake *= Math.exp(-4.1 * dt);
  };

  const frame = (now: number): void => {
    if (!running) return;
    const dt = lastNow === 0 ? 0.016 : (now - lastNow) / 1000;
    lastNow = now;
    update(dt);
    raf = requestAnimationFrame(frame);
  };

  const start = (): void => {
    if (running) return;
    running = true;
    lastNow = 0;
    raf = requestAnimationFrame(frame);
  };

  const stop = (): void => {
    running = false;
    cancelAnimationFrame(raf);
    raf = 0;
  };

  const info = (): VoyageInfo => ({
    sceneIndex: state.sceneIndex,
    sceneId: scene.id,
    sceneCount: SCENES.length,
    era: scene.era,
    year: scene.year,
    beatIndex: state.beatIndex,
    beatCount: scene.beats.length,
    time: state.t,
    lang,
    paused: !state.live,
    running,
  });

  const onKey = (event: KeyboardEvent): void => {
    const tag = (event.target as HTMLElement | null)?.tagName;
    if (tag === "INPUT" && event.code !== "Space") return;
    if (event.code === "ArrowRight" || event.code === "PageDown") {
      event.preventDefault();
      ensureAudio();
      next();
    } else if (event.code === "ArrowLeft" || event.code === "PageUp") {
      event.preventDefault();
      ensureAudio();
      previous();
    } else if (event.code === "Space") {
      event.preventDefault();
      ensureAudio();
      toggleAuto();
    } else if (event.code === "KeyM") {
      toggleMute();
    } else if (event.code === "KeyF") {
      toggleFullscreen();
    } else if (event.code === "Home") {
      go(0);
    }
  };

  const onPointerDown = (event: PointerEvent): void => {
    ensureAudio();
    dragX = event.clientX;
    dragY = event.clientY;
    dragged = false;
    state.orbitDown = true;
    state.idle = 0;
    canvas.setPointerCapture?.(event.pointerId);
  };

  const onPointerMove = (event: PointerEvent): void => {
    if (!state.orbitDown) return;
    const dx = event.clientX - dragX;
    const dy = event.clientY - dragY;
    if (Math.abs(dx) + Math.abs(dy) > 3) dragged = true;
    dragX = event.clientX;
    dragY = event.clientY;
    state.orbitYaw -= dx * 0.006;
    state.orbitPitch = clamp(state.orbitPitch + dy * 0.004, -0.22, 0.78);
    state.idle = 0;
  };

  const onPointerUp = (event: PointerEvent): void => {
    if (!state.orbitDown) return;
    state.orbitDown = false;
    canvas.releasePointerCapture?.(event.pointerId);
    if (!dragged) toggleAuto();
  };

  const onVisibility = (): void => audio.suspend(document.hidden);

  canvas.style.touchAction = "none";
  window.addEventListener("keydown", onKey, { signal: events.signal });
  canvas.addEventListener("pointerdown", onPointerDown, { signal: events.signal });
  canvas.addEventListener("pointermove", onPointerMove, { signal: events.signal });
  canvas.addEventListener("pointerup", onPointerUp, { signal: events.signal });
  canvas.addEventListener("pointercancel", onPointerUp, { signal: events.signal });
  document.addEventListener("visibilitychange", onVisibility, { signal: events.signal });

  enterScene(0, true);
  update(0);

  const debug: VoyageDebugHandle = Object.freeze({
    go(index: number) {
      enterScene(index, true);
      update(0);
      return info();
    },
    info,
    next() {
      enterScene(state.sceneIndex + 1, true);
      update(0);
      return info();
    },
    previous() {
      enterScene(state.sceneIndex - 1, true);
      update(0);
      return info();
    },
  });
  window.__voyage = debug;
  start();

  return {
    state,
    ctx: context,
    context,
    hud,
    start,
    stop,
    update,
    go,
    next,
    previous,
    info,
    destroy() {
      stop();
      events.abort();
      hud.destroy();
      if (window.__voyage === debug) delete window.__voyage;
    },
  };
}
