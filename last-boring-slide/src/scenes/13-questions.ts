/**
 * [INPUT]: 依赖 engine/math、shared/officeKit、engine/types 与 i18n 的 tx/isZh。
 * [OUTPUT]: 提供 qb 与语义别名 sceneQuestions。
 * [POS]: scenes 根目录的问答场景。中文模式的动态输入按中文长度与节奏推进。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */
import { Ct, K, Te, bt } from "../engine/math";
import { Qn, Wf } from "../shared/officeKit";
import type { SceneDef } from "../engine/types";
import { isZh, tx } from "../i18n";

export const qb: SceneDef = {
  id: "questions",
  title: "Any questions?",
  enterWith: "portal-out",
  hud: { color: "#7f7f7f", font: "arial", alpha: 0.9 },
  beats: [
    { dur: 0.6, hold: 4, page: "1" },
    { dur: 4, hold: 2.5, page: "1" },
    { dur: 12, hold: 8, page: "1" },
  ],
  notes: [
    `Any questions?
(Back to the dull template. Let people think it is over.)`,
    "(Press next and look at the screen, not at the room.)",
    `Leave it up. That is the question the whole talk comes down to: something is going to be able to edit the world, and we have to be able to say what we want.
(After a few seconds the slide tilts by one degree.)`,
  ],
  create(i) {
    let { gfx: t, view: e, THREE: n } = i,
      o = i.overlay(),
      s = i.overlay(),
      a = i.overlay(),
      r = new Qn({ color: "#0d0f13", order: -20 });
    o.add(r);
    let l = new n.Group();
    s.scene.add(l);
    let c = new Qn({ color: "#ffffff", order: -10 }),
      u = t.target({}),
      f = Wf(i, s);
    s.add(c);
    let h = i.text("Any questions?", {
        x: 960,
        y: 420,
        size: 96,
        font: "arial",
        color: "#000000",
        align: "center",
        valign: "middle",
      }),
      d = i.text(" ", {
        x: 960,
        y: 590,
        size: 60,
        font: "arial",
        color: "#000000",
        align: "center",
        valign: "middle",
      }),
      p = new Qn({ color: "#000000", order: 5 });
    s.add(h, d, p);
    let x = new i.SelectBox();
    a.add(x);
    let v = t.pass(
        "uniform sampler2D tA; uniform float ang,sc; uniform vec3 bg; void main(){ vec2 as=vec2(uRes.x/uRes.y,1.); vec2 p=(vUv-.5)*as; float c=cos(ang),s=sin(ang); p=mat2(c,-s,s,c)*p/sc; vec2 u=p/as+.5; vec2 d=min(u,1.-u)*uRes; float e=clamp(min(d.x,d.y)+.5,0.,1.); vec2 q=u-vec2(.004,-.007); vec2 dd=min(q,1.-q); float sh=smoothstep(-.02,.012,min(dd.x*as.x,dd.y)); o=vec4(mix(bg*(1.-.6*sh),texture(tA,u).rgb,e),1.); }",
        { tA: null, ang: 0, sc: 1, bg: new n.Vector3(0.12, 0.125, 0.14) },
      ),
      m = tx("I have one."),
      g = tx("What do you want?"),
      b = "",
      y = {},
      S = (E, T, _, R) => {
        (T && !y[E] && R.dt > 0 && R.dir > 0 && _(), (y[E] = T));
      },
      M = 0,
      w = 1,
      tl: number | undefined;
    return {
      enter() {
        ((y = {}), (b = ""));
      },
      update(E) {
        (c.set(e.x0, e.y0, e.w, e.h), r.set(e.x0, e.y0, e.w, e.h), f.update(), h.animate());
        let T = E.at(1),
          _ = E.at(2),
          R = " ";
        (E.p[2] > 0
          ? (R =
              _ < 0.9
                ? m.slice(0, Math.max(0, m.length - Math.floor(_ * (isZh() ? 8 : 22))))
                : g.slice(0, Math.max(0, Math.floor((_ - 1.5) * (isZh() ? 5 : 11)))))
          : E.p[1] > 0 && (R = m.slice(0, Math.max(0, Math.floor((T - 1.5) * (isZh() ? 4 : 9))))),
          (R = R || " "),
          R !== b && (E.dt > 0 && E.dir > 0 && i.sfx("type", { gain: 0.8 }), (b = R), d.set(R)),
          d.animate());
        let L = R.trim() ? d.width : 0,
          k = E.p[1] > 0 && T > 0.8;
        (p.set(960 + L / 2 + 6, 560, 3.5, 62).alpha(k && Math.sin(E.t * 6.2) > -0.3 ? 1 : 0),
          S("s", E.p[1] > 0 && T > 0.55, () => i.sfx("select"), E));
        let P = g.length,
          C = 1.5 + P / 11,
          A = bt.io4(Te(C + 1, C + 3.4, _)),
          N = Math.max(260, L) + 60,
          G = [960 - N / 2, 534, N, 112],
          B = e,
          ot = 26,
          ut = [B.x0 + ot, B.y0 + ot, B.w - 2 * ot, B.h - 2 * ot];
        (S("g", A > 0.05, () => i.sfx("select", { pitch: 0.5 }), E),
          S("g2", A > 0.9, () => i.sfx("sub", { gain: 0.5 }), E));
        let lt = A * Math.sin(E.t * 0.9) * 4,
          Z = G.map((q, st) => K(q, ut[st], A)),
          H = Te(0.5, 0.8, T);
        x.set(Z[0] - lt, Z[1] - lt, Z[2] + 2 * lt, Z[3] + 2 * lt)
          .alpha(Ct(H * 3))
          .size(Math.max(0.05, bt.outBack(Ct(H), 2)) * (1 + 0.55 * A))
          .knob(A < 0.02);
        let Y = bt.io4(Te(C + 4.2, C + 6.4, _));
        if (
          ((M = ((-Y * Math.PI) / 180) * (1 + 0.03 * Math.sin(E.t * 0.7))),
          (w = 1 - 0.035 * Y),
          S("tilt", Y > 0.02, () => i.sfx("creak", { gain: 0.5 }), E),
          (x.mat.uniforms.uRot.value = -M * 0 + M * -1),
          Y > 0)
        ) {
          let q = w,
            st = 960,
            ct = 540;
          x.set(
            st + (Z[0] - lt - st) * q,
            ct + (Z[1] - lt - ct) * q,
            (Z[2] + 2 * lt) * q,
            (Z[3] + 2 * lt) * q,
            -M,
          );
        }
        tl = Y;
      },
      render(E, T) {
        if (tl <= 0) {
          (s.render(E), a.render(E));
          return;
        }
        (s.render(u),
          (v.u.tA.value = u.texture),
          (v.u.ang.value = M),
          (v.u.sc.value = w),
          v.render(E),
          a.render(E));
      },
    };
  },
};
export { qb as sceneQuestions };
