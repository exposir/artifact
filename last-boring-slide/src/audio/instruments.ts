/**
 * [INPUT]: 依赖 ./dsp 的振荡器、噪声、滤波器、FFT 与归一化工具。
 * [OUTPUT]: X1、nA、iA、oA、sA、I3、aA、n0：乐器缓冲生成器与音域索引。
 * [POS]: audio 的离线音色合成层；catalog 生成缓存项，voices 用它选择采样音域。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */

import { Eo, Gt, Pi, So, Vn, We, en, hn, ii, rn } from "./dsp";

export function* X1(i, t, e, n) {
  let o = Eo(i),
    s = 32e3,
    a = Math.floor(8.2 * s) + (i % 5) * 9e3,
    r = new Float32Array(a),
    l = new Float32Array(a),
    c = [
      [700, 1150],
      [480, 1750],
      [350, 2100],
      [560, 900],
      [400, 800],
    ],
    u = [];
  for (let d = 0; d < 26; d++) {
    let p = Gt(e[d % e.length]) * (1 + (o() - 0.5) * 0.006),
      x = 0.07 + o() * 0.1,
      v = Math.floor(x * s),
      m = new Float32Array(v),
      [g, b] = c[Math.floor(o() * c.length)],
      y = (o() - 0.5) * 0.05;
    for (let S = 1; S * p < 4200; S++) {
      let M = p * S,
        w = Math.exp(-(((M - g) / 200) ** 2)) + 0.5 * n * Math.exp(-(((M - b) / 260) ** 2)) + 0.05 / S;
      if (w < 0.01) continue;
      let E = o() * So;
      for (let T = 0; T < v; T++) {
        let _ = T / v;
        ((m[T] += w * Math.sin(E) * Math.sin(Math.PI * Math.pow(_, 0.7)) ** 2),
          (E += (So * M * (1 + y * _)) / s));
      }
    }
    (u.push(m), d % 2 && (yield));
  }
  for (let d = 0; d < t; d++) {
    let p = u[Math.floor(o() * u.length)],
      x = Math.floor(o() * a),
      v = o(),
      m = Math.pow(o(), 2) * (0.6 + 0.4 * Math.sin((x / a) * So * 3 + i)),
      g = m * Math.sqrt(1 - v),
      b = m * Math.sqrt(v),
      y = 0.94 + o() * 0.12;
    for (let S = 0, M = 0; M < p.length - 1; S++, M += y) {
      let w = M | 0,
        E = p[w] + (p[w + 1] - p[w]) * (M - w),
        T = (x + S) % a;
      ((r[T] += E * g), (l[T] += E * b));
    }
    d % 40 === 0 && (yield);
  }
  let f = 0;
  for (let d = 0; d < a; d++) f += r[d] * r[d];
  let h = 0.1 / Math.sqrt(f / a);
  for (let d of [r, l]) for (let p = 0; p < a; p++) d[p] *= h;
  return { ch: [r, l], sr: s };
}
export function* nA(i, t) {
  let e = i > 400 ? 2 : 2.8,
    n = hn(e)[0],
    o = Eo(t),
    s = 48e3 / i - 0.5,
    a = Math.floor(s),
    r = s - a,
    l = new Float32Array(a + 2),
    c = a + 1,
    u = 0;
  for (let b = 0; b < c; b++) ((u += (o() * 2 - 1 - u) * 0.42), (l[b] = u));
  let f = Math.floor(a * 0.19),
    h = l.slice();
  for (let b = 0; b < c; b++) l[b] = h[b] - 0.85 * h[(b + f) % c];
  let d = 0,
    p = 0,
    x = Math.exp(-6.91 / (i * (i > 400 ? 1.5 : 2.4))),
    v = 0.36;
  for (let b = 0; b < n.length; b++) {
    let y = l[d],
      S = l[(d + 1) % c];
    p = (y + (S - y) * (1 - r)) * (1 - v) + p * v;
    let w = p * x;
    ((n[b] = y), (l[d] = w), (d = (d + 1) % c), (b & 8191) === 0 && (yield));
  }
  let m = new Pi(210, 1.6),
    g = new Pi(3600, 0.6);
  for (let b = 0; b < n.length; b++) (m.run(n[b]), (n[b] = g.run(n[b] + m.bp * 0.7) * Math.min(1, b / 40)));
  return (rn([n], 0.3, { fade: 0.5 }), { ch: [n], sr: 48e3 });
}
export function iA(i, t) {
  let e = hn(1.5)[0],
    n = Eo(t),
    o = Vn(520 / i, 0.35, 1.5);
  return (
    We(e, i, 0.9, o, { atk: 0.002 }),
    We(e, i * 3.932, 0.16, o * 0.28, { atk: 0.001 }),
    We(e, i * 9.24, 0.05, o * 0.09),
    We(e, i * 2, 0.03, o * 0.5, { atk: 0.003 }),
    en(
      e,
      n,
      0,
      0.014,
      "lp",
      () => 1400,
      0.7,
      (s) => 0.16 * Math.exp(-4 * s),
    ),
    rn([e], 0.3, { fade: 0.2 }),
    { ch: [e], sr: 48e3 }
  );
}
export function oA(i, t) {
  let e = Eo(t),
    [n, o] = hn(3.4, 2);
  for (let [s, a, r] of [
    [1, 0.9, 2.8],
    [2.003, 0.13, 1.6],
    [2.756, 0.1, 0.8],
    [5.404, 0.03, 0.35],
  ])
    for (let l of [n, o]) We(l, i * s * (1 + (e() - 0.5) * 0.0012), a, r, { atk: 0.012, ph: e() * 0.5 });
  return (rn([n, o], 0.3, { fade: 0.6 }), { ch: [n, o], sr: 48e3 });
}
export function sA(i) {
  let t = hn(0.5)[0];
  return (
    ii(
      t,
      0,
      0.46,
      () => i,
      (e) => Math.sin(Math.PI * Math.pow(e, 0.3)) ** 2,
    ),
    rn([t], 0.3, { fade: 0.02 }),
    { ch: [t], sr: 48e3 }
  );
}
export function I3(i) {
  let t = Eo(i),
    e = 48e3,
    n = Math.floor(0.22 * e),
    o = new Float32Array(n + 200),
    s = Gt(8),
    a = [
      [700, 1150],
      [480, 1750],
      [350, 2100],
      [560, 900],
      [400, 800],
    ][i % 5];
  for (let r = 1; r * s < 4200; r++) {
    let l = s * r,
      c = Math.exp(-(((l - a[0]) / 200) ** 2)) + 0.4 * Math.exp(-(((l - a[1]) / 260) ** 2)) + 0.05 / r;
    if (c < 0.01) continue;
    let u = t() * So;
    for (let f = 0; f < n; f++) {
      let h = f / n;
      ((o[f] += c * Math.sin(u) * Math.sin(Math.PI * Math.pow(h, 0.6)) ** 2),
        (u += (So * l * (1 + 0.012 * Math.sin(h * 9 + i))) / e));
    }
  }
  return (rn([o], 0.3), { ch: [o], sr: e });
}
export var aA = (i) =>
    function () {
      let t = i(),
        e = (n) => (n.ch.forEach((o) => o.reverse()), n);
      return t && t.next
        ? (function* () {
            return e(yield* t);
          })()
        : e(t);
    },
  n0: Record<string, number[]> = {
    pluck: [4, 8, 16, 32],
    marimba: [2, 4, 8, 16, 32],
    glass: [8, 16, 32],
    dot: [8, 16, 32],
    rpluck: [4, 8, 16],
    rmarimba: [4, 8, 16],
    rglass: [8, 16, 32],
    voice: [8],
  };
