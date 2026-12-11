/**
 * [INPUT]: 依赖 three、engine/math、engine/gfx 的 Fe/Sn 与 engine/types 的场景契约。
 * [OUTPUT]: 提供 Gb 与语义别名 scenePile。
 * [POS]: scenes 根目录的堆叠场景；以单一曲线展示所有章节的尺度关系。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */
import * as THREE from "three";
import { Ct, K, Te, bt, kt, ze } from "../engine/math";
import { Fe, Sn } from "../engine/gfx";
import type { SceneDef } from "../engine/types";

var Eh = [
    "office",
    "tower",
    "boat",
    "loop",
    "swarm",
    "dominoes",
    "calendar",
    "lamp",
    "selectall",
    "aim",
    "futures",
  ],
  _h = 16,
  Ac = 9,
  ZR = 1.15,
  JR = Ac + ZR,
  Vb = 1,
  u2 = 6,
  Th = (i) => Vb * Math.exp(i / u2),
  Ob = (i) => (Vb / u2) * Math.exp(i / u2),
  Ch = -170,
  Ah = 37,
  ss = 6e3,
  Rh = new Float32Array(ss + 1),
  Vo = new Float32Array(ss + 1);
for (let i = 0; i <= ss; i++) {
  let t = K(Ch, Ah, i / ss);
  ((Rh[i] = t), (Vo[i] = i ? Vo[i - 1] + Math.hypot(t - Rh[i - 1], Th(t) - Th(Rh[i - 1])) : 0));
}
var QR = (i) => {
    let t = Ct((i - Ch) / (Ah - Ch)) * ss,
      e = Math.min(ss - 1, Math.floor(t));
    return K(Vo[e], Vo[e + 1], t - e);
  },
  V0 = (i) => {
    let t = 0,
      e = ss;
    if (i <= 0) return { x: Ch + i, y: Th(Ch), tx: 1, ty: 0 };
    if (i >= Vo[ss]) {
      let r = Ob(Ah),
        l = Math.hypot(1, r);
      return { x: Ah + (i - Vo[ss]) / l, y: Th(Ah) + ((i - Vo[ss]) * r) / l, tx: 1 / l, ty: r / l };
    }
    for (; e - t > 1;) {
      let r = (t + e) >> 1;
      Vo[r] <= i ? (t = r) : (e = r);
    }
    let n = (i - Vo[t]) / (Vo[e] - Vo[t]),
      o = K(Rh[t], Rh[e], n),
      s = Ob(o),
      a = Math.hypot(1, s);
    return { x: o, y: Th(o), tx: 1 / a, ty: s / a };
  },
  t6 = QR(-13),
  Hr = (i) => t6 + i * JR,
  e6 = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ],
  Gb: SceneDef = {
    id: "pile",
    title: "You are here",
    enterWith: "portal-in",
    hud: { color: "#3a4456", font: "monoMed" },
    beats: [
      { dur: 12, hold: 3, page: "\u221E" },
      { dur: 7, hold: 5, page: "1" },
    ],
    notes: [
      `That was the whole talk, on one curve. Now we go back down it.
(Wait for the ride to stop.) This is today.`,
      "Look up. Everything in this talk is in that wall, and the wall starts a few steps in front of us. From down here it still looks flat. That is what the bottom of an exponential looks like.",
    ],
    create(i) {
      let { gfx: t, view: e } = i,
        n = t.target({ samples: 4, depth: !0 }),
        o = i.overlay(),
        s = new THREE.Scene(),
        a = new THREE.PerspectiveCamera(38, 1, 0.2, 1600),
        r =
          "vec3 skyc(vec3 d){ float h=max(d.y,0.); vec3 c=mix(vec3(.86,.72,.62),vec3(.42,.60,.86),smoothstep(0.,.36,h)); c=mix(c,vec3(.07,.18,.50),smoothstep(.3,1.,h)); float s=max(dot(d,normalize(vec3(-.45,.42,.62))),0.); c+=vec3(1.,.78,.5)*(pow(s,6.)*.22+pow(s,60.)*.35); return c; }",
        l = t.pass(
          Fe +
            r +
            `uniform mat4 uInv; uniform vec3 uC; void main(){ vec4 f=uInv*vec4(vUv*2.-1.,1.,1.); vec3 d=normalize(f.xyz/f.w-uC); vec3 c=skyc(d); if(d.y>.0){ vec2 p=d.xz/(d.y+.12)*1.1+vec2(uTime*.012,0.); float n=fbm(p*1.4+fbm(p*2.+uTime*.01)); float cl=smoothstep(.52,.86,n)*smoothstep(0.,.22,d.y); c=mix(c,vec3(1.02,1.,.98),cl*.75); }
      else { float t=-(uC.y+1.2)/d.y; vec3 p=uC+d*t; vec3 g=mix(vec3(.36,.40,.48),vec3(.50,.53,.58),fbm(p.xz*.035+fbm(p.xz*.11)))+.05*vnoise(p.xz*.9); float z=abs(p.z)-8.; float sh=1.-.55*exp(-max(z,0.)*.35)*smoothstep(20.,-10.,p.x)*step(-165.,p.x); g*=sh; float fr=pow(1.-abs(d.y),5.); vec3 rf=skyc(normalize(vec3(d.x,-d.y+.03*(vnoise(p.xz*.6+uTime*.2)-.5),d.z))); g=mix(g,rf,.12+.5*fr); c=mix(g,skyc(vec3(d.x,.015,d.z)),1.-exp(-t*.0042)); } o=vec4(c,1.); }`,
          { uInv: new THREE.Matrix4(), uC: new THREE.Vector3() },
        ),
        c =
          "precision highp float; in vec3 position; in vec3 normal; in vec2 uv; uniform mat4 projectionMatrix,viewMatrix; out vec3 vP,vN; out vec2 vU; void main(){ vP=position; vN=normal; vU=uv; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }",
        u =
          Fe +
          Sn +
          r +
          `in vec3 vP,vN; in vec2 vU; out vec4 o; uniform vec3 cameraPosition; uniform sampler2D tA; uniform float uPic,uTime;
      void main(){ vec3 n=normalize(vN); vec3 v=normalize(cameraPosition-vP); if(dot(n,v)<0.) n=-n; vec3 L=normalize(vec3(-.45,.42,.62)); float d=max(dot(n,L),0.); vec3 alb=vec3(.93); float fib=vnoise(vP*vec3(9.,9.,9.))*.5+vnoise(vP*31.)*.5; alb*=.965+.05*fib; float ink=0.;
       if(uPic>.5){ vec3 t=toLin(texture(tA,vU).rgb); alb=mix(alb,t*.97,.985); }
       vec3 amb=mix(vec3(.46,.45,.47),vec3(.50,.60,.76),n.y*.5+.5); vec3 c=alb*(d*vec3(1.02,.88,.70)*.92+amb*.72); float gl=pow(max(dot(reflect(-v,n),L),0.),24.); c+=gl*.05; float dist=length(cameraPosition-vP); vec3 f=skyc(normalize(vP-cameraPosition)); c=mix(c,f,(1.-exp(-dist*.0021))*.92); c=mix(c,f,smoothstep(230.,520.,vP.y)); o=vec4(c,1.); }`,
        f = (U, j) =>
          new THREE.RawShaderMaterial({
            glslVersion: THREE.GLSL3,
            side: THREE.DoubleSide,
            vertexShader: c,
            fragmentShader:
              `precision highp float;
` + u,
            uniforms: { tA: { value: U }, uPic: { value: j }, uTime: { value: 0 } },
          });
      function h(U, j, J, Pt, $) {
        let tt = $,
          W = [],
          D = [],
          z = [],
          pt = [];
        for (let gt = 0; gt <= tt; gt++) {
          let dt = V0(K(U, j, gt / tt)),
            Kt = -dt.ty,
            Ot = dt.tx;
          for (let Ut of [1, -1])
            (W.push(dt.x + Kt * Pt, dt.y + Ot * Pt, (Ut * J) / 2),
              D.push(Kt, Ot, 0),
              z.push(Ut > 0 ? 1 : 0, gt / tt));
          if (gt < tt) {
            let Ut = gt * 2;
            pt.push(Ut, Ut + 1, Ut + 2, Ut + 1, Ut + 3, Ut + 2);
          }
        }
        let ht = new THREE.BufferGeometry();
        return (
          ht.setAttribute("position", new THREE.Float32BufferAttribute(W, 3)),
          ht.setAttribute("normal", new THREE.Float32BufferAttribute(D, 3)),
          ht.setAttribute("uv", new THREE.Float32BufferAttribute(z, 2)),
          ht.setIndex(pt),
          ht
        );
      }
      let d = new THREE.Mesh(h(-40, Vo[ss] + 400, _h + 1.5, 0, 1400), f(null, 0));
      ((d.frustumCulled = !1), s.add(d));
      let p = [],
        x = (U, j) => {
          let J = h(Hr(U) - Ac / 2, Hr(U) + Ac / 2, _h, 0.03, 40),
            Pt = new THREE.Mesh(J, f(null, j));
          return ((Pt.frustumCulled = !1), s.add(Pt), Pt);
        };
      Eh.forEach((U, j) => p.push({ id: U, mesh: x(j, 1), tex: null }));
      let v = new THREE.RawShaderMaterial({
        glslVersion: THREE.GLSL3,
        side: THREE.DoubleSide,
        transparent: !0,
        depthWrite: !1,
        vertexShader: c,
        fragmentShader:
          "precision highp float; in vec3 vP; in vec2 vU; out vec4 o; uniform vec3 cameraPosition; void main(){ vec2 p=min(vU,1.-vU)*vec2(16.,9.); float d=min(p.x,p.y); float w=max(fwidth(d),.03); float a=1.-smoothstep(w*.6,w*1.6,d); a*=.28*exp(-length(cameraPosition-vP)*.008); o=vec4(.25,.3,.4,a); }",
      });
      for (let U = -14; U < 0; U++) {
        let j = x(U, 0);
        j.material = v;
      }
      for (let U = Eh.length; U < Eh.length + 16; U++) {
        let j = x(U, 0);
        j.material = v;
      }
      let m = ze(5),
        g = 260,
        b = new THREE.InstancedMesh(
          new THREE.PlaneGeometry(1.6, 0.9),
          new THREE.RawShaderMaterial({
            glslVersion: THREE.GLSL3,
            side: THREE.DoubleSide,
            vertexShader:
              "precision highp float; in vec3 position; in mat4 instanceMatrix; uniform mat4 projectionMatrix,viewMatrix; out vec3 vN,vP; void main(){ vec4 w=instanceMatrix*vec4(position,1.); vN=mat3(instanceMatrix)*vec3(0,0,1); vP=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }",
            fragmentShader:
              "precision highp float; in vec3 vN,vP; out vec4 o; uniform vec3 cameraPosition; void main(){ vec3 n=normalize(vN); float d=abs(dot(n,normalize(vec3(-.45,.42,.62)))); float k=1.-exp(-length(cameraPosition-vP)*.006); o=vec4(mix(vec3(.9)*(.55+.6*d*vec3(1.,.9,.76)),vec3(.78,.86,.95),k),1.); }",
          }),
          g,
        );
      ((b.frustumCulled = !1), s.add(b));
      let y = Array.from({ length: g }, () => [m(), m(), m(), m(), m()]),
        S = new THREE.Matrix4(),
        M = new THREE.Quaternion(),
        w = new THREE.Quaternion(),
        E = new THREE.Euler(),
        T = new THREE.Vector3(),
        _ = new THREE.Vector3(),
        R = new THREE.Vector3(),
        L = new THREE.Vector3(),
        k = new THREE.Matrix4(),
        P = new THREE.Vector3(),
        C = i.text("You are here.", { x: 130, y: 210, size: 108, font: "display", color: "#10182a" }),
        A = i.text(" ", { x: 136, y: 350, size: 36, font: "text", color: "#2b3446" }),
        N = i.text(
          `This is
the flat part.`,
          { x: 130, y: 240, size: 108, font: "display", color: "#ffffff" },
        ),
        G = new i.SelectBox({ handle: 9 });
      o.add(C, A, N, G);
      let B = new THREE.TextureLoader(),
        ot = !1,
        pk: number | undefined;
      function ut() {
        for (let U of p) {
          let j = i.snapshots[U.id];
          j
            ? ((U.mesh.material.uniforms.tA.value = j.texture), (U.flip = !1))
            : U.tex
              ? (U.mesh.material.uniforms.tA.value = U.tex)
              : ((U.tex = new THREE.DataTexture(new Uint8Array([210, 216, 226, 255]), 1, 1)),
                (U.tex.needsUpdate = !0),
                (U.mesh.material.uniforms.tA.value = U.tex),
                B.load(
                  i.asset("thumb-" + U.id + ".jpg"),
                  (J) => {
                    ((J.colorSpace = THREE.NoColorSpace),
                      (J.anisotropy = 8),
                      (U.tex = J),
                      i.snapshots[U.id] || (U.mesh.material.uniforms.tA.value = J));
                  },
                  void 0,
                  () => {},
                ));
        }
      }
      let lt = () => {
        let U = Math.tan((a.fov * Math.PI) / 360);
        return Math.min(Ac / 2 / U, _h / 2 / (U * t.aspect));
      };
      function Z(U, j, J, Pt, $ = 0) {
        let tt = V0(U),
          W = -tt.ty,
          D = tt.tx;
        (J.set(tt.x + W * j, tt.y + D * j, 0),
          L.set(tt.tx, tt.ty, 0),
          _.set(tt.x, tt.y, 0),
          k.lookAt(J, _, L),
          Pt.setFromRotationMatrix(k));
      }
      let H = new THREE.Vector3(),
        Y = new THREE.Quaternion(),
        q = new THREE.Vector3(),
        st = new THREE.Quaternion(),
        ct = new THREE.Vector3(),
        V = new THREE.Quaternion(),
        ft = (U) =>
          [
            [1, 1],
            [1, -1],
            [-1, -1],
            [-1, 1],
          ].map(([j, J], Pt) => {
            let $ = Hr(U) + (Pt < 2 ? Ac / 2 : -Ac / 2),
              tt = V0($),
              W = Pt === 0 || Pt === 3 ? -_h / 2 : _h / 2;
            return new THREE.Vector3(tt.x - tt.ty * 0.03, tt.y + tt.tx * 0.03, W);
          }),
        nt = {},
        Mt = (U) => nt[U] || (nt[U] = ft(U)),
        Et = (U) => Mt(U).map((j) => (T.copy(j).project(a), [T.x, T.y])),
        at = [
          [-1, 1],
          [1, 1],
          [1, -1],
          [-1, -1],
        ],
        rt = 0;
      return {
        init() {
          (ut(), (ot = !0));
        },
        enter(U) {
          ut();
          let j = new Date();
          A.set(`${j.getDate()} ${e6[j.getMonth()]} ${j.getFullYear()}`);
        },
        portal: {
          in(U) {
            let j = bt.io3(Te(0, 0.3, U.enter));
            return {
              c: Et(Eh.length - 1).map((Pt, $) => [K(at[$][0], Pt[0], j), K(at[$][1], Pt[1], j)]),
              a: 1 - kt(Te(0.45, 0.8, U.enter)),
              shade: 1,
            };
          },
          out(U) {
            let j = bt.io3(Te(0.35, 1, U.exit));
            return {
              c: Et(-1).map((Pt, $) => [K(Pt[0], at[$][0], j), K(Pt[1], at[$][1], j)]),
              a: kt(Te(0, 0.25, U.exit)),
              shade: 1,
            };
          },
        },
        update(U) {
          ((a.aspect = t.aspect), (a.fov = 38));
          let j = Hr(Eh.length - 1),
            J = Hr(0),
            Pt = lt(),
            $ = bt.out3(U.enter),
            tt = U.at(0),
            W = bt.ioExpo(Te(1.6, 10.6, tt)),
            D = K(j, J - 1, W),
            z = K(K(Pt, 21, $), 17, Te(0, 0.5, W)) + 14 * Math.sin(Math.PI * W) * 0.6;
          Z(D, Math.max(Pt * (1 - $), z), H, Y);
          let pt = bt.io4(Te(8.6, 12, tt)),
            ht = V0(Hr(-1));
          (q.set(ht.x - 25, 9.5, 8),
            _.set(ht.x + 16, 3.4, -8.5),
            L.set(0, 1, 0),
            k.lookAt(q, _, L),
            st.setFromRotationMatrix(k),
            a.position.lerpVectors(H, q, pt),
            a.quaternion.slerpQuaternions(Y, st, pt));
          let gt = bt.io4(Te(0.2, 6, U.at(1)));
          (ct.set(ht.x - 14 + Math.sin(U.t * 0.13) * 0.8, 5.2, 4.2),
            _.set(ht.x + 44, 50 + Math.sin(U.t * 0.17) * 1.6, -17),
            k.lookAt(ct, _, L),
            V.setFromRotationMatrix(k),
            a.position.lerp(ct, gt),
            a.quaternion.slerp(V, gt));
          let dt = bt.io3(U.exit);
          dt > 0 && (Z(Hr(-1), Pt, H, Y), a.position.lerp(H, dt), a.quaternion.slerp(Y, dt));
          let Kt = $ * (1 - dt);
          (a.rotateY(-U.mouse.x * 0.035 * Kt + Math.sin(U.t * 0.21) * 0.006 * Kt),
            a.rotateX(U.mouse.y * 0.025 * Kt + Math.sin(U.t * 0.27) * 0.005 * Kt),
            (a.fov = K(38, 50, gt * (1 - dt))),
            a.updateProjectionMatrix(),
            a.updateMatrixWorld());
          for (let I = 0; I < g; I++) {
            let [et, Tt, vt, zt, Ft] = y[I],
              wt = (((Tt * 120 - U.t * (1.1 + zt)) % 120) + 120) % 120;
            (T.set(
              K(-70, 60, et) + Math.sin(U.t * 0.4 + Ft * 9) * 2,
              wt,
              (vt - 0.5) * 130 + Math.cos(U.t * 0.33 + et * 9) * 2,
            ),
              Math.abs(T.z) < 9 && (T.z += 14 * Math.sign(T.z || 1)),
              E.set(U.t * (0.4 + zt) + et * 6, U.t * 0.5 * (Ft - 0.5) + Tt * 6, Ft * 6),
              M.setFromEuler(E),
              S.compose(T, M, R.setScalar(0.55 + zt * 0.5)),
              b.setMatrixAt(I, S));
          }
          b.instanceMatrix.needsUpdate = !0;
          let Ot = U.k(1, 0, 0.9, bt.lin);
          (C.show(U.k(0, 10.6, 11.9, bt.lin), { style: "rise", by: "word", stagger: 0.4, q: Ot }),
            A.show(U.k(0, 11.2, 12, bt.lin), { style: "blur", q: Ot }),
            N.show(U.k(1, 3.2, 5.2, bt.lin), {
              style: "rise",
              by: "word",
              stagger: 0.5,
              q: Te(0, 0.35, U.exit),
            }));
          let Ut = U.k(0, 10.9, 11.5, bt.lin) * (1 - U.k(1, 0, 0.6));
          if (Ut > 0) {
            let I = i.rectOf(Mt(-1), a, e);
            G.set(I.x - 8, I.y - 8, I.w + 16, I.h + 16).appear(Ut);
          } else G.alpha(0);
          ((l.u.uTime.value = U.t),
            l.u.uC.value.copy(a.position),
            l.u.uInv.value.copy(a.projectionMatrix).multiply(k.copy(a.matrixWorld).invert()).invert());
          let O = Math.abs(W - (pk ?? W)) / Math.max(0.001, U.dt);
          ((pk = W), i.audio.param("speed", Ct(O * 2.4)));
        },
        render(U, j) {
          (l.render(n, !0),
            t.draw(s, a, n, { clear: !1 }),
            t.post(n, U, {
              tone: "none",
              bloom: 0.16,
              threshold: 0.9,
              contrast: 1.08,
              saturation: 1.12,
              time: j.t,
            }),
            o.render(U));
        },
      };
    },
  };

export { Gb, Gb as scenePile };
