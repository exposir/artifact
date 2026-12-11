/**
 * [INPUT]: 依赖 three、engine/math、engine/gfx 与同目录 noise/materials/environment/terrain/terrainNoise/volume/skyWater/tree/treeRenderer/village。
 * [OUTPUT]: 提供 Two aims 场景 Bb 的节拍、双世界分割、拖动和最终合成。
 * [POS]: 11-futures 的主场景编排；组合地形、城市、体积云与横向分割条。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */
import * as THREE from "three";
import { Ct, Do, K, Mr, bt, kt } from "../../engine/math";
import { Lb } from "./noise";
import { t2, e2 } from "./materials";
import { Db } from "./environment";
import { Fb } from "./volume";
import { r2, l2 } from "./skyWater";
import { kb } from "./tree";
import { c2 } from "./treeRenderer";
import { Ub } from "./village";
import { ho, xi, Nb, Ib } from "./terrainNoise";
import { En } from "./terrain";
import type { ManagedRenderTarget, OverlayChild, SceneDef } from "../../engine/types";

var Hb = 0.5;
var $R = `precision highp float; in vec2 vP; out vec4 o; uniform vec3 uC; uniform float uA,uH,uPx,uHot; uniform vec3 uY;
 float disc(float y,float r){ return length(vec2(vP.x,vP.y-y))-r; }
 void main(){ float px=uPx; float c=smoothstep(1.35+px,1.35-px*.3,abs(vP.x)); vec4 k=vec4(uC,1.)*c; float sh=exp(-abs(vP.x)*.11)*.16; k=max(k,vec4(0.,0.,0.,sh));
 float r0=9.5, r1=15.+3.*uHot; float d=min(min(disc(uY.x,r0),disc(uY.z,r0)),disc(uY.y,r1)); float ds=min(min(disc(uY.x,r0),disc(uY.z,r0)),disc(uY.y,r1)); float w=mix(3.,3.6,step(disc(uY.y,r1),d+.01)); k=mix(k,vec4(0.,0.,0.,max(k.a,.22)),0.); float s2=exp(-max(ds,0.)*.16)*.2; k.a=max(k.a,s2*step(0.,ds)); float D=smoothstep(px,-px,d), I=smoothstep(px,-px,d+w); k=mix(k,vec4(uC,1.),D); k=mix(k,vec4(1.),I); o=k*uA; }`;

