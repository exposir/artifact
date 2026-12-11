/**
 * [INPUT]: 依赖 three、engine/math、engine/types、i18n 的 isZh 与场景文本引擎。
 * [OUTPUT]: 提供蜂群相机路径、关键帧插值器与计数文字组件。
 * [POS]: 05-swarm 的相机与读数层。中文模式按更短字宽收紧“年。”与数字的间距。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */

import * as THREE from "three";
import { Ct, K, bt, kt, ze } from "../../engine/math";
import { Fe } from "../../engine/gfx";
import { Ln } from "../../engine/fonts";
import { isZh } from "../../i18n";
import { HA, BA, OA, i5, g0, o5, oh, Ev, VA, sh, Ei, s5, a5, vc, Rr, r5 } from "./world";
import { xc, y0, GA, l5, b0, c5, gc, u5, f5, h5, d5, _v, w0, M0, S0, yc, p5 } from "./render";

type CameraKey = [number, THREE.Vector3, THREE.Vector3, number, number];

export var Ts = (i, t, e) => new THREE.Vector3(i, t, e),
  _i = (i, t, e) => {
    let [n, o] = Ev(i, e);
    return Ts(n, t, o);
  },
  is = { x: 0, y: 0.66, z: 0 },
  Ao: CameraKey[] = [
    [0, Ts(26, 92, 262), Ts(0, 0, -78), 37, 0],
    [0.9, _i(13, 48, 168), _i(0, 4, -30), 42, 0.03],
    [1.75, _i(4.6, 9.5, 74), _i(0.5, 5, -40), 50, -0.05],
    [2.25, _i(3.4, 3.4, 26), _i(1, 5, -90), 55, -0.09],
    [2.75, _i(2.2, 2.3, -24), _i(0, 8, -150), 54, 0.03],
    [3.35, _i(1, 3.4, -62), _i(-3, 11, -150), 48, 0.04],
    [4, _i(4, 6.5, -78), _i(-6, 11, -150), 45, 0],
    [5.2, _i(18, 17, -70), _i(-14, 11, -150), 44, 0.01],
    [6.4, _i(31, 27, -54), _i(-20, 11.5, -150), 43, 0],
    [7, _i(33, 28.5, -51), _i(-21, 11.5, -150), 43, 0],
  ],
  E0 = (i: number, t: 1 | 2 | 3 | 4): number | THREE.Vector3 => {
    let e = Ao[Math.max(0, i - 1)],
      n = Ao[Math.min(Ao.length - 1, i + 1)],
      o = n[0] - e[0] || 1;
    return i === 0 || i === Ao.length - 1
      ? typeof Ao[i][t] == "number"
        ? 0
        : Ts(0, 0, 0)
      : typeof e[t] == "number"
        ? ((n[t] as number) - (e[t] as number)) / o
        : (n[t] as THREE.Vector3)
            .clone()
            .sub(e[t] as THREE.Vector3)
            .multiplyScalar(1 / o);
  },
  m5: CameraKey[] = Ao.map((i, t): CameraKey => [
    0,
    E0(t, 1) as THREE.Vector3,
    E0(t, 2) as THREE.Vector3,
    E0(t, 3) as number,
    E0(t, 4) as number,
  ]);
export function qA(i, t) {
  i = Ct(i, 0, 7);
  let e = 0;
  for (; e < Ao.length - 2 && i > Ao[e + 1][0];) e++;
  let n = Ao[e],
    o = Ao[e + 1],
    s = o[0] - n[0],
    a = (i - n[0]) / s,
    r = a * a,
    l = r * a,
    c = 2 * l - 3 * r + 1,
    u = (l - 2 * r + a) * s,
    f = 3 * r - 2 * l,
    h = (l - r) * s,
    d = m5[e],
    p = m5[e + 1];
  for (let [x, v] of [
    [1, t.p],
    [2, t.t],
  ])
    v.set(0, 0, 0)
      .addScaledVector(n[x] as THREE.Vector3, c)
      .addScaledVector(d[x] as THREE.Vector3, u)
      .addScaledVector(o[x] as THREE.Vector3, f)
      .addScaledVector(p[x] as THREE.Vector3, h);
  ((t.fov = (n[3] as number) * c + (d[3] as number) * u + (o[3] as number) * f + (p[3] as number) * h),
    (t.roll = (n[4] as number) * c + (d[4] as number) * u + (o[4] as number) * f + (p[4] as number) * h));
}
export var Tv = (i, t, e, n, o) =>
    o.set(i.x + Math.sin(e) * Math.cos(t) * n, i.y + Math.sin(t) * n, i.z + Math.cos(e) * Math.cos(t) * n),
  Iv = (i, t) => {
    let e = i.clone().sub(t),
      n = e.length();
    return { r: n, el: Math.asin(e.y / n), az: Math.atan2(e.x, e.z) };
  },
  Pv = Ao[Ao.length - 1],
  v5 = Ts(0, 0, -140),
  Av = Iv(Pv[1], v5),
  Rv = { r: 3150, el: 0.575, az: -0.08 },
  WA = Ts(is.x, is.y, is.z),
  Lv = Ao[0],
  Nv = Ts(0, 1.1, 0),
  Cv = Iv(Lv[1], Nv);
