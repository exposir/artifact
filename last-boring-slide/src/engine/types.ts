/**
 * [INPUT]: 依赖 three 的渲染器、场景、相机、纹理与材质类型。
 * [OUTPUT]: 提供 ManagedRenderTarget、BeatDef、SceneState、SceneContext、SceneInstance、SceneDef、TransitionDef、TransitionInstance、GfxContext、AudioEngine、DeckAPI 及配套边界类型。
 * [POS]: engine 的公共类型底座。bootstrap、deck、gfx、text、view 与 shared 模块共同依赖此文件定义模块边界。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */

import type * as THREE from "three";

export type ColorInput = string | number;
export type Point2 = [number, number];
export type Point3 = [number, number, number];
export type RGB = [number, number, number];
export type EasingFunction = (t: number) => number;
export type EventHandler = (payload?: any) => void;
export type AssetMap = Record<string, string>;

export interface Uniform<T = any> {
  value: T;
}

export type UniformMap = Record<string, Uniform>;
export type UniformInput = Record<string, any>;

export interface ManagedRenderTarget extends THREE.WebGLRenderTarget {
  _scale?: number;
  _fixed?: boolean;
  _owner?: string | null;
  _parked?: boolean;
}

export interface RenderTargetOptions {
  scale?: number;
  w?: number;
  h?: number;
  samples?: number;
  depth?: boolean;
  depthTexture?: boolean;
  type?: THREE.TextureDataType;
  filter?: THREE.MinificationTextureFilter;
  wrap?: THREE.Wrapping;
  mips?: boolean;
  count?: number;
}

export interface PassOptions {
  blending?: THREE.Blending;
  defines?: Record<string, string | number>;
  transparent?: boolean;
}

export interface GfxPass {
  u: UniformMap;
  material: THREE.RawShaderMaterial;
  render(target?: ManagedRenderTarget | null, clear?: boolean): void;
  dispose(): void;
}

export interface DrawOptions {
  clear?: boolean;
  color?: ColorInput | THREE.Color | null;
  alpha?: number;
}

export interface PostOptions {
  exposure?: number;
  bloom?: number;
  threshold?: number;
  radius?: number;
  tone?: "agx" | "aces" | "none" | string;
  contrast?: number;
  saturation?: number;
  vignette?: number;
  grain?: number;
  ca?: number;
  halation?: number;
  lift?: Point3;
  gain?: Point3;
  fade?: number;
  fadeColor?: Point3;
  time?: number;
}

export interface GfxContext {
  THREE: typeof THREE;
  r: THREE.WebGLRenderer;
  gl: WebGL2RenderingContext;
  W: number;
  H: number;
  aspect: number;
  q: number;
  owner: unknown;
  target(options?: RenderTargetOptions): ManagedRenderTarget;
  free(target: ManagedRenderTarget): void;
  park(owner: unknown, parked: boolean): void;
  resize(w: number, h: number, drawW?: number, drawH?: number): void;
  pass(fragmentShader: string, uniforms?: UniformInput, options?: PassOptions): GfxPass;
  draw(scene: THREE.Scene, camera: THREE.Camera, target: ManagedRenderTarget | null, options?: DrawOptions): void;
  copy(source: ManagedRenderTarget | THREE.Texture, target: ManagedRenderTarget): void;
  time(fn: () => void, iterations?: number): number;
  post(source: ManagedRenderTarget, target: ManagedRenderTarget, options?: PostOptions): void;
  present(source: ManagedRenderTarget, time?: number, black?: number): void;
}

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface ViewContext {
  x0: number;
  y0: number;
  w: number;
  h: number;
  x1: number;
  y1: number;
  scale: number;
  cam: THREE.OrthographicCamera;
  ppu: number;
  resize(width: number, height: number): void;
  toClip(x: number, y: number): Point2;
  fromClip(x: number, y: number): Point2;
}

export interface MouseState {
  x: number;
  y: number;
  tx: number;
  ty: number;
  px: number;
  py: number;
  down: boolean;
}

export interface BeatDef {
  dur: number;
  hold?: number;
  delay?: number;
  page?: string | number;
}

export interface HudDef {
  color?: string | ((state: SceneState) => string);
  font?: string | ((state: SceneState) => string);
  alpha?: number;
}

export interface SceneState {
  t: number;
  dt: number;
  beat: number;
  p: number[];
  _since: number[];
  n: number;
  enter: number;
  exit: number;
  dir: number;
  mouse: MouseState;
  view: ViewContext;
  q: number;
  at(beat: number): number;
  k(beat: number, from: number, to: number, easing?: EasingFunction): number;
  since(beat: number): number;
}

export interface TextOptions {
  x?: number;
  y?: number;
  size?: number;
  font?: string;
  color?: string;
  align?: "left" | "center" | "right" | string;
  valign?: "top" | "middle" | "bottom" | "base" | string;
  leading?: number;
  tracking?: number;
  maxWidth?: number;
  raster?: number;
}

