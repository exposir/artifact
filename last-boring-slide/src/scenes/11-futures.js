import * as THREE from "three";
import { Ct, Do, K, Mr, Ve, bt, kt, ze } from "../engine/math.js";
import { Bn } from "../engine/gfx.js";

var B0 = `
precision highp float; precision highp int; precision highp sampler2D; precision highp sampler3D;
uniform float uTime,uT,uWorld,uMode,uWind,uCool,uOpen,uSea,uClip; uniform vec3 uSunL,uSunV,uCamP; uniform vec4 uDF,uDN; uniform sampler2D tBF,tBN,tNo; uniform vec2 uScr;
#define PI 3.14159265
float sat(float x){return clamp(x,0.,1.);} float lum(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
float h11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
float h12(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
vec3 sunC(){ return mix(vec3(3.1,2.35,1.55)*(1.+.22*uOpen),vec3(1.62,1.76,1.90),1.-uWorld)*mix(vec3(1),vec3(.86,.95,1.04),uCool*(1.-.4*uWorld)); }
vec3 skyBase(vec3 d){ float y=max(d.y,0.), m=max(dot(d,uSunV),0.); vec3 c;
 if(uWorld>.5){ c=mix(vec3(.15,.35,.66),vec3(.026,.105,.30),smoothstep(.02,.24,y)); vec3 hz=mix(vec3(.46,.58,.66),vec3(1.0,.70,.40),pow(m,8.)); c=mix(c,hz,exp(-y*17.)*.9); c+=vec3(.92,.76,.46)*pow(m,22.)*.07+vec3(1.,.70,.38)*(pow(m,80.)*.24+pow(m,520.)*.9)*(1.+.3*uOpen); }
 else { c=mix(vec3(.056,.072,.087),vec3(.021,.029,.039),smoothstep(.0,.26,y)); vec3 hz=mix(vec3(.112,.136,.156),vec3(.23,.262,.285),pow(m,10.)); c=mix(c,hz,exp(-y*15.)*.95); c+=vec3(.80,.91,1.)*(pow(m,40.)*.030+pow(m,420.)*.10+pow(m,3000.)*.35); c*=mix(vec3(1),vec3(.80,.92,1.06),uCool); }
 return c; }
vec3 ambient(vec3 n){ float u=n.y*.5+.5; return uWorld>.5? mix(vec3(.13,.13,.10),vec3(.26,.37,.58),u)+vec3(.19,.145,.085)*sat(n.z*.6+.4) : mix(vec3(.040,.050,.063),vec3(.112,.132,.154),u*u); }
vec4 baked(vec2 p){ vec2 n=(p-uDN.xy)*uDN.zw; vec2 f=(p-uDF.xy)*uDF.zw; vec2 e=abs(n-.5); if(max(e.x,e.y)<.492) return textureLod(tBN,n,0.); return textureLod(tBF,f,0.); }
float shadow(vec3 w,float soft){ vec4 b=baked(w.xz); float s=smoothstep(b.r-soft,b.r+soft,w.y+soft*.3); if(uWorld>.5) s*=mix(.36,1.,smoothstep(.28,.52,texture(tNo,w.xz*.0105+vec2(uT*.0022,uT*.0006)+.13).r+.12*uOpen)); return s; }
vec3 air(vec3 c,vec3 w){ vec3 v=w-uCamP; float d=length(v); v/=d; float hh=exp(-max(w.y,0.)*.045); float k=uWorld>.5?.0036:.0042; float t=1.-exp(-max(d-12.,0.)*k*hh*(1.+d*.0040)); vec3 a=skyBase(normalize(vec3(v.x,max(v.y,.0)*.5+.035,v.z))); return mix(c,a*(uWorld>.5?vec3(.86,.93,1.04):vec3(.95,1.,1.)),t); }
float gust(vec2 p){ vec2 q=p*.035+vec2(-.06,.022)*uT; float g=texture(tNo,q).r; return g*g*1.9+.25*texture(tNo,p*.16+vec2(-.2,.05)*uT).g; }
`,
  GR = `
out vec4 o; void fin(vec3 c,vec3 w){ if(uMode>.5){ o=vec4(w.y,0.,0.,1.); return; } if(uClip>.5&&w.y<uSea-.02) discard; o=vec4(min(air(c,w),vec3(60.)),1.); }
void finS(vec3 c){ o=vec4(min(c,vec3(60.)),1.); }
`;
function Lb(i) {
  let t = i.target({ w: 256, h: 256, mips: !0, wrap: THREE.RepeatWrapping, type: THREE.HalfFloatType });
  i.pass(
    Bn +
      `
   float n(vec2 p,float per){ vec2 i=floor(p),f=fract(p); f=f*f*f*(f*(f*6.-15.)+10.); vec2 a=mod(i,per),b=mod(i+1.,per); return mix(mix(hash12(a),hash12(vec2(b.x,a.y)),f.x),mix(hash12(vec2(a.x,b.y)),hash12(b),f.x),f.y); }
   float F(vec2 u,float per,float s){ float a=.5,v=0.; for(int i=0;i<5;i++){ v+=a*n(u*per+s*17.,per); per*=2.; a*=.5; } return v/.97; }
   float W(vec2 u,float per){ vec2 p=u*per,i=floor(p); float m=9.; for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ vec2 c=i+vec2(x,y); vec2 q=c+hash22(mod(c,per))-p; m=min(m,dot(q,q)); } return sqrt(m); }
   void main(){ o=vec4(smoothstep(.12,.88,F(vUv,4.,0.)),smoothstep(.1,.9,F(vUv,8.,3.)),W(vUv,16.),hash12(gl_FragCoord.xy)); }`,
  ).render(t);
  let n = 64,
    o = new Uint8Array(n * n * n * 2),
    s = new Float32Array(1024 * 32 * 4);
  {
    let f = 12345,
      h = () => {
        f = (Math.imul(f ^ (f >>> 15), 1 | f) + 1831565813) | 0;
        let d = f;
        return ((d = Math.imul(d ^ (d >>> 14), 61 | d)), ((d ^ (d >>> 11)) >>> 0) / 4294967296);
      };
    for (let d = 0; d < s.length; d++) s[d] = h();
  }
  let a = (f, h, d, p) => ((((f % p) + p) % p) + (((h % p) + p) % p) * 32 + (((d % p) + p) % p) * 1024) * 4,
    r = (f, h, d, p) => {
      let x = Math.floor(f),
        v = Math.floor(h),
        m = Math.floor(d),
        g = 9;
      for (let b = -1; b <= 1; b++)
        for (let y = -1; y <= 1; y++)
          for (let S = -1; S <= 1; S++) {
            let M = a(x + S, v + y, m + b, p),
              w = x + S + s[M] - f,
              E = v + y + s[M + 1] - h,
              T = m + b + s[M + 2] - d,
              _ = w * w + E * E + T * T;
            _ < g && (g = _);
          }
      return Math.sqrt(g);
    },
    l = (f) => f * f * f * (f * (f * 6 - 15) + 10),
    c = (f, h, d, p) => {
      let x = Math.floor(f),
        v = Math.floor(h),
        m = Math.floor(d),
        g = l(f - x),
        b = l(h - v),
        y = l(d - m),
        S = (w, E, T) => s[a(x + w, v + E, m + T, p) + 3],
        M = (w, E, T) => w + (E - w) * T;
      return M(
        M(M(S(0, 0, 0), S(1, 0, 0), g), M(S(0, 1, 0), S(1, 1, 0), g), b),
        M(M(S(0, 0, 1), S(1, 0, 1), g), M(S(0, 1, 1), S(1, 1, 1), g), b),
        y,
      );
    };
  for (let f = 0, h = 0; f < n; f++)
    for (let d = 0; d < n; d++)
      for (let p = 0; p < n; p++, h += 2) {
        let x = p / n,
          v = d / n,
          m = f / n,
          g =
            (c(x * 4, v * 4, m * 4, 4) * 0.5 +
              c(x * 8, v * 8, m * 8, 8) * 0.28 +
              c(x * 16, v * 16, m * 16, 16) * 0.16) /
            0.94,
          b = 1 - r(x * 4, v * 4, m * 4, 4),
          y = 1 - r(x * 9, v * 9, m * 9, 9),
          S = b * 0.62 + y * 0.38;
        ((S = S * 0.55 + g * 0.6),
          (o[h] = Math.max(0, Math.min(255, ((S - 0.22) / 0.72) * 255))),
          (o[h + 1] = Math.max(0, Math.min(255, (y * 0.7 + g * 0.3) * 255))));
      }
  let u = new THREE.Data3DTexture(o, n, n, n);
  return (
    (u.format = THREE.RGFormat),
    (u.type = THREE.UnsignedByteType),
    (u.minFilter = u.magFilter = THREE.LinearFilter),
    (u.wrapS = u.wrapT = u.wrapR = THREE.RepeatWrapping),
    (u.unpackAlignment = 1),
    (u.needsUpdate = !0),
    { noise: t.texture, vol: u }
  );
}
function t2(i, t) {
  let e = (n, o, s) => ({ value: new THREE.Vector3(n, o, s).normalize() });
  return {
    uTime: { value: 0 },
    uT: { value: 0 },
    uWorld: { value: i },
    uMode: { value: 0 },
    uWind: { value: 1 },
    uCool: { value: 0 },
    uOpen: { value: 0 },
    uSea: { value: 0 },
    uClip: { value: 0 },
    uSunL: e(0.78, 0.52, -0.34),
    uSunV: e(-0.022, 0.097, -1),
    uCamP: { value: new THREE.Vector3() },
    uDF: { value: new THREE.Vector4(-112, -176, 1 / 224, 1 / 216) },
    uDN: { value: new THREE.Vector4(-13, 11, 1 / 26, 1 / 18) },
    tBF: { value: null },
    tBN: { value: null },
    tNo: { value: t.noise },
    uScr: { value: new THREE.Vector2(1, 1) },
  };
}
function pn(i, t, e, n = {}) {
  let {
      uniforms: o = {},
      transparent: s = !1,
      side: a = THREE.FrontSide,
      depthWrite: r = !0,
      depthTest: l = !0,
      blending: c = THREE.NormalBlending,
      premult: u = !1,
    } = n,
    f = { ...i };
  for (let h in o) f[h] = o[h] && typeof o[h] == "object" && "value" in o[h] ? o[h] : { value: o[h] };
  return new THREE.RawShaderMaterial({
    glslVersion: THREE.GLSL3,
    uniforms: f,
    vertexShader:
      B0 +
      `uniform mat4 projectionMatrix,viewMatrix; in vec3 position;
` +
      t,
    fragmentShader: B0 + GR + e,
    transparent: s,
    side: a,
    depthWrite: r,
    depthTest: l,
    blending: c,
    premultipliedAlpha: u,
  });
}
function cn(i, t, e = 0) {
  let n = new THREE.Mesh(i, t);
  return ((n.frustumCulled = !1), (n.renderOrder = e), (n.matrixAutoUpdate = !1), n);
}
function Gn(i, t, e) {
  let n = new THREE.InstancedBufferGeometry();
  n.index = i.index;
  for (let o in i.attributes) n.setAttribute(o, i.attributes[o]);
  for (let o in e) {
    let [s, a, r] = e[o],
      l = new THREE.InstancedBufferAttribute(s, a);
    (r && l.setUsage(THREE.DynamicDrawUsage), n.setAttribute(o, l));
  }
  return ((n.instanceCount = t), n);
}
function e2(i, t, e, n, o, s, a = []) {
  let r = e[n].value,
    l = r.x,
    c = r.y,
    u = 1 / r.z,
    f = 1 / r.w,
    h = i.target({ w: o, h: o, depth: !0, type: THREE.FloatType }),
    d = i.target({ w: o, h: o, type: THREE.HalfFloatType }),
    p = new THREE.OrthographicCamera(-u / 2, u / 2, f / 2, -f / 2, 1, 200);
  (p.position.set(l + u / 2, 120, c + f / 2),
    p.up.set(0, 0, 1),
    p.rotation.set(-Math.PI / 2, 0, 0),
    p.updateMatrixWorld(!0));
  let x = a.map((b) => b.visible);
  (a.forEach((b) => (b.visible = !1)), (e.uMode.value = 1));
  let v = e.tBF.value,
    m = e.tBN.value;
  ((e.tBF.value = e.tBF.value || null),
    i.r.setRenderTarget(h),
    i.r.setClearColor(0, 1),
    i.r.clear(!0, !0, !1),
    i.r.render(t, p),
    (e.uMode.value = 0),
    a.forEach((b, y) => (b.visible = x[y])));
  let g = i.pass(
    `uniform sampler2D tA; uniform vec3 uL; uniform vec2 uWD; uniform float uStep;
   float H(vec2 u){ return texture(tA,vec2(u.x,1.-u.y)).r; } // u.y grows with z
   void main(){ vec2 u=vec2(vUv.x,vUv.y); float h0=H(u); vec2 dir=normalize(uL.xz); float tn=uL.y/length(uL.xz); float S=-20.; float t=uStep*1.2;
    for(int i=0;i<110;i++){ vec2 q=u+dir*t/uWD; if(any(greaterThan(abs(q-.5),vec2(.5))))break; S=max(S,H(q)-t*tn); t*=1.045; t+=uStep*.35; }
    float ao=0.,wS=0.; for(int k=0;k<40;k++){ float a=float(k)*2.399963, r=uStep*(1.+float(k)*float(k)*.05); vec2 q=u+vec2(cos(a),sin(a))*r/uWD; float e=atan(max(0.,H(q)-h0-.01)/r)/1.5708; ao+=e; wS+=1.; }
    o=vec4(S,clamp(1.-ao/wS*1.35,0.,1.),h0,1.); }`,
    { tA: h.texture, uL: s, uWD: new THREE.Vector2(u, f), uStep: u / o },
  );
  return (g.render(d), g.dispose(), { out: d, h });
}
var ho = { x: 0, y: 7.2, z: 34, tan: Math.tan((17 * Math.PI) / 180) },
  Ib = 0,
  Nb = -0.9,
  xi = { x: -1.72, z: 19.6 },
  ea = new Uint8Array(512);
{
  let i = ze(77),
    t = Array.from({ length: 256 }, (e, n) => n);
  for (let e = 255; e > 0; e--) {
    let n = (i() * (e + 1)) | 0;
    [t[e], t[n]] = [t[n], t[e]];
  }
  for (let e = 0; e < 512; e++) ea[e] = t[e & 255];
}
var qR = (i, t) => {
    let e = Math.floor(i),
      n = Math.floor(t),
      o = i - e,
      s = t - n,
      a = o * o * o * (o * (o * 6 - 15) + 10),
      r = s * s * s * (s * (s * 6 - 15) + 10),
      l = e & 255,
      c = n & 255,
      u = ea[ea[l] + c],
      f = ea[ea[l + 1] + c],
      h = ea[ea[l] + c + 1],
      d = ea[ea[l + 1] + c + 1];
    return (u + (f - u) * a + (h - u) * r + (u - f - h + d) * a * r) / 127.5 - 1;
  },
  Yi = (i, t, e = 4) => {
    let n = 0,
      o = 0.5;
    for (let s = 0; s < e; s++) {
      n += o * qR(i, t);
      let a = i * 1.6 - t * 1.2;
      ((t = i * 1.2 + t * 1.6 + 7.3), (i = a + 3.1), (o *= 0.5));
    }
    return n;
  },
  Dr = (i, t, e) => {
    let n = Math.max(e - Math.abs(i - t), 0) / e;
    return Math.max(i, t) + n * n * e * 0.25;
  },
  vi = (i, t, e) => kt(Ct((e - i) / (t - i)));
function n2(i, t, e) {
  let n = -9;
  for (let o = 0; o < e.length - 1; o++) {
    let s = e[o],
      a = e[o + 1],
      r = a[0] - s[0],
      l = a[1] - s[1],
      c = Ct(((i - s[0]) * r + (t - s[1]) * l) / (r * r + l * l)),
      u = s[0] + r * c - i,
      f = s[1] + l * c - t,
      h = K(s[3], a[3], c),
      d = K(s[2], a[2], c),
      p = (u * u + f * f) / (h * h);
    n = Math.max(n, (d + 3.4) * Math.exp(-p) - 3.4);
  }
  return n;
}
var WR = [
    [-52, 16, 9, 15],
    [-40, -10, 12, 15],
    [-33, -32, 11, 13],
    [-42, -70, 16, 18],
    [-60, -95, 18, 22],
  ],
  XR = [
    [60, -22, 15, 15],
    [42, -28, 12.5, 12],
    [27, -35, 9.5, 9.5],
    [15, -40, 6.2, 7],
    [8, -42, 4.4, 5],
    [4, -42.6, 2.2, 4],
  ],
  YR = [
    [40, 14, 8, 12],
    [32, -2, 9.5, 11],
    [30, -12, 6, 8],
  ],
  zb = [
    [4.6, 28],
    [3.4, 25.6],
    [1.6, 23.6],
    [0.1, 21.8],
    [-0.55, 20.4],
    [0.2, 19],
    [2.2, 18.2],
    [4.6, 17.6],
    [7, 16.4],
    [9, 14.8],
    [10.4, 13],
  ];
function wh(i) {
  let t = zb.length - 1,
    e = Ct(i) * t,
    n = Math.min(t - 1, Math.floor(e)),
    o = e - n,
    s = (f) => zb[Ct(f, 0, t)],
    a = s(n - 1),
    r = s(n),
    l = s(n + 1),
    c = s(n + 2),
    u = (f) =>
      0.5 *
      (2 * r[f] +
        (-a[f] + l[f]) * o +
        (2 * a[f] - 5 * r[f] + 4 * l[f] - c[f]) * o * o +
        (-a[f] + 3 * r[f] - 3 * l[f] + c[f]) * o * o * o);
  return [u(0), u(1)];
}
var i2 = Array.from({ length: 90 }, (i, t) => wh(t / 89)),
  o2 = (i, t) => {
    if (t < 11 || t > 31 || i < -3 || i > 13) return 9;
    let e = 81;
    for (let n = 0; n < i2.length; n++) {
      let o = i2[n][0] - i,
        s = i2[n][1] - t,
        a = o * o + s * s;
      a < e && (e = a);
    }
    return Math.sqrt(e);
  },
  Mh = (i, t) =>
    vi(0, 1, 1 - Math.hypot((i + 22) / 11, (t + 16) / 17)) * vi(-0.2, 0.5, 1) +
    vi(0, 0.9, 1 - Math.hypot((i - 21) / 5, (t - 1) / 9)),
  Tc = (i, t) => vi(0, 0.5, 1 - Math.hypot((i - 17.5) / 15, (t + 35) / 8.5));
