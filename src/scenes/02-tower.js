import * as THREE from "three";
import { Ct, Do, Fn, K, Ys, bt, kt, ze } from "../engine/math.js";
import { Bn, Sn } from "../engine/gfx.js";
import { Ln } from "../engine/fonts.js";
import { $f, Er, Kf, Uo, Yf, jf, ns, uc, ws } from "../shared/chart.js";

var Ss = 30,
  fc = 53.33333,
  cv = 47,
  Xi = (() => {
    let i = [],
      t = 0,
      e = 0,
      n = 0,
      o = Uo[0].t,
      s = Yf.t,
      a = 6e4,
      r = -1e9;
    for (let l = 0; l <= a; l++) {
      let c = o + ((s - o) * l) / a,
        u = jf(c),
        f = Er(c),
        h = ns(u);
      (l && (n += Math.hypot((f - t) * fc, (h - e) * Ss)), (t = f), (e = h));
      let d = n < 90 ? 0.25 : n < 400 ? 0.7 : 1.5;
      (n - r >= d || l === a) && (i.push({ x: f, y: h, s: n, h: u, t: c }), (r = n));
    }
    for (let l = 0; l < i.length; l++) {
      let c = i[Math.max(0, l - 1)],
        u = i[Math.min(i.length - 1, l + 1)],
        f = (u.x - c.x) * fc,
        h = (u.y - c.y) * Ss,
        d = Math.hypot(f, h);
      ((i[l].tx = f / d), (i[l].ty = h / d));
    }
    return i;
  })(),
  uv = (i, t) => {
    let e = 0,
      n = Xi.length - 1;
    for (; n - e > 1;) {
      let r = (e + n) >> 1;
      Xi[r][i] < t ? (e = r) : (n = r);
    }
    let o = Xi[e],
      s = Xi[n],
      a = Ct((t - o[i]) / Math.max(1e-9, s[i] - o[i]));
    return [o, s, a];
  },
  fv = (i, t = {}) => {
    let [e, n, o] = uv("s", i);
    return ((t.x = K(e.x, n.x, o)), (t.y = K(e.y, n.y, o)), (t.h = K(e.h, n.h, o)), t);
  },
  Ta = (i) => {
    let [t, e, n] = uv("t", i);
    return K(t.s, e.s, n);
  },
  MA = Ta(ws["GPT-4"].t),
  ty = Ta(ws["Opus 4.5"].t),
  hc = Ta(ws["GPT-6 Astra"].t),
  SA = Xi[Xi.length - 1].s,
  EA = (i, t, e) => {
    i = Ct(i);
    let n = i ** t,
      o = (1 - i) ** e;
    return n / (n + o);
  },
  ey = [
    [5.15, ty],
    [7, Ta(ws["Opus 4.6"].t)],
    [8.25, Ta(ws["Mythos Preview"].t)],
    [9.7, hc - 52],
    [11.3, hc],
  ],
  ny = (i) => {
    let t = i.length,
      e = new Array(t).fill(0);
    for (let n = 1; n < t - 1; n++) {
      let o = i[n][0] - i[n - 1][0],
        s = i[n + 1][0] - i[n][0],
        a = (i[n][1] - i[n - 1][1]) / o,
        r = (i[n + 1][1] - i[n][1]) / s;
      e[n] = (3 * (o + s)) / ((2 * s + o) / a + (s + 2 * o) / r);
    }
    return e;
  },
  Z3 = (i) => {
    let [t, e, n] = uv("y", i);
    return K(t.s, e.s, n);
  },
  iy = [
    [0.1, MA],
    [1.35, Z3(0.0645 + 0.5 / Kf)],
    [2.25, Ta(ws.o3.t)],
    [3, Z3(1)],
    [4.45, ty],
  ];
function J3(i, t, e) {
  if (i <= t[0][0]) return t[0][1];
  let n = t.length - 1;
  if (i >= t[n][0]) return t[n][1];
  let o = 0;
  for (; i > t[o + 1][0];) o++;
  let s = t[o + 1][0] - t[o][0],
    a = (i - t[o][0]) / s,
    r = a * a,
    l = r * a;
  return (
    (2 * l - 3 * r + 1) * t[o][1] +
    (l - 2 * r + a) * s * e[o] +
    (-2 * l + 3 * r) * t[o + 1][1] +
    (l - r) * s * e[o + 1]
  );
}
var _A = ny(ey),
  TA = ny(iy);
