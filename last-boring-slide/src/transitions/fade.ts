/**
 * [INPUT]: 依赖 engine/types 的 TransitionDef。
 * [OUTPUT]: 提供 P3 基础淡入淡出转场及 fade 语义别名。
 * [POS]: transitions 的最小全屏混合器，按 smoothstep 曲线直接混合前后景纹理。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */
import type { TransitionDef } from "../engine/types";

var P3: TransitionDef = {
  dur: 0.7,
  create(i) {
    let t = i.gfx.pass(
      "uniform sampler2D tA,tB; uniform float p; void main(){ o=mix(texture(tA,vUv),texture(tB,vUv),smoothstep(0.,1.,p)); }",
      { tA: null, tB: null, p: 0 },
    );
    return {
      render({ A: e, B: n, p: o, out: s }) {
        ((t.u.tA.value = e.texture), (t.u.tB.value = n.texture), (t.u.p.value = o), t.render(s));
      },
    };
  },
};

export { P3, P3 as fade };
