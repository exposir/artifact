/**
 * [INPUT]: 依赖 three；依赖 engine/math、engine/gfx；依赖 ./ocean 与 ./meshes 的模拟、网格和渲染工厂。
 * [OUTPUT]: 提供 Ky 场景定义，并重导出 Qf 供其他场景复用。
 * [POS]: 03-boat 的场景装配入口，组合海洋、船体、文字与后处理。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */

import * as THREE from "three";
import { Ct, Fn, K, Si, Ve, bt, kt, ze } from "../../engine/math";
import { Fe, Sn } from "../../engine/gfx";
import { Ra, Ho, _r, dc, Jf, CA, Sy, l0, c0, Zs, Ey, _y, Ty, pc, gv, Ay, u0, Ca, Ry, Cy, Py, Ly, zy, Iy } from "./ocean";
import { Qf, Ny, f0, mc, Fy, ky, Dy, Uy, Hy, yv, By, Oy, PA, LA, Tr, Vy, Gy, zA, Xy, th, eh, qy, Wy, IA, NA, Yy } from "./meshes";
export var nh = 4.15,
  h0 = 5.65,
  p0 = 0.36,
  _s = 10,
  Es = 4,
  bv = 0.12,
  kn = 1.15,
  Li = new THREE.Vector3(0.3, 1.66, -0.1),
  FA = _s * p0 * 0.998,
  d0 = new THREE.Vector3(0.9, 0.26, 0).multiplyScalar(f0),
  kA = new THREE.Vector3(-0.86, 0.05, 0).multiplyScalar(f0),
  Ky = {
    id: "boat",
    title: "Anchor",
    enterWith: "fold",
    hud: { color: "#ffffff", font: "monoMed" },
    beats: [
      { dur: 4, delay: 2.2, hold: 2.5, page: "233" },
      { dur: 6, hold: 3.5, page: "610" },
      { dur: 6, hold: 5, page: "1,597" },
    ],
    notes: [
      "This is how most of us forecast. We look at today, and we assume tomorrow will be about the same. Calm sea, small boat.",
      "Psychologists call it anchoring. The sea is AI progress, and it keeps rising. The chain is exactly as long as it was when we first made up our minds, so it pulls us under.",
      "You cannot make the chain longer fast enough. You can only let go of it.",
    ],
    create(i) {
      let { gfx: t, view: e } = i,
        n = (Q = 0, Lt = 0, yt = 0) => new THREE.Vector3(Q, Lt, yt),
        o = new l0(),
        s = new c0(_s, p0),
        a = ze(77),
        r = t.target({ w: 256, h: 256, wrap: THREE.RepeatWrapping, mips: !0 }),
        l = t.target({ w: 512, h: 512, wrap: THREE.RepeatWrapping, mips: !0 }),
        c = t.target({ w: 1024, h: 384, wrap: THREE.RepeatWrapping, mips: !0 }),
        u = t.target({ w: 512, h: 512, wrap: THREE.RepeatWrapping, mips: !0 }),
        f = t.target({
          w: 1024,
          h: 1024,
          wrap: THREE.RepeatWrapping,
          mips: !0,
          type: THREE.UnsignedByteType,
        });
      ((c.texture.wrapT = THREE.ClampToEdgeWrapping), (f.texture.anisotropy = 4));
      let h = t.target({ samples: 4, depth: !0, count: 2 });
      h.textures[1].format = THREE.RedFormat;
      let d = t.target({ scale: 0.5 }),
        p = t.target({}),
        x = (Q) => ({ value: Q }),
        v = {
          tA: x(r.texture),
          tB: x(l.texture),
          tSky: x(c.texture),
          tCau: x(u.texture),
          tN: x(f.texture),
          uSw0: x(new THREE.Vector4()),
          uSw1: x(new THREE.Vector4()),
          uSw2: x(new THREE.Vector4()),
          uSL: x(nh),
          uTop: x(0.5),
          uOpen: x(0),
          uT: x(0),
          uSun: x(n(-0.15, 0.062, -1).normalize()),
          uSunW: x(n(-0.3, 1, -0.5).normalize()),
          uSunC: x(n(2.4, 1.5, 0.75)),
          uCalm: x(new THREE.Vector4(0, 0, 0.3, 5)),
          uBamp: x(0.6),
          uFoam: x(0.5),
          uLow: x(0),
          uTri: x(Array.from({ length: 48 }, () => n())),
          uBoatS: x(new THREE.Vector4(0, 0, 0, 2.4)),
          uCam: x(n()),
          uF: x(n()),
          uR: x(n()),
          uU: x(n()),
          uTan: x(new THREE.Vector2()),
          uLens: x(1.2),
          uMen: x(0.03),
          tO: x(h.textures[0]),
          tD: x(h.textures[1]),
          tS: x(d.texture),
          uBoatInv: x(new THREE.Matrix4()),
          uDeep: x(0),
          uSwamp: x(0),
          uSplash: x(0),
          uQuiet: x(0),
          uSpray: x(0),
          uRing: x(new THREE.Vector4(Li.x, Li.z, 0, 0)),
          uQ: x(1),
          uSoak: x(0),
          uFlut: x(1),
          uTen: x(0),
          tInk: x(null),
          tPrev: x(null),
          uPrev: x(0),
          uFishC: x(n(0.6, 2.6, -1.2)),
        },
        m = t.pass(Ey, { uW: x(Array.from({ length: 28 }, () => new THREE.Vector4())) }),
        g = t.pass(_y, { uW: x(Array.from({ length: 34 }, () => new THREE.Vector4())) }),
        b = t.pass(Ty),
        y = t.pass(Ry, v),
        S = t.pass(Py, v),
        M = t.pass(Ly, v),
        w = new THREE.RawShaderMaterial({
          vertexShader: zy,
          fragmentShader: Iy,
          glslVersion: THREE.GLSL3,
          uniforms: { tB: v.tB, uFocus: x(0.3) },
          blending: THREE.CustomBlending,
          blendSrc: THREE.OneFactor,
          blendDst: THREE.OneFactor,
          depthTest: !1,
          depthWrite: !1,
          side: THREE.DoubleSide,
        }),
        E = new THREE.Scene(),
        T = new THREE.Camera();
      {
        let Lt = [],
          yt = [];
        for (let _t = 0; _t <= 190; _t++)
          for (let Yt = 0; Yt <= 190; Yt++) Lt.push(-0.16 + (1.32 * Yt) / 190, -0.16 + (1.32 * _t) / 190);
        for (let _t = 0; _t < 190; _t++)
          for (let Yt = 0; Yt < 190; Yt++) {
            let jt = _t * 191 + Yt;
            yt.push(jt, jt + 1, jt + 190 + 1, jt + 1, jt + 190 + 2, jt + 190 + 1);
          }
        let It = new THREE.BufferGeometry();
        (It.setAttribute("position", new THREE.Float32BufferAttribute(Lt, 2)),
          It.setIndex(yt),
          (It.boundingSphere = new THREE.Sphere(n(), 1e6)));
        let St = new THREE.Mesh(It, w);
        ((St.frustumCulled = !1), E.add(St));
      }
      let _ = new THREE.Scene(),
        R = new THREE.PerspectiveCamera(40, 1, 0.12, 120),
        L = new THREE.CanvasTexture(Vy());
      ((L.generateMipmaps = !0),
        (L.minFilter = THREE.LinearMipmapLinearFilter),
        (L.anisotropy = 8),
        (v.tInk.value = L),
        (v.tPrev.value = L));
      let k = new THREE.Mesh(Dy(9), Tr(0, v));
      ((k.matrixAutoUpdate = !1), (k.frustumCulled = !1), _.add(k));
      let P = (Q, Lt, yt) => {
          let It = ze(yt),
            St = new Float32Array(Lt * 4);
          for (let _t = 0; _t < Lt * 4; _t++) St[_t] = It();
          return (Q.setAttribute("aS", new THREE.InstancedBufferAttribute(St, 4)), Q);
        },
        C = new THREE.InstancedMesh(P(Uy(p0, 0.04), _s + 1, 1), Tr(1, v, !0), _s + 1);
      ((C.frustumCulled = !1), _.add(C));
      let A = new THREE.Mesh(Hy(), Tr(1, v));
      ((A.frustumCulled = !1), _.add(A));
      {
        let Q = new THREE.Euler(-0.1, 0.42, -0.5, "YXZ");
        A.rotation.copy(Q);
        let Lt = n(0, 2.34, 0).applyEuler(Q),
          yt = 0.94;
        (A.scale.setScalar(yt), A.position.copy(Li).addScaledVector(Lt, -yt));
      }
      let N = ze(12),
        G = new THREE.Matrix4(),
        B = new THREE.Quaternion(),
        ot = new THREE.Euler(),
        ut = n(),
        lt = n();
      {
        let Q = [yv(3), yv(8)];
        [
          [-3.4, -2.6, 0.9, 0],
          [-4.3, -1.4, 0.55, 1],
          [3.9, -2.8, 1.1, 1],
          [5, -1.2, 0.6, 0],
          [2.7, 1.5, 0.32, 0],
          [-1.9, 2.3, 0.26, 1],
          [0.4, -5.2, 1.4, 0],
          [-6.4, -5.5, 1.8, 1],
          [7.4, -6, 2, 0],
          [-2.2, -1.1, 0.22, 1],
        ].forEach(([Lt, yt, It, St]) => {
          let _t = new THREE.Mesh(Q[St], Tr(2, v));
          (_t.position.set(Lt, -0.12 * It, yt),
            (_t.rotation.y = Lt * 2.1),
            _t.scale.set(It, It * 0.8, It),
            (_t.frustumCulled = !1),
            _.add(_t));
        });
      }
      let Z = 240,
        H = new THREE.InstancedMesh(P(By(9), Z, 4), Tr(3, v, !0), Z);
      {
        let Q = [
          [-3.3, -1.7],
          [-4, -2.2],
          [3.5, -2],
          [4.4, -1.6],
          [2.6, 1.8],
          [-2.1, 2.5],
          [-5.5, -4],
          [6, -5],
          [-1.4, -3.6],
          [5.6, 0.4],
        ];
        for (let Lt = 0; Lt < Z; Lt++) {
          let yt = Q[Lt % Q.length],
            It = Math.sqrt(N()) * 0.75,
            St = N() * Ve;
          (G.compose(
            ut.set(yt[0] + Math.cos(St) * It, -0.05, yt[1] + Math.sin(St) * It * 0.6),
            B.setFromEuler(ot.set(0, N() * Ve, (N() - 0.5) * 0.25)),
            lt.set(0.06 + 0.07 * N(), 0.5 + N() * N() * 1.5, 1),
          ),
            H.setMatrixAt(Lt, G));
        }
      }
      ((H.frustumCulled = !1), _.add(H));
      let Y = 46,
        q = new THREE.InstancedMesh(P(Oy(), Y, 6), Tr(4, v, !0), Y);
      for (let Q = 0; Q < Y; Q++) q.setMatrixAt(Q, G.identity());
      ((q.frustumCulled = !1), _.add(q));
      let st: ReturnType<typeof Yy> = Yy(v),
        ct = i.overlay(),
        V = (Q, Lt) => i.text(Q, { font: "display", color: "#ffffff", ...Lt }),
        ft = V(
          `Your gut expects tomorrow
to look like today.`,
          { x: 120, y: 208, size: 80, leading: 1.2 },
        ),
        nt = V("That is an anchor.", { x: 120, y: 640, size: 82 }),
        Mt = V("Let go.", { x: 120, y: 244, size: 164, valign: "middle" }),
        Et = new i.SelectBox({ handle: 11, line: 3.4, fill: 0.1 });
      ct.add(ft, nt, Mt, Et);
      let at = 99,
        rt = 0,
        U = 0,
        j = !1,
        J = -1,
        Pt = !1,
        $ = 0,
        tt = n(),
        W = new THREE.Quaternion(),
        D = n(),
        z = n(),
        pt = n(),
        ht = new THREE.Quaternion(),
        gt = new THREE.Quaternion(),
        dt = new THREE.Quaternion(),
        Kt = new THREE.Quaternion(),
        Ot = new THREE.Matrix4(),
        Ut = n(),
        O = n(),
        I = n(),
        et = n(),
        Tt = n(),
        vt = n(),
        zt = { x: 0 },
        Ft = n(0, 1, 0),
        wt = n(0, 0, 1),
        mt = 0,
        Dt = 0;
      function it(Q, Lt, yt, It, St) {
        let _t = Math.cos(yt),
          Yt = -Math.sin(yt),
          jt = 1.15,
          le = 0.55,
          ye = o.h(Q + _t * jt, Lt + Yt * jt),
          Jt = o.h(Q - _t * jt, Lt - Yt * jt),
          te = o.h(Q - Yt * le, Lt + _t * le),
          se = o.h(Q + Yt * le, Lt - _t * le);
        It.set(Q, (ye + Jt) * 0.5 + 0.1, Lt);
        let ee = Math.atan2(ye - Jt, 2 * jt) * 0.85,
          me = Math.atan2(te - se, 2 * le) * 0.7;
        return (
          St.setFromEuler(ot.set(me * -1, 0, ee, "YZX")),
          Kt.setFromAxisAngle(Ft, yt),
          St.premultiply(Kt),
          (ye + Jt) * 0.5
        );
      }
      function Rt(Q) {
        let Lt = Q.at(2),
          yt = Lt - kn,
          It = kt(Ct(yt / 0.9)),
          St =
            K(Math.PI, Math.PI * 0.735, Q.k(2, kn + 0.5, 5.2, Fn)) + Math.sin(Q.t * 0.23) * 0.05 * (1 + It),
          _t = -0.72,
          Yt = -0.69,
          jt = 2.15 + Math.sin(Q.t * 0.31) * 0.07,
          le = Math.sin(Q.t * 0.27) * 0.08,
          ye = jt + _t * U,
          Jt = le + Yt * U;
        (it(ye, Jt, St, tt, ht), W.copy(ht), D.copy(d0).applyQuaternion(W).add(tt));
        let te = D.distanceTo(Li),
          se = FA + It * It * 60 + U * 3,
          ee = te - se;
        if (((mt = Ct(ee / 0.9) * (1 - It)), ee > 0)) {
          (et
            .copy(D)
            .sub(Li)
            .multiplyScalar(se / te)
            .add(Li),
            Tt.copy(kA).sub(d0));
          let me = Tt.length(),
            be = Math.atan2(Tt.y, -Tt.x),
            Ae = o.h(tt.x + 1.4, tt.z) * 0.7 + o.sl * 0.3 + 0.16 + 0.62 * mt,
            ln = Ct((Ae - et.y) / me, -0.4, 0.86),
            mn = Math.asin(ln) - be;
          (gt.setFromEuler(
            ot.set(Math.sin(Q.t * 1.3) * 0.05 * mt + Si(Q.t * 2.1) * 0.03 * mt, 0, -mn, "YZX"),
          ),
            Kt.setFromAxisAngle(Ft, St),
            gt.premultiply(Kt));
          let un = kt(Ct(ee / 0.35));
          (W.slerp(gt, un), tt.copy(d0).applyQuaternion(W).negate().add(et), D.copy(et));
        }
        if (yt > 0) {
          let me = Ct((yt - 0.04) / 1.8),
            be = Math.sin(Math.PI * Math.pow(me, 0.66));
          tt.y += be * 2.2;
          let Ae =
            be * 0.75 * Math.cos(me * 2.9) +
            (me >= 1 ? Math.sin((yt - 1.84) * 5) * 0.16 * Math.exp(-(yt - 1.84) * 1.7) : 0);
          (dt.setFromAxisAngle(wt, Ae),
            W.multiply(dt),
            (tt.y += me >= 1 ? -Math.sin((yt - 1.84) * 5.2) * 0.24 * Math.exp(-(yt - 1.84) * 1.9) : 0));
        }
        if (at < 6) {
          let me = Math.max(0, at);
          ((tt.y += -Math.sin(me * 4.6) * 0.34 * Math.exp(-me * 1.4)),
            dt.setFromAxisAngle(wt, Math.sin(me * 3.9 + 0.6) * 0.13 * Math.exp(-me * 1.1)),
            W.multiply(dt),
            at <= 0 && (tt.y += 0));
        }
        (D.copy(d0).applyQuaternion(W).add(tt), Ot.compose(tt, W, ut.setScalar(f0)));
      }
      function xt(Q) {
        let Lt = Q.k(1, 0.1, 3.6, Fn),
          yt = Q.k(1, 1.2, 6, Fn),
          It = ((Ae) => bt.out3(Ae) * kt(Ae * 5))(Q.k(2, kn, kn + 3.6, bt.lin)),
          St = Q.k(2, 0, 1, bt.io3) * (1 - Q.k(2, kn, 2.2, Fn)),
          _t = Q.t,
          Yt = o.sl,
          jt = o.swell(tt.x, tt.z);
        (z.set(0.55 + Math.sin(_t * 0.11) * 0.25, nh + 1 + Math.sin(_t * 0.23) * 0.05, 10.2),
          pt.set(0.15, nh + 1.42, 0));
        let le = 32,
          ye = 1.2;
        (et.set(-1 + Math.sin(_t * 0.16) * 0.1, Yt + K(0.18, 0.06, yt) + Math.sin(_t * 0.5) * 0.015, 7.9),
          Tt.set(-1.15, Yt - K(1.5, 1.62, yt), 0),
          z.lerp(et, Lt),
          pt.lerp(Tt, Lt),
          (le = K(le, 55, Lt)),
          St > 0 &&
            (vt.set((s.p[Es * 3] + s.p[Es * 3 + 3]) * 0.5, (s.p[Es * 3 + 1] + s.p[Es * 3 + 4]) * 0.5, 0),
            et.copy(z).lerp(vt, 0.26),
            (et.y = z.y),
            z.lerp(et, St),
            Tt.copy(pt).lerp(vt, 0.1),
            (Tt.y = z.y - (z.y - pt.y) * 0.74),
            pt.lerp(Tt, St),
            (le -= St * 3)));
        let Jt = Q.at(2) - kn;
        if ((Jt > 0 && (pt.y += Math.max(0, tt.y - Yt) * 0.62 * kt(Ct(Jt / 0.35))), It > 0)) {
          let Ae = Math.sin(_t * 0.13) * 0.5,
            ln = Math.max(0, tt.y - Yt - jt) * 0.55;
          (et.set(
            tt.x - 0.9 + Ae,
            Yt + K(jt, o.swell(tt.x, tt.z + 6.8), 0.35) + 1.65 + ln * 0.5 + Math.sin(_t * 0.19) * 0.25,
            tt.z + 7.3 + Math.sin(_t * 0.09) * 0.4,
          ),
            Tt.set(tt.x - 2.05 + Ae * 0.4, Yt + jt + 1.9 + ln, tt.z));
          {
            let Re = Math.hypot(et.x - tt.x, et.z - tt.z),
              Ne = o.h(et.x, et.z) + 0.95;
            et.y < Ne && (et.y = Ne);
            let Ge = et.y;
            for (let At of [0.2, 0.4, 0.6, 0.78]) {
              let qt = o.h(K(et.x, tt.x, At), K(et.z, tt.z, At)) + 0.3,
                Ht = (qt - (tt.y + 0.25) * At) / (1 - At);
              Ht > Ge && (Ge = Ht);
            }
            ((Dt += (Math.min(Ge - et.y, 5) - Dt) * (Q.dt > 0 ? 1 - Math.exp(-3.5 * Q.dt) : 0)),
              (et.y += Dt));
            let yn = Math.atan2(tt.y + 0.35 - et.y, Re),
              si = yn + 0.1,
              gi = yn + 0.235,
              no = (si + gi) / 2,
              as = (gi - si) / 2,
              Ls = (0.025 + ln * 0.12 - no) / as;
            Ls = Ls / Math.cbrt(1 + Math.abs(Ls) ** 3);
            let X = no + as * Ls;
            Tt.y = et.y + Math.tan(X) * Math.hypot(et.x - Tt.x, et.z - Tt.z);
          }
          (z.lerp(et, It), pt.lerp(Tt, It), (le = K(le, 44, It)));
          let mn = o.h(z.x, z.z) + 0.75,
            un = kt(Ct((It - 0.35) * 2.2));
          z.y < mn && (z.y = K(z.y, mn, un));
        }
        let te = t.aspect,
          se = te < 16 / 9 ? 16 / 9 / te : 1;
        ((R.fov = (2 * Math.atan(Math.tan((le * Math.PI) / 360) * se) * 180) / Math.PI),
          (R.aspect = te),
          (z.x += Q.mouse.x * 0.45),
          (z.y += Q.mouse.y * K(0.22, 0.02, Lt * (1 - It))),
          R.position.copy(z),
          R.up.set(Math.sin(_t * 0.29) * 0.012 + Math.sin(_t * 0.41) * 0.03 * It, 1, 0).normalize(),
          R.lookAt(pt),
          R.updateProjectionMatrix(),
          R.updateMatrixWorld(),
          R.matrixWorldInverse.copy(R.matrixWorld).invert());
        let ee = R.matrixWorld.elements,
          me = Math.tan((R.fov * Math.PI) / 360),
          be = me * te;
        (v.uCam.value.copy(z),
          v.uR.value.set(ee[0], ee[1], ee[2]).multiplyScalar(be),
          v.uU.value.set(ee[4], ee[5], ee[6]).multiplyScalar(me),
          v.uF.value.set(-ee[8], -ee[9], -ee[10]),
          v.uTan.value.set(be, me),
          (v.uLens.value = ye),
          (v.uMen.value = 0.022 + 0.01 * me),
          v.uCalm.value.set(z.x, z.z - 1, K(0.5, K(0.34, 1, It), Math.max(Lt, 0)), 6.5));
      }
      function Wt(Q) {
        let Lt = Q.k(1, 0.6, 5.6, Fn),
          yt = Q.k(2, kn + 0.1, 4.4, Fn);
        o.sl = K(nh, h0, Lt);
        let It = 4.1 * yt;
        o.set(Q.t, K(0.42, K(0.74, 0.95, yt), Lt), K(0.55, K(0.9, 1, yt), Lt), It, rt);
        for (let St = 0; St < 28; St++) m.u.uW.value[St].fromArray(o.ua, St * 4);
        for (let St = 0; St < 34; St++) g.u.uW.value[St].fromArray(o.ub, St * 4);
        (v.uSw0.value.fromArray(o.sw, 0),
          v.uSw1.value.fromArray(o.sw, 4),
          v.uSw2.value.fromArray(o.sw, 8),
          (v.uSL.value = o.sl),
          (v.uTop.value = o.top),
          (v.uT.value = Q.t),
          (v.uOpen.value = Q.k(2, 1.4, 5.8, Fn)),
          (v.uBamp.value = K(K(0.75, 1, Lt), 1.3, yt)));
        {
          let St = v.uOpen.value;
          v.uSunC.value.set(K(1.7, 3.2, St), K(1.22, 1.62, St), K(0.74, 0.62, St));
        }
        ((v.uFoam.value = K(0.28, K(0.5, 0.52, yt), Lt)),
          (v.uLow.value = It * -0.1),
          (v.uQuiet.value = K(0, K(0.5, 0.35, yt), Lt)));
      }
      function Xt(Q) {
        let Lt = s.p,
          yt = Math.exp(-(Q.t % 2.7) * 1.6) * mt,
          It = 0.03 * yt + 0.006 * mt,
          St = ut,
          _t = Ut,
          Yt = O;
        for (let jt = 0; jt < _s; jt++) {
          let le = jt * 3,
            ye = (be) =>
              Math.sin(((Math.PI * be) / _s) * 3) * Math.sin(Q.t * 46 + be) * It +
              Math.sin((Math.PI * be) / _s) * Math.sin(Q.t * 31) * It * 0.6,
            Jt = ye(jt),
            te = ye(jt + 1);
          (vt.set(Lt[le], Lt[le + 1], Lt[le + 2]),
            lt.set(Lt[le + 3], Lt[le + 4], Lt[le + 5]),
            (vt.x += Jt),
            (vt.z += Jt * 0.5),
            (lt.x += te),
            (lt.z += te * 0.5),
            St.copy(lt).sub(vt).normalize(),
            Yt.set(0, 0, 1),
            Math.abs(St.z) > 0.9 && Yt.set(1, 0, 0),
            _t.copy(Yt).cross(St).normalize(),
            Yt.copy(St).cross(_t));
          let se =
              ((jt % 2 ? 1 : 0) * Math.PI) / 2 +
              0.55 +
              Math.sin(jt * 2.3) * 0.09 +
              Math.sin(Q.t * 1.1 + jt) * 0.03,
            ee = Math.cos(se),
            me = Math.sin(se);
          (I.copy(_t).multiplyScalar(ee).addScaledVector(Yt, me),
            Yt.multiplyScalar(ee).addScaledVector(_t, -me),
            G.makeBasis(St, I, Yt),
            G.setPosition((vt.x + lt.x) / 2, (vt.y + lt.y) / 2, (vt.z + lt.z) / 2),
            jt === Es && j && G.makeScale(0, 0, 0),
            C.setMatrixAt(jt, G));
        }
        (G.makeScale(0, 0, 0), C.setMatrixAt(_s, G), (C.instanceMatrix.needsUpdate = !0));
      }
      function Vt(Q, Lt) {
        let yt = Q.at(2);
        (yt > 0 ? ((rt += Lt), (U += Lt * 4.6 * kt(Ct((yt - kn - 0.4) / 3)))) : ((rt = 0), (U = 0)),
          yt < 6 && Q.beat < 2 && (U *= Math.exp(-Lt * 3.5)),
          Wt(Q),
          Rt(Q));
        let It = yt >= kn;
        (It !== j && ((j = It), (s.cut = j ? Es : -1), j && Lt > 0 && s.whip(a)),
          s.step(Lt, [D.x, D.y, D.z], [Li.x, Li.y, Li.z], o.sl + o.swell(tt.x, tt.z)));
      }
      return {
        init() {
          (b.render(f),
            m.render(r),
            g.render(l),
            t.draw(E, T, u, { color: 0, alpha: 0 }),
            y.render(c),
            t.draw(_, R, h, { color: 0, alpha: 0 }),
            S.render(d),
            M.render(p),
            t.draw(st.scene, R, p, { clear: !1 }));
        },
        enter(Q) {
          ((j = !1),
            (s.cut = -1),
            (rt = 0),
            (U = 0),
            (Dt = 0),
            (at = Q.beat > 0 || Q.p[0] > 0 ? 99 : -1),
            (J = -1),
            (o.sl = nh),
            Wt(Q),
            Rt(Q));
          let Lt = [D.x, D.y, D.z];
          if ((s.lay(Lt, [Li.x, Li.y, Li.z]), Q.p[2] >= 1)) {
            ((rt = 14), (U = 40), (j = !0), (s.cut = Es), Wt(Q), Rt(Q));
            for (let yt = 0; yt <= Es; yt++) {
              let It = yt * 3;
              ((s.p[It] = s.q[It] = D.x),
                (s.p[It + 1] = s.q[It + 1] = D.y - yt * p0),
                (s.p[It + 2] = s.q[It + 2] = D.z));
            }
            for (let yt = Es + 1; yt <= _s; yt++) {
              let It = yt * 3;
              ((s.p[It] = s.q[It] = Li.x + (_s - yt) * 0.2),
                (s.p[It + 1] = s.q[It + 1] = 0.1),
                (s.p[It + 2] = s.q[It + 2] = Li.z));
            }
          }
          for (let yt = 0; yt < 90; yt++) s.step(1 / 60, [D.x, D.y, D.z], [Li.x, Li.y, Li.z], o.sl);
        },
        update(Q) {
          Q.enter < 0.94
            ? (at = -1)
            : at < 0
              ? ((at = 0), Q.dt > 0 && i.sfx("wave", { gain: 0.7, pitch: 1.3 }))
              : at < 90 && (at += Q.dt);
          let Lt = Q.at(2),
            yt = $;
          (Vt(Q, Q.dt),
            xt(Q),
            Xt(Q),
            k.matrix.copy(Ot),
            k.matrixWorld.copy(Ot),
            v.uBoatInv.value.copy(Ot).invert());
          for (let se = 0; se < 14; se++)
            for (let ee = 0; ee < 3; ee++) v.uTri.value[se * 3 + ee].set(...ky[se][ee]).applyMatrix4(Ot);
          let It = at >= 0;
          ((k.visible = C.visible = It),
            v.uBoatS.value.set(tt.x, tt.y + 0.6, tt.z, It ? 2.5 : 0),
            It || v.uBoatInv.value.setPosition(0, 99, 0));
          let St = Q.k(1, 0.6, 5.6, Fn),
            _t = Q.k(2, kn, kn + 1.2, kt);
          ((v.uSwamp.value = St * (1 - _t)),
            (v.uSoak.value = K(0.1, 0.62, Q.k(1, 2, 6)) * (1 - 0.55 * Q.k(2, 2.4, 6))),
            (v.uTen.value = mt),
            (v.uFlut.value = 1 + _t * 0.8),
            v.uFishC.value.set(-0.6 + Math.sin(Q.t * 0.05) * 1, 3.05 + Math.sin(Q.t * 0.07) * 0.35, -0.9),
            (v.uDeep.value = Q.k(2, kn + 0.2, kn + 2, kt)));
          let Yt = at < 0 ? 0 : at;
          ((v.uSplash.value = Math.max(at < 0 ? 0 : Math.exp(-Yt * 0.9), St * 0.75 * (1 - _t), _t * 0.55)),
            (v.uRing.value.z = Yt * 1.9),
            (v.uRing.value.w = at < 0 ? 0 : 0.55 * Math.exp(-Yt * 0.7)),
            (v.uSpray.value = Q.k(2, 2.6, 4.6, kt)),
            (v.uPrev.value = i.snapshots.tower ? 0.09 : 0),
            i.snapshots.tower && (v.tPrev.value = i.snapshots.tower.texture));
          let jt = Lt - kn,
            le = o.sl + o.swell(tt.x, tt.z);
          for (let se of ["land", "breach", "fall", "bow", "wash"]) st[se].u.uSea.value = le;
          ((st.land.u.uTau.value = at < 0 ? -1 : Yt),
            st.land.u.uP.value.set(2.15, o.sl + 0.05, 0),
            (st.land.u.uPow.value = 1.35),
            (st.land.u.uWide.value = 1.7),
            (st.breach.u.uTau.value = Lt > kn ? jt - 0.22 : -1),
            st.breach.u.uP.value.set(1.9, h0 + 0.05, 0.1),
            (st.breach.u.uPow.value = 3.1),
            (st.breach.u.uWide.value = 1.35),
            (st.fall.u.uTau.value = Lt > kn ? jt - 1.76 : -1),
            jt < 1.9 && st.fall.u.uP.value.set(tt.x, le + 0.1, tt.z),
            (st.fall.u.uPow.value = 1.7),
            (st.fall.u.uWide.value = 1.7),
            vt.set(0.98, 0.05, 0).applyMatrix4(Ot));
          let ye = Q.k(2, 3, 5, kt);
          (st.bow.u.uP.value.set(vt.x, Math.max(vt.y, le) + 0.02, vt.z),
            st.bow.u.uDir.value.set(1.6, 0.1, 1.5),
            (st.bow.u.uPow.value = 0.62),
            (st.bow.u.uGain.value = ye * (0.45 + 0.55 * Ct(0.5 + Math.sin(Q.t * 0.9)))),
            (st.bow.mesh.visible = ye > 0.01),
            (st.bow.u.uWide.value = 0.9));
          let Jt = Q.k(1, 3.4, 5.6, kt) * (1 - Q.k(2, kn, kn + 0.3));
          (st.wash.u.uP.value.set(tt.x - 0.2, o.sl + 0.02, tt.z),
            (st.wash.u.uPow.value = 0.5),
            (st.wash.u.uWide.value = 2.2),
            (st.wash.u.uGain.value = Jt * (0.25 + 0.75 * Ct(0.3 + Math.sin(Q.t * 1.9) * 0.9))),
            (st.wash.mesh.visible = Jt > 0.01),
            (st.bub.u.uTau.value = Lt > kn ? jt + 0.02 : -1),
            st.bub.u.uP.value.set(1.3, h0 - 0.9, 0),
            (st.bub.u.uPow.value = 2.6),
            (st.bub.u.uWide.value = h0 - 0.02),
            st.leak.u.uP.value.set(vt.x, vt.y, vt.z),
            (st.leak.u.uPow.value = 0.5),
            (st.leak.u.uWide.value = o.sl),
            (st.leak.u.uGain.value = St * (1 - _t)),
            (st.leak.mesh.visible = St * (1 - _t) > 0.02),
            ft.show(Q.k(0, 1, 3.2, bt.lin), { style: "rise", by: "word", q: Q.k(1, 0, 1.1, bt.lin) }),
            nt.show(Q.k(1, 2.6, 4.2, bt.lin), {
              style: "rise",
              by: "word",
              q: Q.k(2, kn, kn + 0.42, bt.lin),
            }),
            Mt.show(Q.k(2, 3.2, 4.9, bt.lin), { style: "rise", by: "word", stagger: 0.35 }));
          let te = Q.k(2, bv, bv + 0.34, bt.lin);
          if (te > 0 && Lt < kn) {
            let se = Es * 3,
              ee = [];
            for (let be = 0; be < 2; be++)
              for (let Ae of [-0.13, 0.13])
                for (let ln of [-0.06, 0.06])
                  ee.push(n(s.p[se + be * 3] + Ae, s.p[se + be * 3 + 1] + ln, s.p[se + be * 3 + 2]));
            let me = i.rectOf(ee, R, e);
            Et.set(me.x - 16, me.y - 16, me.w + 32, me.h + 32).appear(te);
          } else Et.alpha(0);
          if (Q.dt > 0 && Q.dir >= 0) {
            let se = (me, be, Ae) => {
              Q.beat === 2 && $ < me && Lt >= me && i.sfx(be, Ae);
            };
            (se(bv, "select", { gain: 0.8 }),
              se(kn, "delete", { gain: 1 }),
              se(kn + 0.04, "snap", { gain: 1 }),
              se(kn + 0.34, "wave", { gain: 1 }),
              se(kn + 0.3, "boom", { gain: 0.8 }),
              se(kn + 1.8, "wave", { gain: 0.7, pitch: 0.85 }));
            let ee = Math.floor(Q.t / 2.7);
            (mt > 0.25 &&
              ee !== J &&
              ((J = ee), i.sfx("creak", { gain: 0.35 + 0.5 * mt, pitch: 0.85 + 0.3 * ((ee * 0.37) % 1) })),
              i.audio.param("water", Ct(0.35 + 0.35 * St + 0.2 * _t)),
              i.audio.param("tension", mt),
              i.audio.param("wind", 0.25 + 0.5 * _t));
          }
          $ = Lt;
        },
        render(Q, Lt) {
          let yt = t.r;
          ((v.uQ.value = K(0.75, 1, Ct((Lt.q - 0.58) / 0.42))),
            m.render(r),
            g.render(l),
            (v.uT.value = Lt.t),
            t.draw(E, T, u, { color: 0, alpha: 0 }),
            y.render(c),
            t.draw(_, R, h, { color: 0, alpha: 0 }),
            (S.u.uTime.value = Lt.t),
            S.render(d),
            M.render(p),
            t.draw(st.scene, R, p, { clear: !1 }));
          let It = v.uOpen.value,
            St = Lt.k(1, 0.1, 3.6, Fn) * (1 - It);
          (t.post(p, Q, {
            exposure: K(1.15, 1.2, St),
            bloom: K(0.28, 0.36, It),
            threshold: 1.25,
            radius: 0.9,
            tone: "agx",
            contrast: K(1.28, 1.36, It),
            saturation: K(1.22, 1.28, It),
            vignette: 0.34,
            grain: 0.03,
            halation: 0.5,
            ca: 0.004,
            lift: [0.004, 0.012, 0.018],
            gain: [1.02, 1, 0.985],
            time: Lt.t,
          }),
            ct.render(Q));
        },
        anchor(Q) {
          let Lt = R;
          (lt.set(-1.04, 0.4, 0).applyMatrix4(Ot).project(Lt),
            vt.set(1.04, 0.4, 0).applyMatrix4(Ot).project(Lt),
            ut.set(0, 0.33, 0).applyMatrix4(Ot).project(Lt));
          let [yt, It] = e.fromClip(ut.x, ut.y),
            [St, _t] = e.fromClip(lt.x, lt.y),
            [Yt, jt] = e.fromClip(vt.x, vt.y);
          return {
            x: yt,
            y: It,
            size: Math.hypot(Yt - St, jt - _t) * 0.97,
            angle: Math.atan2(_t - jt, St - Yt),
          };
        },
      };
    },
  };
export { Qf };