function hv(i) {
  return i < 5 ? J3(i, iy, TA) : i < 12 ? J3(i, ey, _A) : K(hc, SA, EA((i - 12.1) / 6, 2.3, 2));
}
var AA = (i) => {
  if (i <= 0) return 0;
  if (i < 0.8) return Fn(i / 0.8) * 0.55 + bt.in2(i / 0.8) * 0.45;
  let t = (i - 0.8) * 5;
  return 1 + 0.085 * Math.sin(t * 2.3) * Math.exp(-t * 0.9);
};
function r0(i, t, e) {
  let n = Ss,
    o = 0;
  ((e[0] = 0), (e[1] = 0), (e[2] = 0), (e[3] = 0.02));
  let s = Ss,
    a = 1;
  for (let l = 0; l < 23; l++) {
    let c = 1 + 2 * l,
      u,
      f;
    if (l === 0) ((u = 0.55), (f = 0.62));
    else if (l === 1) ((u = 2.12), (f = 0.95));
    else {
      let y = Ct((l - 2) / 6);
      ((u = K(3, 4.6, y)), (f = K(2.5, 3.6, y)));
    }
    let h = (i - c + u) / f,
      d = AA(h),
      p = h > 0 && h < 0.8 ? Math.sin((Math.PI * h) / 0.8) : 0;
    d += p * 0.018 * Math.sin(t * 1.15 + l * 1.3);
    let x = (Math.PI / 2) * 0.985 * (1 - d),
      v = h > 0.002,
      m = Math.cos(x),
      g = Math.sin(x),
      b = v ? 0.07 + 0.62 * kt(h) * Math.exp(-Math.max(0, h - 0.75) * 2.1) + 0.05 * Ys(l + 3) : 0;
    for (let y = 0; y < 2; y++) {
      let S = (c + y) * 4,
        M = y ? 1 : -1;
      ((e[S] = v ? n : -900),
        (e[S + 1] = o),
        (e[S + 2] = x * M),
        (e[S + 3] = b),
        v && ((n += m * Ss), (o += g * M * Ss)));
    }
    v && ((s = n), (a = c + 2));
  }
  let r = a + 4 - (t / 8 - Math.floor(t / 8)) * (a + 12);
  for (let l = 0; l < a; l++) {
    let c = (l - r) / 1.6;
    e[l * 4 + 3] += (l ? 0.34 : 0.1) * Math.exp(-c * c);
  }
  return ((r0.count = a), s);
}
var _a = [
    { T: 0, x: -23, y: 5, z: 81, lx: -6, ly: 13.4, lz: 0, fov: 31, r: 0, f: 0 },
    { T: 2.3, x: -29, y: 4.6, z: 62, lx: -8, ly: 19.5, lz: 0, fov: 45, r: 0, f: 0 },
    { T: 5, x: -43, y: 5.5, z: 52, lx: -24, ly: 43, lz: 0, fov: 66, r: -0.01, f: 0, stop: 1 },
    { T: 6.6, x: -38, y: 34, z: 30, lx: -2, ly: 66, lz: -4, fov: 62, r: -0.02, f: 0 },
    { T: 8.1, x: -10, y: -8, z: 31, lx: 1, ly: 3, lz: 0, fov: 62, r: -0.05, f: 1 },
    { T: 9.2, x: 4, y: -14, z: 15, lx: 12, ly: 10, lz: 0, fov: 70, r: 0.06, f: 1 },
    { T: 10.3, x: -12, y: -8, z: 34, lx: 4, ly: 10, lz: 0, fov: 64, r: 0.03, f: 1 },
    { T: 12, x: -84, y: 7, z: 92, lx: -45, ly: 11, lz: 0, fov: 45, r: 0, f: 1, stop: 1 },
    { T: 14.2, x: 36, y: -10, z: 22, lx: 16, ly: 18, lz: -4, fov: 64, r: 0.05, f: 1 },
    { T: 16.2, x: 12, y: -15, z: 16, lx: 16, ly: 16, lz: 0, fov: 72, r: -0.06, f: 1 },
    { T: 18, x: -6, y: 2, z: 44, lx: -6, ly: 2, lz: -8, fov: 66, r: -0.02, f: 1 },
    { T: 19.3, x: -14, y: 24, z: 48, lx: -20, ly: -8, lz: 2, fov: 70, r: 0.03, f: 1 },
    { T: 21, x: -14, y: 22, z: 44, lx: -19.5, ly: -27, lz: 6, fov: 76, r: 0, f: 1, stop: 1 },
  ],
  rv = ["x", "y", "z", "lx", "ly", "lz", "fov", "r", "f"],
  Q3 = rv.map((i) =>
    _a.map((t, e) => {
      if (t.stop || e === 0 || e === _a.length - 1) return 0;
      let n = _a[e - 1],
        o = _a[e + 1];
      return (o[i] - n[i]) / (o.T - n.T);
    }),
  );
