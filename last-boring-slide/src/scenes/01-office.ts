/**
 * [INPUT]: 依赖 three、engine/math、engine/gfx、shared/officeKit、shared/chart 与 i18n 的 tx/isZh。
 * [OUTPUT]: 提供 $3 场景定义与 sceneOffice 语义别名。
 * [POS]: 01-office 的唯一场景入口。中文模式的动态改写与逐字删除按中文长度推进。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */

import * as THREE from "three";
import { Ct, K, Te, bt } from "../engine/math";
import { Fe } from "../engine/gfx";
import { Qn, Wf, X3, Y3 } from "../shared/officeKit";
import { $f, a0 } from "../shared/chart";
import { isZh, tx } from "../i18n";
var To = [1.9, 1.35, 1.25, 1.1, 1.05, 1.05, 1.05, 1.25, 1.5, 2.6],
  js = 9.1,
  co = [js];
To.forEach((i) => co.push(co[co.length - 1] + i));
var Ms = co[co.length - 1],
  bA = Ms + 2.6,
  wA = ["Introduction", "Benefits and challenges", "Best practices", "Next steps", "Questions"];
export var $3 = {
    id: "office",
    title: "The Future of AI",
    enterWith: "fade",
    hud: {
      color: (i) =>
        i.beat < 2 || i.at(2) < js || i.at(2) > Ms + 0.3
          ? "#7f7f7f"
          : [
              "#7f7f7f",
              "#0c0d0f",
              "#0b2346",
              "#15110a",
              "#0d3b2a",
              "#ffffff",
              "#6b0f2c",
              "#5a1404",
              "#ffffff",
              "#ffffff",
            ][Math.min(9, Math.max(0, co.findIndex((t) => t > i.at(2)) - 1))],
      font: (i) => (i.beat < 2 || i.at(2) < js ? "arial" : "monoMed"),
      alpha: 0.9,
    },
    beats: [
      { dur: 0.5, hold: 4, page: "1" },
      { dur: 4.2, hold: 3.5, page: "2" },
      { dur: bA, hold: 1.5, page: "3" },
    ],
    notes: [
      `Hello. This is a talk about the future of AI.
(Say it flatly. Let the slide be boring. Wait.)`,
      `Here is the agenda. We will start with an introduction, then look at benefits and challenges...
(Read the bullets out loud, slowly. Then press next and stop talking.)`,
      "Do not touch anything. Let the deck work. Pick up again when the chart is on screen.",
    ],
    create(i) {
      let { gfx: t, view: e } = i,
        n = t.target({}),
        o = t.target({}),
        s = null,
        a = i.overlay(),
        r = new Qn({ color: "#ffffff", order: -10 });
      a.add(r);
      let l = Wf(i, a),
        c = i.text("The Future of AI", {
          x: 960,
          y: 450,
          size: 96,
          font: "arial",
          color: "#000000",
          align: "center",
          valign: "middle",
        }),
        u = i.text("An Overview", {
          x: 960,
          y: 590,
          size: 44,
          font: "arial",
          color: "#7f7f7f",
          align: "center",
          valign: "middle",
        });
      a.add(c, u);
      let f = i.overlay(),
        h = new Qn({ color: "#ffffff", order: -10 });
      f.add(h);
      let d = Wf(i, f),
        p = i.text("Agenda", { x: 130, y: 150, size: 80, font: "arial", color: "#000000", valign: "middle" }),
        x = wA.map((Z, H) => {
          let Y = i.text("\u2022   " + Z, {
            x: 150,
            y: 330 + H * 108,
            size: 46,
            font: "arial",
            color: "#262626",
            valign: "middle",
          });
          return (f.add(Y), Y);
        }),
        v = X3(),
        m = new Qn({ tex: v.tex, order: 3 });
      f.add(m, p);
      let g = new Qn({ color: "#000000", order: 5 });
      f.add(g);
      let b = new i.SelectBox(),
        y = i.overlay();
      y.add(b);
      let S = t.pass(
          Fe +
            `uniform sampler2D tA,tB; uniform float p; uniform int mode; uniform vec4 v;
      float cov(vec2 uv){ float asp=uRes.x/uRes.y; vec2 q=vec2(uv.x*asp,uv.y); float w=2.2/uRes.y;
       if(mode==0){ vec2 n=vec2(10.,6.); vec2 c=floor(uv*n); vec2 f=fract(uv*n); float odd=mod(c.x+c.y,2.); float k=clamp(p*2.-odd,0.,1.); return step(f.x,k); }
       if(mode==1){ float d=dot(uv-.5,normalize(vec2(1.,.35)))+.68; return 1.-smoothstep(-.0015,.0015,d-p*1.36); }
       if(mode==2){ vec2 c=vec2(.72*asp,.62); float r=p*p*(3.-2.*p)*2.3; return 1.-smoothstep(-w,w,length(q-c)-r); }
       if(mode==3){ float s=fract(uv.y*9.); float k=clamp(p*1.6-uv.x*.6,0.,1.); return 1.-smoothstep(-.01,.01,abs(s-.5)*2.-(k*1.04-.02)); }
       if(mode==4){ float n=9.; float i=floor(uv.x*n); float k=clamp(p*1.7-i/n*.7,0.,1.); k=k*k*(3.-2.*k); float y=mod(i,2.)<.5?uv.y:1.-uv.y; return 1.-smoothstep(-.001,.001,y-k); }
       if(mode==5){ vec2 c=floor(uv*vec2(32.,18.)); float d=length((c/vec2(32.,18.)-.5)*vec2(asp,1.)); return step(d+.25*hash12(c),p*1.45-.1); }
       if(mode==6){ float a=atan(uv.y-.5,(uv.x-.5)*asp)/6.28318+.5; float k=fract(a*5.+p*.4); return 1.-smoothstep(-.01,.01,k-p*1.02); }
       if(mode==7){ float s=sin(length(q-vec2(.5*asp,.5))*16.-p*6.)*.10*(1.-p); return 1.-smoothstep(-w,w,length(q-vec2(.5*asp,.5))+s-p*1.15); }
       if(mode==8){ float d=uv.x+.05*sin(uv.y*9.+p*7.)+.03*sin(uv.y*23.-p*9.); return 1.-smoothstep(-.002,.002,d-(p*1.2-.1)); }
       return p; }
      void main(){ float k=cov(vUv); vec3 a=texture(tA,vUv).rgb,b=texture(tB,vUv).rgb; o=vec4(mix(a,b,k),1.); }`,
          { tA: null, tB: null, p: 0, mode: 0, v: new THREE.Vector4() },
        ),
        M = null,
        w = null,
        E = i.overlay(),
        T = new Qn({ order: 0 });
      E.add(T);
      let _ = new Qn({ color: "#ffffff", order: -5 });
      E.add(_);
      function R() {
        if (!a0) return;
        let Z = t.aspect,
          H = Math.min(3072, Math.max(1280, Math.round(e.ppu * (Z >= 16 / 9 ? e.w : (e.h * 16) / 9)))),
          Y = Math.round((H * 9) / 16);
        ((w = w || document.createElement("canvas")),
          (w.width = H),
          (w.height = Y),
          $f(w.getContext("2d"), H, Y, {}),
          M && M.dispose(),
          (M = new THREE.CanvasTexture(w)),
          (M.colorSpace = THREE.NoColorSpace),
          (M.generateMipmaps = !1),
          (M.minFilter = THREE.LinearFilter),
          (M.flipY = !1),
          (T.mat.uniforms.tA.value = M),
          (T.mat.uniforms.uT.value = 1),
          s && s.face.set(M));
      }
      let L = (Z, H, Y, q = 17) => {
          let source = tx(Z);
          let rate = isZh() ? Math.max(3, q * 0.42) : q;
          return source.slice(0, Math.max(0, Math.floor((Y - H) * rate)));
        },
        k = -1,
        P = {},
        C = (Z, H, Y, q) => {
          (H && !P[Z] && q.dt > 0 && q.dir > 0 && Y(), (P[Z] = H));
        },
        A = [0, 0, 100, 100],
        N = 0,
        G = -1,
        B = -1,
        ot = 0,
        ut = "3";
      function lt(Z) {
        let agenda = tx("Agenda");
        let bad = tx("This slide is bad.");
        return Z < 1.9
          ? agenda
          : Z < 2.5
            ? isZh()
              ? agenda.slice(0, Math.max(0, agenda.length - Math.floor((Z - 1.9) * (agenda.length / 0.6))))
              : "Agenda".slice(0, Math.max(0, 6 - Math.floor((Z - 1.9) * 12)))
            : Z < 4.6
              ? L("This slide is bad.", 2.5, Z) || " "
              : Z < 7.4
                ? bad
                : Z < 8
                  ? isZh()
                    ? bad.slice(0, Math.max(0, bad.length - Math.floor((Z - 7.4) * (bad.length / 0.6)))) || " "
                    : "This slide is bad.".slice(0, Math.max(0, 18 - Math.floor((Z - 7.4) * 34))) || " "
                  : L("I can fix it.", 8, Z, 20) || " ";
      }
      return {
        init() {
          ((s = Y3(i)),
            R(),
            s.forEach((Z, H) => {
              (Z.update(0.6, 1, {}), Z.render(n));
            }));
        },
        enter(Z) {
          ((P = {}), (k = -1));
        },
        resize() {
          R();
        },
        page(Z) {
          if (Z.beat < 2) return Z.beat + 1;
          let H = Z.at(2);
          if (H < js) return "3";
          let Y = co.findIndex((q) => q > H);
          return Y < 0 ? " " : String(Y + 3);
        },
        update(Z) {
          for (let rt of [r, h, _]) rt.set(e.x0, e.y0, e.w, e.h);
          (l.update(), d.update(), c.animate(), u.animate());
          let H = Z.at(2),
            Y = Z.p[2] > 0,
            q = (rt) => bt.out2(Z.k(1, 1.3 + rt * 0.55, 1.75 + rt * 0.55, bt.lin)),
            st = Y ? lt(H) : "Agenda";
          (st !== p.text &&
            (st.length !== k && Z.dir > 0 && Z.dt > 0 && i.sfx("type", { gain: 0.8 }),
            (k = st.length),
            p.set(st)),
            p.animate());
          let ct = (rt) => H > 5.35 + rt * 0.13;
          x.forEach((rt, U) => {
            let j = q(U);
            ((rt.x = K(-900, 150, j)),
              (rt.alpha = j > 0 && !(Y && ct(U)) ? 1 : 0),
              rt.animate(),
              Y && C("db" + U, ct(U), () => i.sfx("delete", { gain: 0.7, pitch: 1 + U * 0.04 }), Z));
          });
          let V = bt.io3(Te(6.15, 7, H)) * (Y ? 1 : 0);
          (v.draw(V, 0, bt.out2(Te(6.9, 7.35, H)) * (Y ? 1 : 0)),
            m.set(1060, -200, 750, 980),
            m.alpha(Z.k(1, 0.2, 0.3) * (H > 8.6 && Y ? 0 : 1)));
          let ft = Y && ((H > 1.9 && H < 4.4) || (H > 7.4 && H < 9));
          g.set(p.x + (p.text.trim() ? p.width : 0) + 5, 112, 4, 76).alpha(
            ft && (Math.sin(H * 9) > -0.4 || H < 4) ? 1 : 0,
          );
          let nt = null,
            Mt = 0,
            Et = Y,
            at = [p.x - 24, 92, Math.max(120, p.width) + 48, 116];
          if (H < 4.7) ((nt = [106, 92, Math.max(300, p.width) + 48, 116]), (Mt = Te(0.85, 1.15, H)));
          else if (H < 5.55) {
            if (((nt = [126, 272, 660, 548]), (Mt = Te(4.75, 5, H)), H > 5.35)) {
              let U = Te(5.35, 6, H);
              nt = [126, 272 + 548 * U, 660, 548 * (1 - U) + 2];
            }
          } else if (H < 7.25) {
            let rt = v.tip,
              U = 1060 + rt[0],
              j = 190 + rt[1],
              J = bt.io3(Te(5.6, 5.95, H));
            ((nt = [K(1060, U - 34, J), K(250, j - 34, J), K(750, 68, J), K(540, 68, J)]),
              (Mt = Te(5.55, 5.8, H)));
          } else H < js && ((nt = at), (Mt = Te(7.28, 7.45, H)));
          if (
            (C("sel1", Y && H > 0.85, () => i.sfx("select"), Z),
            C("sel2", Y && H > 4.75, () => i.sfx("select"), Z),
            C("sel3", Y && H > 5.6, () => i.sfx("select"), Z),
            C("bend", Y && H > 6.1, () => i.sfx("rise", { gain: 0.6 }), Z),
            C("sel4", Y && H > 7.3, () => i.sfx("select"), Z),
            (G = -1),
            (B = -1),
            Y && H >= js - 0.5)
          ) {
            let rt = 0;
            for (; rt < To.length - 1 && H >= co[rt + 1];) rt++;
            let U = H - co[rt],
              j = Math.min(0.62, To[rt] * 0.46);
            if (H < js) ((G = -1), (B = -1));
            else {
              let J = Te(0, j, U);
              ((G = rt - 1),
                (B = rt),
                (ot = bt.io3(J)),
                (N = [1, 2, 3, 4, 5, 6, 8, 7, 2, 1][rt]),
                J >= 1 && (G = B));
              for (let Pt of new Set([G, B])) Pt >= 0 && s[Pt].update(Math.max(0, H - co[Pt]), To[Pt], Z);
            }
            if (
              ((s.face.k = M ? Te(Ms - 1.15, Ms + 0.35, H) : 0),
              H >= Ms - 1.2 && s[To.length - 1].update(H - co[To.length - 1], To[To.length - 1], Z),
              H >= Ms && ((G = B = To.length - 1), (H >= Ms + 0.36 || !M) && (G = B = 99)),
              H >= js && H < Ms)
            ) {
              let J = s[rt],
                Pt = rt ? s[rt - 1].rect() : at,
                $ = bt.outBack(Te(0, 0.34, U), 1.1);
              ((nt = J.rect().map((D, z) => K(Pt[z], D, $))), (Mt = 1));
              let W = Math.sin(H * 7) * 3;
              ((nt = [nt[0] - W, nt[1] - W, nt[2] + W * 2, nt[3] + W * 2]),
                rt === To.length - 1 && (Mt = 1 - Te(To[rt] * 0.45, To[rt] * 0.6, U)));
            } else H >= Ms && (Mt = 0);
            for (let J = 0; J < To.length; J++)
              C(
                "g" + J,
                H > co[J],
                () => {
                  (i.sfx("select", { pitch: 1 + J * 0.07 }),
                    i.sfx(J > 6 ? "boom" : "pop", { gain: 0.5 + J * 0.04, pitch: 1 + J * 0.05 }));
                },
                Z,
              );
            C("end", H > Ms, () => i.sfx("shimmer"), Z);
          }
          if ((b.color(Y && H > co[5] && H < co[6] ? "#ffffff" : i.SELECT), nt && Et)) {
            let rt = H < js && H > 0.8 ? bt.outBack(Ct(Mt), 2) : 1;
            b.set(...nt)
              .alpha(Ct(Mt * 3))
              .size(Math.max(0.05, rt))
              .knob(nt[2] > 160);
          } else b.alpha(0);
          if (a0) {
            let rt = t.aspect,
              U = rt >= 16 / 9 ? e.w : (e.h * 16) / 9,
              j = (U * 9) / 16;
            T.set(960 - U / 2, 540 - j / 2, U, j);
          }
        },
        render(Z, H) {
          let Y = (st, ct) => {
            st === 99 ? E.render(ct) : st < 0 ? f.render(ct) : s[st].render(ct);
          };
          if (H.p[2] > 0 && B !== -1) {
            if (G === B) {
              (Y(B, Z), y.render(Z));
              return;
            }
            (Y(G, n),
              Y(B, o),
              (S.u.tA.value = n.texture),
              (S.u.tB.value = o.texture),
              (S.u.p.value = ot),
              (S.u.mode.value = N),
              S.render(Z),
              y.render(Z));
            return;
          }
          let q = H.k(1, 0, 1.1, bt.lin);
          if (q <= 0) {
            a.render(Z);
            return;
          }
          if (q >= 1) {
            (f.render(Z), y.render(Z));
            return;
          }
          (a.render(n),
            f.render(o),
            (S.u.tA.value = n.texture),
            (S.u.tB.value = o.texture),
            (S.u.p.value = q),
            (S.u.mode.value = 0),
            S.render(Z));
        },
      };
    },
  };

export { $3 as sceneOffice };
