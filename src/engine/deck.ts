import * as THREE from "three";
import { Gfx } from "./gfx";
import { View } from "./view";
import { TextFactory, type FontRole, GpuText } from "./text";
import { createAudioEngine, type AudioEngine } from "./audio";
import { clamp } from "./math";
import type {
  DeckInfo,
  SceneContext,
  SceneDef,
  SceneInstance,
  SceneState,
  TransitionDef,
  TransitionInstance
} from "./types";

interface SceneSlot {
  def: SceneDef;
  inst: SceneInstance | null;
  state: SceneState;
  thumbDataUrl: string | null;
}

interface ActiveTransition {
  from: number;
  to: number;
  name: string;
  inst: TransitionInstance;
  dur: number;
  t: number;
  p: number;
  reverse: boolean;
}

export class Deck {
  readonly gfx: Gfx;
  readonly view: View;
  readonly text: TextFactory;
  readonly audio: AudioEngine;
  readonly scenes: SceneDef[];

  private readonly slots: SceneSlot[];
  private readonly transDefs: Record<string, TransitionDef>;
  private readonly transCache = new Map<string, TransitionInstance>();
  private readonly snapshots: Record<string, THREE.WebGLRenderTarget> = {};
  private readonly listeners = new Map<string, Set<() => void>>();

  private readonly rtA: THREE.WebGLRenderTarget;
  private readonly rtB: THREE.WebGLRenderTarget;
  private readonly hudText: GpuText;

  private active = -1;
  private trans: ActiveTransition | null = null;
  private pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  private autoplay = false;
  private holdTimer = 0;
  private lastTs = 0;
  private running = false;

  constructor(opts: {
    canvas: HTMLCanvasElement;
    scenes: SceneDef[];
    transitions: Record<string, TransitionDef>;
  }) {
    this.gfx = new Gfx(opts.canvas);
    this.view = new View();
    this.text = new TextFactory(this.gfx, this.view);
    this.audio = createAudioEngine();
    this.scenes = opts.scenes;
    this.transDefs = opts.transitions;

    this.rtA = this.gfx.target({ scale: 1, type: THREE.HalfFloatType });
    this.rtB = this.gfx.target({ scale: 1, type: THREE.HalfFloatType });
    this.hudText = this.text.create("1", {
      x: 1858,
      y: 1018,
      size: 28,
      font: "monoMed",
      color: "#6b7280",
      align: "right",
      valign: "top"
    });

    this.slots = opts.scenes.map((def) => ({
      def,
      inst: null,
      thumbDataUrl: null,
      state: this.makeState(def)
    }));

    this.bindInput(opts.canvas);
    this.resize();
    window.addEventListener("resize", () => this.resize());
  }

  private makeState(def: SceneDef): SceneState {
    const n = def.beats.length;
    return {
      t: 0,
      dt: 0,
      beat: 0,
      n,
      p: new Array(n).fill(0),
      since: new Array(n).fill(0),
      enter: 1,
      exit: 0,
      pointer: { x: 0, y: 0 }
    };
  }

  private bindInput(canvas: HTMLCanvasElement): void {
    window.addEventListener("pointermove", (e) => {
      this.pointer.tx = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      this.pointer.ty = -((e.clientY / Math.max(1, window.innerHeight)) * 2 - 1);
    });
    canvas.addEventListener("click", () => {
      this.audio.unlock();
      this.next();
    });
    canvas.addEventListener("contextmenu", (e) => {
      e.preventDefault();
      this.audio.unlock();
      this.back();
    });
  }

  resize(): void {
    const w = window.innerWidth || 1280;
    const h = window.innerHeight || 720;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.gfx.resize(w * dpr, h * dpr);
    this.view.resize(this.gfx.W, this.gfx.H);
  }

  on(event: string, fn: () => void): void {
    if (!this.listeners.has(event)) this.listeners.set(event, new Set());
    this.listeners.get(event)!.add(fn);
  }

  private emit(event: string): void {
    this.listeners.get(event)?.forEach((fn) => fn());
  }

