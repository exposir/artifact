/**
 * [INPUT]: 依赖 engine/math 的 Ct/K 与 11-futures/terrainNoise。
 * [OUTPUT]: 提供山脊表、Sh/En 高度函数、s2 地形网格与 a2 植被权重。
 * [POS]: 11-futures 的地形几何层；把噪声场采样为网格与生态分布。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */
import { Ct, K } from "../../engine/math";
import * as THREE from "three";
import { ho, xi, Yi, Dr, vi, n2 } from "./terrainNoise";

var WR = [
    [-52, 16, 9, 15],
    [-40, -10, 12, 15],
    [-33, -32, 11, 13],
    [-42, -70, 16, 18],
    [-60, -95, 18, 22],
  ],
  XR = [
    [60, -22, 15, 15],
    [42, -28, 12.5, 12],
    [27, -35, 9.5, 9.5],
    [15, -40, 6.2, 7],
    [8, -42, 4.4, 5],
    [4, -42.6, 2.2, 4],
  ],
  YR = [
    [40, 14, 8, 12],
    [32, -2, 9.5, 11],
    [30, -12, 6, 8],
  ],
  zb = [
    [4.6, 28],
    [3.4, 25.6],
    [1.6, 23.6],
    [0.1, 21.8],
    [-0.55, 20.4],
    [0.2, 19],
    [2.2, 18.2],
    [4.6, 17.6],
    [7, 16.4],
    [9, 14.8],
    [10.4, 13],
  ];
function wh(i) {
  let t = zb.length - 1,
    e = Ct(i) * t,
    n = Math.min(t - 1, Math.floor(e)),
    o = e - n,
    s = (f) => zb[Ct(f, 0, t)],
    a = s(n - 1),
    r = s(n),
    l = s(n + 1),
    c = s(n + 2),
    u = (f) =>
      0.5 *
      (2 * r[f] +
        (-a[f] + l[f]) * o +
        (2 * a[f] - 5 * r[f] + 4 * l[f] - c[f]) * o * o +
        (-a[f] + 3 * r[f] - 3 * l[f] + c[f]) * o * o * o);
  return [u(0), u(1)];
}
var i2 = Array.from({ length: 90 }, (i, t) => wh(t / 89)),
  o2 = (i, t) => {
    if (t < 11 || t > 31 || i < -3 || i > 13) return 9;
    let e = 81;
    for (let n = 0; n < i2.length; n++) {
      let o = i2[n][0] - i,
        s = i2[n][1] - t,
        a = o * o + s * s;
      a < e && (e = a);
    }
    return Math.sqrt(e);
  },
  Mh = (i, t) =>
    vi(0, 1, 1 - Math.hypot((i + 22) / 11, (t + 16) / 17)) * vi(-0.2, 0.5, 1) +
    vi(0, 0.9, 1 - Math.hypot((i - 21) / 5, (t - 1) / 9)),
  Tc = (i, t) => vi(0, 0.5, 1 - Math.hypot((i - 17.5) / 15, (t + 35) / 8.5));
