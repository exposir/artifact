/**
 * [INPUT]: 依赖 three。
 * [OUTPUT]: 提供 1 度尺度、标尺网格、光线与 _b 标尺渲染器。
 * [POS]: 10-aim 的尺度层；把一束光线绘制为可读的距离标尺。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */
import * as THREE from "three";

interface RulerLineOptions {
  r?: number;
  min?: number;
  max?: number;
  c?: number[];
  i?: number;
  halo?: number;
  a?: number;
  b?: number;
  sa?: number;
  sb?: number;
  spread?: number;
  pad?: number;
}

var oi = Math.tan(Math.PI / 180),
  Ba = 28,
  F0 = 16,
  HR = `precision highp float; in vec2 vS; in vec3 vC; in vec3 vW; out vec4 o; uniform float uTime;
void main(){ float x=abs(vS.x); float c=max(vW.y,.55); float e=min(1.,vW.y/.55);
 float core=smoothstep(c+.6,c-.6,x)*e; float halo=vW.z*(exp(-x/(c*.9+1.6))*.20+exp(-x/(c*2.2+5.))*.05);
 float edge=smoothstep(1.,.15,x/vW.x); float q=vS.y; float pu=1.; pu+=.55*smoothstep(.86,1.,sin(q*.9-uTime*5.2)*.5+.5)*exp(-abs(q)*.03); pu+=.25*sin(q*.21-uTime*1.7);
 o=vec4(vC*(core+halo)*edge*max(pu,.4),0.); }`;