  private async ensureScene(index: number): Promise<SceneSlot> {
    const slot = this.slots[index];
    if (!slot.inst) {
      this.gfx.owner = slot.def.id;
      const ctx: SceneContext = {
        gfx: this.gfx,
        view: this.view,
        text: this.text,
        audio: this.audio,
        snapshots: this.snapshots
      };
      slot.inst = await slot.def.create(ctx);
      this.gfx.owner = null;
    }
    this.gfx.park(slot.def.id, false);
    return slot;
  }

  private getTransition(name: string): { def: TransitionDef; inst: TransitionInstance } {
    const def = this.transDefs[name] ?? this.transDefs.fade;
    let inst = this.transCache.get(name);
    if (!inst) {
      this.gfx.owner = "__trans:" + name;
      inst = def.create({
        gfx: this.gfx,
        view: this.view,
        text: this.text,
        audio: this.audio,
        snapshots: this.snapshots
      });
      this.gfx.owner = null;
      this.transCache.set(name, inst);
    }
    return { def, inst };
  }

  private parkFarScenes(): void {
    this.slots.forEach((slot, idx) => {
      if (!slot.inst) return;
      const far = Math.abs(idx - this.active) > 1;
      this.gfx.park(slot.def.id, far);
    });
  }

  private captureSnapshot(index: number): void {
    const slot = this.slots[index];
    if (!slot?.inst) return;
    let snap = this.snapshots[slot.def.id];
    if (!snap) {
      snap = this.gfx.target({ w: 640, h: 360, type: THREE.UnsignedByteType });
      this.snapshots[slot.def.id] = snap;
    }
    slot.inst.render(slot.state, this.rtA);
    this.gfx.copy(this.rtA, snap);
  }

  /** Render a live thumbnail data URL for the Overview grid */
  async renderThumbnail(index: number): Promise<string> {
    const slot = await this.ensureScene(index);
    if (slot.thumbDataUrl) return slot.thumbDataUrl;

    // Render into an offscreen 320x180 target and read pixels once
    const prevBeat = slot.state.beat;
    const prevP = [...slot.state.p];
    const prevT = slot.state.t;

    // Showcase a rich mid-to-late beat in overview
    const previewBeat = Math.min(slot.def.beats.length - 1, Math.max(0, slot.def.beats.length - 2));
    slot.state.beat = previewBeat;
    slot.state.t = 4.5;
    for (let i = 0; i < slot.state.n; i++) {
      slot.state.p[i] = i <= previewBeat ? 1 : 0;
      slot.state.since[i] = i <= previewBeat ? 4 : 0;
    }
    slot.inst!.step?.(slot.state);

    const w = 320;
    const h = 180;
    const rt = new THREE.WebGLRenderTarget(w, h, { type: THREE.UnsignedByteType });
    slot.inst!.render(slot.state, rt);
    const buf = new Uint8Array(w * h * 4);
    this.gfx.renderer.readRenderTargetPixels(rt, 0, 0, w, h, buf);
    rt.dispose();

    // Restore live state
    slot.state.beat = prevBeat;
    slot.state.p = prevP;
    slot.state.t = prevT;

    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const ctx = c.getContext("2d")!;
    const img = ctx.createImageData(w, h);
    // Flip Y from WebGL bottom-up to Canvas top-down
    for (let y = 0; y < h; y++) {
      const srcOff = (h - 1 - y) * w * 4;
      const dstOff = y * w * 4;
      img.data.set(buf.subarray(srcOff, srcOff + w * 4), dstOff);
    }
    ctx.putImageData(img, 0, 0);
    slot.thumbDataUrl = c.toDataURL("image/jpeg", 0.82);
    return slot.thumbDataUrl;
  }

  async start(sceneId?: string, beat = 0): Promise<void> {
    const idx = Math.max(0, sceneId ? this.scenes.findIndex((s) => s.id === sceneId) : 0);
    await this.jumpIndex(idx, beat, false);
    if (!this.running) {
      this.running = true;
      this.lastTs = performance.now();
      requestAnimationFrame(this.loop);
    }
  }

  async jump(sceneId: string, beat = 0): Promise<void> {
    const idx = this.scenes.findIndex((s) => s.id === sceneId);
    if (idx < 0) return;
    await this.jumpIndex(idx, beat, false);
  }

