/**
 * [INPUT]: 依赖 ./cache、./catalog、./voices、./beds-extra、./sfx-bank、./transitions 与 ../engine/types 的 AudioEngine 契约。
 * [OUTPUT]: G3 与 G3 as makeAudio：可注入 AudioContext 与 bank 的 AudioEngine 工厂。
 * [POS]: audio 的唯一公共入口；Deck 通过 makeAudio 创建并驱动音频引擎。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */

import { Gt, Vn } from "./dsp";
import { D3 } from "./cache";
import { k3 } from "./catalog";
import { B3 } from "./beds";
import { O3 } from "./beds-extra";
import { Sr } from "./sfx-bank";
import { V3 } from "./transitions";
import { U3 } from "./voices";
import type { AudioEngine } from "../engine/types";

export var hA = new Set(["type", "select", "delete", "click", "tick", "pop", "snap", "paper"]),
  dA = new Set(["select", "bell", "shimmer", "rise", "riser"]);
export interface AudioFactoryOptions {
  context?: AudioContext | null;
  bank?: any;
}

export function G3({ context: i = null, bank: t = null }: AudioFactoryOptions = {}): AudioEngine {
  let e: any = { scene: "", beat: 0, E: null, bed: null },
    n = [],
    o = [],
    s = !1,
    a = null,
    r = 0,
    l = [],
    c =
      (y) =>
      (...S) => {
        try {
          return y(...S);
        } catch (M) {
          e.err || ((e.err = M), i && console.error(M.stack));
        }
      };
  ((t = t || D3(k3())), !i && typeof AudioBuffer < "u" && t.run());
  let u = (y) => {
      e.E ||
        ((e.E = U3(y, t)),
        i
          ? e.E.ready()
          : (setTimeout(
              c(() => e.E.ready(1)),
              350,
            ),
            setTimeout(
              c(() => e.E.ready()),
              900,
            )),
        s && (e.E.master.gain.value = 0));
    },
    f = () => {
      if (e.E) return;
      let y = window.AudioContext || window.webkitAudioContext;
      y && u(new y({ latencyHint: "interactive" }));
    };
  i ? u(i) : typeof window < "u" && setTimeout(c(f), 60);
  let h = {},
    d = (y, S) => {
      let M = y.group(y.bedBus, { mid: 0.12, gain: 0.74 }),
        w = {},
        E = (T, _, R, L = {}) => (w[T] = y.pad(_, R, { g: 0, atk: 0.3, to: M.mid, drift: 0.25, ...L }));
      return (
        S === "wind" &&
          (E("a", "pink", 1, { lp: 600, hp: 160, pan: -0.3, drift: 0.4 }),
          E("b", "pink", 1.3, { lp: 1200, hp: 420, pan: 0.35, drift: 0.6 }),
          E("c", "brown", 1, { lp: 260, drift: 0.5 })),
        S === "water" &&
          (E("a", "brown", 1, { lp: 480, drift: 0.4 }),
          E("b", "pink", 1, { lp: 900, hp: 150, pan: 0.25, drift: 0.6 }),
          E("c", "hiss", 1, { lp: 5200, pan: -0.3, drift: 0.8 })),
        S === "hum" &&
          (E("a", "hum", Gt(3), { lp: 900, drift: 0.06 }), E("b", "low", Gt(2), { lp: 200, drift: 0.1 })),
        S === "tension" &&
          (E("a", "solo", Gt(12), { lp: 1800, pan: -0.35, drift: 0.3 }),
          E("b", "solo", Gt(12) * 1.06, { lp: 1800, pan: 0.35, drift: 0.4 }),
          E("c", "low", Gt(1) * 1.5, { lp: 180, drift: 0.4 })),
        S === "speed" &&
          (E("a", "pink", 1, { lp: 900, hp: 120, drift: 0.15 }),
          E("b", "pink", 1.5, { lp: 3e3, hp: 700, pan: 0.3, drift: 0.25 }),
          E("c", "brown", 1, { lp: 160, drift: 0.2 })),
        { g: M, v: w }
      );
    },
    p = {
      wind: (y, S, M) => {
        let w = 0.75 + 0.25 * Math.sin(S * 0.9) * Math.sin(S * 0.37 + 1);
        (M.a.set(0.34 * y * w, 0.3).cut(260 + 900 * y * w, 0.4),
          M.b.set(0.2 * y * y * w, 0.3).cut(700 + 2200 * y * w, 0.4),
          M.c.set(0.3 * y, 0.4));
      },
      water: (y, S, M) => {
        let w = 0.7 + 0.3 * Math.sin(S * 0.8);
        (M.a.set(0.52 * y * w, 0.3).cut(260 + 460 * y * w, 0.4),
          M.b.set(0.3 * y * w, 0.3),
          M.c.set(0.07 * y * y * w, 0.4));
      },
      hum: (y, S, M) => {
        (M.a.set(0.09 * y, 0.25), M.b.set(0.22 * y, 0.3));
      },
      tension: (y, S, M) => {
        let w = Math.pow(2, (y * 2.2) / 12);
        (M.a
          .set(0.07 * y * y, 0.25)
          .freq(Gt(12) * w, 0.3)
          .cut(900 + 2600 * y, 0.3),
          M.b
            .set(0.055 * y * y * y, 0.3)
            .freq(Gt(12) * 1.06 * w * w, 0.3)
            .cut(900 + 2600 * y, 0.3),
          M.c.set(0.4 * y, 0.4));
      },
      speed: (y, S, M) => {
        (M.a.set(0.22 * y, 0.12).cut(220 + 2200 * y, 0.15),
          M.b.set(0.13 * y * y, 0.15).cut(1500 + 4500 * y, 0.2),
          M.c.set(0.45 * y, 0.2));
      },
    },
    x = (y?: any): any => (h[y] ? h[y].v : 0),
    v = (y, S) => {
      for (let M in h) {
        let w = h[M],
          E = e.clock - w.at < 0.5 && w.n >= 2 && e.scene !== "office";
        if (
          ((w.v += ((E ? w.to : 0) - w.v) * (1 - Math.exp(-S / (E ? 0.12 : 0.4)))),
          !!p[M] && (w.v > 0.004 && !w.L && (w.L = d(e.E, M)), w.L))
        ) {
          if (y - (w.t || 0) > 0.05) {
            ((w.t = y), p[M](w.v, y, w.L.v));
            for (let T in w.L.v) w.L.v[T].breathe(y);
          }
          if (w.v < 0.002 && !E) {
            for (let _ in w.L.v) w.L.v[_].kill(y, 0.4);
            let T = w.L.g;
            ((w.L = null), setTimeout(() => T.free(), 4e3));
          }
        }
      }
    };
  e.clock = 0;
  function m(y, S) {
    let M = e.E,
      w = a && a.to === y && e.clock - a.at < 1 ? a : null,
      E = w ? w.dur : 0.9;
    a = null;
    let T = e.bed,
      _ = M.now;
    T &&
      (w && w.name === "slam" && !w.reverse
        ? T.cutAt(_ + E * 0.24, 0.12 * E)
        : w && w.name === "line"
          ? T.stop(E * 0.45)
          : w && w.name === "portal-out"
            ? T.stop(E * 0.9)
            : T.stop(Math.max(0.8, E * 0.85)),
      n.push(T));
    let R = y === "questions" || y === "office" || y === "dominoes" || y === "aim",
      L = O3(M, y, S, T ? ((w && w.name === "slam") || R ? E * 0.9 : Math.max(1.2, E * 1.1)) : 0.8);
    if (w && w.name === "slam" && !w.reverse)
      for (let k of [L.g.out.gain, L.g.send.gain])
        (k.cancelScheduledValues(_),
          k.setValueAtTime(0, _),
          k.setValueAtTime(0, _ + E * 0.55),
          k.linearRampToValueAtTime(L.trim, _ + E * 1.2));
    ((e.bed = L), (L.live = x));
    for (let k in h) h[k].to = 0;
  }
  let g = () => {
      let y = e.E,
        S = y.now;
      ((i || S > 1.2) && y.ready(),
        e.bed && e.bed.tick(S),
        (n = n.filter((M) => (S > M.endAt ? (M.free(), !1) : !0))),
        (o = o.filter((M) => (S > M.end ? (M.free(), !1) : !0))));
    },
    b = {
      quiet: !1,
      unlock: c(() => {
        if (i || (f(), !e.E)) return;
        let y = e.E.ctx;
        if (y && y.state !== "running" && y.state !== "closed") {
          let S = y.resume();
          S && S.catch && S.catch(() => {});
        }
      }),
      mute: c((y) => {
        if (((s = !!y), e.E)) {
          let S = e.E.master.gain,
            M = e.E.now;
          (S.cancelScheduledValues(M), S.setTargetAtTime(s ? 0 : 1, M, 0.06));
        }
      }),
      emit: c((y, S: any = {}) => {
        if (!(!e.E || (!i && e.E.ctx.state !== "running")))
          if (y === "transition") {
            for (let w of o) w.fade(0.5);
            a = { ...S, at: e.clock };
            let M = V3(e.E, S);
            M && o.push(M);
          } else if (y === "beat") {
            for (let M of o) e.E.now < M.t1 - 0.35 && M.fade(0.8);
            e.bed && e.bed.accent && e.bed.accent(S.beat);
          } else y === "back" && b.hit("_page", { gain: 0.5, pitch: 0.8 });
      }),
      hit: c((y, S: any = {}) => {
        let M = e.E,
          w = Sr[y];
        if (
          b.quiet ||
          (e.scene === "office" && e.beat < 2 && !hA.has(y)) ||
          !M ||
          !w ||
          (!i && M.ctx.state !== "running")
        )
          return;
        S = S || {};
        let E = M.now,
          T = w[2].gap ?? 0.018;
        if (
          (e.lastHit || (e.lastHit = {}),
          E - (e.lastHit[y] || -1) < T || ((l = l.filter((A) => E - A < 0.12)), l.length > 26))
        )
          return;
        (l.push(E), (e.lastHit[y] = E));
        let _ = +S.pitch;
        ((_ = _ ? (_ < 0 ? Math.pow(2, _ / 12) : _) : 1),
          (_ = Vn(_, 0.2, 4)),
          dA.has(y) ? (_ = B3(_)) : (_ *= 1 + (Math.random() * 2 - 1) * (w[2].jit || 0)));
        let R = Vn(S.gain == null ? 1 : +S.gain || 0, 0, 1.6) * (w[2].jit ? 0.92 + 0.16 * Math.random() : 1),
          L = Vn(+S.pan || 0, -1, 1),
          k = w[2],
          P = (k.hall ? "h" + k.hall : "") + (k.room ? "r" + k.room : "") || "dry";
        e.in || (e.in = {});
        let C = e.in[P];
        if (!C) {
          ((C = M.ctx.createGain()), C.connect(M.hitBus));
          for (let [A, N] of [
            [k.hall, M.hall],
            [k.room, M.room],
          ])
            if (A) {
              let G = M.ctx.createGain();
              ((G.gain.value = A), C.connect(G), G.connect(N));
            }
          e.in[P] = C;
        }
        (M.raw(y, E, { g: R, rate: _, pan: L, to: C }), e.bed && e.bed.hit && e.bed.hit(y, S));
      }),
      param: c((y, S) => {
        if (b.quiet) return;
        S = Vn(+S || 0);
        let M = h[y] || (h[y] = { v: 0, to: 0, at: -9, n: 0 });
        ((M.n = e.clock - M.at < 0.25 && e.clock > M.at ? M.n + 1 : e.clock > M.at ? 0 : M.n),
          (M.to = S),
          (M.at = e.clock),
          e.bed && e.bed.param && e.bed.param(y, S));
      }),
      update: c((y, { scene: S = "", beat: M = 0 } = {}) => {
        ((e.clock += y || 0), (r = typeof performance < "u" ? performance.now() : 0));
        let w = e.E;
        !w ||
          (!i && w.ctx.state !== "running") ||
          (S && (S !== e.scene || !e.bed)
            ? ((e.scene = S), (e.beat = M), m(S, M))
            : M !== e.beat && ((e.beat = M), e.bed.to(M)),
          g(),
          v(w.now, y || 0.016));
      }),
      _: e,
      bank: t,
    };
  return (
    !i &&
      typeof setInterval < "u" &&
      setInterval(
        c(() => {
          e.E && e.bed && e.E.ctx.state === "running" && performance.now() - r > 300 && g();
        }),
        200,
      ),
    b
  );
}
export { G3 as makeAudio };
