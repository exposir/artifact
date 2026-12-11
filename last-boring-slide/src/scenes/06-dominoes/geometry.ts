/**
 * [INPUT]: 依赖 three；依赖 engine/math 的插值、随机与缓动函数。
 * [OUTPUT]: 提供圆角盒几何、多米诺倾角常量与倾角计算函数。
 * [POS]: 06-dominoes 的几何与物理参数层。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */

import * as THREE from "three";
import { Ct, K, Si, bt, kt, ze } from "../../engine/math";
import { Fe } from "../../engine/gfx";
import { Ln } from "../../engine/fonts";
import { Qf } from "../03-boat";
export var ah = new THREE.Vector3();
export function Bo(i, t, e, n, o, s) {
  let a = (2 * Math.PI * o) / 4,
    r = Math.max(s - 2 * o, 0),
    l = Math.PI / 4;
  (ah.copy(t), (ah[n] = 0), ah.normalize());
  let c = (0.5 * a) / (a + r),
    u = 1 - ah.angleTo(i) / l;
  return Math.sign(ah[e]) === 1 ? u * c : r / (a + r) + c + c * (1 - u);
}
export var _0 = class i extends THREE.BoxGeometry {
  constructor(t = 1, e = 1, n = 1, o = 2, s = 0.1) {
    let a = o * 2 + 1;
    if (
      ((s = Math.min(t / 2, e / 2, n / 2, s)),
      super(1, 1, 1, a, a, a),
      ((this as unknown as { type: string }).type = "RoundedBoxGeometry"),
      (
        this as unknown as {
          parameters: { width: number; height: number; depth: number; segments: number; radius: number };
        }
      ).parameters = { width: t, height: e, depth: n, segments: o, radius: s },
      a === 1)
    )
      return;
    let r = this.toNonIndexed();
    ((this.index = null),
      (this.attributes.position = r.attributes.position),
      (this.attributes.normal = r.attributes.normal),
      (this.attributes.uv = r.attributes.uv));
    let l = new THREE.Vector3(),
      c = new THREE.Vector3(),
      u = new THREE.Vector3(t, e, n).divideScalar(2).subScalar(s),
      f = this.attributes.position.array,
      h = this.attributes.normal.array,
      d = this.attributes.uv.array,
      p = f.length / 6,
      x = new THREE.Vector3(),
      v = 0.5 / a;
    for (let m = 0, g = 0; m < f.length; m += 3, g += 2)
      switch (
        (l.fromArray(f, m),
        c.copy(l),
        (c.x -= Math.sign(c.x) * v),
        (c.y -= Math.sign(c.y) * v),
        (c.z -= Math.sign(c.z) * v),
        c.normalize(),
        (f[m + 0] = u.x * Math.sign(l.x) + c.x * s),
        (f[m + 1] = u.y * Math.sign(l.y) + c.y * s),
        (f[m + 2] = u.z * Math.sign(l.z) + c.z * s),
        (h[m + 0] = c.x),
        (h[m + 1] = c.y),
        (h[m + 2] = c.z),
        Math.floor(m / p))
      ) {
        case 0:
          (x.set(1, 0, 0), (d[g + 0] = Bo(x, c, "z", "y", s, n)), (d[g + 1] = 1 - Bo(x, c, "y", "z", s, e)));
          break;
        case 1:
          (x.set(-1, 0, 0),
            (d[g + 0] = 1 - Bo(x, c, "z", "y", s, n)),
            (d[g + 1] = 1 - Bo(x, c, "y", "z", s, e)));
          break;
        case 2:
          (x.set(0, 1, 0), (d[g + 0] = 1 - Bo(x, c, "x", "z", s, t)), (d[g + 1] = Bo(x, c, "z", "x", s, n)));
          break;
        case 3:
          (x.set(0, -1, 0),
            (d[g + 0] = 1 - Bo(x, c, "x", "z", s, t)),
            (d[g + 1] = 1 - Bo(x, c, "z", "x", s, n)));
          break;
        case 4:
          (x.set(0, 0, 1),
            (d[g + 0] = 1 - Bo(x, c, "x", "y", s, t)),
            (d[g + 1] = 1 - Bo(x, c, "y", "x", s, e)));
          break;
        case 5:
          (x.set(0, 0, -1), (d[g + 0] = Bo(x, c, "x", "y", s, t)), (d[g + 1] = 1 - Bo(x, c, "y", "x", s, e)));
          break;
      }
  }
  static fromJSON(t) {
    return new i(t.width, t.height, t.depth, t.segments, t.radius);
  }
};
export var lh = Math.log(1.5),
  As = 30,
  jA = 0.01,
  ch = 1 / 8,
  y5 = 0.5,
  T0 = 9 / 16,
  uh = 1.375,
  $A = Math.asin(y5),
  b5 = (i) => jA * Math.pow(1.5, i),
  w5 = 1.5 * ch,
  ZA = w5 + y5,
  JA = (i) => i + Math.asin(Math.max(-1, Math.min(1, ZA * Math.cos(i) - w5))),
  QA = (i) => 0.32 * i + 0.68 * Math.pow(i, 2.3);
export function M5(i, t, e) {
  for (let s = 0; s < As; s++) e[s] = 0;
  let n = Math.floor(i),
    o;
  (n >= As - 1 ? ((n = As - 1), (o = t)) : (o = $A * QA(i - n)), (e[n] = o));
  for (let s = n - 1; s >= 0; s--) ((o = JA(o)), (e[s] = o));
  return e;
}
export var Cr = 0.5,
  bc = 1.9,
  kv = 0.47,
  rh = 0.9772,
  S5 = (bc - Cr) / kv,
  A0 = (i) => {
    if (i <= Cr) return 0;
    if (i < bc) return Math.pow((i - Cr) / (bc - Cr), S5);
    let t = 1 - ((i - bc) * (1 - rh)) / kv;
    return t <= 0.02 ? 1 + Math.log(0.02) / Math.log(rh) : 1 + Math.log(t) / Math.log(rh);
  },
  La = (i) =>
    i <= 0
      ? Cr
      : i <= 1
        ? Cr + (bc - Cr) * Math.pow(i, 1 / S5)
        : bc + (kv * (1 - Math.pow(rh, i - 1))) / (1 - rh);
