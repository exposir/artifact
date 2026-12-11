/**
 * [INPUT]: 依赖 engine/types 的 TransitionDef；依赖 helpers 的 q0、W0、we 与 ke。
 * [OUTPUT]: 提供 Xb/Yb 两个 portal 转场及 portalIn、portalOut 语义别名。
 * [POS]: transitions 的 portal 条带变形转场，以场景实例的 portal 回调替换默认矩形形变。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */
import type { TransitionDef } from "../engine/types";
import { ke, q0, W0, we } from "./helpers";

var Xb: TransitionDef = {
  dur: 3.2,
  create(i) {
    let t = q0(i),
      e = [
        [-1, 1],
        [1, 1],
        [1, -1],
        [-1, -1],
      ];
    return {
      render({ A: n, B: o, p: s, out: a, b: r, sb: l }) {
        if (s <= 0) return i.gfx.copy(n, a);
        if (s >= 1) return i.gfx.copy(o, a);
        let c = r && r.inst && r.inst.portal && r.inst.portal.in,
          u = null;
        if (c)
          try {
            u = c.call(r.inst.portal, l);
          } catch (f) {
            (t.warned || ((t.warned = 1), console.error("portal.in", f)), (u = { c: e, a: 1 - ke(s) }));
          }
        else {
          let f = ke(we(s, 0, 0.95));
          u = { c: W0(i.gfx.aspect, f), a: 1 - ke(we(s, 0.72, 0.97)), shade: 1 };
        }
        t.draw(o, n, u, a);
      },
    };
  },
};
var Yb: TransitionDef = {
  dur: 2.8,
  create(i) {
    let t = q0(i),
      e = [
        [-1, 1],
        [1, 1],
        [1, -1],
        [-1, -1],
      ];
    return {
      render({ A: n, B: o, p: s, out: a, a: r, sa: l }) {
        if (s <= 0) return i.gfx.copy(n, a);
        if (s >= 1) return i.gfx.copy(o, a);
        let c = r && r.inst && r.inst.portal && r.inst.portal.out,
          u = null;
        if (c)
          try {
            u = c.call(r.inst.portal, l);
          } catch (f) {
            (t.warned || ((t.warned = 1), console.error("portal.out", f)), (u = { c: e, a: ke(s) }));
          }
        else {
          let f = ke(we(s, 0.02, 0.99));
          u = { c: W0(i.gfx.aspect, 1 - f), a: ke(we(s, 0.02, 0.3)), shade: 1 };
        }
        t.draw(n, o, u, a);
      },
    };
  },
};

export { Xb, Xb as portalIn, Yb, Yb as portalOut };
