/**
 * [INPUT]: 依赖 ./dsp 的振荡器、噪声、滤波器与归一化工具。
 * [OUTPUT]: SrB（paper 至 _chirp 的 SFX 定义表）。
 * [POS]: audio 的后半 SFX 数据块；与 sfx-a 共同组成完整 Sr 表。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */

import { Gt, Pi, We, e0, en, hn, ii, jn, nn, qn, rn } from "./dsp";
import type { SfxDef } from "./sfx-a";

export var SrB: Record<string, SfxDef> = {
    paper: [
      5,
      0.16,
      { room: 0.25, jit: 0.08, prio: 2 },
      (i, t) => {
        let e = hn(0.5)[0];
        return (
          e0(e, i, 0, 0.34 + 0.1 * i(), 260, (n) => Math.pow(n, 1.5), 1),
          en(
            e,
            i,
            0,
            0.24,
            "bp",
            (n) => 2300 + 900 * Math.sin(n * 9 + t),
            0.7,
            (n) => 0.07 * Math.sin(Math.PI * Math.pow(n, 0.6)) * (0.6 + 0.4 * Math.sin(n * 47 + t)),
          ),
          rn([e], 1, { fade: 0.06 })
        );
      },
    ],
    slam: [
      2,
      0.4,
      { hall: 0.4, room: 0.2, jit: 0.02, prio: 3 },
      function* (i) {
        let [t, e] = hn(2.6, 2);
        for (let [n, o] of [
          [t, 1],
          [e, 1.004],
        ] as Array<[Float32Array, number]>)
          (ii(
            n,
            0,
            1.9,
            (s) => (38 + 70 * nn(s, 34)) * o,
            (s) => 1.1 * nn(s, 4) * Math.min(1, s * 400),
          ),
            We(n, 98 * o, 0.7, 0.6, { atk: 0.002 }),
            We(n, 161 * o, 0.5, 0.42, { atk: 0.002 }),
            We(n, 247 * o, 0.32, 0.3, { atk: 0.0015 }),
            We(n, 392 * o, 0.12, 0.16),
            yield,
            en(
              n,
              i,
              0,
              0.16,
              "lp",
              (s) => 500 + 3e3 * nn(s, 5),
              0.6,
              (s) => 0.85 * nn(s, 4.5) * Math.min(1, s * 120),
            ),
            yield,
            en(
              n,
              i,
              0.02,
              2.3,
              "lp",
              (s) => 110 + 900 * nn(s, 7),
              0.6,
              (s) => 0.5 * nn(s, 3.6),
            ),
            yield,
            e0(n, i, 0.05, 0.8, 130, (s) => Math.pow(s, 1.2), 0.12, 1200, 4200));
        for (let n of [t, e]) for (let o = 0; o < n.length; o++) n[o] = Math.tanh(n[o] * 1.3);
        return rn([t, e], 1, { fade: 0.3 });
      },
    ],
    domino: [
      6,
      0.2,
      { room: 0.18, hall: 0.03, jit: 0.05, prio: 2, gap: 0.004 },
      (i, t) => {
        let e = hn(0.12)[0],
          n = 1 + (i() - 0.5) * 0.08;
        return (
          We(e, 1480 * n, 0.5, 0.03, { atk: 4e-4 }),
          We(e, 2270 * n, 0.26, 0.02),
          We(e, 3620 * n, 0.1, 0.012),
          We(e, 395 * n, 0.55, 0.045, { atk: 0.0012 }),
          We(e, 236 * n, 0.3, 0.05, { atk: 0.002 }),
          en(
            e,
            i,
            0,
            0.005,
            "bp",
            () => 2600,
            0.7,
            (o) => 0.5 * (1 - o),
          ),
          rn([e], 1)
        );
      },
    ],
    bell: [
      2,
      0.13,
      { hall: 0.45, jit: 0, prio: 3 },
      (i, t) => {
        let [e, n] = hn(4.2, 2),
          o = Gt(16);
        for (let [s, a, r] of [
          [0.5, 0.3, 3.6],
          [1, 0.9, 3.2],
          [1.499, 0.22, 2],
          [2, 0.4, 2.1],
          [2.756, 0.18, 1.1],
          [4.07, 0.1, 0.7],
          [5.43, 0.05, 0.35],
        ])
          for (let l of [e, n])
            We(l, o * s * (1 + (i() - 0.5) * 0.0016), a, r, { atk: 0.003, ph: i() * 0.6 });
        return rn([e, n], 1, { fade: 0.4 });
      },
    ],
    sub: [
      1,
      0.3,
      { jit: 0, prio: 3 },
      (i) => {
        let t = hn(2)[0];
        return (
          ii(
            t,
            0,
            1.95,
            (e) => Gt(1) * (1 + 0.5 * Math.sin(Math.PI * e) ** 2 * 0.3),
            (e) => Math.sin(Math.PI * Math.pow(e, 0.55)) ** 2,
          ),
          ii(
            t,
            0,
            1.95,
            () => Gt(2),
            (e) => 0.4 * Math.sin(Math.PI * Math.pow(e, 0.6)) ** 2,
          ),
          ii(
            t,
            0,
            1.95,
            () => Gt(3),
            (e) => 0.12 * Math.sin(Math.PI * Math.pow(e, 0.65)) ** 2,
          ),
          rn([t], 1, { fade: 0.2 })
        );
      },
    ],
    rise: [
      2,
      0.12,
      { hall: 0.3, jit: 0, prio: 3 },
      (i) => {
        let [t, e] = hn(0.95, 2),
          n = (o) => Math.pow(2, 1 * qn(o));
        for (let [o, s] of [
          [6, 0.6],
          [8, 0.5],
          [12, 0.4],
          [16, 0.16],
        ])
          for (let [a, r] of [
            [t, 0.9985],
            [e, 1.0015],
          ] as Array<[Float32Array, number]>)
            ii(
              a,
              0,
              0.9,
              (l) => Gt(o) * r * n(l),
              (l) => s * Math.pow(Math.sin(Math.PI * Math.pow(l, 0.75)), 2),
              { ph: i() * 6 },
            );
        for (let o of [t, e])
          en(
            o,
            i,
            0,
            0.9,
            "bp",
            (s) => 500 + 2500 * s,
            1,
            (s) => 0.05 * Math.sin(Math.PI * s) ** 2,
          );
        return rn([t, e], 1, { fade: 0.05 });
      },
    ],
    splash: [
      2,
      0.2,
      { room: 0.15, hall: 0.25, jit: 0.05, prio: 3 },
      (i) => {
        let [t, e] = hn(1.3, 2);
        for (let [n, o] of [
          [t, 0],
          [e, 0.012],
        ] as Array<[Float32Array, number]>)
          (en(
            n,
            i,
            o,
            0.5,
            "lp",
            (s) => 300 + 2600 * nn(s, 4),
            0.6,
            (s) => 0.9 * nn(s, 5) * Math.min(1, s * 40),
          ),
            en(
              n,
              i,
              o + 0.03,
              1.1,
              "bp",
              (s) => 3200 - 1400 * s,
              0.7,
              (s) => 0.22 * nn(s, 3) * Math.min(1, s * 12),
            ),
            ii(
              n,
              0.02,
              0.2,
              (s) => 120 + 200 * s * s,
              (s) => 0.6 * nn(s, 3) * Math.min(1, s * 14) * (1 - s),
            ));
        return rn([t, e], 1, { fade: 0.2 });
      },
    ],
    _flap: [
      6,
      0.11,
      { room: 0.2, jit: 0.1, prio: 4, gap: 0 },
      (i, t) => {
        let e = hn(0.09)[0],
          n = 1 + (i() - 0.5) * 0.25;
        return (
          en(
            e,
            i,
            0,
            0.006,
            "bp",
            () => 2500 * n,
            0.8,
            (o) => 0.8 * (1 - o),
          ),
          We(e, 760 * n, 0.36, 0.022, { atk: 5e-4 }),
          We(e, 1720 * n, 0.26, 0.014),
          en(
            e,
            i,
            0.016 + 0.008 * i(),
            0.005,
            "bp",
            () => 1700 * n,
            0.8,
            (o) => 0.5 * (1 - o),
          ),
          We(e, 310 * n, 0.22, 0.03, { at: 0.017, atk: 0.001 }),
          rn([e], 1)
        );
      },
    ],
    _crease: [
      5,
      0.17,
      { room: 0.3, jit: 0.05, prio: 3 },
      (i, t) => {
        let e = hn(0.46)[0];
        return (
          e0(e, i, 0, 0.2, 420, (n) => 1 - Math.pow(1 - n, 0.6), 0.9, 1800, 6200),
          en(
            e,
            i,
            0,
            0.19,
            "bp",
            (n) => 1500 + 2900 * n,
            0.9,
            (n) => 0.34 * Math.pow(n, 1.3),
          ),
          en(
            e,
            i,
            0.188,
            0.012,
            "bp",
            () => 2400 + t * 120,
            0.7,
            (n) => 1.3 * nn(n, 3),
          ),
          We(e, 640 + t * 40, 0.4, 0.04, { at: 0.188, atk: 0.001 }),
          en(
            e,
            i,
            0.2,
            0.12,
            "bp",
            () => 1500,
            0.8,
            (n) => 0.16 * nn(n, 4),
          ),
          rn([e], 1, { fade: 0.06 })
        );
      },
    ],
    _plop: [
      2,
      0.24,
      { room: 0.15, hall: 0.3, jit: 0.03, prio: 3 },
      (i) => {
        let t = hn(0.8)[0];
        return (
          ii(
            t,
            0,
            0.2,
            (e) => 108 + 240 * e * e,
            (e) => nn(e, 2.6) * Math.min(1, e * 14) * (1 - e),
          ),
          ii(
            t,
            0.03,
            0.16,
            (e) => 300 * (1 + 1.1 * e * e),
            (e) => 0.5 * nn(e, 4) * Math.min(1, e * 14) * (1 - e),
          ),
          en(
            t,
            i,
            0,
            0.5,
            "lp",
            (e) => 900 * nn(e, 2) + 200,
            0.7,
            (e) => 0.5 * nn(e, 5),
          ),
          en(
            t,
            i,
            0.05,
            0.55,
            "bp",
            (e) => 2400 - 900 * e,
            0.7,
            (e) => 0.12 * Math.sin(Math.PI * Math.sqrt(e)) ** 2 * (0.6 + 0.4 * Math.sin(e * 70)),
          ),
          rn([t], 1, { fade: 0.1 })
        );
      },
    ],
    _page: [
      5,
      0.1,
      { room: 0.2, jit: 0.12, prio: 4, gap: 0 },
      (i, t) => {
        let e = hn(0.11)[0];
        return (
          en(
            e,
            i,
            0,
            0.05,
            "bp",
            (n) => 1400 + 2400 * (1 - n),
            0.8,
            (n) => 0.7 * nn(n, 3.4) * Math.min(1, n * 8),
          ),
          e0(e, i, 0, 0.05, 40, (n) => n * n, 0.5),
          We(e, 420 + t * 25, 0.16, 0.03, { atk: 0.001 }),
          rn([e], 1, { fade: 0.03 })
        );
      },
    ],
    _groan: [
      4,
      0.16,
      { hall: 0.4, room: 0.1, jit: 0.08, prio: 4 },
      (i, t) => {
        let n = hn(3.6)[0],
          o = new Float32Array(n.length),
          s = 0,
          a = 0,
          r = 38 + t * 7 + i() * 6;
        for (let c = 0; c < 3.2 * 48e3; c++) {
          let u = c / (3.2 * 48e3),
            f = r * (1 + 0.22 * Math.sin(u * 3.1 + t) + 0.05 * Math.sin(u * 19));
          ((s += f / 48e3),
            s > 1 && ((s -= 1 + (i() - 0.5) * 0.12), (a = 1)),
            (a *= 0.985),
            (o[c] =
              (a + (i() - 0.5) * 0.06 * a) *
              Math.sin(Math.PI * u) ** 1.2 *
              (0.65 + 0.35 * Math.sin(u * 11 + t * 2))));
        }
        let l: Array<[InstanceType<typeof Pi>, number]> = [
          [92 + t * 8, 9, 1.2],
          [176 + t * 14, 12, 1],
          [287 + t * 11, 15, 0.7],
          [463, 15, 0.4],
          [720, 14, 0.18],
        ].map(([c, u, f]) => [new Pi(c, u), f] as [InstanceType<typeof Pi>, number]);
        for (let c = 0; c < n.length; c++) {
          let u = 0;
          for (let [f, h] of l) (f.run(o[c]), (u += f.bp * h));
          n[c] = Math.tanh(u * 1.5);
        }
        return rn([n], 1, { fade: 0.3 });
      },
    ],
    _chirp: [
      7,
      0.07,
      { hall: 0.4, room: 0.1, jit: 0.1, prio: 6 },
      (i, t) => {
        let e = hn(1.1)[0],
          n = 0.01,
          o = 1 + Math.floor(i() * 4) + (t % 3),
          s = 1700 + i() * 1300;
        for (let a = 0; a < o && n < 0.85; a++) {
          let r = 0.045 + i() * 0.09,
            l = s * (0.85 + i() * 0.4),
            c = s * (0.85 + i() * 0.45),
            u = (i() - 0.4) * 500,
            f = i() < 0.3 ? 120 : 0;
          (ii(
            e,
            n,
            r,
            (h) => jn(l, c, h) + u * Math.sin(Math.PI * h) + f * Math.sin(h * 60),
            (h) => Math.sin(Math.PI * Math.pow(h, 0.7)) ** 1.5 * (0.6 + 0.4 * i()),
          ),
            (n += r + 0.03 + i() * 0.1));
        }
        return rn([e], 1);
      },
    ],
};
