import type * as THREE from "three";
import type { Gfx } from "./gfx";
import type { View } from "./view";
import type { TextFactory } from "./text";
import type { AudioEngine } from "./audio";

export type Point2 = [number, number];
/** Screen-space UV corners [TL, TR, BR, BL] in [0, 1]^2 */
export type PortalQuad = [Point2, Point2, Point2, Point2];

export interface BeatDef {
  dur: number;
  hold?: number;
  delay?: number;
  page?: string;
}

export interface HudStyle {
  font?: string;
  color?: string | ((s: SceneState) => string);
  alpha?: number;
}

export interface SceneState {
  t: number;
  dt: number;
  beat: number;
  n: number;
  p: number[];
  since: number[];
  enter: number;
  exit: number;
  pointer: { x: number; y: number };
}

export interface SceneContext {
  gfx: Gfx;
  view: View;
  text: TextFactory;
  audio: AudioEngine;
  snapshots: Record<string, THREE.WebGLRenderTarget>;
}

export interface SceneInstance {
  enter?(s: SceneState): void;
  exit?(s: SceneState): void;
  step?(s: SceneState): void;
  render(s: SceneState, out: THREE.WebGLRenderTarget): void;
  portal?(s: SceneState): PortalQuad | null;
  page?(s: SceneState): string;
  dispose?(): void;
}

export interface SceneDef {
  id: string;
  title: string;
  enterWith: string;
  hud?: HudStyle;
  beats: BeatDef[];
  notes: string[];
  create(ctx: SceneContext): SceneInstance | Promise<SceneInstance>;
}

export interface TransitionRenderArgs {
  A: THREE.WebGLRenderTarget;
  B: THREE.WebGLRenderTarget;
  p: number;
  out: THREE.WebGLRenderTarget | null;
  from: SceneInstance;
  to: SceneInstance;
  sa: SceneState;
  sb: SceneState;
  reverse: boolean;
}

export interface TransitionInstance {
  start?(): void;
  render(args: TransitionRenderArgs): void;
  dispose?(): void;
}

export interface TransitionDef {
  dur: number;
  create(ctx: SceneContext): TransitionInstance;
}

export interface DeckInfo {
  index: number;
  scene: string;
  title: string;
  beat: number;
  beats: number;
  note: string;
  page: string;
  autoplay: boolean;
  muted: boolean;
  transitioning: boolean;
}
