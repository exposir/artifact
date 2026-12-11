/**
 * [INPUT]: 依赖 three、engine/math、engine/gfx 与同目录 prelude/room/landscape/celestial/ruler/ui/timeline/motion。
 * [OUTPUT]: 提供目标场景 Pb 的节拍、相机、音频、菜单和渲染生命周期。
 * [POS]: 10-aim 的主场景编排；组合室内、远景、天体和标尺。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */
import * as THREE from "three";
import { Ct, Fn, K, Si, Ve, bt, kt } from "../../engine/math";
import { Fe } from "../../engine/gfx";
import { wb } from "./room";
import { Sb } from "./landscape";
import { Eb } from "./celestial";
import { oi, _b } from "./ruler";
import { Qs, Tb } from "./ui";
import { ta, k0, kr, Ab, Qv, Fr, VR, fo, vn, Oo, bh, D0, Rb, uo, Cb, U0, H0 } from "./timeline";
import { createAimMotion } from "./motion";
import type { Point3, SceneDef } from "../../engine/types";

interface AimSceneDynamicState {
  X?: number;
  y?: number;
  z?: number;
  unit?: number;
  yaw?: number;
  T2?: number;
  ride?: boolean;
  inRange?: boolean;
  rate?: number;
  tip?: number;
  nock?: number;
  string?: number;
  draw?: number;
  vib?: number;
  loosed?: boolean;
  moon?: number;
  mx?: number;
  mr?: number;
  sx?: number;
  star?: boolean;
  starS?: number[];
  trav?: number;
}

