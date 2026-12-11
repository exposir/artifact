/**
 * [INPUT]: 依赖 three、math、gfx、fonts、text、view 与 i18n 的场景标题/备注翻译。
 * [OUTPUT]: 提供 A3 与语义别名 createDeck；导出完整 Deck 播放、跳转、转场、预热与测试接口。
 * [POS]: engine 的播放内核。中文模式的标题与备注在此统一对外提供。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */
import * as THREE from "three";
import { Ct, Mr, bt } from "./math";
import { b3 } from "./gfx";
import { M3 } from "./fonts";
import { S3 } from "./text";
import { E3, Gf, T3, _3, q1, t0 } from "./view";
import { txSceneNote, txSceneTitle } from "../i18n/zh-notes";
import type {
  ActiveTransition,
  DeckAPI,
  DeckInfo,
  DeckOptions,
  DeckSceneRuntime,
  EventHandler,
  GoOptions,
  ManagedRenderTarget,
  SceneContext,
  SceneDef,
  SceneInstance,
  SceneState,
  TransitionDef,
  TransitionInstance,
  TransitionRuntime,
} from "./types";

async function A3({
  canvas: i,
  scenes: t,
  transitions: e,
  headless: n = !1,
  qs: o = new URLSearchParams(),
  makeAudio: s = null,
}: DeckOptions): Promise<DeckAPI> {
  await M3();
  let a = b3(i, { headless: n }),
    r = E3(),
    l = 1,
    c = S3(a, () => l),
    u = (s || T3)(),
    f = { x: 0, y: 0, tx: 0, ty: 0, px: 960, py: 540, down: !1 },
    h: SceneContext = {
      THREE: THREE,
      gfx: a,
      view: r,
      type: c,
      audio: u,
      mouse: f,
      SelectBox: t0,
      rectOf: _3,
      SELECT: q1,
      headless: n,
      assets: window.__ASSETS || {},
      overlay: () => new Gf(a, r),
      text: (W, D) => c.block(W, D),
      sfx: (W, D) => {
        u.quiet || u.hit(W, D);
      },
      asset: (W) => (window.__ASSETS && window.__ASSETS[W]) || "assets/" + W,
      snapshots: {},
      deck: null,
    },
    d = a.target({}),
    p = a.target({}),
    x = a.target({});
  class v implements DeckSceneRuntime {
    declare def: SceneDef;
    declare i: number;
    declare inst: SceneInstance | null;
    declare ready: boolean;
    declare s: SceneState;
    declare parked?: boolean;
    declare _init?: Promise<void | undefined>;
    declare _warm?: boolean;

    constructor(D: SceneDef, z: number) {
      ((this.def = D), (this.i = z), (this.inst = null), (this.ready = !1));
      let pt = D.beats.length;
      this.s = {
        t: 0,
        dt: 0,
        beat: 0,
        p: new Array(pt).fill(0),
        _since: new Array(pt).fill(0),
        n: pt,
        enter: 1,
        exit: 0,
        dir: 1,
        mouse: f,
        view: r,
        q: 1,
        at: (ht: number): number => this.s.p[ht] * D.beats[ht].dur,
        k: (ht: number, gt: number, dt: number, Kt = bt.io3): number =>
          Kt(Ct((this.s.p[ht] * D.beats[ht].dur - gt) / Math.max(1e-4, dt - gt))),
        since: (ht: number): number => this.s._since[ht],
      };
    }
    async init(): Promise<void | undefined> {
      if (!this.ready)
        return this._init
          ? this._init
          : ((this._init = (async () => {
              a.owner = this;
              let D;
              try {
                D = this.def.create(h);
                let z = D.init && D.init();
                ((a.owner = null), z && (await z));
              } finally {
                a.owner = null;
              }
              ((this.inst = D), (this.ready = !0));
            })()),
            this._init);
    }
    park(D: boolean): void {
      !this.ready ||
        n ||
        this.parked === D ||
        ((this.parked = D), a.park(this, D), !D && this.inst.resize && this.inst.resize());
    }
    reset(D: number = 0, z: boolean = !1): void {
      let pt = this.s;
      ((pt.t = 0), (pt.beat = D), (pt.enter = 1), (pt.exit = 0));
      for (let ht = 0; ht < pt.n; ht++)
        ((pt.p[ht] = z && ht <= D ? 1 : 0), (pt._since[ht] = z && ht <= D ? 30 : 0));
    }
    step(D: number): void {
      let z = this.s,
        pt = this.def.beats;
      ((z.dt = D), (z.t += D));
      for (let ht = 0; ht < z.n; ht++)
        if (ht <= z.beat) {
          let gt = pt[ht].delay || 0;
          ((z._since[ht] += D),
            z._since[ht] >= gt &&
              (z.p[ht] = Math.min(1, z.p[ht] + (D / pt[ht].dur) * (ht < z.beat ? 3 : 1))));
        } else ((z._since[ht] = 0), (z.p[ht] = Math.max(0, z.p[ht] - (D / pt[ht].dur) * 2.4)));
      this.inst.update(z);
    }
    render(D: ManagedRenderTarget): void {
      this.inst.render(D, this.s);
    }
  }
  let m = t.map((W, D) => new v(W, D)),
    g = -1,
    b: ActiveTransition | null = null,
    y = 0,
    S = 0,
    M = !1,
    w = !1,
    E = 0,
    T = 0,
    _ = 1,
    R = !1,
    L = 0,
    k: Record<string, EventHandler[]> = {},
    P = (W: string, D?: any): void => (k[W] || []).forEach((z) => z(D)),
    C: Record<string, TransitionRuntime> = {};
  for (let W in e) C[W] = { def: e[W], inst: null };
  let A = (W: string): TransitionRuntime => {
      let D = C[W] || C.fade;
      if (!D.inst) {
        a.owner = D;
        try {
          D.inst = D.def.create(h);
        } finally {
          a.owner = null;
        }
      }
      return (D.parked && (a.park(D, !1), (D.parked = !1)), D);
    },
    N = (): void => {
      if (n) return;
      let W = new Set([g, g + 1].map((D) => t[D] && t[D].enterWith));
      for (let D in C)
        D !== "fade" &&
          C[D].inst &&
          !C[D].parked &&
          !W.has(D) &&
          !(b && b.name === D) &&
          (a.park(C[D], !0), (C[D].parked = !0));
    },
    G = new Gf(a, r),
    B = c.block("1", {
      x: 1860,
      y: 1026,
      size: 22,
      font: "arial",
      align: "right",
      valign: "middle",
      color: "#7f7f7f",
    });
  G.add(B);
  let ot = "",
    ut = 1,
    lt = 1;
  function Z(W: DeckSceneRuntime): { txt: string; color: string; font: string; alpha: number } {
    let D = W.def.hud || {},
      z = W.def.beats[W.s.beat];
    return {
      txt: String((W.inst && W.inst.page && W.inst.page(W.s)) ?? z.page ?? ""),
      color: (typeof D.color == "function" ? D.color(W.s) : D.color) || "#ffffff",
      font: (typeof D.font == "function" ? D.font(W.s) : D.font) || "monoMed",
      alpha: D.alpha ?? 0.75,
    };
  }
  let H = "",
    Y = "";
  function q(W: ManagedRenderTarget): void {
    let D = b && b.p > 0.5 ? m[b.to] : m[g];
    if (!D || !D.ready) return;
    let z = Z(D);
    ((z.font !== H || z.color !== Y) &&
      ((H = z.font), (Y = z.color), B.style({ font: z.font, color: z.color })),
      z.txt !== ot && ((ot = z.txt), B.set(z.txt || " "), (ut = z.font === "arial" ? 1 : 0)),
      (B.y !== r.y1 - 54 || B.x !== r.x1 - 60) &&
        ((B.x = (Math.max(r.x1 - 60, 1860) > r.x1 - 20, r.x1 - 60)), (B.y = r.y1 - 54)),
      (ut = n ? 1 : Math.min(1, ut + 0.05)),
      (B.alpha = z.alpha * lt),
      B.animate((pt, ht) => {
        let gt = bt.out4(Ct(ut * 1.6 - pt.n * 0.06));
        ((ht.dy = (1 - gt) * pt.size * 1.1), (ht.clip = 1));
      }),
      G.render(W));
  }
  let st = {
    ctx: h,
    gfx: a,
    view: r,
    type: c,
    audio: u,
    R: m,
    scenes: t,
    get cur() {
      return g;
    },
    get trans() {
      return b;
    },
    get auto() {
      return M;
    },
    get muted() {
      return w;
    },
    on(W: string, D: EventHandler): DeckAPI {
      return ((k[W] = k[W] || []).push(D), st);
    },
    advance(): void {
      if (((L = 0), b)) {
        ((b.speed = 3.5), (L = 1));
        return;
      }
      let W = m[g];
      W.s.beat < W.s.n - 1
        ? (W.s.beat++, (W.s.dir = 1), h.audio.emit("beat", { scene: W.def.id, beat: W.s.beat }), P("move"))
        : g < m.length - 1 && st.go(g + 1, { with: t[g + 1].enterWith || "fade" });
    },
    back(): void {
      if (b) {
        b.speed = 3.5;
        return;
      }
      let W = m[g];
      ((W.s.dir = -1),
        W.s.beat > 0
          ? (W.s.beat--, h.audio.emit("back", {}), P("move"))
          : g > 0 &&
            st.go(g - 1, { with: t[g].enterWith || "fade", reverse: !0, beat: t[g - 1].beats.length - 1 }));
    },
    async go(W: number, { with: D = "fade", reverse: z = !1, beat: pt = 0 }: GoOptions = {}): Promise<void> {
      if (W === g || W < 0 || W >= m.length) return;
      let ht = m[W];
      if ((await ht.init(), ht.park(!1), ht.reset(pt, z), !z && pt))
        for (let dt = 0; dt < pt; dt++) ((ht.s.p[dt] = 1), (ht.s._since[dt] = 30));
      ht.inst.enter && ht.inst.enter(ht.s);
      let gt = A(D);
      if (g < 0) {
        ((g = W), P("move"), V());
        return;
      }
      try {
        nt(g);
      } catch {}
      ((b = {
        from: g,
        to: W,
        T: gt,
        name: D,
        p: 0,
        t: 0,
        dur: gt.def.dur * (z ? 0.55 : 1),
        speed: 1,
        reverse: z,
        linked: D !== "fade",
      }),
        gt.inst.start && gt.inst.start(),
        h.audio.emit("transition", { name: D, from: t[g].id, to: t[W].id, dur: b.dur, reverse: z }),
        P("move"));
    },
    jump(W: number | string, D: number = 0): void {
      let z = typeof W == "number" ? W : t.findIndex((pt) => pt.id === W);
      if (!(z < 0)) {
        if (z === g && !b) {
          m[z].reset(D);
          for (let pt = 0; pt < D; pt++) ((m[z].s.p[pt] = 1), (m[z].s._since[pt] = 30));
          (m[z].inst.enter && m[z].inst.enter(m[z].s), P("move"));
          return;
        }
        (b && ct(), st.go(z, { with: "fade", beat: D }));
      }
    },
    setAuto(W: boolean): void {
      ((M = W), P("auto"));
    },
    toggleBlack(): void {
      S = S ? 0 : 1;
    },
    mute(W?: boolean): void {
      ((w = W ?? !w), u.mute(w), P("mute"));
    },
    info(): DeckInfo {
      let W = m[b ? b.to : g];
      let scene = W.def.id;
      return {
        scene,
        index: W.i,
        beat: W.s.beat,
        title: txSceneTitle(scene, W.def.title),
        notes: txSceneNote(scene, W.s.beat, (W.def.notes || [])[W.s.beat] || ""),
      };
    },
  } as DeckAPI;
  h.deck = st;
  function ct() {
    if (!b) return;
    let { from: W, to: D } = b;
    ((m[W].s.exit = 0),
      (m[D].s.enter = 1),
      m[W].inst.exit && m[W].inst.exit(m[W].s),
      (g = D),
      (b = null),
      P("move"),
      V(),
      L && ((L = 0), st.advance()));
  }
  function V() {
    (m.forEach((D, z) => D.park(Math.abs(z - g) > 1)), N());
    let W = t[g + 1];
    if ((W && C[W.enterWith] && A(W.enterWith), !n))
      for (let D of [1, 2]) {
        let z = m[g + D];
        z && !z._warm && setTimeout(() => ft(z), 300 * D);
      }
  }
  async function ft(W: DeckSceneRuntime): Promise<void> {
    if (!(W._warm || R)) {
      ((W._warm = !0), (u.quiet = !0));
      try {
        (await W.init(), W.park(!1));
        let D = W.s;
        for (let pt = 0; pt < D.n; pt++)
          for (let ht of [!0, !1])
            (W.reset(pt, !0),
              ht && (D.p[pt] = 0.5),
              pt === 0 && ht && W.inst.enter && W.inst.enter(D),
              W.step(1e-4),
              W.render(p));
        let z = A(W.def.enterWith || "fade");
        (W.reset(0), (D.enter = 0.5), W.step(1e-4), z.inst.start && z.inst.start());
        for (let pt of [0.2, 0.5, 0.8])
          z.inst.render({ A: p, B: p, p: pt, out: x, a: W, b: W, sa: D, sb: D, time: 0 });
      } catch (D) {
        console.warn("warm", W.def.id, D && D.message);
      }
      (W.reset(0), (u.quiet = !1));
    }
  }
  st.warmAll = async (W?: (value: number) => void): Promise<void> => {
    Mt();
    let D = g;
    for (let z = 0; z < m.length; z++)
      (await new Promise((pt) => setTimeout(pt, 0)),
        await ft(m[z]),
        a.gl.finish(),
        z > 1 && m[z].park(!0),
        W && W((z + 1) / m.length),
        await new Promise((pt) => requestAnimationFrame(pt)));
  };
  function nt(W: number): void {
    let D = t[W].id,
      z = h.snapshots[D];
    (z || (z = h.snapshots[D] = a.target({ w: 640, h: 360, type: THREE.UnsignedByteType })),
      m[W].render(d),
      a.copy(d, z));
  }
  function Mt(): void {
    let W = i.clientWidth || innerWidth,
      D = i.clientHeight || innerHeight,
      z = Math.min(devicePixelRatio || 1, 2);
    o.get("px") && (z = +o.get("px"));
    let pt = W * z,
      ht = D * z,
      gt = Math.min(1, Math.sqrt((2560 * 1600) / (pt * ht)));
    ((pt = Math.round(pt * gt)),
      (ht = Math.round(ht * gt)),
      r.resize(pt, ht),
      (l = r.ppu = r.scale),
      a.resize(Math.max(2, Math.round(pt * _)), Math.max(2, Math.round(ht * _)), pt, ht),
      (a.q = _),
      c.refresh());
    for (let dt of m) dt.ready && dt.inst.resize && dt.inst.resize();
  }
  function Et(W: number): void {
    E += W;
    let D = Mr(5, W);
    if (((f.x += (f.tx - f.x) * D), (f.y += (f.ty - f.y) * D), (y += (S - y) * Mr(6, W)), b)) {
      ((b.t += W * b.speed), (b.p = Ct(b.t / b.dur)));
      let z = m[b.from],
        pt = m[b.to],
        ht = b.reverse ? 1 - b.p : b.p,
        gt = b.reverse ? pt : z,
        dt = b.reverse ? z : pt;
      ((gt.s.exit = b.linked ? ht : 0),
        (dt.s.enter = b.linked ? ht : 1),
        (z.s.q = pt.s.q = _),
        z.step(W),
        pt.step(W),
        b.p >= 1 && ct());
    } else if (g >= 0) {
      let z = m[g];
      if (((z.s.q = _), z.step(W), M)) {
        let pt = z.def.beats[z.s.beat];
        z.s._since[z.s.beat] > (pt.delay || 0) + pt.dur + (pt.hold ?? 3) &&
          (g === m.length - 1 && z.s.beat === z.s.n - 1 ? st.setAuto(!1) : st.advance());
      }
    }
    u.update(W, { scene: g >= 0 ? t[b ? b.to : g].id : "", beat: g >= 0 ? m[b ? b.to : g].s.beat : 0 });
  }
  function at(): void {
    if (g < 0) return;
    let W = d;
    if (b) {
      let D = m[b.from],
        z = m[b.to],
        pt = b.reverse,
        ht = pt ? z : D,
        gt = pt ? D : z;
      (ht.render(d),
        gt.render(p),
        b.T.inst.render({
          A: d,
          B: p,
          p: pt ? 1 - b.p : b.p,
          out: x,
          a: ht,
          b: gt,
          sa: ht.s,
          sb: gt.s,
          time: E,
        }),
        (W = x));
    } else m[g].render(d);
    (q(W), a.present(W, E, y));
  }
  let rt = 0,
    U = 0,
    j = 0,
    J = [1, 0.84, 0.7, 0.58],
    Pt = [0, 0, 0, 0];
  function $(W: number): void {
    if (n || document.hidden || W > 200) return;
    ((rt = rt * 0.94 + W * 0.06), (U += W), (j = W < 18.5 ? j + W : Math.max(0, j - W * 12)));
    let D = J.indexOf(_);
    rt > 21 && U > 1200
      ? D < J.length - 1 && (Pt[D]++, (_ = J[D + 1]), (U = j = 0), (rt = 14), Mt())
      : D > 0 && j > 5e3 && U > 6e3 && Pt[D - 1] < 3 && !b && ((_ = J[D - 1]), (U = j = 0), Mt());
  }
  function tt(W: number): void {
    if ((requestAnimationFrame(tt), R)) return;
    let D = W - T;
    ((T = W), $(D), Et(Math.min(0.05, Math.max(0, D / 1e3))), at());
  }
  if (!n) {
    addEventListener("resize", Mt);
    let W = (gt: PointerEvent): number[] => {
      let dt = i.getBoundingClientRect(),
        Kt = ((gt.clientX - dt.left) / dt.width) * 2 - 1,
        Ot = 1 - ((gt.clientY - dt.top) / dt.height) * 2;
      return [Kt, Ot, ...r.fromClip(Kt, Ot)];
    };
    addEventListener("pointermove", (gt) => {
      let [dt, Kt, Ot, Ut] = W(gt);
      ((f.tx = dt),
        (f.ty = Kt),
        (f.px = Ot),
        (f.py = Ut),
        g >= 0 && m[g].inst && m[g].inst.pointer && m[g].inst.pointer("move", Ot, Ut, m[g].s));
    });
    let D = 0,
      z = 0,
      pt = 0,
      ht = !1;
    (i.addEventListener("pointerdown", (gt) => {
      let [dt, Kt, Ot, Ut] = W(gt);
      ((f.down = !0),
        (f.px = Ot),
        (f.py = Ut),
        (D = gt.clientX),
        (z = gt.clientY),
        (pt = performance.now()),
        (ht = !!(g >= 0 && m[g].inst.pointer && m[g].inst.pointer("down", Ot, Ut, m[g].s))),
        ht && i.setPointerCapture(gt.pointerId),
        u.unlock());
    }),
      i.addEventListener("pointerup", (gt) => {
        let [dt, Kt, Ot, Ut] = W(gt);
        f.down = !1;
        let O = ht;
        if (((ht = !1), g >= 0 && m[g].inst.pointer && m[g].inst.pointer("up", Ot, Ut, m[g].s), O)) return;
        let I = gt.clientX - D,
          et = gt.clientY - z;
        if (Math.abs(I) > 50 && Math.abs(I) > Math.abs(et)) {
          I < 0 ? st.advance() : st.back();
          return;
        }
        if (Math.abs(I) < 12 && Math.abs(et) < 12 && performance.now() - pt < 600) {
          if (gt.button === 2) return;
          st.advance();
        }
      }),
      i.addEventListener("contextmenu", (gt) => {
        (gt.preventDefault(), st.back());
      }));
  }
  return (
    (st.start = async (W: string, D: number = 0): Promise<void> => {
      Mt();
      let z = Math.max(
        0,
        t.findIndex((pt) => pt.id === W),
      );
      (await m[z].init(), m[z].park(!1), m[z].reset(D));
      for (let pt = 0; pt < D; pt++) ((m[z].s.p[pt] = 1), (m[z].s._since[pt] = 30));
      (m[z].inst.enter && m[z].inst.enter(m[z].s),
        (g = z),
        P("move"),
        V(),
        n || ((T = performance.now()), requestAnimationFrame(tt)));
    }),
    (st.test = {
      resize: Mt,
      draw: at,
      async seek(
        W: string,
        D: number,
        z: number,
        { mx: pt = 0, my: ht = 0 }: { mx?: number; my?: number } = {},
      ): Promise<void> {
        R = !0;
        let gt = t.findIndex((Ot) => Ot.id === W),
          dt = m[gt];
        (await dt.init(),
          (b = null),
          (g = gt),
          dt.reset(0),
          (dt.s.enter = 1),
          (f.x = f.tx = pt),
          (f.y = f.ty = ht),
          dt.inst.enter && dt.inst.enter(dt.s));
        let Kt = 1 / 60;
        for (let Ot = 0; Ot <= D; Ot++) {
          dt.s.beat = Ot;
          let Ut = dt.def.beats[Ot],
            O = Ot < D ? (Ut.delay || 0) + Ut.dur + Math.min(1.5, Ut.hold ?? 1.5) : z;
          for (let I = 0; I < O; I += Kt) ((E += Kt), dt.step(Math.min(Kt, O - I)));
        }
        at();
      },
      async trans(W: string, D: number): Promise<void> {
        R = !0;
        let z = t.findIndex((Ot) => Ot.id === W),
          pt = m[z - 1],
          ht = m[z];
        (await pt.init(),
          await ht.init(),
          await st.test.seek(t[z - 1].id, t[z - 1].beats.length - 1, t[z - 1].beats.at(-1).dur + 1),
          (g = z - 1));
        try {
          nt(g);
        } catch {}
        let gt = t[z].enterWith || "fade",
          dt = A(gt);
        (ht.reset(0),
          ht.inst.enter && ht.inst.enter(ht.s),
          (b = {
            from: z - 1,
            to: z,
            T: dt,
            name: gt,
            p: 0,
            t: 0,
            dur: dt.def.dur,
            speed: 1,
            reverse: !1,
            linked: gt !== "fade",
          }),
          dt.inst.start && dt.inst.start());
        let Kt = 1 / 60;
        for (; b && b.p < D - 1e-6;) Et(Math.min(Kt, (D - b.p) * b.dur + 1e-5));
        (at(), (b = null));
      },
      perf(W: string, D: number = 20): number {
        let z = t.findIndex((pt) => pt.id === W);
        return a.time(() => {
          ((m[z].s.t += 1 / 60), m[z].render(d), a.present(d, 0, 0));
        }, D);
      },
    }),
    st
  );
}

export { A3, A3 as createDeck };
