/**
 * [INPUT]: 依赖 ./dsp 的频谱构造与归一化能力，依赖 ./instruments 的 X1 人声颗粒生成器。
 * [OUTPUT]: InstrumentDef、lc、z3、tA、eA、cc：乐器声部定义与 pad 源参数。
 * [POS]: audio 的乐器目录；instruments、catalog 与 voices 从这里读取频段和生成器。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */

import { Eo, Gt, Pi, _o, qf, rn } from "./dsp";
import { X1 } from "./instruments";

export interface InstrumentDef {
  f: number;
  make: () => any;
}

export var lc = (i, t) => Array.from({ length: i }, (e, n) => [n + 1, t(n + 1)]).filter((e) => e[1] > 1e-4),
  z3 = (i, t) => (e) => {
    let n = i * e,
      o = 0;
    for (let [s, a, r] of t) o += r * Math.exp(-(((n - s) / a) ** 2));
    return o / Math.pow(e, 0.55) + 0.012 / e;
  },
  tA = [
    [700, 190, 1],
    [1150, 210, 0.55],
    [2700, 420, 0.16],
    [3500, 500, 0.06],
  ],
  eA = [
    [330, 120, 1],
    [720, 170, 0.34],
    [2350, 380, 0.035],
  ],
  cc: Record<string, InstrumentDef> = {
    strings: {
      f: Gt(6),
      make: () =>
        _o({
          f: Gt(6),
          parts: lc(
            34,
            (i) =>
              (Math.pow(i, -1.15) * (1 + 0.7 * Math.exp(-(((i * Gt(6) - 480) / 260) ** 2)))) /
              (1 + ((i * Gt(6)) / 3400) ** 2),
          ),
          bw: 26,
          seed: 11,
        }),
    },
    low: {
      f: Gt(2),
      make: () =>
        _o({
          f: Gt(2),
          parts: lc(26, (i) => Math.pow(i, -1.25) / (1 + ((i * Gt(2)) / 900) ** 2)),
          bw: 16,
          seed: 12,
          mono: 140,
        }),
    },
    warm: {
      f: Gt(4),
      make: () =>
        _o({
          f: Gt(4),
          parts: lc(16, (i) => Math.pow(i, -1.7) / (1 + ((i * Gt(4)) / 1500) ** 2)),
          bw: 20,
          seed: 13,
        }),
    },
    choir: {
      f: Gt(6),
      make: () => {
        let i = z3(Gt(6), tA);
        return _o({ f: Gt(6), parts: lc(24, i), bw: 32, seed: 14 });
      },
    },
    oo: {
      f: Gt(8),
      make: () => {
        let i = z3(Gt(8), eA);
        return _o({
          f: Gt(8),
          parts: lc(14, i),
          bw: 34,
          seed: 15,
          noise: (t) => (t > 300 && t < 5e3 ? 0.0016 * Math.exp(-(((t - 2400) / 1500) ** 2)) : 0),
        });
      },
    },
    glass: {
      f: Gt(12),
      make: () =>
        _o({
          f: Gt(12),
          parts: [
            [1, 1, 5],
            [2, 0.16, 8],
            [2.71, 0.1, 10],
            [5.15, 0.03, 14],
            [0.5, 0.05, 4],
          ],
          bw: 5,
          seed: 16,
          mono: 60,
        }),
    },
    organ: {
      f: Gt(4),
      make: () =>
        _o({
          f: Gt(4),
          parts: [
            [0.5, 0.34, 8],
            [1, 1, 8],
            [1.5, 0.16, 8],
            [2, 0.62, 8],
            [3, 0.3, 9],
            [4, 0.3, 9],
            [5, 0.07, 9],
            [6, 0.12, 10],
            [8, 0.12, 10],
            [10, 0.03, 10],
            [12, 0.03, 10],
            [16, 0.025, 12],
          ],
          bw: 9,
          seed: 17,
        }),
    },
    solo: {
      f: Gt(6),
      make: () =>
        _o({
          f: Gt(6),
          parts: lc(
            30,
            (i) =>
              (Math.pow(i, -0.95) *
                (0.5 +
                  Math.exp(-(((i * Gt(6) - 480) / 190) ** 2)) +
                  0.55 * Math.exp(-(((i * Gt(6) - 1150) / 320) ** 2)))) /
              (1 + ((i * Gt(6)) / 3e3) ** 2),
          ),
          bw: 2.4,
          seed: 18,
          mono: 900,
          noise: (i) => (i > 400 && i < 6e3 ? 7e-4 * Math.exp(-(((i - 2400) / 1500) ** 2)) : 0),
        }),
    },
    air: {
      f: Gt(12),
      make: () =>
        _o({
          f: Gt(12),
          parts: [
            [1, 1, 60],
            [2, 0.5, 90],
            [3, 0.22, 110],
            [4, 0.16, 130],
            [6, 0.07, 150],
          ],
          bw: 80,
          seed: 19,
          noise: (i) => 0.008 * Math.exp(-(((i - 900) / 900) ** 2)),
        }),
    },
    iron: {
      f: Gt(3),
      make: () =>
        _o({
          f: Gt(3),
          parts: [
            [1, 1, 12],
            [1.47, 0.5, 14],
            [2.09, 0.5, 12],
            [2.56, 0.3, 12],
            [3.41, 0.2, 14],
            [4.53, 0.1, 14],
            [6.2, 0.05, 16],
          ],
          bw: 12,
          seed: 20,
        }),
    },
    hum: {
      f: 100,
      make: () =>
        _o({
          f: 100,
          parts: [
            [1, 1, 1],
            [2, 0.5, 1],
            [3, 0.34, 1],
            [4, 0.2, 1],
            [5, 0.13, 1],
            [6, 0.12, 1],
            [8, 0.06, 1],
            [10, 0.045, 1],
            [12, 0.05, 1],
            [14, 0.03, 1],
            [16, 0.02, 1],
            [20, 0.016, 1],
          ],
          bw: 1,
          seed: 21,
          mono: 1e4,
        }),
    },
    sine: { f: Gt(8), make: () => _o({ f: Gt(8), parts: [[1, 1, 0.2]], bw: 0.2, seed: 22, mono: 1e4 }) },
    pink: { f: 1, make: () => qf((i) => (i < 20 ? 0 : 1 / Math.sqrt(i)), { seed: 31 }) },
    brown: { f: 1, make: () => qf((i) => (i < 24 ? 0 : 1 / i), { seed: 32 }) },
    room: {
      f: 1,
      make: () =>
        qf(
          (i) =>
            i < 28
              ? 0
              : (1 / Math.pow(i, 1.05) / (1 + (i / 900) ** 2)) *
                (1 + 0.8 * Math.exp(-(((i - 210) / 60) ** 2))),
          { seed: 33 },
        ),
    },
    hiss: {
      f: 1,
      make: () =>
        qf((i) => (i < 300 ? 0 : Math.exp(-(((i - 3600) / 2600) ** 2)) + 0.12), { seed: 34, sr: 32e3 }),
    },
    rip: {
      f: 1,
      make: function* () {
        let i = Eo(35),
          t = 3 * 48e3,
          [e, n] = [new Float32Array(t), new Float32Array(t)];
        for (let [s, a] of [
          [e, 3],
          [n, 4],
        ] as Array<[Float32Array, number]>) {
          let r = Eo(a + 40),
            l = 0,
            c = 1,
            u = 0;
          for (let x = 0; x < t; x++)
            (--u < 0 && ((u = 48e3 * (0.012 + i() * i() * 0.11)), (c = 0.35 + 0.65 * i())),
              r() < (3300 * c) / 48e3 ? (l = (r() * 2 - 1) * (0.25 + r() * r())) : (l *= 0.62),
              (s[x] = l * c),
              (x & 16383) === 0 && (yield));
          let f = new Pi(2100, 0.9),
            h = new Pi(4300, 0.9),
            d = new Pi(900, 1),
            p = new Pi(7e3, 0.6);
          for (let x = 0; x < 2; x++)
            for (let v = 0; v < t; v++) {
              let m = s[v];
              if (x === 0 && v > 4e3) continue;
              (f.run(m), h.run(m), d.run(m));
              let g = p.run(f.bp + 0.5 * h.bp + 0.5 * d.bp);
              (x === 1 && (s[v] = g), (v & 16383) === 0 && (yield));
            }
        }
        let o = 2400;
        for (let s of [e, n])
          for (let a = 0; a < o; a++) {
            let r = a / o;
            s[t - o + a] =
              s[t - o + a] * Math.cos((r * Math.PI) / 2) + s[o - a] * Math.sin((r * Math.PI) / 2);
          }
        return (rn([e, n], 0.5, { fade: 0 }), { ch: [e, n], sr: 48e3 });
      },
    },
    murmurA: { f: 1, make: () => X1(51, 260, [8, 9, 10, 12], 1) },
    murmurB: { f: 1, make: () => X1(52, 700, [12, 16, 18, 20, 24], 1) },
    murmurC: { f: 1, make: () => X1(53, 1300, [16, 18, 20, 22, 24, 27, 32], 1.5) },
  };
