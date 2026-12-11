/**
 * [INPUT]: 依赖 three、engine/math 与同目录 model/assets/shaders。
 * [OUTPUT]: 提供日历场景 ib 的完整生命周期、节拍、说明和渲染合成。
 * [POS]: 07-calendar 的场景入口；组合曲面、贴图和 shader 资源。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */
import * as THREE from "three";
import { Ct, K, bt, kt } from "../../engine/math";
import { R0, lR, mh, os, to, K5 } from "./model";
import { j5, Z5, J5 } from "./assets";
import { Vv, Gv, tb, C0, eb, nb } from "./shaders";
import type { OverlayChild, Point2, SceneDef, TextBlock } from "../../engine/types";

var Ec = "#121214",
  vh = 26;
type CalendarTextBlock = TextBlock & { _g?: THREE.Object3D };
type OverlayAdder = (...children: Array<OverlayChild | THREE.Object3D>) => OverlayChild;
export const ib: SceneDef = {
    id: "calendar",
    title: "2027",
    enterWith: "slam",
    hud: { color: (i) => (i.exit > 0.2 ? "#f1ede4" : "#121214"), font: "monoMed", alpha: 0.8 },
    beats: [
      { dur: 3.5, hold: 2.5, delay: 0.9, page: "20,365,011,074" },
      { dur: 6, hold: 3, page: "365,435,296,162" },
      { dur: 6, hold: 4, page: "10,610,209,857,723" },
      { dur: 6, hold: 4, page: "1.3 \xD7 10^15" },
    ],
    notes: [
      "This is 2027 on the wall. Three hundred and sixty five days, and the printer gave every one of them the same size.",
      "Now size each day by how much AI progress happens in it, next to a day in 2025. In this run it is about 1.7 on the first of January, 6 by the middle of February, 40 on 12 April, a thousand by 1 July. January to March turn into lint. June does not fit. This is one modelled run, not a measurement.",
      "In the example run from the AI Futures Project, November 2026 update, 12 April is the day AI beats the best human researchers, and 1 July is superintelligence. It is one published run, and the authors\u2019 own medians are later: May to August 2027 for the superhuman researcher. If someone asks how 200-hour tasks and superintelligence can land in the same month: the tower was the old trend continued, this is a model where AI speeds up its own progress.",
      "And it keeps going. At a thousand times the pace, one July day holds more than a year of 2025. Let that day open.",
    ],
    create(i) {
      let { gfx: t, view: e } = i,
        n = t.target({ samples: 4, depth: !0 }),
        o = i.overlay(),
        s = new R0(),
        a = new THREE.Scene(),
        r = new THREE.Scene(),
        l = new THREE.PerspectiveCamera(vh, 1, 1, 120),
        c = new THREE.OrthographicCamera(-13, 13, 9, -9, 1, 60),
        u = new THREE.WebGLRenderTarget(2048, 1448, { depthBuffer: !0, type: THREE.UnsignedByteType });
      ((u.depthTexture = new THREE.DepthTexture(2048, 1448, THREE.UnsignedIntType)),
        (u.depthTexture.compareFunction = THREE.LessEqualCompare),
        (u.depthTexture.minFilter = u.depthTexture.magFilter = THREE.LinearFilter));
      let f = new THREE.DataTexture(s.lut, os, 1, THREE.RGFormat, THREE.FloatType);
      f.minFilter = f.magFilter = THREE.NearestFilter;
      let h = new THREE.DataTexture(j5(), 27, 14, THREE.RGBAFormat, THREE.UnsignedByteType);
      ((h.minFilter = h.magFilter = THREE.NearestFilter), (h.needsUpdate = !0));
      let d = () => new THREE.Vector4(),
        p = {
          uLut: { value: f },
          uOm: { value: 1 },
          uRa: { value: 1 },
          uZ: { value: 1 },
          uFish: { value: 0 },
          uLam: { value: 0 },
          uTime: { value: 0 },
          uShud: { value: 0 },
          uPuff: { value: 0 },
          uBreath: { value: 0.1 },
          uM: { value: d() },
          uH: { value: d() },
          uTr: { value: new THREE.Vector2() },
          uAn: { value: new THREE.Vector2(s.A.x, s.A.y) },
          uSh: { value: u.depthTexture },
          uLVP: { value: new THREE.Matrix4() },
          uL: { value: new THREE.Vector3() },
          uPaper: { value: null },
          uPx: { value: 1 },
          uAtlas: { value: null },
          uDays: { value: h },
          uMw: { value: new Float32Array(12) },
          uYw: { value: 1 },
          uInner: { value: 1 },
          uYear: { value: 0 },
          uEdge: { value: 24 },
          uClr: { value: d() },
          uClrA: { value: 0 },
          uHead: { value: new THREE.Vector2(9, 9) },
          uQ: { value: 0.5 },
          uGobo: { value: 0.3 },
          uSlide: { value: 0 },
          uRow: { value: 0 },
          uNight: { value: 0 },
          uDs: { value: 1 },
          uRes: { value: new THREE.Vector2() },
        },
        x = ($, tt, W = {}) =>
          new THREE.RawShaderMaterial({
            vertexShader: $,
            fragmentShader: tt,
            glslVersion: THREE.GLSL3,
            uniforms: p,
            side: THREE.DoubleSide,
            ...W,
          }),
        v = ($, tt, W, D, z) => {
          let pt = [];
          for (let ht = Math.floor($); ht < tt; ht++) {
            let gt = ht === D ? z : W;
            for (let dt = 0; dt < gt; dt++) {
              let Kt = ht + dt / gt;
              Kt >= $ - 1e-6 && Kt < tt && pt.push(Kt);
            }
          }
          return (pt[0] > $ && pt.unshift($), pt.push(tt), pt);
        },
        m = v(mh.x0, mh.x1, 8, to.x, 48),
        g = v(mh.y0, mh.y1, 8, to.y, 40),
        b = new Float32Array(m.length * g.length * 2),
        y = new Uint32Array((m.length - 1) * (g.length - 1) * 6),
        S = 0;
      for (let $ of g) for (let tt of m) ((b[S++] = tt), (b[S++] = $));
      S = 0;
      for (let $ = 0; $ < g.length - 1; $++)
        for (let tt = 0; tt < m.length - 1; tt++) {
          let W = $ * m.length + tt;
          (y.set([W, W + m.length, W + 1, W + 1, W + m.length, W + m.length + 1], S), (S += 6));
        }
      let M = new THREE.BufferGeometry();
      (M.setAttribute("position", new THREE.BufferAttribute(b, 2)),
        M.setIndex(new THREE.BufferAttribute(y, 1)),
        (M.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e6)));
      let w = ($, tt, W, D?: THREE.Object3D) => {
        let z = new THREE.Mesh($, tt);
        return ((z.frustumCulled = !1), (D || W).add(z), z);
      };
      ((w(M, x(Vv, tb), a).renderOrder = -2),
        w(
          M,
          x(Vv, Gv, { colorWrite: !1, polygonOffset: !0, polygonOffsetFactor: 1.5, polygonOffsetUnits: 2 }),
          r,
        ));
      let E = new THREE.PlaneGeometry(19.2, 2.44, 60, 6),
        T = new THREE.Group(),
        _ = new THREE.Group();
      (a.add(T),
        r.add(_),
        (w(E, x(C0, eb), a, T).renderOrder = -3),
        w(
          E,
          x(C0, Gv, { colorWrite: !1, polygonOffset: !0, polygonOffsetFactor: 1.5, polygonOffsetUnits: 2 }),
          r,
          _,
        ));
      let R = w(
        new THREE.PlaneGeometry(80, 50, 1, 1),
        x(C0.replace("float zz(vec2 p){", "float zz(vec2 p){ return 0.; } float zzz(vec2 p){"), nb),
        a,
      );
      ((R.position.z = -0.16), (R.renderOrder = -1));
      let L = ($, tt) => {
          let W = i.text($, { color: Ec, font: "display", ...tt }) as CalendarTextBlock,
            D = W.in3D(0.01, { depthTest: !1 });
          return (T.add(D), (D.renderOrder = 5), (W.mesh.renderOrder = 20), (W._g = D), W);
        },
        k = L("2027", { size: 176, valign: "middle", raster: 1.3, tracking: -0.02 }),
        P = L("Every day the same size.", { size: 70, valign: "middle", raster: 1.3 }),
        C = L(
          `Now size each day
by how much happens in it.`,
          { size: 68, valign: "middle", leading: 1.16, raster: 1.3 },
        ),
        A = i.text("12 April: AI that beats the best human researchers", {
          size: 44,
          font: "textMed",
          color: Ec,
          valign: "middle",
        }),
        N = i.text("1 July: superintelligence", {
          size: 60,
          font: "textMed",
          color: Ec,
          align: "right",
          valign: "middle",
        }),
        G = i.text(
          `One example run, AI Futures Project, November 2026.
Its authors\u2019 own medians are later.`,
          { x: 100, y: 992, size: 34, font: "text", color: Ec, valign: "middle", leading: 1.22 },
        ),
        B = i.text("Then a year fits in a day.", {
          x: 960,
          y: 648,
          size: 84,
          align: "center",
          valign: "middle",
          color: Ec,
        }),
        ot = i.text("illustration", {
          x: 960,
          y: 730,
          size: 28,
          font: "text",
          align: "center",
          valign: "middle",
          color: Ec,
        }),
        ut = new i.SelectBox({ handle: 9, line: 3 }),
        lt = ($, tt, W) => {
          let D = new THREE.Mesh(
            new THREE.PlaneGeometry(1, 1),
            new THREE.RawShaderMaterial({
              glslVersion: THREE.GLSL3,
              transparent: !0,
              depthTest: !1,
              depthWrite: !1,
              side: THREE.DoubleSide,
              blending: THREE.CustomBlending,
              blendSrc: THREE.OneFactor,
              blendDst: THREE.OneMinusSrcAlphaFactor,
              uniforms: {
                uR: { value: new THREE.Vector4() },
                uRot: { value: W },
                uK: { value: 0 },
                uPaper: p.uPaper,
              },
              vertexShader:
                "precision highp float; in vec3 position; uniform mat4 projectionMatrix; uniform vec4 uR; uniform float uRot; out vec2 vP; void main(){ vec2 h=uR.zw*.5+60.; vP=position.xy*2.*h; float s=sin(uRot),k=cos(uRot); gl_Position=projectionMatrix*vec4(uR.xy+uR.zw*.5+vec2(vP.x*k-vP.y*s,vP.x*s+vP.y*k),0.,1.); }",
              fragmentShader:
                "precision highp float; in vec2 vP; out vec4 o; uniform vec4 uR; uniform float uK; uniform sampler2D uPaper; float bx(vec2 p,vec2 b){ vec2 q=abs(p)-b; return length(max(q,0.))+min(max(q.x,q.y),0.); } void main(){ vec2 h=uR.zw*.5; float w=uR.z*uK; vec2 c=vec2(-h.x+w*.5,0.); vec2 b=vec2(w*.5,h.y); float d=bx(vP-c,b); vec4 f=texture(uPaper,vP/520.); float a=clamp(.5-d*1.2,0.,1.)*step(.002,uK); float l=1.-exp(-max(uK,0.)*9.); float sh=.40*exp(-pow(max(bx(vP-c-vec2(7.,9.),b)+6.,0.)/13.,1.3))+.25*exp(-max(bx(vP-c-vec2(1.5,2.),b),0.)/2.5); vec3 col=vec3(.972,.965,.945)*(1.+(f.r-.5)*.07)-.05*smoothstep(-.2*h.x,h.x,vP.x-c.x)*.5; sh*=(1.-a)*step(.002,uK)*l; o=vec4(col*a,a+sh); }",
            }),
          );
          return ((D.frustumCulled = !1), (D.renderOrder = 1), D);
        },
        Z = lt(0, 0, -0.006),
        H = lt(0, 0, 0.008),
        Y = lt(0, 0, 0),
        q = lt(0, 0, 0),
        st = 0,
        ct = ($, tt, W, D, z) => {
          ($.material.uniforms.uR.value.set(
            tt.x + tt.box.x - D,
            tt.y + tt.box.y + tt.box.h / 2 - z,
            tt.box.w + D * 2,
            z * 2,
          ),
            ($.material.uniforms.uK.value = W),
            ($.visible = W > 0.002));
        };
      (o.add as unknown as OverlayAdder)(Z, H, Y, q, A, N, G, B, ot, ut);
      let V = new THREE.Vector3(),
        ft = [0, 0],
        nt: Point2[] = [
          [0, 0],
          [0, 0],
          [0, 0],
          [0, 0],
        ],
        Mt = 5.4,
        Et = 9.6,
        at = 9,
        rt = {},
        U = 0,
        j = ($, tt, W = 0) => (
          V.set($, tt, W).project(l),
          [e.x0 + (V.x * 0.5 + 0.5) * e.w, e.y0 + (-V.y * 0.5 + 0.5) * e.h]
        ),
        J = ($) => {
          let tt = [
              [0, 0],
              [1, 0],
              [1, 1],
              [0, 1],
            ].map(([Kt, Ot]) => (s.at($.x + Kt, $.y + Ot, ft), j(ft[0], ft[1], U))),
            W = Math.atan2(
              tt[1][1] + tt[2][1] - tt[0][1] - tt[3][1],
              tt[1][0] + tt[2][0] - tt[0][0] - tt[3][0],
            ),
            D = Math.cos(-W),
            z = Math.sin(-W),
            pt = (tt[0][0] + tt[1][0] + tt[2][0] + tt[3][0]) / 4,
            ht = (tt[0][1] + tt[1][1] + tt[2][1] + tt[3][1]) / 4,
            gt = 0,
            dt = 0;
          for (let Kt of tt) {
            let Ot = Kt[0] - pt,
              Ut = Kt[1] - ht;
            ((gt = Math.max(gt, Math.abs(Ot * D - Ut * z))), (dt = Math.max(dt, Math.abs(Ot * z + Ut * D))));
          }
          return [pt, ht, gt * 2, dt * 2, W];
        },
        Pt = ($, tt, W, D) => {
          tt && !rt[$] ? ((rt[$] = 1), i.sfx(W, D)) : tt || (rt[$] = 0);
        };
      return {
        async init() {
          let $ = Z5(t);
          ((p.uAtlas.value = $.tex), p.uMw.value.set($.mw), (p.uYw.value = $.yw), (p.uPaper.value = J5(t)));
        },
        enter($) {
          ((at = $.p[0] > 0.5 ? 9 : 0), (rt = $.p[0] > 0.5 ? { p1: 1, p2: 1, b1: 1, b2: 1, p3: 1 } : {}));
        },
        portal: {
          out($) {
            let tt = $.exit,
              W = bt.io3(Ct((tt - 0.35) / 0.65)),
              D = [
                [-1, 1],
                [1, 1],
                [1, -1],
                [-1, -1],
              ],
              z = s.H,
              pt = [
                [-z[0], z[1]],
                [z[0], z[1]],
                [z[0], -z[1]],
                [-z[0], -z[1]],
              ];
            for (let ht = 0; ht < 4; ht++)
              (V.set(pt[ht][0], pt[ht][1], 0).project(l),
                (nt[ht][0] = K(V.x, D[ht][0], W)),
                (nt[ht][1] = K(V.y, D[ht][1], W)));
            return { c: nt, a: kt((tt - 0.06) / 0.42), shade: K(0.85, 1, kt(tt / 0.6)) };
          },
        },
        update($) {
          let tt = $.t,
            W = t.aspect,
            D = $.exit || 0;
          $.enter >= 0.285 ? (at += $.dt) : (at = 0);
          let z = $.k(1, 0.3, 6, bt.lin),
            pt = Ct(0.12 * kt(z * 1.6) + 0.88 * Math.pow(kt(z), 1.9)),
            ht = $.k(3, 0, 4.6, bt.lin),
            gt = (Math.exp(2.2 * bt.io3(ht)) - 1) / (Math.exp(2.2) - 1),
            dt = Math.max(1, 16 / 9 / W),
            Kt = K(1.065, 1.03, pt),
            Ot = (5.4 * Kt * dt) / Math.tan((vh * Math.PI) / 360),
            Ut = 1 - gt;
          ((l.aspect = W), (l.near = 1), (l.far = 120));
          let O = (-1.5 + 0.5 * Math.sin(tt * 0.23)) * Ut + $.mouse.x * 1.1,
            I = (-1.25 + 0.3 * Math.sin(tt * 0.19 + 1)) * Ut + $.mouse.y * 0.7;
          (l.position.set(
            O * (1 - 0.35 * pt),
            I * (1 - 0.5 * pt),
            Ot - 0.25 * Math.sin(tt * 0.31) * pt - 1.2 * kt(bt.io3($.k(2, 0, 6, bt.lin))) * Ut * 0.4,
          ),
            l.lookAt(0, 0, 0),
            l.updateProjectionMatrix(),
            l.updateMatrixWorld(),
            (Mt = Ot * Math.tan((vh * Math.PI) / 360)),
            (Et = Mt * W));
          let et = K(0.8, 1.16, bt.in2(D)),
            Tt = 1 + 0.006 * Math.sin(tt * 0.8),
            vt = Et * Math.min(0.86, et + 0.04) * Tt,
            zt = Mt * et * Tt;
          ((s.fish = gt),
            (s.H[0] = K(vt, Et * 1.16, bt.in2(D))),
            (s.H[1] = zt),
            (s.H[2] = (Et - Math.min(vt, Et)) * 1.2 + Et * 0.02),
            (s.H[3] = (Mt - Math.min(zt, Mt)) * 1.3 + Mt * 0.02));
          let Ft = pt + 0.012 * pt * Math.sin(tt * 0.7) * 1.4 + 0.006 * pt * Math.sin(tt * 1.63);
          (s.set(Ft, { tilt: pt * 0.012 * Math.sin(tt * 0.37) }),
            (f.needsUpdate = !0),
            (p.uOm.value = s.om),
            (p.uRa.value = s.Ra),
            (p.uZ.value = s.Z),
            p.uM.value.fromArray(s.M),
            p.uTr.value.fromArray(s.tr),
            (p.uFish.value = gt),
            p.uH.value.fromArray(s.H),
            (p.uLam.value = pt),
            (p.uTime.value = tt),
            (p.uPuff.value = K(0, 0.2, kt(pt * 1.3)) * K(1, 1.35, gt)),
            (p.uBreath.value = K(0.3, 0.14, gt)),
            (p.uShud.value = at < 4 ? Math.exp(-at * 2.6) * Ct(at * 8) : 0));
          let wt = 0.12 * Math.sin(tt * 0.27) + 0.5 * bt.io3($.k(1, 0, 6, bt.lin)) * 0.2;
          (p.uL.value.set(-0.74 + wt, 0.56 + 0.07 * Math.sin(tt * 0.21), K(0.5, 0.37, gt)).normalize(),
            c.position.copy(p.uL.value).multiplyScalar(26),
            c.lookAt(0, 0, 0),
            c.updateMatrixWorld(),
            c.updateProjectionMatrix(),
            p.uLVP.value.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse),
            (p.uNight.value = kt((D - 0.05) / 0.4)),
            (p.uInner.value = 1 - kt((D - 0.04) / 0.4)),
            (p.uYear.value = $.p[3] > 0.4 ? Math.max(0, $.since(3) - 2.6) : 0),
            (p.uDs.value = e.w / t.W),
            (p.uPx.value = t.H / (2 * Math.tan((vh * Math.PI) / 360))),
            (p.uEdge.value = (26 * t.W) / e.w));
          {
            let jt = ($.beat === 1 ? 15 : $.beat === 2 ? 18 : $.beat === 3 ? 11 : 0) * 13.2,
              le = kt($.p[1] * 3) * (1 - kt((D - 0.08) / 0.16));
            st += ((jt || st) - st) * Math.min(1, $.dt * 10 + (st ? 0 : 1));
            let ye = q.material.uniforms;
            (ye.uR.value.set(e.x1 - 60 - st - 18, e.y1 - 76, st + 36, 44),
              (ye.uK.value = le),
              (q.visible = le > 0.002 && st > 1));
          }
          let mt = 0.07 + pt * 0.55,
            Dt = bt.in3($.k(3, 0.2, 3.2, bt.lin));
          (T.position.set(0, 5.4 - 1.22 + pt * 0.08 + Dt * 4.2, mt + Dt * 1.2),
            (T.rotation.x = -0.03 * pt - Dt * 0.5 + 0.012 * Math.sin(tt * 0.9) * (1 + 2 * pt)),
            _.position.copy(T.position),
            _.rotation.copy(T.rotation),
            (T.visible = Dt < 0.995),
            (_.visible = T.visible),
            p.uHead.value.set(2.95 + Dt * 6, mt - 0.12),
            (k.x = -880),
            (k.y = 18),
            k.show(1),
            (P.x = C.x = -316),
            (P.y = 34),
            (C.y = 10),
            P.show($.k(0, 0.5, 2.1, bt.lin), { style: "rise", by: "word", q: $.k(1, 0, 0.8, bt.lin) }),
            C.show($.k(1, 0.7, 2.4, bt.lin), { style: "rise", by: "word", q: $.k(2, 0, 0.8, bt.lin) * 0 }),
            (U = K(0.75, 0, gt)),
            (R.position.z = -0.16 - 1.75 * kt(gt * 2)),
            (p.uSlide.value = gt),
            (p.uGobo.value = K(K(0.29, 0.22, pt), 0.44, gt)));
          let it = $.k(2, 0.2, 0.7, bt.lin),
            Rt = bt.outBack($.k(2, 2.6, 3.15, bt.lin), 1.1),
            xt = $.k(3, 0, 0.6, bt.lin),
            Wt = J(K5),
            Xt = J(to),
            Vt = Wt.map((jt, le) => K(jt, Xt[le], Rt)),
            Q = K(14, 10, Rt) + 2 * Math.sin(tt * 2.2);
          (ut
            .set(Vt[0] - Vt[2] / 2 - Q, Vt[1] - Vt[3] / 2 - Q, Vt[2] + Q * 2, Vt[3] + Q * 2, Vt[4])
            .appear(it),
            xt > 0 && ut.alpha(1 - xt));
          let Lt = $.k(3, 0, 0.7, bt.lin),
            yt = $.k(2, 0.7, 2, bt.lin),
            It = $.k(2, 3.1, 4.2, bt.lin);
          ((A.x = Wt[0] + Wt[2] * 0.5 + 62),
            (A.y = Wt[1] + 18),
            A.show(yt, { style: "rise", by: "word", q: Lt }),
            (N.x = Math.min(Xt[0] + Xt[2] / 2, 1836)),
            (N.y = Xt[1] + Xt[3] / 2 + 74),
            N.show(It, { style: "rise", by: "word", q: Lt }),
            G.show($.k(2, 4.2, 5.2, bt.lin), { style: "rise", by: "word", q: Lt }));
          let St = 1 - bt.in3(Lt);
          (ct(Z, A, bt.out4($.k(2, 0.55, 1.3, bt.lin)) * St, 28, 39),
            ct(H, N, bt.out4($.k(2, 2.95, 3.6, bt.lin)) * St, 32, 50),
            ct(Y, G, bt.out4($.k(2, 4, 4.8, bt.lin)) * St, 28, 60));
          let _t = $.k(3, 3.6, 5.2, bt.lin),
            Yt = kt(D / 0.3);
          (B.show(_t, { style: "rise", by: "word", q: Yt }),
            ot.show($.k(3, 4.8, 5.6, bt.lin), { style: "rise", q: Yt }),
            (p.uRow.value = kt($.k(3, 3.2, 4.4, bt.lin))),
            $.dt > 0 &&
              $.dir > 0 &&
              !i.headless &&
              (Pt("p1", $.p[1] > 0.05, "paper", { gain: 0.6 }),
              Pt("p2", $.p[1] > 0.45, "creak", { gain: 0.7 }),
              Pt("b1", $.p[2] > 0.04, "select", {}),
              Pt("b2", $.p[2] > 0.46, "snap", {}),
              Pt("p3", $.p[3] > 0.08, "rise", {}),
              i.audio.param("tension", Ct(pt * 0.6 + gt * 0.4))));
        },
        render($, tt) {
          let W = t.r;
          (W.setRenderTarget(u),
            W.clear(!0, !0, !1),
            W.render(r, c),
            p.uRes.value.set(n.width, n.height),
            (p.uPx.value = n.height / (2 * Math.tan((vh * Math.PI) / 360))),
            t.draw(a, l, n, { color: 0 }),
            t.post(n, $, {
              tone: "none",
              contrast: 1.06,
              saturation: 1.05 + 0.1 * p.uFish.value,
              vignette: 0.16 - 0.13 * p.uFish.value,
              grain: 0.022,
              time: tt.t,
            }),
            o.render($));
        },
      };
    },
  };

