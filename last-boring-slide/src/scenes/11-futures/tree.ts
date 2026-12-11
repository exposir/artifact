/**
 * [INPUT]: 依赖 three、engine/math 的 Ve/ze 与 geometry 的 Rn。
 * [OUTPUT]: 提供 kb 树的枝干和叶片生成器。
 * [POS]: 11-futures 的树木构建层；输出可实例化的枝干与叶簇。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */
import * as THREE from "three";
import { Ve, ze } from "../../engine/math";
import { Rn } from "./geometry";

function kb(i = 5) {
  let t = ze(i),
    e = new Rn(),
    n = [],
    o = [],
    s = (u) => {
      let f = Math.hypot(...u) || 1;
      return u.map((h) => h / f);
    },
    a = (u, f) => [u[1] * f[2] - u[2] * f[1], u[2] * f[0] - u[0] * f[2], u[0] * f[1] - u[1] * f[0]],
    r = (u, f, h, d, p) => {
      let x = p > 4 ? 4 : 3,
        v = u,
        m = f,
        g = d,
        b = h / x;
      for (let E = 0; E < x; E++) {
        m = s([
          m[0] + (t() - 0.5) * 0.42,
          m[1] + (t() - 0.5) * 0.3 + (p < 3 ? -0.05 : 0.03),
          m[2] + (t() - 0.5) * 0.42,
        ]);
        let T = [v[0] + m[0] * b, v[1] + m[1] * b, v[2] + m[2] * b],
          _ = g * (p === 0 ? 0.7 : 0.88);
        if (
          (e.tube(v, T, Math.max(g, 0.0075), Math.max(_, 0.0055), p > 4 ? 12 : p > 2 ? 7 : 4, [
            v[1],
            p,
            0,
            0,
          ]),
          (v = T),
          (g = _),
          p <= 1)
        )
          for (let R = 0; R < (p === 0 ? 17 : 8); R++) {
            let L = t() * Ve,
              k = t() * 2 - 1,
              P = Math.sqrt(1 - k * k),
              C = 0.27 * Math.cbrt(t()),
              A = T[1] + k * C * 0.8;
            A > 1.05 + t() * 0.25 && n.push([T[0] + Math.cos(L) * P * C, A, T[2] + Math.sin(L) * P * C]);
          }
      }
      if (p === 0) {
        o.push(v);
        return;
      }
      let y = p >= 5 ? 6 : p >= 3 || t() < 0.6 ? 3 : 2,
        S = t() * Ve,
        M = s(a(m, Math.abs(m[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0])),
        w = a(M, m);
      for (let E = 0; E < y; E++) {
        let T = S + (E / y) * Ve + (t() - 0.5) * 0.7,
          _ = (p >= 5 ? 0.95 : 0.62) + (t() - 0.5) * 0.3,
          R = Math.cos(T) * Math.sin(_),
          L = Math.sin(T) * Math.sin(_),
          k = Math.cos(_),
          P = [
            m[0] * k + M[0] * R + w[0] * L,
            m[1] * k + M[1] * R + w[1] * L,
            m[2] * k + M[2] * R + w[2] * L,
          ];
        ((P[1] += p >= 5 ? 0.1 : p >= 3 ? 0.16 : 0.06),
          P[1] < -0.05 && v[1] < 2.2 && (P[1] = -0.05 + t() * 0.2),
          (P = s(P)),
          r(v, P, h * (p >= 5 ? 0.94 : 0.8) * (0.85 + t() * 0.3), g * (p >= 5 ? 0.6 : 0.66), p - 1));
      }
      p >= 4 &&
        r(v, s([m[0] * 0.5 + (t() - 0.5) * 0.5, 1, m[2] * 0.5 + (t() - 0.5) * 0.5]), h * 0.8, g * 0.6, p - 1);
    };
  r([0, -0.12, 0], [0.1, 1, 0.04], 0.88, 0.235, 5);
  for (let u = 0; u < 7; u++) {
    let f = (u / 7) * Ve + t() * 0.5,
      h = 0.34 + t() * 0.2;
    e.tube(
      [Math.cos(f) * 0.13, 0.13, Math.sin(f) * 0.13],
      [Math.cos(f) * h, -0.04, Math.sin(f) * h],
      0.085,
      0.02,
      7,
      [0, 5, 0, 0],
    );
  }
  let l = o[0],
    c = -1e9;
  for (let u of o) {
    let f = u[0] + u[2] * 0.6 - Math.abs(u[1] - 1.75) * 1.2;
    f > c && ((c = f), (l = u));
  }
  return { wood: e.weld(), leaves: n, last: [l[0], l[1] - 0.09, l[2]] };
}

export { kb };