  async jumpIndex(idx: number, beat = 0, withTransition = false): Promise<void> {
    const clampedIdx = clamp(idx, 0, this.scenes.length - 1);
    const slot = await this.ensureScene(clampedIdx);
    const clampedBeat = clamp(beat, 0, slot.def.beats.length - 1);

    if (this.active >= 0 && this.active !== clampedIdx) {
      this.captureSnapshot(this.active);
      this.slots[this.active].inst?.exit?.(this.slots[this.active].state);
    }

    if (withTransition && this.active >= 0 && this.active !== clampedIdx) {
      const reverse = clampedIdx < this.active;
      const tName = reverse
        ? this.slots[this.active].def.enterWith || "fade"
        : slot.def.enterWith || "fade";
      const { def: tDef, inst: tInst } = this.getTransition(tName);
      this.resetSlot(slot, clampedBeat);
      slot.inst!.enter?.(slot.state);
      tInst.start?.();
      this.trans = {
        from: this.active,
        to: clampedIdx,
        name: tName,
        inst: tInst,
        dur: tDef.dur,
        t: 0,
        p: 0,
        reverse
      };
      this.audio.transition(tName, tDef.dur);
      this.audio.setScene(slot.def.id);
      this.holdTimer = 0;
      this.emit("move");
      return;
    }

    this.trans = null;
    this.resetSlot(slot, clampedBeat);
    slot.inst!.enter?.(slot.state);
    this.active = clampedIdx;
    this.holdTimer = 0;
    this.audio.setScene(slot.def.id);
    this.parkFarScenes();
    // Pre-warm neighbor silently
    if (clampedIdx + 1 < this.scenes.length) {
      void this.ensureScene(clampedIdx + 1);
    }
    this.emit("move");
  }

  private resetSlot(slot: SceneSlot, targetBeat: number): void {
    const s = slot.state;
    s.t = 0;
    s.beat = targetBeat;
    s.enter = 1;
    s.exit = 0;
    for (let i = 0; i < s.n; i++) {
      s.p[i] = i < targetBeat ? 1 : 0;
      s.since[i] = i < targetBeat ? 10 : 0;
    }
  }

  next(): void {
    if (this.trans) {
      this.finishTransition();
      return;
    }
    const slot = this.slots[this.active];
    if (!slot) return;
    if (slot.state.beat + 1 < slot.def.beats.length) {
      // Snap current beat to 1 and advance
      slot.state.p[slot.state.beat] = 1;
      slot.state.beat += 1;
      slot.state.p[slot.state.beat] = 0;
      slot.state.since[slot.state.beat] = 0;
      this.holdTimer = 0;
      this.audio.hit("click");
      this.emit("move");
    } else if (this.active + 1 < this.scenes.length) {
      void this.jumpIndex(this.active + 1, 0, true);
    }
  }

  back(): void {
    if (this.trans) {
      this.trans = null;
      this.emit("move");
      return;
    }
    const slot = this.slots[this.active];
    if (!slot) return;
    if (slot.state.beat > 0) {
      slot.state.p[slot.state.beat] = 0;
      slot.state.beat -= 1;
      slot.state.p[slot.state.beat] = 1;
      this.holdTimer = 0;
      this.audio.hit("click");
      this.emit("move");
    } else if (this.active > 0) {
      const prevLastBeat = this.slots[this.active - 1].def.beats.length - 1;
      void this.jumpIndex(this.active - 1, prevLastBeat, true);
    }
  }

  toggleAutoplay(): boolean {
    this.autoplay = !this.autoplay;
    this.holdTimer = 0;
    this.emit("autoplay");
    return this.autoplay;
  }

  toggleMute(): boolean {
    const m = this.audio.toggleMute();
    this.emit("mute");
    return m;
  }

  info(): DeckInfo {
    const idx = this.trans ? this.trans.to : Math.max(0, this.active);
    const slot = this.slots[idx];
    const beat = slot.state.beat;
    const page = slot.inst?.page?.(slot.state) ?? slot.def.beats[beat]?.page ?? String(idx + 1);
    return {
      index: idx,
      scene: slot.def.id,
      title: slot.def.title,
      beat,
      beats: slot.def.beats.length,
      note: slot.def.notes[beat] ?? slot.def.notes[0] ?? "",
      page,
      autoplay: this.autoplay,
      muted: this.audio.muted,
      transitioning: this.trans !== null
    };
  }

