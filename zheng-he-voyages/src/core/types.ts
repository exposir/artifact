/**
 * [INPUT]: 依赖 three/webgpu 的基础三维数学与渲染类型。
 * [OUTPUT]: 提供跨模块核心契约（EnvPreset、ShipState、CameraPose、SceneDef、AudioSystem、RenderSystem、WorldSystem、FilmContext）。
 * [POS]: core/ 全局数据结构与接口单源，供 core/、world/、audio/、film/ 与 main.ts 共同遵循。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */
import type * as THREE from "three/webgpu";

export type Vec3Tuple = [number, number, number];
export type Lang = "zh" | "en";

export type ShipClass = "treasure" | "horse" | "supply" | "warship";

export interface EnvPreset {
  skyZenith: Vec3Tuple;
  skyHorizon: Vec3Tuple;
  sunDir: Vec3Tuple;
  sunCol: Vec3Tuple;
  sunGlow: number;
  ambCol: Vec3Tuple;
  fogCol: Vec3Tuple;
  fogDensity: number;
  waterDeep: Vec3Tuple;
  waterShallow: Vec3Tuple;
  waterScatter: Vec3Tuple;
  swell: number;
  chop: number;
  foam: number;
  cloud: number;
  stars: number;
  lightning: number;
  lanternGlow: number;
  chartMode: number;
  exposure: number;
  bloomStrength: number;
  bloomThreshold: number;
  vignette: number;
  grain: number;
  rain: number;
  wind: Vec3Tuple;
}

export interface ShipState {
  index: number;
  cls: ShipClass;
  scale: number;
  x: number;
  z: number;
  heading: number;
  y: number;
  pitch: number;
  roll: number;
  sailFill: number;
  lantern: number;
  vis: number;
  seed: number;
  matrix: THREE.Matrix4;
}

export interface ShipTargetPose {
  x: number;
  z: number;
  heading: number;
  sailFill: number;
  lantern: number;
  vis: number;
}

export interface CameraPose {
  pos: THREE.Vector3;
  target: THREE.Vector3;
  fov: number;
  roll: number;
}

export interface BeatDef {
  h: string;
  p: string;
  hEn: string;
  pEn: string;
}

export interface AudioMix {
  wind: number;
  sea: number;
  guzheng: number;
  bells: number;
  xiao: number;
  drum: number;
  thunder: number;
  creak: number;
  harbor: number;
}

export interface SliderConfig {
  id: "starboard" | "formation";
  leftLabel: string;
  rightLabel: string;
  leftLabelEn: string;
  rightLabelEn: string;
  min: number;
  max: number;
  initial: number;
  unit?: string;
}

export interface WorldLabelDef {
  id: string;
  html: string;
  htmlEn: string;
  cls: string;
  anchor: (out: THREE.Vector3, ctx: FilmContext) => boolean;
  ax?: number;
  ay?: number;
}

export interface AudioSystem {
  readonly muted: boolean;
  readonly ready: boolean;
  init(): void;
  setMuted(m: boolean): void;
  suspend(hidden: boolean): void;
  mix(target: AudioMix, dur?: number): void;
  gong(intensity?: number): void;
  bell(pitchStep?: number, vol?: number): void;
  pluckedNote(degree: number, vol?: number): void;
  thunder(intensity?: number): void;
  splash(intensity?: number): void;
  tick(dt: number): void;
}

export interface ParticleEmitter {
  readonly mesh: THREE.Object3D;
  update(renderer: THREE.WebGPURenderer, time: number, dt: number, env: EnvPreset): void;
  burstLanterns(x: number, y: number, z: number, count: number): void;
  burstSpray(x: number, y: number, z: number, count: number): void;
  setStarField(strength: number): void;
}

export interface RenderSystem {
  readonly renderer: THREE.WebGPURenderer;
  readonly scene: THREE.Scene;
  readonly camera: THREE.PerspectiveCamera;
  readonly seaGroup: THREE.Group;
  readonly particles: ParticleEmitter;
  readonly isWebGPU: boolean;
  applyEnv(env: EnvPreset, time: number): void;
  resize(w: number, h: number): void;
  render(time: number, dt: number, env: EnvPreset, fade: number, flash: number): void;
}

export interface WorldSystem {
  readonly ships: ShipState[];
  readonly flagship: ShipState;
  readonly mapGroup: THREE.Group;
  readonly harborGroup: THREE.Group;
  readonly astrolabeGroup: THREE.Group;
  shipPoint(ship: ShipState, lx: number, ly: number, lz: number, out?: THREE.Vector3): THREE.Vector3;
  mapPoint(lon: number, lat: number, out?: THREE.Vector3): THREE.Vector3;
  updateFleet(time: number, swell: number, chop: number, chartMode: number): void;
  updateMap(time: number, chartMode: number, routeProgress: number): void;
  updateHarbor(time: number, visibility: number): void;
  updateAstrolabe(time: number, visibility: number, fingerCount: number): void;
  updateLighting?(time: number, env: EnvPreset): void;
}

export interface FilmState {
  sceneIndex: number;
  beatIndex: number;
  t: number;
  beatT: number;
  transK: number;
  transDur: number;
  live: boolean;
  idle: number;
  autoAt: number;
  sliderVal: number;
  starFingers: number;
  orbitYaw: number;
  orbitPitch: number;
  orbitDown: boolean;
  shake: number;
  flash: number;
  fade: number;
  routeProgress: number;
  harborVis: number;
  astrolabeVis: number;
}

export interface FilmContext {
  readonly render: RenderSystem;
  readonly world: WorldSystem;
  readonly audio: AudioSystem;
  readonly state: FilmState;
  readonly env: EnvPreset;
  readonly lang: Lang;
  setHint(zh: string, en: string): void;
  addShake(amount: number): void;
  triggerFlash(amount: number): void;
}

export interface SceneDef {
  id: string;
  era: string;
  year: string;
  loc: string;
  locEn: string;
  env: string;
  layout: string;
  layoutArg?: number;
  trans: number;
  textAt?: number;
  veil?: boolean;
  orbit?: boolean;
  slider?: SliderConfig;
  hint?: string;
  hintEn?: string;
  mix: AudioMix;
  beats: BeatDef[];
  enter?(ctx: FilmContext): void;
  update?(t: number, dt: number, ctx: FilmContext): void;
  leave?(ctx: FilmContext): void;
  cam(t: number, out: CameraPose, ctx: FilmContext): void;
}
