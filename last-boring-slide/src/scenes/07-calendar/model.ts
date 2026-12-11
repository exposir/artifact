/**
 * [INPUT]: 原生 Math 与日历曲面参数表。
 * [OUTPUT]: 提供 R0 曲面模型、Y5 插值曲面及模型常量。
 * [POS]: 07-calendar 的曲面数学底座；assets 与 shaders 通过它取得日历纸张的几何尺度。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */

var lR = 2.4800000000000004,
  mh = { x0: -1.53, x1: 27.86, y0: -1.06, y1: 14.87 },
  Fa = 0.6533 / (14 * 0.53),
  Js = [
    [-40, -0.45, 0.02],
    [0, Math.log(1.7), 0.0265],
    [45, Math.log(6), 0.0305],
    [101, Math.log(40), 0.037],
    [181, Math.log(1e3), 0.0415],
    [460, Math.log(1e3) + 279 * 0.0425, 0.0425],
  ];
function Y5(i) {
  if (i <= Js[0][0]) return Js[0][1] + (i - Js[0][0]) * Js[0][2];
  for (let e = 0; e < Js.length - 1; e++) {
    let n = Js[e],
      o = Js[e + 1];
    if (i <= o[0]) {
      let s = o[0] - n[0],
        a = (i - n[0]) / s,
        r = a * a,
        l = r * a;
      return (
        n[1] * (2 * l - 3 * r + 1) + n[2] * s * (l - 2 * r + a) + o[1] * (-2 * l + 3 * r) + o[2] * s * (l - r)
      );
    }
  }
  let t = Js[Js.length - 1];
  return t[1] + (i - t[0]) * t[2];
}
var os = 512,
  wc = -40,
  cR = (7 * 0.0352) / 0.6533,
  ph = new Float64Array(os);
for (let i = 0; i < os; i++) ph[i] = Y5(wc + i);
var Lr = new Float64Array(os),
  to = { x: 13, y: 3 },
  K5 = { x: 7, y: 7 };
var R0 = class {
  declare lut: Float32Array;
  declare A: { x: number; y: number };
  declare lam: number;
  declare om: number;
  declare Ra: number;
  declare SA: number;
  declare sA: number;
  declare Z: number;
  declare M: number[];
  declare tr: number[];
  declare fish: number;
  declare H: number[];
  declare fin:
    | {
        Z: number;
        rot: number;
        v: number[];
        SA: number;
        tr?: number[];
      }
    | null;
  constructor() {
    ((this.lut = new Float32Array(os * 2)),
      (this.A = { x: 9.5, y: 3.5 }),
      (this.lam = -1),
      (this.om = 1),
      (this.Ra = 1),
      (this.SA = 1),
      (this.M = [1, 0, 0, 1]),
      (this.tr = [0, 0]),
      (this.fish = 0),
      (this.H = [8, 4, 2, 1.5]),
      (this.fin = null),
      this._final());
  }
  _build(t) {
    let e = Math.max(t, 0.0025),
      n = e * cR,
      o = 0.6533 / 14;
    this.om = n;
    let s = ph[14],
      a = 0;
    Lr[0] = 0;
    for (let h = 1; h < os; h++) {
      let d = e * (ph[h - 1] - s),
        p = e * (ph[h] - s),
        x = p - d;
      ((a += o * (Math.abs(x) < 1e-6 ? Math.exp(d) : (Math.exp(p) - Math.exp(d)) / x)), (Lr[h] = a));
    }
    let r = 14 * this.A.x + this.A.y - 4 - wc,
      l = Math.floor(r),
      c = r - l,
      u = Lr[l] + (Lr[l + 1] - Lr[l]) * c,
      f = Math.sqrt(1 + 2 * n * u);
    this.Ra = f / n;
    for (let h = 0; h < os; h++) {
      let d = Math.sqrt(1 + 2 * n * Lr[h]);
      ((this.lut[h * 2] = (2 * (Lr[h] - u)) / (d + f)),
        (this.lut[h * 2 + 1] = (Math.exp(e * (ph[h] - s)) / d) * o));
    }
    this.sA = Math.exp(e * (Y5(r + wc) - s)) / f;
  }
  _r(t) {
    let e = Math.min(os - 1.001, Math.max(0, t - wc)),
      n = Math.floor(e),
      o = e - n,
      s = this.lut,
      a = s[n * 2],
      r = s[n * 2 + 2],
      l = s[n * 2 + 1],
      c = s[n * 2 + 3],
      u = o * o,
      f = u * o;
    return a * (2 * f - 3 * u + 1) + l * (f - 2 * u + o) + r * (-2 * f + 3 * u) + c * (f - u);
  }
  q(t, e) {
    let n = this._r(14 * t + e - 4),
      o = this.om * ((e - this.A.y) * 0.53 - Fa * (t - this.A.x) * 0.6533),
      s = n + this.Ra,
      a = Math.sin(o / 2);
    return [n - 2 * s * a * a, s * Math.sin(o)];
  }
  _final() {
    this._build(1);
    let t = [-8.5, 0.75],
      e = this.q(to.x + 0.5, to.y + 0.5),
      n = e[0] + this.Ra,
      o = e[1],
      s = Math.atan2(o, n),
      r = 14.2 / Math.hypot(n, o),
      c = -0.06 - s - Math.atan(Fa);
    ((this.fin = { Z: r, rot: c, v: t, SA: r * this.sA }), this._m(r, c));
    let u = this.M;
    this.fin.tr = [t[0] - u[0] * -this.Ra, t[1] - u[2] * -this.Ra];
  }
  _m(t, e) {
    let n = Math.cos(e) * t,
      o = Math.sin(e) * t,
      s = 1 / (1 + Fa * Fa),
      a = [s, -Fa * s, Fa * s, s];
    ((this.M[0] = n * a[0] - o * a[2]),
      (this.M[1] = n * a[1] - o * a[3]),
      (this.M[2] = o * a[0] + n * a[2]),
      (this.M[3] = o * a[1] + n * a[3]));
  }
  set(t, { tilt: e = 0, dx: n = 0, dy: o = 0, zoom: s = 1 } = {}) {
    ((this.lam = t), this._build(t));
    let a = this.fin,
      r = Math.exp(Math.log(a.SA) * t) * s,
      l = r / this.sA;
    ((this.Z = l), this._m(l, a.rot * t + e));
    let c = -8.6 + this.A.x * 0.6533,
      u = -lR + this.A.y * 0.53,
      f = t;
    ((this.tr[0] = c + (a.tr[0] - c) * f + n), (this.tr[1] = u + (a.tr[1] - u) * f + o));
  }
  at(t, e, n = [0, 0]) {
    let o = this.q(t, e),
      s = this.M,
      a = s[0] * o[0] + s[1] * o[1] + this.tr[0],
      r = -(s[2] * o[0] + s[3] * o[1] + this.tr[1]);
    if (this.fish > 0) {
      let l = t - to.x - 0.5,
        c = e - to.y - 0.5,
        u = this.H,
        f = (h, d, p) => {
          let x = Math.sign(h),
            v = Math.abs(h);
          return v <= 0.5 ? h * 2 * d : x * (d + p * (1 - 1 / (1 + (v - 0.5) * 0.5)));
        };
      ((a += (f(l, u[0], u[2]) - a) * this.fish), (r += (-f(c, u[1], u[3]) - r) * this.fish));
    }
    return ((n[0] = a), (n[1] = r), n);
  }
};

export { lR, mh, Fa, os, wc, to, K5, R0, Y5 };