export function Fv(i, t, e, n = 0) {
  e.roll = 0;
  let o = Math.tan((17 * Math.PI) / 180);
  if (i < 2) {
    let u = Math.min(0.45 / o, 0.8 / (t * o)),
      f = Ct(i),
      h = kt(f),
      d = Ct(i - 1),
      p = kt(d),
      x = u * Math.pow(3.9 / u, h) * K(1, 1.16, p),
      v = 0.3 * h + 0.1 * p,
      m = 0.05 * h + 0.03 * p;
    return (
      (e.fov = 34),
      Tv(WA, m, v, x, e.p),
      e.t.set(K(0, -0.86, h) * Math.cos(v), is.y - 0.1 * h, K(0, 0.86, h) * Math.sin(v)),
      e.t.multiplyScalar(1),
      (e.r1 = x),
      e
    );
  }
  if (i < 3) {
    let u = i - 2,
      f = YA,
      h = u,
      d = Math.exp(K(Math.log(f.r), Math.log(Cv.r), h)),
      p = K(f.el, Cv.el, bt.io3(Math.pow(h, 0.8))),
      x = K(f.az, Cv.az, kt(h));
    return (Tv(Nv, p, x, d, e.p), e.t.copy(f.t).lerp(Lv[2], Math.pow(h, 2.2)), (e.fov = K(34, Lv[3], h)), e);
  }
  if (i < 4) return (qA((i - 3) * 7, e), e);
  let s = i - 4,
    a = Ct(s),
    r = Math.exp(K(Math.log(Av.r), Math.log(Rv.r), a)),
    l = K(Av.el, Rv.el, bt.io3(Math.pow(a, 0.7))),
    c = K(Av.az, Rv.az, kt(a));
  return (Tv(v5, l, c, r, e.p), e.t.copy(Pv[2]).lerp(XA, Math.pow(a, 3)), (e.fov = K(Pv[3], 36, a)), e);
}
export var XA = Ts(90, 0, 40),
  zv = { p: Ts(0, 0, 0), t: Ts(0, 0, 0), fov: 34, roll: 0 };
Fv(1.99999, 16 / 9, zv);
export var YA = { ...Iv(zv.p, Nv), t: zv.t.clone() };
export function x5(i, t, e) {
  let s = "";
  for (let x = 0; x < 7; x++) s += "0123456789";
  s += ".,";
  let a = i.text(s, {
      x: t,
      y: e + 60,
      size: 210,
      font: { family: "Geist", weight: 300 },
      color: "#fffaf0",
      leading: 1.12,
    }),
    r = a.glyphs,
    l = Math.max(...r.slice(0, 10).map((x) => x.w)) * 0.95,
    c = r[70].w,
    u = r[71].w,
    f = i.text("Since this slide opened they have thought for", {
      x: t + 4,
      y: e,
      size: 36,
      font: "text",
      color: "#e9e2d4",
    }),
    h = i.text("years.", { x: t + 600, y: e + 60, size: 210 * 0.36, font: "display", color: "#fbf6ec" }),
    d = 0,
    p = 0;
  return {
    blocks: [f, a, h],
    update(x, v, m) {
      f.show(v, { style: "rise", by: "word" });
      let g = bt.out3(Ct(v * 1.6 - 0.5));
      if (((a.alpha = g), (h.alpha = g), v <= 0)) {
        ((a.mesh.visible = h.mesh.visible = !1), (d = 0));
        return;
      }
      let b = Math.max(1, Math.floor(Math.log10(Math.max(1, x + 1e-6))) + 1),
        y = Math.floor(x),
        S = x - y,
        M = kt((S - 0.62) / 0.38);
      d += (b - d) * (d === 0 ? 1 : 1 - Math.exp(-5 * Math.max(m.dt, 1e-4)));
      let w = d * l + (b > 3 ? u * 0.9 : 0),
        E = [];
      for (let _ = 0; _ < 6; _++) {
        let R = Math.floor(y / 10 ** _) % 10,
          L = M;
        for (let k = 0; k < _; k++) Math.floor(y / 10 ** k) % 10 !== 9 && (L = 0);
        E.push(R + L);
      }
      let T = (x * 10) % 10;
      ((a.mesh.visible = !0),
        a.animate((_, R) => {
          if (((R.clip = 1), _.n >= 70)) {
            _.n === 70
              ? (R.dx = w - _.x + l * -0.02)
              : ((R.dx = w - 3 * l - u * 0.95 - _.x), (R.alpha = b > 3 ? 1 : 0));
            return;
          }
          let L = Math.floor(_.n / 10),
            k = _.n % 10,
            P = L < 6 ? E[L] : T,
            C = k - P;
          if (((C -= Math.round(C / 10) * 10), Math.abs(C) > 1.05)) {
            R.alpha = 0;
            return;
          }
          let A = L < 6 ? w - (L + 1) * l - (L > 2 ? u * 0.9 : 0) : w + c * 0.92;
          ((R.dx = A + (l - _.w) / 2 - _.x), (R.dy = C * 210 * 0.74 + (1 - g) * 60));
          let N = 1 - kt((Math.abs(C) - 0.25) / 0.6);
          ((R.alpha = N * (L < 6 && L >= b ? (L === b && E[L] > 0 ? 1 : 0) : 1)), L === 6 && (R.blur = 3));
        }),
        (h.x = t + w + c + l + (isZh() ? 20 : 34)),
        (h.y = e + 60 + 210 * 1.12 * 0.5 + 210 * 0.35 - 210 * 0.36 * (0.56 + 0.35)),
        h.animate((_, R) => {
          R.dy = (1 - g) * 40;
        }),
        (h.mesh.visible = !0));
    },
  };
}
