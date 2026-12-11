/**
 * [INPUT]: 浏览器 Web Audio 与 Float32Array 原生能力。
 * [OUTPUT]: So、Gt、Vn、jn、qn、Eo、hn、Pi、We、ii、en、rn、ZT、JT、L3、_o、qf、nn、e0 等 DSP 基础能力。
 * [POS]: audio 的确定性合成底层；上层音色、SFX、bed 与混音模块只读取这里的数学和缓冲区原语。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */

export var So = Math.PI * 2,
  $T = 36.708,
  Gt = (i) => $T * i,
  Vn = (i, t = 0, e = 1) => (i < t ? t : i > e ? e : i),
  jn = (i, t, e) => i + (t - i) * e,
  qn = (i) => ((i = Vn(i)), i * i * (3 - 2 * i));
export function Eo(i) {
  let t = (i * 2654435761) >>> 0 || 1;
  return () => ((t ^= t << 13), (t >>>= 0), (t ^= t >>> 17), (t ^= t << 5), (t >>>= 0), t / 4294967296);
}
export var hn = (i, t = 1, e = 48e3) => Array.from({ length: t }, () => new Float32Array(Math.ceil(i * e))),
  Pi = class {
    declare a: number;
    declare b: number;
    declare lp: number;
    declare bp: number;
    declare hp: number;
    declare sr: number;
    declare k: number;
    declare a1: number;
    declare a2: number;
    declare a3: number;
    constructor(t: number, e = 0.7, n = 48e3) {
      ((this.a = 0), (this.b = 0), (this.lp = this.bp = this.hp = 0), (this.sr = n), t && this.set(t, e));
    }
    set(t: number, e = 0.7): void {
      let n = Math.tan((Math.PI * Math.min(t, this.sr * 0.45)) / this.sr);
      ((this.k = 1 / e),
        (this.a1 = 1 / (1 + n * (n + this.k))),
        (this.a2 = n * this.a1),
        (this.a3 = n * this.a2));
    }
    run(t: number): number {
      let e = t - this.b,
        n = this.a1 * this.a + this.a2 * e,
        o = this.b + this.a2 * this.a + this.a3 * e;
      return (
        (this.a = 2 * n - this.a),
        (this.b = 2 * o - this.b),
        (this.lp = o),
        (this.bp = n * this.k),
        (this.hp = t - this.k * n - o),
        o
      );
    }
  };
