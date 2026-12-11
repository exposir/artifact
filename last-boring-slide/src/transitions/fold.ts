/**
 * [INPUT]: 依赖 three 的相机、场景、矩阵与动态几何；依赖 engine/gfx 的 Fe、Sn；依赖 engine/types 的 TransitionDef；依赖 helpers 的数值曲线、mip、遮罩、阴影目标与几何工具。
 * [OUTPUT]: 提供 $b/fold 折纸展开转场，包括纸片拓扑、折叠矩阵、双面印刷材质与阴影合成。
 * [POS]: transitions 中几何和着色最重的纸页折叠实现，独立持有纸片拓扑、折痕状态与投影渲染顺序。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */
import * as THREE from "three";
import { Fe, Sn } from "../engine/gfx";
import type {
  DeckSceneRuntime,
  SceneInstance,
  SceneState,
  TransitionDef,
} from "../engine/types";
import { Br, G0, Rc, ia, ke, na, we, xn } from "./helpers";

interface FoldAnchor {
  x: number;
  y: number;
  size: number;
  angle: number;
}

interface FoldRuntime extends DeckSceneRuntime {
  inst: (SceneInstance & { anchor?: (state: SceneState) => FoldAnchor }) | null;
}

interface FoldPoly {
  s: any[][];
  c: any[][];
  z: number;
  par: number;
  ops: any[];
  front: any;
  flap?: number;
  tri?: number[];
  zo?: number;
}

var gn = Math.SQRT1_2,
  eo = Math.PI,
  Kb = 3.4,
  X0 = 0.0016;
function o6(i: number[], t: number[], e: number): number[] {
  let n = i[0] * t[0] + i[1] * t[1] - e;
  return [i[0] - 2 * n * t[0], i[1] - 2 * n * t[1]];
}
function Ph(i: FoldPoly, t: number[], e: number, n: "s" | "c" = "c"): [FoldPoly | null, FoldPoly | null] {
  let o = i[n].map((f) => f[0] * t[0] + f[1] * t[1] - e),
    s = o.length,
    a = (): FoldPoly => ({ ...i, s: [], c: [], ops: i.ops.slice() }),
    r = a(),
    l = a(),
    c = 1e-7;
  for (let f = 0; f < s; f++) {
    let h = (f + 1) % s,
      d = o[f],
      p = o[h];
    if (
      (d <= c && (r.s.push(i.s[f]), r.c.push(i.c[f])),
      d >= -c && (l.s.push(i.s[f]), l.c.push(i.c[f])),
      (d < -c && p > c) || (d > c && p < -c))
    ) {
      let x = d / (d - p),
        v = [xn(i.s[f][0], i.s[h][0], x), xn(i.s[f][1], i.s[h][1], x)],
        m = [xn(i.c[f][0], i.c[h][0], x), xn(i.c[f][1], i.c[h][1], x)];
      (r.s.push(v), r.c.push(m), l.s.push(v), l.c.push(m));
    }
  }
  let u = (f) => {
    let h = 0;
    for (let d = 0; d < f.length; d++) {
      let p = f[d],
        x = f[(d + 1) % f.length];
      h += p[0] * x[1] - p[1] * x[0];
    }
    return Math.abs(h);
  };
  return [r.c.length > 2 && u(r.c) > 1e-6 ? r : null, l.c.length > 2 && u(l.c) > 1e-6 ? l : null];
}
var Cc = {
    cr: { n: [gn, gn], off: 0, zh: 3, s: 1 },
    cl: { n: [-gn, gn], off: 0, zh: 3, s: 1 },
    tfr: { n: [gn, -gn], off: 2 * gn, zh: 3, s: 1 },
    tfl: { n: [-gn, -gn], off: 2 * gn, zh: 3, s: 1 },
    tbr: { n: [gn, -gn], off: 2 * gn, zh: -1, s: -1 },
    tbl: { n: [-gn, -gn], off: 2 * gn, zh: -1, s: -1 },
    bf: { n: [0, -1], off: 1, zh: 7, s: 1 },
    bb: { n: [0, -1], off: 1, zh: -2, s: -1 },
  },
  Y0 = Object.keys(Cc);