function Sh(i, t) {
  let e = Yi(i * 0.045 + 4, t * 0.045, 3) * 5,
    n = Yi(i * 0.045 - 9, t * 0.045 + 5, 3) * 5,
    o = i + e,
    s = t + n,
    a = -3.6;
  if (
    ((a = Dr(a, n2(o, s, WR), 2)),
    (a = Dr(a, n2(i + e * 0.35, t + n * 0.35, XR), 1.6)),
    (a = Dr(a, n2(o, s, YR), 2)),
    (a = Dr(
      a,
      (1.9 + 3.4) * Math.exp(-(((i + e * 0.3 - 9.3) / 4.4) ** 2 + ((t + n * 0.3 + 10) / 3.4) ** 2)) - 3.4,
      1,
    )),
    (a = Dr(
      a,
      (1.1 + 3.4) * Math.exp(-(((i + e * 0.3 + 9) / 2.2) ** 2 + ((t + n * 0.3 + 27) / 2) ** 2)) - 3.4,
      1,
    )),
    t < -60)
  ) {
    let d = vi(8, 34, Math.abs(i + 5 + e * 0.6)),
      p = 1 - Math.abs(Yi(i * 0.022 + 11, t * 0.03, 5)) * 1.9,
      x = vi(-72, -118, t) * d;
    a = Dr(
      a,
      x * (7 + 17 * Math.max(0, p) * vi(0, 60, Math.abs(i))) * (0.55 + 0.45 * vi(0, 1, p)) - 3.4 * (1 - x),
      2,
    );
  }
  a += Yi(i * 0.16, t * 0.16, 4) * 0.17 * Ct(a + 2.4, 0, 7);
  let r = vi(0, 1, 1 - Math.hypot((i + 17) / 9, (t + 27) / 10));
  if (r > 0 && a > -1 && a < 6) {
    let d = (a + 1) / 7;
    a = K(a, -1 + 7 * vi(0.16, 0.6, d), r * 0.85);
  }
  let l =
      (i < -1.7
        ? 4.4 - 0.085 * (i + 1.7)
        : 4.4 - 0.02 * (i + 1.7) - 0.19 * Math.max(0, i - 0.2) - 0.012 * Math.max(0, i - 2) ** 2) +
      (t > 20 ? 0.03 * (t - 20) : 0),
    c = 16.6 + Yi(i * 0.2, 3, 3) * 1.6 - 0.1 * Math.max(0, i),
    u = K(-3.6, l, vi(c - 7.5, c + 1.4, t)) + Yi(i * 0.33, t * 0.33, 3) * 0.22,
    f = vi(6, 12, t);
  a = K(a, Dr(a, u, 0.8), f);
  let h = Math.hypot(i - xi.x, t - xi.z);
  return ((a = K(a, Math.max(a, 4.46), vi(1.6, 0.3, h) * 0.8)), a);
}
function En(i, t) {
  let e = Sh(i, t),
    n = Math.min(1, Mh(i, t));
  if (n > 0.01 && e > 0.35 && e < 7.5) {
    let a = e / 0.42,
      r = Math.floor(a),
      l = a - r;
    e = K(e, (r + vi(0.62, 0.98, l)) * 0.42, n * 0.9);
  }
  let o = Tc(i, t);
  if (o > 0.01 && e > 0.3) {
    let a = e / 0.42,
      r = Math.floor(a),
      l = a - r;
    e = K(e, (r + vi(0.62, 0.96, l)) * 0.42, o * 0.9);
  }
  return e;
}
function s2(i, t = 480, e = 570, n = 4, o = 235, s = 0.95) {
  let a = (t + 1) * (e + 1),
    r = new Float32Array(a * 3),
    l = new Float32Array(a * 3),
    c = new Float32Array(a * 4),
    u = 0,
    f = new Float32Array(a);
  for (let v = 0; v <= t; v++) {
    let m = n * Math.pow(o / n, v / t),
      g = ho.z - m;
    for (let b = 0; b <= e; b++, u++) {
      let y = m * s * ((2 * b) / e - 1),
        S = i(y, g);
      ((f[u] = S),
        (r[u * 3] = y),
        (r[u * 3 + 1] = S),
        (r[u * 3 + 2] = g),
        (c[u * 4] = o2(y, g)),
        (c[u * 4 + 1] = Math.min(1, Mh(y, g))),
        (c[u * 4 + 2] = a2(y, g, S)),
        (c[u * 4 + 3] = Tc(y, g)));
    }
  }
  let h = (v, m) => Ct(v, 0, t) * (e + 1) + Ct(m, 0, e);
  for (let v = 0, m = 0; v <= t; v++)
    for (let g = 0; g <= e; g++, m++) {
      let b = h(v, g - 1),
        y = h(v, g + 1),
        S = h(v - 1, g),
        M = h(v + 1, g),
        w = r[y * 3] - r[b * 3] || 1,
        E = (f[y] - f[b]) / w,
        T = r[M * 3 + 2] - r[S * 3 + 2],
        _ = r[m * 3],
        R = f[S],
        k = (f[M] - R - E * (r[M * 3] - r[S * 3])) / T,
        P = 1 / Math.hypot(E, 1, k);
      ((l[m * 3] = -E * P), (l[m * 3 + 1] = P), (l[m * 3 + 2] = -k * P));
    }
  let d = new Uint32Array(t * e * 6),
    p = 0;
  for (let v = 0; v < t; v++)
    for (let m = 0; m < e; m++) {
      let g = v * (e + 1) + m,
        b = g + 1,
        y = g + e + 1,
        S = y + 1;
      ((d[p++] = g), (d[p++] = b), (d[p++] = y), (d[p++] = b), (d[p++] = S), (d[p++] = y));
    }
  let x = new THREE.BufferGeometry();
  return (
    x.setAttribute("position", new THREE.BufferAttribute(r, 3)),
    x.setAttribute("normal", new THREE.BufferAttribute(l, 3)),
    x.setAttribute("aM", new THREE.BufferAttribute(c, 4)),
    x.setIndex(new THREE.BufferAttribute(d, 1)),
    x
  );
}
function a2(i, t, e) {
  if (e < 0.55 || t > 13) return 0;
  let n = Yi(i * 0.09 + 20, t * 0.09 - 8, 3),
    o = vi(-0.22, 0.12, n + 0.04 * Math.max(0, e - 3));
  return (
    (o *= 1 - Math.min(1, Mh(i, t) * 1.15)),
    (o *= 1 - vi(0.22, 0.55, Tc(i, t))),
    (o *= vi(0.5, 0.9, e)),
    (o *= 1 - vi(13, 19, e + n * 4)),
    o
  );
}
var KR = () => {
    let i = new THREE.BufferGeometry();
    return (
      i.setAttribute(
        "position",
        new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3),
      ),
      i
    );
  },
  jR = B0.replace("uniform float uTime,uT,", "uniform float uT,").replace(
    "precision highp sampler2D; precision highp sampler3D;",
    "",
  );
