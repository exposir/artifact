/**
 * [INPUT]: 依赖 three、engine 模块、shared/chart、i18n 的 tx 与 ./model 的几何、着色器及图表数据。
 * [OUTPUT]: 提供 My 场景定义。
 * [POS]: 02-tower 的场景装配入口。中文模式翻译 Canvas 巨碑的小时刻度与模型标签。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */

import * as THREE from "three";
import { Ct, Do, Fn, K, Ys, bt, kt, ze } from "../../engine/math";
import { Bn, Sn } from "../../engine/gfx";
import { Ln } from "../../engine/fonts";
import { tx } from "../../i18n";
import { $f, Er, Kf, Uo, Yf, jf, ns, uc, ws } from "../../shared/chart";
import { Ss, fc, cv, Xi, uv, fv, Ta, MA, ty, hc, SA, EA, ey, ny, Z3, iy, J3, _A, TA, hv, AA, r0, _a, rv, Q3, oy, $s, dv, Zf, Aa, sy, ay, ry, ly, cy, uy, fy, pv, hy, dy, py, mv, vv, my, vy, xy, gy, yy, by, wy } from "./model";
import type { TowerHeadPoint, TowerCameraPose } from "./model";
export var xv = (i) => Do(i).map((t) => (t <= 0.04045 ? t / 12.92 : ((t + 0.055) / 1.055) ** 2.4));
export var My = {
  id: "tower",
  title: "The real chart",
  enterWith: "portal-in",
  hud: { font: "monoMed", color: (i) => (i.p[3] > 0.12 ? "#ffffff" : "#243039") },
  beats: [
    { dur: 4, hold: 4, delay: 1.8, page: "21" },
    { dur: 5, hold: 4, page: "34" },
    { dur: 7, hold: 4, page: "55" },
    { dur: 9, hold: 6, page: "89" },
  ],
  notes: [
    "METR measures how long a task AI can finish on its own, half the time. GPT-4 could manage about four minutes of work. This is a linear scale, so nearly everything is on the floor.",
    "In April 2025, o3 reached two hours. In November 2025, Opus 4.5 reached 4.9 hours and the line left the slide. Source: METR time horizons, 50 percent success.",
    "February 2026, Opus 4.6, twelve hours. April, Mythos Preview, seventeen. METR reported GPT-6 Astra at about forty hours in November 2026, and puts the recent doubling time at 3.6 months. Be honest about the error bars: for forty hours the range is 13 to 2,645, because the test is running out of long tasks.",
    "The dashed part is only the trend continued, not a measurement: 200 hours in July 2027. Look down. Everything before 2025 is at the very bottom.",
  ],
  create(i) {
    let { gfx: t, view: e } = i,
      n = t.r,
      o = t.target({ samples: 4, depth: !0 }),
      s = t.target({}),
      a = t.target({ scale: 0.5, depth: !0 }),
      r = t.target({ scale: 0.5 }),
      l = t.target({ scale: 0.5 }),
      c = i.overlay(),
      u = new THREE.PerspectiveCamera(35, 1, 0.4, 3e4),
      f = THREE.Vector3,
      h = (et) => ({ value: et }),
      d = {
        uSun: h(new f()),
        uCam: h(new f()),
        uCamV: null,
        uF: h(new f()),
        uX: h(new f()),
        uY: h(new f()),
        uAlt: h(0),
        uSp: h(0),
        uDay: h(0),
        uR: h(2e6),
        uDip: h(0),
        uT: h(0),
        uTime2: null,
        uPx: h(0),
        uPxS: h(0),
        tN3: h(null),
        tN2: h(null),
        uTop: h(new THREE.Vector2(30, 30)),
        uCl: h(new THREE.Vector4(150, 272, 1, 0)),
        uS: h([]),
        uMir: h(1),
        uHead: h(0),
        uHeadP: h(new THREE.Vector4()),
        uHeadR: h(0.3),
        uBase: h(0.0645),
        uHps: h(Kf),
        uPrev: h(new THREE.Matrix4()),
        uMB: h(0),
        uMist: h(1),
        uStar: h(0),
        uCov: h(0.3),
        uErode: h(1),
        uNear: h(0),
      };
    ((d.uCamV = d.uCam), (d.uTime2 = d.uT));
    let p = new Float32Array(192);
    d.uS.value = Array.from({ length: 48 }, () => new THREE.Vector4());
    let x = new THREE.WebGL3DRenderTarget(96, 96, 96, {
      depthBuffer: !1,
      type: THREE.UnsignedByteType,
      format: THREE.RGBAFormat,
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
    });
    x.texture.wrapS = x.texture.wrapT = x.texture.wrapR = THREE.RepeatWrapping;
    let v = t.target({ w: 512, h: 512, type: THREE.UnsignedByteType, wrap: THREE.RepeatWrapping, mips: !0 });
    ((v.texture.anisotropy = 8), (d.tN3.value = x.texture), (d.tN2.value = v.texture));
    let m =
        "precision highp float; in vec3 position; out vec2 vUv; void main(){ vUv=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }",
      g = (et, Tt, vt = {}, zt = {}) =>
        new THREE.RawShaderMaterial({
          vertexShader: et,
          fragmentShader: Tt,
          glslVersion: THREE.GLSL3,
          uniforms: { ...d, ...vt },
          side: THREE.DoubleSide,
          ...zt,
        }),
      b = {
        transparent: !0,
        blending: THREE.CustomBlending,
        blendSrc: THREE.OneFactor,
        blendDst: THREE.OneMinusSrcAlphaFactor,
        blendSrcAlpha: THREE.OneFactor,
        blendDstAlpha: THREE.OneMinusSrcAlphaFactor,
      },
      y = new THREE.Scene();
    y.matrixWorldAutoUpdate = !1;
    let S = (et, Tt, vt = 0) => {
        let zt = new THREE.Mesh(et, Tt);
        return ((zt.frustumCulled = !1), (zt.renderOrder = vt), y.add(zt), zt);
      },
      M = (() => {
        let Tt = new Float32Array(32768),
          vt = 0;
        for (let Ft = 0; Ft < 8192; Ft++) {
          let wt = ((Ft + 0.5) / 8192) * 47;
          for (; vt < Xi.length - 2 && Xi[vt + 1].y < wt;) vt++;
          let mt = Xi[vt],
            Dt = Xi[vt + 1],
            it = Ct((wt - mt.y) / Math.max(1e-9, Dt.y - mt.y));
          ((Tt[Ft * 4] = K(mt.x, Dt.x, it)),
            (Tt[Ft * 4 + 1] = wt < Xi[0].y || wt > Xi[Xi.length - 1].y ? 1e6 : K(mt.s, Dt.s, it)),
            (Tt[Ft * 4 + 2] = kt((mt.ty - 0.55) / 0.4)),
            (Tt[Ft * 4 + 3] = 1));
        }
        let zt = new THREE.DataTexture(Tt, 8192, 1, THREE.RGBAFormat, THREE.FloatType);
        return ((zt.minFilter = zt.magFilter = THREE.LinearFilter), (zt.needsUpdate = !0), zt);
      })(),
      w = document.createElement("canvas");
    ((w.width = 2560), (w.height = 1440));
    let E = new THREE.CanvasTexture(w);
    ((E.colorSpace = THREE.NoColorSpace),
      (E.anisotropy = 16),
      (E.generateMipmaps = !0),
      (E.minFilter = THREE.LinearMipmapLinearFilter));
    let T = new THREE.InstancedBufferGeometry();
    {
      let et = new THREE.PlaneGeometry(1, 1, 40, 10);
      (et.translate(0, 0.5, 0),
        (T.index = et.index),
        T.setAttribute("position", et.getAttribute("position")),
        T.setAttribute(
          "iK",
          new THREE.InstancedBufferAttribute(
            Float32Array.from({ length: cv }, (Tt, vt) => vt),
            1,
          ),
        ),
        (T.instanceCount = cv));
    }
    let _ = S(T, g(sy, ay, { tFace: h(E), tCv: h(M), uRed: h(new f(...xv(uc))), uPass2: h(hc + 0.4) }));
    {
      let Tt = Xi.length,
        vt = new Float32Array(Tt * 9 * 4),
        zt = new Float32Array(Tt * 9 * 3),
        Ft = new Float32Array(Tt * 9),
        wt = [];
      Xi.forEach((Dt, it) => {
        for (let Rt = 0; Rt < 9; Rt++) {
          let xt = it * 9 + Rt;
          if (
            (vt.set([Dt.x, Dt.y, Dt.s, 0], xt * 4),
            zt.set([Dt.tx, Dt.ty, (Math.PI * Rt) / 8], xt * 3),
            (Ft[xt] = Dt.h),
            it && Rt)
          ) {
            let Wt = xt,
              Xt = xt - 1,
              Vt = xt - 9,
              Q = xt - 9 - 1;
            wt.push(Q, Vt, Xt, Xt, Vt, Wt);
          }
        }
      });
      let mt = new THREE.BufferGeometry();
      (mt.setAttribute("aP", new THREE.BufferAttribute(vt, 4)),
        mt.setAttribute("aT", new THREE.BufferAttribute(zt, 3)),
        mt.setAttribute("aH", new THREE.BufferAttribute(Ft, 1)),
        mt.setIndex(wt),
        (mt.boundingSphere = new THREE.Sphere(new f(), 1e6)),
        S(mt, g(ry, ly, { uW: h(0.125), uDash0: h(hc + 0.4), uRed: h(new f(...xv(uc))) }, b), 2));
    }
    let R = Uo.map((et) => ({ ...et, s: Ta(et.t) }));
    {
      let et = new THREE.InstancedBufferGeometry(),
        Tt = new THREE.CylinderGeometry(0.92, 1, 1, 40, 1);
      (Tt.rotateX(Math.PI / 2),
        Tt.translate(0, 0, 0.5),
        (et.index = Tt.index),
        et.setAttribute("position", Tt.getAttribute("position")),
        et.setAttribute("normal", Tt.getAttribute("normal")));
      let vt = (Ft) =>
          ({ "Opus 4.5": 1.25, "GPT-5.2": 1.35, "Opus 4.6": 2.3, "Mythos Preview": 3, "GPT-6 Astra": 3.5 })[
            Ft
          ] || 1,
        zt = new Float32Array([...R.flatMap((Ft) => [Er(Ft.t), ns(Ft.h), 0.264 * vt(Ft.n), Ft.s])]);
      (et.setAttribute("iD", new THREE.InstancedBufferAttribute(zt, 4)),
        (et.instanceCount = zt.length / 4),
        S(et, g(fy, pv, { uCol: h(new f(0.012, 0.014, 0.018)), uGl: h(1) }), 3));
    }
    let L = new THREE.SphereGeometry(1, 32, 24),
      k = S(L, g(hy, pv, { uCol: h(new f(...xv(uc))), uGl: h(1.4) }), 4),
      P = document.createElement("canvas");
    ((P.width = 2048), (P.height = 2048));
    let C = new THREE.CanvasTexture(P);
    ((C.colorSpace = THREE.NoColorSpace),
      (C.anisotropy = 16),
      (C.generateMipmaps = !0),
      (C.minFilter = THREE.LinearMipmapLinearFilter),
      (C.premultiplyAlpha = !1));
    let A = new THREE.BufferGeometry();
    S(A, g(cy, uy, { tW: h(C) }, { ...b, depthWrite: !1 }), 1);
    function N() {
      let et = P.getContext("2d");
      (et.clearRect(0, 0, 2048, 2048), (et.fillStyle = "#000"), (et.textBaseline = "alphabetic"));
      let Tt = [],
        vt = [],
        zt = [],
        Ft = 8,
        wt = 8,
        mt = 0,
        Dt = (Rt, xt, Wt, Xt, Vt, Q, Lt, yt, It) => {
          et.font = Ln(Wt, xt);
          let St = Math.ceil(et.measureText(Rt).width) + 16,
            _t = Math.ceil(xt * 1.36);
          (Ft + St > 2040 && ((Ft = 8), (wt += mt + 6), (mt = 0)), et.fillText(Rt, Ft + 8, wt + xt * 1.02));
          let Yt = Ft / 2048,
            jt = (Ft + St) / 2048,
            le = 1 - (wt + _t) / 2048,
            ye = 1 - wt / 2048;
          ((Ft += St + 6), (mt = Math.max(mt, _t)));
          let Jt = Xt / xt,
            te = (St * Jt) / fc,
            se = (_t * Jt) / Ss,
            ee = Lt === "r" ? Vt - te + (8 * Jt) / fc : Vt - (8 * Jt) / fc,
            me = Q - ((_t - xt * 1.02) * Jt) / Ss,
            be = Tt.length / 2;
          for (let Ae = 0; Ae < 2; Ae++)
            for (let ln = 0; ln <= It; ln++) {
              let mn = ln / It;
              if (
                (Tt.push(ee + te * mn, me + se * Ae), vt.push(K(Yt, jt, mn), Ae ? ye : le, yt, mn), Ae && ln)
              ) {
                let un = be + (It + 1) + ln,
                  Re = un - 1,
                  Ne = be + ln,
                  Ge = Ne - 1;
                zt.push(Ge, Ne, Re, Re, Ne, un);
              }
            }
        },
        it = {
          "GPT-4": [48 / 36, 14 / 1920, 0.0333],
          o3: [48 / 36, -34 / 1920, -0.0148],
          "Opus 4.5": [1.9, -0.03, -0.02],
          "Opus 4.6": [2.5, -0.03, 0.016],
          "Mythos Preview": [2.5, -0.028, -0.028],
          "GPT-6 Astra": [3.1, -0.036, 0.016],
        };
      for (let Rt in it) {
        let xt = R.find((Q) => Q.n === Rt),
          [Wt, Xt, Vt] = it[Rt];
        Dt(
          tx(xt.label),
          118,
          "textMed",
          Wt,
          Er(xt.t) + Xt,
          ns(xt.h) + Vt,
          "r",
          Rt === "GPT-4" ? -2 : xt.s - (Rt === "GPT-6 Astra" || Rt === "Opus 4.5" ? 9 : Rt === "o3" ? 2 : 8),
          24,
        );
      }
      for (let Rt = 4; Rt <= 200; Rt += 4)
        Rt !== 40 &&
          Dt(
            tx(Rt + " hours"),
            62,
            "text",
            Rt === 4 ? 1.1 : 2.1,
            110 / 1920,
            ns(Rt) + (ns(Rt) % 1 > 0.925 ? -0.062 : 0.0125),
            "l",
            -1,
            4,
          );
      (A.setAttribute("position", new THREE.BufferAttribute(new Float32Array(Tt), 2)),
        A.setAttribute("aU", new THREE.BufferAttribute(new Float32Array(vt), 4)),
        A.setIndex(zt),
        (A.boundingSphere = new THREE.Sphere(new f(), 1e6)),
        (C.needsUpdate = !0));
    }
    let G = S(new THREE.PlaneGeometry(1, 1), g(dy, py, { uAt: h(new f(-31.5, 0, 9)) }, b), 5),
      B = (et, Tt, vt, zt) => {
        let Ft = ze(Tt),
          wt = new THREE.InstancedBufferGeometry();
        (wt.setAttribute(
          "position",
          new THREE.BufferAttribute(
            new Float32Array([0, 0, 0.55, 0, 0, -0.35, -1, 0, -0.15, 0, 0, 0.55, 1, 0, -0.15, 0, 0, -0.35]),
            3,
          ),
        ),
          wt.setIndex([0, 1, 2, 3, 4, 5]));
        let mt = [];
        for (let Dt = 0; Dt < et; Dt++)
          mt.push((Ft() - 0.5) * vt, (Ft() - 0.5) * vt * 1.3, (Ft() - 0.5) * zt, Ft());
        return (
          wt.setAttribute("iB", new THREE.InstancedBufferAttribute(new Float32Array(mt), 4)),
          (wt.instanceCount = et),
          wt
        );
      },
      ot = S(
        B(22, 5, 17, 7),
        g(mv, vv, { uFl: h(new f()), uFd: h(new f(1, 0, 0)), uCol: h(new f(0.03, 0.035, 0.045)) }),
        5,
      ),
      ut = S(
        B(16, 9, 15, 8),
        g(mv, vv, { uFl: h(new f()), uFd: h(new f(1, 0, 0)), uCol: h(new f(0.035, 0.05, 0.08)) }),
        5,
      ),
      lt = (() => {
        let et = ze(11),
          Tt = new THREE.InstancedBufferGeometry();
        return (
          Tt.setAttribute(
            "position",
            new THREE.BufferAttribute(new Float32Array([-1, -1, 1, -1, 1, 1, -1, 1]), 2),
          ),
          Tt.setIndex([0, 1, 2, 0, 2, 3]),
          Tt.setAttribute(
            "iM",
            new THREE.InstancedBufferAttribute(Float32Array.from({ length: 420 * 4 }, et), 4),
          ),
          (Tt.instanceCount = 420),
          (Tt.boundingSphere = new THREE.Sphere(new f(), 1e6)),
          S(
            Tt,
            g(by, wy, { uVel: h(new f()), uBox: h(new f(46, 40, 46)), uMoA: h(0) }, { ...b, depthWrite: !1 }),
            6,
          )
        );
      })(),
      Z = new f(),
      H = 0,
      Y = (et, Tt = {}) => t.pass(et, { ...d, ...Tt }),
      q = Y(my, { uSeg: h(0), uSteps: h(30) }),
      st = Y(vy, { tRefl: h(a.texture), tBack: h(l.texture), uReflOn: h(1) }),
      ct = Y(xy, { tA: h(o.texture), tFront: h(r.texture), uFrontOn: h(0) }),
      V = i.text(
        `It left
the slide in
November 2025.`,
        {
          x: 110,
          y: 400,
          size: 80,
          font: "display",
          color: "#ffffff",
          leading: 1.16,
          tracking: -0.02,
          valign: "middle",
        },
      ),
      ft = i.text(
        `Doubling every
3.6 months.`,
        {
          x: 110,
          y: 250,
          size: 100,
          font: "display",
          color: "#ffffff",
          leading: 1.14,
          tracking: -0.02,
          valign: "middle",
        },
      ),
      nt = i.text("METR, November 2026", {
        x: 114,
        y: 412,
        size: 28,
        font: "text",
        color: "#ffffff",
        valign: "middle",
      }),
      Mt = i.text(
        `200 hours.
July 2027, if the
trend just holds.`,
        {
          x: 110,
          y: 590,
          size: 80,
          font: "display",
          color: "#ffffff",
          leading: 1.18,
          tracking: -0.02,
          valign: "middle",
        },
      ),
      Et = i.text("Everything before 2025 is at the very bottom.", {
        x: 114,
        y: 784,
        size: 34,
        font: "text",
        color: "#ffffff",
        valign: "middle",
      });
    c.add(V, ft, nt, Mt, Et);
    let at = {} as TowerCameraPose,
      rt = {} as TowerCameraPose,
      U = {} as TowerHeadPoint,
      j = {},
      J = new f(),
      Pt = new f(),
      $ = new f(),
      tt = new THREE.Matrix4(),
      W = Array.from({ length: 4 }, () => [0, 0]),
      D = !1,
      z = -1,
      pt = 0,
      ht = new THREE.Matrix4(),
      gt = 0,
      dt = 0,
      Kt = 1,
      Ot = (et) => et.p[1] * 5 + et.p[2] * 7 + et.p[3] * 9,
      Ut = (et) => Math.exp(K(Math.log(16e5), Math.log(28e3), kt((et - 260) / 1e3)));
    function O(et, Tt, vt) {
      (oy(Tt, at), fv(hv(Math.max(0, Tt - 0.22)), U));
      let zt = U.y * Ss,
        Ft = at.y + at.f * zt,
        wt = at.ly + at.f * zt,
        mt = et.t,
        Dt = 1 - kt((Tt - 18) / 2),
        it = at.x,
        Rt = at.z,
        xt = Math.sin(mt * 0.21) * 0.9 + Math.sin(mt * 0.13 + 1) * 0.6,
        Wt = Math.sin(mt * 0.27 + 2) * 0.35,
        Xt = 1;
      ((it += xt * Xt * (1 + at.z * 0.01)),
        (vt.y = Ft + Wt * (Tt < 6 ? 0.7 : 1.4)),
        (vt.ly = wt + Math.sin(mt * 0.17) * 0.5),
        (it += et.mouse.x * at.z * 0.055),
        (vt.y += et.mouse.y * Math.min(at.z * 0.04, 2.2)),
        Tt < 6 && (vt.y = Math.max(vt.y, 2.2)),
        (vt.x = it),
        (vt.z = Rt + Math.sin(mt * 0.19 + 0.6) * 1.2),
        (vt.lx = at.lx + Math.sin(mt * 0.15 + 4) * 0.4),
        (vt.lz = at.lz),
        (vt.fov = at.fov),
        (vt.r = at.r + Math.sin(mt * 0.16) * 0.006));
      let Vt = kt((Tt - 18.5) / 2.5);
      if (Vt > 0) {
        vt.r += Vt * Math.sin(mt * 0.085) * 0.09;
        let Q = Vt * Math.sin(mt * 0.11) * 4.5;
        ((vt.x += Q),
          (vt.lx += Q * 0.8),
          (vt.z += Vt * Math.sin(mt * 0.09 + 1) * 3),
          (vt.y += Vt * Math.sin(mt * 0.13) * 3));
      }
      return vt;
    }
    let I = {
      async init() {
        let et = w.getContext("2d");
        ($f(et, 2560, 1440, { curve: !1, labels: !1 }), (E.needsUpdate = !0), N());
        let Tt = new THREE.BufferGeometry();
        Tt.setAttribute(
          "position",
          new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3),
        );
        let vt = new THREE.RawShaderMaterial({
            vertexShader: m,
            fragmentShader: gy,
            glslVersion: THREE.GLSL3,
            uniforms: { uZ: h(0) },
            depthTest: !1,
            depthWrite: !1,
          }),
          zt = new THREE.Mesh(Tt, vt);
        zt.frustumCulled = !1;
        let Ft = new THREE.Scene();
        Ft.add(zt);
        let wt = new THREE.Camera();
        for (let mt = 0; mt < 96; mt++)
          ((vt.uniforms.uZ.value = (mt + 0.5) / 96), n.setRenderTarget(x, mt), n.render(Ft, wt));
        ((zt.material = new THREE.RawShaderMaterial({
          vertexShader: m,
          fragmentShader: yy,
          glslVersion: THREE.GLSL3,
          depthTest: !1,
          depthWrite: !1,
        })),
          n.setRenderTarget(v),
          n.render(Ft, wt),
          n.setRenderTarget(null),
          I.update({
            t: 0,
            dt: 0,
            p: [0, 0, 0, 0],
            beat: 0,
            enter: 1,
            exit: 0,
            q: 1,
            mouse: { x: 0, y: 0 },
            since: () => 30,
            k: () => 0,
          }),
          t.draw(y, u, a, { color: 0, alpha: 0 }),
          q.render(r),
          st.render(s),
          ct.render(s),
          (D = !1));
      },
      enter() {
        ((D = !1), (pt = -1));
      },
      exit() {
        i.headless || (i.audio.param("wind", 0), i.audio.param("speed", 0));
      },
      update(et) {
        ((gt = Ot(et)), (d.uT.value = et.t));
        let Tt = kt(et.enter),
          vt = Fn(et.since(0) / 7);
        ((dt = Tt * (0.36 + 0.64 * vt)),
          (dt = 1 - (1 - dt) * (1 - kt(gt / 2.2))),
          dt > 0.99999 && (dt = 1),
          O(et, gt, rt));
        let zt = Math.tan((30 * Math.PI) / 360),
          Ft = Math.min(15 / zt, 26.66667 / (zt * t.aspect));
        if (dt < 1) {
          let St = dt,
            _t = Math.exp(K(Math.log(Ft), Math.log(rt.z), St)),
            Yt = (_t - Ft) / (rt.z - Ft),
            jt = kt(Yt * 0.55 + St * 0.45);
          ((rt.z = _t),
            (rt.x = K(0, rt.x, jt * jt * 0.4 + Yt * 0.6 * jt)),
            (rt.y = K(15, rt.y, jt)),
            (rt.lx = K(0, rt.lx, jt)),
            (rt.ly = K(15, rt.ly, jt)),
            (rt.r *= St),
            (rt.fov = K(30, rt.fov, St)));
        }
        let wt = rt.fov;
        (t.aspect < 16 / 9 &&
          (wt =
            (2 * Math.atan(Math.tan((wt * Math.PI) / 360) * K(1, 16 / 9 / t.aspect, dt * 0.8)) * 180) /
            Math.PI),
          (u.fov = wt),
          (u.aspect = t.aspect),
          u.position.set(rt.x, rt.y, rt.z));
        {
          let St = rt.lx - rt.x,
            _t = rt.ly - rt.y,
            Yt = rt.lz - rt.z;
          u.rotation.set(Math.atan2(_t, Math.hypot(St, Yt)), Math.atan2(-St, -Yt), -rt.r, "YXZ");
        }
        (u.updateMatrixWorld(),
          u.updateProjectionMatrix(),
          D && d.uPrev.value.copy(ht),
          ht.multiplyMatrices(u.projectionMatrix, u.matrixWorldInverse),
          D || d.uPrev.value.copy(ht),
          (D = !0));
        let mt = (gt > 5.2 && gt < 11.9) || (gt > 12.1 && gt < 19.8) || (gt > 0 && gt < 4.6);
        d.uMB.value = et.dt > 5e-4 && mt ? 0.55 * Math.min(1.6, 1 / 60 / et.dt) : 0;
        {
          let St = lt.material.uniforms.uVel.value;
          (et.dt > 5e-4 &&
            (St.copy(u.position)
              .sub(Z)
              .multiplyScalar(0.75 * Math.min(1.5, 1 / 60 / et.dt)),
            (H = St.length()),
            H > 30 && St.multiplyScalar(0)),
            Z.copy(u.position),
            (lt.material.uniforms.uMoA.value = gt > 5 ? 0.42 * kt((H - 0.12) / 0.6) : 0),
            (lt.visible = lt.material.uniforms.uMoA.value > 0.01));
        }
        let Dt = rt.y,
          it = kt((Dt - 420) / 820),
          Rt = kt((Dt - 110) / 190);
        ((d.uSp.value = it),
          (d.uDay.value = Rt),
          (d.uAlt.value = Dt),
          (d.uR.value = Ut(Dt)),
          (d.uDip.value = Math.acos(d.uR.value / (d.uR.value + Math.max(0, Dt)))),
          (d.uStar.value = kt((Dt - 650) / 600) * 1.1));
        let xt = K(K(0.32, 0.29, Rt), 0.235, it),
          Wt = K(K(0.085, 0.15, kt((Dt - 120) / 160)), 0.115, kt((Dt - 500) / 800));
        (d.uSun.value.set(Math.cos(xt) * Math.cos(Wt), Math.sin(Wt), Math.sin(xt) * Math.cos(Wt)).normalize(),
          (d.uCov.value = K(0.4, 0.62, kt((gt - 4.4) / 3.4))),
          (d.uCl.value.z = kt((gt - 4.4) / 3)),
          (d.uCl.value.w = kt((Dt - 600) / 600)),
          (d.uNear.value = 0.42 * kt((gt - 5) / 2) * (1 - kt((Dt - 420) / 300))),
          (d.uMist.value = 1 - kt((Dt - 14) / 60)),
          d.uCam.value.copy(u.position));
        let Xt = Math.tan((wt * Math.PI) / 360),
          Vt = u.matrixWorld.elements;
        (d.uX.value.set(Vt[0], Vt[1], Vt[2]).multiplyScalar(Xt * t.aspect),
          d.uY.value.set(Vt[4], Vt[5], Vt[6]).multiplyScalar(Xt),
          d.uF.value.set(-Vt[8], -Vt[9], -Vt[10]),
          (d.uPxS.value = (2 * Xt) / t.H));
        let Q = hv(gt);
        (fv(Q, U), (d.uHead.value = Q), d.uHeadP.value.set(U.x, U.y, Q, U.h));
        let Lt = r0(U.y, et.t, p);
        for (let St = 0; St < 48; St++) d.uS.value[St].fromArray(p, St * 4);
        ((T.instanceCount = (r0 as typeof r0 & { count: number }).count),
          d.uTop.value.set(Lt, Lt),
          (d.uHeadR.value =
            (K(0.21, 0.3, kt(gt / 4)) + 0.34 * kt((U.y - 1) / 4)) * (1 + 0.05 * Math.sin(et.t * 2.4))));
        let yt = et.t * 0.075 + 1.9;
        (ot.material.uniforms.uFl.value.set(
          Math.sin(yt * 1.6) * 21 - 40,
          23 + Math.sin(yt * 2.1) * 4,
          -20 + Math.cos(yt * 1.6) * 26,
        ),
          ot.material.uniforms.uFd.value.set(Math.cos(yt * 1.6) * 21, 0, -Math.sin(yt * 1.6) * 26),
          (ot.visible = Dt < 120),
          ut.material.uniforms.uFl.value.set(
            -34 + Math.cos(yt) * 34,
            284 + Math.sin(yt * 1.7) * 4,
            26 + Math.sin(yt) * 22,
          ),
          ut.material.uniforms.uFd.value.set(-Math.sin(yt) * 34, 0, Math.cos(yt) * 22),
          (ut.visible = Dt > 230 && Dt < 520),
          (G.visible = Dt < 140));
        let It = bt.lin;
        if (
          (V.show(et.k(1, 3.1, 4.9, It), { style: "rise", by: "word", q: et.k(2, 0, 0.8, It) }),
          ft.show(et.k(2, 5.7, 7, It), { style: "rise", by: "word", q: et.k(3, 0, 0.8, It) }),
          nt.show(et.k(2, 6, 7, It), { style: "blur", q: et.k(3, 0, 0.6, It) }),
          Mt.show(et.k(3, 6.4, 8, It), { style: "rise", by: "word" }),
          Et.show(et.k(3, 8.1, 9, It), { style: "blur" }),
          et.dt > 0 && !i.headless && et.dir !== 0)
        ) {
          let St = U.y;
          if (pt >= 0 && St > pt) {
            Math.floor(St * 0.5 - 0.2) > Math.floor(pt * 0.5 - 0.2) &&
              i.sfx("paper", { gain: 0.5, pitch: 1 + U.h * 0.002 });
            for (let _t of R) _t.label && ns(_t.h) > pt && ns(_t.h) <= St && i.sfx("pop", { gain: 0.5 });
            (pt < 1 && St >= 1 && i.sfx("whoosh", { gain: 0.6 }),
              pt < 9 && St >= 8.6 && pt < 8.6 && i.sfx("riser", { gain: 0.5 }));
          }
          ((pt = St),
            et.dt > 0.002 && i.audio.param("wind", Ct(0.15 + kt(Dt / 300) * 0.5 - it * 0.5)),
            et.dt > 0.002 && i.audio.param("speed", d.uMB.value > 0 ? Ct(0.15 + H * 0.25) : 0));
        }
      },
      render(et, Tt) {
        n.setClearColor(0, 0);
        let vt = d.uAlt.value < 160 && d.uF.value.y < 0.9;
        (vt && ((d.uMir.value = -1), t.draw(y, u, a, { color: 0, alpha: 0 }), (d.uMir.value = 1)),
          (st.u.uReflOn.value = vt ? 1 - kt((d.uAlt.value - 90) / 70) : 0));
        let zt = d.uAlt.value,
          Ft = Math.round((zt < 110 ? 30 : 46) * Tt.q);
        ((q.u.uSteps.value = Ft),
          (q.u.uSeg.value = 1),
          q.render(l),
          (ct.u.uFrontOn.value = 1),
          (q.u.uSeg.value = 0),
          q.render(r),
          n.setRenderTarget(o),
          n.clear(!0, !0, !1),
          st.render(o),
          n.render(y, u),
          ct.render(s),
          t.post(s, et, {
            exposure: K(0.8, 0.88, d.uSp.value),
            bloom: 0.3,
            threshold: 1.6,
            tone: "aces",
            contrast: K(1.1, 1.05, d.uDay.value),
            saturation: 1.08,
            vignette: 0.1,
            grain: 0.022,
            time: Tt.t,
          }),
          c.render(et));
      },
      portal: {
        in(et) {
          let Tt = Math.tan((30 * Math.PI) / 360),
            vt = Math.min(15 / Tt, 26.66667 / (Tt * t.aspect)),
            zt = Tt * vt,
            Ft = zt * t.aspect,
            wt = [
              [-Ft, 15 + zt],
              [Ft, 15 + zt],
              [Ft, 15 - zt],
              [-Ft, 15 - zt],
            ];
          for (let mt = 0; mt < 4; mt++)
            ($.set(wt[mt][0], wt[mt][1], 0).project(u), (W[mt][0] = $.x), (W[mt][1] = $.y));
          return (
            et.enter <= 0 &&
              ((W[0][0] = W[3][0] = -1),
              (W[1][0] = W[2][0] = 1),
              (W[0][1] = W[1][1] = 1),
              (W[2][1] = W[3][1] = -1)),
            { c: W, a: 1 - kt((et.enter - 0.12) / 0.6), shade: K(1, 0.94, kt(et.enter / 0.5)) }
          );
        },
      },
    };
    return I;
  },
};