function d2(i: FoldPoly, t: string): FoldPoly {
  let e = Cc[t];
  return (
    (i.c = i.c.map((n) => o6(n, e.n, e.off))),
    (i.z = 2 * e.zh - i.z),
    (i.par *= -1),
    i.ops.push(Y0.indexOf(t)),
    i
  );
}
function s6(i: number): FoldPoly[] {
  let t = (n: number, o: number, s: boolean): FoldPoly => {
      let a = [
        [-1, n],
        [1, n],
        [1, o],
        [-1, o],
      ];
      return { s: a, c: a.map((r) => r.slice()), z: 0, par: 1, ops: [], front: s };
    },
    e = [t(0, i, !0), t(-i, 0, !1)];
  for (let n = 1; n < 12; n++) {
    let o = (i * n) / 12,
      s: FoldPoly[] = [];
    for (let a of e) for (let r of Ph(a, [0, 1], a.front ? o : -o)) r && s.push(r);
    e = s;
  }
  for (let n of e) n.front && ((n.c = n.c.map(([o, s]) => [o, -s])), (n.z = 2), (n.par = -1));
  for (let n of ["cr", "cl"]) {
    let o = [];
    for (let s of e) {
      let [a, r] = Ph(s, Cc[n].n, 0);
      (a && o.push(a), r && o.push(d2(r, n)));
    }
    e = o;
  }
  {
    let n = [];
    for (let o of e) {
      let [s, a] = Ph(o, [0, -1], 1);
      if ((s && n.push(s), !a)) continue;
      let r = [a];
      for (let l of ["r", "l"]) {
        let c = (o.front ? "tf" : "tb") + l,
          u = [];
        for (let f of r) {
          let [h, d] = Ph(f, Cc[c].n, Cc[c].off);
          (h && u.push(h), d && u.push(d2(d, c)));
        }
        r = u;
      }
      for (let l of r) n.push(d2(l, o.front ? "bf" : "bb"));
    }
    e = n;
  }
  const foldCuts: Array<[number[], number]> = [
    [[1, 0], 0],
    [[gn, -gn], gn],
    [[-gn, -gn], gn],
    [[0, -1], 0.5],
  ];
  for (let [n, o] of foldCuts) {
    let s = [];
    for (let a of e) for (let r of Ph(a, n, o)) r && s.push(r);
    e = s;
  }
  for (let n of e) {
    let o = 0,
      s = 0;
    for (let p of n.c) ((o += p[0]), (s += p[1]));
    ((o /= n.c.length), (s = -s / n.c.length));
    let a = n.z >= 1.5,
      r = o > 0,
      l = r ? 1 : -1,
      c = r ? 5 : 6,
      u = r ? 7 : 8,
      f = a ? 1 : 2,
      h = a ? 3 : 4,
      d = Math.abs(o);
    ((n.flap = 0),
      d + s > 1
        ? ((n.tri = [h, u, c]), (n.flap = l))
        : s < 0.5
          ? (n.tri = [0, f, r ? 9 : 10])
          : (n.tri = [f, h, c]),
      (n.zo = n.z - 1));
  }
  return e;
}
var jb = [
    [0, 0],
    [0, -0.5],
    [0, -0.5],
    [0, -1],
    [0, -1],
    [0.5, -0.5],
    [-0.5, -0.5],
    [1, -1],
    [-1, -1],
    [0.5, -0.5],
    [-0.5, -0.5],
  ],
  a6 =
    "precision highp float; in vec3 position,normal; in vec2 aS; uniform mat4 modelMatrix,viewMatrix,projectionMatrix,uLight; out vec3 vN,vW; out vec2 vS; out vec4 vL; void main(){ vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; vN=mat3(modelMatrix)*normal; vS=aS; vL=uLight*w; gl_Position=projectionMatrix*viewMatrix*w; }",
  r6 =
    Sn +
    Fe +
    `in vec3 vN,vW; in vec2 vS; in vec4 vL; out vec4 o; uniform sampler2D tA,tMip; uniform highp sampler2D tSh; uniform float uL,uLit,uPx,uBrim; uniform vec4 uCr; uniform vec3 uKey,uEye;
float lit(vec3 n,float sh){ return .50+.20*n.y+.10*n.z+.62*max(dot(n,uKey),0.)*sh; }
float shadow(vec3 n){ vec3 q=vL.xyz/vL.w*.5+.5; float b=.0024+.0030*(1.-abs(dot(n,uKey))); float a=hash12(gl_FragCoord.xy)*6.2831, s=0.; mat2 m=mat2(cos(a),-sin(a),sin(a),cos(a)); for(int i=0;i<10;i++){ float f=(float(i)+.5)/10.; float t=float(i)*2.39996; vec2 d=m*vec2(cos(t),sin(t))*sqrt(f)*.011; s+=step(q.z-b-f*.0012,texture(tSh,q.xy+d).r); } return s/10.; }
float line(float d,float w){ float f=fwidth(d); return exp(-d*d/(w*w+f*f*.6)); }
void main(){ bool fr=gl_FrontFacing; vec3 n=normalize(vN)*(fr?1.:-1.); vec2 uv=vec2(vS.y/uL+.5,.5-vS.x*.5); float sh=shadow(n); float e0=lit(vec3(0.,0.,1.),1.); float back=max(dot(-n,uKey),0.); float e=(lit(n,sh)+.07*back)/e0; e=e>1.?1.+(e-1.)*.45/(1.+(e-1.)*2.):e;
 vec2 rs=vec2(textureSize(tA,0)); vec2 gx=dFdx(uv),gy=dFdy(uv); float m=max(length(gx*rs),length(gy*rs)); vec3 ink=toLin(clamp(texture(tA,uv).rgb,0.,1.)); float f=smoothstep(1.015,1.4,m); if(f>0.) ink=mix(ink,textureGrad(tMip,uv,gx*.8,gy*.8).rgb,f);
 float fib=fr?0.:.6*vnoise(vS*vec2(70.,110.))+.4*vnoise(vS*vec2(190.,240.))-.5, fine=vnoise(vS*420.)-.5; vec3 paper=vec3(.92,.91,.89)*(1.+(fib*.035+fine*.02)); paper=mix(paper,paper*ink,.035);
 ink=mix(ink,paper,uBrim);
 vec3 c=fr?ink:paper;
 // the print stops a hair before the cut edge
 vec2 ed=vec2(1.-abs(vS.x),uL*.5-abs(vS.y)); float de=min(ed.x,ed.y); if(fr) c=mix(c,vec3(.86),smoothstep(.006+uPx,.004,de)*uLit);
 // creases: a compressed valley and a lit lip, ink cracked to white
 vec2 q=abs(vS); float cw=.0045; float k1=line(q.y,cw)*uCr.x, k2=line((q.x-q.y)*.7071,cw)*uCr.y*step(q.y,1.02), k3=line(q.y-1.,cw)*uCr.z, k4=line((q.x+q.y-2.)*.7071,cw)*uCr.z*step(1.,q.y), k5=line(q.x,cw)*uCr.w, k6=line((q.x+q.y-1.)*.7071,cw)*uCr.w; float k=clamp(k1+k2+k3+k4+k5+k6,0.,1.); c=mix(c,fr?mix(c,vec3(.85),.55*(1.-uBrim)):c*.86,k*(.5+.5*vnoise(vS*90.)));
 vec3 v=normalize(uEye-vW), hv=normalize(v+uKey); float sp=pow(max(dot(n,hv),0.),28.)*.05*sh;
 vec3 tint=mix(vec3(.93,.965,1.04),vec3(1.),clamp(e,0.,1.)); // skylight in the shade
 vec3 lc=c*e*tint+sp; lc=mix(c,lc,uLit); o=vec4(lc,1.); }`,
  l6 =
    "precision highp float; in vec3 position; uniform mat4 modelMatrix,uLight; void main(){ gl_Position=uLight*modelMatrix*vec4(position,1.); }",
  $b: TransitionDef = {
    dur: Kb,
    create(i) {
      let { gfx: t, view: e } = i,
        n = ia(i),
        o = G0(i),
        s = 3.1,
        a = Rc(i),
        r = t.target({ w: 1024, h: 1024, depthTexture: !0, filter: THREE.NearestFilter }),
        l = new THREE.PerspectiveCamera((2 * Math.atan(1 / s) * 180) / eo, 1, 0.6, 14);
      l.position.z = s;
      let c = new THREE.Scene(),
        u = new THREE.Scene(),
        f = new THREE.Group(),
        h = new THREE.Group();
      ((f.matrixAutoUpdate = h.matrixAutoUpdate = !1), c.add(f), u.add(h));
      let d = {
          tA: { value: null },
          tMip: { value: null },
          tSh: { value: r.depthTexture },
          uL: { value: 2 },
          uLit: { value: 0 },
          uPx: { value: 0.001 },
          uBrim: { value: 0 },
          uCr: { value: new THREE.Vector4() },
          uKey: { value: new THREE.Vector3(-0.45, 0.62, 0.64).normalize() },
          uEye: { value: l.position },
          uLight: { value: new THREE.Matrix4() },
        },
        p = new THREE.RawShaderMaterial({
          vertexShader: a6,
          fragmentShader:
            `precision highp float; precision highp int;
` + r6,
          glslVersion: THREE.GLSL3,
          uniforms: d,
          side: THREE.DoubleSide,
        }),
        x = new THREE.RawShaderMaterial({
          vertexShader: l6,
          fragmentShader: "precision highp float; out vec4 o; void main(){ o=vec4(1.); }",
          glslVersion: THREE.GLSL3,
          uniforms: d,
          side: THREE.DoubleSide,
        }),
        v = 0,
        m,
        g,
        b,
        y,
        S,
        M,
        w;
      function E(q) {
        ((v = q), (m = s6(q)), (g = []));
        let st = [],
          ct = [];
        (m.forEach((V) => {
          let ft = g.length,
            [nt, Mt, Et] = V.tri.map((rt) => jb[rt]),
            at = (Mt[0] - nt[0]) * (Et[1] - nt[1]) - (Mt[1] - nt[1]) * (Et[0] - nt[0]);
          ((V.or = Math.sign(at)),
            V.s.forEach((rt, U) => {
              let j = V.c[U],
                J = j[0] - nt[0],
                Pt = j[1] - nt[1];
              (g.push({
                P: V,
                x: rt[0],
                y: rt[1],
                u: (J * (Et[1] - nt[1]) - Pt * (Et[0] - nt[0])) / at,
                v: ((Mt[0] - nt[0]) * Pt - (Mt[1] - nt[1]) * J) / at,
              }),
                ct.push(rt[0], rt[1]));
            }));
          for (let rt = 1; rt < V.s.length - 1; rt++) st.push(ft, ft + rt, ft + rt + 1);
        }),
          S && S.dispose(),
          (S = new THREE.BufferGeometry()),
          (b = new THREE.BufferAttribute(new Float32Array(g.length * 3), 3).setUsage(THREE.DynamicDrawUsage)),
          (y = new THREE.BufferAttribute(new Float32Array(g.length * 3), 3).setUsage(THREE.DynamicDrawUsage)),
          S.setAttribute("position", b),
          S.setAttribute("normal", y),
          S.setAttribute("aS", new THREE.BufferAttribute(new Float32Array(ct), 2)),
          S.setIndex(st),
          M
            ? ((M.geometry = S), (w.geometry = S))
            : ((M = new THREE.Mesh(S, p)),
              (w = new THREE.Mesh(S, x)),
              (M.frustumCulled = w.frustumCulled = !1),
              f.add(M),
              h.add(w)));
      }
      let T = Y0.map(() => new THREE.Matrix4()),
        _ = new THREE.Matrix4(),
        R = new THREE.Vector3(),
        L = (q, st) => {
          let ct = Cc[Y0[q]],
            V = T[q];
          (R.set(ct.n[1], -ct.n[0], 0), V.makeRotationAxis(R, st * ct.s));
          let ft = ct.n[0] * ct.off,
            nt = ct.n[1] * ct.off,
            Mt = ct.zh * X0,
            Et = V.elements;
          ((Et[12] = ft - (Et[0] * ft + Et[4] * nt + Et[8] * Mt)),
            (Et[13] = nt - (Et[1] * ft + Et[5] * nt + Et[9] * Mt)),
            (Et[14] = Mt - (Et[2] * ft + Et[6] * nt + Et[10] * Mt)));
        },
        k = jb.map(() => [0, 0, 0]),
        P = new Map(),
        C = (q, st, ct, V) => {
          ((k[q][0] = st), (k[q][1] = ct), (k[q][2] = V));
        },
        A = (q) => (
          (q = na(q)),
          q < 0.72 ? ke(q / 0.72) : 1 - 0.05 * Math.sin(((q - 0.72) / 0.28) * eo) * (1 - (q - 0.72) / 0.28)
        ),
        N = new THREE.OrthographicCamera(-2.3, 2.3, 2.3, -2.3, 0.1, 9),
        G = t.pass(
          Sn +
            "uniform sampler2D tB,tL,tN,tF; uniform vec2 uOff,uOff2; uniform float uS,uFade; void main(){ vec4 b=texture(tB,vUv), l=texture(tL,vUv); float s=1.-(1.-uS*.85*texture(tN,vUv+uOff*.35).r)*(1.-uS*.8*texture(tF,vUv+uOff2).r); l*=uFade; s*=1.-l.a; if(l.a<=0.&&s<.0008){ o=b; return; } vec3 c=toLin(clamp(b.rgb,0.,1.)); c*=mix(vec3(1.),vec3(.36,.40,.48),s); c=c*(1.-l.a)+l.rgb; o=vec4(toSrgb(c),1.); }",
          {
            tB: null,
            tL: a.texture,
            tN: o.near.texture,
            tF: o.far.texture,
            uOff: new THREE.Vector2(),
            uOff2: new THREE.Vector2(),
            uS: 0,
            uFade: 1,
          },
        ),
        B = new THREE.Matrix4(),
        ot = new THREE.Quaternion(),
        ut = new THREE.Euler(),
        lt = new THREE.Vector3(),
        Z = new THREE.Vector3(),
        H = new THREE.Matrix4();
      function Y(q, st, ct) {
        let V = q * Kb,
          ft = t.aspect,
          nt = Br(we(V, 0.1, 0.8)) * eo,
          Mt = Math.sin(nt) * 0.62 * (1 - 0.4 * we(V, 0.5, 0.8)) + 0.1 * Math.sin(eo * we(V, 0.02, 0.3)),
          Et = 0.1 * (1 - we(V, 1.46, 1.62)),
          at = {
            cr: A(we(V, 0.8, 1.16)),
            cl: A(we(V, 0.9, 1.26)),
            tfr: ke(we(V, 1.16, 1.36)),
            tfl: ke(we(V, 1.2, 1.4)),
            tbr: ke(we(V, 1.16, 1.36)),
            tbl: ke(we(V, 1.2, 1.4)),
            bf: A(we(V, 1.32, 1.64)),
            bb: A(we(V, 1.32, 1.62)),
          };
        Y0.forEach((mt, Dt) => L(Dt, at[mt] * (eo - Et)));
        let rt = ke(we(V, 1.64, 2.02)),
          U = A(we(V, 1.97, 2.27)),
          j = ke(we(V, 2.25, 2.57)),
          J = we(V, 2.5, 3),
          Pt = J >= 1 ? 1 : 1 - Math.exp(-6.2 * J) * Math.cos(J * 8.5) * (1 - J),
          $ = V >= 1.64,
          tt = eo / 4,
          W = b.array,
          D = y.array;
        if ($) {
          let mt, Dt, it, Rt, xt, Wt;
          if (j <= 0) {
            let ee = tt * Math.sin((rt * eo) / 2),
              me = Math.acos(Math.min(1, gn / Math.cos(ee)));
            if (
              ((it = -Math.cos(ee)),
              (Rt = Math.sin(ee)),
              (mt = gn * Math.sin(me)),
              (Dt = -gn * Math.cos(me)),
              (xt = 2 * mt),
              (Wt = 2 * Dt),
              U > 0)
            ) {
              let be = U * eo;
              ((xt = gn * Math.sin(be)), (Wt = -gn - gn * Math.cos(be)));
            }
          } else {
            let ee = tt * Math.sin((j * eo) / 2),
              me = Math.acos(Math.min(1, gn / Math.cos(ee)));
            ((mt = gn * Math.sin(ee)),
              (Dt = -gn * Math.cos(ee)),
              (it = -Math.cos(me)),
              (Rt = Math.sin(me)),
              (xt = 0),
              (Wt = 0));
          }
          let Xt = 0,
            Vt = 0,
            Q = 0,
            Lt = it * 0.5,
            yt = Rt * 0.5;
          if (Pt > 0) {
            let ee = Pt,
              me = ((135 - 81.5 * Math.min(1.06, ee)) / 180) * eo,
              be = xn(gn, 0.778, ee);
            ((Xt = xn(mt, 0.447, ee)),
              (Vt = xn(Dt, -0.307, ee)),
              (mt = xn(mt, 0.43, ee)),
              (Dt = xn(Dt, -0.7, ee)),
              (xt = mt + be * Math.cos(me)),
              (Wt = Dt + be * Math.sin(me)));
            let Ae = 1 - ee;
            ((it = Ae * Ae * it + 2 * Ae * ee * -0.75 + ee * ee * -0.247),
              (Rt = Ae * Ae * Rt + 2 * Ae * ee * 0.62 + ee * ee * 0.36),
              (Q = 0.397 * ee),
              (Lt = xn(Lt, -0.715, ee)),
              (yt = xn(yt, 0.13, ee)));
          } else ((Xt = mt), (Vt = Dt));
          (C(0, 0, Q, 0),
            C(1, 0, Lt, yt),
            C(2, 0, Lt, -yt),
            C(3, 0, it, Rt),
            C(4, 0, it, -Rt),
            C(5, mt, Dt, 0),
            C(6, -mt, Dt, 0),
            C(7, xt, Wt, 0),
            C(8, -xt, Wt, 0),
            C(9, Xt, Vt, 0),
            C(10, -Xt, Vt, 0));
          let It = xn(1, 0.42, ke(we(V, 1.64, 1.9))),
            St = 22 * ke(na(U)) * (1 - 0.55 * na(Pt)),
            _t = null,
            Yt = 0,
            jt = 0,
            le = 0,
            ye = 0,
            Jt,
            te,
            se;
          for (let ee = 0; ee < g.length; ee++) {
            let me = g[ee],
              be = me.P;
            if (be !== _t) {
              ((_t = be), (Jt = k[be.tri[0]]), (te = k[be.tri[1]]), (se = k[be.tri[2]]));
              let Ae = te[0] - Jt[0],
                ln = te[1] - Jt[1],
                mn = te[2] - Jt[2],
                un = se[0] - Jt[0],
                Re = se[1] - Jt[1],
                Ne = se[2] - Jt[2];
              ((Yt = ln * Ne - mn * Re), (jt = mn * un - Ae * Ne), (le = Ae * Re - ln * un));
              let Ge = be.or / (Math.hypot(Yt, jt, le) + 1e-9);
              ((Yt *= Ge),
                (jt *= Ge),
                (le *= Ge),
                (ye = be.zo * X0 * It),
                be.flap && (ye -= Math.sign(be.zo) * St * X0 * It));
            }
            ((W[ee * 3] = Jt[0] + (te[0] - Jt[0]) * me.u + (se[0] - Jt[0]) * me.v + Yt * ye),
              (W[ee * 3 + 1] = Jt[1] + (te[1] - Jt[1]) * me.u + (se[1] - Jt[1]) * me.v + jt * ye),
              (W[ee * 3 + 2] = Jt[2] + (te[2] - Jt[2]) * me.u + (se[2] - Jt[2]) * me.v + le * ye),
              (D[ee * 3] = Yt * be.par),
              (D[ee * 3 + 1] = jt * be.par),
              (D[ee * 3 + 2] = le * be.par));
          }
        } else {
          let mt = Math.cos(nt),
            Dt = Math.sin(nt),
            it = 0.16 * Math.sin(eo * we(V, 0, 0.6));
          for (let Rt = 0; Rt < g.length; Rt++) {
            let xt = g[Rt],
              Wt = xt.P,
              Xt = xt.x,
              Vt,
              Q,
              Lt,
              yt,
              It = 0,
              St = Math.abs(xt.y);
            if (Wt.front) {
              let _t = nt - Mt * St;
              (Math.abs(Mt) < 1e-4
                ? ((Vt = mt * St), (Q = Dt * St))
                : ((Vt = (Dt - Math.sin(_t)) / Mt), (Q = (Math.cos(_t) - mt) / Mt)),
                (Q += X0 * (1 - mt)),
                (Lt = -Math.sin(_t)),
                (yt = Math.cos(_t)));
            } else
              (it < 1e-4
                ? ((Vt = -St), (Q = 0))
                : ((Vt = -Math.sin(it * St) / it), (Q = (1 - Math.cos(it * St)) / it)),
                (Lt = Math.sin(it * St)),
                (yt = Math.cos(it * St)));
            for (let _t = 0; _t < Wt.ops.length; _t++) {
              let Yt = T[Wt.ops[_t]].elements,
                jt = Yt[0] * Xt + Yt[4] * Vt + Yt[8] * Q + Yt[12],
                le = Yt[1] * Xt + Yt[5] * Vt + Yt[9] * Q + Yt[13],
                ye = Yt[2] * Xt + Yt[6] * Vt + Yt[10] * Q + Yt[14],
                Jt = Yt[0] * It + Yt[4] * Lt + Yt[8] * yt,
                te = Yt[1] * It + Yt[5] * Lt + Yt[9] * yt,
                se = Yt[2] * It + Yt[6] * Lt + Yt[10] * yt;
              ((Xt = jt), (Vt = le), (Q = ye), (It = Jt), (Lt = te), (yt = se));
            }
            ((W[Rt * 3] = Xt),
              (W[Rt * 3 + 1] = Vt),
              (W[Rt * 3 + 2] = Q),
              (D[Rt * 3] = It),
              (D[Rt * 3 + 1] = Lt),
              (D[Rt * 3 + 2] = yt));
          }
        }
        b.needsUpdate = y.needsUpdate = !0;
        let z = Br(we(V, 0, 0.55)),
          pt = Br(we(V, 0.3, 0.98)),
          ht = we(V, 2.72, 3.2),
          gt = xn(
            xn(
              xn(
                xn(
                  xn(xn(0, -v * 0.5, ke(we(V, 0.12, 0.8))), -0.62, ke(we(V, 1.2, 1.64))),
                  -0.7,
                  ke(we(V, 1.64, 2)),
                ),
                -0.38,
                ke(we(V, 2, 2.3)),
              ),
              -0.5,
              ke(we(V, 2.28, 2.55)),
            ),
            -0.195,
            ke(we(V, 2.55, 2.9)),
          ),
          dt =
            (-eo / 2) * ke(we(V, 1.58, 2.02)) -
            (eo / 2) * ke(we(V, 2.2, 2.6)) -
            0.34 * ke(we(V, 2.5, 3)) +
            0.12 * Math.sin(V * 2.1) * z * (1 - ht),
          Kt =
            0.3 * ke(we(V, 0, 0.5)) * (1 - we(V, 0.9, 1.5)) +
            0.16 * ke(we(V, 1.5, 2.2)) +
            0.12 * Math.sin(V * 1.7 + 1) * z * (1 - ht),
          Ot =
            (-eo / 2) * (1 - pt) +
            0.07 * Math.sin(V * 2.6) * z * (1 - ht) +
            (1 - Math.pow(2 * na(ht) - 1, 2)) * 0.16,
          Ut = xn(1, 0.74, z);
        ((Ut = xn(Ut, 0.94, ke(we(V, 0.9, 1.6)))),
          (Ut = xn(Ut, 0.8, ke(we(V, 1.6, 2.3)))),
          (Ut = xn(Ut, 0.78, ke(we(V, 2.4, 2.8)))));
        let O = 0.06 * Math.sin(V * 1.3) * z,
          I = 0.05 * Math.sin(V * 1.9 + 0.6) * z,
          et = -0.1 * z,
          Tt = 0;
        if (ht > 0) {
          let mt = e.toClip(st.x, st.y),
            Dt = ((st.size / e.h) * 2) / 1.79,
            it = ht * ht * (1.15 - 0.15 * ht),
            Rt = ke(ht);
          ((O = xn(O, mt[0] * ft, Rt)),
            (I = xn(I, mt[1], it) + 0.22 * Math.sin(eo * Math.pow(ht, 0.7)) * (1 - ht)),
            (et = xn(et, 0, Rt)),
            (Ut = xn(Ut, Dt, ke(Math.pow(ht, 1.15)))),
            (Tt = -st.angle * Rt));
        }
        let vt = 1;
        (ut.set(Kt, dt, 0, "XYZ"),
          ot.setFromEuler(ut),
          lt.set(O, I, et),
          Z.set(Ut, Ut * vt, Ut),
          B.compose(lt, ot, Z),
          _.makeRotationZ(Tt),
          B.multiply(_),
          _.makeRotationZ(Ot),
          B.multiply(_));
        let zt = xn(ft / v, 1, z);
        (_.makeScale(1, zt, 1),
          B.multiply(_),
          _.makeTranslation(0, -gt, 0),
          B.multiply(_),
          f.matrix.copy(B),
          h.matrix.copy(B),
          (f.matrixWorldNeedsUpdate = h.matrixWorldNeedsUpdate = !0),
          lt.set(O, I, et),
          N.position.copy(lt).addScaledVector(d.uKey.value, 4),
          N.up.set(0, 1, 0),
          N.lookAt(lt));
        let Ft = Math.max(0.35, Ut * 2.2);
        ((N.left = -Ft),
          (N.right = Ft),
          (N.top = Ft),
          (N.bottom = -Ft),
          N.updateProjectionMatrix(),
          N.updateMatrixWorld(),
          d.uLight.value.multiplyMatrices(N.projectionMatrix, N.matrixWorldInverse),
          (d.uLit.value = ke(we(V, 0, 0.3))),
          d.uCr.value.set(we(V, 0.5, 0.8), we(V, 1, 1.2), we(V, 1.45, 1.6), we(V, 1.8, 2.3)),
          (d.uPx.value = 2 / t.H / Ut),
          (d.uBrim.value = ke(we(V, 2.55, 3.16))));
        let wt = z * (1 - 0.6 * ht);
        (G.u.uOff.value.set((0.012 * wt) / ft, 0.02 * wt),
          G.u.uOff2.value.set((0.03 * wt) / ft, 0.055 * wt),
          (G.u.uS.value = we(V, 0.02, 0.35) * (1 - 0.7 * ke(we(V, 1.6, 3))) * (1 - ke(we(V, 3.15, 3.36)))),
          (G.u.uFade.value = 1 - ke(we(V, 3.2, 3.34))));
      }
      return {
        pose: Y,
        render({ A: q, B: st, p: ct, out: V, b: ft, sb: nt, time: Mt }) {
          if (ct <= 0) return t.copy(q, V);
          if (ct >= 1) return t.copy(st, V);
          let Et = Math.min(1.9, Math.max(1.18, t.aspect));
          (Math.abs(Et - v) > 1e-4 && E(Et), (l.aspect = t.aspect), l.updateProjectionMatrix());
          let at: FoldAnchor | null = null;
          try {
            at = (ft as FoldRuntime).inst.anchor && (ft as FoldRuntime).inst.anchor(nt);
          } catch {}
          ((at = at || { x: 960, y: 640, size: 360, angle: 0 }),
            (d.tMip.value = n.update(q)),
            (d.tA.value = q.texture),
            (d.uL.value = v * 2),
            Y(ct, at, Mt),
            t.draw(u, l, r),
            t.draw(c, l, a, { color: 0, alpha: 0 }),
            o.update(a.texture, 0.006),
            (G.u.tB.value = st.texture),
            G.render(V));
        },
      };
    },
  };

export { $b, $b as fold };