export function We(i, t, e, n, { at: o = 0, ph: s = 0, atk: a = 0, sr: r = 48e3 } = {}) {
  if (t > r * 0.42 || t < 8) return;
  let l = Math.floor(o * r),
    c = i.length,
    u = Math.exp(-6.91 / (n * r)),
    f = (So * t) / r,
    h = Math.cos(f) * u,
    d = Math.sin(f) * u,
    p = e * Math.sin(s),
    x = e * Math.cos(s),
    v = Math.max(1, a * r),
    m = 0,
    g = Math.min(c, l + Math.ceil(n * r * 1.5));
  for (; l < g; l++, m++) {
    i[l] += m < v ? p * (0.5 - 0.5 * Math.cos((Math.PI * m) / v)) : p;
    let b = p * h + x * d;
    ((x = x * h - p * d), (p = b));
  }
}
export function ii(i, t, e, n, o, { sr: s = 48e3, ph: a = 0 } = {}) {
  let r = Math.floor(t * s),
    l = Math.floor(e * s),
    c = a;
  for (let u = 0; u < l && r + u < i.length; u++) {
    let f = u / l;
    ((i[r + u] += Math.sin(c) * o(f)), (c += (So * n(f)) / s));
  }
}
export function en(i, t, e, n, o, s, a, r, { sr: l = 48e3 } = {}) {
  let c = new Pi(0, 1, l),
    u = Math.floor(e * l),
    f = Math.floor(n * l);
  for (let h = 0; h < f && u + h < i.length; h++) {
    let d = h / f;
    ((h & 15) === 0 && c.set(s(d), a), c.run(t() * 2 - 1), (i[u + h] += c[o] * r(d)));
  }
}
export function rn(i, t, { fade: e = 0.004, sr: n = 48e3, dc: o = !0 } = {}) {
  let s = 0;
  for (let r of i) {
    if (o) {
      let c = 0,
        u = 0,
        f = 1 - (So * 18) / n;
      for (let h = 0; h < r.length; h++) {
        let d = r[h];
        ((u = d - c + f * u), (c = d), (r[h] = u));
      }
    }
    let l = Math.floor(e * n);
    for (let c = 0; c < l; c++) r[r.length - 1 - c] *= c / l;
    for (let c = 0; c < r.length; c++) {
      let u = Math.abs(r[c]);
      u > s && (s = u);
    }
  }
  let a = s ? t / s : 0;
  for (let r of i) for (let l = 0; l < r.length; l++) r[l] *= a;
  return i;
}
export var W1 = {};
export function ZT(i) {
  if (W1[i]) return W1[i];
  let t = new Float32Array(i / 2),
    e = new Float32Array(i / 2);
  for (let n = 0; n < i / 2; n++) ((t[n] = Math.cos((So * n) / i)), (e[n] = Math.sin((So * n) / i)));
  return (W1[i] = { c: t, s: e });
}
export function* JT(i, t) {
  let e = i.length;
  for (let s = 1, a = 0; s < e; s++) {
    let r = e >> 1;
    for (; a & r; r >>= 1) a ^= r;
    if (((a ^= r), s < a)) {
      let l = i[s];
      ((i[s] = i[a]), (i[a] = l), (l = t[s]), (t[s] = t[a]), (t[a] = l));
    }
    (s & 65535) === 0 && (yield);
  }
  yield;
  let { c: n, s: o } = ZT(e);
  for (let s = 2; s <= e; s <<= 1) {
    let a = s >> 1,
      r = e / s;
    for (let l = 0, c = 0; l < e; l += s) {
      for (let u = 0, f = 0; u < a; u++, f += r) {
        let h = l + u,
          d = h + a,
          p = n[f],
          x = o[f],
          v = i[d] * p - t[d] * x,
          m = i[d] * x + t[d] * p;
        ((i[d] = i[h] - v), (t[d] = t[h] - m), (i[h] += v), (t[h] += m));
      }
      (c += a) >= 4e4 && ((c = 0), yield);
    }
    yield;
  }
}
export function* L3(i, { seed: t = 1, sr: e = 32e3, rms: n = 0.1, mono: o = 170 } = {}) {
  let s = i.length,
    a = s * 2,
    r = new Float32Array(a),
    l = new Float32Array(a),
    c = Eo(t),
    u = Math.floor((o / e) * a);
  for (let f = 1; f < s; f++) {
    let h = i[f];
    if (h > 1e-9) {
      let d = c() * So,
        p = f < u ? d : c() * So,
        x = h * Math.cos(d),
        v = h * Math.sin(d),
        m = h * Math.cos(p),
        g = h * Math.sin(p);
      ((r[f] = x - g), (l[f] = v + m), (r[a - f] = x + g), (l[a - f] = -v + m));
    }
    (f & 32767) === 0 && (yield);
  }
  (yield, yield* JT(r, l));
  for (let f of [r, l]) {
    let h = 0;
    for (let p = 0; p < a; p++) h += f[p] * f[p];
    let d = n / Math.sqrt(h / a || 1);
    for (let p = 0; p < a; p++) f[p] *= d;
    yield;
  }
  return { ch: [r, l], sr: e };
}
export function* _o({
  f: i,
  parts: t,
  bw: e = 30,
  seed: n = 1,
  N: o = 1 << 18,
  sr: s = 32e3,
  mono: a = 170,
  noise: r = null,
  rms: l = 0.1,
}) {
  let c = o >> 1,
    u = new Float32Array(c),
    f = s / o,
    h = 0;
  for (let [d, p, x] of t) {
    let v = i * d;
    if (v > s * 0.46) continue;
    let m = Math.max(f * 0.8, (Math.pow(2, (x ?? e) / 1200) - 1) * v) / 2 / f,
      g = v / f,
      b = Math.max(1, Math.floor(g - 4 * m)),
      y = Math.min(c - 1, Math.ceil(g + 4 * m)),
      S = p / Math.sqrt(m);
    for (let M = b; M <= y; M++) {
      let w = (M - g) / m;
      u[M] += S * Math.exp(-w * w);
    }
    ++h % 24 === 0 && (yield);
  }
  if (r) for (let d = 1; d < c; d++) u[d] += r(d * f);
  return (yield, yield* L3(u, { seed: n, sr: s, mono: a, rms: l }));
}
export function* qf(i, { N: t = 1 << 18, seed: e = 1, sr: n = 32e3, mono: o = 60, rms: s = 0.1 } = {}) {
  let a = t >> 1,
    r = new Float32Array(a),
    l = n / t;
  for (let c = 1; c < a; c++) r[c] = i(c * l);
  return (yield, yield* L3(r, { seed: e, sr: n, mono: o, rms: s }));
}
export var nn = (i, t) => Math.exp(-t * i);
export function e0(i, t, e, n, o, s, a, r = 1500, l = 6500) {
  let c = new Float32Array(Math.ceil(n * 48e3) + 2e3);
  for (let x = 0; x < o; x++) {
    let v = Math.floor(s(t()) * n * 48e3),
      m = Math.pow(t(), 3.2) * (t() < 0.5 ? -1 : 1),
      g = 6 + Math.floor(t() * t() * 150);
    for (let b = 0; b < g && v + b < c.length; b++) c[v + b] += m * (t() * 2 - 1) * (1 - b / g);
  }
  let u = new Pi(jn(r, l, 0.12), 1.2),
    f = new Pi(jn(r, l, 0.45), 1.4),
    h = new Pi(l, 1),
    d = new Pi(8200, 0.6),
    p = Math.floor(e * 48e3);
  for (let x = 0; x < c.length && p + x < i.length; x++) {
    let v = c[x];
    (u.run(v), f.run(v), h.run(v), (i[p + x] += a * d.run(u.bp * 0.9 + f.bp * 0.8 + h.bp * 0.45)));
  }
}
