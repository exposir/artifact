/**
 * [INPUT]: 依赖 ./dsp 的振荡器、噪声、滤波器与归一化工具。
 * [OUTPUT]: SfxDef、QT 与 SrA（tick 至 wave 的 SFX 定义表）。
 * [POS]: audio 的前半 SFX 数据块；与 sfx-b 共同组成完整 Sr 表。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */

import { Gt, Pi, We, en, hn, ii, jn, nn, qn, rn } from "./dsp";

export type SfxDef = [
  count: number,
  gain: number,
  config: { room?: number; hall?: number; jit?: number; prio?: number; gap?: number },
  make: (random: () => number, variant?: number) => any,
];

export var QT = (i: () => number, t: number): Float32Array => {
    let e = hn(0.16)[0],
      n = 165 + i() * 50;
    (We(e, n, 0.9, 0.07, { atk: 0.0012 }),
      We(e, n * 2.63, 0.3, 0.035),
      We(e, 1180 + i() * 300, 0.13, 0.02, { at: 0.001 }),
      en(
        e,
        i,
        0,
        0.016,
        "bp",
        () => 1500 + t * 90,
        0.8,
        (s) => 0.55 * nn(s, 5),
      ));
    let o = 0.058 + i() * 0.018;
    return (
      en(
        e,
        i,
        o,
        0.01,
        "bp",
        () => 2300,
        0.9,
        (s) => 0.2 * nn(s, 5),
      ),
      We(e, n * 1.5, 0.16, 0.04, { at: o, atk: 0.001 }),
      rn([e], 1)
    );
  };
