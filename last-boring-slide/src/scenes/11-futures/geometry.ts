/**
 * [INPUT]: 依赖 three 与 engine/math 的 Ve。
 * [OUTPUT]: 提供 Rn 三角网格累积器，覆盖 tri/quad/box/tube/blob/weld/build。
 * [POS]: 11-futures 的程序化几何底座；树木、房屋、桥梁和道具共用。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */
import * as THREE from "three";
import { Ve } from "../../engine/math";

type GeometryAttributes = number[] | number[][];

var Rn = class {
  declare p: number[];
  declare n: number[];
  declare g: number[];
  constructor() {
    ((this.p = []), (this.n = []), (this.g = []));
  }
  tri(t, e, n, o: GeometryAttributes = [0, 0, 0, 0], s = null) {
    let a;
    if (!s) {
      let r = [e[0] - t[0], e[1] - t[1], e[2] - t[2]],
        l = [n[0] - t[0], n[1] - t[1], n[2] - t[2]];
      a = [r[1] * l[2] - r[2] * l[1], r[2] * l[0] - r[0] * l[2], r[0] * l[1] - r[1] * l[0]];
      let c = Math.hypot(...a) || 1;
      ((a = a.map((u) => u / c)), (s = [a, a, a]));
    }
    (this.p.push(...t, ...e, ...n), this.n.push(...s[0], ...s[1], ...s[2]));
    for (let r = 0; r < 3; r++)
      this.g.push(...(Array.isArray(o[0]) ? (o as number[][])[r] : (o as number[])));
    return this;
  }
  quad(t, e, n, o, s) {
    let a = Array.isArray(s && s[0]);
    return (
      this.tri(t, e, n, a ? [s[0], s[1], s[2]] : s),
      this.tri(t, n, o, a ? [s[0], s[2], s[3]] : s),
      this
    );
  }
  box(t, e, n, o, s, a, r, l = !1) {
    let c = (...u: [number[], number[], number[], number[]]) => this.quad(...u, r);
    return (
      c([t, s, a], [o, s, a], [o, s, n], [t, s, n]),
      c([t, e, a], [o, e, a], [o, s, a], [t, s, a]),
      c([o, e, a], [o, e, n], [o, s, n], [o, s, a]),
      c([t, e, n], [t, e, a], [t, s, a], [t, s, n]),
      c([o, e, n], [t, e, n], [t, s, n], [o, s, n]),
      l && c([t, e, n], [o, e, n], [o, e, a], [t, e, a]),
      this
    );
  }
  tube(t, e, n, o, s = 6, a) {
    let r = [e[0] - t[0], e[1] - t[1], e[2] - t[2]],
      l = Math.hypot(...r) || 1,
      c = r.map((x) => x / l),
      u = Math.abs(c[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0],
      f = [c[1] * u[2] - c[2] * u[1], c[2] * u[0] - c[0] * u[2], c[0] * u[1] - c[1] * u[0]],
      h = Math.hypot(...f);
    f = f.map((x) => x / h);
    let d = [c[1] * f[2] - c[2] * f[1], c[2] * f[0] - c[0] * f[2], c[0] * f[1] - c[1] * f[0]],
      p = (x, v, m) => {
        let g = (m / s) * Ve,
          b = Math.cos(g),
          y = Math.sin(g),
          S = [f[0] * b + d[0] * y, f[1] * b + d[1] * y, f[2] * b + d[2] * y];
        return [[x[0] + S[0] * v, x[1] + S[1] * v, x[2] + S[2] * v], S];
      };
    for (let x = 0; x < s; x++) {
      let [v, m] = p(t, n, x),
        [g, b] = p(t, n, x + 1),
        [y, S] = p(e, o, x),
        [M, w] = p(e, o, x + 1);
      (this.tri(v, g, M, a, [m, b, w]), this.tri(v, M, y, a, [m, w, S]));
    }
    return this;
  }
  blob(t, e, n, o, s, a, r, l, c = 0, u = 1) {
    let f = new THREE.IcosahedronGeometry(1, r),
      h = f.attributes.position.array,
      d = (x, v, m) => {
        let g = Math.sin(x * 12.9898 + v * 78.233 + m * 37.719 + u * 4.1) * 43758.5453;
        return (g - Math.floor(g)) * 2 - 1;
      },
      p = (x) => {
        let v = h[x * 3],
          m = h[x * 3 + 1],
          g = h[x * 3 + 2],
          b = 1 + c * d(Math.round(v * 90), Math.round(m * 90), Math.round(g * 90));
        return [
          [t + v * o * b, e + m * s * b, n + g * a * b],
          (() => {
            let y = [v / o, m / s, g / a],
              S = Math.hypot(...y);
            return y.map((M) => M / S);
          })(),
        ];
      };
    for (let x = 0; x < h.length / 3; x += 3) {
      let [v, m] = p(x),
        [g, b] = p(x + 1),
        [y, S] = p(x + 2);
      this.tri(v, g, y, l, [m, b, S]);
    }
    return this;
  }
  weld() {
    let t = new Map(),
      e = [],
      n = [],
      o = [],
      s = [];
    for (let r = 0; r < this.p.length / 3; r++) {
      let l =
          ((this.p[r * 3] * 4e3) | 0) +
          "," +
          ((this.p[r * 3 + 1] * 4e3) | 0) +
          "," +
          ((this.p[r * 3 + 2] * 4e3) | 0) +
          "," +
          ((this.n[r * 3] * 60) | 0) +
          "," +
          ((this.n[r * 3 + 1] * 60) | 0) +
          "," +
          ((this.n[r * 3 + 2] * 60) | 0),
        c = t.get(l);
      (c === void 0 &&
        ((c = e.length / 3),
        t.set(l, c),
        e.push(this.p[r * 3], this.p[r * 3 + 1], this.p[r * 3 + 2]),
        n.push(this.n[r * 3], this.n[r * 3 + 1], this.n[r * 3 + 2]),
        o.push(this.g[r * 4], this.g[r * 4 + 1], this.g[r * 4 + 2], this.g[r * 4 + 3])),
        s.push(c));
    }
    ((this.p = e), (this.n = n), (this.g = o));
    let a = this.build();
    return (a.setIndex(s), a);
  }
  build() {
    let t = new THREE.BufferGeometry();
    return (
      t.setAttribute("position", new THREE.BufferAttribute(new Float32Array(this.p), 3)),
      t.setAttribute("normal", new THREE.BufferAttribute(new Float32Array(this.n), 3)),
      t.setAttribute("aG", new THREE.BufferAttribute(new Float32Array(this.g), 4)),
      t
    );
  }
};

export { Rn };
