/**
 * [INPUT]: 依赖 three、engine/math 的 Ct/ze、08-lamp/model 的 zr/ka 与 shaders 的 mR/vR。
 * [OUTPUT]: 提供体积纹理、点云几何和 sb 点云渲染器。
 * [POS]: 08-lamp 的点云层；构建灯尘、地形体积和点云后处理目标。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */
import * as THREE from "three";
import { Ct, ze } from "../../engine/math";
import { zr, ka } from "./model";
import { mR, vR } from "./shaders";

var ob = (i, t) => {
    let e = 1,
      n = 0;
    for (; i > 0;) ((e /= t), (n += e * (i % t)), (i = Math.floor(i / t)));
    return n;
  };
function sb(i) {
  let { gfx: t } = i,
    e = ze(91),
    n = 32,
    o = new Uint8Array(n * n * n * 4);
  for (let j = 0; j < o.length; j++) o[j] = e() * 256;
  let s = new THREE.Data3DTexture(o, n, n, n);
  ((s.format = THREE.RGBAFormat),
    (s.minFilter = s.magFilter = THREE.LinearFilter),
    (s.wrapS = s.wrapT = s.wrapR = THREE.RepeatWrapping),
    (s.unpackAlignment = 1),
    (s.needsUpdate = !0));
  let a = 52e3,
    r = new Float32Array(a * 3),
    l = new Float32Array(a * 4),
    c = (j) => 2.1 * Math.sin(j * 0.23 + 0.6) + 1 * Math.sin(j * 0.61 + 1.1),
    u = [],
    f = (j) => Math.sqrt(-2 * Math.log(1 - j() * 0.9999)) * Math.cos(6.2832 * j());
  for (let j = 0; j < 64; j++) {
    let J = -5.2 + 40 * Math.pow(e(), 1.25),
      Pt = zr(J),
      $ = e() < 0.6 ? c(J) + f(e) * 1.1 : (e() * 2 - 1) * Pt * 0.78;
    Math.abs($) > Pt * 0.86 || u.push([$, J, 0.1 + 0.55 * Math.pow(e(), 2.4)]);
  }
  u.push([0.4, 0.5, 0.5]);
  let h = u.reduce((j, J) => j + J[2] * J[2] + 0.03, 0),
    d = 0,
    p = 0;
  for (; d < a && p++ < a * 6;) {
    let j,
      J,
      Pt = e();
    if (d < 2) ((j = d ? 0.0025 : 0), (J = d ? 0.0032 : 0));
    else if (d < 1500) {
      let W = 0.016 + 0.5 * Math.pow(e(), 1.5),
        D = e() * 6.2832;
      ((j = Math.cos(D) * W), (J = Math.sin(D) * W));
    } else if (Pt < 0.46) {
      let W = e() * h,
        D = 0;
      for (; D < u.length - 1 && (W -= u[D][2] ** 2 + 0.03) > 0;) D++;
      let z = u[D];
      ((j = z[0] + f(e) * z[2] * (0.4 + e())), (J = z[1] + f(e) * z[2] * (0.4 + e())));
      let pt = 0.075;
      e() < 0.6 && (e() < 0.5 ? (j = Math.round(j / pt) * pt) : (J = Math.round(J / pt) * pt));
    } else if (Pt < 0.7) {
      let W = u[(e() * u.length) | 0],
        D = null,
        z = 1e9;
      for (let gt = 0; gt < 9; gt++) {
        let dt = u[(e() * u.length) | 0],
          Kt = Math.hypot(dt[0] - W[0], dt[1] - W[1]);
        dt !== W && Kt < z && ((z = Kt), (D = dt));
      }
      if (!D) continue;
      let pt = e(),
        ht = Math.sin(pt * Math.PI) * 0.12 * z * (W[0] > D[0] ? 1 : -1);
      ((j = W[0] + (D[0] - W[0]) * pt + ht * 0.6 + f(e) * 0.018),
        (J = W[1] + (D[1] - W[1]) * pt + ht * 0.4 + f(e) * 0.018));
    } else if (Pt < 0.84)
      ((J = -5.5 + 41 * e()), (j = c(J) + (e() < 0.5 ? -1 : 1) * (0.1 + 0.1 * e() * e())));
    else if (
      ((J = -5.8 + 42 * Math.pow(e(), 1.1)),
      (j = (e() * 2 - 1) * zr(J) * 0.9),
      e() > 0.25 + 0.75 * Math.exp(-Math.abs(j - c(J)) * 0.35))
    )
      continue;
    if (
      J < -6.2 ||
      J > 38 ||
      Math.abs(j) > zr(J) * 0.95 ||
      (Math.abs(j - c(J)) < 0.07 && Pt > 0.6 && d > 1500)
    )
      continue;
    let $ = Math.hypot(j, J);
    if (d > 1 && $ < 0.014) continue;
    ((r[d * 3] = j), (r[d * 3 + 1] = ka(j, J) + 0.004 + 0.003 * e()), (r[d * 3 + 2] = J));
    let tt = 1e9;
    for (let W of u) tt = Math.min(tt, Math.hypot(W[0] - j, W[1] - J) - W[2]);
    ((l[d * 4] = Ct(Math.pow($ / 38, 0.72) * 0.93 + 0.05 * e() + 0.012 * Math.max(tt, 0))),
      (l[d * 4 + 1] = e()),
      (l[d * 4 + 2] = Math.pow(e(), 3.2)),
      (l[d * 4 + 3] = e()),
      d < 2 && ((l[d * 4] = 5e-4), (l[d * 4 + 2] = 0.75)),
      d++);
  }
  let x = d,
    v = 128,
    m = 256,
    g = new Float32Array(v * m),
    b = new Float32Array(v * m);
  for (let j = 0; j < x; j++) {
    let J = (((r[j * 3] + 13) / 26) * v) | 0,
      Pt = (((r[j * 3 + 2] + 9) / 52) * m) | 0;
    J >= 0 && Pt >= 0 && J < v && Pt < m && (g[Pt * v + J] += 0.4 + l[j * 4 + 2]);
  }
  let y = (j, J) => {
      let Pt = new Float32Array(v * m),
        $ = new Float32Array(v * m),
        tt = [],
        W = 0;
      for (let D = -J * 2; D <= J * 2; D++) {
        let z = Math.exp((-D * D) / (2 * J * J));
        (tt.push(z), (W += z));
      }
      for (let D = 0; D < m; D++)
        for (let z = 0; z < v; z++) {
          let pt = 0;
          for (let ht = -J * 2; ht <= J * 2; ht++) pt += tt[ht + J * 2] * j[D * v + Ct(z + ht, 0, v - 1)];
          Pt[D * v + z] = pt / W;
        }
      for (let D = 0; D < m; D++)
        for (let z = 0; z < v; z++) {
          let pt = 0;
          for (let ht = -J * 2; ht <= J * 2; ht++) pt += tt[ht + J * 2] * Pt[Ct(D + ht, 0, m - 1) * v + z];
          $[D * v + z] = pt / W;
        }
      return $;
    },
    S = y(g, 1),
    M = y(g, 5),
    w = new Uint16Array(v * m * 2),
    E = THREE.DataUtils.toHalfFloat;
  for (let j = 0; j < m; j++)
    for (let J = 0; J < v; J++) {
      let Pt = j * v + J,
        $ = -13 + (26 * (J + 0.5)) / v,
        tt = -9 + (52 * (j + 0.5)) / m;
      ((w[Pt * 2] = E(S[Pt] * 0.6 + M[Pt] * 0.8)),
        (w[Pt * 2 + 1] = E(Ct(Math.pow(Math.hypot($, tt) / 38, 0.72) * 0.93))));
    }
  let T = new THREE.DataTexture(w, v, m, THREE.RGFormat, THREE.HalfFloatType);
  ((T.minFilter = T.magFilter = THREE.LinearFilter), (T.needsUpdate = !0));
  let _ = t.target({ scale: 0.4 }),
    R = t.target({}),
    L = t.target({}),
    k = R,
    P = L,
    C = 0,
    A = !1,
    N = () => ({ value: new THREE.Vector3() }),
    G = { uRo: N(), uRt: N(), uUp: N(), uFw: N(), uTan: { value: 0.66 }, uAsp: { value: 1.78 } },
    B = { pRo: N(), pRt: N(), pUp: N(), pFw: N(), pTan: { value: 0.66 } },
    ot = {
      tN: { value: s },
      tG: { value: T },
      uSunI: { value: 0 },
      uAmb: { value: 0 },
      uTerm: { value: 50 },
      uTermW: { value: 20 },
      uSc: { value: 14 },
      uT: { value: 0 },
      uKin: { value: 0 },
      uGlowI: { value: 1 },
      uNSteps: { value: 116 },
      uZeta: { value: 1 },
      uFg: { value: 0 },
      uNight: { value: 0 },
      uSun: { value: new THREE.Vector3(-0.55, 0.24, 0.8).normalize() },
      uJit: { value: new THREE.Vector2() },
      uFrame: { value: 0 },
    },
    ut = t.pass(mR, { ...ot, ...G }),
    lt = t.pass(vR, {
      tC: _.texture,
      tH: null,
      uJit: ot.uJit,
      uLow: { value: new THREE.Vector2() },
      uReset: { value: 1 },
      ...G,
      ...B,
    }),
    Z = new THREE.Matrix4(),
    H = new THREE.BufferGeometry();
  (H.setAttribute("position", new THREE.BufferAttribute(r.subarray(0, x * 3), 3)),
    H.setAttribute("aS", new THREE.BufferAttribute(l.subarray(0, x * 4), 4)));
  let Y = new THREE.RawShaderMaterial({
      glslVersion: THREE.GLSL3,
      transparent: !0,
      depthTest: !1,
      depthWrite: !1,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uKin: ot.uKin,
        uT: ot.uT,
        tD: { value: null },
        uH: { value: 1080 },
        uGain: { value: 1 },
        uFlat: { value: 0.4 },
        uOcc: { value: 0 },
        uEmb: { value: 0 },
        uRoP: G.uRo,
        uTerm: ot.uTerm,
      },
      vertexShader: `precision highp float; in vec3 position; in vec4 aS; uniform mat4 modelViewMatrix,projectionMatrix; uniform float uKin,uT,uH,uGain,uFlat,uOcc,uEmb; uniform sampler2D tD; uniform vec3 uRoP; out vec3 vC; out float vR,vH,vF;
     void main(){ vec4 mv=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*mv; float dist=length(mv.xyz); vec2 u=gl_Position.xy/gl_Position.w*.5+.5; float td=textureLod(tD,u,0.).a; float vis=mix(1.,smoothstep(dist*.82-.2,dist*.90-.08,td),uOcc)*smoothstep(.016,.06,dist); float k=uKin-aS.x; float on=smoothstep(0.,.035,k); float fl=1.+2.2*exp(-k*22.)*on; float tw=.80+.20*sin(uT*(1.3+2.*aS.y)+aS.w*40.)*sin(uT*(.7+1.1*aS.w)+aS.y*30.); 
      float s=uH*(.0024+.012*aS.z*aS.z)/max(dist,.02)*1.0; float s0=clamp(s,1.35*uH/1080.,5.5*uH/1080.); float e=(.22+1.0*aS.z)*min(1.,.25+5./(dist+3.)); float pool=clamp(.055*uH/max(dist,.02)/1080.*1.,0.,1.); float big=clamp(uH*.011/max(dist,.02),0.,90.*uH/1080.); vH=smoothstep(6.,18.,big); gl_PointSize=mix(s0*2.6,max(big,s0*2.6),vH); vR=gl_PointSize/(s0*2.6); vF=uFlat; vC=mix(vec3(1.,.40,.10),vec3(1.,.62,.28),aS.y)*mix(vec3(1.),vec3(1.,.60,.16),uEmb)*e*on*fl*tw*vis*uGain; if(on<=0.||vis<=0.) gl_Position=vec4(2.,2.,2.,1.); }`,
      fragmentShader:
        "precision highp float; in vec3 vC; in float vR,vH,vF; out vec4 o; void main(){ vec2 p=gl_PointCoord*2.-1.; float r=dot(p*vR,p*vR); vec2 q=p/vec2(1.,max(vF,.12)); float h=dot(q,q); float pool=vH*.07*max(1./(1.+h*26.)-1./27.,0.)*step(h,1.); o=vec4(max(vC*(exp(-r*5.)*1.2-.008),0.)+vC*vec3(1.,.72,.5)*pool,1.); }",
    }),
    q = new THREE.Points(H, Y);
  q.frustumCulled = !1;
  let st = new THREE.Scene();
  st.add(q);
  let ct = [];
  {
    let j = new Map(),
      J = (tt, W) => tt * 4096 + W,
      Pt = 0.0115,
      $ = Array.from({ length: x }, (tt, W) => W).filter((tt) => Math.hypot(r[tt * 3], r[tt * 3 + 2]) < 2.6);
    for (let tt of $) {
      let W = Math.floor(r[tt * 3] / Pt) + 2e3,
        D = Math.floor(r[tt * 3 + 2] / Pt) + 2e3,
        z = !0;
      for (let ht = -1; ht <= 1 && z; ht++)
        for (let gt = -1; gt <= 1 && z; gt++)
          for (let dt of j.get(J(W + ht, D + gt)) || [])
            if (tt > 1 && Math.hypot(r[dt * 3] - r[tt * 3], r[dt * 3 + 2] - r[tt * 3 + 2]) < 0.0105) {
              z = !1;
              break;
            }
      if (!z) continue;
      ct.push(tt);
      let pt = J(W, D);
      if ((j.has(pt) ? j.get(pt).push(tt) : j.set(pt, [tt]), ct.length >= 5200)) break;
    }
  }
  let V = ct.length,
    ft = new Float32Array(V * 4),
    nt = new Float32Array(V * 4);
  ct.forEach((j, J) => {
    let Pt = r[j * 3],
      $ = r[j * 3 + 2],
      tt = ka(Pt, $),
      W = 0.006;
    (ft.set([Pt, tt, $, j < 2 ? 1.25 : 0.55 + 0.55 * l[j * 4 + 1]], J * 4),
      nt.set(
        [
          (ka(Pt + W, $) - ka(Pt - W, $)) / (2 * W),
          (ka(Pt, $ + W) - ka(Pt, $ - W)) / (2 * W),
          l[j * 4],
          l[j * 4 + 3],
        ],
        J * 4,
      ));
  });
  let Mt = new THREE.InstancedBufferGeometry();
  (Mt.setAttribute(
    "position",
    new THREE.BufferAttribute(
      new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, -1, 0, 1, 1, 0, -1, 1, 0]),
      3,
    ),
  ),
    Mt.setAttribute("aP", new THREE.InstancedBufferAttribute(ft, 4)),
    Mt.setAttribute("aN", new THREE.InstancedBufferAttribute(nt, 4)),
    (Mt.instanceCount = V));
  let Et = new THREE.RawShaderMaterial({
      glslVersion: THREE.GLSL3,
      transparent: !0,
      depthTest: !1,
      depthWrite: !1,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      uniforms: { uKin: ot.uKin, uT: ot.uT, tN: { value: s } },
      vertexShader:
        "precision highp float; in vec3 position; in vec4 aP,aN; uniform mat4 modelViewMatrix,projectionMatrix; uniform float uKin,uT; out vec2 vL,vW; out float vI; void main(){ float R=.014; vec2 o=position.xy*R; vec3 w=aP.xyz+vec3(o.x,o.x*aN.x+o.y*aN.y,o.y); vec4 mv=modelViewMatrix*vec4(w,1.); float dist=length((modelViewMatrix*vec4(aP.xyz,1.)).xyz); gl_Position=projectionMatrix*mv; float k=uKin-aN.z; float on=smoothstep(0.,.030,k)*(1.+.8*exp(-k*24.)); vI=aP.w*on*(.88+.12*sin(uT*(3.+2.*aN.w)+aN.w*40.))*smoothstep(.014,.05,dist)*smoothstep(3.2,1.2,dist); vL=position.xy*14.; vW=aP.xz*1000.+vL; if(vI<=.001) gl_Position=vec4(2.,2.,2.,1.); }",
      fragmentShader: `precision highp float; precision highp sampler3D; in vec2 vL,vW; in float vI; out vec4 o; uniform sampler3D tN; vec4 nz(vec3 p){ vec3 i=floor(p),f=p-i; f=f*f*(3.-2.*f); return textureLod(tN,(i+f+.5)/32.,0.); } float fo; vec4 w4;
     float ht(vec2 p){ vec4 a=nz(vec3(p*.62,1.)), b=nz(vec3(p.x*3.4+p.y*.8,p.y*3.4,5.)); return (a.x-.5)*.95*w4.y+(b.x-.5)*.34*w4.z+(b.y*b.z-.25)*.14*w4.z; }
     void main(){ float r=length(vL); if(r>14.) discard; fo=length(fwidth(vL))*.7; w4=1.-smoothstep(vec4(.35),vec4(1.2),fo*vec4(.22,.85,2.6,8.)); float h0=ht(vW), e=max(.10,fo*.7); vec3 N=normalize(vec3(-(ht(vW+vec2(e,0.))-h0)/e,1.,-(ht(vW+vec2(0.,e))-h0)/e)); float H=1.9; vec3 l=vec3(-vL.x,H-h0*.4,-vL.y); float r2=dot(l,l); vec3 ld=l/sqrt(r2); float nd=max(dot(N,ld)*.85+.15,0.); float sh=1.; for(int k=1;k<=2;k++){ float s=float(k)*.55/max(r,.6); if(s>.9) break; float y=h0+(H-h0)*s; sh*=smoothstep(-.10,.16,y-ht(vW+(-vL)*s)); } vec4 fn=nz(vec3(vW*1.3,7.)); float fr=smoothstep(.20,.90,fn.z*.55+fn.x*.45); vec3 alb=mix(vec3(.070,.056,.026),vec3(.36,.36,.36),fr*.8); float E=4.6/(r2+.6); o=vec4(vec3(1.,.50,.175)*alb*E*nd*mix(.25,1.,sh)*smoothstep(14.,5.,r)*vI,1.); }`,
    }),
    at = new THREE.Mesh(Mt, Et);
  ((at.frustumCulled = !1), st.add(at), (q.renderOrder = 2));
  let rt = -1,
    U = 0;
  return {
    U: ot,
    cam: G,
    N: x,
    pts: q,
    pm: Y,
    pScene: st,
    get tex() {
      return k.texture;
    },
    get target() {
      return k;
    },
    invalidate() {
      A = !1;
    },
    resize() {
      A = !1;
    },
    setCamera(j) {
      ((G.uTan.value = Math.tan((j.fov * Math.PI) / 360)), (G.uAsp.value = j.aspect), j.updateMatrixWorld());
      let J = j.matrixWorld.elements;
      (G.uRt.value.set(J[0], J[1], J[2]),
        G.uUp.value.set(J[4], J[5], J[6]),
        G.uFw.value.set(-J[8], -J[9], -J[10]),
        G.uRo.value.set(J[12], J[13], J[14]));
    },
    render(j, J) {
      let Pt = !A || J ? (i.headless ? 14 : 4) : 1;
      (!A || J) && (lt.u.uReset.value = 1);
      for (let $ = 0; $ < Pt; $++) {
        ((C = (C + 1) % 4096),
          (ot.uFrame.value = C % 256),
          ot.uJit.value.set(ob((C % 16) + 1, 2) - 0.5, ob((C % 16) + 1, 3) - 0.5),
          $ === 0 && Pt > 1 && (lt.u.uReset.value = 1),
          (ot.uNSteps.value = Math.round(116 * (0.7 + 0.3 * j.q))),
          ut.render(_),
          lt.u.uLow.value.set(_.width, _.height));
        let tt = P;
        ((P = k),
          (k = tt),
          (lt.u.tH.value = P.texture),
          lt.render(k),
          (lt.u.uReset.value = 0),
          B.pRo.value.copy(G.uRo.value),
          B.pRt.value.copy(G.uRt.value),
          B.pUp.value.copy(G.uUp.value),
          B.pFw.value.copy(G.uFw.value),
          (B.pTan.value = G.uTan.value));
      }
      A = !0;
    },
  };
}

export { ob, sb };