export var SrA: Record<string, SfxDef> = {
    tick: [
      4,
      0.12,
      { room: 0.25, jit: 0.03, prio: 1 },
      (i) => {
        let t = hn(0.09)[0];
        return (
          We(t, 2350 * (1 + i() * 0.05), 0.5, 0.022, { atk: 5e-4 }),
          We(t, 3900 * (1 + i() * 0.05), 0.26, 0.014),
          We(t, 1020, 0.34, 0.03, { atk: 8e-4 }),
          en(
            t,
            i,
            0,
            0.003,
            "lp",
            () => 5200,
            0.7,
            (e) => 0.5 * (1 - e),
          ),
          rn([t], 1)
        );
      },
    ],
    click: [
      3,
      0.125,
      { room: 0.12, jit: 0.02, prio: 0 },
      (i) => {
        let t = hn(0.1)[0];
        return (
          We(t, 1250 + i() * 60, 0.5, 0.028, { atk: 8e-4 }),
          We(t, 560, 0.5, 0.035, { atk: 0.001 }),
          en(
            t,
            i,
            0,
            0.006,
            "lp",
            () => 4200,
            0.7,
            (e) => 0.4 * (1 - e),
          ),
          en(
            t,
            i,
            0.052,
            0.004,
            "bp",
            () => 2600,
            1,
            (e) => 0.22 * (1 - e),
          ),
          We(t, 1500, 0.14, 0.02, { at: 0.052 }),
          rn([t], 1)
        );
      },
    ],
    type: [6, 0.12, { room: 0.2, jit: 0.04, prio: 0 }, QT],
    select: [
      1,
      0.11,
      { room: 0.1, hall: 0.22, jit: 0, prio: 0 },
      (i) => {
        let [t, e] = hn(0.62, 2),
          n = (o, s, a, r) => {
            for (let [l, c, u] of [
              [t, 1 - r, 1],
              [e, r, 1.0016],
            ])
              (We(l, s * u, a * c, 0.42, { at: o, atk: 0.004 }),
                We(l, s * 2 * u, a * 0.16 * c, 0.2, { at: o, atk: 0.003 }),
                We(l, s * 2.756, a * 0.1 * c, 0.09, { at: o, atk: 0.002 }),
                We(l, s * 0.5, a * 0.18 * c, 0.3, { at: o, atk: 0.01 }));
          };
        (n(0, Gt(24), 0.75, 0.4), n(0.072, Gt(33), 1, 0.62));
        for (let o of [t, e])
          ii(
            o,
            0.05,
            0.16,
            () => Gt(33) * 1.5,
            (s) => 0.05 * Math.sin(Math.PI * s) ** 2 * s,
          );
        return rn([t, e], 1, { fade: 0.03 });
      },
    ],
    delete: [
      2,
      0.17,
      { room: 0, jit: 0.02, prio: 0 },
      (i) => {
        let t = hn(0.13)[0];
        return (
          ii(
            t,
            0,
            0.085,
            (e) => jn(165, 62, Math.sqrt(e)),
            (e) => 0.9 * Math.min(1, e * 40) * (e < 0.8 ? nn(e, 1.6) : nn(e, 1.6) * (1 - e) * 5),
          ),
          en(
            t,
            i,
            0,
            0.03,
            "lp",
            (e) => jn(2600, 500, e),
            0.7,
            (e) => 0.5 * nn(e, 4),
          ),
          en(
            t,
            i,
            0.074,
            0.008,
            "bp",
            () => 900,
            1,
            (e) => 0.3 * (1 - e),
          ),
          rn([t], 1, { fade: 0.012 })
        );
      },
    ],
    whoosh: [
      3,
      0.16,
      { room: 0.1, hall: 0.12, jit: 0.05, prio: 2 },
      (i, t) => {
        let [e, n] = hn(0.95, 2),
          o = 0.46 + i() * 0.1,
          s = (r) => {
            let l = r < o ? qn(r / o) : qn((1 - r) / (1 - o));
            return l * l;
          },
          a = (r) =>
            260 +
            1500 * Math.pow(r < o ? qn(r / o) : qn((1 - r) / (1 - o)), 1.6) * (r < o ? 1 : 0.8) +
            200 * r;
        (en(e, i, 0, 0.9, "bp", a, 0.8, (r) => s(r) * (1.25 - r * 0.9)),
          en(
            n,
            i,
            0.015,
            0.9,
            "bp",
            (r) => a(r) * 1.05,
            0.8,
            (r) => s(r) * (0.45 + r * 0.9),
          ));
        for (let r of [e, n])
          en(
            r,
            i,
            0,
            0.9,
            "lp",
            (l) => 160 + 160 * s(l),
            0.7,
            (l) => s(l) * 0.7,
          );
        return rn([e, n], 1);
      },
    ],
    thud: [
      3,
      0.26,
      { room: 0.25, hall: 0.05, jit: 0.04, prio: 2 },
      (i) => {
        let t = hn(0.6)[0];
        return (
          ii(
            t,
            0,
            0.5,
            (e) => 44 + 40 * nn(e, 14),
            (e) => nn(e, 6) * Math.min(1, e * 90),
          ),
          We(t, 118 + i() * 12, 0.4, 0.16, { atk: 0.003 }),
          We(t, 205 + i() * 20, 0.2, 0.09, { atk: 0.002 }),
          en(
            t,
            i,
            0,
            0.07,
            "lp",
            (e) => jn(1400, 200, e),
            0.7,
            (e) => 0.5 * nn(e, 4),
          ),
          rn([t], 1)
        );
      },
    ],
    snap: [
      3,
      0.18,
      { room: 0.3, jit: 0.05, prio: 2 },
      (i) => {
        let t = hn(0.14)[0];
        return (
          en(
            t,
            i,
            0,
            0.012,
            "bp",
            () => 2100,
            0.7,
            (e) => 1 * nn(e, 4),
          ),
          We(t, 880 + i() * 120, 0.42, 0.032, { atk: 6e-4 }),
          We(t, 1640 + i() * 200, 0.26, 0.022),
          en(
            t,
            i,
            0.004,
            0.06,
            "bp",
            () => 1300,
            0.9,
            (e) => 0.2 * nn(e, 5),
          ),
          rn([t], 1)
        );
      },
    ],
    riser: [
      1,
      0.17,
      { hall: 0.25, jit: 0, prio: 4 },
      function* (i) {
        let [t, e] = hn(2.4, 2);
        for (let [n, o] of [
          [t, 1],
          [e, 1.004],
        ] as Array<[Float32Array, number]>) {
          for (let s = 0; s < 5; s++, yield)
            ii(
              n,
              0,
              2.3,
              (a) => Gt(4) * o * Math.pow(2, (s * 1 + a * 1.2) % 5) * (1 + 0.002 * s),
              (a) => {
                let r = ((s + a * 1.2) % 5) / 5;
                return (
                  (0.22 * Math.sin(Math.PI * r) ** 2 * Math.pow(a, 1.7) * (a > 0.97 ? (1 - a) / 0.03 : 1)) /
                  (1 + r * 2.4)
                );
              },
            );
          (yield,
            en(
              n,
              i,
              0,
              2.3,
              "bp",
              (s) => 300 * Math.pow(9, s),
              1.1,
              (s) => 0.2 * Math.pow(s, 2.4) * (s > 0.97 ? (1 - s) / 0.03 : 1),
            ));
        }
        return rn([t, e], 1);
      },
    ],
    boom: [
      2,
      0.36,
      { hall: 0.3, jit: 0.03, prio: 3 },
      function* (i) {
        let [t, e] = hn(2.4, 2);
        for (let [n, o] of [
          [t, 1],
          [e, 1.003],
        ] as Array<[Float32Array, number]>)
          (ii(
            n,
            0,
            2.3,
            (s) => (36.7 + 46 * nn(s, 40)) * o,
            (s) => nn(s, 3.1) * Math.min(1, s * 240),
          ),
            ii(
              n,
              0,
              1.2,
              (s) => (73.4 + 30 * nn(s, 22)) * o,
              (s) => 0.62 * nn(s, 4.2) * Math.min(1, s * 160),
            ),
            We(n, Gt(3) * o, 0.34, 0.7, { atk: 0.012 }),
            We(n, Gt(4.5) * o, 0.16, 0.45, { atk: 0.01 }),
            yield,
            en(
              n,
              i,
              0,
              1.9,
              "lp",
              (s) => 90 + 560 * nn(s, 6),
              0.6,
              (s) => 0.8 * nn(s, 3.4),
            ),
            yield,
            en(
              n,
              i,
              0,
              0.1,
              "lp",
              (s) => jn(1700, 300, s),
              0.7,
              (s) => 0.3 * nn(s, 3),
            ));
        for (let n of [t, e]) for (let o = 0; o < n.length; o++) n[o] = Math.tanh(n[o] * 1.7);
        return rn([t, e], 1, { fade: 0.2 });
      },
    ],
    shimmer: [
      2,
      0.1,
      { hall: 0.6, jit: 0, prio: 3 },
      (i) => {
        let [t, e] = hn(2.2, 2),
          n = [16, 18, 20, 22, 24, 27, 30, 32, 33, 36, 40, 44, 48];
        for (let o = 0; o < 46; o++) {
          let s = Gt(n[Math.floor(i() * n.length)] * (i() < 0.25 ? 2 : 1)),
            a = Math.pow(i(), 1.4) * 1.25,
            r = (0.2 + i() * 0.5) * (700 / (s + 400)),
            l = i();
          (We(t, s * (1 + (i() - 0.5) * 0.002), r * (1 - l), 0.5 + i() * 0.5, {
            at: a,
            atk: 0.006,
            ph: i() * 6,
          }),
            We(e, s * (1 + (i() - 0.5) * 0.002), r * l, 0.5 + i() * 0.5, { at: a, atk: 0.006, ph: i() * 6 }));
        }
        return rn([t, e], 1, { fade: 0.3 });
      },
    ],
    pop: [
      4,
      0.14,
      { room: 0.2, jit: 0.08, prio: 2 },
      (i) => {
        let t = hn(0.12)[0];
        return (
          ii(
            t,
            0,
            0.07,
            (e) => 230 + 520 * e * e + i() * 0.5,
            (e) => nn(e, 3) * Math.min(1, e * 14) * (1 - e),
          ),
          en(
            t,
            i,
            0,
            0.006,
            "bp",
            () => 900,
            0.8,
            (e) => 0.22 * (1 - e),
          ),
          rn([t], 1, { fade: 0.01 })
        );
      },
    ],
    drip: [
      4,
      0.12,
      { room: 0.1, hall: 0.3, jit: 0.08, prio: 3 },
      (i, t) => {
        let e = hn(0.32)[0],
          n = 620 + t * 130;
        return (
          We(e, 1900, 0.12, 0.01),
          ii(
            e,
            0.012,
            0.2,
            (o) => n * (1 + 0.75 * o * o),
            (o) => nn(o, 4.4) * Math.min(1, o * 22) * (o > 0.9 ? (1 - o) * 10 : 1),
          ),
          ii(
            e,
            0.1,
            0.14,
            (o) => n * 1.7 * (1 + 0.5 * o * o),
            (o) => 0.26 * nn(o, 5) * Math.min(1, o * 20) * (o > 0.9 ? (1 - o) * 10 : 1),
          ),
          rn([e], 1)
        );
      },
    ],
    creak: [
      4,
      0.14,
      { room: 0.35, hall: 0.12, jit: 0.1, prio: 3 },
      (i, t) => {
        let n = hn(1.3)[0],
          o = new Float32Array(n.length),
          s = 0.02,
          a = 34 + i() * 22,
          r = a * (1.5 + i());
        for (; s < 1.1;) {
          let c = s / 1.1,
            u = jn(a, r, Math.sin(c * Math.PI * (0.6 + 0.4 * i()))) * (1 + 0.12 * Math.sin(c * 23)),
            f = Math.sin(Math.PI * Math.min(1, c * 1.02)) * (0.5 + 0.5 * i()),
            h = Math.floor(s * 48e3);
          for (let d = 0; d < 40; d++) o[h + d] += f * (i() * 2 - 1) * 0.4 + (d < 14 ? f : 0);
          s += (1 / u) * (0.85 + 0.3 * i());
        }
        let l: Array<[InstanceType<typeof Pi>, number]> = [
          [310 + i() * 60, 14, 1],
          [540 + i() * 90, 18, 0.9],
          [890 + i() * 120, 16, 0.6],
          [1380 + i() * 150, 14, 0.35],
          [2300, 8, 0.16],
        ].map(([c, u, f]) => [new Pi(c, u), f] as [InstanceType<typeof Pi>, number]);
        for (let c = 0; c < n.length; c++) {
          let u = 0;
          for (let [f, h] of l) (f.run(o[c]), (u += f.bp * h));
          n[c] = u;
        }
        return rn([n], 1, { fade: 0.05 });
      },
    ],
    wave: [
      2,
      0.15,
      { hall: 0.12, jit: 0.06, prio: 3 },
      function* (i) {
        let [t, e] = hn(3.6, 2),
          n = (o) => (o < 0.38 ? Math.pow(qn(o / 0.38), 1.6) : Math.pow(1 - (o - 0.38) / (1 - 0.38), 2.1));
        for (let [o, s] of [
          [t, 0],
          [e, 0.04],
        ] as Array<[Float32Array, number]>)
          (en(
            o,
            i,
            s,
            3.5,
            "lp",
            (a) => 180 + 1500 * n(a),
            0.6,
            (a) => n(a),
          ),
            yield,
            en(
              o,
              i,
              s + 0.25,
              3.2,
              "bp",
              (a) => 3600 - 1300 * a,
              0.7,
              (a) => 0.16 * Math.pow(n(a), 1.4) * (0.7 + 0.3 * Math.sin(a * 60 + s * 40)),
            ),
            yield,
            en(
              o,
              i,
              0,
              3.3,
              "lp",
              () => 130,
              0.7,
              (a) => 0.9 * n(a),
            ));
        return rn([t, e], 1, { fade: 0.2 });
      },
    ],
};