export const Bb: SceneDef = {
    id: "futures",
    title: "Two aims",
    enterWith: "tear",
    hud: { color: () => (Hb > 0.955 ? "#2f4647" : "#ffffff"), font: "monoMed" },
    beats: [
      { dur: 5, hold: 6, delay: 1.2, page: "\u221E" },
      { dur: 4, hold: 5, page: "\u221E" },
      { dur: 5, hold: 8, page: "\u221E" },
    ],
    notes: [
      "Same bay, same power. Both of these were built by the same superintelligence. On the left its aim was slightly off. On the right it was true. You can drag the line.",
      "On the tenth of November 2026 the AI Futures Project, the people who wrote these forecasts, asked for a pause.",
      "It is not decided yet. Hold on this one. You can drag the other world back in if someone asks.",
    ],
    create(i) {
      let { gfx: t, view: e } = i,
        n = t.r,
        o = t.target({ samples: 4, depth: !0 }),
        s = t.target({ scale: 0.5, depth: !0 }),
        a = t.target({ scale: 0.4, depth: !0 }),
        r = new THREE.PerspectiveCamera(34, 1, 0.5, 520),
        l = new THREE.PerspectiveCamera(34, 1, 0.5, 520),
        c = new THREE.Vector3(),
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
        S,
        M,
        w = !1,
        E = 0,
        T = 0.5,
        _ = 0,
        R = i.text("Same power.", { x: 120, y: 148, size: 76, font: "display", valign: "middle" }),
        L = i.text("Different aim.", { x: 1100, y: 148, size: 76, font: "display", valign: "middle" }),
        k = i.text(
          `The forecasters are
asking for a pause.`,
          { x: 120, y: 144, size: 72, font: "display", valign: "middle", leading: 1.17 },
        ),
        P = i.text("AI Futures Project, 10 November 2026", {
          x: 123,
          y: 262,
          size: 32,
          font: "text",
          valign: "middle",
        }),
        C = i.text(
          `It is not
decided yet.`,
          { x: 120, y: 160, size: 90, font: "display", valign: "middle", leading: 1.14 },
        ),
        A = i.overlay(),
        N = i.overlay(),
        G = i.overlay(),
        B = i.overlay();
      (A.add(R), N.add(L), G.add(k, P, C));
      let ot = new THREE.RawShaderMaterial({
          glslVersion: THREE.GLSL3,
          vertexShader:
            "precision highp float; in vec3 position; uniform mat4 projectionMatrix; uniform vec4 uR; out vec2 vP; void main(){ vP=vec2(position.x*80.,uR.y+(position.y+.5)*uR.w); gl_Position=projectionMatrix*vec4(uR.x+vP.x,vP.y,0.,1.); }",
          fragmentShader: $R,
          transparent: !0,
          depthTest: !1,
          depthWrite: !1,
          side: THREE.DoubleSide,
          blending: THREE.CustomBlending,
          blendSrc: THREE.OneFactor,
          blendDst: THREE.OneMinusSrcAlphaFactor,
          uniforms: {
            uR: { value: new THREE.Vector4() },
            uC: { value: new THREE.Vector3(...Do(i.SELECT as string)) },
            uA: { value: 1 },
            uH: { value: 1 },
            uPx: { value: 0.7 },
            uHot: { value: 0 },
            uY: { value: new THREE.Vector3() },
          },
        }),
        ut = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), ot);
      ((ut.frustumCulled = !1), B.add(ut as unknown as OverlayChild));
      let lt = !1,
        Z = 0,
        H = 0.5,
        Y = 0,
        q = 0,
        st = 0,
        ct = 0,
        V = -1,
        ft = () => e.x0 + T * e.w,
        nt = (D, z) => Math.abs(D - Ct(ft(), e.x0 + 4, e.x1 - 4)) < 60,
        Mt = new THREE.Matrix4(),
        Et = new THREE.Matrix4().set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1),
        at = new THREE.Matrix4(),
        rt = new THREE.Matrix4();
      function U(D) {
        r.aspect = t.aspect;
        let z = D ? D.k(2, 0, 5, bt.io3) : 0,
          pt = D ? D.t : 0,
          ht = D ? D.mouse.x : 0,
          gt = D ? D.mouse.y : 0;
        (r.position.set(
          ho.x + ht * 0.55 + Math.sin(pt * 0.11) * 0.1,
          ho.y + gt * 0.18 + Math.sin(pt * 0.083) * 0.05 + z * 0.12,
          ho.z - z * 0.7,
        ),
          c.set(ht * 0.25, 7.2 - 0.62 + gt * 0.05 + z * 0.12, 12),
          (r.fov = 34),
          r.lookAt(c),
          r.updateProjectionMatrix(),
          r.updateMatrixWorld());
      }
      function j(D) {
        let z = r.position;
        return (
          l.position.set(z.x, 2 * D - z.y, z.z),
          l.up.set(0, -1, 0),
          l.lookAt(c.x, 2 * D - c.y, c.z),
          l.projectionMatrix.copy(r.projectionMatrix),
          l.projectionMatrixInverse.copy(r.projectionMatrixInverse),
          l.updateMatrixWorld(),
          l
        );
      }
      function J(D, z, pt, ht, gt, dt, Kt, Ot, Ut) {
        let O = r.position;
        ((D.uSea.value = dt), rt.multiplyMatrices(r.projectionMatrix, r.matrixWorldInverse));
        let I = j(dt);
        (D.uCamP.value.copy(I.position), (D.uClip.value = 1), (ht.visible = !1));
        for (let Ft of Pt[Ut ? 0 : 1]) Ft.visible = !1;
        ((pt.material.uniforms.uMain.value = 0),
          pt.material.uniforms.uIV.value.multiplyMatrices(I.projectionMatrix, I.matrixWorldInverse).invert(),
          pt.material.uniforms.uCVP.value.copy(rt),
          D.uCamP.value.copy(I.position),
          (gt.scissorTest = !0));
        let et = Math.max(0, Math.floor(Kt * gt.width) - 30),
          Tt = Math.min(gt.width, Math.ceil(Ot * gt.width) + 30);
        (gt.scissor.set(et, 0, Math.max(1, Tt - et), gt.height),
          Ut || W(1),
          t.draw(z, I, gt),
          Ut || W(0),
          (gt.scissorTest = !1),
          Mt.multiplyMatrices(I.projectionMatrix, I.matrixWorldInverse).premultiply(Et),
          ht.material.uniforms.uRM.value.copy(Mt),
          (ht.material.uniforms.tR.value = gt.texture),
          (D.uClip.value = 0),
          (ht.visible = !0));
        for (let Ft of Pt[Ut ? 0 : 1]) Ft.visible = !0;
        (D.uCamP.value.copy(O),
          (pt.material.uniforms.uMain.value = 1),
          pt.material.uniforms.uIV.value.copy(rt).invert());
        let vt = Math.round(Kt * o.width),
          zt = Math.round(Ot * o.width);
        ((o.scissorTest = !0),
          o.scissor.set(vt, 0, Math.max(1, zt - vt), o.height),
          t.draw(z, r, o),
          (o.scissorTest = !1));
      }
      let Pt = [[], []];
      function $() {
        let D = t.W * t.H > 26e5,
          z = D ? 2 : 4;
        (o.samples !== z && ((o.samples = z), o.dispose()), b.fit());
        for (let [pt, ht, gt] of [
          [s, 0.5, 960],
          [a, 0.4, 768],
        ] as [ManagedRenderTarget, number, number][]) {
          let dt = Math.min(ht, gt / t.W);
          Math.abs(pt._scale - dt) > 0.001 &&
            ((pt._scale = dt),
            pt.setSize(Math.max(1, Math.round(t.W * dt)), Math.max(1, Math.round(t.H * dt))));
        }
      }
      let tt = [];
      function W(D) {
        ((y.land.visible = !D),
          (y.landLo.visible = !!D),
          y.trees.forEach((z, pt) => {
            (tt[pt] === void 0 && (tt[pt] = z.geometry.instanceCount),
              (z.geometry.instanceCount = D ? Math.floor(tt[pt] * 0.5) : tt[pt]));
          }));
      }
      return {
        async init() {
          ((u = Lb(t)),
            (f = t2(0, u)),
            (h = t2(1, u)),
            (d = new THREE.Scene()),
            (p = new THREE.Scene()),
            (d.matrixWorldAutoUpdate = p.matrixWorldAutoUpdate = !1));
          let D = kb(),
            z = En(xi.x, xi.z) - 0.02;
          ((y = Db(h, p, D)),
            (M = c2(h, p, D, z, !1)),
            Ub(f, d, y),
            (S = c2(f, d, D, z, !0)),
            (x = r2(f)),
            (v = r2(h)),
            (m = l2(f)),
            (g = l2(h)),
            d.add(x, m),
            p.add(v, g),
            (f.uWind.value = 0),
            (b = Fb(t, h, u, i.headless)),
            y.people && y.people(0));
          for (let [pt, ht, gt] of [
            [f, d, [x, m]],
            [h, p, [v, g]],
          ]) {
            let dt = pt.uWind.value;
            pt.uWind.value = 0;
            let Kt = e2(t, ht, pt, "uDF", 1536, pt.uSunL.value, gt);
            pt.tBF.value = null;
            let Ot = e2(t, ht, pt, "uDN", 1536, pt.uSunL.value, gt);
            ((pt.tBF.value = Kt.out.texture),
              (pt.tBN.value = Ot.out.texture),
              t.free(Kt.h),
              t.free(Ot.h),
              (pt.uWind.value = dt));
          }
          ((Pt = [
            [y.glass, S.wood, S.lv],
            [y.grass, M.wood, M.lv],
          ]),
            $(),
            (w = !0));
        },
        enter(D) {
          ((Y = 0), (lt = !1), (st = D.beat), b && b.reset(), (E = 30), (V = D.beat > 0 ? D.beat : -1));
        },
        exit() {
          ((n.domElement.style.cursor = ""), (lt = !1));
        },
        resize() {
          w && $();
        },
        pointer(D, z, pt, ht) {
          if (D === "down") return nt(z, pt) ? ((lt = !0), (Z = z - ft()), (H = T), (Y = 1), !0) : !1;
          if (D === "move")
            return (
              (n.domElement.style.cursor = lt || nt(z, pt) ? "ew-resize" : ""),
              lt && ((H = Ct((z - Z - e.x0) / e.w)), (Y = 1)),
              (ct = nt(z, pt) ? 1 : 0),
              lt
            );
          if (D === "up") {
            let gt = lt;
            return ((lt = !1), gt);
          }
        },
        update(D) {
          let z = D.k(1, 0, 3.4, bt.io3),
            pt = D.k(2, 0, 4.6, bt.io3);
          D.beat !== st && ((st = D.beat), Y > 0 && !lt && (q = 1));
          let ht = 0.497 + 0.143 * Math.sin(D.t * 0.24 - 0.35),
            gt = K(K(ht, 0.72 + 0.012 * Math.sin(D.t * 0.3), z), 0, pt);
          (q && !lt && ((Y -= D.dt / 2.6), Y <= 0 && ((Y = 0), (q = 0))),
            lt && (q = 0),
            (T = K(gt, H, kt(Y))),
            i.headless && window.__fdiv != null && (T = window.__fdiv),
            (Hb = T));
          let dt = 1 + 0.55 * pt;
          E += D.dt * K(1, 1.35, pt);
          for (let zt of [f, h])
            ((zt.uTime.value = D.t),
              (zt.uT.value = E),
              (zt.uCool.value = z * (1 - pt)),
              (zt.uOpen.value = pt));
          ((h.uWind.value = dt), y.people(E), U(D));
          let Kt = ft(),
            Ot = D.k(0, 0, 1.8, bt.lin),
            Ut = D.k(0, 0.7, 2.5, bt.lin),
            O = D.k(1, 0, 0.8, bt.lin),
            I = (zt, Ft, wt, mt) => Ct(zt, wt, Math.max(wt, mt - Ft));
          ((R.x = Math.min(120, Kt - 56 - R.box.w)),
            R.x < e.x0 + 40 && (R.x = Math.min(e.x0 + 40, 120)),
            (L.x = Math.max(1800 - L.box.w, Kt + 56)),
            L.x + L.box.w > e.x1 - 40 && (L.x = e.x1 - 40 - L.box.w),
            R.show(Ot, { style: "rise", q: O }),
            L.show(Ut, { style: "rise", q: O }));
          let et = D.k(2, 0, 0.9, bt.lin);
          (k.show(D.k(1, 0.9, 2.9, bt.lin), { style: "rise", by: "word", q: et }),
            P.show(D.k(1, 2.2, 3.4, bt.lin), { style: "blur", q: et }),
            C.show(D.k(2, 2.3, 4.6, bt.lin), { style: "rise", by: "word" }));
          let Tt = ot.uniforms;
          (Tt.uR.value.set(Kt, e.y0, 0, e.h),
            Tt.uY.value.set(e.y0 + 34, 600, e.y1 - 34),
            (Tt.uPx.value = 0.75 / Math.max(0.2, e.scale)),
            (Tt.uHot.value += ((ct || lt ? 1 : 0) - Tt.uHot.value) * Mr(10, D.dt)),
            (Tt.uA.value = Ct(D.enter * 3 - 1.6) * (1 - 0 * pt)));
          let vt = i.audio;
          (vt &&
            vt.param &&
            (vt.param("wind", Ct((1 - T) * (0.5 + 0.4 * pt))), vt.param("hum", Ct(T * 0.55))),
            D.dt > 0 &&
              D.beat !== V &&
              (D.beat > V &&
                i.sfx("shimmer", { gain: D.beat === 2 ? 0.6 : 0.35, pitch: D.beat === 1 ? 0.7 : 1 }),
              (V = D.beat)));
        },
        render(D, z) {
          if (!w) return;
          let pt = K(0.45, 1, Ct((z.q - 0.58) / 0.42));
          ((y.grass.geometry.instanceCount = Math.floor(y.grassN * pt)),
            (M.lv.geometry.instanceCount = Math.floor(M.n * K(0.6, 1, pt))));
          let ht = Ct(T),
            gt = o.width,
            dt = Math.round(ht * gt);
          (dt < gt && b.render(r, z.q, ht),
            (v.material.uniforms.tCl.value = b.tex),
            (x.material.uniforms.tCl.value = b.tex),
            dt > 0 && J(f, d, x, m, s, Nb, 0, dt / gt, !0),
            dt < gt && J(h, p, v, g, a, Ib, dt / gt, 1, !1));
          let Kt = z.k(2, 0, 5),
            Ot = z.k(1, 0, 3);
          t.post(o, D, {
            exposure: 0.86 + 0.08 * Kt,
            bloom: 0.2,
            threshold: 1.3,
            radius: 0.8,
            tone: "aces",
            contrast: 1.06,
            saturation: 1.05,
            vignette: 0.16,
            grain: 0.016,
            time: z.t,
          });
          let Ut = D ? D.width : t.W,
            O = D ? D.height : t.H,
            I = Math.round(ht * Ut),
            et = (Tt, vt, zt) => {
              zt <= vt ||
                (D && ((D.scissorTest = !0), D.scissor.set(vt, 0, zt - vt, O)),
                Tt.render(D),
                D && (D.scissorTest = !1));
            };
          (et(A, 0, I), et(N, I, Ut), G.render(D), ot.uniforms.uA.value > 0.01 && B.render(D));
        },
      };
    },
  };