export interface TextRun {
  t: string;
  size?: number;
  font?: string;
  color?: string;
}

export type TextInput = string | TextRun[];

export interface TextGlyph {
  ch: string;
  n: number;
  ci: number;
  line: number;
  j: number;
  word: number;
  x: number;
  y: number;
  w: number;
  size: number;
  font: string;
  color: RGB;
  alphaC: number;
  top: number;
  bot: number;
  cx: number;
  cy: number;
  rect?: number[];
  uv?: number[];
  _w?: number;
}

export interface TextLine {
  x: number;
  y: number;
  w: number;
  h: number;
  base: number;
}

export interface GlyphFrame {
  dx: number;
  dy: number;
  scale: number;
  sx: number;
  sy: number;
  rot: number;
  alpha: number;
  blur: number;
  clip: number;
  skew: number;
  r: number;
  g: number;
  b: number;
}

export type GlyphAnimator = (glyph: TextGlyph, frame: GlyphFrame, block: TextBlock) => void;

export interface ShowOptions {
  style?: "rise" | "blur" | "type" | "fade" | "scatter" | "track" | "drop" | string;
  q?: number;
  stagger?: number;
  by?: "glyph" | "word" | "line" | string;
  seed?: number;
}

export interface TextBlock {
  o: TextOptions & {
    x: number;
    y: number;
    size: number;
    font: string;
    color: string;
    align: string;
    valign: string;
    leading: number;
    tracking: number;
    maxWidth: number;
    raster: number;
  };
  alpha: number;
  x: number;
  y: number;
  scale: number;
  rotation: number;
  max: number;
  _ppu: number;
  text: TextInput | null;
  height: number;
  width: number;
  n: number;
  words: number;
  glyphs: TextGlyph[];
  lines: TextLine[];
  box: Rect;
  buf: THREE.InstancedInterleavedBuffer;
  mat: THREE.RawShaderMaterial;
  canvas: HTMLCanvasElement;
  tex: THREE.CanvasTexture;
  mesh: THREE.Mesh;
  _fn?: GlyphAnimator;
  set(text: TextInput): this;
  style(style: TextOptions): this;
  animate(fn?: GlyphAnimator): this;
  show(start: number, options?: ShowOptions): this;
  in3D(scale?: number, options?: { gain?: number; depthTest?: boolean }): THREE.Group;
  dispose(): void;
}

export interface TextBlockConstructor {
  new (text: TextInput, options?: TextOptions): TextBlock;
}

export interface TextEngine {
  TextBlock: TextBlockConstructor;
  block(text: TextInput, options?: TextOptions): TextBlock;
  blocks: Set<TextBlock>;
  refresh(): void;
}

export interface SelectBoxOptions {
  color?: ColorInput;
  handle?: number;
  line?: number;
  knob?: boolean;
  glow?: number;
  fill?: number;
}

export interface SelectBox {
  mat: THREE.RawShaderMaterial;
  mesh: THREE.Mesh;
  base: { handle: number; line: number };
  set(x: number, y: number, w: number, h: number, rotation?: number): SelectBox;
  alpha(alpha: number): SelectBox;
  size(scale: number): SelectBox;
  color(color: ColorInput): SelectBox;
  glow(value: number): SelectBox;
  fill(value: number): SelectBox;
  knob(enabled: boolean): SelectBox;
  dash(value: number, time?: number): SelectBox;
  appear(progress: number): SelectBox;
  around(block: TextBlock, padding?: number): SelectBox;
}

export interface SelectBoxConstructor {
  new (options?: SelectBoxOptions): SelectBox;
}

export interface OverlayChild {
  mesh?: THREE.Object3D;
}

export interface Overlay {
  gfx: GfxContext;
  view: ViewContext;
  scene: THREE.Scene;
  add(...children: OverlayChild[]): OverlayChild;
  render(target: ManagedRenderTarget): void;
}

export interface OverlayConstructor {
  new (gfx: GfxContext, view: ViewContext): Overlay;
}

export interface SfxOptions {
  gain?: number;
  pitch?: number;
  pan?: number;
}

export interface AudioEngine {
  quiet: boolean;
  unlock(): void;
  mute(value?: boolean): void;
  emit(event: string, payload?: Record<string, any>): void;
  hit(name: string, options?: SfxOptions): void;
  param(name: string, value: number): void;
  update(dt: number, info?: { scene?: string; beat?: number }): void;
}

export type AudioFactory = () => AudioEngine;