function Fb(i, t, e, n) {
  let o = i.target({ scale: 0.42 }),
    s = i.target({ scale: 0.42 }),
    a = o,
    r = s,
    l = 0,
    c = new THREE.Matrix4(),
    u = new THREE.Matrix4(),
    f = new THREE.Matrix4(),
    h = i.pass(
      jR +
        `uniform sampler3D tV; uniform sampler2D tPrev; uniform mat4 uIVP,uPVP; uniform float uFr,uBl,uSt; uniform vec3 uLc;
   const float Y0=15.,Y1=54.;
   const vec4 BL[13]=vec4[13](vec4(-118.,-225.,42.,.50),vec4(-62.,-255.,34.,.56),vec4(-190.,-190.,56.,1.),vec4(62.,-236.,32.,.66),vec4(118.,-200.,46.,.66),vec4(186.,-172.,52.,.72),vec4(22.,-285.,32.,.50),vec4(-22.,-310.,26.,.40),vec4(250.,-200.,60.,1.),vec4(-262.,-210.,60.,.95),vec4(150.,-250.,50.,.82),vec4(-92.,-172.,15.,.36),vec4(88.,-168.,15.,.34));
   float cover(vec2 p){ float n=texture(tNo,(p+vec2(uT*.2,0.))*.0105+vec2(.7,.2)).r; float m=0.; for(int i=0;i<13;i++){ vec2 c=BL[i].xy; c.x=mod(c.x-uT*.2+300.,600.)-300.; vec2 q=(p-c)/BL[i].z; q.y*=1.1; m=max(m,(1.-dot(q,q))*BL[i].w*smoothstep(300.,255.,abs(c.x))); } return clamp(m*(.45+1.1*n),0.,1.); }
   float dens(vec3 p,bool fine,out float h){ h=(p.y-Y0)/(Y1-Y0); if(h<0.||h>1.) return 0.; float c=cover(p.xz); if(c<.03) return 0.; float top=min(c*1.15,1.); float pr=smoothstep(0.,.05,h)*(1.-smoothstep(top*.45,top+.03,h)); if(pr<=.01) return 0.;
     vec3 w=p+vec3(uT*.22,0.,uT*.05); float b=smoothstep(.16,.80,texture(tV,w*vec3(.0125,.0165,.0125)).r); float d=b-(1.-pr*(.44+.34*sqrt(c))); if(d<=0.) return 0.; if(fine){ float e=texture(tV,w*.052+vec3(0.,-uT*.004,0.)).g; float e2=texture(tV,w*.085+.3).g; d-=(e*.62+e2*.38)*.36*(1.-smoothstep(.05,.42,d)); } return clamp(d*3.6,0.,1.); }
   void main(){ vec4 f=uIVP*vec4(vUv*2.-1.,1.,1.); vec3 rd=normalize(f.xyz/f.w-uCamP); vec4 res=vec4(0.,0.,0.,0.);
     if(rd.y>.012){ float t0=(Y0-uCamP.y)/rd.y,t1=min((Y1-uCamP.y)/rd.y,360.); if(t0<t1){ float jit=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))+uFr*.61803); float n=uSt; float gr=pow(t1/t0,1./n)-1.; float T=1.; vec3 C=vec3(0.); float t=t0*(1.+gr*jit); float dt=t*gr; float m=dot(rd,uLc); float ph=.72+.5*pow(sat(dot(rd,uSunV)),10.); float wd=0.,ws=0.;
       for(int i=0;i<72;i++){ if(float(i)>=n||T<.02||t>t1) break; vec3 p=uCamP+rd*t; float h; dt=t*gr; float d=dens(p,true,h); if(d>.005){ float od=0.; float ls=1.3; vec3 q=p; for(int k=0;k<5;k++){ q+=uLc*ls; float hh; od+=dens(q,k<2,hh)*ls; ls*=1.55; } float sh=exp(-od*.30)*.72+exp(-od*.06)*.28; float pw=1.-exp(-d*3.2); vec3 amb=mix(vec3(.34,.40,.50),vec3(.66,.74,.88),smoothstep(0.,.6,h))*.70; vec3 L=vec3(2.35,1.98,1.56)*(1.+.2*uOpen)*sh*ph*(.6+.4*pw)+amb; float a=1.-exp(-d*dt*.55); C+=T*a*L; wd+=T*a*t; ws+=T*a; T*=1.-a; } t+=dt; }
       float al=1.-T; if(ws>0.){ float dd=wd/ws; float fg=1.-exp(-max(dd-90.,0.)*.0034); vec3 hz=skyBase(normalize(vec3(rd.x,.03+rd.y*.35,rd.z))); C=mix(C,hz*al,fg*.62); } res=vec4(C,al); } }
     vec4 pc=uPVP*vec4(uCamP+rd*100.,1.); vec2 pu=pc.xy/pc.w*.5+.5; if(uBl<1.&&all(greaterThan(pu,vec2(0.)))&&all(lessThan(pu,vec2(1.)))) res=mix(texture(tPrev,pu),res,uBl); o=res; }`,
      {
        ...t,
        tV: { value: e.vol },
        tPrev: { value: null },
        uIVP: { value: f },
        uPVP: { value: c },
        uFr: 0,
        uBl: 1,
        uSt: 34,
        uLc: new THREE.Vector3(0.8, 0.52, 0.1).normalize(),
      },
    ),
    d = 0;
  return {
    get tex() {
      return a.texture;
    },
    fit() {
      let p = Math.min(0.42, 806 / i.W);
      for (let x of [o, s])
        Math.abs(x._scale - p) > 0.001 &&
          ((x._scale = p),
          x.setSize(Math.max(1, Math.round(i.W * p)), Math.max(1, Math.round(i.H * p))),
          (l = 0));
    },
    reset() {
      l = 0;
    },
    render(p, x, v) {
      (t.uCamP.value.copy(p.position),
        u.multiplyMatrices(p.projectionMatrix, p.matrixWorldInverse),
        f.copy(u).invert());
      let m = l ? 1 : n ? 16 : 6;
      h.u.uSt.value = Math.round(46 * Math.max(0.7, x));
      for (let g = 0; g < m; g++) {
        let b = a;
        ((a = r),
          (r = b),
          (h.u.tPrev.value = r.texture),
          (h.u.uFr.value = d++ % 64),
          (h.u.uBl.value = l ? 0.13 : 1 / (g + 1)),
          h.u.uPVP.value.copy(l ? c : u));
        let y = Math.max(0, Math.floor((v - 0.05) * a.width));
        ((a.scissorTest = !0),
          a.scissor.set(y, 0, a.width - y, a.height),
          h.render(a),
          (a.scissorTest = !1),
          !l && g === m - 1 && (l = 1));
      }
      c.copy(u);
    },
  };
}
function r2(i, t) {
  return cn(
    KR(),
    pn(
      i,
      "out vec2 vN; void main(){ vN=position.xy; gl_Position=vec4(position.xy,1.,1.); }",
      Bn +
        `in vec2 vN; uniform mat4 uIV,uCVP; uniform sampler2D tCl; uniform float uMain;
   vec3 rect(vec2 p,vec2 sz,float fill){ vec2 c=p/sz; vec2 f=abs(fract(c)-.5)*sz; vec2 hs=sz*.5*fill; vec2 d=f-hs; float aa=length(fwidth(p))*.8+1e-5; float m=smoothstep(aa,-aa,max(d.x,d.y)); return vec3(m,floor(c)); }
   void main(){ vec4 f=uIV*vec4(vN,1.,1.); vec3 d=normalize(f.xyz/f.w-uCamP); if(uMode>.5) discard; vec3 c=skyBase(d); float m=dot(d,uSunV); float ang=acos(clamp(m,-1.,1.)); vec4 cl=vec4(0.);
   if(uWorld>.5){ vec2 q=d.xz/(d.y+.16); float ci=texture(tNo,q*vec2(.10,.22)+vec2(uT*.0016,0.)).r*texture(tNo,q*vec2(.5,.16)+7.).g; c=mix(c,vec3(.98,.92,.86),smoothstep(.22,.62,ci)*.10*smoothstep(-.25,.15,d.x)*smoothstep(.05,.2,d.y)); c+=vec3(1.,.74,.40)*(3.2*smoothstep(.0205,.0150,ang)+.9*exp(-ang*38.));
     vec4 pc=uCVP*vec4(uCamP+(uMain>.5?d:vec3(d.x,d.y,d.z))*100.,1.); vec2 pu=pc.xy/pc.w*.5+.5; vec2 tx=1./vec2(textureSize(tCl,0)); pu=clamp(pu,.002,.998); cl=texture(tCl,pu)*.36; for(int i=0;i<4;i++){ vec2 o2=i==0?vec2(1.1,.4):i==1?vec2(-.4,1.1):i==2?vec2(-1.1,-.4):vec2(.4,-1.1); cl+=texture(tCl,pu+o2*tx)*.16; } c=c*(1.-cl.a)+cl.rgb; }
   else { // the swarm: perfect lattices overhead, all moving at exactly one speed
     float k=0.; vec2 q=d.xz/(max(d.y,0.)+.035); vec3 sw=vec3(0.); for(int i=0;i<3;i++){ float fi=float(i); float sc=fi<.5?.95:fi<1.5?1.9:3.4; vec2 p=q*sc+vec2(uTime*.018*(1.-fi*.28),uTime*.011*(fi-1.)); vec3 r=rect(p,vec2(.32,.18),.62); float fade=smoothstep(.06,.17,d.y)*smoothstep(.12,.0,length(fwidth(p))); float tw=.55+.45*sin(dot(r.yz,vec2(.21,.33))-uTime*.25); k+=r.x*fade*tw*(.34-.05*fi); sw+=r.x*fade*tw*mix(vec3(.70,.84,1.),vec3(.9,.95,1.),fi*.5); }
     c*=1.-min(k,.5)*.62; float dk=smoothstep(.0050,.0040,ang); vec2 sp=vec2(d.x-uSunV.x,d.y-uSunV.y)+vec2(uTime*.00075,uTime*.0001); vec3 lt=rect(sp,vec2(.0128,.0072),.90); float gl=exp(-ang*34.); c*=mix(1.,1.-.62*lt.x,smoothstep(.16,.02,ang)); c+=vec3(.80,.91,1.)*gl*(1.-lt.x)*.20; c+=vec3(.86,.95,1.)*dk*(4.2-1.8*lt.x); c+=vec3(.80,.91,1.)*exp(-ang*150.)*.35; }
   finS(c); }`,
      {
        uniforms: { uIV: new THREE.Matrix4(), uCVP: new THREE.Matrix4(), tCl: null, uMain: 1, ...t },
        depthWrite: !1,
      },
    ),
    60,
  );
}
function l2(i, t) {
  let o = [],
    s = new THREE.BufferGeometry();
  for (let r = 0; r <= 150; r++) {
    let l = 8 * Math.pow(60, r / 150);
    for (let c = 0; c <= 8; c++) o.push(l * 1.1 * ((2 * c) / 8 - 1), 0, 34 - l);
  }
  let a = [];
  for (let r = 0; r < 150; r++)
    for (let l = 0; l < 8; l++) {
      let c = r * 9 + l;
      a.push(c, c + 1, c + 8 + 1, c + 1, c + 8 + 2, c + 8 + 1);
    }
  return (
    s.setAttribute("position", new THREE.BufferAttribute(new Float32Array(o), 3)),
    s.setIndex(a),
    cn(
      s,
      pn(
        i,
        "out vec3 vW; void main(){ vW=vec3(position.x,uSea,position.z); gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.); }",
        `in vec3 vW; uniform sampler2D tR; uniform mat4 uRM;
   float wh(vec2 p,float t){ return texture(tNo,p*.055+vec2(-t*.010,t*.004)).r*1.5+texture(tNo,vec2(p.x*.8-p.y*.6,p.x*.6+p.y*.8)*.14+vec2(t*.014,-t*.012)).g*.75+texture(tNo,p*.40+vec2(-t*.034,t*.02)).g*.34; }
   vec2 wv(vec2 p,float t){ float e=.10+.0015*length(p-uCamP.xz); float h=wh(p,t); return vec2(wh(p+vec2(e,0.),t)-h,wh(p+vec2(0.,e),t)-h)/e; }
   vec3 refl(vec3 w,vec2 off){ vec4 q=uRM*vec4(w,1.); vec2 u=q.xy/q.w+off; return texture(tR,clamp(u,.002,.998)).rgb; }
   void main(){ vec3 V=uCamP-vW; float d=length(V); V/=d; vec4 b=baked(vW.xz); vec2 fe=abs((vW.xz-uDF.xy)*uDF.zw-.5); float dep=max(fe.x,fe.y)>.49?6.:uSea-b.b; 
    if(uWorld>.5){ float g=gust(vW.xz); vec2 n2=wv(vW.xz,uT); float amp=(.085+.13*g*uWind)*smoothstep(0.,1.2,dep); vec3 N=normalize(vec3(n2.x*amp,1.,n2.y*amp)); float fr=.03+.97*pow(1.-max(dot(V,normalize(mix(vec3(0.,1.,0.),N,.8))),.0),5.); fr=min(fr,.80); float ds=1./(1.+d*.02);
      vec3 rc=refl(vW,vec2(n2.x,n2.y*1.7)*amp*.15*ds); 
      vec3 shal=vec3(.055,.34,.33),deep=vec3(.008,.085,.135); vec3 wc=mix(shal,deep,smoothstep(.1,2.6,dep)); wc=mix(vec3(.46,.42,.30),wc,smoothstep(.0,.45,dep)); float sh=shadow(vW,.5); wc*=.35+.75*sh; wc+=vec3(.0,.05,.045)*g; 
      vec3 c=mix(wc,rc,fr); vec3 H=normalize(V+uSunV); float nd=max(dot(normalize(vec3(n2.x*amp*1.35,1.,n2.y*amp*1.3)),H),0.); float sp=pow(nd,420.)*5.+pow(nd,70.)*.22; c+=vec3(1.,.72,.40)*sp*1.3*(1.+.4*uOpen)*(1.-.5*uCool);
      vec3 H2=normalize(V+uSunL); c+=sunC()*pow(max(dot(N,H2),0.),260.)*.25;
      float fo=texture(tNo,vW.xz*.22+vec2(uT*.012,0.)).g; float ph=dep*3.4-uT*.55+fo*2.6; float line=smoothstep(.72,.98,sin(ph)*.5+.5)*smoothstep(.95,.1,dep); float foam=max(smoothstep(.22,.02,dep+ (fo-.5)*.35),line*.75*smoothstep(.35,.6,fo)); float cap=smoothstep(.70,.80,texture(tNo,vW.xz*vec2(.5,.9)+vec2(-uT*.05,uT*.01)).g*.75+texture(tNo,vW.xz*2.1).g*.25)*smoothstep(.35,.8,g)*.35*smoothstep(80.,20.,d); c=mix(c,vec3(.86,.90,.90)*(.55+.5*sh),clamp(foam+cap,0.,.9)); fin(c,vW); }
    else { // glass
      float fr=.38+.62*pow(1.-max(V.y,0.),3.); vec2 off=vec2(0.); float rip=sin(length(vW.xz-vec2(6.1,-41.))*.55-uTime*.35); off.y=rip*.00035; vec3 rc=refl(vW,off); vec3 wc=mix(vec3(.11,.13,.15),vec3(.010,.016,.022),smoothstep(.0,2.0,dep)); wc*=.6+.4*shadow(vW,.4); vec3 c=mix(wc,rc*vec3(.94,.97,1.),fr); vec3 H=normalize(V+uSunV);  
      c=mix(c,vec3(.30,.34,.38),smoothstep(.05,.0,abs(dep-.03))*.5); fin(c,vW); } }`,
        { uniforms: { tR: null, uRM: new THREE.Matrix4() } },
      ),
      30,
    )
  );
}
var Rn = class {
  constructor() {
    ((this.p = []), (this.n = []), (this.g = []));
  }
  tri(t, e, n, o = [0, 0, 0, 0], s = null) {
    let a;
    if (!s) {
      let r = [e[0] - t[0], e[1] - t[1], e[2] - t[2]],
        l = [n[0] - t[0], n[1] - t[1], n[2] - t[2]];
      a = [r[1] * l[2] - r[2] * l[1], r[2] * l[0] - r[0] * l[2], r[0] * l[1] - r[1] * l[0]];
      let c = Math.hypot(...a) || 1;
      ((a = a.map((u) => u / c)), (s = [a, a, a]));
    }
    (this.p.push(...t, ...e, ...n), this.n.push(...s[0], ...s[1], ...s[2]));
    for (let r = 0; r < 3; r++) this.g.push(...(Array.isArray(o[0]) ? o[r] : o));
    return this;
  }
  quad(t, e, n, o, s) {
    let a = Array.isArray(s && s[0]);
    return (
      this.tri(t, e, n, a ? [s[0], s[1], s[2]] : s),
      this.tri(t, n, o, a ? [s[0], s[2], s[3]] : s),
      this
    );
  }
  box(t, e, n, o, s, a, r, l = !1) {
    let c = (...u) => this.quad(...u, r);
    return (
      c([t, s, a], [o, s, a], [o, s, n], [t, s, n]),
      c([t, e, a], [o, e, a], [o, s, a], [t, s, a]),
      c([o, e, a], [o, e, n], [o, s, n], [o, s, a]),
      c([t, e, n], [t, e, a], [t, s, a], [t, s, n]),
      c([o, e, n], [t, e, n], [t, s, n], [o, s, n]),
      l && c([t, e, n], [o, e, n], [o, e, a], [t, e, a]),
      this
    );
  }
  tube(t, e, n, o, s = 6, a) {
    let r = [e[0] - t[0], e[1] - t[1], e[2] - t[2]],
      l = Math.hypot(...r) || 1,
      c = r.map((x) => x / l),
      u = Math.abs(c[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0],
      f = [c[1] * u[2] - c[2] * u[1], c[2] * u[0] - c[0] * u[2], c[0] * u[1] - c[1] * u[0]],
      h = Math.hypot(...f);
    f = f.map((x) => x / h);
    let d = [c[1] * f[2] - c[2] * f[1], c[2] * f[0] - c[0] * f[2], c[0] * f[1] - c[1] * f[0]],
      p = (x, v, m) => {
        let g = (m / s) * Ve,
          b = Math.cos(g),
          y = Math.sin(g),
          S = [f[0] * b + d[0] * y, f[1] * b + d[1] * y, f[2] * b + d[2] * y];
        return [[x[0] + S[0] * v, x[1] + S[1] * v, x[2] + S[2] * v], S];
      };
    for (let x = 0; x < s; x++) {
      let [v, m] = p(t, n, x),
        [g, b] = p(t, n, x + 1),
        [y, S] = p(e, o, x),
        [M, w] = p(e, o, x + 1);
      (this.tri(v, g, M, a, [m, b, w]), this.tri(v, M, y, a, [m, w, S]));
    }
    return this;
  }
  blob(t, e, n, o, s, a, r, l, c = 0, u = 1) {
    let f = new THREE.IcosahedronGeometry(1, r),
      h = f.attributes.position.array,
      d = (x, v, m) => {
        let g = Math.sin(x * 12.9898 + v * 78.233 + m * 37.719 + u * 4.1) * 43758.5453;
        return (g - Math.floor(g)) * 2 - 1;
      },
      p = (x) => {
        let v = h[x * 3],
          m = h[x * 3 + 1],
          g = h[x * 3 + 2],
          b = 1 + c * d(Math.round(v * 90), Math.round(m * 90), Math.round(g * 90));
        return [
          [t + v * o * b, e + m * s * b, n + g * a * b],
          (() => {
            let y = [v / o, m / s, g / a],
              S = Math.hypot(...y);
            return y.map((M) => M / S);
          })(),
        ];
      };
    for (let x = 0; x < h.length / 3; x += 3) {
      let [v, m] = p(x),
        [g, b] = p(x + 1),
        [y, S] = p(x + 2);
      this.tri(v, g, y, l, [m, b, S]);
    }
    return this;
  }
  weld() {
    let t = new Map(),
      e = [],
      n = [],
      o = [],
      s = [];
    for (let r = 0; r < this.p.length / 3; r++) {
      let l =
          ((this.p[r * 3] * 4e3) | 0) +
          "," +
          ((this.p[r * 3 + 1] * 4e3) | 0) +
          "," +
          ((this.p[r * 3 + 2] * 4e3) | 0) +
          "," +
          ((this.n[r * 3] * 60) | 0) +
          "," +
          ((this.n[r * 3 + 1] * 60) | 0) +
          "," +
          ((this.n[r * 3 + 2] * 60) | 0),
        c = t.get(l);
      (c === void 0 &&
        ((c = e.length / 3),
        t.set(l, c),
        e.push(this.p[r * 3], this.p[r * 3 + 1], this.p[r * 3 + 2]),
        n.push(this.n[r * 3], this.n[r * 3 + 1], this.n[r * 3 + 2]),
        o.push(this.g[r * 4], this.g[r * 4 + 1], this.g[r * 4 + 2], this.g[r * 4 + 3])),
        s.push(c));
    }
    ((this.p = e), (this.n = n), (this.g = o));
    let a = this.build();
    return (a.setIndex(s), a);
  }
  build() {
    let t = new THREE.BufferGeometry();
    return (
      t.setAttribute("position", new THREE.BufferAttribute(new Float32Array(this.p), 3)),
      t.setAttribute("normal", new THREE.BufferAttribute(new Float32Array(this.n), 3)),
      t.setAttribute("aG", new THREE.BufferAttribute(new Float32Array(this.g), 4)),
      t
    );
  }
};
function kb(i = 5) {
  let t = ze(i),
    e = new Rn(),
    n = [],
    o = [],
    s = (u) => {
      let f = Math.hypot(...u) || 1;
      return u.map((h) => h / f);
    },
    a = (u, f) => [u[1] * f[2] - u[2] * f[1], u[2] * f[0] - u[0] * f[2], u[0] * f[1] - u[1] * f[0]],
    r = (u, f, h, d, p) => {
      let x = p > 4 ? 4 : 3,
        v = u,
        m = f,
        g = d,
        b = h / x;
      for (let E = 0; E < x; E++) {
        m = s([
          m[0] + (t() - 0.5) * 0.42,
          m[1] + (t() - 0.5) * 0.3 + (p < 3 ? -0.05 : 0.03),
          m[2] + (t() - 0.5) * 0.42,
        ]);
        let T = [v[0] + m[0] * b, v[1] + m[1] * b, v[2] + m[2] * b],
          _ = g * (p === 0 ? 0.7 : 0.88);
        if (
          (e.tube(v, T, Math.max(g, 0.0075), Math.max(_, 0.0055), p > 4 ? 12 : p > 2 ? 7 : 4, [
            v[1],
            p,
            0,
            0,
          ]),
          (v = T),
          (g = _),
          p <= 1)
        )
          for (let R = 0; R < (p === 0 ? 17 : 8); R++) {
            let L = t() * Ve,
              k = t() * 2 - 1,
              P = Math.sqrt(1 - k * k),
              C = 0.27 * Math.cbrt(t()),
              A = T[1] + k * C * 0.8;
            A > 1.05 + t() * 0.25 && n.push([T[0] + Math.cos(L) * P * C, A, T[2] + Math.sin(L) * P * C]);
          }
      }
      if (p === 0) {
        o.push(v);
        return;
      }
      let y = p >= 5 ? 6 : p >= 3 || t() < 0.6 ? 3 : 2,
        S = t() * Ve,
        M = s(a(m, Math.abs(m[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0])),
        w = a(M, m);
      for (let E = 0; E < y; E++) {
        let T = S + (E / y) * Ve + (t() - 0.5) * 0.7,
          _ = (p >= 5 ? 0.95 : 0.62) + (t() - 0.5) * 0.3,
          R = Math.cos(T) * Math.sin(_),
          L = Math.sin(T) * Math.sin(_),
          k = Math.cos(_),
          P = [
            m[0] * k + M[0] * R + w[0] * L,
            m[1] * k + M[1] * R + w[1] * L,
            m[2] * k + M[2] * R + w[2] * L,
          ];
        ((P[1] += p >= 5 ? 0.1 : p >= 3 ? 0.16 : 0.06),
          P[1] < -0.05 && v[1] < 2.2 && (P[1] = -0.05 + t() * 0.2),
          (P = s(P)),
          r(v, P, h * (p >= 5 ? 0.94 : 0.8) * (0.85 + t() * 0.3), g * (p >= 5 ? 0.6 : 0.66), p - 1));
      }
      p >= 4 &&
        r(v, s([m[0] * 0.5 + (t() - 0.5) * 0.5, 1, m[2] * 0.5 + (t() - 0.5) * 0.5]), h * 0.8, g * 0.6, p - 1);
    };
  r([0, -0.12, 0], [0.1, 1, 0.04], 0.88, 0.235, 5);
  for (let u = 0; u < 7; u++) {
    let f = (u / 7) * Ve + t() * 0.5,
      h = 0.34 + t() * 0.2;
    e.tube(
      [Math.cos(f) * 0.13, 0.13, Math.sin(f) * 0.13],
      [Math.cos(f) * h, -0.04, Math.sin(f) * h],
      0.085,
      0.02,
      7,
      [0, 5, 0, 0],
    );
  }
  let l = o[0],
    c = -1e9;
  for (let u of o) {
    let f = u[0] + u[2] * 0.6 - Math.abs(u[1] - 1.75) * 1.2;
    f > c && ((c = f), (l = u));
  }
  return { wood: e.weld(), leaves: n, last: [l[0], l[1] - 0.09, l[2]] };
}
var Ur = { x: 7.4, z: -42 },
  O0 =
    "vec3 foliage(vec3 alb,vec3 N,vec3 W,float sh,float ao){ vec3 V=normalize(uCamP-W); float nl=dot(N,uSunL); float wrap=pow(sat(nl*.6+.4),1.6); float tr=pow(sat(dot(-V,normalize(uSunL+uSunV*.6))*.5+.5),4.); vec3 c=alb*(sunC()*(wrap*1.05*sh)+ambient(N)*ao); c+=alb*vec3(1.12,1.05,.52)*sunC()*tr*.50*sh*(.4+.6*ao); return c; }";
function Db(i, t, e) {
  let n = ze(41),
    o = {},
    s = "gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);",
    a = cn(
      s2(En),
      pn(
        i,
        `in vec3 normal; in vec4 aM; out vec3 vW,vN; out vec4 vM; void main(){ vW=position; vN=normal; vM=aM; ${s} }`,
        O0 +
          `in vec3 vW,vN; in vec4 vM;
   void main(){ float d=length(vW-uCamP); vec3 N=normalize(vN); float n1=texture(tNo,vW.xz*.031).r,n2=texture(tNo,vW.xz*.17).g,n3=texture(tNo,vW.xz*.93).g,n4=texture(tNo,vec2(vW.x+vW.z,vW.y*2.4)*.12).r; float slope=1.-N.y; float near=smoothstep(60.,12.,d);
    vec2 e=vec2(.011,0.); vec2 gx=vec2(texture(tNo,vW.xz*.23+e.xy).g-texture(tNo,vW.xz*.23-e.xy).g,texture(tNo,vW.xz*.23+e.yx).g-texture(tNo,vW.xz*.23-e.yx).g); N=normalize(N+vec3(-gx.x,0.,-gx.y)*(.5+1.6*smoothstep(.15,.5,slope)));
    float g=gust(vW.xz);
    vec3 grass=mix(vec3(.030,.058,.016),vec3(.082,.105,.030),n1*.6+n2*.4); grass=mix(grass,vec3(.165,.142,.062),smoothstep(.5,.9,n2*.5+n1*.6)*.5); grass*=mix(1.,.62,smoothstep(26.,17.,d)); grass*=.75+.5*n3; grass*=1.+(.55*g-.2)*(1.-.0*near); 
    vec3 fl=mix(vec3(.018,.042,.012),vec3(.055,.095,.022),smoothstep(.3,.8,texture(tNo,vW.xz*.42).b)); vec3 c=mix(grass,fl,smoothstep(.25,.75,vM.z)*.9);
    // garden terraces: each level its own crop
    float gm=max(vM.y,vM.w*.9); if(gm>.02){ float lv=floor(vW.y/.42+.02); float ft=fract(vW.y/.42+.02); float row=sin((vW.x*.8+vW.z*1.3)*9.+lv*2.)*.5+.5; float k=h11(lv*3.1+floor((vW.x*.32+vW.z*.21))*7.7); vec3 crop=k<.22?vec3(.36,.30,.07):k<.42?vec3(.10,.22,.035):k<.6?vec3(.21,.27,.05):k<.72?vec3(.28,.12,.22):k<.84?vec3(.42,.26,.10):vec3(.07,.15,.05); crop*=mix(.75,1.15,row*smoothstep(60.,25.,d)+.5*smoothstep(25.,60.,d)); vec3 wall=vec3(.52,.47,.38)*(.7+.5*n3); crop=mix(crop,wall,smoothstep(.26,.44,slope)); crop=mix(crop,vec3(.07,.12,.03),smoothstep(.62,.35,n3)*smoothstep(.2,.4,slope)*.7); c=mix(c,crop,smoothstep(.1,.5,gm)*step(.34,vW.y)); }
    vec3 rock=mix(vec3(.20,.18,.16),vec3(.40,.36,.30),n4*.6+n2*.4); rock*=.75+.4*smoothstep(.2,.8,texture(tNo,vec2(vW.x*.2+vW.z*.2,vW.y*1.1)).g); c=mix(c,rock,smoothstep(.34+.14*smoothstep(90.,70.,d),.56+.12*smoothstep(90.,70.,d),slope+(n2-.5)*.22)*(1.-vM.y*.8)*(1.-vM.w*.85)); float far=smoothstep(60.,85.,d); vec3 fr2=mix(vec3(.030,.060,.030),vec3(.075,.10,.045),n2); c=mix(c,fr2,far*smoothstep(13.,6.,vW.y+(n1-.5)*7.+slope*7.)*.9); float hi=smoothstep(12.,19.,vW.y+(n1-.5)*8.); c=mix(c,rock*1.15,hi*.75); float sn=smoothstep(14.,19.,vW.y+(n2-.5)*9.-slope*8.)*far; c=mix(c,vec3(.78,.82,.88),sn); 
    vec3 pave=vec3(.60,.50,.36)*(.8+.3*n3); c=mix(c,pave,smoothstep(.3,.8,vM.w)*smoothstep(.3,.5,slope)*.35*step(.3,vW.y));
    float shore=vW.y+(n2-.5)*.22; vec3 sand=vec3(.60,.49,.33)*(.8+.3*n3); c=mix(sand,c,smoothstep(.16,.42,shore)); c=mix(c*.55,c,smoothstep(-.03,.14,shore));
    c=mix(c,vec3(.55,.45,.31)*(.75+.4*n3),smoothstep(.19,.10,vM.x+(n3-.5)*.06)*smoothstep(45.,30.,d));
    vec4 b=baked(vW.xz); float sh=shadow(vW,.10); float ao=mix(1.,b.g,.9); vec3 V=normalize(uCamP-vW); float gr=1.-smoothstep(.3,.5,slope);
    vec3 col=c*(sunC()*max(dot(N,uSunL),0.)*1.1*sh+ambient(N)*ao); col+=c*vec3(1.2,1.1,.4)*sunC()*pow(sat(dot(-V,uSunL)*.5+.5),5.)*.35*sh*gr; fin(col,vW); }`,
      ),
      10,
    );
  (t.add(a),
    (o.land = a),
    (o.landLo = cn(s2(En, 200, 240), a.material, 10)),
    (o.landLo.visible = !1),
    t.add(o.landLo));
  let r = new Rn();
  (r.tube([0, -0.1, 0], [0, 0.4, 0], 0.07, 0.045, 4, [0, 0, 1, 0]),
    r.blob(0, 0.62, 0, 0.4, 0.36, 0.4, 1, [0, 0, 0, 0], 0.12, 1),
    r.blob(0.22, 0.5, 0.1, 0.28, 0.25, 0.28, 1, [0, 0, 0, 0.3], 0.14, 2),
    r.blob(-0.2, 0.54, -0.06, 0.3, 0.27, 0.3, 1, [0, 0, 0, 0.6], 0.14, 3),
    r.blob(0.02, 0.86, 0.02, 0.25, 0.22, 0.25, 1, [0, 0, 0, 0.9], 0.14, 4));
  let l = new Rn();
  (l.tube([0, -0.1, 0], [0, 0.2, 0], 0.04, 0.035, 4, [0, 0, 1, 0]),
    l.blob(0, 0.78, 0, 0.17, 0.68, 0.17, 1, [0, 0, 0, 0], 0.1, 5),
    l.blob(0, 0.5, 0, 0.2, 0.42, 0.2, 1, [0, 0, 0, 0.5], 0.12, 6));
  let c = [[], []],
    u = (M, w, E, T) => {
      let _ = En(M, w);
      c[T].push(M, _, w, E, n(), n());
    };
  for (let M = 0, w = 0; M < 6e4 && w < 4300; M++) {
    let E = 24 + 100 * Math.pow(n(), 0.8),
      T = (n() * 2 - 1) * E * 0.72,
      _ = ho.z - E;
    if (Math.hypot(T - 9.3, _ + 10) < 1) continue;
    let R = En(T, _);
    n() > a2(T, _, R) ||
      Math.abs(En(T + 0.4, _) - R) + Math.abs(En(T, _ + 0.4) - R) > 1.15 ||
      (u(T, _, (0.75 + n() * 0.75) * (1 + E * 0.003), n() < 0.13 ? 1 : 0), w++);
  }
  for (let M = 0; M < 620; M++) {
    let w = K(3, 32, n()),
      E = K(-44, -27, n());
    En(w, E) > 0.5 && Tc(w, E) > 0.2 && u(w, E, 0.35 + n() * 0.45, n() < 0.45 ? 1 : 0);
  }
  for (let M = 0; M < 240; M++) {
    let w = K(-34, -10, n()),
      E = K(-34, 2, n());
    En(w, E) > 0.5 && Mh(w, E) > 0.35 && u(w, E, 0.3 + n() * 0.3, n() < 0.3 ? 1 : 0);
  }
  for (let M = 0; M < 40; M++) {
    let w = n() * Ve,
      E = 3.6 * Math.sqrt(n()),
      T = 9.3 + Math.cos(w) * E,
      _ = -10 + Math.sin(w) * E * 0.75;
    En(T, _) > 0.5 && u(T, _, 0.45 + n() * 0.5, n() < 0.4 ? 1 : 0);
  }
  let f = pn(
    i,
    `in vec3 normal; in vec4 aG; in vec4 iP; in vec2 iA; out vec3 vW,vN,vL; out vec3 vA; void main(){ float a=iA.x*6.283; float c=cos(a),s=sin(a); vec3 p=position*vec3(1.+.25*(iA.y-.5),1.,1.+.25*(.5-iA.y)); vec3 q=vec3(p.x*c-p.z*s,p.y,p.x*s+p.z*c)*iP.w; vec3 n=vec3(normal.x*c-normal.z*s,normal.y,normal.x*s+normal.z*c); vW=iP.xyz+q; float g=gust(iP.xz); float sw=(g*.16+.05*sin(uT*1.7+iA.x*20.))*uWind*q.y; vW+=vec3(-.95,0.,.3)*sw; vW+=n*.02*sin(uT*4.+dot(vW,vec3(9.)))*uWind*(1.-aG.z); vN=n; vL=position; vA=vec3(iA,aG.z); ${s} }`,
    O0 +
      `in vec3 vW,vN,vL,vA; void main(){ vec3 N=normalize(vN); if(vA.z>.5){ fin(vec3(.10,.075,.05)*(ambient(N)+sunC()*.3*sat(dot(N,uSunL))),vW); return; } vec3 aN=abs(N); vec2 tu=aN.y>.75?vW.xz:aN.x>aN.z?vW.zy:vW.xy; float n=texture(tNo,tu*.58+vA.xy).b; float n2=texture(tNo,tu*.35+vA.yx).g; vec3 V=normalize(uCamP-vW); float rim=sat(dot(N,V)); if(uMode<.5&&rim<.34&&n>.35+rim*1.4) discard; N=normalize(N+(vec3(n,n2,n)-.5)*.9);
     vec3 alb=mix(vec3(.026,.056,.020),vec3(.098,.122,.036),vA.x*vA.x); alb=mix(alb,vec3(.085,.105,.066),smoothstep(.45,.6,vA.y)*.65); alb=mix(alb,vec3(.15,.125,.045),smoothstep(.84,.95,vA.y)*.7); alb=mix(alb,vec3(.15,.085,.035),smoothstep(.962,.97,vA.x)*.7); alb*=.55+.8*n2; alb*=mix(1.35,.55,smoothstep(.1,.62,n)); float ao=mix(.35,1.,smoothstep(.15,.95,vL.y))*mix(1.,.6,smoothstep(.2,.6,n)); float sh=shadow(vW+vec3(0.,.12,0.),.35); fin(foliage(alb,N,vW,mix(.12,1.,sh),ao),vW); }`,
    { side: THREE.DoubleSide },
  );
  c.forEach((M, w) => {
    let E = M.length / 6,
      T = new Float32Array(E * 4),
      _ = new Float32Array(E * 2);
    for (let L = 0; L < E; L++)
      (T.set(M.slice(L * 6, L * 6 + 4), L * 4), _.set(M.slice(L * 6 + 4, L * 6 + 6), L * 2));
    let R = cn(Gn((w ? l : r).weld(), E, { iP: [T, 4], iA: [_, 2] }), f, 6);
    (t.add(R), (o.trees = o.trees || []).push(R));
  });
  let h = new Rn();
  (h.box(-0.5, -1.2, -0.5, 0.5, 1, 0.5, [0, 0, 0, 0]),
    h.box(-0.53, 0.94, -0.53, 0.53, 1.03, 0.53, [1, 0, 0, 0], !0));
  let d = new Rn();
  (d.box(-0.5, -1.2, -0.5, 0.5, 1, 0.5, [0, 0, 0, 0]),
    d.tri([-0.56, 0.98, 0.56], [0.56, 0.98, 0.56], [0.18, 1.42, 0], [1, 0, 0, 0]),
    d.tri([-0.56, 0.98, 0.56], [0.18, 1.42, 0], [-0.18, 1.42, 0], [1, 0, 0, 0]),
    d.tri([0.56, 0.98, 0.56], [0.56, 0.98, -0.56], [0.18, 1.42, 0], [1, 0, 0, 0]),
    d.tri([0.56, 0.98, -0.56], [-0.56, 0.98, -0.56], [-0.18, 1.42, 0], [1, 0, 0, 0]),
    d.tri([0.56, 0.98, -0.56], [-0.18, 1.42, 0], [0.18, 1.42, 0], [1, 0, 0, 0]),
    d.tri([-0.56, 0.98, -0.56], [-0.56, 0.98, 0.56], [-0.18, 1.42, 0], [1, 0, 0, 0]));
  let p = new Rn();
  (p.box(-0.5, -1.2, -0.5, 0.5, 0.8, 0.5, [0, 0, 0, 0]), p.blob(0, 0.8, 0, 0.5, 0.55, 0.5, 2, [1, 0, 0, 0]));
  let x = [[], [], []],
    v = new Set(),
    m = (M, w, E, T, _, R = 0) => {
      let L = En(M, w);
      x[T].push(M, L - R, w, _, E[0], E[1], E[2], n());
    };
  o.houses = [];
  let g = 0.62;
  for (let M = 0; M < 62; M++)
    for (let w = 0; w < 36; w++) {
      let E = 1.5 + M * g + (n() - 0.5) * 0.18,
        T = -46 + w * g + (n() - 0.5) * 0.18,
        _ = En(E, T),
        R = Tc(E, T);
      if (_ < 0.42 || n() > R * 1.05 - 0.12 || Yi(E * 0.35, T * 0.35 + 30, 2) > 0.24) continue;
      let L = En(E + 0.5, T) - En(E - 0.5, T);
      if (En(E, T + 0.5) - En(E, T - 0.5) > 0.5) continue;
      let P = Math.atan2(-L, 1.5) * 0.6 + (n() - 0.5) * 0.12,
        C = n() < 0.34 ? 1 : n() < 0.045 ? 2 : 0,
        A = 0.36 + n() * 0.26,
        N = 0.2 + n() * n() * 0.3 + (n() < 0.03 ? 0.5 : 0);
      (m(E, T, [A, N, 0.34 + n() * 0.18], C, P),
        o.houses.push([E, _, T, A, N]),
        C === 0 &&
          n() < 0.3 &&
          x[0].push(E + (n() - 0.5) * 0.12, _ + N, T - 0.04, P, A * 0.5, N * 0.4 + 0.08, 0.2, n()));
    }
  for (let [M, w, E, T] of [
    [24, 4, 7, 46],
    [9.3, -10, 2.6, 22],
    [-18, -6, 5, 34],
    [-26, -18, 8, 40],
    [31, -14, 7, 40],
  ])
    for (let _ = 0; _ < T; _++) {
      let R = n() * Ve,
        L = E * Math.sqrt(n()),
        k = M + Math.cos(R) * L,
        P = w + Math.sin(R) * L * 0.8,
        C = En(k, P);
      C < 0.4 ||
        C > 6 ||
        (m(k, P, [0.34 + n() * 0.2, 0.26 + n() * 0.25, 0.34], n() < 0.55 ? 1 : 0, (n() - 0.5) * 0.6),
        o.houses.push([k, C, P, 0.45, 0.4]));
    }
  let b = pn(
    i,
    `in vec3 normal; in vec4 aG; in vec4 iP,iS; out vec3 vW,vN,vL,vS; out vec2 vA; void main(){ float c=cos(iP.w),s=sin(iP.w); vec3 p=position*iS.xyz; vec3 n=normalize(normal/iS.xyz); vW=iP.xyz+vec3(p.x*c+p.z*s,p.y,-p.x*s+p.z*c); vN=vec3(n.x*c+n.z*s,n.y,-n.x*s+n.z*c); vL=p; vS=normal; vA=vec2(aG.x,iS.w); ${s} }`,
    `in vec3 vW,vN,vL,vS; in vec2 vA; void main(){ vec3 N=normalize(vN); vec3 alb=vA.y<.55?vec3(.80,.77,.70):vA.y<.72?vec3(.78,.64,.46):vA.y<.86?vec3(.74,.55,.47):vec3(.66,.70,.70); if(vA.x>.5||N.y>.6) alb=vec3(.90,.89,.86); else { float u=(abs(vS.x)>.5?vL.z:vL.x); vec2 w=vec2(u*8.+vA.y*3.,vL.y*6.6); vec2 f=abs(fract(w)-.5); float win=smoothstep(.26,.18,f.x)*smoothstep(.36,.28,f.y)*step(.06,vL.y); float aw=clamp(length(fwidth(w))*1.2,0.,1.); win=mix(win,.22,smoothstep(.4,1.,aw)); vec3 gl=mix(vec3(.10,.13,.16),vec3(.16,.30,.36),step(.5,h11(floor(w.x)+vA.y*31.))); alb=mix(alb,gl,win*.8); }
     float ao=baked(vW.xz).g; float sh=shadow(vW+N*.05,.12); float gnd=smoothstep(-.1,.35,vL.y); vec3 c=alb*(sunC()*max(dot(N,uSunL),0.)*sh+ambient(N)*mix(.55,1.,gnd)+vec3(.30,.23,.14)*(1.-sat(N.y))*.95+vec3(1.25,.92,.56)*.46*sat(dot(N,normalize(vec3(.62,.30,.72))))); fin(c,vW); }`,
  );
  [h, d, p].forEach((M, w) => {
    let E = x[w],
      T = E.length / 8;
    if (!T) return;
    let _ = new Float32Array(T * 4),
      R = new Float32Array(T * 4);
    for (let L = 0; L < T; L++)
      (_.set(E.slice(L * 8, L * 8 + 4), L * 4), R.set(E.slice(L * 8 + 4, L * 8 + 8), L * 4));
    t.add(cn(Gn(M.build(), T, { iP: [_, 4], iS: [R, 4] }), b, 5));
  });
  let y = new Rn(),
    S = (M, w, E, T, _, R) => {
      let k = (H, Y, q, st) => {
          for (let ct = 0; ct <= 200; ct++) {
            let V = ct / 200,
              ft = K(H, q, V),
              nt = K(Y, st, V);
            if (En(ft, nt) < 0.55) return [ft, nt];
          }
          return [q, st];
        },
        [P, C] = k(M, w, E, T),
        [A, N] = k(E, T, M, w),
        G = Math.hypot(A - P, N - C);
      if (G < 1) return;
      let B = (-(N - C) / G) * 0.16,
        ot = ((A - P) / G) * 0.16,
        ut = 40,
        lt = (H) => 0.62 + _ * 4 * H * (1 - H),
        Z = (H, Y, q = 0) => [K(P, A, H) + B * Y, lt(H) + q, K(C, N, H) + ot * Y];
      for (let H = 0; H < ut; H++) {
        let Y = H / ut,
          q = (H + 1) / ut;
        (y.quad(Z(Y, -1), Z(Y, 1), Z(q, 1), Z(q, -1), [0, 0, 0, 0]),
          y.quad(Z(Y, 1), Z(Y, -1), Z(q, -1), Z(q, 1), [0, 0, 0, 0]));
        for (let st of [-1, 1])
          (y.quad(Z(Y, st, -0.07), Z(q, st, -0.07), Z(q, st, 0.1), Z(Y, st, 0.1), [0, 0, 0, 0]),
            y.quad(Z(q, st, -0.07), Z(Y, st, -0.07), Z(Y, st, 0.1), Z(q, st, 0.1), [0, 0, 0, 0]));
      }
      if (R) {
        let H = R,
          Y = [0.24, 0.76],
          q = (ct) => {
            if (ct < 0.24) return K(lt(ct) + 0.1, lt(0.24) + H, (ct / 0.24) ** 1.5);
            if (ct > 0.76) return K(lt(ct) + 0.1, lt(0.76) + H, ((1 - ct) / 0.24) ** 1.5);
            let V = (ct - 0.5) / 0.26;
            return K(lt(0.5) + 0.25, lt(0.24) + H, V * V);
          };
        for (let ct of Y)
          for (let V of [-1, 1]) {
            let ft = Z(ct, V * 1.15);
            y.tube(
              [ft[0], -2, ft[2]],
              [ft[0] - B * V * 0.6, lt(ct) + H, ft[2] - ot * V * 0.6],
              0.1,
              0.05,
              5,
              [0, 0, 0, 0],
            );
          }
        let st = 48;
        for (let ct = 0; ct < st; ct++) {
          let V = ct / st,
            ft = (ct + 1) / st;
          for (let nt of [-1, 1]) {
            let Mt = Z(V, nt),
              Et = Z(ft, nt);
            (y.tube([Mt[0], q(V), Mt[2]], [Et[0], q(ft), Et[2]], 0.024, 0.024, 3, [0, 0, 0, 0]),
              ct % 2 === 0 &&
                y.tube([Mt[0], q(V), Mt[2]], [Mt[0], lt(V), Mt[2]], 0.011, 0.011, 3, [0, 0, 0, 0]));
          }
        }
      } else
        for (let Y = 0; Y < 5; Y++) {
          let q = Y / 5,
            st = (Y + 1) / 5,
            ct = 8;
          for (let V = 0; V < ct; V++) {
            let ft = V / ct,
              nt = (V + 1) / ct,
              Mt = -0.05 + (lt(K(q, st, ft)) - 0.1 + 0.05) * Math.sqrt(Math.max(0, 1 - (2 * ft - 1) ** 2)),
              Et = -0.05 + (lt(K(q, st, nt)) - 0.1 + 0.05) * Math.sqrt(Math.max(0, 1 - (2 * nt - 1) ** 2));
            for (let at of [-1, 1]) {
              let rt = Z(K(q, st, ft), at),
                U = Z(K(q, st, nt), at),
                j = [rt[0], Mt, rt[2]],
                J = [U[0], Et, U[2]];
              (y.quad(j, J, U, rt, [0, 0, 0, 0]), y.quad(J, j, rt, U, [0, 0, 0, 0]));
            }
          }
        }
    };
  (S(9.3, -10, 22, -6, 0.55, 0),
    S(5, -42, -9, -27, 1, 3.2),
    S(-9, -27, -20, -22, 0.8, 2.4),
    t.add(
      cn(
        y.build(),
        pn(
          i,
          `in vec3 normal; out vec3 vW,vN; void main(){ vW=position; vN=normal; ${s} }`,
          "in vec3 vW,vN; void main(){ vec3 N=normalize(vN); vec3 c=vec3(.84,.82,.78)*(sunC()*max(dot(N,uSunL),0.)*shadow(vW+vec3(0.,.1,0.),.2)+ambient(N)+vec3(.12,.1,.06)); fin(c,vW); }",
          { side: THREE.DoubleSide },
        ),
        5,
      ),
    ));
  {
    let w = new Rn();
    w.quad([-0.5, -0.5, 0], [0.5, -0.5, 0], [0.5, 0.5, 0], [-0.5, 0.5, 0], [0, 0, 0, 0]);
    let E = new Float32Array(610 * 4);
    for (let R = 0; R < 610; R++) {
      let L = R / 610;
      E.set([L, R % 5, n(), n()], R * 4);
    }
    let T = (R) =>
        pn(
          i,
          `in vec4 iA; out vec3 vW,vN; out vec2 vU; out float vY; uniform vec4 uTw; void main(){ float u=iA.x; float y=pow(u,1.08)*66.-.4; float k=iA.y; float r=mix(1.55,.60,smoothstep(0.,10.,y)); r=mix(r,2.5,smoothstep(13.,50.,y)); float th=k*1.2566+y*.155+uT*.012+.25*sin(y*.12-uT*.15); float sw=sin(uT*.35+y*.07)*.0035*y*uWind; vec3 c=vec3(cos(th),0.,sin(th)); vec3 t=vec3(-sin(th),.0,cos(th)); float br=sin(uT*.6-y*.22+k)*.5+.5; vec3 up=normalize(vec3(0.,1.,0.)+c*(.05+.34*br+(iA.z-.5)*.35)+t*.42); vec3 sd=normalize(cross(up,c)); vec3 nn=cross(sd,up); float s=mix(.95,1.5,u); vW=uTw.xyz+(vec3(sw*2.,y,sw)+c*r+(sd*position.x*.95+up*position.y*.534)*s)*uTw.w; vN=nn; vU=position.xy+.5; vY=y; ${s} }`,
          "in vec3 vW,vN; in vec2 vU; in float vY; uniform vec4 uTw; void main(){ vec3 N=normalize(vN),V=normalize(uCamP-vW); if(dot(N,V)<0.) N=-N; float nl=dot(N,uSunL); float tr=sat(-nl)*.75+pow(sat(dot(-V,uSunV)),4.)*.35; vec3 c=vec3(.93,.91,.87)*(sunC()*(sat(nl)+tr)*.46+ambient(N)*.85); vec2 e=min(vU,1.-vU); c*=.90+.10*smoothstep(0.,.06,min(e.x*1.78,e.y)); if(uTw.w>1.2) c=mix(c,skyBase(normalize(vec3(vW.x-uCamP.x,max(vW.y-uCamP.y,0.)*.6+6.,vW.z-uCamP.z)))*1.12+.015,.74); fin(c,vW); }",
          { uniforms: { uTw: R }, side: THREE.DoubleSide },
        ),
      _ = Gn(w.build(), 610, { iA: [E, 4] });
    t.add(
      cn(_, T(new THREE.Vector4(Ur.x, En(Ur.x, Ur.z) - 0.3, Ur.z, 1)), 5),
      cn(_, T(new THREE.Vector4((0.534 * 2 - 1) * 0.543 * 200, -1, ho.z - 200, 1.3)), 5),
    );
  }
  {
    let M = new Rn(),
      w = [],
      E = (P, C, A, N, G, B, ot) => {
        let ut = Math.hypot(A, N);
        ((A /= ut), (N /= ut));
        let lt = 46,
          Z = null,
          H = 99;
        for (let Y = 0; Y <= lt; Y++) {
          let q = Y / lt,
            st = P + A * q * ot,
            ct = C + N * q * ot,
            V = Math.min(H, En(st, ct) + 0.1);
          ((H = V), (V = Math.max(V, 0)));
          let ft = K(G, B, q),
            nt = [st - N * ft, V, ct + A * ft],
            Mt = [st + N * ft, V, ct - A * ft];
          (Z &&
            M.quad(Z[0], Z[1], Mt, nt, [
              [0, Z[2], 0, 0],
              [1, Z[2], 0, 0],
              [1, q, 0, 0],
              [0, q, 0, 0],
            ]),
            (Z = [nt, Mt, q]));
        }
        w.push(Z[0], Z[1], B);
      },
      T = (P, C, A, N, G, B, ot = 4.2) => {
        for (let Y = 0; Y < 160 && !(En(P, C) < ot); Y++) ((P += A * 0.2), (C += N * 0.2));
        let ut = Math.hypot(A, N),
          lt = 0,
          Z = P,
          H = C;
        for (; lt < 16 && ((Z += (A / ut) * 0.2), (H += (N / ut) * 0.2), !(En(Z, H) < -0.05)); lt += 0.2);
        E(P - (A / ut) * 0.8, C - (N / ut) * 0.8, A, N, G, B, lt + 1);
      };
    (T(-30, -27, 1, 0.12, 0.34, 0.75, 5.6),
      T(-28, -21.5, 1, 0.15, 0.2, 0.5, 5),
      T(-36, -33, 1, -0.05, 0.4, 0.9, 6.5),
      T(23.5, -37, -0.05, 1, 0.2, 0.46, 5.8),
      t.add(
        cn(
          M.build(),
          pn(
            i,
            `in vec4 aG; out vec3 vW; out vec2 vU; void main(){ vW=position+vec3(0.,.02,0.); vU=aG.xy; ${s} }`,
            "in vec3 vW; in vec2 vU; void main(){ float n=texture(tNo,vec2(vU.x*.75+vU.y*.05,vW.y*.07+uT*.11)).g*.55+texture(tNo,vec2(vU.x*2.1+.3,vW.y*.14+uT*.2)).g*.55; float ed=.32+.2*texture(tNo,vec2(vU.y*1.7,uT*.05)).g; float e=smoothstep(0.,ed,vU.x)*smoothstep(1.,1.-ed,vU.x); float a=sat(e*(smoothstep(.30,.72,n)*1.05+.12))*.92; vec3 c=vec3(.80,.90,.95)*(ambient(vec3(0.,.6,.8))*1.1+sunC()*.34*(.5+n)); if(uMode>.5) discard; if(uClip>.5&&vW.y<uSea-.02) discard; o=vec4(air(c,vW),a); }",
            { transparent: !0, depthWrite: !1, side: THREE.DoubleSide },
          ),
          70,
        ),
      ));
    let _ = w.length / 3,
      R = 5,
      L = new Float32Array(_ * R * 4),
      k = new Rn();
    k.quad([-0.5, -0.5, 0], [0.5, -0.5, 0], [0.5, 0.5, 0], [-0.5, 0.5, 0], [0, 0, 0, 0]);
    for (let P = 0; P < _; P++) {
      let C = w[P * 3],
        A = w[P * 3 + 1],
        N = w[P * 3 + 2];
      for (let G = 0; G < R; G++)
        L.set(
          [
            (C[0] + A[0]) / 2 + (n() - 0.5) * N,
            Math.max(C[1], 0),
            (C[2] + A[2]) / 2 + (n() - 0.5) * N,
            N * (1.6 + 1.6 * n()) + n() * 0.1,
          ],
          (P * R + G) * 4,
        );
    }
    t.add(
      cn(
        Gn(k.build(), _ * R, { iA: [L, 4] }),
        pn(
          i,
          `in vec4 iA; out vec3 vW; out vec2 vU; out float vK; void main(){ float k=fract(uT*.07+fract(iA.w*91.7)); vec3 c=iA.xyz+vec3(-k*.5,k*1.3*iA.w*.4+.1,k*.2); vec3 r=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]),u=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]); float s=iA.w*(.5+.8*k); vW=c+(r*position.x*1.4+u*position.y)*s; vU=position.xy*2.; vK=sin(k*3.1416); ${s} }`,
          "in vec3 vW; in vec2 vU; in float vK; void main(){ if(uMode>.5||uClip>.5) discard; float a=smoothstep(1.,.0,length(vU))*vK*.30*(.5+texture(tNo,vW.xy*.2+vW.z).r); o=vec4(air(vec3(.78,.84,.88)*(sunC()*.16+ambient(vec3(0.,1.,0.))),vW),sat(a)); }",
          { transparent: !0, depthWrite: !1 },
        ),
        72,
      ),
    );
  }
  {
    let w = new THREE.BufferGeometry();
    (w.setAttribute(
      "position",
      new THREE.BufferAttribute(
        new Float32Array([-0.5, 0, 0, 0.5, 0, 0, -0.36, 0.45, 0, 0.36, 0.45, 0, 0, 1, 0]),
        3,
      ),
    ),
      w.setIndex([0, 1, 2, 1, 3, 2, 2, 3, 4]));
    let E = new Float32Array(84e3 * 4),
      T = new Float32Array(84e3 * 4),
      _ = 0;
    for (let L = 0; L < 84e3 * 6 && _ < 84e3; L++) {
      let k = 6 + 14.5 * Math.sqrt(n()),
        P = (n() * 2 - 1) * k * 0.74,
        C = ho.z - k,
        A = o2(P, C);
      if (A < 0.15 + n() * 0.06) continue;
      let N = En(P, C);
      if (N < 0.55) continue;
      let G = Yi(P * 0.5, C * 0.5, 2) + 0.5,
        B = (0.075 + 0.1 * n()) * (0.55 + 0.95 * Ct(G)) * (A < 0.5 ? 0.6 : 1);
      E.set([P, N - 0.01, C, B], _ * 4);
      let ot =
        n() <
        0.034 *
          Ct(
            Yi(P * 0.4 + 9, C * 0.4, 2) * 5 +
              0.3 +
              (P < -2.5 && C > 21 ? 1.6 + 4 * Yi(P * 0.9, C * 0.9, 2) : 0),
            0,
            3,
          )
          ? 1 + Math.floor(n() * 3.99)
          : 0;
      (T.set([n() * Ve, n(), ot, 0.007 + 0.007 * n() + k * 5e-4], _ * 4), _++);
    }
    let R = cn(
      Gn(w, _, { iP: [E, 4], iA: [T, 4] }),
      pn(
        i,
        `in vec4 iP,iA; out vec3 vW; out vec3 vC; out float vH; void main(){ float c=cos(iA.x),s=sin(iA.x); float g=gust(iP.xz); float h=iP.w*(iA.z>.5?1.2:1.); float y=position.y; if(iA.z>.5&&y>.4&&y<.9) y=.84; vec2 bend=(vec2(-1.,.35)*(g*.9+.18*sin(uT*3.+iP.x*7.+iA.y*9.)*.5)*uWind+vec2(c,s)*.25)*y*y*h; float w=iA.w*(iA.z>.5&&y>.4?2.6:1.); vec3 p=vec3(position.x*w*c,y*h,position.x*w*s); p.xz+=bend; p.y-=dot(bend,bend)*2.;  vW=iP.xyz+p; vH=y; vC=vec3(iA.yz,g); ${s} }`,
        O0 +
          "in vec3 vW,vC; in float vH; void main(){ float pn=texture(tNo,vW.xz*.11).g; vec3 alb=mix(vec3(.020,.050,.010),mix(mix(vec3(.060,.108,.028),vec3(.115,.145,.042),pn),vec3(.25,.215,.09),smoothstep(.4,1.,vC.x)*smoothstep(.35,.75,pn)*.8),vH); alb*=.8+(vC.z)*.7*vH; if(vC.y>.5&&vH>.80) alb=vC.y<1.5?vec3(.62,.50,.16):vC.y<2.9?vec3(.74,.72,.66):vC.y<3.3?vec3(.50,.13,.08):vec3(.34,.28,.50); vec4 b=baked(vW.xz); float sh=shadow(vW,.06); vec3 V=normalize(uCamP-vW); float tr=pow(sat(dot(-V,uSunL)*.5+.5),4.); vec3 c=alb*(sunC()*(.30+.4*vH)*sh+ambient(vec3(0.,1.,0.))*mix(.7,1.7,vH)*mix(.5,1.,b.g)); c+=alb*vec3(1.2,1.1,.4)*sunC()*tr*.7*sh*vH; fin(c,vW); }",
        { side: THREE.DoubleSide },
      ),
      4,
    );
    (t.add(R), (o.grass = R), (o.grassN = _));
  }
  {
    let M = new Rn();
    ((P) => {
      let C = [-0.5, 0.12, 0],
        A = [0.55, 0.16, 0];
      for (let N of [1, -1]) {
        let G = [0, 0.13, 0.16 * N],
          B = [0, -0.06, 0.05 * N],
          ot = N > 0 ? (ut, lt, Z) => M.tri(ut, lt, Z, P) : (ut, lt, Z) => M.tri(ut, Z, lt, P);
        (ot(C, B, G), ot(G, B, A));
      }
      (M.tri([-0.5, 0.12, 0], [0, 0.13, 0.16], [0.55, 0.16, 0], [0, 1, 0, 0]),
        M.tri([-0.5, 0.12, 0], [0.55, 0.16, 0], [0, 0.13, -0.16], [0, 1, 0, 0]));
    })([0, 0, 0, 0]);
    let E = (P, C, A, N) => {
      let G = [(P[0] + C[0] + A[0]) / 3, (P[1] + C[1] + A[1]) / 3, 0.09];
      (M.tri(P, C, G, N),
        M.tri(C, A, G, N),
        M.tri(A, P, G, N),
        M.tri(C, P, G, N),
        M.tri(A, C, G, N),
        M.tri(P, A, G, N));
    };
    (E([0.06, 0.2, 0], [-0.46, 0.24, 0.06], [0.04, 1.25, 0], [1, 0, 0, 0]),
      E([0.1, 0.2, 0], [0.5, 0.22, 0.05], [0.07, 1.02, 0], [1, 1, 0, 0]),
      M.tube([0.06, 0.1, 0], [0.05, 1.3, 0], 0.012, 0.008, 3, [0, 2, 0, 0]));
    let T = new Rn();
    for (let A of [1, -1]) {
      let N = [-0.62, 0.3, 0],
        G = [0.62, 0.3, 0],
        B = [-0.3, 0, 0],
        ot = [0.3, 0, 0],
        ut = [0, 0.15, 0.2 * A],
        lt = (Z, H, Y) => {
          (T.tri(Z, H, Y, [2, 0, 0, 0]), T.tri(Z, Y, H, [2, 0, 0, 0]));
        };
      (lt(N, B, ut),
        lt(B, ot, ut),
        lt(ot, G, ut),
        lt([-0.3, 0.12, 0.02 * A], [0.3, 0.12, 0.02 * A], [0, 0.55, 0]));
    }
    let _ = (P, C, A, N = 2, G = 5.6, B = 22, ot = 92) => {
        let ut = new Float32Array(C * 4),
          lt = new Float32Array(C * 4),
          Z = 0;
        for (let H = 0; H < 4e3 && Z < C; H++) {
          let Y = K(B, ot, n()),
            q = (n() * 2 - 1) * Y * 0.5,
            st = ho.z - Y,
            ct = K(N, G, n()),
            V = 0.5 + 0.6 * n(),
            ft = En(q, st) < -0.8;
          for (let nt = 0; nt < 8 && ft; nt++)
            En(q + Math.cos(nt * 0.785) * ct * 1.15, st + Math.sin(nt * 0.785) * ct * V * 1.15) > -0.5 &&
              (ft = !1);
          ft &&
            (ut.set([q, st, ct, ct * V], Z * 4),
            lt.set(
              [
                ((0.045 + 0.04 * n()) / ct) * (n() < 0.5 ? 1 : -1) * 3,
                n() * Ve,
                A * (0.8 + 0.5 * n()) * (1 + Y * 0.004),
                n(),
              ],
              Z * 4,
            ),
            Z++);
        }
        return cn(Gn(P, Z, { iC: [ut, 4], iA: [lt, 4] }), R, 5);
      },
      R = pn(
        i,
        `in vec3 normal; in vec4 aG,iC,iA; out vec3 vW,vN; out vec4 vG; void main(){ float t=uT*iA.x*.35+iA.y; vec2 p=iC.xy+vec2(cos(t),sin(t))*iC.zw; vec2 dv=vec2(-sin(t),cos(t))*iC.zw*sign(iA.x); dv=normalize(dv); float heel=(.13+.10*gust(p))*uWind*sign(dv.y+.2)+.04*sin(uT*1.3+iA.y*9.); float pit=.05*sin(uT*1.7+iA.y*5.); vec3 q=position*iA.z; float c=cos(heel),s=sin(heel); q=vec3(q.x,q.y*c-q.z*s,q.y*s+q.z*c); c=cos(pit); s=sin(pit); q=vec3(q.x*c-q.y*s,q.x*s+q.y*c,q.z); vW=vec3(p.x+q.x*dv.x-q.z*dv.y,uSea+.02+.03*sin(uT*1.5+iA.y*7.)+q.y,p.y+q.x*dv.y+q.z*dv.x); vN=vec3(normal.x*dv.x-normal.z*dv.y,normal.y,normal.x*dv.y+normal.z*dv.x); vG=vec4(aG.xy,iA.w,0.); ${s} }`,
        "in vec3 vW,vN; in vec4 vG; void main(){ vec3 N=normalize(vN); float k=vG.z; vec3 alb=vG.x>1.5?vec3(.93,.93,.92):vG.x>.5?(k<.5?vec3(.92,.89,.82):k<.64?vec3(.80,.30,.16):k<.78?vec3(.86,.60,.16):k<.9?vec3(.16,.42,.50):vec3(.90,.78,.60)):vG.y>1.5?vec3(.3,.22,.15):k<.4?vec3(.85,.83,.8):k<.7?vec3(.12,.24,.36):vec3(.45,.17,.1); float nl=dot(N,uSunL); float tr=vG.x>.5?.55*sat(-nl)+.25:0.; vec3 c=alb*(sunC()*(sat(nl)+tr)*.8*shadow(vW+vec3(0.,.2,0.),.4)+ambient(N)*.9); fin(c,vW); }",
        { side: THREE.DoubleSide },
      ),
      L = new Rn();
    {
      let P = [0, 0, 0, 0],
        C = [
          [-1.15, 0.3, 0.04],
          [-0.9, 0.24, 0.17],
          [-0.2, 0.18, 0.22],
          [0.6, 0.2, 0.18],
          [1.25, 0.34, 0.02],
        ];
      for (let A = 0; A < C.length - 1; A++)
        for (let N of [1, -1]) {
          let [G, B, ot] = C[A],
            [ut, lt, Z] = C[A + 1],
            H = [G, B, ot * N],
            Y = [ut, lt, Z * N],
            q = [ut * 0.9, -0.1, Z * 0.3 * N],
            st = [G * 0.9, -0.1, ot * 0.3 * N];
          (N > 0 ? L.quad(st, q, Y, H, P) : L.quad(H, Y, q, st, P),
            L.quad([G, B - 0.03, 0], H, Y, [ut, lt - 0.03, 0], [0, 1, 0, 0]));
        }
      for (let [A, N] of [
        [-0.62, 0.86],
        [0.02, 1],
        [0.62, 0.9],
      ]) {
        L.tube([A, 0.1, 0], [A, 1.75 * N, 0], 0.02, 0.012, 4, [0, 2, 0, 0]);
        for (let G = 0; G < 3; G++) {
          let B = 0.34 + G * 0.46 * N,
            ot = 0.42 * N,
            ut = ((ot * 16) / 9) * (1 - G * 0.1) * 0.5,
            lt = 6;
          for (let Z = 0; Z < lt; Z++) {
            let H = Z / lt,
              Y = (Z + 1) / lt,
              q = (ct) => 0.16 * N * Math.sin(ct * Math.PI),
              st = (ct, V) => [A + V * ut * 0.82, B + ot * ct, 0.03 + q(ct) * 0.7 + V * 0.06];
            (L.quad(st(H, -1), st(H, 1), st(Y, 1), st(Y, -1), [1, 0, 0, 0]),
              L.quad(st(Y, -1), st(Y, 1), st(H, 1), st(H, -1), [1, 0, 0, 0]));
          }
        }
      }
    }
    let k = _(L.build(), 8, 0.95, 3.5, 7, 46, 104);
    {
      let P = k.geometry.attributes.iA.array;
      for (let C = 0; C < P.length; C += 4) ((P[C] *= 0.55), (P[C + 3] = 0.2));
    }
    t.add(_(M.build(), 40, 0.78), _(T.build(), 18, 0.62), k);
  }
  {
    let w = new Rn();
    (w.tube([0.011, 0, 0], [0.01, 0.062, 0], 0.009, 0.013, 5, [0, 1, 0, 0.6]),
      w.tube([-0.011, 0, 0], [-0.01, 0.062, 0], 0.009, 0.013, 5, [0, 1, 0, -0.6]),
      w.tube([0, 0.055, 0], [0, 0.108, 0], 0.021, 0.025, 6, [0, 0, 0, 0]),
      w.blob(0, 0.11, 0, 0.026, 0.01, 0.018, 0, [0, 0, 0, 0]),
      w.blob(0, 0.138, 0, 0.0145, 0.0175, 0.0145, 1, [1, 0, 0, 0]),
      w.tube([0.026, 0.107, 0], [0.038, 0.06, 0], 0.007, 0.006, 4, [0, 0, 0, 1]),
      w.tube([-0.026, 0.107, 0], [-0.038, 0.06, 0], 0.007, 0.006, 4, [0, 0, 0, -1]));
    let E = new Float32Array(256),
      T = new Float32Array(256);
    for (let k = 0; k < 64; k++) T.set([n(), n(), 0.78 + 0.4 * n(), n()], k * 4);
    let _ = Gn(w.build(), 64, { iP: [E, 4, 1], iA: [T, 4] }),
      R = Array.from({ length: 64 }, (k, P) => {
        let C = n(),
          A = P < 34 ? 0 : 1,
          N = 0,
          G = 0;
        if (A)
          for (let B = 0; B < 300; B++)
            if (n() < 0.45) {
              if (
                ((N = K(-6.5, 1.8, n())),
                (G = K(17.6, 23, n())),
                Math.hypot(N - xi.x, G - xi.z) > 0.6 && En(N, G) > 3.5)
              )
                break;
            } else {
              ((N = K(4, 10.5, n())), (G = K(8, 19, n())));
              let ot = En(N, G);
              if (ot > 0.25 && ot < 3.2) break;
            }
        return {
          mode: A,
          u: C,
          v: (0.006 + 0.004 * n()) * (n() < 0.5 ? -1 : 1),
          off: (n() - 0.5) * 0.16,
          sx: N,
          sz: G,
          ph: n() * Ve,
          run: n() < 0.35,
        };
      }),
      L = _.attributes.iP;
    ((o.people = (k) => {
      for (let P = 0; P < 64; P++) {
        let C = R[P],
          A,
          N,
          G;
        if (C.mode) {
          let ot = C.run ? 0.55 : 0.12,
            ut = C.run ? 0.42 : 0.2;
          ((A = C.sx + Math.cos(k * ot + C.ph) * ut),
            (N = C.sz + Math.sin(k * ot * 1.3 + C.ph) * ut),
            (G = k * ot + C.ph));
        } else {
          let ot = (C.u + C.v * k) % 1;
          ot < 0 && (ot += 1);
          let [ut, lt] = wh(ot),
            [Z, H] = wh(Math.min(1, ot + 0.01)),
            [Y, q] = wh(Math.max(0, ot - 0.01)),
            st = Z - Y,
            ct = H - q,
            V = Math.hypot(st, ct) || 1;
          ((A = ut - (ct / V) * C.off),
            (N = lt + (st / V) * C.off),
            (G = Math.atan2(st * Math.sign(C.v), ct * Math.sign(C.v))));
        }
        let B = Math.abs(Math.sin(k * (C.run ? 7 : 4) + C.ph)) * (C.run ? 0.016 : 0.006);
        ((L.array[P * 4] = A),
          (L.array[P * 4 + 1] = En(A, N) + B),
          (L.array[P * 4 + 2] = N),
          (L.array[P * 4 + 3] = G));
      }
      L.needsUpdate = !0;
    }),
      t.add(
        cn(
          _,
          pn(
            i,
            `in vec3 normal; in vec4 aG,iP,iA; out vec3 vW,vN; out vec3 vG; void main(){ float c=cos(iP.w),s=sin(iP.w); vec3 p=position*iA.z*.95; p.z+=aG.w*.018*sin(uT*5.+iA.x*20.)*p.y*8.; vW=iP.xyz+vec3(p.x*c+p.z*s,p.y,-p.x*s+p.z*c); vN=vec3(normal.x*c+normal.z*s,normal.y,-normal.x*s+normal.z*c); vG=vec3(aG.x,iA.y,iA.x); ${s} }`,
            "in vec3 vW,vN,vG; void main(){ vec3 N=normalize(vN); float k=vG.y; vec3 alb=vG.x>.5?mix(vec3(.22,.12,.07),vec3(.55,.36,.25),vG.z):k<.2?vec3(.85,.83,.78):k<.36?vec3(.78,.22,.13):k<.52?vec3(.88,.62,.12):k<.68?vec3(.10,.36,.46):k<.84?vec3(.16,.24,.52):vec3(.80,.42,.42); fin(alb*(sunC()*(sat(dot(N,uSunL))+.16)*shadow(vW,.08)+ambient(N)),vW); }",
          ),
          5,
        ),
      ));
  }
  {
    let M = new Rn(),
      w = (k, P, C, A, N) => {
        M.quad(k, P, C, A, N);
      };
    {
      let k = [0, 0.62, 0],
        P = [0.46, 0.14, -0.1],
        C = [0, -0.62, 0],
        A = [-0.46, 0.14, -0.1],
        N = [0, 0.14, 0.04];
      [
        [k, N, P, 0],
        [P, N, C, 1],
        [C, N, A, 0],
        [A, N, k, 1],
      ].forEach(([G, B, ot, ut]) => M.tri(G, B, ot, [0, ut, 0, 0]));
    }
    let E = 18;
    for (let k = 0; k < E; k++) {
      let P = k / E,
        C = (k + 1) / E;
      w(
        [-1, P, 0],
        [1, P, 0],
        [1, C, 0],
        [-1, C, 0],
        [
          [1, P, -1, 0],
          [1, P, 1, 0],
          [1, C, 1, 0],
          [1, C, -1, 0],
        ],
      );
    }
    let T = 14;
    for (let k = 0; k < T; k++) {
      let P = k / T,
        C = (k + 1) / T;
      w(
        [-1, P, 0],
        [1, P, 0],
        [1, C, 0],
        [-1, C, 0],
        [
          [2, P, -1, 0],
          [2, P, 1, 0],
          [2, C, 1, 0],
          [2, C, -1, 0],
        ],
      );
    }
    let _ = [
        [9.6, -9.6, 2, 4.4, 0.62, 4],
        [18, -32, 1, 6, 0.9, 0],
      ],
      R = new Float32Array(_.length * 4),
      L = new Float32Array(_.length * 4);
    (_.forEach((k, P) => {
      (R.set([k[0], En(k[0], k[1]) + 0.15, k[1], k[5]], P * 4), L.set([-k[2], k[3], k[4], P * 2.4], P * 4));
    }),
      t.add(
        cn(
          Gn(M.build(), _.length, { iA: [R, 4], iB: [L, 4] }),
          pn(
            i,
            `in vec4 aG,iA,iB; out vec3 vW; out vec3 vG; out vec2 vU; void main(){ float ph=iB.w; vec3 K=iA.xyz+vec3(iB.x*(1.+.12*sin(uT*.4+ph)),iB.y+.22*sin(uT*.7+ph*2.)+.1*sin(uT*1.9+ph),-iB.y*.25+.2*sin(uT*.5+ph*1.3)); float rl=.22*sin(uT*.8+ph)+.1*sin(uT*2.3+ph); vec3 R=normalize(vec3(cos(rl),sin(rl),.25)); vec3 Up=normalize(vec3(-sin(rl)*.9,cos(rl),-.45)); vec3 p; float sz=iB.z; if(aG.x<.5){ p=K+(R*position.x+Up*position.y+cross(R,Up)*position.z)*sz*.82; } else if(aG.x<1.5){ float u=aG.y; float L=sz*3.2*u; vec3 q=K-Up*.50*sz+vec3(-.55,-.42,.1)*L; float w=uT*3.4-u*7.+ph; q+=vec3(.0,sin(w),cos(w*.8))*.16*sz*u; p=q+vec3(.2,.9,.2)*aG.z*.045*sz*(1.-.6*u); } else { float u=aG.y; vec3 a=iA.xyz,b=K; p=mix(a,b,u); p.y-=.35*u*(1.-u)*iB.y*.35; vec3 V=normalize(uCamP-p); vec3 s=normalize(cross(V,b-a)); p+=s*aG.z*length(uCamP-p)*.00016; } vW=p; vG=vec3(aG.x,aG.y,iA.w); vU=position.xy; ${s} }`,
            "in vec3 vW,vG; in vec2 vU; void main(){ if(uMode>.5) discard; float k=vG.z; vec3 a=k<.5?vec3(.90,.89,.86):k<1.5?vec3(.86,.26,.14):k<2.5?vec3(.92,.64,.10):k<3.5?vec3(.10,.48,.54):k<4.5?vec3(.92,.90,.86):vec3(.84,.42,.46); vec3 b=k<.5?vec3(.86,.26,.14):k<3.5?vec3(.92,.90,.86):vec3(.20,.36,.66); vec3 alb=vG.x<.5?(vG.y<.5?a:b):vG.x<1.5?mix(a,b,step(.5,fract(vG.y*6.))):vec3(.85); vec3 c=alb*(sunC()*(.42+.10*vU.x)+ambient(vec3(0.,.4,.9))*.9); fin(c,vW); }",
            { side: THREE.DoubleSide },
          ),
          5,
        ),
      ));
  }
  {
    let M = new Rn();
    (M.tri([0.7, 0, 0], [-0.5, 0.05, 0.46], [-0.5, 0, 0.05], [0, 0, 0, 0]),
      M.tri([0.7, 0, 0], [-0.5, 0, -0.05], [-0.5, 0.05, -0.46], [0, 0, 0, 0]),
      M.tri([0.7, 0, 0], [-0.5, 0, 0.05], [-0.48, -0.2, 0], [1, 0, 0, 0]),
      M.tri([0.7, 0, 0], [-0.48, -0.2, 0], [-0.5, 0, -0.05], [1, 0, 0, 0]));
    let w = [
        [2, 6.6, 9, 9, 3.2, 0.16, 0.5, 0.75],
        [5, 8.4, -4, 12, 7, -0.1, 2.2, 0.95],
        [-7, 8.6, -6, 8, 6, 0.12, 4.1, 0.9],
        [14, 10, -22, 12, 7, 0.09, 1, 1.4],
        [-3, 11, -20, 14, 8, -0.085, 3, 1.5],
        [3, 7.2, 14, 5, 2, -0.2, 5.6, 0.5],
        [-14, 12, -24, 9, 8, 0.1, 0.2, 1.5],
      ],
      E = new Float32Array(w.length * 4),
      T = new Float32Array(w.length * 4);
    (w.forEach((A, N) => {
      (E.set(A.slice(0, 4), N * 4), T.set(A.slice(4), N * 4));
    }),
      t.add(
        cn(
          Gn(M.build(), w.length, { iA: [E, 4], iB: [T, 4] }),
          pn(
            i,
            `in vec3 normal; in vec4 aG,iA,iB; out vec3 vW,vN; void main(){ float t=uT*iB.y*1.4+iB.z; vec3 p=iA.xyz+vec3(cos(t)*iA.w,sin(t*2.3)*.5+.3*sin(uT*.5+iB.z),sin(t)*iB.x); vec3 f=normalize(vec3(-sin(t)*iA.w,cos(t*2.3)*.4,cos(t)*iB.x)*sign(iB.y)); vec3 in_=normalize(vec3(-cos(t),0.,-sin(t))); vec3 up=normalize(vec3(0.,1.,0.)+in_*.55+vec3(0.,0.,.15)*sin(uT*1.1+iB.z)); vec3 rt=normalize(cross(f,up)); up=cross(rt,f); vec3 q=position*iB.w*.75; vW=p+f*q.x+up*q.y+rt*q.z; vN=f*normal.x+up*normal.y+rt*normal.z; ${s} }`,
            "in vec3 vW,vN; void main(){ if(uMode>.5) discard; vec3 N=normalize(vN); if(dot(N,uCamP-vW)<0.) N=-N; float nl=dot(N,uSunL); fin(vec3(.94,.93,.91)*(sunC()*(sat(nl)+sat(-nl)*.5)*.75+ambient(N)*.95),vW); }",
            { side: THREE.DoubleSide },
          ),
          5,
        ),
      ));
    let _ = new Rn();
    (_.tri([0, 0, 0.1], [0, 0, -0.08], [0.5, 0, -0.03], [1, 0, 0, 0]),
      _.tri([0, 0, 0.1], [-0.5, 0, -0.03], [0, 0, -0.08], [-1, 0, 0, 0]),
      _.tri([0.03, 0, 0.12], [0, 0, -0.2], [-0.03, 0, 0.12], [0, 0, 0, 0]));
    let R = 74,
      L = new Float32Array(R * 4);
    for (let A = 0; A < R; A++) L.set([n(), n(), n(), A < 40 ? 0 : 1 + Math.floor(n() * 2)], A * 4);
    t.add(
      cn(
        Gn(_.build(), R, { iA: [L, 4] }),
        pn(
          i,
          `in vec4 aG,iA; out vec3 vW; void main(){ float f=iA.w; float t=uT*(.13+.02*f)+f*2.1; vec3 c=f<.5?vec3(-4.+sin(t)*13.,10.5+sin(t*1.7)*1.6,-14.+cos(t)*12.):f<1.5?vec3(9.+sin(t)*8.,6.+sin(t*2.)*1.,2.+cos(t)*7.):vec3(-14.+sin(t*.8)*8.,9.+sin(t)*1.5,-22.+cos(t*.8)*9.); vec3 vel=vec3(cos(t),.0,-sin(t)); float w=uT*.5+iA.x*9.; vec3 off=(iA.xyz-.5)*vec3(7.,2.4,5.)+vec3(sin(w),cos(w*1.3),sin(w*.7))*.5; vec3 f3=normalize(vel+vec3(0.,.1*sin(w),0.)); vec3 up=vec3(0.,1.,0.); vec3 r=normalize(cross(f3,up)); float fl=sin(uT*(8.+3.*iA.y)+iA.x*30.)*(.35+.65*smoothstep(-.2,.6,sin(uT*.9+iA.z*12.))); float s=.34+.12*iA.y; vec3 q=position*s; q.y+=abs(position.x)*fl*s*.9; q.x*=1.-.25*abs(fl)*abs(position.x); vW=c+off+r*q.x+up*q.y+f3*q.z; ${s} }`,
          "in vec3 vW; void main(){ if(uMode>.5) discard; fin(vec3(.12,.13,.15)*ambient(vec3(0.,.2,1.))+vec3(.05,.04,.03),vW); }",
          { side: THREE.DoubleSide },
        ),
        5,
      ),
    );
    let k = new Rn();
    k.quad([-0.5, -0.5, 0], [0.5, -0.5, 0], [0.5, 0.5, 0], [-0.5, 0.5, 0], [0, 0, 0, 0]);
    let P = 170,
      C = new Float32Array(P * 4);
    for (let A = 0; A < P; A++) C.set([n(), n(), n(), n()], A * 4);
    t.add(
      cn(
        Gn(k.build(), P, { iA: [C, 4] }),
        pn(
          i,
          `in vec4 iA; out vec3 vW; out float vK; void main(){ vec3 p=vec3(7.5-mod(iA.x*15.+uT*(.55+.5*iA.w),15.),4.2+iA.y*3.4+.35*sin(uT*.9+iA.x*30.),17.+iA.z*8.+.4*sin(uT*.7+iA.y*20.)); float a=uT*(2.+3.*iA.w)+iA.x*40.,b=uT*1.7+iA.z*30.; vec3 u=vec3(cos(a),sin(a)*.6,sin(b)),v=normalize(cross(u,vec3(sin(b),cos(a),.4))); float s=.018+.016*iA.w; vW=p+(normalize(u)*position.x+v*position.y*.7)*s; vK=iA.w; ${s} }`,
          "in vec3 vW; in float vK; void main(){ if(uMode>.5) discard; fin((vK<.5?vec3(.9,.86,.8):vK<.8?vec3(.85,.62,.5):vec3(.5,.6,.15))*(sunC()*.5+ambient(vec3(0.,1.,0.))*.7),vW); }",
          { side: THREE.DoubleSide },
        ),
        5,
      ),
    );
  }
  return o;
}
function c2(i, t, e, n, o) {
  let s = "gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);",
    a = { uO: new THREE.Vector3(xi.x, n, xi.z) },
    r = cn(
      e.wood,
      pn(
        i,
        `in vec3 normal; in vec4 aG; uniform vec3 uO; out vec3 vW,vN,vL; void main(){ vec3 p=position; float g=gust(uO.xz+p.xz*.6); float sw=(g*.07+.02*sin(uT*1.3+p.y))*uWind*p.y*p.y*.18; p+=vec3(-.95,0.,.3)*sw; vW=uO+p; vN=normal; vL=position; ${s} }`,
        `in vec3 vW,vN,vL; void main(){ vec3 N=normalize(vN); float a=atan(N.x,N.z); float n=texture(tNo,vec2(a*.6,vL.y*.35)).g*.6+texture(tNo,vec2(a*1.9+vL.x,vL.y*1.1)).g*.4; vec3 alb=mix(vec3(.055,.042,.032),vec3(.20,.16,.125),n); ${o ? "alb=vec3(.62,.645,.68)*(.5+.65*n);" : "alb=mix(alb,vec3(.10,.14,.045),smoothstep(.5,.8,n)*sat(N.y+.3)*.6);"} float sh=mix(.35,1.,shadow(vW+N*.05,.4)); fin(alb*(sunC()*sat(dot(N,uSunL)*.8+.2)*sh+ambient(N)*${o ? "1.25" : ".8"}),vW); }`,
      ),
      2,
    ),
    l = o ? [e.last] : e.leaves,
    c = l.length,
    u = new Float32Array(c * 4),
    f = new Float32Array(c * 4),
    h = ze(9),
    d = 0,
    p = 0,
    x = 0;
  for (let y of e.leaves) ((d += y[0]), (p += y[1]), (x += y[2]));
  let v = e.leaves.length;
  ((d /= v), (p /= v), (x /= v));
  let m = 0;
  for (let y of e.leaves) m = Math.max(m, Math.hypot(y[0] - d, (y[1] - p) * 1.2, y[2] - x));
  l.forEach((y, S) => {
    (u.set([y[0], y[1], y[2], Math.hypot(y[0] - d, (y[1] - p) * 1.2, y[2] - x) / m], S * 4),
      f.set([h(), h(), h(), h()], S * 4));
  });
  let g = new THREE.BufferGeometry();
  (g.setAttribute(
    "position",
    new THREE.BufferAttribute(
      new Float32Array([-0.5, 0, 0, -0.12, 0.42, 0.1, -0.12, -0.42, 0.1, 0.5, 0, 0]),
      3,
    ),
  ),
    g.setIndex([0, 2, 1, 1, 2, 3]));
  let b = cn(
    Gn(g, c, { iP: [u, 4], iA: [f, 4] }),
    pn(
      i,
      `in vec4 iP,iA; uniform vec3 uO,uC; out vec3 vW,vN; out vec4 vA; void main(){ vec3 b=iP.xyz; float g=gust(uO.xz+b.xz*.6); float sw=(g*.07+.02*sin(uT*1.3+b.y))*uWind*b.y*b.y*.18; vec3 p=b+vec3(-.95,0.,.3)*sw; float f=uWind*(.4+.9*g); p+=vec3(sin(uT*2.1+iA.x*30.),sin(uT*2.7+iA.y*30.),sin(uT*1.9+iA.z*30.))*.012*f; float a=iA.x*6.283+.5*f*sin(uT*5.+iA.w*40.),e=(iA.y-.5)*2.2+.4*f*sin(uT*6.3+iA.x*50.); vec3 x=vec3(cos(a)*cos(e),sin(e),sin(a)*cos(e)); vec3 y=normalize(cross(x,vec3(iA.z-.5,1.,iA.w-.5))); vec3 nn=cross(x,y); float s=.062*(.7+.6*iA.z); ${o ? "s=.22;" : ""} vW=uO+p+(x*position.x+y*position.y*.8+nn*position.z)*s; vN=normalize(mix(nn*sign(dot(nn,normalize(b-uC))+.001),normalize(b-uC),.62)); vA=vec4(iA.xz,iP.w,b.y); ${s} }`,
      O0 +
        `in vec3 vW,vN; in vec4 vA; void main(){ vec3 N=normalize(vN); vec3 alb=mix(vec3(.045,.085,.022),vec3(.135,.165,.048),vA.x); alb=mix(alb,vec3(.09,.125,.070),step(.62,vA.y)*.6); alb=mix(alb,vec3(.24,.20,.07),smoothstep(.88,1.,vA.y)*.5); ${o ? "alb=vec3(1.5,1.55,1.6);" : ""} float in_=smoothstep(.25,.95,vA.z); float sh=mix(.30,1.,smoothstep(-.35,.55,dot(normalize(N),uSunL)))*mix(.35,1.,in_); fin(foliage(alb,N,vW,sh,mix(.35,1.,in_)),vW); }`,
      { side: THREE.DoubleSide, uniforms: { uC: new THREE.Vector3(d, p - 0.3, x) } },
    ),
    3,
  );
  return (
    (r.material.uniforms.uO = b.material.uniforms.uO = { value: a.uO }),
    t.add(r, b),
    { wood: r, lv: b, n: c }
  );
}
var Ps = `
vec3 white(vec3 N,vec3 W,float sh,float ao,vec3 alb){ vec3 V=normalize(uCamP-W); float nl=sat(dot(N,uSunL)); vec3 c=alb*(sunC()*nl*.62*sh+ambient(N)*ao); float fr=pow(1.-sat(dot(N,V)),5.); vec3 r=reflect(-V,N); r.y=abs(r.y); vec3 sk=skyBase(r); c=mix(c,sk,fr*.55*mix(.5,1.,ao)); c+=sunC()*pow(sat(dot(r,uSunV)),140.)*.14*mix(.3,1.,sh); return c; }`;
function Ub(i, t, e) {
  let n = "gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);",
    o = ze(7),
    s = [],
    a = (y, S) => Sh(y, S),
    r = (y, S, M, w) => {
      let E = M * 0.5625,
        T = Math.max(6, ho.z - S),
        _ = Math.hypot(y, T);
      if (Math.abs(y) - M > T * 0.98 + 4) return;
      let R = 99,
        L = -99,
        k = 0,
        P = 0;
      for (let Z = 0; Z <= 4; Z++)
        for (let H = 0; H <= 4; H++) {
          let Y = a(y + (Z / 4 - 0.5) * M, S + (H / 4 - 0.5) * E);
          ((R = Math.min(R, Y)), (L = Math.max(L, Y)), (k += Y), P++);
        }
      if (L < -4) return;
      let C = Math.max(0.42, _ * 0.021),
        A = _ * 0.15,
        N = (L - R) / M,
        G = Yi(y * 0.07 + 3, S * 0.07, 2);
      if ((N > 0.42 || M > A || (N > 0.16 && M > A * 0.5) || (G > 0.02 && M > A * 0.42)) && M > C * 1.9) {
        for (let H = 0; H < 2; H++)
          for (let Y = 0; Y < 2; Y++)
            r(y + ((H + 0.5) / 2 - 0.5) * M, S + ((Y + 0.5) / 2 - 0.5) * E, M / 2, w + 1);
        return;
      }
      let ot = Math.hypot(y - xi.x, (S - xi.z) * 1.2),
        ut =
          _ < 22 ? Math.max(0.1, M * 0.09) : Math.max(0.16, Math.pow(2, Math.round(Math.log2(_ * 0.0135)))),
        lt = Math.round(((k / P) * 0.6 + L * 0.4) / ut) * ut;
      (ot < 3.6 && S > 16.5 && (lt = Math.min(lt, 4.4)), !(lt < -3.4) && s.push(y, lt, S, M, E, o(), w));
    };
  for (let y = -7; y <= 7; y++) for (let S = 0; S < 23; S++) r(y * 16, 33 - S * 9, 16, 0);
  let l = s.length / 7,
    c = new Float32Array(l * 4),
    u = new Float32Array(l * 4);
  for (let y = 0; y < l; y++)
    (c.set([s[y * 7], s[y * 7 + 1], s[y * 7 + 2], s[y * 7 + 5]], y * 4),
      u.set([s[y * 7 + 3], s[y * 7 + 4], s[y * 7 + 6], 0], y * 4));
  let f = new Rn();
  f.box(-0.5, -1, -0.5, 0.5, 0, 0.5, [0, 0, 0, 0], !0);
  let h = f.build(),
    p = pn(
      i,
      "in vec3 normal; in vec4 iP,iS; out vec3 vW,vN,vL; out vec4 vS; float lift(vec2 c){ float a=dot(c,vec2(.085,.052))-uTime*.16; float p=pow(.5+.5*sin(a),10.); float b=pow(.5+.5*sin(dot(c,vec2(-.041,.066))-uTime*.11+2.),14.); return p+b*.8; }" +
        `void main(){ float gap=.018*iS.x; float lf=(uMode>.5?0.:lift(iP.xz))*iS.x*.16; vec2 hs=vec2(iS.x,iS.y)-gap; float dep=3.2+iS.x*.3; vL=vec3(position.x*iS.x,position.y*dep,position.z*iS.y); vW=vec3(iP.x+position.x*hs.x,iP.y+lf+position.y*dep,iP.z+position.z*hs.y); vN=normal; vS=vec4(iS.xy,iP.w,lf); ${n} }`,
      Ps +
        `in vec3 vW,vN,vL; in vec4 vS; float ln(float x,float w){ float a=fwidth(x); return smoothstep(w+a,w,abs(fract(x-.5)-.5)/1.)*smoothstep(.5,.15,a); }
    void main(){ vec3 N=vN; vec4 b=baked(vW.xz); float d=length(vW-uCamP); vec3 alb=vec3(.93,.94,.935)*(.965+.035*vS.z); float ao=mix(.30,1.,b.g*b.g); float sh; float lit=0.;
     if(N.y>.5){ sh=shadow(vW+vec3(0.,.06,0.),.09); vec2 e=vS.xy*.5-abs(vL.xz); float ed=min(e.x,e.y); float aa=max(fwidth(ed),1e-4); float lip=smoothstep(.022*vS.x+aa,.022*vS.x-aa,ed); float g=0.; float sc=1.; vec2 q=vL.xz/vS.xy; for(int i=1;i<4;i++){ sc*=i==1?4.:4.; vec2 f=q*sc; vec2 w=fwidth(f); vec2 l=smoothstep(vec2(.05)+w,vec2(.05),abs(fract(f-.5)-.5))*smoothstep(.45,.1,max(w.x,w.y)); float on=step(.35,fract(vS.z*7.3+float(i)*.37)); g=max(g,max(l.x,l.y)*on*(.5/float(i))); } alb*=1.-.20*g; 
       // heliostats: every cell tilts together, so the glint walks over the hills
       float w=dot(vW.xz,vec2(.085,.052))-uTime*.16; vec2 cell=floor(q*4.); float tl=sin(w*1.0+cell.x*.0)*.10; N=normalize(N+vec3(tl*.35,0.,tl)); alb=mix(alb,vec3(1.),lip*.8); lit=lip*.07; vec3 c=white(N,vW,sh,ao,alb); c+=vec3(.86,.94,1.)*lit*.35; fin(c,vW); return; }
     float y=-vL.y; float st=.085; float f=y/st; float aw=fwidth(f); float seam=smoothstep(.16+aw,.14,abs(fract(f)-.5)*-1.+.5)*smoothstep(.9,.25,aw); float under=smoothstep(.0,.5,y); sh=shadow(vW+N*.12,.12); ao*=mix(1.,.42,smoothstep(.0,.8,y)); alb*=1.-.28*seam; vec3 c=white(N,vW,sh,ao,alb); float row=floor(f); float run=fract(row*.137+vS.z*.5-uTime*.05+ (abs(N.x)>.5?vL.z:vL.x)/vS.x*.5); c+=vec3(.78,.90,1.)*seam*smoothstep(.0,.06,run)*smoothstep(.16,.06,run)*.30*smoothstep(70.,20.,d); fin(c,vW); }`,
    ),
    x = cn(Gn(h, l, { iP: [c, 4], iS: [u, 4] }), p, 10);
  t.add(x);
  let v =
      "float lift(vec2 c){ float a=dot(c,vec2(.085,.052))-uTime*.16; float p=pow(.5+.5*sin(a),10.); float b=pow(.5+.5*sin(dot(c,vec2(-.041,.066))-uTime*.11+2.),14.); return p+b*.8; }",
    m =
      Ps +
      "in vec3 vW,vN,vL; void main(){ float sh=shadow(vW+vN*.05,.05); float ao=mix(.50,1.,smoothstep(.0,.8,vL.y)); vec3 c=white(vN,vW,mix(sh,1.,.12),ao,vec3(.95)); fin(c,vW); }",
    g = new Rn();
  g.box(-0.5, 0, -0.5, 0.5, 1, 0.5, [0, 0, 0, 0]);
  let b = g.build();
  {
    let y = [],
      S = [];
    for (let T = 0; T < l; T++) {
      let _ = s[T * 7],
        R = s[T * 7 + 1],
        L = s[T * 7 + 2],
        k = s[T * 7 + 3],
        P = k * 0.5625,
        C = Math.hypot(_, ho.z - L);
      if (R < -0.6 || C > 118) continue;
      let A = C > 74 ? 2 : 1,
        N = 0.92 * A,
        G = 0.8 * A;
      for (let B = Math.ceil((_ - k / 2) / N); B * N < _ + k / 2; B++)
        for (let ot = Math.ceil((L - P / 2) / G); ot * G < L + P / 2; ot++) {
          let ut = B * N,
            lt = ot * G;
          (Math.abs(ut - xi.x) < 3.75 && Math.abs(lt - xi.z) < 2.4) ||
            (L > 24.6 && Math.abs(ut) < 9 && lt > 27.4) ||
            (y.push(ut, R, lt, A), S.push(_, L, k, 0));
        }
    }
    let E = y.length / 4;
    (t.add(
      cn(
        Gn(b, E, { iA: [new Float32Array(y), 4], iB: [new Float32Array(S), 4] }),
        pn(
          i,
          `in vec3 normal; in vec4 iA,iB; out vec3 vW,vN,vL; ${v} void main(){ float lf=(uMode>.5?0.:lift(iB.xy))*iB.z*.16; float s=mix(1.,1.5,step(1.5,iA.w)); vL=position; vW=iA.xyz+vec3(position.x*.205*s,position.y*.364*s+lf-.005,position.z*.032*s); vN=normal; ${n} }`,
          m,
        ),
        4,
      ),
    ),
      (e.stones = E));
  }
  {
    let y = [];
    for (let _ = -12; _ <= 12; _++)
      for (let R = -62; R <= 12; R++) {
        let L = _ * 1.84,
          k = R * 1.035,
          P = -9;
        for (let [A, N] of [
          [0, 0],
          [0.9, 0],
          [-0.9, 0],
          [0, 0.5],
          [0, -0.5],
        ])
          P = Math.max(P, Sh(L + A, k + N));
        if (P > -0.95 || k > 9 || Math.abs(L) > 20) continue;
        let C = (9 - k) / 72 + 0.006 * Yi(L * 0.21, k * 0.21, 2) + 0.0035 * Math.abs(L - 2);
        y.push(L, k, C, o());
      }
    let w = y.length / 4,
      E = "float up(float d){ return smoothstep(0.,1.,(uTime*.0043+.30-iA.z)*9.+d); }";
    t.add(
      cn(
        Gn(h, w, { iA: [new Float32Array(y), 4] }),
        pn(
          i,
          `in vec3 normal; in vec4 iA; out vec3 vW,vN; out vec2 vL; ${E} void main(){ float k=up(0.); float y=mix(-2.4,-.46,k); vW=vec3(iA.x+position.x*${(1.84 * 0.955).toFixed(3)},y+position.y*1.6,iA.y+position.z*${(1.035 * 0.925).toFixed(3)}); vN=normal; vL=vec2(k,position.y); ${n} }`,
          Ps +
            "in vec3 vW,vN; in vec2 vL; void main(){ if(uMode>.5||vW.y<-1.6) discard; float wet=smoothstep(.95,.5,vL.x); vec3 c=white(vN,vW,shadow(vW,.15),vN.y>.5?1.:mix(1.,.35,smoothstep(0.,-.3,vL.y)),vec3(.93)*(1.-.35*wet)); fin(c,vW); }",
        ),
        7,
      ),
    );
    let T = new Float32Array(w * 8);
    for (let _ = 0; _ < w; _++)
      for (let R = 0; R < 2; R++)
        T.set([y[_ * 4] + (R - 0.5) * 0.92, y[_ * 4 + 1], y[_ * 4 + 2], y[_ * 4 + 3]], (_ * 2 + R) * 4);
    (t.add(
      cn(
        Gn(b, w * 2, { iA: [T, 4] }),
        pn(
          i,
          `in vec3 normal; in vec4 iA; out vec3 vW,vN,vL; ${E} void main(){ float k=up(-.75); k=k*k*(3.-2.*k); vL=position; float y=mix(-2.4,-.46,up(0.)); vW=vec3(iA.x+position.x*.205,y+(position.y-1.+k)*.364,iA.y+position.z*.032); vN=normal; ${n} }`,
          m.replace("void main(){", "void main(){ if(uMode>.5||vW.y<-.9) discard;"),
        ),
        7,
      ),
    ),
      t.add(
        cn(
          Gn(h, w, { iA: [new Float32Array(y), 4] }),
          pn(
            i,
            `in vec3 normal; in vec4 iA; out vec3 vW,vN; void main(){ float q=clamp((uTime*.0043+.30-iA.z)*8.5+1.04,0.,1.); float e=q*q*(3.-2.*q); float s=smoothstep(0.,.10,q)*step(q,.999); float y=mix(11.,-.40,pow(e,.85)); float an=(1.-smoothstep(.25,.97,e))*1.25; float ca=cos(an),sa=sin(an); vec3 pp=position*vec3(${(1.84 * 0.86).toFixed(3)},.04,${(1.84 * 0.86 * 0.5625).toFixed(3)})*s; vW=vec3(iA.x,y,iA.y)+vec3(pp.x,pp.y*ca-pp.z*sa,pp.y*sa+pp.z*ca); vN=vec3(normal.x,normal.y*ca-normal.z*sa,normal.y*sa+normal.z*ca); ${n} }`,
            Ps +
              "in vec3 vW,vN; void main(){ if(uMode>.5) discard; vec3 N=normalize(vN); fin(white(N,vW,1.,1.,vec3(.96))+sunC()*vec3(.90,.97,1.)*(.10+.16*sat(dot(-N,uSunL))),vW); }",
          ),
          7,
        ),
      ),
      (e.sea = w));
  }
  {
    let y = [],
      S = [];
    for (let E = 0; E < l; E++) {
      let T = s[E * 7],
        _ = s[E * 7 + 1],
        R = s[E * 7 + 2],
        L = s[E * 7 + 3],
        k = Math.hypot(T - xi.x, R - xi.z);
      if (_ < -0.4 || R > -8 || Yi(T * 0.06 + 5, R * 0.06 + 2, 2) < 0.06) continue;
      let C = L > 2.2 ? 3 : L > 1.1 ? 2 : 1;
      for (let A = 0; A < C; A++)
        for (let N = 0; N < C; N++)
          (y.push(T + ((A + 0.5) / C - 0.5) * L, _, R + ((N + 0.5) / C - 0.5) * L * 0.5625, (L / C) * 0.74),
            S.push(T, R, L, 0));
    }
    let M = y.length / 4,
      w = new Rn();
    (w.box(-0.5, -0.5, -0.5, 0.5, 0.5, 0.5, [0, 0, 0, 0], !0),
      w.box(-0.02, -1, -0.02, 0.02, 0, 0.02, [1, 0, 0, 0]),
      t.add(
        cn(
          Gn(w.build(), M, { iA: [new Float32Array(y), 4], iB: [new Float32Array(S), 4] }),
          pn(
            i,
            `in vec3 normal; in vec4 aG,iA,iB; out vec3 vW,vN; out vec2 vL; float lift(vec2 c){ float a=dot(c,vec2(.085,.052))-uTime*.16; float p=pow(.5+.5*sin(a),10.); float b=pow(.5+.5*sin(dot(c,vec2(-.041,.066))-uTime*.11+2.),14.); return p+b*.8; } void main(){ float w=dot(iA.xz,vec2(.060,.034))-uTime*.30; float an=.22+.62*sin(w); float c=cos(an),s=sin(an); float lf=(uMode>.5?0.:lift(iB.xy))*iB.z*.16; vec3 p; vec3 nn=normal; if(aG.x<.5){ p=position*vec3(iA.w,.035*iA.w+.008,iA.w*.5625); p=vec3(p.x,p.y*c-p.z*s,p.y*s+p.z*c); nn=vec3(normal.x,normal.y*c-normal.z*s,normal.y*s+normal.z*c); } else { p=position*vec3(iA.w,iA.w*.36,iA.w); } vW=iA.xyz+vec3(0.,iA.w*.36+lf,0.)+p; vN=nn; vL=vec2(aG.x,position.x); ${n} }`,
            Ps +
              "in vec3 vW,vN; in vec2 vL; void main(){ if(uMode>.5) discard; vec3 N=normalize(vN); vec3 c=white(N,vW,mix(.5,1.,shadow(vW+vec3(0.,.1,0.),.2)),1.,vL.x>.5?vec3(.6):vec3(.97)); vec3 V=normalize(uCamP-vW); if(vL.x<.5){ float g=pow(sat(dot(reflect(-V,N),normalize(uSunL+vec3(-.3,.1,.2)))),24.); c+=sunC()*g*.22; } fin(c,vW); }",
          ),
          6,
        ),
      ),
      (e.coll = M));
  }
  {
    let y = new Set(),
      S = [],
      M = 0.82,
      w = 0.62;
    for (let [R, , L, , k] of e.houses) {
      let P = Math.round(R / M),
        C = Math.round(L / w),
        A = P + "," + C;
      if (y.has(A)) continue;
      y.add(A);
      let N = P * M,
        G = C * w,
        B = Sh(N, G);
      B < 0.1 || S.push(N, B, G, ((P * 31 + C * 17) % 7) / 7);
    }
    let E = S.length / 4,
      T = new Float32Array(S),
      _ = new Rn();
    (_.box(-0.5, -0.8, -0.5, 0.5, 1, 0.5, [0, 0, 0, 0]),
      t.add(
        cn(
          Gn(_.build(), E, { iP: [T, 4] }),
          pn(
            i,
            `in vec3 normal; in vec4 iP; out vec3 vW,vN,vL; void main(){ float s=.62; vL=position; float lf=uMode>.5?0.:(.5+.5*sin(dot(iP.xz,vec2(.22,.31))-uTime*.22))*.28; vW=iP.xyz+position*vec3(s*1.0,s*.5625*1.55,.085)+vec3(0.,lf,0.); vN=normal; ${n} }`,
            Ps +
              "in vec3 vW,vN,vL; void main(){ float sh=shadow(vW+vec3(0.,.1,0.)+vN*.1,.15); float ao=mix(.6,1.,smoothstep(-.1,.8,vL.y)); vec3 c=white(vN,vW,sh,ao,vec3(.95,.955,.95)); float f=vL.y*9.; float aw=fwidth(f); float l=smoothstep(.14+aw,.12,abs(fract(f)-.5))*smoothstep(.8,.2,aw)*step(.5,vN.z); c*=1.-.12*l; c+=vec3(.8,.9,1.)*.05*l*pow(.5+.5*sin(vW.x*.7+vW.z*.4-uTime*.5),6.); fin(c,vW); }",
          ),
          6,
        ),
      ));
  }
  {
    let y = [],
      S = (R, L, k, P, C, A, N) => {
        let G = Math.floor((P - k) / C);
        for (let B = 0; B < G; B++) y.push(0, R, L, A, B * C, P - k, k, N);
      },
      M = (R, L, k, P, C, A, N, G = 0) => {
        let B = Math.floor((P - k) / C);
        for (let ot = 0; ot < B; ot++) y.push(R, L, G, A, ot * C, P - k, k, 100 + N);
      };
    for (let R = 0; R < 3; R++) S(0.9, -22 - R * 15, -70, 70, 2.4, 1.05, 0.75);
    for (let R = 0; R < 3; R++) S(6.2 + R * 0.75, -30, -80, 80, 2.6, 1.1, -0.75);
    for (let R = 0; R < 2; R++) S(13 + R * 1.6, -86, -150, 150, 4.2, 2.2, 0.6);
    for (let R = 0; R < 2; R++) M(2.4 + R * 7.4, -0.35, -130, 11, 3.6, 1.1, 0.5);
    for (let R = 0; R < 2; R++) M(-19 + R * 34, 8.2, -120, 30, 3.4, 1.3, -0.5);
    let w = y.length / 8,
      E = new Float32Array(w * 4),
      T = new Float32Array(w * 4);
    for (let R = 0; R < w; R++)
      (E.set(y.slice(R * 8, R * 8 + 4), R * 4), T.set(y.slice(R * 8 + 4, R * 8 + 8), R * 4));
    let _ = new Rn();
    (_.box(-0.5, -0.5, -0.5, 0.5, 0.5, 0.5, [0, 0, 0, 0], !0),
      t.add(
        cn(
          Gn(_.build(), w, { iA: [E, 4], iB: [T, 4] }),
          pn(
            i,
            `in vec3 normal; in vec4 iA,iB; out vec3 vW,vN; void main(){ float alongZ=step(50.,iB.w); float v=iB.w-alongZ*100.; float s=iB.z+mod(iB.x+uTime*v,iB.y); vec3 c=alongZ>.5?vec3(iA.x,iA.y,s):vec3(s,iA.y,iA.z); vec3 p=position*vec3(iA.w,.03,iA.w*.5625); vW=c+p; vN=normal; ${n} }`,
            Ps +
              "in vec3 vW,vN; void main(){ if(uMode>.5) discard; vec3 c=white(vN,vW,shadow(vW,.2),1.,vec3(.96));  fin(c,vW); }",
          ),
          6,
        ),
      ));
  }
  {
    let y = new Rn(),
      S = 8,
      M = 4.5,
      w = 0.1,
      E = 0.1;
    (y.box(-S, M - w, -E, S, M, E, [0, 0, 0, 0], !0),
      y.box(-S, -M, -E, S, -M + w, E, [0, 0, 0, 0], !0),
      y.box(-S, -M, -E, -S + w, M, E, [0, 0, 0, 0], !0),
      y.box(S - w, -M, -E, S, M, E, [0, 0, 0, 0], !0));
    let T = [],
      _ = 6;
    for (let L = 0; L < _; L++) T.push(L * 20.25, 0, 0, 1);
    for (let L = 0; L < 5; L++) T.push(L * 24, 1, 0, 1.9);
    let R = new Float32Array(T);
    t.add(
      cn(
        Gn(y.build(), T.length / 4, { iA: [R, 4] }),
        pn(
          i,
          `in vec3 normal; in vec4 iA; out vec3 vW,vN; out float vF; void main(){ float L=iA.y<.5?121.5:120.; float s=mod(iA.x+uTime*(iA.y<.5?.8:.6),L); vec3 c=iA.y<.5?vec3(8.5,4.2,-122.+s):vec3(-58.+s,9.6,-64.); vec3 p=position; p.xy*=iA.w; vW=c+p; vN=normal; vF=iA.y<.5?smoothstep(-6.,-20.,c.z)*smoothstep(-122.,-104.,c.z):smoothstep(-58.,-48.,c.x)*smoothstep(62.,50.,c.x); ${n} }`,
          Ps +
            "in vec3 vW,vN; in float vF; void main(){ if(uMode>.5||vF<.01) discard; vec3 c=white(vN,vW,1.,1.,vec3(.98))+vec3(.05,.06,.07); if(uClip>.5&&vW.y<uSea-.02) discard; o=vec4(air(c,vW),vF); }",
          { transparent: !0 },
        ),
        71,
      ),
    );
  }
  {
    let y = new Rn();
    y.box(-0.5, -0.5, -0.5, 0.5, 0.5, 0.5, [0, 0, 0, 0], !0);
    let S = [];
    for (let E = 0; E < 150; E++) S.push(0, E, 0, 0);
    for (let E = 0; E < 4; E++) for (let T = 0; T < 64; T++) S.push(E + 1, T, 0, 0);
    let M = new Float32Array(S),
      w = [];
    for (let [E, T] of [
      [0.016, 92],
      [0.044, 130],
      [0.536, 190],
      [0.675, 150],
      [0.7, 118],
      [0.775, 170],
      [0.865, 140],
      [0.955, 120],
    ]) {
      let _ = (E * 2 - 1) * 0.543 * T,
        R = ho.z - T;
      for (let L = 0; L < 90; L++) w.push(_, L, R, T * 0.0085);
    }
    (t.add(
      cn(
        Gn(y.build(), w.length / 4, { iA: [new Float32Array(w), 4] }),
        pn(
          i,
          `in vec3 normal; in vec4 iA; out vec3 vW,vN; void main(){ float sp=iA.w*.62; float y=mod(iA.y*sp+uTime*.9,90.*sp); vW=vec3(iA.x,y-1.,iA.z)+position*vec3(iA.w,iA.w*.07,iA.w*.5625); vN=normal; ${n} }`,
          Ps + "in vec3 vW,vN; void main(){ if(uMode>.5) discard; fin(white(vN,vW,1.,1.,vec3(.96)),vW); }",
        ),
        5,
      ),
    ),
      t.add(
        cn(
          Gn(y.build(), S.length / 4, { iA: [M, 4] }),
          pn(
            i,
            `in vec3 normal; in vec4 iA; uniform vec4 uTw; out vec3 vW,vN; void main(){ float k=iA.x; float sp=k<.5?.46:1.08; float H0=k<.5?69.:69.12; float y=mod(iA.y*sp+uTime*(k<.5?.8:-.55),H0); float sz=k<.5?2.7:.9; vec2 o2=k<.5?vec2(0.):vec2(k<2.5?-1.:1.,mod(k,2.)<.5?-1.:1.)*vec2(2.25,1.35); vec3 p=position*vec3(sz,.085,sz*.5625); vW=uTw.xyz+vec3(o2.x,y,o2.y)+p; vN=normal; ${n} }`,
            Ps +
              "in vec3 vW,vN; void main(){ if(uMode>.5) discard; vec3 c=white(vN,vW,1.,1.,vec3(.96)); if(vN.y<-.5) c*=.78; fin(c,vW); }",
            { uniforms: { uTw: new THREE.Vector4(Ur.x, 1, Ur.z, 0) } },
          ),
          5,
        ),
      ));
  }
  {
    let y = new Rn(),
      S = 3.4,
      M = 3.825,
      w = 1.9,
      E = 4.36;
    y.box(-S, 0, -w, S, M, w, [0, 0, 0, 0]);
    let T = cn(
      y.build(),
      pn(
        i,
        `in vec3 normal; out vec3 vW,vN,vL; uniform vec3 uO; void main(){ vL=position; vN=normal; vW=uO+position; ${n} }`,
        `in vec3 vW,vN,vL; void main(){ if(uMode>.5) discard; vec3 V=normalize(uCamP-vW); float fr=pow(1.-abs(dot(vN,V)),4.); vec3 r=reflect(-V,gl_FrontFacing?vN:-vN); vec3 sk=skyBase(vec3(r.x,abs(r.y)+.03,r.z)); vec3 hs=vec3(${S.toFixed(3)},${(M / 2).toFixed(3)},${w.toFixed(3)}); vec3 q=hs-abs(vL-vec3(0.,hs.y,0.)); float e=vN.x!=0.?min(q.y,q.z):vN.y!=0.?min(q.x,q.z):min(q.x,q.y); float aa=fwidth(e); float ed=smoothstep(.034+aa,.034-aa,e); float ed2=smoothstep(.30,.0,e); float band=vN.z>.5?smoothstep(.0,.02,sin((vL.x*.8+vL.y*.9)*1.1+.9)-.72)*.05:0.; float a=.045+min(fr,.5)*.22+ed*.96+ed2*ed2*.16+band; vec3 c=mix(min(sk,vec3(.16,.18,.2))+vec3(.012,.016,.02),vec3(.80,.88,.96),ed)+vec3(.10,.12,.14)*ed2*ed2; a=sat(a); if(!gl_FrontFacing){ float bk=vN.z<-.5?.90:.60; float gy=vL.y/3.825; vec3 fc=mix(vec3(.046,.056,.068),vec3(.016,.021,.028),gy); c=mix(fc,vec3(.55,.62,.70),ed*.8); a=max(bk*step(.5,1.-step(.5,abs(vN.y))),ed*.8); } o=vec4(air(c,vW),a); }`,
        {
          transparent: !0,
          depthWrite: !1,
          side: THREE.DoubleSide,
          uniforms: { uO: new THREE.Vector3(xi.x, E, xi.z) },
        },
      ),
      80,
    );
    (t.add(T), (e.glass = T));
  }
  return ((e.slabCount = l), e);
}
var Hb = 0.5,
  $R = `precision highp float; in vec2 vP; out vec4 o; uniform vec3 uC; uniform float uA,uH,uPx,uHot; uniform vec3 uY;
 float disc(float y,float r){ return length(vec2(vP.x,vP.y-y))-r; }
 void main(){ float px=uPx; float c=smoothstep(1.35+px,1.35-px*.3,abs(vP.x)); vec4 k=vec4(uC,1.)*c; float sh=exp(-abs(vP.x)*.11)*.16; k=max(k,vec4(0.,0.,0.,sh));
 float r0=9.5, r1=15.+3.*uHot; float d=min(min(disc(uY.x,r0),disc(uY.z,r0)),disc(uY.y,r1)); float ds=min(min(disc(uY.x,r0),disc(uY.z,r0)),disc(uY.y,r1)); float w=mix(3.,3.6,step(disc(uY.y,r1),d+.01)); k=mix(k,vec4(0.,0.,0.,max(k.a,.22)),0.); float s2=exp(-max(ds,0.)*.16)*.2; k.a=max(k.a,s2*step(0.,ds)); float D=smoothstep(px,-px,d), I=smoothstep(px,-px,d+w); k=mix(k,vec4(uC,1.),D); k=mix(k,vec4(1.),I); o=k*uA; }`,
  Bb = {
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
            uC: { value: new THREE.Vector3(...Do(i.SELECT)) },
            uA: { value: 1 },
            uH: { value: 1 },
            uPx: { value: 0.7 },
            uHot: { value: 0 },
            uY: { value: new THREE.Vector3() },
          },
        }),
        ut = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), ot);
      ((ut.frustumCulled = !1), B.add(ut));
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
        ]) {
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

export { Bb };