  private finishTransition(): void {
    if (!this.trans) return;
    const { from, to } = this.trans;
    this.slots[from].state.exit = 0;
    this.slots[to].state.enter = 1;
    this.active = to;
    this.trans = null;
    this.parkFarScenes();
    if (to + 1 < this.scenes.length) {
      void this.ensureScene(to + 1);
    }
    this.emit("move");
  }

  private stepSlot(slot: SceneSlot, dt: number): void {
    const s = slot.state;
    s.dt = dt;
    s.t += dt;
    s.pointer.x = this.pointer.x;
    s.pointer.y = this.pointer.y;

    const b = s.beat;
    const bDef = slot.def.beats[b];
    const dur = Math.max(0.05, bDef?.dur ?? 1.5);
    s.since[b] += dt;
    const delay = bDef?.delay ?? 0;
    if (s.since[b] >= delay) {
      s.p[b] = clamp(s.p[b] + dt / dur, 0, 1);
    }
    for (let i = 0; i < b; i++) {
      s.p[i] = 1;
      s.since[i] += dt;
    }
    slot.inst?.step?.(s);
  }

  private renderHud(slot: SceneSlot): void {
    const hud = slot.def.hud;
    const beatDef = slot.def.beats[slot.state.beat];
    const pageStr = slot.inst?.page?.(slot.state) ?? beatDef?.page ?? "";
    if (!pageStr) return;

    const col =
      typeof hud?.color === "function"
        ? hud.color(slot.state)
        : (hud?.color ?? "#6b7280");
    this.hudText.opts.font = (hud?.font as FontRole) ?? "monoMed";
    this.hudText.set(pageStr);
    this.hudText.setColor(col);
    this.hudText.alpha = hud?.alpha ?? 0.85;
    this.text.renderLayer([this.hudText], null);
  }

  private readonly loop = (ts: number): void => {
    requestAnimationFrame(this.loop);
    const dt = clamp((ts - this.lastTs) / 1000, 0, 0.05);
    this.lastTs = ts;

    // Smooth pointer parallax
    const k = 1 - Math.exp(-6 * dt);
    this.pointer.x += (this.pointer.tx - this.pointer.x) * k;
    this.pointer.y += (this.pointer.ty - this.pointer.y) * k;

    if (this.trans) {
      this.trans.t += dt;
      this.trans.p = clamp(this.trans.t / Math.max(0.05, this.trans.dur), 0, 1);
      const fromSlot = this.slots[this.trans.from];
      const toSlot = this.slots[this.trans.to];
      fromSlot.state.exit = this.trans.p;
      toSlot.state.enter = this.trans.p;
      this.stepSlot(fromSlot, dt);
      this.stepSlot(toSlot, dt);

      const lead = this.trans.reverse ? toSlot : fromSlot;
      const follow = this.trans.reverse ? fromSlot : toSlot;
      lead.inst!.render(lead.state, this.rtA);
      follow.inst!.render(follow.state, this.rtB);

      const pEff = this.trans.reverse ? 1 - this.trans.p : this.trans.p;
      this.trans.inst.render({
        A: this.rtA,
        B: this.rtB,
        p: pEff,
        out: null,
        from: lead.inst!,
        to: follow.inst!,
        sa: lead.state,
        sb: follow.state,
        reverse: this.trans.reverse
      });

      this.renderHud(this.trans.p > 0.5 ? toSlot : fromSlot);
      if (this.trans.p >= 1) this.finishTransition();
      return;
    }

    const slot = this.slots[this.active];
    if (!slot?.inst) return;
    this.stepSlot(slot, dt);
    slot.inst.render(slot.state, this.rtA);
    this.gfx.copy(this.rtA, null);
    this.renderHud(slot);

    // Autoplay progression
    if (this.autoplay) {
      const bDef = slot.def.beats[slot.state.beat];
      if (slot.state.p[slot.state.beat] >= 1) {
        this.holdTimer += dt;
        const hold = bDef?.hold ?? 3.5;
        if (this.holdTimer >= hold) {
          this.holdTimer = 0;
          if (this.active === this.scenes.length - 1 && slot.state.beat === slot.def.beats.length - 1) {
            this.toggleAutoplay();
          } else {
            this.next();
          }
        }
      }
    }
  };
}