export const Pb: SceneDef = {
    id: "aim",
    title: "Aim",
    enterWith: "line",
    hud: { color: "#e9e1d2", font: "monoMed" },
    beats: [
      { dur: 5, delay: 1.2, hold: 3, page: "\u221E" },
      { dur: 5, hold: 3.5, page: "\u221E" },
      { dur: Oo, hold: 3.5, page: "\u221E" },
      { dur: 5, hold: 5, page: "\u221E" },
    ],
    notes: [
      "Everything so far assumed one thing: that it aims where we meant it to. Alignment is the question of what it actually wants.",
      "Suppose we get it almost right. One degree off. At ten metres that is seventeen centimetres. Every demo and every test happens at ten metres.",
      "But the same degree keeps going. At the Moon you miss by about 6,700 kilometres, almost two whole Moons. At the nearest star you miss by 4,700 times the distance from the Earth to the Sun. It is only geometry: the tangent of one degree times the distance.",
      "And for a system that can stop us from changing it, there may be no second try.",
    ],
    create(i) {
      let { gfx: t, view: e } = i,
        n = t.target({ samples: 4, depth: !0 }),
        o = t.target({}),
        s = i.overlay(),
        a = new THREE.PerspectiveCamera(35, 1, 0.03, 80),
        r = wb(t),
        l = Sb(t),
        c = Eb(t),
        u = _b(t),
        f = Tb(i, s),
        motion = createAimMotion(),
        h = t.pass(
          Fe +
            "uniform float uA,uK; uniform vec2 uOff; void main(){ vec2 p=(vUv-.5)*vec2(uRes.x/uRes.y,1.); float f=fbm(p*vec2(9.,26.))*.5+fbm(p*vec2(40.,8.)+3.)*.5; vec3 pap=vec3(1.,.86,.66)*(.58+.40*f)*(.95-.45*dot(p,p)); float n=fbm(p*1.6/(1.+uK)+uOff)+.5*fbm(p*4.+uOff*2.)-.25; float a=uA; if(uK>=0.&&uOff.x!=0.){ pap=mix(vec3(.20,.20,.205),vec3(.62,.50,.37),smoothstep(-.8,1.1,p.x+n*.9)); a=smoothstep(1.-uA*1.6,1.8-uA*1.6,n*.5+.4)*min(1.,uA*1.5); } o=vec4(pap*a,a); }",
          { uA: 0, uK: 0, uOff: new THREE.Vector2() },
          { blending: THREE.CustomBlending, transparent: !0 },
        );
      ((h.material.blendSrc = THREE.OneFactor), (h.material.blendDst = THREE.OneMinusSrcAlphaFactor));
      let d = t.pass(
          "uniform sampler2D tA; uniform vec2 uC; uniform float uK; float ign(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); } void main(){ vec2 d=vUv-uC; float j=ign(gl_FragCoord.xy); vec3 c=vec3(0.); for(int i=0;i<15;i++){ float f=((float(i)+j*.8)/15.-.5)*uK; c+=min(texture(tA,uC+d*(1.+f)).rgb,vec3(30.)); } o=vec4(c/15.,1.); }",
          { tA: null, uC: new THREE.Vector2(0.5, 0.5), uK: 0 },
        ),
        p = "#f1e9da",
        x = "#17181b",
        v = i.text(
          `What does
it want?`,
          { x: 120, y: 250, size: 112, font: "display", color: p, valign: "middle", leading: 1.16 },
        ),
        m = i.text(
          `Miss by
one degree.`,
          { x: 120, y: 240, size: 88, font: "display", color: p, valign: "middle", leading: 1.16 },
        ),
        g = i.text("10 metres: 17 cm", { x: 0, y: 0, size: 36, font: "monoMed", color: x, valign: "middle" }),
        b = i.text("The Moon: 6,700 km", {
          x: 0,
          y: 0,
          size: 38,
          font: "monoMed",
          color: p,
          align: "center",
          valign: "middle",
        }),
        y = i.text("The nearest star: 4,700 times the distance to the Sun", {
          x: 960,
          y: 900,
          size: 34,
          font: "monoMed",
          color: p,
          align: "center",
          valign: "middle",
        }),
        S = i.text("There is no undo.", {
          x: 960,
          y: 850,
          size: 96,
          font: "display",
          color: p,
          align: "center",
          valign: "middle",
        }),
        M = [0, 1, 2].map(() => new Qs({ c: [1, 1, 1], order: 8 })),
        w = new i.SelectBox({ handle: 7, line: 2 });
      s.add(...M, v, m, g, b, y, S, w);
      let E = (V, ft, nt, Mt, Et, at, rt = 12, U = 2) => {
          let j = Math.hypot(nt - V, Mt - ft),
            J = at;
          M.forEach((W) => {
            (W.m.uniforms.uC.value.set(...J), W.alpha(Et).px(1 / e.ppu));
          });
          let Pt = Math.atan2(Mt - ft, nt - V),
            $ = (V + nt) / 2,
            tt = (ft + Mt) / 2;
          (M[0].set($ - j / 2, tt - U / 2, j, U, Pt),
            M[1].set(V - U / 2, ft - rt, U, rt * 2, Pt),
            M[2].set(nt - U / 2, Mt - rt, U, rt * 2, Pt));
        },
        T = { X: bh, px: 0, py: 0, pz: 0, yaw: 0, pitch: 0, roll: 0, fov: 35, unit: 1, ride: !1 },
        _ = new THREE.Vector3(),
        R = new THREE.Vector3(),
        L = new THREE.Vector3(),
        k = new THREE.Vector3(),
        P = { uA: 0 },
        C: Record<string, any> = {},
        A = (V, ft, nt, Mt) => {
          (ft && !C[V] && Mt.dt > 0 && Mt.dir > 0 && Mt.enter >= 0 && nt(), (C[V] = ft));
        },
        N = (V, ft, nt) => (
          _.set(V, ft, nt).project(a),
          [e.x0 + (_.x * 0.5 + 0.5) * e.w, e.y0 + (-_.y * 0.5 + 0.5) * e.h, _.z]
        ),
        G = (V, ft, nt) => {
          if ((_.set(V, ft, nt).applyQuaternion(B), _.z > -0.001)) return null;
          let Mt = a.projectionMatrix.elements;
          return [
            e.x0 + (((_.x * Mt[0]) / -_.z) * 0.5 + 0.5) * e.w,
            e.y0 + (-((_.y * Mt[5]) / -_.z) * 0.5 + 0.5) * e.h,
          ];
        },
        B = new THREE.Quaternion(),
        ot = new THREE.Euler(0, 0, 0, "YXZ"),
        ut = [1, 0.8, 0.5],
        lt = [0.8, 0.82, 0.86],
        Z = {} as AimSceneDynamicState;
      return {
        async init() {
          c.init();
          let V = { t: 0, q: 1 };
          (a.position.set(-0.3, 0, 1.7),
            a.quaternion.setFromEuler(ot.set(0, -0.2, 0)),
            (a.aspect = t.aspect),
            (a.near = 0.03),
            (a.far = 60),
            a.updateProjectionMatrix(),
            a.updateMatrixWorld(),
            B.copy(a.quaternion).invert(),
            r.set({ t: 0, cam: a.position }),
            r.draw(a, n, V, 1),
            l.draw(a, n, 0, L.set(3e3, 400, 0), 0, 0, 500),
            c.drawSky(a, n, 0, { streak: 1, len: 0.5 }),
            c.drawEarth(a, n, k.set(0.1, 1.1, 0), 0.22, 1, 0),
            (c.moon.visible = c.ring.visible = !0),
            c.moonU.uS.value.set(4, 0, 0, 0.3),
            c.beads.forEach((ft, nt) => {
              ((ft.m.visible = !0), ft.u.uS.value.set(5 + nt, 0, 0, 0.3));
            }),
            t.draw(c.bodies, a, n, { clear: !1 }),
            u.begin(a, 0),
            u.line(-1, -0.1, -1, 5, -0.1, -3, { c: ut }),
            u.sheet(-5, -0.1, -1, 20, 1, 0.1),
            u.draw(a, n),
            c.glow(0, 3, 0, -1, 1, 1, 1, 2),
            c.drawGlow(a, n, 1, 0),
            (h.u.uA.value = 0.5),
            h.render(n),
            (d.u.tA.value = n.texture),
            (d.u.uK.value = 0.05),
            d.render(o));
        },
        enter() {
          C = {};
          for (let V of [
            "loose",
            "hit",
            "paper",
            "cloud",
            "moon",
            "bead0",
            "bead1",
            "star",
            "menu",
            "u0",
            "u1",
            "u2",
            "u3",
            "sh",
          ])
            C[V] = !0;
          C.fresh = !0;
        },
        update(V) {
          let ft = V.at(2),
            nt = V.p[2] > 0,
            Mt = V.t,
            [Et, at, rt, U, j, J, Pt] = motion.H(V),
            $ = Et,
            tt = Math.max($, 0.02) * oi;
          if (nt) {
            let Jt = kt(ft / 0.8);
            $ = Math.exp(uo.lnX(ft));
            let te = V.since(2);
            tt = $ * oi;
            let se = uo.gy(ft) * tt,
              ee = uo.gz(ft) * tt;
            ((Et = ft < 1.5 ? K(Et, $, Jt) : $),
              ($ = Et),
              (tt = $ * oi),
              (at = K(at, se, Jt)),
              (rt = K(rt, ee, Jt)),
              (U = K(U, uo.yaw(ft), Jt)),
              (j = K(j, uo.pitch(ft), Jt)),
              (J = uo.roll(ft)),
              (Pt = uo.fov(ft)));
          }
          let W = V.k(2, Oo - 1.2, Oo, bt.io3),
            D = W * (1 - Math.exp(-Math.max(0, V.since(2) - Oo) / 40)),
            z = 0;
          if (W > 0) {
            let te = 1.05 - D * 0.25;
            $ = Qv * (1 - te / 57.29);
            let se = $ * oi;
            ft >= Oo - 0.001
              ? ((tt = se),
                (at = uo.gy(ft) * tt * (1 + 0.06 * Math.sin(Mt * 0.13) * W)),
                (rt = uo.gz(ft) * tt * (1 + 0.02 * Math.sin(Mt * 0.1) * W)))
              : ($ = Et);
          }
          let pt = Math.max(1, 16 / 9 / t.aspect);
          ((a.aspect = t.aspect), (a.fov = (2 * Math.atan(Math.tan((Pt * ta) / 2) * pt)) / ta));
          let ht = V.mouse.x * 2.2,
            gt = V.mouse.y * 1.4;
          (ot.set((j + gt) * ta, -90 * ta + (U - ht) * ta, J * ta),
            a.quaternion.setFromEuler(ot),
            a.position.set(Et, at, rt),
            B.copy(a.quaternion).invert());
          let dt = $ < 14;
          (dt ? a.position.set(Et, at, rt) : a.position.set(0, 0, 0),
            (a.near = dt ? 0.03 : 0.02),
            (a.far = dt ? 60 : 3e3),
            a.updateProjectionMatrix(),
            a.updateMatrixWorld(),
            (Z.X = $),
            (Z.y = at),
            (Z.z = rt),
            (Z.unit = tt),
            (Z.yaw = U),
            (Z.T2 = ft),
            (Z.ride = nt),
            (Z.inRange = dt),
            (Z.rate = nt ? (uo.lnX(ft + 0.02) - uo.lnX(ft - 0.02)) / 0.04 : 0),
            (ft >= Oo || ft <= 0) && (Z.rate = 0));
          let Kt = V.at(1) - 0.3,
            Ot = V.p[1] > 0 && Kt > 0,
            Ut = motion.q(V),
            O = V.k(1, 0.3, 3.3, bt.lin),
            I = V.k(0, -1.2, 2.6, bt.io3),
            et = (1 - (Ot ? 1 : 0)) * I,
            Tt = K(0.82, 1, I) + et * 0.004 * Si(Mt * 17),
            vt = Ot ? Math.exp(-Kt * 2.2) * Math.cos(Kt * 46) : 0;
          Ot && (Tt = Math.max(0, 1 - Kt * 14) - 0);
          let zt = -0.2 - 0.52 * Tt;
          ((r.bowU.uDraw.value = Ot ? Math.max(0, Tt) + vt * 0.1 : Tt), (r.bowU.uVib.value = vt * 0.6));
          let Ft = V.k(1, 3.28, 3.3, bt.lin),
            wt = Math.max(0, V.at(1) - 3.3) + (V.p[1] >= 1 ? Math.max(0, V.since(1) - 5) : 0);
          (r.shU.uHit.value.set(0, k0, wt, Ft), (r.shU.uHole.value = Ft));
          let mt = Ot ? Ut : zt + 0.8,
            Dt = nt ? uo.tip(ft) : 0;
          (nt && (mt = Math.max(mt, 10.01 + Fn(ft / 1.2) * 14)), (Z.tip = mt));
          let it = mt * oi;
          (r.arrow.position.set(
            mt,
            Ot ? 0 : 8e-4 * Si(Mt * 23),
            (Ot ? mt * oi : 0) + (Ot ? 0 : 0.0012 * Si(Mt * 19 + 5)),
          ),
            (r.arrow.rotation.y = Ot ? -1 * ta : 0),
            (r.arrow.visible = mt < 13.9),
            (r.arU.uFlex.value = Ot
              ? 0.022 * Math.exp(-Kt * 0.9) * Math.cos(Kt * 15) * (Ft ? 0 : 1) +
                Ft * 0.02 * Math.exp(-wt * 2.2) * Math.cos(wt * 38)
              : 0),
            (r.arU.uHot.value =
              (0.55 + 0.25 * Math.sin(Mt * 2.1) + (Ot ? 0.4 : 0)) * (1 - 0.85 * Ft * (1 - V.k(2, 0, 0.4)))),
            (r.shojiU.uPass.value = nt ? kt((ft - U0 + 0.75) / 0.4) : 0),
            r.set({ t: Mt, cam: a.position }),
            (Z.nock = mt - 0.8),
            (Z.string = Ot ? -0.2 - 0.05 * vt : zt),
            (Z.draw = r.bowU.uDraw.value),
            (Z.vib = vt),
            (Z.loosed = Ot),
            v.show(V.k(0, 1.6, 3.4, bt.lin), { style: "rise", by: "word", q: V.k(1, 0, 0.9, bt.lin) }),
            m.show(V.k(1, 3.5, 4.9, bt.lin), { style: "rise", by: "word", q: V.k(2, 0, 0.8, bt.lin) }),
            M.forEach((Jt) => Jt.alpha(0)));
          let Rt = V.k(2, 0, 0.5, bt.lin),
            xt = V.k(1, 3.7, 4.8, bt.out4);
          if (xt > 0 && Rt < 1 && dt) {
            let Jt = N(10, -0.12, 0),
              te = N(10, -0.12, k0);
            E(
              Jt[0],
              (Jt[1] + te[1]) / 2,
              K(Jt[0], te[0], xt),
              (Jt[1] + te[1]) / 2,
              1 - Rt,
              [0.09, 0.095, 0.105],
            );
            let se = N(10, -0.5, k0 / 2);
            ((g.x = (Jt[0] + te[0]) / 2 - g.width / 2),
              (g.y = (Jt[1] + te[1]) / 2 + 44),
              g.mesh.position.set(g.x, g.y, 0));
          }
          g.show(V.k(1, 4, 4.9, bt.lin), { style: "blur", q: Rt, by: "word" });
          let Wt = (kr - $) / tt,
            Xt = Ab / tt;
          ((Z.moon = nt && $ > 3e6 && $ < kr * 3 ? 1 : 0), (Z.mx = Wt), (Z.mr = Xt));
          let Vt = Ct((ft - 7.2) / 1),
            Q = Ct((ft - 9) / 0.4);
          if (Z.moon && Vt > 0 && Q < 1) {
            let Jt = G(Wt, -at / tt, -rt / tt),
              te = G(Wt, -at / tt, (VR / tt) * 1 - rt / tt);
            if (Jt && te) {
              let se = bt.out4(Vt);
              (E(
                Jt[0],
                Jt[1],
                K(Jt[0], te[0], se),
                K(Jt[1], te[1], se),
                (1 - Q) * 0.9,
                [0.95, 0.91, 0.85],
                14,
                2.2,
              ),
                (b.x = K(Jt[0], te[0], 0.56)),
                (b.y = K(Jt[1], te[1], 0.56) + 54),
                (b.rotation = Math.atan2(te[1] - Jt[1], te[0] - Jt[0])),
                b.mesh.position.set(b.x, b.y, 0));
            }
          }
          b.show(Ct((ft - 7.5) / 1.1), { style: "blur", q: Q, by: "word" });
          let Lt = (Qv - $) / tt;
          ((Z.sx = Lt), (Z.star = nt && $ > 1e14));
          let yt = V.k(2, Oo - 0.9, Oo, bt.lin);
          if ((y.show(yt, { style: "blur", by: "word", q: V.k(3, 0, 0.7, bt.lin) }), w.alpha(0), Z.star)) {
            let Jt = G(Lt, -at / tt, -rt / tt),
              te = V.k(2, Oo - 0.45, Oo, bt.lin);
            if (Jt && te > 0) {
              let se = Mt * 0.85,
                ee = Math.floor(se),
                me = bt.io4(Ct((se - ee) * 2.2)),
                be = (Ge, yn) => {
                  let si = Math.sin(Ge * 91.7 + yn * 37.3) * 4375.5;
                  return si - Math.floor(si);
                },
                Ae = (Ge) => {
                  let yn = be(Ge, 1) < 0.4 ? 0.25 : 1;
                  return [
                    (be(Ge, 2) - 0.5) * 190 * yn,
                    (be(Ge, 3) - 0.5) * 220 * yn,
                    44 + 70 * be(Ge, 4) * yn,
                    34 + 56 * be(Ge, 5) * yn,
                  ];
                },
                ln = Ae(ee),
                mn = Ae(ee + 1),
                un = [0, 1, 2, 3].map((Ge) => K(ln[Ge], mn[Ge], me)),
                Re = Math.max(Jt[0], e.x0 + 110) + un[0] * (Jt[0] < e.x0 + 150 ? 0.4 : 1),
                Ne = Jt[1] + un[1];
              (w.set(Re - un[2] / 2, Ne - un[3] / 2, un[2], un[3]).appear(te), (Z.starS = Jt));
            }
          }
          let It = V.k(3, 0.2, 1.3, bt.lin),
            St = V.at(3),
            _t = 4,
            Yt = 0,
            jt = 0;
          if (St > 1.2) {
            Yt = 1;
            let Jt = Ct((St - 1.35) / 1.25);
            if (((_t = 4 - Math.min(4, Math.floor(Jt * 4.999))), St > 2.6)) {
              let te = St < 4.99 ? St - 2.9 : (V.since(3) - 2.9) % 4.2,
                se = te < 1.4 ? Math.max(0, 1 - Math.abs(((te % 0.7) - 0.18) / 0.18)) : 0;
              jt = St < 2.9 ? 0 : se;
            }
          }
          (f.update(It, _t, Yt, jt, Mt, 1 / e.ppu),
            S.show(V.k(3, 2.8, 4.6, bt.lin), { style: "rise", by: "word" }));
          let le = i.audio;
          V.exit < 0.5 &&
            (le.param("tension", V.p[1] > 0 ? 0.25 : 0.35 + 0.5 * I),
            le.param("wind", nt ? Ct(Z.rate / 4) : 0),
            le.param("speed", nt ? Ct(Z.rate / 4) : 0));
          let ye = (Jt, te, se) => {
            C.fresh ? (C[Jt] = te) : A(Jt, te, se, V);
          };
          (ye("creak", V.p[0] > 0.02, () => i.sfx("creak", { gain: 0.8 })),
            ye("loose", Ot, () => {
              (i.sfx("snap", { gain: 1 }), i.sfx("whoosh", { gain: 0.5, pitch: 1.4 }));
            }),
            ye("hit", Ft > 0.5, () => i.sfx("thud", { gain: 0.7, pitch: 1.4 })),
            ye("paper", nt && ft > U0 - 0.35, () => {
              (i.sfx("paper", { gain: 0.6 }), i.sfx("whoosh", { gain: 1 }));
            }),
            ye("cloud", nt && ft > H0 - 0.4, () => i.sfx("whoosh", { gain: 0.8, pitch: 0.8 })),
            ye("moon", nt && ft > 7.2, () => i.sfx("sub", { gain: 0.9 })),
            ye("away", nt && ft > 10, () => i.sfx("whoosh", { gain: 1, pitch: 0.7 })),
            ye("star", nt && ft > Oo - 1.3, () => i.sfx("sub", { gain: 0.7, pitch: 0.8 })),
            ye("menu", St > 0.2, () => i.sfx("click", { gain: 0.6 })));
          for (let Jt = 0; Jt < 5; Jt++)
            ye("u" + Jt, St > 1.35 + Jt * 0.25, () => i.sfx("tick", { gain: 0.4 }));
          (ye("sh0", St > 3, () => i.sfx("tick", { gain: 0.5, pitch: 0.6 })),
            ye("sh1", St > 3.7, () => i.sfx("tick", { gain: 0.5, pitch: 0.6 })),
            (C.fresh = !1));
        },
        exit() {
          for (let V of ["tension", "wind", "speed"]) i.audio.param(V, 0);
        },
        render(V, ft) {
          let { X: nt, y: Mt, z: Et, unit: at, T2: rt, ride: U, inRange: j } = Z,
            J = ft.t,
            Pt = 1,
            $ = 0.5,
            tt = 1,
            W = 0.34,
            D: Point3 = [0.012, 0.011, 0.01];
          if ((u.begin(a, J), j)) {
            r.draw(a, n, ft, 1);
            let ht = a.position.x,
              gt = a.position.y,
              dt = a.position.z,
              Kt = 1 - kt((ft.enter - 0.55) / 0.45) * kt(ft.t / 3.2),
              Ot = 0.32 + 0.25 * ft.k(1, 0, 1) + Kt * 2.2,
              Ut = r.limb(1, Z.draw, Z.vib),
              O = r.limb(-1, Z.draw, Z.vib),
              I = [0.62, 0.56, 0.47];
            if (
              (u.line(Ut[0] - ht, Ut[1] - gt, -dt, Z.string - ht, -gt, -dt, {
                r: 0.0011,
                min: 0.9,
                c: I,
                i: 0.55,
                halo: 0,
                pad: 3,
                spread: 1,
              }),
              u.line(O[0] - ht, O[1] - gt, -dt, Z.string - ht, -gt, -dt, {
                r: 0.0011,
                min: 0.9,
                c: I,
                i: 0.55,
                halo: 0,
                pad: 3,
                spread: 1,
              }),
              u.line(-ht, -gt, -dt, 10 - ht, -gt, -dt, {
                r: 0.001,
                min: 1.2,
                c: lt,
                i: Ot * 1.2,
                halo: 0.8,
                sa: 0,
                sb: 57,
                a: 1,
                b: 1,
              }),
              Kt > 0.01 &&
                u.line(-8 - ht, -gt, -dt, 14 - ht, -gt, -dt, {
                  r: 0.0035,
                  min: 2,
                  c: ut,
                  i: 3.2 * Kt,
                  halo: 2,
                  sa: -40,
                  sb: 60,
                }),
              !Z.loosed)
            ) {
              let Tt = 3 + 0.7 * Math.sin(J * 2.1);
              u.line(Z.nock + 0.04 - ht, -gt, -dt, Z.tip - ht, -gt, Z.tip * oi * 0 - dt, {
                r: 0.0016,
                min: 1.4,
                c: ut,
                i: Tt,
                halo: 1.6,
                sa: -4,
                sb: 0,
                a: 0.25,
                b: 1,
              });
            }
            if (Z.loosed) {
              let Tt = r.shojiU.uPass.value;
              u.mat.depthTest = Tt < 0.3;
              let vt = Tt > 0.3 ? 14 + 60 * kt((Tt - 0.3) / 0.7) : Math.min(Z.tip - 0.78, 14);
              (Tt > 0.3 &&
                u.line(10 - ht, -gt, -dt, vt - ht, -gt, -dt, {
                  r: 0.001,
                  min: 1.4,
                  c: lt,
                  i: 1.1,
                  halo: 0.8,
                  sa: 57,
                  sb: 400,
                  a: 1,
                  b: 0.8,
                }),
                u.line(-ht, -gt, -dt, vt - ht, -gt, vt * oi - dt, {
                  r: 0.0022,
                  min: 1.6,
                  c: ut,
                  i: 2.6,
                  halo: 1.4,
                  sa: 0,
                  sb: vt * 5.7,
                  a: 0.7,
                  b: 1,
                }),
                u.sheet(-ht, -gt, -dt, Math.min(Z.tip, 10), k0, 0.16 * ft.k(1, 0.6, 1.4)));
            } else u.sheet(0, 0, 0, 1, 1, 0);
            u.draw(a, n);
            let et = Z.tip * oi;
            (c.glow(0, Z.tip - ht, -gt, et - dt, 2, 1.55, 0.9, 2.2 + (Z.loosed ? 1 : 0)),
              (u.mat.depthTest = !0),
              Z.tip < 13.9 && c.drawGlow(a, n, 1, J),
              (Pt = 1),
              (W = 0.42),
              ($ = 0.55),
              (tt = 1.1));
          } else {
            u.mat.depthTest = !0;
            let ht = kt((vn(nt) - vn(3e4)) / (vn(6e5) - vn(3e4)));
            L.set(nt, Mt, Et);
            let gt = 1 / at,
              dt = kt((vn(nt) - vn(12e4)) / (vn(22e5) - vn(12e4))),
              Kt = nt > 9e4 && nt < 3e9,
              Ot = !0;
            if (nt < 15e4) {
              let xt = 2.2 + (0.135 * nt) / (1 + nt / 7200);
              (l.draw(a, n, J, L, Z.yaw * ta, ht, Math.max(1.5, Mt + xt)), (Ot = !1));
            }
            if (nt >= 15e4) {
              let xt = dt,
                Wt = Z.trav || 0,
                Xt = Ct(Z.rate / 2.4),
                Vt = kt((vn(nt) - vn(5e7)) / 3);
              c.drawSky(a, n, J, {
                a: 0.25 + 0.75 * dt,
                stars: xt,
                trav: ct(ft),
                len: 0.05 + 1.5 * kt((Z.rate - 0.4) / 5),
                streak: Vt * (0.45 + 0.2 * Xt) * (1 - 0 * ft.k(3, 0, 1)),
              });
            }
            if (Kt && nt >= 15e4) {
              k.set(nt / Fr, 1 + Mt / Fr, Et / Fr);
              let xt = (nt / Fr) ** 2 + (Et / Fr) ** 2 + (2 * Mt) / Fr + (Mt / Fr) ** 2;
              c.drawEarth(a, n, k, xt, 1 - kt((vn(nt) - vn(1e9)) / 1), -0.35 + J * 0.004);
            }
            (st(rt), t.r.setRenderTarget(n), t.r.clear(!1, !0, !1));
            let Ut = -Mt * gt,
              O = -Et * gt;
            c.moon.visible = !!Z.moon && Z.mx > -30 && Z.mx < 3e3;
            let I = c.moonU;
            (I.uS.value.set(Z.mx, Ut, O, Z.mr), (I.uTime.value = J));
            {
              let xt = kt((rt - 7) / 2.7);
              I.uSun.value.set(K(-0.3, 0.95, xt), K(0.3, 0.22, xt), K(1, 0.5, xt)).normalize();
            }
            ((I.uTouch.value = kt((rt - 7) / 0.8)), (I.uE.value = kt((vn(nt) - vn(2e6)) / 2.5)));
            let et = nt < 15e4 && nt > 200;
            ((c.moon.material.blendDst = et ? THREE.OneFactor : THREE.ZeroFactor),
              et &&
                ((c.moon.visible = !0),
                I.uS.value.set(2400, Ut, O, (2400 * Ab) / kr),
                (I.uE.value = 0.9),
                (I.uTouch.value = 0)),
              et &&
                (c.beads.forEach((xt) => {
                  xt.m.visible = !1;
                }),
                (c.ring.visible = !1),
                t.draw(c.bodies, a, n, { clear: !1 }),
                (c.moon.visible = !1)));
            let Tt = [
              [3e11, 0.3],
              [3e11 * Math.exp(0.16), 0.72],
              [3e11 * Math.exp(0.3), 0.42],
              [3e11 * Math.exp(0.42), 0.36],
            ];
            (c.beads.forEach((xt, Wt) => {
              let [Xt, Vt] = Tt[Wt],
                Q = (Xt - nt) * gt;
              ((xt.m.visible = nt > 8e9 && Q > -30 && Q < 1500),
                xt.u.uS.value.set(Q, Ut, O, Vt),
                (xt.u.uTime.value = J),
                (xt.u.uE.value = 1));
            }),
              (c.ring.visible = c.beads[2].m.visible),
              (c.moon.visible || (nt > 2e9 && nt < 1e14)) && t.draw(c.bodies, a, n, { clear: !1 }));
            let vt = -57.29,
              zt = Z.moon && nt < kr * 1.2 ? Z.mx - Z.mr * 0.995 : Z.star ? Z.sx : 2600,
              Ft = Math.min(zt, 2600),
              wt = 60,
              mt = nt < 15e4 ? 1 : 0,
              Dt = 1800;
            (Z.moon && Z.mx < 0 && nt < kr * 1.05 && Z.mx < -1e-4
              ? u.line(vt, Ut, O, Z.mx - Z.mr * 0.995, Ut, O, {
                  r: 0.002,
                  min: 1.5,
                  max: 4,
                  c: lt,
                  i: 0.8,
                  halo: 0.8,
                  sa: vt,
                  sb: Z.mx,
                  a: 0.6,
                  b: 0.9,
                })
              : u.line(vt, Ut, O, Ft, Ut, O, {
                  r: 0.002,
                  min: 1.5,
                  max: 4,
                  c: lt,
                  i: 0.8 + mt * 0.5,
                  halo: 0.8,
                  sa: vt,
                  sb: Ft,
                  a: 0.6,
                  b: 0.9,
                }),
              u.line(vt, Ut, O, Dt, Ut, O + (Dt + 57.29) * oi, {
                r: 0.003,
                min: 2,
                max: 7,
                c: ut,
                i: 2.5 + mt * 1.2,
                halo: 1.5,
                sa: vt,
                sb: Dt,
                a: 0.6,
                b: 0.9,
              }),
              u.sheet(vt, Ut, O, 57.29 + 220, 1, 0.062 + 0.05 * mt, (57.29 + 220) * oi),
              u.draw(a, n));
            let Rt = 0;
            if ((c.glow(Rt++, Dt, Ut, O + (Dt + 57.29) * oi, 1.6, 1.3, 0.8, 2.6), Z.star)) {
              let xt = kt((vn(nt) - vn(3e15)) / 2.2);
              c.glow(Rt++, Z.sx, Ut, O, 4.2 * xt, 1.9 * xt, 1 * xt, 2.3);
              let Wt = 2.75;
              (c.glow(
                Rt++,
                Z.sx + 1.6,
                Ut + 0.62 * Wt * 0.4,
                O - Wt * 0.22,
                2.6 * xt,
                2.15 * xt,
                1.5 * xt,
                2.6,
              ),
                c.glow(
                  Rt++,
                  Z.sx + 1.6,
                  Ut + 0.62 * Wt * 0.4 - 0.012,
                  O - Wt * 0.22 + 0.022,
                  1.9 * xt,
                  1.35 * xt,
                  0.8 * xt,
                  2,
                ));
            }
            (c.drawGlow(a, n, Rt, J), (Pt = 1), ($ = 0.5), (tt = 1.1), (W = nt < 15e4 ? 0.3 : 0.25));
          }
          let z = n,
            pt = Ct(Z.rate * (nt < 15e4 ? 0.0055 : 0.004), 0, nt < 15e4 ? 0.1 : 0.026);
          if (pt > 0.004) {
            let ht = G(100, 0, 0);
            ht &&
              ((d.u.tA.value = n.texture),
              d.u.uC.value.set((ht[0] - e.x0) / e.w, 1 - (ht[1] - e.y0) / e.h),
              (d.u.uK.value = pt),
              d.render(o),
              (z = o));
          }
          (t.post(z, V, {
            bloom: $,
            threshold: tt,
            tone: "agx",
            exposure: Pt,
            contrast:
              1.1 +
              (nt > 14 && nt < 15e4 ? 0.16 * kt((vn(nt) - 2.7) / 2) * (1 - kt((vn(nt) - vn(4e4)) / 1.3)) : 0),
            saturation: 1.06,
            grain: 0.035,
            vignette: W,
            lift: D,
            gain: [1, 0.992, 0.975],
            halation: 0.6,
            time: J,
          }),
            s.render(V));
        },
      };
      function st(V) {
        let ft = V < U0 ? 0 : 1 - kt((V - U0) / 0.7);
        ft > 0.002 && ((h.u.uA.value = ft), h.u.uOff.value.set(0, 0), (h.u.uK.value = -1), h.render(n));
        let nt = kt((V - H0 + 0.45) / 0.42) * (1 - kt((V - H0 - 0.05) / 0.55));
        nt > 0.002 &&
          ((h.u.uA.value = nt),
          (h.u.uK.value = (V - H0) * 0.8 + 0.5),
          h.u.uOff.value.set(3.1 + V * 0.7, 1.7),
          h.render(n));
      }
      function ct(V) {
        let ft = V.at(2);
        return uo.lnX(ft) * 12 + V.t * 0.5;
      }
    },
  };
