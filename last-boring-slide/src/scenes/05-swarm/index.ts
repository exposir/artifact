/**
 * [INPUT]: 依赖 three；依赖 engine/math、engine/gfx、engine/fonts；依赖 ./world、./render、./camera 的纹理、网格、相机与计数组件。
 * [OUTPUT]: 提供 g5 场景定义。
 * [POS]: 05-swarm 的场景装配入口，组合世界、渲染、相机与交互。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */

import * as THREE from "three";
import { Ct, K, bt, kt, ze } from "../../engine/math";
import { Fe } from "../../engine/gfx";
import { Ln } from "../../engine/fonts";
import { HA, BA, OA, i5, g0, o5, oh, Ev, VA, sh, Ei, s5, a5, vc, Rr, r5 } from "./world";
import { xc, y0, GA, l5, b0, c5, gc, u5, f5, h5, d5, _v, w0, M0, S0, yc, p5 } from "./render";
import { Ts, _i, is, Ao, E0, m5, qA, Tv, Iv, Pv, v5, Av, Rv, WA, Lv, Nv, Cv, Fv, XA, zv, YA, x5 } from "./camera";
export var KA = (1e6 * 50) / 31557600,
  g5 = {
    id: "swarm",
    title: "A country of them",
    enterWith: "portal-in",
    hud: { color: "#e8e2d6", font: "monoMed" },
    beats: [
      { dur: 4, hold: 3, delay: 1.6, page: "121,393" },
      { dur: 6, hold: 4, page: "832,040" },
      { dur: 7, hold: 4, page: "2,178,309" },
      { dur: 8, hold: 8, page: "39,088,169" },
    ],
    notes: [
      "This is one of them, working alone.",
      "Now thirty thousand at the same time. That is the number of agents at work inside Anthropic in August 2026.",
      "In September 2026 OpenAI said about ten thousand agents, working together for 88 hours, settled the Navier-Stokes Millennium problem, with the proof checked in Lean. In November, Levent Alp\xF6ge of Anthropic, working with Claude, released seventeen million lines of proof of the Riemann hypothesis. The Lean and Mathlib groups certified it. No person has read and understood the whole thing.",
      "This one is an illustration. A million of them at fifty times human speed is about a year and a half of thinking every second. Let the counter run while you talk.",
    ],
    create(i) {
      let { gfx: t, view: e } = i,
        n = i.overlay(),
        o = t.target({ samples: 4, depth: !0 }),
        s = t.target({ scale: 0.5, depth: !0 }),
        a = new THREE.PerspectiveCamera(34, 1, 0.05, 16e3),
        r = { p: new THREE.Vector3(), t: new THREE.Vector3(), fov: 34, roll: 0 },
        l = {
          uMap: { value: null },
          uNoise: { value: null },
          uCam: { value: new THREE.Vector3() },
          uT: { value: 0 },
          uOn: { value: 0 },
          uOnBand: { value: 0.1 },
          uDawn: { value: 0 },
          uFog: { value: new THREE.Vector4() },
          uLamp: { value: new THREE.Vector4() },
          uCore: { value: new THREE.Vector4() },
          uHigh: { value: 0 },
          uProb: { value: sh },
          uSun: { value: 0 },
          uSunR: { value: 187 },
        },
        c,
        u,
        f,
        h,
        d,
        p,
        x,
        v,
        m,
        g,
        b,
        y,
        S = new THREE.Scene(),
        M = new THREE.Scene(),
        w = new THREE.Matrix4(),
        E = i.text("One.", {
          x: 120,
          y: 540,
          size: 128,
          font: "display",
          valign: "middle",
          color: "#fbf6ec",
        }),
        T = i.text("30,000 at once.", { x: 120, y: 92, size: 108, font: "display", color: "#fbf6ec" }),
        _ = i.text("Agents at work inside Anthropic, August 2026", {
          x: 126,
          y: 226,
          size: 32,
          font: "text",
          color: "#cfc8ba",
        }),
        R = i.text(
          `10,000 of them, 88 hours:
Navier\u2013Stokes.`,
          { x: 120, y: 92, size: 82, font: "display", color: "#fbf6ec", leading: 1.16 },
        ),
        L = i.text("OpenAI says it settles the Millennium Prize problem. September 2026", {
          x: 125,
          y: 304,
          size: 32,
          font: "text",
          color: "#cfc8ba",
        }),
        k = i.text(
          `17 million lines of proof:
Riemann.`,
          { x: 120, y: 92, size: 82, font: "display", color: "#fbf6ec", leading: 1.16 },
        ),
        P = i.text("Claude with Levent Alp\xF6ge. Proof certified in Lean, November 2026", {
          x: 125,
          y: 304,
          size: 32,
          font: "text",
          color: "#cfc8ba",
        }),
        C = i.text(
          `Now a million of them,
fifty times your speed.`,
          { x: 120, y: 84, size: 78, font: "display", color: "#fbf6ec", leading: 1.16 },
        ),
        A = i.text("illustration", {
          x: 125,
          y: 1004,
          size: 26,
          font: "text",
          color: "#b9b2a4",
          valign: "middle",
        }),
        N = t.pass(
          "uniform float k; void main(){ vec2 p=vec2(vUv.x*uRes.x/uRes.y,vUv.y); float a=.72*k*smoothstep(1.15,.15,length((p-vec2(.2,.16))*vec2(.72,1.25))); o=vec4(0.,0.,0.,a); }",
          { k: 0 },
          { blending: THREE.NormalBlending, transparent: !0 },
        ),
        G = x5(i, 120, 700);
      n.add(E, T, _, R, L, k, P, C, A, ...G.blocks);
      let B = 0,
        ot = {},
        ut = new THREE.Matrix4(),
        lt = new THREE.Vector3(),
        Z = (q, st, ct, V) => {
          st && !ot[q] ? ((ot[q] = 1), V.dt > 0 && V.dir > 0 && ct()) : st || (ot[q] = 0);
        },
        H = [
          [-0.8, 0.45],
          [0.8, 0.45],
          [0.8, -0.45],
          [-0.8, -0.45],
        ];
      function Y(q) {
        let st = bt.io3(q.enter),
          ct = q.k(0, 0, 4, bt.io3),
          V = q.k(1, 0, 6, bt.io4) * 0 + q.k(1, 0, 6, bt.io3),
          ft = q.k(2, 0, 7, bt.lin),
          nt = q.k(3, 0, 8, bt.io3),
          Mt = st + ct + V + ft + nt;
        (Fv(Mt, t.aspect, r), (q._U = Mt));
        let Et = r.p.distanceTo(r.t),
          at = Ct(Mt - 0.9, 0, 1),
          rt = Math.sin(q.t * 0.11) * 0.02 * at + q.mouse.x * 0.035 * at,
          U = Math.sin(q.t * 0.083 + 1) * 0.01 * at + q.mouse.y * 0.02 * at;
        lt.subVectors(r.p, r.t);
        let j = lt.length(),
          J = Math.atan2(lt.x, lt.z) + rt,
          Pt = Ct(Math.asin(lt.y / j) + U * 0.7, -0.1, 1.4);
        (r.p.set(
          r.t.x + Math.sin(J) * Math.cos(Pt) * j,
          Math.max(0.35, r.t.y + Math.sin(Pt) * j),
          r.t.z + Math.cos(J) * Math.cos(Pt) * j,
        ),
          a.position.copy(r.p),
          a.up.set(0, 1, 0),
          (a.fov = r.fov),
          (a.aspect = t.aspect),
          t.aspect < 1.7 &&
            (a.fov =
              (2 *
                Math.atan(Math.tan((r.fov * Math.PI) / 360) * K(1, 1.78 / t.aspect, Ct(Mt - 1) * 0.8)) *
                180) /
              Math.PI),
          (a.near = Ct(r.p.y * 0.02, 0.04, 12)),
          (a.far = 16e3),
          a.lookAt(r.t),
          a.rotateZ(r.roll + Math.sin(q.t * 0.07) * 0.002 * at),
          a.updateProjectionMatrix(),
          a.updateMatrixWorld(),
          ut.makeRotationFromEuler(
            new THREE.Euler(-0, Math.sin(q.t * 0.23) * 0.03 * at, Math.sin(q.t * 0.17) * 0.006 * at),
          ),
          ut.setPosition(is.x, is.y + Math.sin(q.t * 0.6) * 0.03 * at, is.z));
      }
      return {
        init() {
          ((l.uMap.value = s5(t).texture),
            (l.uNoise.value = a5(t).texture),
            (c = r5(t)),
            (u = l5(t, l, c)),
            (f = b0(t, l, { W: 660, H: 660, stride: 1 })),
            (h = b0(t, l, { W: 1e3, H: 1e3, stride: 2 })),
            (d = b0(t, l, { W: 640, H: 560, stride: 6 })),
            (p = c5(l, c)),
            (g = u5(t, l, c)),
            (g.u.uPoolT.value = h5(t, l, 300, 272).texture),
            (b = f5(t, { ...l, uInv: { value: w } })),
            S.add(b),
            (x = p5(t, l, c)),
            (v = _v(t, l, { n: 700, beam: !0 })),
            (m = [
              [260, 70, 9, 1.8],
              [520, 300, 46, 2.6],
              [900, 2600, 460, 4.6],
            ].map(([q, st, ct, V]) => {
              let ft = _v(t, l, { n: q });
              return ((ft.u.uR.value = st), (ft.u.uL.value = ct), (ft.u.uPer.value = V), ft);
            })),
            m[2].u.uC.value.set(0, -900),
            S.add(...x.main),
            M.add(...x.mirror),
            S.add(p.main, u.main.mesh, g.mesh),
            M.add(p.mirror, u.mirror.mesh),
            (p.main.renderOrder = 0),
            (u.main.mesh.renderOrder = 1),
            (g.mesh.renderOrder = 2),
            (y = t.pass(
              "uniform vec4 uBox; uniform float uA; void main(){ vec2 p=vec2(vUv.x,1.-vUv.y); vec2 d=max(abs(p-uBox.xy)-uBox.zw,0.)/vec2(.34,.34); float k=exp(-dot(d,d)*3.2)*uA; o=vec4(0.,0.,0.,k); }",
              { uBox: new THREE.Vector4(), uA: 0 },
              { transparent: !0, blending: THREE.NormalBlending },
            )));
        },
        enter(q) {
          ((B = q.beat >= 3 ? q.since(3) : 0), (ot = {}));
        },
        update(q) {
          Y(q);
          let st = q.at(1),
            ct = q.at(3);
          q.since(3) === 0 && (B = 0);
          let V = (O, I, et) => kt((O - I) / (et - I)),
            ft = (O, I, et) => Math.exp(K(Math.log(O), Math.log(I), et)),
            nt = 0;
          (q.p[1] > 0 &&
            ((nt = ft(3.2, 15, V(st, 0, 1.1))),
            (nt = ft(nt, 55, V(st, 1.2, 2.4))),
            (nt = ft(nt, 140, V(st, 2.4, 3.7))),
            (nt = ft(nt, 300, V(st, 3.6, 5.6)))),
            (nt *= V(st, 0, 0.25)));
          let Mt = 0.1;
          (q.p[3] > 0 &&
            ((nt = ft(Math.max(nt, 1), 900, V(ct, 0.2, 2.8))),
            (nt = ft(nt, 2600, V(ct, 2.4, 5))),
            (nt = ft(nt, 13e3, V(ct, 4.2, 7.8)))),
            (l.uOn.value = nt),
            (l.uOnBand.value = Mt),
            (l.uT.value = q.t + 40),
            l.uCam.value.copy(a.position));
          let Et = q.k(1, 0, 6),
            at = q.k(2, 0, 4),
            rt = q.k(3, 0.3, 7.2),
            U = ft(0.02, 0.0034, Et);
          ((U = ft(U, 0.0046, q.k(2, 0.6, 2.4))),
            (U = ft(U, 0.0036, q.k(2, 4.2, 6.5))),
            (U = ft(U, 0.0021, rt)));
          let j = K(6, 34, Et);
          ((j = K(j, 26, q.k(2, 0.6, 2.4))),
            (j = K(j, 34, rt)),
            l.uFog.value.set(U, j, K(0.05, 0.17, Et) * K(1, 0.72, q.k(2, 4, 6)) * K(1, 2.2, rt), 1));
          let J = kt(Ct(q.enter * 1.6 - 0.5));
          (l.uLamp.value.set(is.x, is.y, is.z, 0.03 * J * (1 - 0.93 * q.k(1, 0.5, 3.5))),
            (l.uHigh.value = kt((r.p.y - 220) / 1100)),
            (l.uDawn.value = q.k(3, 3, 8)),
            (l.uSun.value = q.k(2, 0.2, 3.6, bt.lin)));
          let Pt = q.k(2, 0.1, 2.2, bt.out3),
            $ = q.k(2, 2.7, 3.9, bt.in2),
            tt = q.k(2, 3.5, 6, bt.io3);
          ((x.u.uRise.value = Pt), (x.u.uCrack.value = $), (x.u.uOpen.value = tt));
          for (let O of [...x.main, ...x.mirror]) O.visible = Pt > 0 && r.p.y < 1500;
          l.uCore.value.set(sh.x, sh.y, sh.z, ($ * 0.05 + tt * 0.085) * (1 - 0.9 * q.k(3, 1, 5)));
          let W = r.p.y;
          ((v.u.uReach.value = q.k(2, 0.9, 3.4, bt.lin)),
            (v.u.uA.value = 0.95 * q.k(2, 0.8, 1.8) * K(1, 0.3, q.k(2, 4.2, 5.6)) * (1 - q.k(3, 0.5, 3))));
          let D = (1.1 / t.H) * Math.tan((a.fov * Math.PI) / 360);
          ((v.u.uPx.value = D), (v.mesh.visible = v.u.uA.value > 0.002));
          let z = [kt((170 - W) / 120) * q.k(1, 1, 3), q.k(1, 3, 6) * kt((900 - W) / 500), q.k(3, 2, 6)];
          (m.forEach((O, I) => {
            ((O.u.uA.value = z[I] * [1.1, 1.3, 3.4][I]),
              (O.u.uPx.value = D * [1.1, 1.3, 1.6][I]),
              (O.mesh.visible = z[I] > 0.002));
          }),
            m[0].u.uC.value.set(0, Ct(r.p.z - 60, -120, 30)),
            m[1].u.uC.value.set(0, -120),
            (g.u.uRiver.value = q.k(2, 4, 7, bt.io3)),
            (u.main.u.uStream.value = q.k(2, 4.2, 6.6, bt.lin) * (1 - q.k(3, 2, 5))),
            (g.u.uR0.value = Math.max(0.3, W * 0.5)));
          let pt = 0,
            ht = -46,
            gt = (t.H * 0.5) / Math.tan((a.fov * Math.PI) / 360),
            dt = r.p.y;
          for (let O of [u.main, u.mirror])
            (O.u.uFocus.value.set(pt, ht), (O.u.uProj.value = gt), (O.mesh.visible = dt < 900 && nt > 0));
          ((u.mirror.mesh.visible = dt < 260 && nt > 0),
            (f.u.uProj.value = h.u.uProj.value = d.u.uProj.value = gt),
            d.u.uFocus.value.set(0, -600),
            d.u.uHole.value.set(0, -260, 1e3, 1e3),
            (d.mesh.visible = q.p[3] > 0.2),
            f.u.uFocus.value.set(0, -120),
            h.u.uFocus.value.set(0, -260),
            h.u.uHole.value.set(0, -120, dt < 800 ? 330 : 0, 330),
            (f.mesh.visible = q.p[3] > 0 && dt < 1400),
            (h.mesh.visible = q.p[3] > 0.05),
            p.u.uM.value.copy(ut));
          let Kt = 11,
            Ot = (q.t + 3) / Kt;
          for (let O of [p.main, p.mirror]) {
            let I = O.material.uniforms;
            ((I.uM.value = ut),
              (I.uPage.value = [14, 5, 1, 7, 11, 13, 10, 2][Math.floor(Ot) % 8]),
              (I.uW.value = Ot % 1),
              (I.uL.value = K(0.6, 0.95, q.k(1, 0, 2))));
          }
          p.main.visible = p.mirror.visible = dt < 400;
          {
            let O = q.k(1, 2.4, 4) * (1 - q.k(2, 0, 0.8)),
              I = q.k(2, 0.8, 2) * (1 - q.k(3, 0, 0.8)),
              et = q.k(3, 0.3, 1.6),
              Tt = e.w / 1920,
              vt = y.u,
              zt = (Ft, wt, mt, Dt, it) => {
                let Rt = (Ft - e.x0) / e.w,
                  xt = (wt - e.y0) / e.h,
                  Wt = mt / e.w,
                  Xt = Dt / e.h;
                (vt.uBox.value.set(Rt + Wt / 2, xt + Xt / 2, Wt / 2, Xt / 2), (vt.uA.value = it));
              };
            et > 0.01
              ? zt(-100, 660, 900, 480, 0.74 * et)
              : zt(-100, -100, 900, 360, Math.max(0.45 * O, 0.72 * I));
          }
          let Ut = bt.lin;
          (E.show(q.k(0, 0.5, 2.2, Ut), { style: "rise", q: q.k(1, 0, 0.8, Ut) }),
            T.show(q.k(1, 2.6, 4.4, Ut), { style: "rise", q: q.k(2, 0, 0.7, Ut) }),
            _.show(q.k(1, 3.8, 5.2, Ut), { style: "blur", q: q.k(2, 0, 0.5, Ut) }),
            R.show(q.k(2, 0.9, 2.5, Ut), { style: "rise", q: q.k(2, 3.7, 4.4, Ut) }),
            L.show(q.k(2, 1.7, 2.7, Ut), { style: "blur", q: q.k(2, 3.6, 4.1, Ut) }),
            k.show(q.k(2, 4.5, 6.1, Ut), { style: "rise", q: q.k(3, 0, 0.7, Ut) }),
            P.show(q.k(2, 5.4, 6.6, Ut), { style: "blur", q: q.k(3, 0, 0.5, Ut) }),
            C.show(q.k(3, 4.9, 6.9, Ut), { style: "rise" }),
            A.show(q.k(3, 6.4, 7.6, Ut), { style: "fade" }),
            G.update(Math.max(0, q.since(3) - B) * KA, q.k(3, 1, 2.6, Ut), q),
            i.audio.param("hum", Ct(0.15 + 0.3 * Et + 0.4 * rt)),
            Z("rise", q.p[1] > 0.02, () => i.sfx("riser", { gain: 0.5 }), q),
            Z("wh", q.at(2) > 0.9, () => i.sfx("whoosh", { gain: 0.9 }), q),
            Z("mil", q.p[3] > 0.04, () => i.sfx("rise", { gain: 0.7 }), q));
        },
        render(q, st) {
          (a.updateMatrixWorld(),
            w.multiplyMatrices(a.projectionMatrix, a.matrixWorldInverse).invert(),
            t.draw(M, a, s, { color: 0 }),
            (g.u.uRefl.value = s.texture),
            g.u.uRes.value.set(o.width, o.height),
            t.draw(S, a, o, { color: 0 }),
            v.mesh.visible && t.draw(v.scene, a, o, { clear: !1 }));
          for (let V of m) V.mesh.visible && t.draw(V.scene, a, o, { clear: !1 });
          f.mesh.visible && t.draw(f.scene, a, o, { clear: !1 });
          for (let V of [h, d]) V.mesh.visible && t.draw(V.scene, a, o, { clear: !1 });
          (y.render(o),
            t.post(o, q, {
              exposure: 1,
              bloom: K(0.5, 0.85, st.k(1, 0, 2)),
              threshold: 0.6,
              radius: 0.9,
              tone: "aces",
              contrast: 1.06,
              saturation: 1.1,
              vignette: 0.3,
              grain: 0.028,
              halation: 0.4,
              lift: [-0.002, 0.003, 0.0125],
              time: st.t,
            }));
          let ct = st.k(3, 0.6, 2.4);
          (ct > 0.001 && ((N.u.k.value = ct), N.render(q)), n.render(q));
        },
        portal: {
          in(q) {
            let st = Ct(q.enter),
              ct = [
                [-1, 1],
                [1, 1],
                [1, -1],
                [-1, -1],
              ],
              V = kt(Ct(st / 0.35));
            return {
              c: H.map(
                (nt, Mt) => (
                  lt.set(nt[0], nt[1], 0).applyMatrix4(ut).project(a),
                  [K(ct[Mt][0], lt.x, V), K(ct[Mt][1], lt.y, V)]
                ),
              ),
              a: 1 - kt((st - 0.5) / 0.42),
              shade: K(1, 0.96, st),
            };
          },
        },
      };
    },
  };