function Sh(i, t) {
  let e = Yi(i * 0.045 + 4, t * 0.045, 3) * 5,
    n = Yi(i * 0.045 - 9, t * 0.045 + 5, 3) * 5,
    o = i + e,
    s = t + n,
    a = -3.6;
  if (
    ((a = Dr(a, n2(o, s, WR), 2)),
    (a = Dr(a, n2(i + e * 0.35, t + n * 0.35, XR), 1.6)),
    (a = Dr(a, n2(o, s, YR), 2)),
    (a = Dr(
      a,
      (1.9 + 3.4) * Math.exp(-(((i + e * 0.3 - 9.3) / 4.4) ** 2 + ((t + n * 0.3 + 10) / 3.4) ** 2)) - 3.4,
      1,
    )),
    (a = Dr(
      a,
      (1.1 + 3.4) * Math.exp(-(((i + e * 0.3 + 9) / 2.2) ** 2 + ((t + n * 0.3 + 27) / 2) ** 2)) - 3.4,
      1,
    )),
    t < -60)
  ) {
    let d = vi(8, 34, Math.abs(i + 5 + e * 0.6)),
      p = 1 - Math.abs(Yi(i * 0.022 + 11, t * 0.03, 5)) * 1.9,
      x = vi(-72, -118, t) * d;
    a = Dr(
      a,
      x * (7 + 17 * Math.max(0, p) * vi(0, 60, Math.abs(i))) * (0.55 + 0.45 * vi(0, 1, p)) - 3.4 * (1 - x),
      2,
    );
  }
  a += Yi(i * 0.16, t * 0.16, 4) * 0.17 * Ct(a + 2.4, 0, 7);
  let r = vi(0, 1, 1 - Math.hypot((i + 17) / 9, (t + 27) / 10));
  if (r > 0 && a > -1 && a < 6) {
    let d = (a + 1) / 7;
    a = K(a, -1 + 7 * vi(0.16, 0.6, d), r * 0.85);
  }
  let l =
      (i < -1.7
        ? 4.4 - 0.085 * (i + 1.7)
        : 4.4 - 0.02 * (i + 1.7) - 0.19 * Math.max(0, i - 0.2) - 0.012 * Math.max(0, i - 2) ** 2) +
      (t > 20 ? 0.03 * (t - 20) : 0),
    c = 16.6 + Yi(i * 0.2, 3, 3) * 1.6 - 0.1 * Math.max(0, i),
    u = K(-3.6, l, vi(c - 7.5, c + 1.4, t)) + Yi(i * 0.33, t * 0.33, 3) * 0.22,
    f = vi(6, 12, t);
  a = K(a, Dr(a, u, 0.8), f);
  let h = Math.hypot(i - xi.x, t - xi.z);
  return ((a = K(a, Math.max(a, 4.46), vi(1.6, 0.3, h) * 0.8)), a);
}
function En(i, t) {
  let e = Sh(i, t),
    n = Math.min(1, Mh(i, t));
  if (n > 0.01 && e > 0.35 && e < 7.5) {
    let a = e / 0.42,
      r = Math.floor(a),
      l = a - r;
    e = K(e, (r + vi(0.62, 0.98, l)) * 0.42, n * 0.9);
  }
  let o = Tc(i, t);
  if (o > 0.01 && e > 0.3) {
    let a = e / 0.42,
      r = Math.floor(a),
      l = a - r;
    e = K(e, (r + vi(0.62, 0.96, l)) * 0.42, o * 0.9);
  }
  return e;
}
function s2(i, t = 480, e = 570, n = 4, o = 235, s = 0.95) {
  let a = (t + 1) * (e + 1),
    r = new Float32Array(a * 3),
    l = new Float32Array(a * 3),
    c = new Float32Array(a * 4),
    u = 0,
    f = new Float32Array(a);
  for (let v = 0; v <= t; v++) {
    let m = n * Math.pow(o / n, v / t),
      g = ho.z - m;
    for (let b = 0; b <= e; b++, u++) {
      let y = m * s * ((2 * b) / e - 1),
        S = i(y, g);
      ((f[u] = S),
        (r[u * 3] = y),
        (r[u * 3 + 1] = S),
        (r[u * 3 + 2] = g),
        (c[u * 4] = o2(y, g)),
        (c[u * 4 + 1] = Math.min(1, Mh(y, g))),
        (c[u * 4 + 2] = a2(y, g, S)),
        (c[u * 4 + 3] = Tc(y, g)));
    }
  }
  let h = (v, m) => Ct(v, 0, t) * (e + 1) + Ct(m, 0, e);
  for (let v = 0, m = 0; v <= t; v++)
    for (let g = 0; g <= e; g++, m++) {
      let b = h(v, g - 1),
        y = h(v, g + 1),
        S = h(v - 1, g),
        M = h(v + 1, g),
        w = r[y * 3] - r[b * 3] || 1,
        E = (f[y] - f[b]) / w,
        T = r[M * 3 + 2] - r[S * 3 + 2],
        _ = r[m * 3],
        R = f[S],
        k = (f[M] - R - E * (r[M * 3] - r[S * 3])) / T,
        P = 1 / Math.hypot(E, 1, k);
      ((l[m * 3] = -E * P), (l[m * 3 + 1] = P), (l[m * 3 + 2] = -k * P));
    }
  let d = new Uint32Array(t * e * 6),
    p = 0;
  for (let v = 0; v < t; v++)
    for (let m = 0; m < e; m++) {
      let g = v * (e + 1) + m,
        b = g + 1,
        y = g + e + 1,
        S = y + 1;
      ((d[p++] = g), (d[p++] = b), (d[p++] = y), (d[p++] = b), (d[p++] = S), (d[p++] = y));
    }
  let x = new THREE.BufferGeometry();
  return (
    x.setAttribute("position", new THREE.BufferAttribute(r, 3)),
    x.setAttribute("normal", new THREE.BufferAttribute(l, 3)),
    x.setAttribute("aM", new THREE.BufferAttribute(c, 4)),
    x.setIndex(new THREE.BufferAttribute(d, 1)),
    x
  );
}
function a2(i, t, e) {
  if (e < 0.55 || t > 13) return 0;
  let n = Yi(i * 0.09 + 20, t * 0.09 - 8, 3),
    o = vi(-0.22, 0.12, n + 0.04 * Math.max(0, e - 3));
  return (
    (o *= 1 - Math.min(1, Mh(i, t) * 1.15)),
    (o *= 1 - vi(0.22, 0.55, Tc(i, t))),
    (o *= vi(0.5, 0.9, e)),
    (o *= 1 - vi(13, 19, e + n * 4)),
    o
  );
}

export { WR, XR, YR, zb, wh, i2, o2, Mh, Tc, Sh, En, s2, a2 };
