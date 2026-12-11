import * as THREE from "three";
import { Ct, K, bt, kt, ze } from "../engine/math.js";
import { Ln } from "../engine/fonts.js";

var lR = 2.4800000000000004,
  mh = { x0: -1.53, x1: 27.86, y0: -1.06, y1: 14.87 },
  Fa = 0.6533 / (14 * 0.53),
  Js = [
    [-40, -0.45, 0.02],
    [0, Math.log(1.7), 0.0265],
    [45, Math.log(6), 0.0305],
    [101, Math.log(40), 0.037],
    [181, Math.log(1e3), 0.0415],
    [460, Math.log(1e3) + 279 * 0.0425, 0.0425],
  ];
function Y5(i) {
  if (i <= Js[0][0]) return Js[0][1] + (i - Js[0][0]) * Js[0][2];
  for (let e = 0; e < Js.length - 1; e++) {
    let n = Js[e],
      o = Js[e + 1];
    if (i <= o[0]) {
      let s = o[0] - n[0],
        a = (i - n[0]) / s,
        r = a * a,
        l = r * a;
      return (
        n[1] * (2 * l - 3 * r + 1) + n[2] * s * (l - 2 * r + a) + o[1] * (-2 * l + 3 * r) + o[2] * s * (l - r)
      );
    }
  }
  let t = Js[Js.length - 1];
  return t[1] + (i - t[0]) * t[2];
}
var os = 512,
  wc = -40,
  cR = (7 * 0.0352) / 0.6533,
  ph = new Float64Array(os);
for (let i = 0; i < os; i++) ph[i] = Y5(wc + i);
var Lr = new Float64Array(os),
  to = { x: 13, y: 3 },
  K5 = { x: 7, y: 7 };
