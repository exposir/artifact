/**
 * [INPUT]: 依赖 three；依赖 engine/math 的插值、随机与缓动函数；依赖 ./shaders 与 ./landmarks。
 * [OUTPUT]: 提供城市、地面与碰撞体几何构建器。
 * [POS]: 06-dominoes 的世界几何构建层。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */

import * as THREE from "three";
import { Ct, K, Si, bt, kt, ze } from "../../engine/math";
import { Fe } from "../../engine/gfx";
import { Ln } from "../../engine/fonts";
import { Qf } from "../03-boat";
import { ah, Bo, _0, lh, As, jA, ch, y5, T0, uh, $A, b5, w5, ZA, JA, QA, M5, Cr, bc, kv, rh, S5, A0, La } from "./geometry";
import { Dv, tR, E5, fh, Uv, _5, T5, A5, R5, C5, P5, L5, z5, Hv, I5, N5, F5, k5, D5, U5, H5, nR, Wn, Qe, Rs, Pr, Ro, hh, B5, O5, za, iR, oR } from "./shaders";
import { V5 } from "./landmarks";
export function G5() {
  let i = ze(5),
    t = [],
    e = new THREE.Color(),
    n = ["#f2eee5", "#e9e3d7", "#dfd8ca", "#d3cabb", "#efe9de", "#e4dccd", "#cfc5b6", "#e9d9c4"],
    o = (p, x, v, m, g, b, y?) => t.push([p, x, v, m, g, b, y || n[(i() * n.length) | 0], i()]),
    s = (p, x, v) =>
      p > 1800 + v ? !0 : p < 0 ? Math.abs(x) > 14 + v || p < -30 : Math.abs(x) > 0.4 * p + 7 + v,
    a = (p, x) =>
      x > 0 && p < 1700
        ? Math.max(0, 0.022 * p + 0.085 * x)
        : p < 60 && x < -30
          ? Math.hypot(p, x) * 0.27
          : 1e9;
  for (let p = -8; p < 17; p++)
    for (let x = -14; x < 14; x++) {
      let v = (p + 0.5) * 26,
        m = (x + 0.5) * 26,
        g = Math.hypot(v, m);
      if (g > 420 || Math.max(Math.abs(v - 4), Math.abs(m)) < 34 || !s(v, m, 12) || i() < 0.1) continue;
      let b = i() < 0.4 ? 2 : 1;
      for (let y = 0; y < b; y++) {
        let S = b === 1 ? 12 + i() * 7 : 8 + i() * 1.5,
          M = 11 + i() * 7,
          w = Ct(g / 260),
          E = 7 + i() * 9 + w * i() * 34;
        ((E = Math.min(E, a(v, m))),
          !(E < 5) &&
            (o(
              v + (b === 1 ? (i() - 0.5) * 3 : (y - 0.5) * 10),
              m + (i() - 0.5) * 3,
              S,
              E,
              M,
              0,
              i() < 0.05 ? "#c4624c" : null,
            ),
            E > 24 && m < 0 && i() < 0.6 && o(v, m, S * 0.6, E + 4 + i() * 6, M * 0.6, 0)));
      }
    }
  for (let p = -36; p < 78; p++)
    for (let x = -48; x < 40; x++) {
      let v = (p + 0.5) * 70,
        m = (x + 0.5) * 70;
      if (Math.hypot(v, m) < 450 || !s(v, m, 34)) continue;
      let b = Math.hypot(v - 1400, m);
      if (b > 3300 + 700 * Math.sin(Math.atan2(m, v - 1400) * 5) || i() < 0.06 + 12e-5 * b) continue;
      let y =
          Math.exp(-((v - 2300) ** 2 + (m + 1150) ** 2) / 56e4) +
          0.5 * Math.exp(-((v - 2900) ** 2 + (m - 900) ** 2) / 16e4) +
          0.6 * Math.exp(-((v - 500) ** 2 + (m + 520) ** 2) / 6e4),
        S = y > 0.35 ? 1 : i() < 0.5 ? 2 : 1;
      for (let M = 0; M < S; M++) {
        let w = S === 1 ? 26 + i() * 24 : 18 + i() * 8,
          E = 24 + i() * 26,
          T = 10 + i() * i() * 46 + y * (30 + i() * i() * 330);
        if (((T = Math.min(T, a(v, m))), T < 5)) continue;
        let _ = Math.hypot(v - 3200, m - 1984);
        (_ < 1100 && (T = Math.min(T, 12 + _ * 0.05 * (0.4 + i() * 0.6))),
          v > 1700 && Math.abs(m) < 420 && (T = Math.min(T, 16 + i() * 34)));
        let R = v + (S === 1 ? (i() - 0.5) * 8 : (M - 0.5) * 34),
          L = m + (i() - 0.5) * 8;
        (o(R, L, w, T, E, 0, i() < 0.02 ? "#c4624c" : null),
          T > 70 &&
            (o(R, L, w * 0.74, T * (1.12 + i() * 0.2), E * 0.74, 0),
            i() < 0.5 && o(R, L, w * 0.42, T * (1.3 + i() * 0.3), E * 0.42, 0)));
      }
    }
  let r = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0),
    l = new THREE.InstancedMesh(r, null, t.length);
  l.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(t.length * 3), 3);
  let c = new Float32Array(t.length * 4),
    u = new THREE.Matrix4(),
    f = new THREE.Quaternion(),
    h = new THREE.Vector3(),
    d = new THREE.Vector3();
  return (
    t.forEach((p, x) => {
      (u.compose(h.set(p[0], 0, p[1]), f.identity(), d.set(p[2], p[3], p[4])),
        l.setMatrixAt(x, u),
        e.set(p[6]),
        l.instanceColor.setXYZ(x, e.r, e.g, e.b),
        c.set([p[2], p[3], p[4], p[7]], x * 4));
    }),
    r.setAttribute("iB", new THREE.InstancedBufferAttribute(c, 4)),
    (l.frustumCulled = !1),
    l
  );
}
export function q5() {
  let i = ze(9),
    t = [],
    e = (c, u) => c < 0 || Math.abs(u) > 0.42 * c + 2.2,
    n = (c, u) => (u > 0 ? (0.12 + (0.2 * u) / Math.max(c, 1)) * c * 0.8 + 0.6 : 99);
  for (let c = 0; c < 900 && t.length < 190; c++) {
    let u = -26 + i() * 70,
      f = -34 + i() * 60;
    if (
      Math.hypot(u, f) < 9 ||
      !e(u, f) ||
      (Math.abs(u - 12) < 7 && Math.abs(f + 14) < 6) ||
      (Math.abs(u - 26.5) < 8 && Math.abs(f + 19) < 6.5) ||
      (f < -2 && f > -11 && u > 6 && u < 30) ||
      (u < 7 && f < -5) ||
      (f > 1 && u > -7)
    )
      continue;
    let h = Math.min(3 + i() * 4.5, n(u, f));
    t.push([u, f, h]);
  }
  for (let c = 0; c < 16; c++) {
    let u = 6 + c * 1.75,
      f = 0.42 * u + 3 + (c % 3) * 0.2;
    t.push([u, f, 1.15 + 0.35 * i()]);
  }
  for (let c = 0; c < 150; c++) {
    let u = 5 + i() * 24,
      f = 0.42 * u + 4.5 + i() * 12,
      h = 0.3 + i() * 0.6;
    t.push([u, f, h, -0.3 * h]);
  }
  for (let c = 0; c < 26; c++) {
    let u = 8 + i() * 34,
      f = -(0.42 * u + 9 + i() * 13);
    (Math.abs(u - 12) < 7 && Math.abs(f + 14) < 6) || t.push([u, f, 3 + i() * 3.5]);
  }
  for (let c = 0; c < 2600; c++) {
    let u = -400 + i() * 5e3,
      f = -2600 + i() * 4600;
    if (Math.hypot(u, f) < 60 || (u < 1800 && !e(u, f - Math.sign(f) * 8))) continue;
    let h = Math.abs(((((u / 70) % 1) + 1) % 1) - 0.5),
      d = Math.abs(((((f / 70) % 1) + 1) % 1) - 0.5);
    Math.max(h, d) < 0.4 || t.push([u, f, 7 + i() * 8]);
  }
  let o = new THREE.Matrix4(),
    s = new THREE.Quaternion(),
    a = new THREE.Euler(),
    r = new THREE.Color(),
    l = (c, u) => {
      let f = new za(),
        h = new THREE.IcosahedronGeometry(0.36, u),
        d = h.attributes.position,
        p = h.attributes.normal;
      for (let v = 0; v < d.count; v++) {
        let m = d.getX(v),
          g = d.getY(v),
          b = d.getZ(v),
          y = 1 + 0.09 * Math.sin(m * 17 + g * 9) * Math.sin(b * 15 + g * 7);
        ((m *= y), (g *= y * 1.05), (b *= y), d.setXYZ(v, m, g, b));
        let S = Math.hypot(m, g, b);
        p.setXYZ(
          v,
          m / S + 0.25 * Math.sin(b * 22 + g * 13),
          g / S + 0.2 * Math.sin(m * 19),
          b / S + 0.25 * Math.sin(m * 21 + g * 15),
        );
      }
      (f.add(h, "#ffffff", 0, 0.64, 0),
        f.cyl(0.02, 0.03, 0.4, "#8a6a48", 0, 0.18, 0, 0, 0, 0, u > 1 ? 6 : 3));
      let x = new THREE.InstancedMesh(f.done(), null, c.length);
      return (
        (x.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(c.length * 3), 3)),
        c.forEach((v, m) => {
          let g = v[2] * (0.75 + i() * 0.4);
          (o.compose(
            new THREE.Vector3(v[0], v[3] || 0, v[1]),
            s.setFromEuler(a.set(0, i() * 6, 0)),
            new THREE.Vector3(g, v[2], g),
          ),
            x.setMatrixAt(m, o),
            r.set(i() < 0.5 ? B5 : i() < 0.6 ? O5 : "#b0b29a").offsetHSL(0, 0, (i() - 0.5) * 0.06),
            x.instanceColor.setXYZ(m, r.r, r.g, r.b));
        }),
        (x.frustumCulled = !1),
        x
      );
    };
  return [
    l(
      t.filter((c) => Math.hypot(c[0], c[1]) < 60),
      2,
    ),
    l(
      t.filter((c) => Math.hypot(c[0], c[1]) >= 60),
      1,
    ),
  ];
}
export function W5() {
  let e = [],
    n = [],
    o = (l, c) => {
      let u = Math.sin(l * 127.1 + c * 311.7) * 43758.5453;
      return u - Math.floor(u);
    },
    s = (l, c) => {
      let u = Math.floor(l),
        f = Math.floor(c),
        h = l - u,
        d = c - f;
      return (
        (h = h * h * (3 - 2 * h)),
        (d = d * d * (3 - 2 * d)),
        K(K(o(u, f), o(u + 1, f), h), K(o(u, f + 1), o(u + 1, f + 1), h), d)
      );
    },
    a = (l, c) => {
      let u = 0,
        f = 0.55,
        h = 1,
        d = 1;
      for (let p = 0; p < 6; p++) {
        let x = 1 - Math.abs(s(l * h + p * 7.3, c * h + p * 3.1) * 2 - 1);
        ((x *= x), (u += x * f * d), (d = Math.min(1, x * 1.6)), (f *= 0.5), (h *= 2.07));
      }
      return u;
    };
  for (let l = 0; l <= 46; l++)
    for (let c = 0; c <= 260; c++) {
      let u = (c / 260) * Math.PI * 2,
        f = l / 46,
        h = K(4300, 17e3, Math.pow(f, 1.3)),
        d = 1500 + Math.cos(u) * h,
        p = Math.sin(u) * h,
        x =
          Ct((h - 4700) / 3200) *
          (1 - 0.35 * f) *
          K(0.42, 1, Ct(0.5 - 0.5 * Math.cos(u - 0.55) + 0.35 * s(u * 2 + 3, 1))),
        v = -60 + a(d / 3e3 + 11, p / 3e3 + 4) * 2500 * x * x + x * 120;
      e.push(d, v, p);
    }
  for (let l = 0; l < 46; l++)
    for (let c = 0; c < 260; c++) {
      let u = l * 261 + c,
        f = u + 260 + 1;
      n.push(u, u + 1, f, f, u + 1, f + 1);
    }
  let r = new THREE.BufferGeometry();
  return (
    r.setAttribute("position", new THREE.Float32BufferAttribute(e, 3)),
    r.setIndex(n),
    r.computeVertexNormals(),
    r
  );
}
