/**
 * [INPUT]: 依赖 three；依赖 engine/math、engine/gfx、engine/fonts；依赖 ./geometry、./shaders、./landmarks、./world、./timeline 的几何、材质与时间轴数据。
 * [OUTPUT]: 提供 X5 场景定义。
 * [POS]: 06-dominoes 的场景装配入口，组合几何、时间轴、渲染与交互。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */

import * as THREE from "three";
import { Ct, K, Si, bt, kt, ze } from "../../engine/math";
import { Fe } from "../../engine/gfx";
import { Ln } from "../../engine/fonts";
import { Qf } from "../03-boat";
import { ah, Bo, _0, lh, As, jA, ch, y5, T0, uh, $A, b5, w5, ZA, JA, QA, M5, Cr, bc, kv, rh, S5, A0, La } from "./geometry";
import { Dv, tR, E5, fh, Uv, _5, T5, A5, R5, C5, P5, L5, z5, Hv, I5, N5, F5, k5, D5, U5, H5, nR, Wn, Qe, Rs, Pr, Ro, hh, B5, O5, za, iR, oR } from "./shaders";
import { V5 } from "./landmarks";
import { G5, q5, W5 } from "./world";
import { sR, rR, Na, dh } from "./timeline";
export var X5 = {
    id: "dominoes",
    title: "Thirty steps",
    enterWith: "flaps",
    hud: { color: (i) => (i.p[1] > 0.52 ? "#2b241c" : "#ffffff"), font: "monoMed", alpha: 0.85 },
    beats: [
      { dur: 4, hold: 3, delay: 1.4, page: "433,494,437" },
      { dur: 14, hold: 4, page: "1,134,903,170" },
      { dur: 5, hold: 1.2, page: "7,778,742,049" },
    ],
    notes: [
      "Here is why people who study this expect it to be sudden. Suppose each AI can build the next one, and the next one is only one and a half times better. That does not sound like much.",
      "A real domino can knock over one that is one and a half times its size. The first is a centimetre tall. Ten steps later it is thirty-eight centimetres. Twenty steps, twenty-two metres. Step thirty is 1.28 kilometres, taller than any building on Earth.",
      "Nothing changed between the steps. Same push, same ratio, thirty times.",
    ],
    create(i) {
      let { gfx: t, view: e } = i,
        n = t.r,
        o = t.target({ samples: 4, depthTexture: !0 }),
        s = t.target({ scale: 0.5, type: THREE.UnsignedByteType }),
        a = t.target({ scale: 0.5, type: THREE.UnsignedByteType }),
        r = t.target({ scale: 0.5 }),
        l = t.target({}),
        c = t.target({ scale: 0.5 }),
        u = t.target({}),
        f = 2048,
        h = new THREE.WebGLRenderTarget(f, f, {
          type: THREE.FloatType,
          format: THREE.RedFormat,
          minFilter: THREE.NearestFilter,
          magFilter: THREE.NearestFilter,
          generateMipmaps: !1,
        });
      ((h.depthTexture = new THREE.DepthTexture(f, f, THREE.UnsignedIntType)),
        (h.depthTexture.compareFunction = THREE.LessEqualCompare),
        (h.depthTexture.minFilter = h.depthTexture.magFilter = THREE.LinearFilter));
      let d = new THREE.Scene(),
        p = new THREE.Group(),
        x = new THREE.PerspectiveCamera(36, 1, 0.035, 1500),
        v = new THREE.OrthographicCamera();
      (d.add(p), x.layers.enableAll(), v.layers.set(1), x.position.set(0, 5, 20), x.updateMatrixWorld());
      let m: Record<string, any> = {
        uFa: 0,
        uFr: 0,
        uS: 1,
        uFog: 0.01,
        uGob: 0,
        uT: 0,
        uPx: 1,
        uOut: 0,
        uSkyT: 0,
        uL: new THREE.Vector3(),
        uSun: new THREE.Vector3(),
        uSky: new THREE.Vector3(),
        uBounce: new THREE.Vector3(),
        tSh: h.depthTexture,
        tShZ: h.texture,
        uShM: new THREE.Matrix4(),
        uShP: new THREE.Vector4(),
      };
      for (let Q in m) m[Q] = { value: m[Q] };
      let g = (
          Q: string,
          Lt: Record<string, any> = {},
          yt: Record<string, any> = {},
          It: THREE.Side = THREE.FrontSide,
        ) =>
          new THREE.ShaderMaterial({
            vertexShader: E5,
            fragmentShader: Q,
            glslVersion: THREE.GLSL3,
            uniforms: { ...m, ...yt },
            defines: Lt,
            side: It,
          }),
        b = (Q) => (Q.layers.enable(1), Q),
        y = new THREE.ShaderMaterial({
          vertexShader: z5,
          fragmentShader: L5,
          glslVersion: THREE.GLSL3,
          side: THREE.DoubleSide,
        }),
        S = [],
        M,
        w,
        E,
        T,
        _,
        R,
        L,
        k,
        P,
        C,
        A,
        N = new Float64Array(As),
        G = new THREE.Matrix4(),
        B = new THREE.Quaternion(),
        ot = new THREE.Quaternion(),
        ut = new THREE.Vector3(0, 1, 0),
        lt = new THREE.Vector3(0, 0, 1),
        Z = new THREE.Vector3(),
        H = new THREE.Vector3(),
        Y = new Float64Array(8),
        q = new THREE.Vector3(),
        st = new THREE.Vector3(),
        ct = new THREE.Vector3(),
        V = new THREE.Vector3(),
        ft = (() => {
          let Q = ze(21);
          return Array.from({ length: As }, (Lt, yt) =>
            yt === 0 || yt === 29 ? [0, 0] : [(Q() - 0.5) * 0.05, (Q() - 0.5) * 0.05],
          );
        })(),
        nt = i.overlay(),
        Mt = "#2a221a",
        Et = i.text(
          `Say each AI builds
a successor
1.5 times better.`,
          { x: 118, y: 104, size: 76, font: "display", color: Mt, leading: 1.2 },
        ),
        at = ([
          [1, "1 cm", 0],
          [10, "38 cm", 9],
          [20, "22 m", 19],
          [30, "1.3 km", 29],
        ] as [number, string, number][]).map(([Q, Lt, yt]) => ({
          k: yt,
          a: i.text(String(Q), { x: 118, y: 96, size: 236, font: "display", color: Mt, leading: 1 }),
          b: i.text(Lt, { x: 128, y: 336, size: 72, font: "display", color: Mt, leading: 1 }),
        })),
        rt = i.text("Thirty steps.", { x: 118, y: 130, size: 98, font: "display", color: Mt }),
        U = new i.SelectBox({ handle: 10, line: 2.8 });
      (nt.add(Et, rt, U), at.forEach((Q) => nt.add(Q.a, Q.b)));
      let j = {
          uL: m.uL,
          uOut: m.uOut,
          uSkyT: m.uSkyT,
          uR: { value: new THREE.Vector3() },
          uU: { value: new THREE.Vector3() },
          uF: { value: new THREE.Vector3() },
          uCl: { value: 0 },
        },
        J = new THREE.BufferGeometry();
      J.setAttribute(
        "position",
        new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3),
      );
      let Pt = new THREE.Mesh(
        J,
        new THREE.ShaderMaterial({
          vertexShader: P5,
          fragmentShader: C5,
          glslVersion: THREE.GLSL3,
          uniforms: j,
          depthWrite: !1,
        }),
      );
      ((Pt.frustumCulled = !1), (Pt.renderOrder = 1e3), d.add(Pt));
      let $ = { value: new THREE.Vector2(x.near, x.far) },
        tt = t.pass(I5, { tD: o.depthTexture, uNF: $, uTan: new THREE.Vector2(), uRad: 0.3, uFull: 120 }),
        W = t.pass(N5, { tA: s.texture, tD: o.depthTexture, uNF: $ }),
        D = t.pass(F5, {
          tA: o.texture,
          tD: o.depthTexture,
          tO: a.texture,
          tU: r.texture,
          uNF: $,
          uFoc: 4,
          uAp: 0.02,
          uMaxC: 0.02,
          uAoK: 1,
        }),
        z = t.pass(k5, { tA: l.texture, uMaxC: 0.02 }),
        pt = t.pass(D5, { tA: l.texture, tB: c.texture }),
        ht = t.pass(
          Fe +
            "void main(){ vec2 p=vUv*8.; vec2 w=vec2(8.); float s=0.,a=.5,f=1.; for(int i=0;i<5;i++){ vec2 q=p*f; vec2 m=w*f; vec2 ii=floor(q),ff=fract(q); ff=ff*ff*(3.-2.*ff); float v=mix(mix(hash12(mod(ii,m)+float(i)*19.),hash12(mod(ii+vec2(1,0),m)+float(i)*19.),ff.x),mix(hash12(mod(ii+vec2(0,1),m)+float(i)*19.),hash12(mod(ii+vec2(1,1),m)+float(i)*19.),ff.x),ff.y); s+=a*v; a*=.52; f*=2.; } o=vec4(s); }",
        ),
        gt = 0,
        dt = 0,
        Kt = 0,
        Ot = 0,
        Ut = 0,
        O = 0,
        I = 1,
        et = 0,
        Tt = 1,
        vt = 0,
        zt = { v: 0 },
        Ft = Array.from({ length: 8 }, () => new THREE.Vector3());
      function wt() {
        let Q = document.createElement("canvas"),
          Lt = 384;
        ((Q.width = Lt * 6), (Q.height = Lt * 5));
        let yt = Q.getContext("2d");
        ((yt.fillStyle = "#000"),
          yt.fillRect(0, 0, Q.width, Q.height),
          (yt.fillStyle = "#fff"),
          (yt.textAlign = "center"),
          (yt.textBaseline = "alphabetic"),
          (yt.font = Ln("display", Lt * 0.52)));
        for (let _t = 0; _t < 30; _t++)
          yt.fillText(String(_t + 1), ((_t % 6) + 0.5) * Lt, (Math.floor(_t / 6) + 0.5) * Lt + Lt * 0.19);
        ((P = new THREE.CanvasTexture(Q)),
          (P.flipY = !1),
          (P.anisotropy = 8),
          (P.generateMipmaps = !0),
          (P.minFilter = THREE.LinearMipmapLinearFilter));
        let It = document.createElement("canvas");
        It.width = It.height = 1536;
        let St = It.getContext("2d");
        ((St.fillStyle = "#000"),
          St.fillRect(0, 0, 1536, 1536),
          (St.fillStyle = "#fff"),
          (St.textAlign = "center"),
          (St.font = Ln("display", 1536 * 0.52)),
          St.fillText("30", 768, 768 + 1536 * 0.19),
          (C = new THREE.CanvasTexture(It)),
          (C.anisotropy = 8),
          (C.generateMipmaps = !0),
          (C.minFilter = THREE.LinearMipmapLinearFilter));
      }
      function mt() {
        let Q = ze(31),
          Lt = new THREE.InstancedBufferGeometry();
        (Lt.setAttribute(
          "position",
          new THREE.BufferAttribute(
            new Float32Array([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0]),
            3,
          ),
        ),
          Lt.setIndex([0, 1, 2, 0, 2, 3]));
        let yt = [],
          It = [],
          St = (jt, le) => {
            (yt.push(jt, le, 0, 0), It.push(Q(), Q(), Q(), Q()));
          };
        for (let jt = 0; jt < 46; jt++) St(3, 0);
        for (let jt = 1; jt < 30; jt++) for (let le = 0; le < 24; le++) St(0, jt);
        for (let jt = 0; jt < 150; jt++) St(1, 0);
        for (let jt = 0; jt < 150; jt++) St(4, 0);
        for (let jt = 0; jt < 120; jt++) St(5, 0);
        for (let jt = 0; jt < 90; jt++) St(2, 1);
        (Lt.setAttribute("iA", new THREE.InstancedBufferAttribute(new Float32Array(yt), 4)),
          Lt.setAttribute("iB2", new THREE.InstancedBufferAttribute(new Float32Array(It), 4)),
          (Lt.instanceCount = yt.length / 4));
        let _t = new Float32Array(32);
        for (let jt = 0; jt < 32; jt++) _t[jt] = jt < 30 ? La(jt) : 1e6;
        let Yt = new THREE.ShaderMaterial({
          vertexShader: U5,
          fragmentShader: H5,
          glslVersion: THREE.GLSL3,
          transparent: !0,
          depthTest: !1,
          depthWrite: !1,
          side: THREE.DoubleSide,
          blending: THREE.CustomBlending,
          blendSrc: THREE.OneFactor,
          blendDst: THREE.OneMinusSrcAlphaFactor,
          blendSrcAlpha: THREE.OneFactor,
          blendDstAlpha: THREE.OneMinusSrcAlphaFactor,
          uniforms: {
            uL: m.uL,
            uOut: m.uOut,
            uSkyT: m.uSkyT,
            uTm: { value: 0 },
            uKc: { value: 0 },
            uAmb: { value: 0 },
            uFocD: { value: 4 },
            uApD: { value: 0 },
            uAsp: { value: new THREE.Vector2(1, 1) },
            uTimes: { value: _t },
            uFall: { value: 0 },
            uCamR: { value: new THREE.Vector3() },
            uCamU: { value: new THREE.Vector3() },
            tD: { value: o.depthTexture },
            tN: { value: null },
            uR2: { value: new THREE.Vector2() },
            uLv: { value: new THREE.Vector3() },
            uSunP: { value: new THREE.Vector3(0.98, 0.7, 0.42) },
            uAmbP: { value: new THREE.Vector3(0.26, 0.235, 0.23) },
            uSoft: { value: 0.08 },
            uNF: $,
          },
        });
        ((R = new THREE.Mesh(Lt, Yt)), (R.frustumCulled = !1), (L = new THREE.Scene()), L.add(R));
      }
      function Dt() {
        let Q = new THREE.InstancedBufferGeometry();
        Q.setAttribute(
          "position",
          new THREE.BufferAttribute(
            new Float32Array([
              0, 0, -0.22, 0, 0, 0.2, 1, 0, -0.02, 0, 0, -0.22, -1, 0, -0.02, 0, 0, 0.2, 0, 0, -0.42, 0.1, 0,
              0, -0.1, 0, 0,
            ]),
            3,
          ),
        );
        let Lt = 70;
        ((Q.instanceCount = Lt),
          (k = new THREE.Mesh(
            Q,
            new THREE.ShaderMaterial({
              glslVersion: THREE.GLSL3,
              side: THREE.DoubleSide,
              uniforms: {
                uT: m.uT,
                uP: { value: new Float32Array(Lt * 4) },
                uD: { value: new Float32Array(Lt * 4) },
              },
              vertexShader: `uniform float uT; uniform vec4 uP[${Lt}],uD[${Lt}]; void main(){ vec4 p=uP[gl_InstanceID], d=uD[gl_InstanceID]; vec3 q=position; float f=sin(uT*(9.+3.*fract(d.w*7.))+d.w*40.)*(.35+.45*step(.35,sin(uT*.7+d.w*30.))); q.y=abs(q.x)*f; q.x*=cos(f*.8); float c=cos(d.x),s=sin(d.x); q=vec3(q.x*c+q.z*s,q.y,-q.x*s+q.z*c); gl_Position=p.w<=0.?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*vec4(p.xyz+q*p.w,1.); }`,
              fragmentShader: "layout(location=0) out vec4 o; void main(){ o=vec4(.10,.085,.08,1.); }",
            }),
          )),
          (k.frustumCulled = !1),
          d.add(k),
          (k.userData = (() => {
            let yt = ze(77);
            return Array.from({ length: Lt }, () => [yt(), yt(), yt(), yt()]);
          })()));
      }
      function it(Q) {
        let Lt = gt,
          yt = I;
        sR(Lt, Y);
        let [It, St, _t, Yt, jt, le, ye] = Y,
          Jt = Q.k(0, -0.5, 4, bt.out3),
          te = 1 - kt(dt / 2.2);
        ((It += te * ((1 - Jt) * -0.35 + 0.05 * Math.sin(Q.t * 0.13))),
          (_t += te * ((1 - Jt) * 0.55 + 0.06 * Math.sin(Q.t * 0.17))),
          (St += te * (0.22 * (1 - Jt) + 0.025 * Math.sin(Q.t * 0.21))));
        let se = kt((dt - Na) / 2);
        ((It += se * 0.05 * Math.sin(Q.t * 0.11)),
          (_t += se * 0.07 * Math.sin(Q.t * 0.083 + 1)),
          (St += se * 0.008 * Math.sin(Q.t * 0.19)));
        let ee = 0;
        if (O > 0) {
          let Re = Q.p[2] * 5,
            Ne = bt.io3(Re / 4.6),
            Ge = 1.375,
            yn = Math.sin(N[29]),
            si = Math.cos(N[29]);
          ((It = K(It, Ge + 0.72, Ne)), (St = K(St, 0.1, Ne)), (_t = K(_t, 0, bt.io3(Re / 4.3))));
          let gi = K(0.4, 0.51, kt((Re - 2.5) / 2.5)),
            no = bt.io3((Re - 1.1) / 3.3);
          ((Yt = K(Yt, Ge + gi * yn, no)),
            (jt = K(jt, gi * si, no)),
            (le = K(le, 0, no)),
            (ye = K(ye, 69, bt.io3((Re - 0.6) / 3.6))),
            (ee = 1));
        }
        ((x.aspect = t.aspect),
          (x.fov = t.aspect < 1.77 ? ye * K(1, 1.16, Ct((1.777 - t.aspect) / 0.44)) : ye),
          x.updateProjectionMatrix(),
          q.set(Yt, jt, le),
          Z.set(It, St, _t).sub(q));
        let me = Q.mouse.x * -0.05 * (1 - ee * 0.5),
          be = Q.mouse.y * -0.03 * (1 - ee * 0.5);
        if (
          (Z.applyAxisAngle(ut, me),
          (Z.y += be * Z.length()),
          Z.add(q),
          (Z.y = Math.max(Z.y, 0.05)),
          x.position.copy(Z),
          x.up.set(0, 1, 0),
          x.lookAt(q),
          O > 0)
        ) {
          let Re = Q.p[2] * 5;
          x.rotateY(0.2 * kt((Re - 0.4) / 1.5) * (1 - kt((Re - 2.7) / 1.4)));
        }
        let Ae = 0,
          ln = 0,
          mn = 0;
        for (let Re = 1; Re < As; Re++) {
          let Ne = dt - La(Re);
          if (Ne < 0 || Ne > 2.4) continue;
          let Ge = 35e-5 * Math.pow(1.155, Re) * Math.exp(-Ne * K(13, 2.6, Re / 29));
          ((Ae += Ge * Si(Ne * 23 + Re * 9)),
            (ln += Ge * Si(Ne * 27 + Re * 5 + 40)),
            (mn += Ge * Si(Ne * 17 + Re * 3 + 80)));
        }
        let un = se * 7e-4 + (O > 0 ? 0.006 * bt.in3(Ct(O * 1.1)) * (1 - 0.8 * kt((Q.p[2] - 0.9) / 0.1)) : 0);
        ((Ae += un * Si(Q.t * 11)),
          (ln += un * Si(Q.t * 13 + 30)),
          (mn += un * 0.7 * Si(Q.t * 9 + 60)),
          x.rotateX(ln),
          x.rotateY(Ae),
          x.rotateZ(mn),
          x.updateMatrixWorld());
      }
      function Rt(Q) {
        (Q.p[1] >= 1 ? (Kt += Q.dt) : (Kt = 0), (dt = Q.at(1) + Kt), (Ut = Math.min(29, A0(dt))));
        {
          let te = 29 - (A0(Math.max(dt, 0)) + 0.25 * kt(dt / 2)),
            se = 1.5,
            ee = (te + Math.sqrt(te * te + se * se)) / 2;
          ((gt = 29 - (te > 8 ? te : K(ee, te, kt((te - 5) / 3)))),
            dt > Na && (gt = K(gt, 29, kt((dt - Na) / 2.6))),
            (gt = Ct(gt, 0, 29)));
        }
        let Lt = Math.max(0, dt - Na),
          yt = dt > Na ? kt(Lt / 0.5) : 0;
        ((zt.v =
          yt *
          (1 +
            0.95 * Math.exp(-Lt * 0.5) * Math.sin(Lt * 3.1) +
            0.34 * Math.sin(Q.t * 0.9) +
            0.22 * Math.sin(Q.t * 1.63 + 1) +
            0.08 * Math.sin(Q.t * 4.1)) *
          dh),
          zt.v < 0 && (zt.v = 0));
        let It = Q.p[2],
          St = 0;
        (It > 0 &&
          (St =
            It < 0.86
              ? 0.88 * Math.pow(It / 0.86, 3.3)
              : 0.88 + 0.12 * (1 - Math.pow(1 - (It - 0.86) / 0.14, 3))),
          (O = St));
        let _t = It >= 1 ? 1 - Math.exp(-Math.max(0, Q.since(2) - 5) / 26) : 0,
          Yt = K(zt.v, 63.5 * dh, St) + _t * 2.2 * dh + (It >= 1 ? Q.exit * 5 * dh : 0);
        (M5(Ut, Yt, N),
          (I = b5(gt)),
          p.scale.setScalar(1 / I),
          (m.uS.value = I),
          (m.uT.value = Q.t),
          (m.uSkyT.value = Q.t + dt * 0.6));
        for (let te = 0; te < As; te++) {
          let se = Math.exp(lh * (te - gt));
          (se > 260 || se < 0.0015
            ? G.makeScale(0, 0, 0)
            : (B.setFromAxisAngle(ut, ft[te][0]),
              ot.setFromAxisAngle(lt, -N[te]),
              G.compose(Z.set(uh * se, 0, ft[te][1] * se * 0.6), B.multiply(ot), H.setScalar(se))),
            _.setMatrixAt(te, G));
        }
        ((_.instanceMatrix.needsUpdate = !0),
          S.forEach((te) => (te.m.visible = I > te.min * 0 + (te.min > 1 ? te.min * 0.04 : 0) && I < te.max)),
          (M.visible = I > 0.35),
          (w[0].visible = I > 0.12 && I < 120),
          (w[1].visible = I > 1),
          (E.visible = I > 1.2));
        let jt = kt((gt - 25) / 4),
          le = K(-0.855, 0.98, kt((gt - 15.5) / 12));
        ((m.uFa.value = kt(O * 1.1)),
          (m.uFr.value = Math.floor(Q.t * 60) % 64),
          m.uL.value.set(-Math.cos(le) * 0.914, K(0.44, 0.4, jt), Math.sin(le) * 0.914).normalize());
        let ye = kt((gt - 9) / 6);
        ((m.uOut.value = ye),
          (m.uGob.value = 0.72 * (1 - kt((gt - 2) / 4))),
          (m.uFog.value = K(
            K(0.01, 0.016, kt(gt / 12)),
            K(0.016, 0.036, kt((gt - 14) / 15)),
            kt((gt - 12) / 4),
          )),
          m.uSun.value.set(5.6, 4, 2.35),
          m.uSky.value.set(K(0.5, 0.34, ye), K(0.5, 0.48, ye), K(0.56, 0.8, ye)),
          m.uBounce.value
            .set(K(0.4, 0.46, jt), K(0.31, 0.42, jt), K(0.24, 0.38, jt))
            .lerp(st.set(1.28, 1.28, 1.3), O),
          it(Q));
        {
          let te = K(4.6, 5.4, jt),
            se = Ct(5 / I, 16, 470),
            ee = se + 12;
          (st.set(1.9 + 0.6 * jt, 0.4, K(0.4, 0.5, jt)),
            (v.left = v.bottom = -te),
            (v.right = v.top = te),
            (v.near = 0.1),
            (v.far = ee),
            v.position.copy(st).addScaledVector(m.uL.value, se),
            v.up.set(0, 1, 0),
            v.lookAt(st),
            v.updateMatrixWorld(),
            v.updateProjectionMatrix(),
            m.uShM.value
              .set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1)
              .multiply(v.projectionMatrix)
              .multiply(G.copy(v.matrixWorld).invert()),
            m.uShP.value.set(0.006, (ee * 0.035) / (2 * te), 1.3 / f, 0.12 / (2 * te)));
        }
        let Jt = R.material.uniforms;
        ((Jt.uTm.value = dt > 0 ? dt : -1e3 + Q.t),
          (Jt.uKc.value = gt),
          (Jt.uAmb.value = kt((dt - Na + 0.2) / 1.6)),
          (Jt.uFall.value = O),
          (Jt.uApD.value = Y[7]),
          (Jt.uSoft.value = 0.1));
        {
          let te = kt((dt - Na + 1.2) / 1.5),
            se = k.material.uniforms.uP.value,
            ee = k.material.uniforms.uD.value,
            me = k.userData,
            be = Q.t * 0.5 + O * 3;
          if (((k.visible = te > 0), te > 0))
            for (let Ae = 0; Ae < me.length; Ae++) {
              let [ln, mn, un, Re] = me[Ae],
                Ne = Ae % 3,
                Ge = 0.25 + 0.2 * Re,
                yn = ln * 6.283 + be * Ge * (Ne === 1 ? -1 : 1) * 1.6,
                si = (0.16 + 0.3 * mn) * (1 + O * 2.6 + (1 - te) * 1.2),
                gi = 2.35 + Ne * 0.35,
                no = 0.3 + 0.12 * Ne,
                as = 0.25 + 0.3 * Ne;
              ((se[Ae * 4] = gi + Math.cos(yn) * si + 0.05 * Math.sin(be * 1.3 + ln * 9)),
                (se[Ae * 4 + 1] = no + (un - 0.5) * 0.26 + 0.03 * Math.sin(be * 2 + mn * 20) + O * 0.3 * un),
                (se[Ae * 4 + 2] = as + Math.sin(yn) * si * 0.8),
                (se[Ae * 4 + 3] = 0.0042 * (0.8 + 0.5 * Re) * te),
                (ee[Ae * 4] = -yn + (Ne === 1 ? Math.PI : 0)),
                (ee[Ae * 4 + 3] = ln));
            }
        }
        (Wt(Q), Vt(Q));
      }
      let xt = (Q, Lt, yt) => (
        V.set(Q, Lt, yt).project(x),
        [e.x0 + (V.x * 0.5 + 0.5) * e.w, e.y0 + (0.5 - V.y * 0.5) * e.h]
      );
      function Wt(Q) {
        Et.show(Q.k(0, 0, 1.9, bt.lin), {
          style: "rise",
          by: "word",
          q: Q.k(1, 0, 0.55, bt.lin),
          stagger: 0.6,
        });
        let Lt = Q.k(0, 1.7, 2.3, bt.lin),
          yt = Q.k(1, 1.75, 2.15, bt.lin);
        if (Lt > 0 && yt < 1) {
          let _t = Math.exp(-lh * gt),
            Yt = N[0],
            jt = 0;
          for (let gi of [-ch, 0])
            for (let no of [0, 1])
              for (let as of [-T0 / 2, T0 / 2]) Ft[jt++].set((uh + gi) * _t, no * _t, as * _t);
          let le = i.rectOf(Ft, x, e),
            ye = Q.k(1, 0.12, 0.42, bt.io3) - Q.k(1, 0.42, 0.6, bt.in2) * 1.6,
            [Jt, te] = xt(uh * _t, 0, 0),
            se = uh * _t + Math.sin(Yt) * _t,
            [ee, me] = xt(se, Math.cos(Yt) * _t, 0),
            be = Math.atan2(ee - Jt, te - me),
            Ae = 16 + 3 * Math.sin(Q.t * 2.1),
            ln = le.w + Ae * 2,
            mn = le.h + Ae * 2,
            un = le.x + le.w / 2 - 14 * ye,
            Re = le.y + le.h / 2,
            Ne = Math.cos(be),
            Ge = Math.sin(be),
            yn = un - Jt,
            si = Re - te;
          (U.set(Jt + yn * Ne - si * Ge - ln / 2, te + yn * Ge + si * Ne - mn / 2, ln, mn, be),
            U.appear(Lt),
            yt > 0 && U.alpha(1 - yt));
        } else U.alpha(0);
        let It = [0.55, La(9) - 0.55, La(19) - 0.5, Na + 0.1],
          St = [2.3, La(9) + 1.35, La(19) + 1.2, 1e9];
        (at.forEach((_t, Yt) => {
          let jt = Ct((dt - It[Yt]) / 0.9);
          if (jt <= 0 || (Yt === 3 && Q.p[2] > 0.13)) {
            _t.a.mesh.visible = _t.b.mesh.visible = !1;
            return;
          }
          let le = 1,
            ye = 1,
            Jt = 0,
            te = 0;
          if (dt > St[Yt]) {
            let ee = Xt(St[Yt]);
            le = Math.exp(-lh * (gt - ee) * 1.15);
            let me = Math.exp(lh * (_t.k - gt)),
              [be, Ae] = xt(1.31 * me, 0.5 * me, 0);
            ((Jt = K(be - 40, 0, le)), (te = K(Ae - 40, 0, le)), (ye = Ct((le - 0.1) / 0.14)));
          }
          let se = Yt === 3 ? Q.k(2, 0, 0.55, bt.lin) : 0;
          for (let [ee, me, be, Ae] of [
            [_t.a, 118, 96, 0],
            [_t.b, 128, 352, 0.22],
          ]) {
            if (
              ((ee.x = me * le + Jt), (ee.y = be * le + te), (ee.scale = le), (ee.alpha = ye), ye <= 0.01)
            ) {
              ee.mesh.visible = !1;
              continue;
            }
            ee.show(Ct((jt - Ae) / (1 - Ae)), { style: "rise", q: se, stagger: 0.3 });
          }
        }),
          rt.show(Q.k(2, 0.62, 1.45, bt.lin), {
            style: "rise",
            q: Q.k(2, 2.75, 3.2, bt.lin),
            stagger: 0.45,
          }));
      }
      let Xt = (Q) => 29 - (29 - (A0(Q) + 0.25 * kt(Q / 2)));
      function Vt(Q) {
        let Lt = i.audio;
        if (
          (Lt.param && Lt.param("tension", Ct(Ut / 29) * 0.7 + O * 0.3),
          Lt.param && Lt.param("speed", Q.beat === 1 && Q.p[1] < 1 ? Ct(Ut / 24) * 0.8 : O * 0.6),
          Lt.param && Lt.param("wind", 0.12 + 0.5 * kt((gt - 14) / 14)),
          Q.dt > 0 && Q.beat >= 1 && Ut > Ot && Ut - Ot < 3)
        ) {
          let yt = Math.floor(Ot),
            It = Math.floor(Ut);
          for (let St = yt + 1; St <= It; St++)
            (i.sfx("domino", {
              pitch: 2.1 * Math.pow(2, (rR(St) / 12) * 0.42),
              gain: 0.35 + (0.55 * St) / 29,
              pan: -0.1,
            }),
              St === 1 && i.sfx("tick", { gain: 0.5 }),
              St >= 15 &&
                St < 25 &&
                i.sfx("thud", { gain: 0.15 + 0.05 * (St - 15), pitch: 1.2 - 0.04 * (St - 15) }),
              St >= 25 && i.sfx("boom", { gain: 0.35 + 0.13 * (St - 25), pitch: 1.2 - 0.08 * (St - 25) }),
              St === 29 && i.sfx("creak", { gain: 0.7, pitch: 0.6 }));
        }
        ((Ot = Ut),
          Q.dt > 0 &&
            Q.beat >= 2 &&
            O > vt &&
            (vt < 0.004 && O >= 0.004 && i.sfx("creak", { gain: 0.8, pitch: 0.45 }),
            vt < 0.02 && O >= 0.02 && i.sfx("riser", { gain: 0.8 }),
            vt < 0.25 && O >= 0.25 && i.sfx("sub", { gain: 0.9 })),
          (vt = O));
      }
      return {
        async init() {
          wt();
          let Q = new _0(ch, 1, T0, 3, 0.01);
          Q.translate(-ch / 2, 0.5, 0);
          let Lt = new Float32Array(As).map((It, St) => St);
          (Q.setAttribute("iNum", new THREE.InstancedBufferAttribute(Lt, 1)),
            (_ = b(
              new THREE.InstancedMesh(Q, g(T5, { DOM: 1 }, { tNum: { value: P }, tBig: { value: C } }), As),
            )),
            (_.frustumCulled = !1),
            d.add(_));
          let yt = g(Uv, { VCOL: 1 }, {}, THREE.DoubleSide);
          ((S = V5().map((It) => {
            let St = b(new THREE.Mesh(It.g, yt));
            return ((St.frustumCulled = !1), p.add(St), { ...It, m: St });
          })),
            (M = b(G5())),
            (M.material = g(_5, { CITY: 1 })),
            p.add(M));
          {
            let It = g(Uv, {}, {}, THREE.FrontSide);
            w = q5().map((St) => (b(St), (St.material = It), p.add(St), St));
          }
          ((E = new THREE.Mesh(W5(), g(R5))),
            (E.frustumCulled = !1),
            p.add(E),
            (T = new THREE.Mesh(new THREE.CircleGeometry(1400, 96).rotateX(-Math.PI / 2), g(A5))),
            (T.frustumCulled = !1),
            (T.renderOrder = 900),
            d.add(T),
            mt(),
            Dt(),
            (A = t.target({ w: 256, h: 256, type: THREE.UnsignedByteType, wrap: THREE.RepeatWrapping })),
            ht.render(A),
            (R.material.uniforms.tN.value = A.texture),
            n.setRenderTarget(h),
            (d.overrideMaterial = y),
            n.render(d, v),
            (d.overrideMaterial = null),
            t.draw(d, x, o),
            t.draw(L, x, r, { color: 0, alpha: 0 }));
          for (let It of [tt, W, D, z, pt])
            It.render(It === pt ? u : It === z ? c : It === D ? l : It === W ? a : s);
        },
        enter(Q) {
          ((Kt = Q.p[1] >= 1 ? 6 : 0), (Ot = 0), (vt = 0));
        },
        update: Rt,
        render(Q, Lt) {
          let yt = [T.visible, E.visible, k.visible];
          ((T.visible = E.visible = k.visible = Pt.visible = !1),
            (d.overrideMaterial = y),
            n.setRenderTarget(h),
            n.setClearColor(16777215, 1),
            n.clear(!0, !0, !1),
            n.render(d, v),
            (d.overrideMaterial = null),
            ([T.visible, E.visible, k.visible] = yt),
            (Pt.visible = !0));
          let It = Math.tan((x.fov * dh) / 2),
            St = It * x.aspect,
            _t = x.matrixWorld.elements;
          (j.uR.value.set(_t[0], _t[1], _t[2]).multiplyScalar(St),
            j.uU.value.set(_t[4], _t[5], _t[6]).multiplyScalar(It),
            j.uF.value.set(-_t[8], -_t[9], -_t[10]),
            (j.uCl.value = m.uOut.value * kt((gt - 11) / 8)),
            t.draw(d, x, o),
            tt.u.uTan.value.set(St, It),
            (tt.u.uRad.value = K(0.34, 0.22, kt((gt - 18) / 8))),
            tt.render(s),
            W.render(a));
          let Yt = R.material.uniforms;
          (Yt.uR2.value.set(r.width, r.height),
            Yt.uLv.value.copy(m.uL.value).transformDirection(x.matrixWorldInverse));
          let jt = st.set(1.31, 0.5, 0).distanceTo(x.position);
          ((Yt.uFocD.value = jt), Yt.uAsp.value.set(0, 0.25 / It), t.draw(L, x, r, { color: 0, alpha: 0 }));
          let le = Y[7],
            ye = D.u;
          ((ye.uFoc.value = jt),
            (ye.uAp.value = le),
            (ye.uMaxC.value = Math.max(5e-4, Math.min(0.03, le * 1.15))),
            D.render(l));
          let Jt = l;
          (le > 0.0016 &&
            ((z.u.uMaxC.value = ye.uMaxC.value),
            (z.u.uTime.value = m.uFr.value),
            z.render(c),
            pt.render(u),
            (Jt = u)),
            t.post(Jt, Q, {
              exposure: K(0.62, 0.95, kt((O - 0.25) / 0.6)),
              bloom: 0.22,
              threshold: 3,
              radius: 0.9,
              tone: "agx",
              contrast: 1.3,
              saturation: 1.18,
              vignette: 0.16,
              grain: 0.022,
              gain: [1.03, 1, 0.965],
              time: Lt.t,
            }),
            nt.render(Q));
        },
      };
    },
  };