var R0 = class {
  constructor() {
    ((this.lut = new Float32Array(os * 2)),
      (this.A = { x: 9.5, y: 3.5 }),
      (this.lam = -1),
      (this.om = 1),
      (this.Ra = 1),
      (this.SA = 1),
      (this.M = [1, 0, 0, 1]),
      (this.tr = [0, 0]),
      (this.fish = 0),
      (this.H = [8, 4, 2, 1.5]),
      (this.fin = null),
      this._final());
  }
  _build(t) {
    let e = Math.max(t, 0.0025),
      n = e * cR,
      o = 0.6533 / 14;
    this.om = n;
    let s = ph[14],
      a = 0;
    Lr[0] = 0;
    for (let h = 1; h < os; h++) {
      let d = e * (ph[h - 1] - s),
        p = e * (ph[h] - s),
        x = p - d;
      ((a += o * (Math.abs(x) < 1e-6 ? Math.exp(d) : (Math.exp(p) - Math.exp(d)) / x)), (Lr[h] = a));
    }
    let r = 14 * this.A.x + this.A.y - 4 - wc,
      l = Math.floor(r),
      c = r - l,
      u = Lr[l] + (Lr[l + 1] - Lr[l]) * c,
      f = Math.sqrt(1 + 2 * n * u);
    this.Ra = f / n;
    for (let h = 0; h < os; h++) {
      let d = Math.sqrt(1 + 2 * n * Lr[h]);
      ((this.lut[h * 2] = (2 * (Lr[h] - u)) / (d + f)),
        (this.lut[h * 2 + 1] = (Math.exp(e * (ph[h] - s)) / d) * o));
    }
    this.sA = Math.exp(e * (Y5(r + wc) - s)) / f;
  }
  _r(t) {
    let e = Math.min(os - 1.001, Math.max(0, t - wc)),
      n = Math.floor(e),
      o = e - n,
      s = this.lut,
      a = s[n * 2],
      r = s[n * 2 + 2],
      l = s[n * 2 + 1],
      c = s[n * 2 + 3],
      u = o * o,
      f = u * o;
    return a * (2 * f - 3 * u + 1) + l * (f - 2 * u + o) + r * (-2 * f + 3 * u) + c * (f - u);
  }
  q(t, e) {
    let n = this._r(14 * t + e - 4),
      o = this.om * ((e - this.A.y) * 0.53 - Fa * (t - this.A.x) * 0.6533),
      s = n + this.Ra,
      a = Math.sin(o / 2);
    return [n - 2 * s * a * a, s * Math.sin(o)];
  }
  _final() {
    this._build(1);
    let t = [-8.5, 0.75],
      e = this.q(to.x + 0.5, to.y + 0.5),
      n = e[0] + this.Ra,
      o = e[1],
      s = Math.atan2(o, n),
      r = 14.2 / Math.hypot(n, o),
      c = -0.06 - s - Math.atan(Fa);
    ((this.fin = { Z: r, rot: c, v: t, SA: r * this.sA }), this._m(r, c));
    let u = this.M;
    this.fin.tr = [t[0] - u[0] * -this.Ra, t[1] - u[2] * -this.Ra];
  }
  _m(t, e) {
    let n = Math.cos(e) * t,
      o = Math.sin(e) * t,
      s = 1 / (1 + Fa * Fa),
      a = [s, -Fa * s, Fa * s, s];
    ((this.M[0] = n * a[0] - o * a[2]),
      (this.M[1] = n * a[1] - o * a[3]),
      (this.M[2] = o * a[0] + n * a[2]),
      (this.M[3] = o * a[1] + n * a[3]));
  }
  set(t, { tilt: e = 0, dx: n = 0, dy: o = 0, zoom: s = 1 } = {}) {
    ((this.lam = t), this._build(t));
    let a = this.fin,
      r = Math.exp(Math.log(a.SA) * t) * s,
      l = r / this.sA;
    ((this.Z = l), this._m(l, a.rot * t + e));
    let c = -8.6 + this.A.x * 0.6533,
      u = -lR + this.A.y * 0.53,
      f = t;
    ((this.tr[0] = c + (a.tr[0] - c) * f + n), (this.tr[1] = u + (a.tr[1] - u) * f + o));
  }
  at(t, e, n = [0, 0]) {
    let o = this.q(t, e),
      s = this.M,
      a = s[0] * o[0] + s[1] * o[1] + this.tr[0],
      r = -(s[2] * o[0] + s[3] * o[1] + this.tr[1]);
    if (this.fish > 0) {
      let l = t - to.x - 0.5,
        c = e - to.y - 0.5,
        u = this.H,
        f = (h, d, p) => {
          let x = Math.sign(h),
            v = Math.abs(h);
          return v <= 0.5 ? h * 2 * d : x * (d + p * (1 - 1 / (1 + (v - 0.5) * 0.5)));
        };
      ((a += (f(l, u[0], u[2]) - a) * this.fish), (r += (-f(c, u[1], u[3]) - r) * this.fish));
    }
    return ((n[0] = a), (n[1] = r), n);
  }
};
function j5() {
  let i = new Uint8Array(1512),
    t = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31],
    e = 4;
  for (let n = 0; n < 12; n++)
    for (let o = 1; o <= t[n]; o++, e++) {
      let s = Math.floor(e / 14),
        a = e % 14,
        r = (a * 27 + s) * 4;
      ((i[r] = o), (i[r + 1] = n), (i[r + 2] = a % 7), (i[r + 3] = 255));
    }
  return i;
}
var $5 = [0, 2, 4, 6, 8, 11, 13, 15, 17, 19, 22, 24];
var uR = [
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
  Mc = 2048,
  Sc = 1344;
function Z5(i) {
  let t = document.createElement("canvas");
  ((t.width = Mc), (t.height = Sc));
  let e = t.getContext("2d");
  ((e.fillStyle = "#000"), e.fillRect(0, 0, Mc, Sc), (e.fillStyle = "#fff"), (e.textBaseline = "alphabetic"));
  let n = { family: "Geist", weight: 500 },
    o = { family: "Geist", weight: 500 };
  e.font = Ln(n, 160);
  for (let v = 0; v < 32; v++) e.fillText(String(v), (v % 8) * 256 + 24, Math.floor(v / 8) * 160 + 128);
  e.font = Ln(o, 108);
  let s = [];
  (uR.forEach((v, m) => {
    let g = (m % 3) * 682,
      b = 640 + Math.floor(m / 3) * 128;
    (e.fillText(v, g + 20, b + 96), s.push(e.measureText(v).width + 40));
  }),
    (e.font = Ln({ family: "Geist", weight: 500 }, 160)),
    (e.textAlign = "center"),
    ["M", "T", "W", "F", "S"].forEach((v, m) => e.fillText(v, m * 192 + 96, 1302)),
    (e.textAlign = "left"),
    (e.font = Ln("display", 150)),
    e.fillText("2027", 980, 1302));
  let a = e.measureText("2027").width + 40,
    r = new THREE.CanvasTexture(t);
  ((r.generateMipmaps = !1),
    (r.minFilter = r.magFilter = THREE.NearestFilter),
    (r.flipY = !1),
    (r.colorSpace = THREE.NoColorSpace));
  let l = i.target({ w: Mc, h: Sc, filter: THREE.NearestFilter }),
    c = i.target({ w: Mc, h: Sc, filter: THREE.NearestFilter }),
    u = i.target({ w: Mc, h: Sc, mips: !0 });
  u.texture.anisotropy = 4;
  let f = i.pass(
    "uniform sampler2D tA; void main(){ float v=texelFetch(tA,ivec2(gl_FragCoord.xy),0).r; o=v>.5?vec4(0,0,90,90):vec4(90,90,0,0); }",
    { tA: r },
  );
  f.render(l);
  let h = i.pass(
      `uniform sampler2D tA; uniform int uS; void main(){ ivec2 p=ivec2(gl_FragCoord.xy); vec4 b=vec4(90); float d0=1e5,d1=1e5; for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ ivec2 q=p+ivec2(x,y)*uS; if(q.x<0||q.y<0||q.x>=${Mc}||q.y>=${Sc})continue; vec4 n=texelFetch(tA,q,0)+vec4(vec2(x,y)*float(uS),vec2(x,y)*float(uS)); float a=dot(n.xy,n.xy),c=dot(n.zw,n.zw); if(a<d0){d0=a;b.xy=n.xy;} if(c<d1){d1=c;b.zw=n.zw;} } o=b; }`,
      { tA: null, uS: 1 },
    ),
    d = l,
    p = c;
  for (let v of [16, 8, 4, 2, 1, 1])
    ((h.u.tA.value = d.texture), (h.u.uS.value = v), h.render(p), ([d, p] = [p, d]));
  let x = i.pass(
    "uniform sampler2D tA,tB; void main(){ ivec2 p=ivec2(gl_FragCoord.xy); vec4 n=texelFetch(tA,p,0); float v=texelFetch(tB,p,0).r; float di=length(n.zw),dO=length(n.xy); float sd=di>0.?di-.5:-(dO-.5); if(abs(sd)<.9) sd=(v-.5)*1.1; o=vec4(clamp(sd,-16.,16.)); }",
    { tA: d.texture, tB: r },
  );
  return (
    x.render(u),
    i.r.setRenderTarget(null),
    f.dispose(),
    h.dispose(),
    x.dispose(),
    i.free(l),
    i.free(c),
    r.dispose(),
    { tex: u.texture, mw: s, yw: a }
  );
}
function J5(i, t = 1024) {
  let e = document.createElement("canvas");
  e.width = e.height = t;
  let n = e.getContext("2d");
  ((n.fillStyle = "#808080"), n.fillRect(0, 0, t, t));
  let o = ze(27);
  n.lineCap = "round";
  for (let l = 0; l < 5200; l++) {
    let c = o() * t,
      u = o() * t,
      f = o() * 6.283,
      h = 8 + o() * o() * 60,
      d = (o() - 0.5) * 1.6,
      p = 0.5 + o() * 1.3,
      x = o() > 0.5 ? 255 : 0;
    ((n.strokeStyle = `rgba(${x},${x},${x},${0.05 + o() * 0.13})`), (n.lineWidth = p));
    let v = Math.cos(f) * h,
      m = Math.sin(f) * h,
      g = Math.cos(f + d) * h * 0.5,
      b = Math.sin(f + d) * h * 0.5;
    for (let y = -1; y <= 1; y++)
      for (let S = -1; S <= 1; S++) {
        let M = c + y * t,
          w = u + S * t;
        M < -80 ||
          w < -80 ||
          M > t + 80 ||
          w > t + 80 ||
          (n.beginPath(), n.moveTo(M, w), n.quadraticCurveTo(M + g, w + b, M + v, w + m), n.stroke());
      }
  }
  let s = new THREE.CanvasTexture(e);
  ((s.wrapS = s.wrapT = THREE.RepeatWrapping), (s.colorSpace = THREE.NoColorSpace));
  let a = i.target({ w: t, h: t, mips: !0, wrap: THREE.RepeatWrapping, type: THREE.UnsignedByteType });
  a.texture.anisotropy = 4;
  let r = i.pass(
    `uniform sampler2D tA; float hh(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);} float vn(vec2 p,float n){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(mod(i,n)),hh(mod(i+vec2(1,0),n)),f.x),mix(hh(mod(i+vec2(0,1),n)),hh(mod(i+vec2(1,1),n)),f.x),f.y);}
  float H(vec2 u){ return texture(tA,u).r*.75+.16*vn(u*256.,256.)+.09*vn(u*512.+7.,512.); } void main(){ vec2 e=vec2(1./${t}.,0.); float h=H(vUv); float dx=H(vUv+e)-H(vUv-e),dy=H(vUv+e.yx)-H(vUv-e.yx); float bl=.5*vn(vUv*8.,8.)+.3*vn(vUv*16.+3.,16.)+.2*vn(vUv*32.+9.,32.); o=vec4(h,.5+dx*1.6,.5+dy*1.6,bl); }`,
    { tA: s },
  );
  return (r.render(a), i.r.setRenderTarget(null), r.dispose(), s.dispose(), a.texture);
}
var zi = (i) => {
    let t = String(i);
    return /[.e]/.test(t) ? t : t + ".";
  },
  Q5 = `
precision highp float; precision highp int; precision highp sampler2D; precision highp sampler2DShadow;
uniform sampler2D uLut; uniform float uQ,uOm,uRa,uZ,uFish,uLam,uTime,uShud,uPuff,uBreath; uniform vec4 uM,uH; uniform vec2 uTr,uAn,uHead;
`,
  hR = `
vec2 rl(float T){ float x=clamp(T-(${zi(wc)}),0.,${zi(os)}-1.001); float i=floor(x),t=x-i; vec2 a=texelFetch(uLut,ivec2(int(i),0),0).rg,b=texelFetch(uLut,ivec2(int(i)+1,0),0).rg; float t2=t*t,t3=t2*t;
 return vec2(a.x*(2.*t3-3.*t2+1.)+a.y*(t3-2.*t2+t)+b.x*(-2.*t3+3.*t2)+b.y*(t3-t2), mix(a.y,b.y,t)); }
float fz(float a,float h,float m,out float e){ float v=abs(a); e=1.-1./(1.+max(v-.5,0.)*uQ); return v<=.5?a*2.*h:sign(a)*(h+m*e); }
vec3 base(vec2 p,out float S){
 float T=14.*p.x+p.y-${zi(4)}; vec2 r=rl(T); float ph=uOm*((p.y-uAn.y)*${zi(0.53)}-${zi(Fa)}*(p.x-uAn.x)*${zi(0.6533)}); float R=r.x+uRa,s=sin(ph*.5);
 vec2 q=vec2(r.x-2.*R*s*s,R*sin(ph)); vec2 w=vec2(dot(uM.xy,q),dot(uM.zw,q))+uTr; w.y=-w.y; S=r.y*${zi(14 / 0.6533)}*uZ; float rw=R*uZ, l2=uLam*uLam;
 float cr=uLam*(1.-smoothstep(.12,.75,S)); float z=l2*(.22*exp(-rw/1.1)+.95*smoothstep(2.2,13.,rw))+cr*(.10*sin(p.y*2.1+p.x*.7+uTime*.35)+.07*sin(p.x*3.3-p.y*.9-uTime*.5)+.05);
 float hang=clamp((p.y+1.06)/15.9,0.,1.), flat1=1.-uLam*.8, cx=smoothstep(.3,1.,abs(p.x-13.2)/14.7);
 z+=flat1*(.06+.8*cx*cx*hang*hang*(p.x>13.2?1.:.55)+.1*sin(p.x*.21+.4)*hang + .05*hang*sin(p.x*.55-uTime*1.15+p.y*.18)+.03*hang*sin(p.x*1.1+uTime*1.7+p.y*.4));
 z+=uLam*(1.-uFish)*.07*min(S,3.)*sin(T*.055-uTime*1.5)*smoothstep(.1,.6,S);
 z+=uShud*hang*(.36+.24*sin(p.x*.75-uTime*31.)+.18*sin(p.y*.8+uTime*24.));
 vec3 P=vec3(w,z); P.z=mix(P.z,min(P.z,uHead.y),smoothstep(uHead.x-1.5,uHead.x+.1,P.y));
 if(uFish>0.){ float ea,eb; vec3 fp; fp.x=fz(p.x-${zi(to.x)}-.5,uH.x,uH.z,ea); fp.y=-fz(p.y-${zi(to.y)}-.5,uH.y,uH.w,eb); fp.x-=sign(p.x-13.5)*uH.z*ea*.62*eb*eb; fp.y+=sign(p.y-3.5)*uH.w*eb*.62*ea*ea; fp.z=-1.15*max(ea,eb)-.5*min(ea,eb)+.10*sin(p.x*2.4+p.y*.6-uTime*1.1)*ea+.10*sin(p.y*2.6-p.x*.5+uTime*.9)*eb; P=mix(P,fp,uFish); }
 return P; }
float pil(vec2 f){ vec2 a=2.*f-1.; float w=(1.-a.x*a.x)*(1.-a.y*a.y); w=max(w,0.); return mix((pow(w+.03,.6)-.12198)/(1.0179-.12198),w,uFish*.8); }
`,
  Vv =
    Q5 +
    hR +
    `
in vec2 position; uniform mat4 projectionMatrix,modelViewMatrix; out vec2 vP; out vec3 vW,vN0,vT1,vT2; out float vA;
void main(){ vec2 p=position; float S,s1; float e=.02; vec3 P=base(p,S); vec3 a=(base(p+vec2(e,0.),s1)-P)/e, b=(base(p+vec2(0.,e),s1)-P)/e; vec3 n=normalize(cross(b,a)); if(n.z<0.) n=-n;
 float m=min(length(a),length(b)); float T=14.*p.x+p.y; float A=uPuff*mix(smoothstep(1.02,4.2,S),1.,uFish)*min(m,9.)*(1.+uBreath*sin(uTime*1.7-T*.07)); A=min(A,mix(1.3,2.9,uFish));
 vec2 f=fract(p); float hh=(p.x>=0.&&p.x<27.&&p.y>=0.&&p.y<14.)?pil(f)*A:0.; P+=n*hh*(1.-(1.-uFish)*smoothstep(uHead.x-1.2,uHead.x+.1,P.y)); vP=p; vW=P; vN0=n; vT1=a; vT2=b; vA=A; gl_Position=projectionMatrix*modelViewMatrix*vec4(P,1.); }`,
  Gv = "precision highp float; out vec4 o; void main(){ o=vec4(1.); }",
  qv = `
uniform sampler2DShadow uSh; uniform mat4 uLVP; uniform vec3 uL; uniform sampler2D uPaper; uniform float uPx,uGobo,uSlide;
float ign(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); }
float shadow(vec3 w,float soft){ vec4 c=uLVP*vec4(w,1.); vec3 s=c.xyz*.5+.5; if(any(lessThan(s.xy,vec2(0.)))||any(greaterThan(s.xy,vec2(1.)))) return 1.; float a=ign(gl_FragCoord.xy)*6.283,r=0.; for(int i=0;i<6;i++){ float f=(float(i)+.5)/6.; float t=a+float(i)*2.39996; vec2 d=vec2(cos(t),sin(t))*sqrt(f)*soft; r+=texture(uSh,vec3(s.xy+d*vec2(1.,1.4),s.z-.0016)); } return r*.1666667; }
float gobo(vec3 w){ vec2 q=w.xy-uL.xy/uL.z*w.z; q=vec2(q.x*.96+q.y*.42,q.y*.9-q.x*.30); q+=vec2(.5*sin(uTime*.13),.35*sin(uTime*.17+1.))+uSlide*vec2(.26,.07)*uTime; float a=1.; float bx=abs(fract(q.x/8.4+.22)-.5)*8.4, by=abs(fract(q.y/6.2+.1)-.5)*6.2; a*=smoothstep(.13,.36,bx)*smoothstep(.13,.36,by); return mix(1.,a,uGobo); }
vec4 fibre(vec2 uv,float lod){ float o0=floor(lod),k=lod-o0; float s=.2; return mix(texture(uPaper,uv*s*exp2(o0)),texture(uPaper,uv*s*exp2(o0+1.)),k); }
vec3 paperLight(vec3 alb,vec3 N,vec3 w,float ao,float sh){ float ndl=max(dot(N,uL),0.)/mix(uL.z,.63,uSlide); float nd=mix(ndl,ndl*.55+.45*max(dot(N,uL)*.6+.4,0.)/(uL.z*.6+.4),.8); vec3 key=mix(vec3(1.0,.972,.925)*.80,vec3(1.06,.985,.87)*.80,uSlide),sky=mix(vec3(.90,.955,1.04)*.31,vec3(.99,.965,.935)*.36,uSlide); vec3 c=alb*(key*nd*sh*gobo(w)+sky*ao*(1.+.25*N.y)+vec3(.085,.07,.055)*ao); return c/(1.+max(c-.72,0.)*.45); }
`,
  tb =
    Q5 +
    qv +
    `
in vec2 vP; in vec3 vW,vN0,vT1,vT2; in float vA; out vec4 o;
uniform sampler2D uAtlas,uDays; uniform float uMw[12]; uniform float uYw,uDs,uNight,uRow,uInner,uYear,uEdge; uniform vec4 uClr; uniform float uClrA; uniform vec2 uRes;
float hash12(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash12(i),hash12(i+vec2(1,0)),f.x),mix(hash12(i+vec2(0,1)),hash12(i+vec2(1,1)),f.x),f.y);}
float pil(vec2 f){ vec2 a=2.*f-1.; float w=(1.-a.x*a.x)*(1.-a.y*a.y); w=max(w,0.); return mix((pow(w+.03,.6)-.12198)/(1.0179-.12198),w,uFish*.8); }
vec4 day(ivec2 c){ if(c.x<0||c.y<0||c.x>26||c.y>13) return vec4(0.,0.,0.,0.); return floor(texelFetch(uDays,c,0)*255.+.5); }
float ln(float d,float g,float w){ float wp=w/g,lw=max(wp,1.); return clamp(lw*.5+.5-d/g,0.,1.)*min(1.,max(wp,.16)/lw); }
vec2 gA,gB; // d(atlas-independent local)/dx,dy helpers
// label at atlas px origin a0 (size a1); q = position in cap-heights from the label's top left cap corner
float label(vec2 q,vec2 a0,vec2 a1,vec2 cap0,float capPx,float capScreen,vec2 dqx,vec2 dqy,float fat){ vec2 l=cap0+q*capPx; if(any(lessThan(l,vec2(1.)))||any(greaterThan(l,a1-1.))) return 0.; vec2 sz=vec2(2048.,1344.); float sd=textureGrad(uAtlas,(a0+l)/sz,dqx*capPx/sz,dqy*capPx/sz).r; return clamp((sd+fat)*capScreen/capPx+.5,0.,1.); }
float numl(int n,vec2 q,float cs,vec2 dqx,vec2 dqy,float fat){ return label(q,vec2(float(n%8)*256.,float(n/8)*160.),vec2(256.,160.),vec2(24.,15.),113.,cs,dqx,dqy,fat); }
void main(){
 vec2 p=vP; vec2 dx=dFdx(p),dy=dFdy(p); float pxu=uPx*gl_FragCoord.w; float l1=length(vT1),l2=length(vT2); vec2 cpx=vec2(l1,l2)*pxu; vec2 g=1./max(cpx,vec2(.5)); float asp=l1/l2;
 bool ing=p.x>=0.&&p.x<27.&&p.y>=0.&&p.y<14.; ivec2 id=ivec2(floor(p)); vec2 f=p-floor(p); vec4 D=day(id); bool isDay=D.a>1.; bool jul=id==ivec2(${to.x},${to.y});
 float lod=log2(max(l2/${zi(0.53)},.06)); vec4 fb=fibre(p*vec2(${zi(0.6533)},${zi(0.53)})*vec2(1.,1.)+3.7,lod);
 float fz=(fb.r-.5); float clr=1.; { vec2 d=max(uClr.xy-gl_FragCoord.xy,gl_FragCoord.xy-uClr.zw); clr-=uClrA*(1.-smoothstep(0.,uEdge,length(max(d,0.)))); }
 float K=0.,Rd=0.; float inner=jul?uInner:1.; float big=cpx.y, bd=big*uDs;
 if(ing){
  vec2 mm=min(vec2(1.23,1.),1.23*min(cpx.x,cpx.y)/cpx); float dk=0.,hv=0.,mw=mix(mix(.045,.032,smoothstep(80.,340.,bd)),.008,smoothstep(340.,900.,bd)); // rules
  { float k=floor(p.x+.5); ivec2 a=ivec2(int(k)-1,id.y); vec4 A=day(a),B=day(a+ivec2(1,0)); float d=abs(p.x-k); if(A.a+B.a>1.){ bool m=A.a<1.||B.a<1.||A.g!=B.g; float l=ln(d,g.x,m?mw*mm.x:.011); if(m) hv=max(hv,l); else dk=max(dk,l*.62); } }
  { float k=floor(p.y+.5); ivec2 a=ivec2(id.x,int(k)-1); vec4 A=day(a),B=day(a+ivec2(0,1)); float d=abs(p.y-k); if(A.a+B.a>1.){ bool m=A.a<1.||B.a<1.||A.g!=B.g; float l=ln(d,g.y,m?mw*mm.y:.0135); if(m) hv=max(hv,l); else dk=max(dk,l*.62); } }
  K=max(dk,hv);
  if(isDay){
   bool sun=D.b>5.5; int n=int(D.r); float t=smoothstep(40.,340.,bd); float t2=smoothstep(340.,820.,bd); float cap=mix(mix(mix(.56,.36,smoothstep(14.,44.,bd)),.25,t),.125,t2); float pad=mix(mix(.14,.10,t),.045,t2);
   vec2 q=(f*vec2(asp,1.)-vec2(pad))/cap; vec2 s=vec2(asp,1.)/cap; float a=numl(n,q,cap*big,dx*s,dy*s,mix(2.,-.3,smoothstep(8.,40.,big)))*inner; 
   if(sun) Rd=max(Rd,a); else K=max(K,a);
   if(n==1){ int m=int(D.g); float c2=mix(mix(min(.2,.80*asp*77./(uMw[m]-40.)),.085,t),.034,t2); vec2 ql=f*vec2(asp,1.); vec2 at=mix(vec2(pad,1.-pad-c2),vec2(pad+cap*.78,pad),t); vec2 s2=vec2(asp,1.)/c2; float w=label((ql-at)/c2,vec2(float(m%3)*682.,640.+float(m/3)*128.),vec2(uMw[m],128.),vec2(20.,19.),77.,c2*big,dx*s2,dy*s2,.5)*inner; if(sun) Rd=max(Rd,w); else K=max(K,w); }
   // hours, then minutes, printed finer inside
   float hp=bd/4., hpx=big/4.; float hk=smoothstep(34.,78.,hp)*inner;
   if(hk>.001){ vec2 hn=vec2(6.,4.); vec2 h=f*hn; vec2 hi=floor(h),hf=h-hi; vec2 gh=g*hn; float e=0.; vec2 ed=min(f,1.-f); float in1=smoothstep(0.,.5,min(ed.x*6.,ed.y*4.)); float qr=(jul&&hi.y>1.5&&hi.y<2.5)?1.-uRow:1.; float lh=max(ln(abs(h.x-floor(h.x+.5)),gh.x,.010)*qr,ln(abs(h.y-floor(h.y+.5)),gh.y,.012)); e=max(e,lh*.55);
    int hr=int(hi.y)*6+int(hi.x); float ha=asp*4./6.; float hc=mix(.16,.085,smoothstep(80.,230.,hp)); vec2 sh=hn*vec2(ha,1.)/hc; vec2 hq=(hf*vec2(ha,1.)-vec2(.08,.08))/hc; float skip=qr*((hi.y<.5&&hi.x<1.5)?0.:1.)*((n==1&&hi.y<1.5&&hi.x<2.5)?t2:1.); e=max(e,skip*.8*numl(hr,hq,hc*hpx,dx*sh,dy*sh,.4)*smoothstep(50.,90.,hp));
    float mp=hp/6.; float mk=smoothstep(7.,16.,mp); float yk=0.;
    float cyS=1.,cyI=0.; // whole years printed in an hour, then in every hour, reprinting themselves at other scales for ever
    if(jul&&uYear>0.){ bool first=hi==vec2(4.,1.); float dl=first?0.:.9+5.2*fract(hash12(hi+3.1)+hash12(hi.yx+8.)*.35); float th=(uYear-dl)/(6.5+2.5*hash12(hi+4.)); if(th>0.){ float i=floor(th),fr=th-i; float fx=(hf.x-.03)/.94; float front=smoothstep(0.,.42,fr)*1.02; bool nw=fx<front; float ci=nw?i:i-1.; yk=ci<0.?0.:1.; float hh=hash12(hi*3.7+ci*5.3); cyS=first&&ci<.5?1.:(hh<.24?.5:hh<.62?1.:hh<.92?2.:3.); cyI=ci; float ed2=(front-fx)*big*asp/6.; if(fr<.42&&ed2>0.) e=max(e,.6*smoothstep(3.,0.,ed2)*step(.17,hf.y)*step(hf.y,.95)*qr*step(.5,hi.x+hi.y)); } }
    if(mk>.001&&yk<.999){ vec2 m=hf*vec2(10.,6.); vec2 gm=gh*vec2(10.,6.); float lm=max(ln(abs(m.x-floor(m.x+.5)),gm.x,.02),ln(abs(m.y-floor(m.y+.5)),gm.y,.03)); vec2 fi=step(vec2(.6),m)*step(m,vec2(9.4,5.4)); float tick=lm; e=max(e,tick*.3*mk*(1.-yk)*qr); }
    yk*=qr; if(hi.y<.5&&hi.x<.5) yk=0.; if(yk>.001){ vec2 u=(hf-vec2(.05,.20))/vec2(.90,.74); if(u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.){ float tl=max(cyS,1.); vec2 ti=floor(u*tl); u=(fract(u*tl)-.5)*(tl>1.?1.07:1.)+.5; vec2 sz=vec2(27.,14.)*min(cyS,1.); vec2 hs=hi+ti*7.+cyI*3.; float dir=hash12(hs+1.)<.5?1.:-1.; vec2 c=u*sz; float kb=1.25+1.15*sin(uTime*.55+hash12(hs+2.)*6.283); float ux=dir>0.?u.x:1.-u.x; float ek=exp(kb)-1.; float xw=log(1.+ux*ek)/kb, xs=ek/(kb*(1.+ux*ek)); c.x=sz.x*(dir>0.?xw:1.-xw); c.x+=-dir*uTime*(.45+.5*hash12(hs))*(cyS<1.?.6:1.)+hash12(hs+9.)*27.; if(cyS<1.) c.y+=hash12(hs+6.)<.5?0.:7.; vec2 cm=vec2(mod(c.x,27.),c.y); ivec2 ci=ivec2(floor(cm)); vec4 d2=day(ci); vec2 cf=fract(cm); bool inT=u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.; vec2 gc=gh/vec2(.90,.74)*sz*tl*vec2(xs,1.); 
       float w=1.; if(d2.a>1.&&inT){ float mono=max(ln(abs(cf.x-.5)*-1.+.5,gc.x,.05),ln(.5-abs(cf.y-.5),gc.y,.05)); float ca=ha/(27./14.)*(.90/.74)/xs; vec2 sg=hn/vec2(.90,.74)*sz*tl*vec2(xs*ca,1.)/.36; float cp=hpx*.74/(sz.y*tl); float nn=numl(int(d2.r),(cf*vec2(ca,1.)-vec2(.09,.30))/.36,cp*.36,dx*sg,dy*sg,4.); float bl=mix(.34,smoothstep(0.,max(gc.x,.02),cf.x-.12)*smoothstep(0.,max(gc.x,.02),.70-cf.x)*smoothstep(0.,max(gc.y,.02),cf.y-.24)*smoothstep(0.,max(gc.y,.02),.74-cf.y)*.8,smoothstep(1.4,3.2,min(cp,1./gc.x))); nn=mix(bl,nn,smoothstep(6.,10.,cp)); e=max(e,mono*.42*smoothstep(3.,8.,cp)); if(d2.b>5.5) Rd=max(Rd,nn*hk); else e=max(e,nn*.98*w); } }
       }
    K=max(K,e*hk*mix(1.,clr,.85)); }
   // alternate months carry a light tint of black
   
  }
 } else {
  float c=.30; float nt=0.; vec2 s=vec2(asp,1.)/c;
  if(p.y<0.&&p.x>-.2){ ${$5.map(
    (i, t) =>
      `if(p.x>=${zi(i)}&&p.x<${zi(i)}+3.){ int m=${t}; vec2 q=(vec2((p.x-${zi(i)}-.04)*asp,p.y+.46))/c; nt=max(nt,label(q,vec2(float(m%3)*682.,640.+float(m/3)*128.),vec2(uMw[m],128.),vec2(20.,19.),77.,c*big,dx*s,dy*s,.4)); }`,
  ).join(`
`)} K=max(K,nt); }
  if(p.x<0.&&p.x>-.75&&p.y>=0.&&p.y<14.){ int r=id.y%7; int w=r==0?0:r==1?1:r==2?2:r==3?1:r==4?3:4; float cc=.27; vec2 sw=vec2(asp,1.)/cc; vec2 q=vec2((p.x+.42)*asp,f.y-.365)/cc; float a=label(q,vec2(float(w)*192.,1152.),vec2(192.,192.),vec2(96.,37.),113.,cc*big,dx*sw,dy*sw,.4); if(r==6) Rd=max(Rd,a); else K=max(K,a); }
  // register marks and the control strip of a printed sheet
  vec2 gg=g; for(int i=0;i<2;i++){ vec2 c0=vec2(i==0?-.98:27.4,i==0?14.45:7.); vec2 d=(p-c0)*vec2(asp,1.); float R=length(d); float gy=g.y; float x=max(max(ln(abs(R-.16),gy,.022),ln(abs(d.x),gy,.018)*step(abs(d.y),.3)),ln(abs(d.y),gy,.018)*step(abs(d.x),.3)); K=max(K,x); vec2 dr=d-vec2(.018,.012); Rd=max(Rd,ln(abs(length(dr)-.16),gy,.022)*.9); }
  if(p.y>14.36&&p.y<14.62&&p.x>9.&&p.x<18.){ float i=floor((p.x-9.)/.5); float fx=fract((p.x-9.)/.5); float v=i<9.?(i+1.)/9.:1.-(i-9.)/9.; float dot1=step(length((fract(p*vec2(14.*asp,14.)*mat2(.7,.7,-.7,.7))-.5)),sqrt(v)*.62); if(fx<.94){ if(i<9.) K=max(K,mix(dot1,v,.5)*.95); else Rd=max(Rd,mix(dot1,v,.5)*.95); } }
 }
 // --- the day's bulge
 vec3 t1=vT1/l1,t2=vT2/l2; vec3 N=vN0; float ao=1.; float edge=1.; vec2 ed=min(f,1.-f);
 float puffN=ing?clamp(vA/max(min(l1,l2),1e-3)*8.,0.,1.):0.;
 if(ing){ vec2 c=2.*f-1.; vec2 c1=1.-c*c; float w=max(c1.x*c1.y,0.); float dP=mix(.6*pow(w+.03,-.4)*1.1162,1.,uFish*.8); vec2 dh=dP*(-4.*c)*c1.yx;
  // seams pucker like a quilt pulled tight
  float px1=sin(f.x*46.+hash12(floor(p)+vec2(0.,floor(f.y+.5)))*40.+uTime*.35)*exp(-ed.y*13.), px2=sin(f.y*38.+hash12(floor(p)*1.7+vec2(floor(f.x+.5),0.))*40.-uTime*.3)*exp(-ed.x*13.); dh+=vec2(px1*smoothstep(0.,.12,ed.x),px2*smoothstep(0.,.12,ed.y))*1.25;
  dh+=vec2(sin(p.x*9.+p.y*6.+uTime*.4+sin(p.y*5.)*1.7),sin(p.y*10.-p.x*5.-uTime*.35+sin(p.x*6.)*1.6))*.16; 
  N=normalize(N-t1*dh.x*vA/l1-t2*dh.y*vA/l2); float m=ed.x*asp*ed.y/(ed.x*asp+ed.y+1e-4)*1.25; ao=mix(1.,mix(mix(.42,.72,uFish),1.,smoothstep(0.,.2,m))*.86+.14,puffN); }
 N=normalize(N+(t1*(fb.g-.5)+t2*(fb.b-.5))*.42);
 // perforations: rows of pin holes that open into slits as the sheet is pulled
 float gap=0.,lip=0.;
 if(ing&&isDay){ float st=smoothstep(130.,380.,bd)*(1.-.75*uFish); if(st>.001){ for(int i=0;i<2;i++){ float al=i==0?f.y:f.x; float dd=i==0?ed.x*asp:ed.y; float sd=i==0?step(.5,f.x):step(.5,f.y); vec2 key=floor(p)+(i==0?vec2(sd,0.):vec2(0.,sd)); float h=hash12(key*vec2(1.3,2.1)+float(i)*17.); float len=.25+.6*h; float c=.5+(hash12(key+5.)-.5)*.35; float s=clamp(1.-abs(al-c)/(len*.5),0.,1.); float wob=dd<.03?(vn(vec2(al*46.,h*90.))-.5)+.6*(vn(vec2(al*140.,h*40.))-.5):0.; float wd=st*h*.017*pow(s,.6)*(1.+.25*sin(uTime*.9+h*20.)); if(h>.35&&dd<.03){ float x=dd-wd-wob*.006*step(.001,s)*st; float aa=g.y; gap=max(gap,s>0.?smoothstep(aa,-aa,x):0.); lip=max(lip,s>0.?smoothstep(.016,.0,x)*st:0.); } } } }
 float sh=shadow(vW+vN0*.02,.0065);
 float inkN=.93+.14*fz; vec3 alb=vec3(.905,.895,.868)*(1.+.10*fz)*(.975+.05*fb.a);
 if(isDay&&mod(D.g,2.)>.5) alb*=mix(1.,.952,inner); if(isDay&&D.b>5.5) alb*=mix(vec3(1.),vec3(1.,.955,.935),inner);
 float kk=clamp(K*(1.+fz*.35),0.,1.)*inkN*mix(1.,clr,.97), rr=clamp(Rd*(1.+fz*.35),0.,1.)*inkN*mix(1.,clr,.97);
 alb*=mix(vec3(1.),vec3(.80,.045,.035),rr); alb*=mix(vec3(1.),vec3(.028,.028,.031),kk);
 alb=mix(alb,vec3(.93,.92,.9),lip*.6*(1.-gap));
 vec3 col=paperLight(alb,N,vW,ao,sh); col=mix(col,vec3(.012,.0105,.0095),gap*.96);
 if(uFish>0.){ vec2 a=abs(p-vec2(${zi(to.x)},${zi(to.y)})-.5); vec2 e=1.-1./(1.+max(a-.5,0.)*uQ); float q=max(e.x,e.y); col*=mix(vec3(1.),(jul?vec3(1.):mix(vec3(.93,.925,.915),vec3(.70,.69,.68),smoothstep(0.,.9,q))),uFish); if(jul){ float m=ed.x*asp*ed.y/(ed.x*asp+ed.y+1e-4)*1.35; col*=mix(1.,mix(.66,1.,smoothstep(-.01,.06,m)),uFish); } }
 col*=mix(vec3(1.),jul?vec3(.05,.07,.13):vec3(.16,.17,.2),uNight);
 o=vec4(max(col,0.),1.); }`,
  C0 = `
precision highp float; in vec3 position; uniform mat4 projectionMatrix,modelViewMatrix,modelMatrix; uniform float uTime,uShud,uLam; out vec2 vU; out vec3 vW; out vec3 vN0;
float zz(vec2 p){ float h=clamp((1.15-p.y)/2.5,0.,1.); return .02*sin(p.x*.5+uTime*.8)*h+.1*uShud*sin(p.x*1.1-uTime*28.)*h+.05*h*uLam*sin(p.x*.9+uTime*1.3); }
void main(){ vec3 p=position; float e=.02; float z=zz(p.xy); p.z+=z; vec3 n=normalize(vec3(-(zz(position.xy+vec2(e,0))-z)/e,-(zz(position.xy+vec2(0,e))-z)/e,1.)); vU=position.xy; vec4 w=modelMatrix*vec4(p,1.); vW=w.xyz; vN0=normalize(mat3(modelMatrix)*n); gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }`,
  eb =
    "precision highp float; precision highp sampler2D; precision highp sampler2DShadow; uniform float uTime;" +
    qv +
    `
in vec2 vU; in vec3 vW,vN0; out vec4 o;
float ln(float d,float g,float w){ float wp=w/g,lw=max(wp,1.); return clamp(lw*.5+.5-d/g,0.,1.)*min(1.,wp/lw); }
void main(){ vec4 fb=fibre(vU+11.3,0.); float fz=fb.r-.5; float g=length(dFdy(vU))+1e-5; vec3 N=normalize(vN0+vec3((fb.gb-.5)*.42,0.)); vec3 alb=vec3(.905,.895,.868)*(1.+.10*fz)*(.975+.05*fb.a); float ao=1.;
 float K=0.,R=0.; for(int i=0;i<2;i++){ vec2 d=vU-vec2(i==0?-9.24:9.24,.83); float r=length(d); K=max(K,max(max(ln(abs(r-.085),g,.012),ln(abs(d.x),g,.010)*step(abs(d.y),.16)),ln(abs(d.y),g,.010)*step(abs(d.x),.16))); R=max(R,ln(abs(length(d-vec2(.010,-.007))-.085),g,.012)); }
 alb*=mix(vec3(1.),vec3(.80,.045,.035),R*.9); alb*=mix(vec3(1.),vec3(.028,.028,.031),K*.92);
 // red bookcloth spine
 float y=vU.y+1.06; float cl=smoothstep(-g,g,-y+.0); if(cl>0.){ vec2 w=vU*vec2(46.,46.); float weave=.5+.5*sin(w.x*6.2832)*sin(w.y*6.2832); vec3 rc=vec3(.035,.034,.035)*(.72+.4*weave+.35*fz); alb=mix(alb,rc,cl); float c=(vU.y+1.17)/.11; N=normalize(N+cl*vec3((weave-.5)*.25,c*.5,0.)); }
 float sp=0.; vec3 add=vec3(0.); for(int i=0;i<4;i++){ float x0=-6.9+4.6*float(i); vec2 d=vec2(vU.x-x0,vU.y+1.155); float q=length(vec2(max(abs(d.x)-.21,0.),d.y)); float m=smoothstep(.026+g,.026-g,q); vec2 ds=d-vec2(.02,-.03); float qs=length(vec2(max(abs(ds.x)-.21,0.),ds.y)); alb*=1.-.55*smoothstep(.06,.015,qs)*(1.-m); float ny=clamp(d.y/.026,-1.,1.); vec3 nm=normalize(vec3(d.x*.6,ny,sqrt(max(1.-ny*ny,.02)))); float sn=pow(max(dot(nm,normalize(uL+vec3(0,0,1))),0.),38.); alb=mix(alb,vec3(.33,.335,.34)*(.35+.65*nm.z),m); add+=m*sn*vec3(1.1,1.05,.95); N=mix(N,vec3(0,0,1),m); }
 float sh=shadow(vW+vec3(0,0,.03),.005); vec3 col=paperLight(alb,N,vW,ao,sh)+add*sh; o=vec4(col,1.); }`,
  nb =
    "precision highp float; precision highp sampler2D; precision highp sampler2DShadow; uniform float uTime,uNight;" +
    qv +
    `
in vec2 vU; in vec3 vW,vN0; out vec4 o; void main(){ vec4 a=texture(uPaper,vU*.31),b=texture(uPaper,vU*.093+.37); float f=(a.r-.5)*1.4+(b.r-.5); vec3 alb=vec3(.56,.030,.022)*(1.+f*.35)*(.86+.28*b.a); vec3 N=normalize(vec3((a.gb-.5)*.8+(b.gb-.5)*.6,1.)); float sh=shadow(vW,.010); o=vec4(paperLight(alb,N,vW,.9,sh)*mix(1.,.18,uNight),1.); }`;
var Ec = "#121214",
  vh = 26,
  ib = {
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
      let w = ($, tt, W, D) => {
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
          let W = i.text($, { color: Ec, font: "display", ...tt }),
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
      o.add(Z, H, Y, q, A, N, G, B, ot, ut);
      let V = new THREE.Vector3(),
        ft = [0, 0],
        nt = [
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

export { ib };