export interface SceneContext {
  THREE: typeof THREE;
  gfx: GfxContext;
  view: ViewContext;
  type: TextEngine;
  audio: AudioEngine;
  mouse: MouseState;
  SelectBox: SelectBoxConstructor;
  rectOf(points: THREE.Vector3[], camera: THREE.Camera, view: ViewContext): Rect;
  SELECT: ColorInput;
  headless: boolean;
  assets: AssetMap;
  overlay(): Overlay;
  text(text: TextInput, options?: TextOptions): TextBlock;
  sfx(name: string, options?: SfxOptions): void;
  asset(name: string): string;
  snapshots: Record<string, ManagedRenderTarget>;
  deck: DeckAPI | null;
}

export interface PortalShape {
  c: Point2[] | number[][];
  a: number;
  shade?: number;
}

export interface ScenePortal {
  in?(state: SceneState): PortalShape;
  out?(state: SceneState): PortalShape;
}

export interface SceneInstance {
  init?(): void | Promise<void>;
  enter?(state: SceneState): void;
  exit?(state: SceneState): void;
  update(state: SceneState): void;
  render(target: ManagedRenderTarget, state: SceneState): void;
  pointer?(phase: "move" | "down" | "up", x: number, y: number, state: SceneState): boolean | void;
  page?(state: SceneState): string | number;
  resize?(): void;
  portal?: ScenePortal;
}

export interface SceneDef {
  id: string;
  title: string;
  enterWith?: string;
  hud?: HudDef;
  beats: BeatDef[];
  notes?: string[];
  create(context: SceneContext): SceneInstance;
}

export interface TransitionFrame {
  A: ManagedRenderTarget;
  B: ManagedRenderTarget;
  p: number;
  out: ManagedRenderTarget;
  a: DeckSceneRuntime;
  b: DeckSceneRuntime;
  sa: SceneState;
  sb: SceneState;
  time: number;
}

export interface TransitionInstance {
  start?(): void;
  render(frame: TransitionFrame): void;
  [key: string]: unknown;
}

export interface TransitionDef {
  dur: number;
  create(context: SceneContext): TransitionInstance;
}

export interface DeckSceneRuntime {
  def: SceneDef;
  i: number;
  inst: SceneInstance | null;
  ready: boolean;
  s: SceneState;
  parked?: boolean;
  _warm?: boolean;
  _init?: Promise<void | undefined>;
  init(): Promise<void | undefined>;
  park(parked: boolean): void;
  reset(beat?: number, completed?: boolean): void;
  step(dt: number): void;
  render(target: ManagedRenderTarget): void;
}

export interface TransitionRuntime {
  def: TransitionDef;
  inst: TransitionInstance | null;
  parked?: boolean;
}

export interface ActiveTransition {
  from: number;
  to: number;
  T: TransitionRuntime;
  name: string;
  p: number;
  t: number;
  dur: number;
  speed: number;
  reverse: boolean;
  linked: boolean;
}

export interface GoOptions {
  with?: string;
  reverse?: boolean;
  beat?: number;
}

export interface DeckInfo {
  scene: string;
  index: number;
  beat: number;
  title: string;
  notes: string;
}

export interface DeckTestAPI {
  resize(): void;
  draw(): void;
  seek(
    scene: string,
    beat: number,
    time: number,
    mouse?: { mx?: number; my?: number },
  ): Promise<void>;
  trans(scene: string, progress: number): Promise<void>;
  perf(scene: string, frames?: number): number;
}

export interface DeckAPI {
  ctx: SceneContext;
  gfx: GfxContext;
  view: ViewContext;
  type: TextEngine;
  audio: AudioEngine;
  R: DeckSceneRuntime[];
  scenes: SceneDef[];
  readonly cur: number;
  readonly trans: ActiveTransition | null;
  readonly auto: boolean;
  readonly muted: boolean;
  on(event: string, handler: EventHandler): DeckAPI;
  advance(): void;
  back(): void;
  go(index: number, options?: GoOptions): Promise<void>;
  jump(target: number | string, beat?: number): void;
  setAuto(enabled: boolean): void;
  toggleBlack(): void;
  mute(value?: boolean): void;
  info(): DeckInfo;
  warmAll(progress?: (value: number) => void): Promise<void>;
  start(scene: string, beat?: number): Promise<void>;
  test: DeckTestAPI;
}

export interface DeckOptions {
  canvas: HTMLCanvasElement;
  scenes: SceneDef[];
  transitions: Record<string, TransitionDef>;
  headless?: boolean;
  qs?: URLSearchParams;
  makeAudio?: AudioFactory | null;
}

export interface BootstrapOptions {
  createDeck: (options: DeckOptions) => Promise<DeckAPI>;
  transitions: Record<string, TransitionDef>;
  scenes: SceneDef[];
  makeAudio?: AudioFactory | null;
  headless?: boolean;
}

declare global {
  interface Window {
    __ASSETS?: AssetMap;
    __FONTS?: Record<string, string>;
    __deck?: DeckAPI;
    __fdiv?: number;
    ready?: boolean;
    webkitAudioContext?: typeof AudioContext;
  }
}
