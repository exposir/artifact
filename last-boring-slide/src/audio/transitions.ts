/**
 * [INPUT]: 依赖 ./dsp 的音高与曲线工具，依赖 ./portal 的两个转场编排函数。
 * [OUTPUT]: V3：场景转场声音编排器。
 * [POS]: audio 的转场总线编排层；engine 在 transition 事件中调用 V3。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */

import { Gt, Vn, jn } from "./dsp";
import { portalIn, portalOut } from "./portal";

type Curve = number[][];

interface TransitionAudioRequest {
  name: string;
  dur?: number;
  reverse?: boolean;
  from?: any;
  to?: any;
}

interface NoiseLayerOptions {
  q?: number;
  pan?: number | Curve;
  rate?: number;
  rateC?: Curve;
  bus?: string;
  a?: number;
  b?: number;
  tail?: number;
}

interface PadLayerOptions {
  lp?: Curve;
  pan?: number;
  gl?: Curve;
  bus?: string;
  detune?: number;
}

interface RawEventOptions {
  bus?: string;
  g?: number;
  rate?: number;
  pan?: number;
  v?: number;
  [key: string]: any;
}

export function V3(
  i,
  { name: t, dur: e = 2, reverse: n = !1, from: o, to: s }: TransitionAudioRequest,
) {
  let a = i.now + 0.015,
    r = Math.max(0.2, e),
    l = i.group(i.trBus, { mid: 0.2, wet: 0.6 }),
    c = Math.random,
    u = (m) => i.bank.get(m),
    f = (m) => a + m * r,
    h = (
      m,
      g,
      b,
      y,
      {
        q: S = 0.8,
        pan: M,
        rate: w = 1,
        rateC: E,
        bus: T = "dry",
        a: _ = 0,
        b: R = 1,
        tail: L = 0,
      }: NoiseLayerOptions = {},
    ) => {
      let k = u("pad." + m);
      if (!k) {
        i.bank.need("pad." + m);
        return;
      }
      let P = i.ctx,
        C = P.createBufferSource(),
        A = P.createBiquadFilter(),
        N = P.createGain();
      ((C.buffer = k),
        (C.loop = !0),
        (C.playbackRate.value = w),
        (A.type = g),
        (A.Q.value = S),
        (N.gain.value = 0),
        C.connect(A),
        A.connect(N));
      let G = N;
      if (M) {
        let B = P.createStereoPanner();
        (i.curve(B.pan, a, r, M), N.connect(B), (G = B));
      }
      (G.connect(l[T]),
        i.curve(N.gain, a, r, b),
        i.curve(A.frequency, a, r, y, !0),
        E && i.curve(C.playbackRate, a, r, E),
        C.start(a, c() * k.duration * 0.8),
        C.stop(a + r * b[b.length - 1][0] + 0.1 + L));
    },
    d = (m, g, b, { lp: y, pan: S = 0, gl: M, bus: w = "wet", detune: E }: PadLayerOptions = {}) => {
      let T = u("pad." + m),
        _ = {
          strings: Gt(6),
          warm: Gt(4),
          choir: Gt(6),
          organ: Gt(4),
          low: Gt(2),
          air: Gt(12),
          oo: Gt(8),
          glass: Gt(12),
          sine: Gt(8),
          solo: Gt(6),
        }[m];
      if (!T) {
        i.bank.need("pad." + m);
        return;
      }
      let R = i.ctx,
        L = R.createBufferSource(),
        k = R.createGain();
      ((L.buffer = T), (L.loop = !0), (L.playbackRate.value = g / _), (k.gain.value = 0));
      let P = L;
      if (y) {
        let C = R.createBiquadFilter();
        ((C.type = "lowpass"), (C.Q.value = 0.5), i.curve(C.frequency, a, r, y, !0), L.connect(C), (P = C));
      }
      if ((P.connect(k), (P = k), S)) {
        let C = R.createStereoPanner();
        ((C.pan.value = S), k.connect(C), (P = C));
      }
      (P.connect(l[w]),
        i.curve(k.gain, a, r, b),
        M &&
          i.curve(
            L.playbackRate,
            a,
            r,
            M.map(([C, A]) => [C, (g * A) / _]),
            !0,
          ),
        L.start(a, c() * T.duration),
        L.stop(a + r * b[b.length - 1][0] + 0.2));
    },
    p = (m, g, b: RawEventOptions = {}) => i.raw(m, f(g), { to: l[b.bus || "mid"], ...b }),
    x = r + 4;
  if (n && t !== "fade")
    return (
      h(
        "pink",
        "bandpass",
        [
          [0, 0],
          [0.6, 0.3],
          [1, 0],
        ],
        [
          [0, 1800],
          [1, 320],
        ],
        {
          q: 0.7,
          pan: [
            [0, 0.3],
            [1, -0.3],
          ],
        },
      ),
      d(
        "air",
        Gt(12),
        [
          [0, 0],
          [0.6, 0.14],
          [1, 0],
        ],
        {
          gl: [
            [0, 1.5],
            [1, 1],
          ],
        },
      ),
      v()
    );
  switch (t) {
    case "portal-in":
      portalIn(h, d, p);
      break;
    case "portal-out":
      portalOut(h, d, p);
      break;
    case "fold": {
      let m = (b) => b / 3.4,
        g = (b, y, S, M, w) =>
          p("_crease", m(b) - 0.188 / S / r, { g: y, rate: S, pan: M, bus: "dry", v: w });
      (g(0.8, 1, 0.92, -0.1, 0),
        g(1.17, 0.8, 1.06, 0.4, 1),
        g(1.27, 0.75, 1.12, -0.4, 2),
        g(1.42, 0.55, 1.22, 0.15, 3),
        g(1.64, 0.8, 1, 0, 4),
        g(2.02, 0.9, 0.96, -0.25, 0),
        g(2.27, 0.95, 1.1, 0.25, 1),
        g(2.56, 1.05, 1.24, 0, 2),
        h(
          "pink",
          "bandpass",
          [
            [0, 0],
            [m(0.45), 0.17],
            [m(0.82), 0.03],
            [m(1.7), 0.04],
            [m(2.6), 0.03],
            [m(2.76), 0.05],
            [m(3.05), 0.2],
            [m(3.2), 0.02],
            [m(3.25), 0],
          ],
          [
            [0, 600],
            [m(0.45), 1500],
            [m(0.8), 800],
            [m(2.7), 1300],
            [m(3.2), 360],
          ],
          {
            q: 0.9,
            pan: [
              [0, -0.3],
              [m(0.8), 0.2],
              [1, 0],
            ],
          },
        ));
      for (let b = 0; b < 11; b++)
        p("paper", m(0.2 + 0.23 * b + 0.08 * c()), {
          g: 0.14 + 0.12 * c(),
          rate: 1.05 + 0.4 * c(),
          pan: c() - 0.5,
          bus: "dry",
        });
      (p("paper", m(2.62), { g: 0.6, rate: 0.85, pan: 0.1, bus: "dry" }),
        p("_plop", m(3.19), { g: 1, v: 0 }),
        p("wave", m(3.1), { g: 0.55, rate: 1.1 }),
        p("drip", m(3.42), { g: 0.5, pan: 0.3, bus: "wet" }),
        p("drip", m(3.66), { g: 0.35, pan: -0.35, bus: "wet" }));
      break;
    }
    case "wash":
      (h(
        "brown",
        "lowpass",
        [
          [0, 0],
          [0.3, 0.7],
          [0.5, 1.35],
          [0.7, 0.7],
          [1, 0.1],
          [1.25, 0],
        ],
        [
          [0, 120],
          [0.48, 900],
          [0.8, 260],
          [1.25, 120],
        ],
        { q: 0.5 },
      ),
        h(
          "pink",
          "lowpass",
          [
            [0, 0],
            [0.25, 0.12],
            [0.48, 0.62],
            [0.72, 0.22],
            [1.2, 0],
          ],
          [
            [0, 300],
            [0.46, 3600],
            [0.75, 1400],
            [1.2, 400],
          ],
          {
            q: 0.5,
            pan: [
              [0, -0.5],
              [0.5, 0],
              [1, 0.5],
            ],
          },
        ),
        h(
          "hiss",
          "bandpass",
          [
            [0, 0],
            [0.4, 0.03],
            [0.55, 0.13],
            [0.8, 0.08],
            [1.35, 0],
          ],
          [
            [0, 2400],
            [0.55, 4200],
            [1.35, 2200],
          ],
          {
            q: 0.6,
            pan: [
              [0, -0.2],
              [1.2, 0.5],
            ],
          },
        ));
      for (let m = 0; m < 6; m++)
        p("drip", 0.7 + 0.09 * m, {
          g: 0.2 + 0.2 * c(),
          rate: 0.8 + 0.6 * c(),
          pan: c() * 1.6 - 0.8,
          bus: "wet",
        });
      (p("thud", 0.46, { g: 0.5 }),
        d(
          "warm",
          Gt(4),
          [
            [0, 0],
            [0.6, 0.12],
            [1.2, 0],
          ],
          {
            lp: [
              [0, 300],
              [0.6, 1500],
              [1.2, 300],
            ],
          },
        ));
      break;
    case "flaps": {
      let m = Math.min(130, Math.round(52 * r + 20));
      for (let g = 0; g < m; g++) {
        let b = (g + c() * 0.9) / m,
          y = 0.08 + 0.82 * b,
          S = Math.sin(Math.PI * b);
        p("_flap", y, {
          g: (0.5 + 1.1 * S) * (0.5 + 0.5 * c()),
          rate: 0.8 + 0.45 * c(),
          pan: Vn(jn(-0.85, 0.85, b) + (c() - 0.5) * 0.4, -1, 1),
          bus: c() < 0.3 ? "mid" : "dry",
        });
      }
      (h(
        "pink",
        "bandpass",
        [
          [0, 0],
          [0.4, 0.1],
          [0.8, 0.06],
          [1, 0],
        ],
        [
          [0, 500],
          [0.5, 900],
          [1, 600],
        ],
        {
          q: 0.7,
          pan: [
            [0, -0.6],
            [1, 0.6],
          ],
        },
      ),
        p("_flap", 0.95, { g: 2, rate: 0.72 }),
        p("thud", 0.95, { g: 0.3, rate: 1.3 }));
      break;
    }
    case "slam": {
      (h(
        "pink",
        "bandpass",
        [
          [0, 0],
          [0.285 * 0.55, 0.1],
          [0.285 * 0.97, 0.5],
          [0.285, 0],
        ],
        [
          [0, 250],
          [0.285, 2100],
        ],
        { q: 0.8 },
      ),
        d(
          "strings",
          Gt(3) * 1.06,
          [
            [0, 0],
            [0.285 * 0.9, 0.2],
            [0.285, 0],
          ],
          {
            lp: [
              [0, 300],
              [0.285, 2200],
            ],
          },
        ),
        d(
          "strings",
          Gt(3),
          [
            [0, 0],
            [0.285 * 0.9, 0.2],
            [0.285, 0],
          ],
          {
            lp: [
              [0, 300],
              [0.285, 2200],
            ],
          },
        ),
        p("slam", 0.285, { g: 1.35, bus: "mid", v: 0 }),
        p("boom", 0.285, { g: 0.9, bus: "mid" }),
        p("slam", 0.285 + 0.02 / r, { g: 0.3, rate: 0.62, bus: "wet", v: 1 }),
        h(
          "brown",
          "lowpass",
          [
            [0, 0],
            [0.285, 0],
            [0.285 + 0.03, 0.65],
            [0.6, 0.3],
            [1.3, 0],
          ],
          [
            [0, 700],
            [0.285, 900],
            [0.5, 240],
            [1.3, 90],
          ],
          { q: 0.5 },
        ));
      for (let g = 0; g < 12; g++)
        p(c() < 0.6 ? "_page" : "paper", 0.285 + 0.07 + 0.05 * g + 0.03 * c(), {
          g: (0.5 - 0.03 * g) * (0.5 + 0.5 * c()),
          rate: 0.8 + 0.4 * c(),
          pan: c() * 1.6 - 0.8,
        });
      x = r + 6;
      break;
    }
    case "daybreak":
      (h(
        "pink",
        "lowpass",
        [
          [0, 0],
          [0.5, 0.2],
          [1, 0.06],
          [1.6, 0],
        ],
        [
          [0, 200],
          [0.55, 4200],
          [1.6, 600],
        ],
        { q: 0.5 },
      ),
        ([
          ["low", 2, 0.42, 0],
          ["warm", 4, 0.34, -0.2],
          ["warm", 6, 0.26, 0.25],
          ["strings", 8, 0.2, -0.4],
          ["strings", 10, 0.16, 0.45],
          ["choir", 12, 0.12, -0.2],
          ["choir", 9, 0.1, 0.3],
          ["strings", 16, 0.07, 0],
          ["oo", 22, 0.05, 0.4],
        ] as Array<[string, number, number, number]>).forEach(([m, g, b, y], S) =>
          d(
            m,
            Gt(g),
            [
              [0, 0],
              [0.18 + 0.04 * S, b * 0.25],
              [0.58 + 0.012 * S, b],
              [1, b * 0.6],
              [1.9, 0],
            ],
            {
              pan: y,
              lp: [
                [0, 250],
                [0.6, 7500],
                [1.2, 2600],
                [1.9, 600],
              ],
            },
          ),
        ),
        p("shimmer", 0.46, { g: 1, bus: "wet" }),
        p("shimmer", 0.66, { g: 0.6, bus: "wet", rate: 1 }),
        p("boom", 0.5, { g: 0.45 }),
        p("sub", 0.3, { g: 0.6 }),
        (x = r * 1.9 + 5));
      break;
    case "line":
      (([
        ["organ", 4, 0.3, 0],
        ["strings", 6, 0.22, 0.3],
        ["strings", 9, 0.16, -0.4],
        ["choir", 12, 0.12, 0.2],
        ["organ", 8, 0.18, -0.2],
      ] as Array<[string, number, number, number]>).forEach(([m, g, b, y]) =>
        d(
          m,
          Gt(g),
          [
            [0, 0],
            [0.05, b],
            [0.35, b * 0.6],
            [0.8, 0],
          ],
          {
            pan: y,
            lp: [
              [0, 5200],
              [0.35, 900],
              [0.8, 120],
            ],
            gl: [
              [0, 1],
              [0.3, 1],
              [0.8, 0.92],
            ],
          },
        ),
      ),
        h(
          "pink",
          "lowpass",
          [
            [0, 0],
            [0.06, 0.3],
            [0.4, 0.12],
            [0.8, 0],
          ],
          [
            [0, 5e3],
            [0.8, 130],
          ],
          { q: 0.5 },
        ),
        d(
          "sine",
          Gt(12),
          [
            [0, 0],
            [0.25, 0.02],
            [0.7, 0.2],
            [1, 0.17],
            [1.5, 0],
          ],
          { bus: "mid" },
        ),
        d(
          "sine",
          Gt(6),
          [
            [0, 0],
            [0.5, 0.02],
            [1, 0.07],
            [1.6, 0],
          ],
          { bus: "mid" },
        ),
        p("sub", 0.05, { g: 0.3, rate: 0.9 }),
        p("tick", 0.82, { g: 0.7, rate: 1.3, bus: "wet" }));
      break;
    case "tear": {
      let g = [
        [0, 0],
        [0.03, 0.5],
      ];
      for (let b = 1; b < 12; b++)
        g.push([0.03 + ((0.56 - 0.05) * b) / 12, (0.36 + (0.3 * b) / 12) * (0.6 + 0.4 * c())]);
      (g.push([0.56, 0.78], [0.56 + 0.025, 0]),
        h(
          "rip",
          "bandpass",
          g,
          [
            [0, 1400],
            [0.56 * 0.5, 2e3],
            [0.56, 2900],
          ],
          {
            q: 0.45,
            rateC: [
              [0, 0.7],
              [0.56 * 0.4, 0.85],
              [0.56 * 0.7, 0.8],
              [0.56, 1.2],
            ],
            pan: [
              [0, -0.15],
              [0.56, 0.15],
            ],
          },
        ),
        h(
          "rip",
          "lowpass",
          g.map(([b, y]) => [b, y * 0.5]),
          [
            [0, 700],
            [0.56, 1100],
          ],
          {
            q: 0.5,
            rateC: [
              [0, 0.4],
              [0.56, 0.6],
            ],
          },
        ));
      for (let b = 0; b < 6; b++)
        p("paper", 0.06 + 0.08 * b + 0.03 * c(), {
          g: 0.3 + 0.2 * c(),
          rate: 0.85 + 0.3 * c(),
          pan: c() - 0.5,
          bus: "dry",
        });
      (p("snap", 0.56, { g: 0.9, rate: 0.85 }),
        h(
          "pink",
          "bandpass",
          [
            [0, 0],
            [0.36, 0.02],
            [0.68, 0.3],
            [0.85, 0.12],
            [1, 0],
          ],
          [
            [0, 500],
            [0.36, 500],
            [0.7, 1500],
            [1, 420],
          ],
          {
            q: 0.8,
            pan: [
              [0, 0],
              [0.5, -0.4],
              [1, 0.4],
            ],
          },
        ));
      for (let b = 0; b < 9; b++)
        p(c() < 0.5 ? "paper" : "_page", 0.56 + 0.04 + 0.04 * b + 0.02 * c(), {
          g: (0.75 - 0.06 * b) * (0.6 + 0.4 * c()),
          rate: 0.72 + 0.3 * c(),
          pan: b % 2 ? 0.6 : -0.6,
          bus: "mid",
        });
      break;
    }
    default:
      h(
        "pink",
        "bandpass",
        [
          [0, 0],
          [0.45, 0.16],
          [1, 0],
        ],
        [
          [0, 350],
          [0.5, 900],
          [1, 400],
        ],
        { q: 0.7 },
      );
  }
  return v();
  function v() {
    let m = l;
    return {
      end: a + x,
      t1: a + r,
      fade(g = 0.5) {
        m.fade(0, i.now, g);
      },
      free() {
        m.free();
      },
    };
  }
}