function _b(i) {
  let t = F0 * (Ba + 1) * 2,
    e = new Float32Array(t * 3),
    n = new Float32Array(t * 2),
    o = new Float32Array(t * 3),
    s = new Float32Array(t * 3),
    a = new THREE.BufferGeometry(),
    r = (A, N, G) => {
      let B = new THREE.BufferAttribute(N, G);
      return (B.setUsage(THREE.DynamicDrawUsage), a.setAttribute(A, B), B);
    },
    l = r("position", e, 3),
    c = r("aS", n, 2),
    u = r("aC", o, 3),
    f = r("aW", s, 3),
    h = new Uint16Array(F0 * Ba * 6);
  for (let A = 0, N = 0; A < F0; A++)
    for (let G = 0; G < Ba; G++) {
      let B = A * (Ba + 1) * 2 + G * 2;
      ((h[N++] = B),
        (h[N++] = B + 1),
        (h[N++] = B + 2),
        (h[N++] = B + 1),
        (h[N++] = B + 3),
        (h[N++] = B + 2));
    }
  a.setIndex(new THREE.BufferAttribute(h, 1));
  let d = new THREE.RawShaderMaterial({
      glslVersion: THREE.GLSL3,
      depthWrite: !1,
      depthTest: !0,
      transparent: !0,
      side: THREE.DoubleSide,
      blending: THREE.CustomBlending,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneFactor,
      uniforms: { uTime: { value: 0 } },
      vertexShader:
        "precision highp float; in vec3 position; in vec2 aS; in vec3 aC,aW; out vec2 vS; out vec3 vC,vW; void main(){ vS=aS; vC=aC; vW=aW; gl_Position=vec4(position,1.); }",
      fragmentShader: HR,
    }),
    p = new THREE.Mesh(a, d);
  ((p.frustumCulled = !1), (p.renderOrder = 20));
  let x = new THREE.Vector3(),
    v = new THREE.Vector3(),
    m = new THREE.Vector3(),
    g = 0,
    b = 1,
    y = 1,
    S = -1,
    M = -1,
    w = 0.02,
    E = 1080,
    T = 1920,
    _ = new THREE.BufferGeometry(),
    R = new Float32Array(9);
  _.setAttribute("position", new THREE.BufferAttribute(R, 3).setUsage(THREE.DynamicDrawUsage));
  let L = new Float32Array(6);
  _.setAttribute("aS", new THREE.BufferAttribute(L, 2).setUsage(THREE.DynamicDrawUsage));
  let k = new THREE.RawShaderMaterial({
      glslVersion: THREE.GLSL3,
      depthWrite: !1,
      depthTest: !0,
      transparent: !0,
      side: THREE.DoubleSide,
      blending: THREE.CustomBlending,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneFactor,
      uniforms: {
        uTime: { value: 0 },
        uA: { value: 1 },
        uC: { value: new THREE.Vector3(1, 0.86, 0.6) },
        uPos: { value: new THREE.Vector3() },
        uUnit: { value: 1 },
        uFl: { value: 1 },
      },
      vertexShader:
        "precision highp float; in vec3 position; in vec2 aS; uniform mat4 projectionMatrix,viewMatrix; out vec2 vS; out vec3 vP; void main(){ vS=aS; vP=position; gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.); }",
      fragmentShader: `precision highp float; in vec2 vS; in vec3 vP; out vec4 o; uniform float uTime,uA,uUnit,uFl; uniform vec3 uC; float h(float n){ return fract(sin(n*91.7)*4375.5); } float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); float n=i.x+i.y*57.; return mix(mix(h(n),h(n+1.),f.x),mix(h(n+57.),h(n+58.),f.x),f.y); }
    void main(){ float v=vS.y/max(vS.x,1e-5); if(v<0.||v>1.) discard; float d=length(vP); float th=0.; float fw=fwidth(v); float q=vP.x/uUnit;
     float n=vn(vec2(v*38.,q*.22-uTime*1.4)); float n2=vn(vec2(v*110.,q*.1-uTime*.9)); float lines=mix(.5,smoothstep(.45,.95,n)*.8+smoothstep(.6,1.,n2)*.7,smoothstep(.2,.02,fw*6.));
     float edge=exp(-v*26.)*.35+exp(-(1.-v)*20.)*1.; float fill=.10+.34*lines; float a=(edge*.6+fill*.5)*uA; a*=smoothstep(0.,.35,d/uUnit); a*=mix(1.,.35,smoothstep(8.,60.,d/uUnit)); o=vec4(uC*a,0.); }`,
    }),
    P = new THREE.Mesh(_, k);
  ((P.frustumCulled = !1), (P.renderOrder = 18));
  let C = new THREE.Scene();
  return (
    C.add(P, p),
    {
      scene: C,
      mesh: p,
      wedge: P,
      mat: d,
      wm: k,
      begin(A, N) {
        g = 0;
        let G = A.matrixWorld.elements;
        (x.set(G[0], G[1], G[2]), v.set(G[4], G[5], G[6]), m.set(-G[8], -G[9], -G[10]));
        let B = A.projectionMatrix.elements;
        ((b = B[0]),
          (y = B[5]),
          (S = B[10]),
          (M = B[14]),
          (w = A.near * 1.02),
          (E = i.H),
          (T = i.W),
          (d.uniforms.uTime.value = N),
          (k.uniforms.uTime.value = N));
      },
      line(
        A,
        N,
        G,
        B,
        ot,
        ut,
        {
          r: lt = 0.002,
          min: Z = 0.6,
          max: H = 1e4,
          c: Y,
          i: q = 1,
          halo: st = 1,
          a: ct = 1,
          b: V = 1,
          sa: ft = 0,
          sb: nt = 0,
          spread: Mt = 4,
          pad: Et = 14,
        }: RulerLineOptions = {},
      ) {
        if (g >= F0 || q <= 5e-4) return;
        let at = A * m.x + N * m.y + G * m.z,
          rt = B * m.x + ot * m.y + ut * m.z;
        if (at < w && rt < w) return;
        let U = 0,
          j = 1;
        (at < w && (U = (w - at) / (rt - at)), rt < w && (j = (w - at) / (rt - at)));
        let J = B - A,
          Pt = ot - N,
          $ = ut - G,
          tt = A + J * U,
          W = N + Pt * U,
          D = G + $ * U,
          z = A + J * j,
          pt = N + Pt * j,
          ht = G + $ * j;
        ((at = tt * m.x + W * m.y + D * m.z), (rt = z * m.x + pt * m.y + ht * m.z));
        let gt = ((tt * x.x + W * x.y + D * x.z) * b) / at,
          dt = ((tt * v.x + W * v.y + D * v.z) * y) / at,
          Kt = ((z * x.x + pt * x.y + ht * x.z) * b) / rt,
          Ot = ((z * v.x + pt * v.y + ht * v.z) * y) / rt,
          Ut = gt,
          O = dt,
          I = Kt,
          et = Ot,
          Tt = 0,
          vt = 1;
        {
          let Q = Kt - gt,
            Lt = Ot - dt,
            yt = (It, St) => {
              if (Math.abs(It) < 1e-9) return St >= 0;
              let _t = St / It;
              if (It < 0) {
                if (_t > vt) return !1;
                _t > Tt && (Tt = _t);
              } else {
                if (_t < Tt) return !1;
                _t < vt && (vt = _t);
              }
              return !0;
            };
          if (!(yt(-Q, gt + 1.25) && yt(Q, 1.25 - gt) && yt(-Lt, dt + 1.25) && yt(Lt, 1.25 - dt))) return;
          ((Ut = gt + Q * Tt), (O = dt + Lt * Tt), (I = gt + Q * vt), (et = dt + Lt * vt));
        }
        let zt = -(et - O) * E,
          Ft = (I - Ut) * T,
          wt = Math.hypot(zt, Ft) || 1;
        ((zt /= wt), (Ft /= wt));
        let mt = 1 / at,
          Dt = 1 / rt,
          it = g * (Ba + 1) * 2,
          Rt = ft + (nt - ft) * U,
          xt = ft + (nt - ft) * j,
          Wt = ct + (V - ct) * U,
          Xt = ct + (V - ct) * j;
        for (let Vt = 0; Vt <= Ba; Vt++) {
          let Q = Vt / Ba,
            Lt = Tt + (vt - Tt) * Q,
            yt = mt + (Dt - mt) * Lt,
            It = 1 / yt,
            St = Ut + (I - Ut) * Q,
            _t = O + (et - O) * Q,
            Yt = (Lt * Dt) / yt,
            jt = Rt + (xt - Rt) * Yt,
            le = Wt + (Xt - Wt) * Yt,
            ye = Math.min(H, lt * y * E * 0.5 * yt),
            Jt = Math.max(Z * 0.5, ye),
            te = Jt * Mt + Et,
            se = Math.min(0.99999, (-S * It + M) * yt);
          for (let ee = -1; ee <= 1; ee += 2, it++) {
            ((e[it * 3] = St + (zt * te * ee * 2) / T),
              (e[it * 3 + 1] = _t + (Ft * te * ee * 2) / E),
              (e[it * 3 + 2] = se),
              (n[it * 2] = ee * te),
              (n[it * 2 + 1] = jt));
            let me = q * le;
            ((o[it * 3] = Y[0] * me),
              (o[it * 3 + 1] = Y[1] * me),
              (o[it * 3 + 2] = Y[2] * me),
              (s[it * 3] = te),
              (s[it * 3 + 1] = Jt),
              (s[it * 3 + 2] = st));
          }
        }
        g++;
      },
      sheet(A, N, G, B, ot, ut, lt = B * oi) {
        ((R[0] = A),
          (R[1] = N),
          (R[2] = G),
          (R[3] = A + B),
          (R[4] = N),
          (R[5] = G),
          (R[6] = A + B),
          (R[7] = N),
          (R[8] = G + lt),
          (L[0] = 0),
          (L[1] = 0),
          (L[2] = B * oi),
          (L[3] = 0),
          (L[4] = B * oi),
          (L[5] = B * oi),
          (_.attributes.position.needsUpdate = !0),
          (_.attributes.aS.needsUpdate = !0),
          (k.uniforms.uA.value = ut),
          (k.uniforms.uUnit.value = ot),
          (P.visible = ut > 0.001));
      },
      draw(A, N) {
        (a.setDrawRange(0, g * Ba * 6),
          (p.visible = g > 0),
          (l.needsUpdate = c.needsUpdate = u.needsUpdate = f.needsUpdate = !0),
          i.draw(C, A, N, { clear: !1 }));
      },
    }
  );
}

export { oi, Ba, F0, HR, _b };