function oy(i, t) {
  i = Ct(i, 0, 21);
  let e = 0;
  for (; e < _a.length - 2 && i > _a[e + 1].T;) e++;
  let n = _a[e],
    o = _a[e + 1],
    s = o.T - n.T,
    a = Ct((i - n.T) / s),
    r = a * a,
    l = r * a;
  for (let c = 0; c < rv.length; c++) {
    let u = rv[c];
    t[u] =
      (2 * l - 3 * r + 1) * n[u] +
      (l - 2 * r + a) * s * Q3[c][e] +
      (-2 * l + 3 * r) * o[u] +
      (l - r) * s * Q3[c][e + 1];
  }
  return ((t.f = Ct(t.f)), t);
}
var $s =
    Bn +
    `
uniform vec3 uSun,uCam,uF,uX,uY; uniform float uAlt,uSp,uDay,uR,uDip,uT,uPx; uniform sampler3D tN3; uniform sampler2D tN2; uniform vec2 uTop; uniform vec4 uCl;
const float HW=26.6667;
vec3 rayDir(vec2 uv){ vec2 q=uv*2.-1.; return normalize(uF+uX*q.x+uY*q.y); }
vec3 sky(vec3 d){
  float el=max(asin(clamp(d.y,-1.,1.))+uDip,0.); float az=dot(normalize(d.xz+vec2(1e-5)),normalize(uSun.xz))*.5+.5, w=az*az*az;
  vec3 hA=mix(vec3(.80,.50,.42),vec3(3.1,1.28,.34),w), mA=mix(vec3(.30,.40,.48),vec3(.98,.72,.46),w), zA=vec3(.022,.085,.20);
  vec3 c=zA+(mA-zA)*exp(-el*3.1)+(hA-mA)*exp(-el*9.);
  if(uDay>0.){ vec3 hB=mix(vec3(.80,.84,.86),vec3(1.7,1.25,.78),w), mB=mix(vec3(.20,.42,.70),vec3(.42,.60,.78),w), zB=vec3(.014,.075,.25); c=mix(c,zB+(mB-zB)*exp(-el*3.6)+(hB-mB)*exp(-el*17.),uDay); }
  if(uSp>0.){ vec3 hC=mix(vec3(.42,.72,1.05),vec3(1.8,1.2,.8),w*w)*1.15, mC=mix(vec3(.02,.11,.36),vec3(.05,.17,.42),w), zC=vec3(.0015,.004,.013); float nt=mix(1.,.10+.90*smoothstep(.12,.62,az),uSp); c=mix(c,zC+nt*((mC-zC)*exp(-el*mix(5.,11.,uSp))+(hC-mC)*exp(-el*mix(20.,75.,uSp))),uSp); }
  float m=max(dot(d,uSun),0.); vec3 sc=mix(vec3(1.,.55,.22),vec3(1.,.9,.75),max(uDay,uSp));
  c+=sc*(.5*pow(m,24.)*(1.-.7*uSp)+1.4*pow(m,180.)+9.*pow(m,2200.));
  return c; }
vec3 hazeCol(vec3 d){ vec3 h=normalize(vec3(d.x,0.,d.z)+1e-5); h.y=.012-sin(uDip); return sky(normalize(h)); }
float fogAmt(vec3 o,vec3 d,float t){ float b=1./15.; float y=d.y*b; float e0=exp(-max(o.y,0.)*b), e1=exp(-clamp((o.y+d.y*t)*b,0.,60.)); float k=abs(y)<1e-5?t*e0:max((e0-e1)/y,0.); return 1.-exp(-.0011*k-t*.000055); }
// sunlight reaching a point at this height: soft under the deck, gone inside it, hard above it
float sunAt(float y){ float a=smoothstep(uCl.x-30.,uCl.x+12.,y), b=smoothstep(uCl.y-26.,uCl.y+6.,y); return mix(mix(1.,.12,a*uCl.z),1.,b); }
vec3 sunCol(float y){ float b=smoothstep(uCl.y-30.,uCl.y+160.,y); return mix(vec3(2.75,1.62,.92),vec3(3.9,3.3,2.7),b); }
vec3 ambCol(vec3 n,float y){ float b=smoothstep(uCl.y-40.,uCl.y+60.,y), sp=smoothstep(500.,1300.,y); vec3 up=mix(mix(vec3(.44,.56,.72),vec3(.36,.54,.86),b),vec3(.20,.32,.58),sp), dn=mix(vec3(.52,.50,.52),mix(vec3(.74,.76,.80),vec3(.42,.52,.68),sp),b); float ins=smoothstep(uCl.x-20.,uCl.x+20.,y)*(1.-smoothstep(uCl.y-40.,uCl.y,y))*uCl.z; return mix(mix(dn,up,n.y*.5+.5),vec3(.74,.76,.80),ins); }
`,
  dv = `
vec2 hitAlt(vec3 o,vec3 d,float h){ float a=dot(d.xz,d.xz)/(2.*uR), b=d.y+dot(o.xz,d.xz)/uR, c=o.y+dot(o.xz,o.xz)/(2.*uR)-h; float D=b*b-4.*a*c; if(D<0.) return vec2(-1.); float q=-.5*(b+(b<0.?-1.:1.)*sqrt(D)); float t0=abs(a)<1e-12?1e9:q/a, t1=abs(q)<1e-12?1e9:c/q; return vec2(min(t0,t1),max(t0,t1)); }
float altOf(vec3 p){ return p.y+dot(p.xz,p.xz)/(2.*uR); }
`,
  Zf = `
uniform vec4 uS[48]; uniform float uTime2,uMir,uPxS; const float H=30., W=53.33333;
float wob(float k,vec2 q,float amp){ float t=uTime2; float e=sin(3.14159*clamp(q.y,0.,1.)); return e*(amp*(.55*sin(q.x*5.1+t*1.9+k*1.7)+.3*sin(q.x*11.3-t*3.1+k*2.3+q.y*3.)+.22*sin(q.x*3.-t*1.1+q.y*5.+k))+.42*sin(k*12.9+.5)+.50*sin(k*7.7+q.x*2.6+1.)+.22*sin(q.x*6.+k*4.1)); }
// x: -.5...5 across, Y: sheets up. returns world position, lifted off the paper; n = world normal
vec3 onSheet(float k,vec2 q,float lift,out vec3 n){ vec4 s=uS[int(k)]; float ca=cos(s.z), sa=sin(s.z); float w=wob(k,q,s.w); const float e=.012; float dx=(wob(k,q+vec2(e,0),s.w)-w)/(e*W), dy=(wob(k,q+vec2(0,e),s.w)-w)/(e*H);
  vec3 T=vec3(0.,ca,sa), N=vec3(0.,-sa,ca); n=normalize(N-vec3(1.,0.,0.)*dx-T*dy); vec3 p=vec3(q.x*W,s.x,s.y)+T*(q.y*H)+N*w+n*lift; return p; }
`,
  Aa = "precision highp float; uniform mat4 projectionMatrix,viewMatrix; uniform vec3 uCamV;",
  sy =
    Aa +
    Zf +
    `in vec3 position; in float iK; out vec2 vQ; out vec3 vP,vN; flat out float vK;
void main(){ vec2 q=position.xy; q.y=mix(.0013,.9987,q.y); vec3 n; vec3 p=onSheet(iK,q,0.,n); vQ=q; vK=iK; vP=p; vN=n; p.y*=uMir; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`,
  ay =
    "precision highp float; precision highp sampler3D; in vec2 vQ; in vec3 vP,vN; flat in float vK; out vec4 o; uniform sampler2D tFace; uniform float uBase,uHps,uMir,uHead,uPass2; uniform sampler2D tCv; uniform vec3 uRed; uniform vec4 uHeadP;" +
    $s +
    Sn +
    `
void main(){ vec3 V=normalize(uCam-vP); vec3 N=normalize(vN); bool back=dot(N,V)<0.; if(uMir<0.) back=dot(N,vec3(V.x,-V.y,V.z))<0.; float px=max(fwidth(vQ.y)*30.,1e-4), pxx=max(fwidth(vQ.x)*53.333,1e-4);
  float dist=length(uCam-vP);
  vec3 alb=vec3(.93); vec3 ink=vec3(1.);
  if(vK<.5) ink=toLin(texture(tFace,vec2(vQ.x+.5,vQ.y)).rgb);
  else { float hr=(vK+vQ.y-uBase)*uHps; float f=abs(fract(hr+.5)-.5)/uHps*30.; float four=step(abs(mod(hr+.5,4.)-.5),.5); float w=mix(.022,.05,four); float L=(1.-smoothstep(w,w+px,f))*min(1.,w*2./px+.1)*step(abs(vQ.x),.5-.055); L*=smoothstep(9.,1.,px); ink=vec3(1.)-vec3(.27,.25,.22)*mix(.6,2.,four)*L; }
  // fibre
  float fb=texture(tN2,vP.xy*.21).r*.5+texture(tN2,vP.xy*.031+.3).g*.5; alb*=1.+(fb-.5)*.10*smoothstep(160.,10.,dist); if(vK>.5) alb*=1.-.055*hash11(vK*3.7+1.);
  // seams
  float ed=min(vQ.y,1.-vQ.y)*30., sw=max(.10,px*1.1); float seam=(1.-smoothstep(0.,sw,ed))*min(1.,.45/px)*smoothstep(12.,1.5,px); float soft=exp(-ed*1.3)*.10*smoothstep(6.,.5,px); if(vK<.5&&vQ.y<.5){ seam=0.; soft*=1.5; }
  float sx=(.5-abs(vQ.x))*53.33; soft+=exp(-sx*2.)*.03;
  float und=vK<.5?.45:1.; N=normalize(N+und*vec3(.085*sin(vP.x*.115+vK*2.1+sin(vP.y*.07+vK)+uT*.22)+.05*sin(vP.x*.27-vP.y*.15+vK*4.)-.02,0.,0.)+vec3(0.,.10*(smoothstep(3.5,0.,vQ.y*30.)-smoothstep(3.5,0.,(1.-vQ.y)*30.)),0.)); vec3 Nf=back?-N:N; float nl=dot(Nf,uSun); float lit=max(nl,0.), thru=max(-nl,0.); float sh=sunAt(vP.y);
  // the stack overhead: a little shade on the sheet just under a half-open fold
  vec3 E=sunCol(vP.y)*sh*(lit*1.12+thru*.40+.035)+ambCol(Nf,vP.y)*mix(.92,.62,smoothstep(120.,320.,vP.y))*(1.-.45*uSp);
  E*=1.+.07*sin(vP.x*.055+vP.y*.02-uT*.21)+.04*sin(vP.x*.11-vP.y*.05+uT*.13);
  E*=1.-.16*exp(-vP.y*.28);
  // the line is thick: it throws a shadow away from the sun and a little red onto the paper
  vec4 cv=texture(tCv,vec2((vK+vQ.y)/47.,.5)); float lw=(.125+.35*smoothstep(1.,5.,vK+vQ.y)); float dx=(vQ.x+.5-cv.r)*53.3333; float on=step(cv.g,uHead)*cv.b*(back?0.:1.); if(cv.g>uPass2){ float f=abs(mod(cv.g-uPass2+11.,22.)-11.); on*=smoothstep(7.2,6.2,f); }
  float sl=lw*.36*min(uSun.x/max(uSun.z,.05),7.)*.55; float shd=smoothstep(-lw-sl-.25,-lw-sl*.45,dx)*smoothstep(0.,-lw*.5,dx)*on; E-=sunCol(vP.y)*sh*lit*shd*.85; E*=1.-.12*on*exp(-abs(dx)/(lw*2.)); E+=uRed*sunCol(vP.y)*sh*on*.10*exp(-max(dx-lw,0.)/1.3)*step(0.,dx);
  vec3 c=alb*mix(ink,vec3(1.),back?.82:0.)*E; c*=1.-seam*.5; c*=1.-soft;
  // light carried through the paper when the sun is behind it
  vec3 rim=sunCol(vP.y)*sh*pow(max(dot(-V,uSun),0.),6.)*.10; c+=rim*alb;
  vec3 rd=-V; float t=dist; if(uMir<0.) rd.y=-rd.y; float fg=fogAmt(uCam,normalize(vP-uCam),t); c=mix(c,hazeCol(rd),fg*.9);
  o=vec4(c,1.); }`,
  ry =
    Aa +
    Zf +
    `in vec4 aP; in vec3 aT; in float aH; out vec3 vN,vP; out float vSs,vHh,vTh; out vec3 vTn; uniform float uW;
void main(){ float k=floor(aP.y), v=aP.y-k; vec3 n; vec3 p0=onSheet(k,vec2(aP.x-.5,v),0.,n); float d=length(uCamV-p0); float w=max(uW+.35*smoothstep(1.,5.,aP.y),d*uPxS*1.55); vec3 T=normalize(vec3(aT.xy,0.)); vec3 A=normalize(cross(n,T)); float c=cos(aT.z), s=sin(aT.z); vec3 p=p0+A*w*c+n*(w*.36*s+.015+d*.0005); vN=normalize(A*c*.55*(abs(c)*.6+.4)+n*(s*.9+.1)); vTn=T; vP=p; vSs=aP.z; vHh=aH; vTh=aT.z; p.y*=uMir; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`,
  ly =
    "precision highp float; precision highp sampler3D; in vec3 vN,vP,vTn; in float vSs,vHh,vTh; out vec4 o; uniform float uHead,uMir,uDash0; uniform vec3 uRed; " +
    $s +
    `
void main(){ float a=1.; float fw=fwidth(vSs); if(vSs>uHead) discard; if(vSs>uDash0){ float s=vSs-uDash0; float per=22.; float f=abs(mod(s+per*.5,per)-per*.5); float on=1.-smoothstep(6.8-fw,6.8+fw,f); on=mix(on,.62,smoothstep(per*.5,per*1.4,fw)); a=on; if(a<.02) discard; }
 vec3 V=normalize(uCam-vP), N=normalize(vN); float sh=sunAt(vP.y); float l=max(dot(N,uSun),0.); vec3 H2=normalize(V+uSun); float sp=pow(max(dot(N,H2),0.),60.)*1.1; float fr=pow(1.-max(dot(N,V),0.),4.);
 vec3 c=uRed*(sunCol(vP.y)*sh*(l*.85+.10)+ambCol(N,vP.y)*.62)+sunCol(vP.y)*sh*sp*.22+sky(reflect(-V,N))*(.02+.10*fr); 
 float t=length(uCam-vP); vec3 rd=-V; if(uMir<0.) rd.y=-rd.y; c=mix(c,hazeCol(rd),fogAmt(uCam,-V,t)*.8); o=vec4(c*a,a); }`,
  cy =
    Aa +
    Zf +
    `in vec2 position; in vec4 aU; out vec2 vU; out float vR,vD; out vec3 vP,vN; uniform float uHead;
void main(){ float k=floor(position.y), v=position.y-k; vec3 n; vec3 p0=onSheet(k,vec2(position.x-.5,v),0.,n); float d=length(uCamV-p0); vec3 p=p0+n*(.012+d*.0006); vU=aU.xy; vR=aU.z; vD=aU.w; vP=p; vN=n; p.y*=uMir; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`,
  uy =
    "precision highp float; precision highp sampler3D; in vec2 vU; in float vR,vD; in vec3 vP,vN; out vec4 o; uniform sampler2D tW; uniform float uHead,uMir; " +
    $s +
    `
void main(){ if(dot(normalize(vN),normalize(uCam-vP))<0.) discard; float a=texture(tW,vU).a; float r=vR<0.?1.:smoothstep(0.,1.,(uHead-vR)/4.-vD*1.6+.2); a*=r; if(a<.01) discard; float grey=vR>-1.5&&vR<0.?.17:.018; vec3 c=vec3(grey)*(sunCol(vP.y)*sunAt(vP.y)*.35+ambCol(vec3(0,0,1),vP.y)); vec3 rd=normalize(vP-uCam); float f=fogAmt(uCam,rd,length(vP-uCam)); c=mix(c,hazeCol(rd),f*.9); o=vec4(c*a,a); }`,
  fy =
    Aa +
    Zf +
    `in vec3 position,normal; in vec4 iD; out vec3 vN,vP; uniform float uHead; float ob(float t){ t=clamp(t,0.,1.)-1.; return 1.+2.6*t*t*t+1.6*t*t; }
void main(){ float k=floor(iD.y), v=iD.y-k; vec3 n; vec3 p0=onSheet(k,vec2(iD.x-.5,v),0.,n); float d=length(uCamV-p0); float r=max(iD.z,min(d,260.)*uPxS*2.6)*ob((uHead-iD.w)/1.6+.02); vec3 A=normalize(cross(vec3(0,1,0),n)), B=cross(n,A); vec3 p=p0+A*position.x*r+B*position.y*r+n*(position.z*(iD.z*.34)+.02+d*.0007); vN=A*normal.x+B*normal.y+n*normal.z; vP=p; p.y*=uMir; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`,
  pv =
    "precision highp float; precision highp sampler3D; in vec3 vN,vP; out vec4 o; uniform vec3 uCol; uniform float uMir,uGl; " +
    $s +
    `
void main(){ vec3 V=normalize(uCam-vP), N=normalize(vN); float sh=sunAt(vP.y); float l=max(dot(N,uSun),0.); float sp=pow(max(dot(N,normalize(V+uSun)),0.),50.); float fr=pow(1.-max(dot(N,V),0.),4.); vec3 c=uCol*(sunCol(vP.y)*sh*(l*.9+.06)+ambCol(N,vP.y)*.7)+sunCol(vP.y)*sh*sp*.3+sky(reflect(-V,N))*(.025+.12*fr)*uGl; c=mix(c,hazeCol(-V),fogAmt(uCam,-V,length(uCam-vP))*.8); o=vec4(c,1.); }`,
  hy =
    Aa +
    Zf +
    "in vec3 position,normal; uniform vec4 uHeadP; uniform float uHeadR; out vec3 vN,vP; void main(){ float k=floor(uHeadP.y), v=uHeadP.y-k; vec3 n; vec3 p0=onSheet(k,vec2(uHeadP.x-.5,v),0.,n); float d=length(uCamV-p0); float r=max(uHeadR,d*uPxS*4.); vec3 A=normalize(cross(vec3(0,1,0),n)),B=cross(n,A); vec3 q=position*vec3(1.,1.,.5); vec3 p=p0+(A*q.x+B*q.y+n*(q.z+.34))*r; vec3 m=normalize(normal*vec3(1.,1.,1.8)); vN=A*m.x+B*m.y+n*m.z; vP=p; p.y*=uMir; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }",
  dy =
    Aa +
    "in vec3 position; uniform vec3 uAt; uniform float uMir; out vec2 vQ; out vec3 vP; void main(){ vec3 r=normalize(vec3(viewMatrix[0][0],0.,viewMatrix[2][0])); vec3 p=uAt+r*position.x*1.3+vec3(0.,(position.y+.5)*1.95,0.); vQ=vec2(position.x*1.3,(position.y+.5)*1.95); vP=p; p.y*=uMir; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }",
  py =
    "precision highp float; precision highp sampler3D; in vec2 vQ; in vec3 vP; out vec4 o; uniform float uMir; " +
    $s +
    `
float seg(vec2 p,vec2 a,vec2 b,float ra,float rb){ vec2 pa=p-a,ba=b-a; float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.); return length(pa-ba*h)-mix(ra,rb,h); }
void main(){ float sw=sin(uT*.5)*.02; vec2 p=vQ; p.x-=sw*p.y; float d=length((p-vec2(0.,1.63))*vec2(1.12,.95))-.115; d=min(d,seg(p,vec2(0.,1.42),vec2(0.,.98),.20,.15)); d=min(d,seg(p,vec2(-.08,.92),vec2(-.13,.04),.105,.06)); d=min(d,seg(p,vec2(.08,.92),vec2(.12,.04),.105,.06)); d=min(d,seg(p,vec2(-.2,1.4),vec2(-.27,.86),.06,.045)); d=min(d,seg(p,vec2(.2,1.4),vec2(.26,.86),.06,.045)); float e=fwidth(d); float a=1.-smoothstep(-e*.6,e*.6,d); if(a<.02) discard; float rim=smoothstep(.06,.0,-d)*step(0.,p.x); vec3 c=vec3(.022,.026,.034)+rim*vec3(1.2,.55,.22)*.6; vec3 rd=normalize(vP-uCam); c=mix(c,hazeCol(rd),fogAmt(uCam,rd,length(vP-uCam))); o=vec4(c*a,a); }`,
  mv =
    Aa +
    "in vec3 position; in vec4 iB; uniform float uMir; uniform float uTime2; uniform vec3 uFl,uFd; out vec3 vP; void main(){ float t=uTime2*(5.+iB.w*2.)+iB.w*40.; float gl=smoothstep(-.2,.5,sin(uTime2*.6+iB.w*9.)); float f=sin(t)*(.25+.55*gl); vec3 fd=normalize(uFd), r=normalize(cross(fd,vec3(0,1,0))); vec3 p=uFl+r*iB.x+fd*iB.y+vec3(0.,iB.z+sin(uTime2*.7+iB.w*20.)*.8,0.); float sp=.62; vec3 q=r*position.x*sp*cos(f*position.x*position.x)+fd*position.z*.5+vec3(0.,abs(position.x)*f*sp,0.); p+=q; vP=p; p.y*=uMir; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }",
  vv =
    "precision highp float; precision highp sampler3D; in vec3 vP; out vec4 o; " +
    $s +
    "uniform vec3 uCol; void main(){ vec3 rd=normalize(vP-uCam); vec3 c=mix(uCol,hazeCol(rd),fogAmt(uCam,rd,length(vP-uCam))); o=vec4(c,1.); }",
  my =
    $s +
    dv +
    `
uniform float uSeg,uSteps,uCov,uErode,uNear;
float ign(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); }
float dens(vec3 p,float lod){ float al=altOf(p); float h=(al-uCl.x)/(uCl.y-uCl.x); if(h<0.||h>1.) return 0.; vec3 w=p+vec3(uT*7.,0.,uT*2.); vec2 big=texture(tN2,w.xz/3400.).rg; float top=mix(.34,1.,smoothstep(.30,.72,big.g)); top=mix(top,.86,uNear*2.*exp(-dot(p.xz,p.xz)/36000.)); float hh=h/top; if(hh>1.) return 0.; float prof=smoothstep(0.,.16,hh)*(1.-smoothstep(.35,1.,hh)); vec4 n=texture(tN3,w/vec3(980.,620.,980.)); float cov=uCov+(big.r-.5)*.55; float rr=length(p.xz); float hole=smoothstep(150.,20.,length(p.xz-vec2(8.,10.)))*uCl.w; cov+=uNear*exp(-rr*rr/36000.)-hole*.5; float b=n.r*.75+n.g*.25; float d=b*prof-(1.-cov); if(d<=0.) return 0.; d=min(d*3.2,1.); if(lod<1.5){ float e=texture(tN3,w/210.+vec3(0.,-uT*.012,0.)).g; float f=1.-e; if(lod<.5){ float e2=texture(tN3,w/64.+vec3(uT*.01,0.,0.)).g; f=f*.62+(1.-e2)*.38; } d-=f*.95*(1.-d*.62)*uErode; } return max(d,0.); }
float towerShade(vec3 p){ float t=-p.z/uSun.z; if(t<0.) return 1.; vec3 q=p+uSun*t; float sx=max(1.5,t*.006); return 1.-.8*smoothstep(HW+sx,HW-sx,abs(q.x))*step(0.,q.y)*smoothstep(uTop.x+sx,uTop.x-sx,q.y); }
void main(){ vec3 d=rayDir(vUv); float ta=0.,tb=1e6; float tz=abs(d.z)<1e-6?-1.:-uCam.z/d.z; if(uSeg<.5){ if(tz>0.) tb=tz; } else { if(tz<=0.){ o=vec4(0.,0.,0.,1.); return; } ta=tz; }
  vec2 g=hitAlt(uCam,d,0.); if(g.x>0.) tb=min(tb,g.x); else if(g.y>0.&&uAlt<0.) tb=min(tb,g.y);
  vec2 a=hitAlt(uCam,d,uCl.y), b=hitAlt(uCam,d,uCl.x); float al=uAlt; float e0,e1; 
  if(al>uCl.y){ if(a.x<0.){ o=vec4(0.,0.,0.,1.); return; } e0=a.x; e1=b.x>0.?b.x:a.y; }
  else if(al>uCl.x){ e0=0.; e1=b.x>0.?b.x:a.y; }
  else { e0=b.y; e1=a.y; if(e0<0.){ o=vec4(0.,0.,0.,1.); return; } }
  ta=max(ta,e0); tb=min(tb,e1); float far=mix(5200.,16000.,uSp); tb=min(tb,ta+far*.8); if(tb<=ta||ta>far){ o=vec4(0.,0.,0.,1.); return; }
  int N=int(uSteps); float j=ign(gl_FragCoord.xy+floor(fract(uT*.0)*7.)); float L=tb-ta; vec3 C=vec3(0.); float T=1.; float tc=ta; float mu=dot(d,uSun); float ph=.55+.75*pow(max(mu*.5+.5,0.),4.)+1.6*pow(max(mu,0.),14.); vec3 hz=hazeCol(d); float tp=0.;
  for(int i=0;i<N;i++){ float dt=min(clamp(.032*tc,max(L/90.,3.),max(L/14.,3.)),tb-tc); if(dt<=.01) break; float t=tc+dt*j; vec3 p=uCam+d*t; float r=dens(p,t>1800.?1.:0.); if(t<170.&&r>0.){ float wi=texture(tN3,p/vec3(96.,70.,96.)).g*.6+texture(tN3,p/vec3(37.,30.,37.)).g*.4; r*=mix(1.,.08+3.1*smoothstep(.40,.80,wi),smoothstep(170.,70.,t)); } if(r<=.003) dt*=1.7; tc+=dt; if(r>.003){ float s=0.; s+=dens(p+uSun*11.,1.)*16.; s+=dens(p+uSun*38.,1.)*34.; s+=dens(p+uSun*110.,2.)*80.; float hgt=clamp((altOf(p)-uCl.x)/(uCl.y-uCl.x),0.,1.); float bl=exp(-s*.048)*.85+exp(-s*.008)*.15; float pd=1.-.55*exp(-r*6.); float nd=dot(normalize(vec3(p.x/uR,1.,p.z/uR)),uSun); float term=mix(1.,smoothstep(-.03,.16,nd),uSp); vec3 sun=mix(vec3(2.9,1.55,.66),sunCol(uCl.y+60.*uDay),mix(1.,smoothstep(0.,.16,nd),uSp))*mix(.55,1.,uDay)*bl*pd*ph*towerShade(p)*term; vec3 am=mix(vec3(.26,.33,.44),vec3(.24,.36,.58),uDay)*mix(.45,1.15,hgt); am=mix(am,vec3(.17,.23,.31)*mix(.45,1.15,hgt)*(.25+.75*term),uSp); vec3 col=sun*mix(.80,.92,uDay)+am*mix(.80,.66,uDay)+sunCol(uCl.y+60.)*vec3(.17,.16,.16)*exp(-(1.-hgt)*2.2)*(1.-uSp)*mix(.35,1.,uDay); float fg=1.-exp(-t*mix(.00032,.00012,uSp)); col=mix(col,hz,fg); float e=exp(-r*dt*.045); C+=T*(1.-e)*col; T*=e; if(T<.012){ T=0.; break; } } }
  float ff=smoothstep(far,far*.45,ta); o=vec4(C*ff,mix(1.,T,ff)); }`,
  vy =
    $s +
    dv +
    Sn +
    `
uniform sampler2D tRefl,tBack; uniform float uStar,uReflOn,uMist;
vec2 vor(vec2 x){ vec2 n=floor(x),f=fract(x); vec2 mg,mr; float md=8.; for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){ vec2 g=vec2(i,j); vec2 oo=hash22(n+g)*.8+.1; vec2 r=g+oo-f; float d=dot(r,r); if(d<md){ md=d; mr=r; mg=g; } } md=8.; for(int j=-2;j<=2;j++)for(int i=-2;i<=2;i++){ vec2 g=mg+vec2(i,j); vec2 oo=hash22(n+g)*.8+.1; vec2 r=g+oo-f; if(dot(mr-r,mr-r)>1e-4) md=min(md,dot(.5*(mr+r),normalize(r-mr))); } return vec2(md,hash12(n+mg)); }
vec3 stars(vec3 d){ vec3 c=vec3(0.); for(int l=0;l<2;l++){ float s=l==0?190.:90.; vec3 a=abs(d); vec2 uv; float f; if(a.x>a.y&&a.x>a.z){uv=d.yz/d.x;f=1.+step(0.,d.x);} else if(a.y>a.z){uv=d.xz/d.y;f=3.+step(0.,d.y);} else {uv=d.xy/d.z;f=5.+step(0.,d.z);} uv*=s; vec2 id=floor(uv); vec2 h=hash22(id+f*31.7+float(l)*71.); float b=hash12(id*1.7+f*9.1+float(l)*13.); b=pow(b,l==0?22.:15.); vec2 q=fract(uv)-.2-.6*h; float tw=.82+.18*sin(uT*(1.+h.x*2.)+h.y*30.); float r=mix(.10,.075,float(l)); c+=mix(vec3(.75,.86,1.),vec3(1.,.9,.75),h.y)*b*tw*smoothstep(r,0.,length(q))*(l==0?1.1:2.2); } return c; }
float ridge(float az,float s){ return texture(tN2,vec2(az*s,.37)).r*.6+texture(tN2,vec2(az*s*3.1,.71)).g*.28+texture(tN2,vec2(az*s*9.,.2)).b*.12; }
vec3 skyFull(vec3 d){ vec3 c=sky(d); if(uStar>.001){ float el=asin(clamp(d.y,-1.,1.))+uDip; c+=stars(d)*uStar*smoothstep(.02,.25,el); }
  float m=1.-smoothstep(30.,170.,uAlt); if(m>0.&&d.y<.09&&d.y>-.01){ float az=atan(d.x,-d.z); for(int i=0;i<2;i++){ float k=float(i); float r=.002+.060*pow(ridge(az+k*2.,.21+.09*k),2.6)*(1.-.35*k); float e=fwidth(d.y)+1e-4; vec3 mc=mix(hazeCol(d)*vec3(.80,.82,.88),vec3(.13,.17,.24),mix(.22,.42,k)); c=mix(c,mc,smoothstep(r+e,r-e,d.y)*m*mix(.75,.9,k)); } }
  return c; }
vec4 card(vec3 o,vec3 d,float z,float h,float sd){ if(d.z*(z-o.z)<=0.) return vec4(0.); float t=(z-o.z)/d.z; vec3 p=o+d*t; if(p.y<-.5) return vec4(0.); float n=texture(tN2,vec2(p.x*.0042+uT*.0022+sd,p.y*.016+sd*.7)).r*.6+texture(tN2,vec2(p.x*.013-uT*.004+sd*2.,p.y*.034+uT*.002)).g*.4; float a=smoothstep(.36,.80,n+.16*exp(-p.y/3.))*exp(-max(p.y,0.)/h)*smoothstep(2.,18.,abs(z-o.z)); return vec4(hazeCol(d)*1.04,a); }
void main(){ vec3 d=rayDir(vUv); vec3 c; vec2 g=hitAlt(uCam,d,0.); float t=g.x>0.?g.x:-1.; 
  if(t<0.){ c=skyFull(d); }
  else { vec3 p=uCam+d*t; float el=-d.y; float near=1.-smoothstep(35.,170.,t); 
    vec2 q=p.xz; float s1=texture(tN2,q*.045+uT*.012).r-.5, s2=texture(tN2,q*.045+vec2(.31,.17)-uT*.010).g-.5, s3=texture(tN2,q*.23+uT*.03).r-.5, s4=texture(tN2,q*.23+vec2(.4,.1)-uT*.027).g-.5; vec3 n=normalize(vec3((s1*.030+s3*.016)*(.35+near),1.,(s2*.030+s4*.016)*(.35+near)));
    vec3 r=reflect(d,n); r.y=abs(r.y); float fr=.20+.80*pow(1.-max(dot(-d,n),0.),2.6); vec3 rs=skyFull(normalize(r));
    vec3 deep=mix(vec3(.035,.085,.115),vec3(.13,.16,.17),smoothstep(.3,.7,texture(tN2,q*.0011).g));
    vec3 w=mix(deep*ambCol(vec3(0,1,0),0.),rs,fr);
    if(uReflOn>.001){ vec2 uv=gl_FragCoord.xy/uRes; vec2 off=n.xz*vec2(.22,1.)*min(1.,40./t+.25); vec4 m=vec4(0.); float bl=mix(.0022,.006,smoothstep(40.,160.,t)); for(int i=-2;i<=2;i++) m+=texture(tRefl,uv+off+vec2(0.,float(i)*bl)); m*=.2; w=mix(w,m.rgb/max(m.a,1e-3)*mix(.72,.96,fr),m.a*uReflOn); }
    if(t<260.&&uAlt<90.){ vec2 v=vor(q/4.6+.25*vec2(s1,s2)); float wd=.010+.034*v.y*v.y; float e=max(fwidth(v.x)*.8,.004); float ln=(1.-smoothstep(wd-e,wd+e,v.x+(s3+s4)*.05))*smoothstep(.35,.6,texture(tN2,q*.011+.2).b+.15); float k=ln*(1.-smoothstep(50.,240.,t))*.75; vec3 salt=vec3(.86)*(sunCol(0.)*(.16+.10*s3*4.)+ambCol(vec3(0,1,0),0.)*.75); w=mix(w,salt,k); float fl=smoothstep(.62,.78,texture(tN2,q*.0135+.5).g); w=mix(w,salt*.92,fl*.22*(1.-smoothstep(60.,260.,t))); }
    // from very high up: salt, shallow water, haze
    float hi=smoothstep(60.,420.,uAlt); if(hi>0.){ float a1=texture(tN2,q/5200.).r*.6+texture(tN2,q/1300.+.3).g*.4; vec3 gnd=mix(vec3(.05,.13,.20),vec3(.50,.49,.46),smoothstep(.42,.62,a1)); gnd*=mix(.75,1.1,texture(tN2,q/260.).b); float nd=dot(normalize(vec3(q.x/uR,1.,q.y/uR)),uSun); float term=mix(1.,smoothstep(-.03,.16,nd),uSp); w=mix(w,gnd*(sunCol(400.)*.16*term+vec3(.16,.23,.34)*mix(1.,.4,uSp)),hi); }
    float fg=fogAmt(uCam,d,t); vec3 hz=hazeCol(d); hz=mix(hz,vec3(.10,.22,.44),hi*.7); { float nd=dot(normalize(vec3(q.x/uR,1.,q.y/uR)),uSun); hz*=mix(1.,.12+.88*smoothstep(-.06,.2,nd),uSp); } fg=max(fg,hi*(1.-exp(-t*.00028))); c=mix(w,hz,fg); }
  if(uMist>.001){ for(int i=0;i<3;i++){ float fi=float(i); vec4 m=card(uCam,d,fi==0.?-420.:fi==1.?-150.:-34.,fi==0.?16.:fi==1.?9.:5.,fi*.37+.11); c=mix(c,m.rgb,m.a*uMist*(fi==2.?.55:.75)); } }
  vec4 b=vec4(0.); float bw=0.; vec2 bp=1./vec2(textureSize(tBack,0)); for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ float k=(x==0?1.:.6)*(y==0?1.:.6); b+=texture(tBack,vUv+vec2(x,y)*bp)*k; bw+=k; } b/=bw; c=c*b.a+b.rgb;
  o=vec4(c,1.); }`,
  xy =
    $s +
    dv +
    `
uniform sampler2D tA,tFront; uniform mat4 uPrev; uniform float uMB,uMist,uFrontOn;
vec4 card(vec3 o,vec3 d,float z,float h,float sd){ if(d.z*(z-o.z)<=0.) return vec4(0.); float t=(z-o.z)/d.z; vec3 p=o+d*t; if(p.y<-.5) return vec4(0.); float n=texture(tN2,vec2(p.x*.0052+uT*.003+sd,p.y*.02+sd*.7)).r*.6+texture(tN2,vec2(p.x*.017-uT*.005+sd*2.,p.y*.05+uT*.003)).g*.4; float a=smoothstep(.40,.85,n+.14*exp(-p.y/2.))*exp(-max(p.y,0.)/h)*smoothstep(4.,26.,abs(z-o.z)); return vec4(hazeCol(d)*1.03,a); }
void main(){ vec3 d=rayDir(vUv); vec3 c;
  if(uMB>.001){ float tz=-uCam.z/d.z; vec3 p; vec3 q=uCam+d*tz; if(tz>0.&&abs(q.x)<HW+.5&&q.y>0.&&q.y<uTop.y) p=q; else { vec2 g=hitAlt(uCam,d,uAlt>uCl.y+20.?uCl.y-20.:0.); p=uCam+d*(g.x>0.?min(g.x,3000.):3000.); }
    vec4 k=uPrev*vec4(p,1.); vec2 v=(vUv-(k.xy/k.w*.5+.5))*uMB; float L=length(v*uRes); v*=min(1.,uRes.y*.09/max(L,1e-3)); if(L<1.){ c=texture(tA,vUv).rgb; } else { float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5; c=vec3(0.); for(int i=0;i<11;i++){ c+=min(texture(tA,vUv+v*((float(i)+j)/10.-.5)).rgb,vec3(6.)); } c/=11.; } }
  else c=texture(tA,vUv).rgb;
  if(uMist>.001){ for(int i=0;i<2;i++){ float fi=float(i); vec4 m=card(uCam,d,fi==0.?11.:34.,fi==0.?3.4:2.4,fi*.53+.21); c=mix(c,m.rgb,m.a*uMist*.8); } }
  if(uFrontOn>.5){ vec4 b=vec4(0.); float bw=0.; vec2 bp=1./vec2(textureSize(tFront,0)); for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ float k=(x==0?1.:.6)*(y==0?1.:.6); b+=texture(tFront,vUv+vec2(x,y)*bp)*k; bw+=k; } b/=bw; c=c*b.a+b.rgb; }
  o=vec4(c,1.); }`,
  gy =
    "precision highp float; in vec2 vUv; out vec4 o; uniform float uZ; " +
    Bn +
    `
vec3 h3(vec3 p,float per){ return hash33(mod(p,per)+.5)*2.-1.; }
float gn(vec3 p,float per){ vec3 i=floor(p),f=fract(p),u=f*f*f*(f*(f*6.-15.)+10.); float r=0.; float c[8]; for(int k=0;k<8;k++){ vec3 g=vec3(k&1,(k>>1)&1,(k>>2)&1); c[k]=dot(h3(i+g,per),f-g); } return mix(mix(mix(c[0],c[1],u.x),mix(c[2],c[3],u.x),u.y),mix(mix(c[4],c[5],u.x),mix(c[6],c[7],u.x),u.y),u.z); }
float wo(vec3 p,float per){ vec3 i=floor(p),f=fract(p); float d=9.; for(int z=-1;z<=1;z++)for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ vec3 g=vec3(x,y,z); vec3 r=g+hash33(mod(i+g,per)+7.5)-f; d=min(d,dot(r,r)); } return 1.-clamp(sqrt(d),0.,1.); }
void main(){ vec3 p=vec3(vUv,uZ); float P=0.,a=.5,f=4.; for(int i=0;i<4;i++){ P+=a*gn(p*f,f); f*=2.; a*=.55; } P=clamp(P*.95+.5,0.,1.); float w1=wo(p*4.,4.)*.625+wo(p*8.,8.)*.25+wo(p*16.,16.)*.125; float w2=wo(p*6.,6.)*.55+wo(p*12.,12.)*.3+wo(p*24.,24.)*.15; float pw=clamp((P-(w1-1.)*-.0)/(1.),0.,1.); pw=clamp(w1+(P-.5)*1.1*(1.-w1*.4)+.06,0.,1.); o=vec4(pw,w2,P,w1); }`,
  yy =
    "precision highp float; in vec2 vUv; out vec4 o; " +
    Bn +
    `
vec2 g2(vec2 p,float per,float s){ return hash22(mod(p,per)+s)*2.-1.; }
float gn(vec2 p,float per,float s){ vec2 i=floor(p),f=fract(p),u=f*f*f*(f*(f*6.-15.)+10.); return mix(mix(dot(g2(i,per,s),f),dot(g2(i+vec2(1,0),per,s),f-vec2(1,0)),u.x),mix(dot(g2(i+vec2(0,1),per,s),f-vec2(0,1)),dot(g2(i+vec2(1,1),per,s),f-vec2(1,1)),u.x),u.y); }
float fb(vec2 p,float per,float s){ float a=.5,r=0.; for(int i=0;i<6;i++){ r+=a*gn(p*per,per,s+float(i)*11.3); per*=2.; a*=.52; } return clamp(r*1.15+.5,0.,1.); }
void main(){ o=vec4(fb(vUv,4.,3.),fb(vUv,4.,41.),fb(vUv,5.,77.),fb(vUv,8.,19.)); }`,
  by =
    Aa +
    "in vec2 position; in vec4 iM; uniform vec3 uVel,uBox; uniform float uMoA,uPxS; out float vA; out vec2 vQ; void main(){ vec3 p=uCamV+mod(iM.xyz*uBox-uCamV,uBox)-uBox*.5; float d=length(p-uCamV); vec4 c=viewMatrix*vec4(p,1.); vec3 ve=(viewMatrix*vec4(uVel,0.)).xyz; vec4 a=projectionMatrix*(c+vec4(ve*.5,0.)), b=projectionMatrix*(c-vec4(ve*.5,0.)); vec4 o=position.y>0.?a:b; vec2 dir=a.xy/max(a.w,.01)-b.xy/max(b.w,.01); float asp=projectionMatrix[1][1]/projectionMatrix[0][0]; vec2 dd=vec2(dir.x*asp,dir.y); float l=length(dd); vec2 nn=l>1e-5?vec2(-dd.y,dd.x)/l:vec2(1.,0.); float w=mix(.0011,.0022,iM.w); o.xy+=nn*position.x*w*vec2(1./asp,1.)*o.w; float ok=step(.2,p.z)*step(1.,a.w)*step(1.,b.w); vA=uMoA*smoothstep(28.,12.,d)*smoothstep(1.,6.,d)*ok*(.4+.6*iM.w); vQ=position; gl_Position=ok>0.5?o:vec4(2.,2.,2.,1.); }",
  wy =
    "precision highp float; in float vA; in vec2 vQ; out vec4 o; void main(){ float a=vA*(1.-vQ.x*vQ.x)*(1.-vQ.y*vQ.y); o=vec4(vec3(1.3)*a,a); }";
var xv = (i) => Do(i).map((t) => (t <= 0.04045 ? t / 12.92 : ((t + 0.055) / 1.055) ** 2.4));
var My = {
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
          xt.label,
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
            Rt + " hours",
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
    let at = {},
      rt = {},
      U = {},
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
        Xt = (Tt < 0.001, 1);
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
        ((T.instanceCount = r0.count),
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

export { My };
