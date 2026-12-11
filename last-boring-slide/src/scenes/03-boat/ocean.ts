/**
 * [INPUT]: 依赖 three；依赖 engine/math 的插值、随机与缓动函数；依赖 engine/gfx 的 GLSL 片段。
 * [OUTPUT]: 提供海浪模拟类、海面着色器字符串与海洋常量。
 * [POS]: 03-boat 的海洋模拟与材质源码层，向上支撑船体网格与场景装配。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */

import * as THREE from "three";
import { Ct, Fn, K, Si, Ve, bt, kt, ze } from "../../engine/math";
import { Fe, Sn } from "../../engine/gfx";
export var Ra = 46,
  Ho = 5.7,
  _r = 28,
  dc = 34,
  Jf = 0.85,
  CA = 9.81;
export function Sy(i, t, e, n, o, s, a, r, l) {
  let c = ze(i),
    u = [];
  for (let f = 0; f < t; f++) {
    let h = (f + 0.5) / t,
      d = n * Math.pow(o / n, h),
      p = s + (c() + c() + c() - 1.5) * a * K(0.7, 1.6, h),
      x = Math.round(Math.cos(p) * d),
      v = Math.round(Math.sin(p) * d);
    !x && !v && (x = 1);
    let m = (Ve * Math.hypot(x, v)) / e;
    u.push({
      kx: (Ve * x) / e,
      kz: (Ve * v) / e,
      k: m,
      a: ((r * Math.pow(d / n, l)) / m) * (0.7 + 0.6 * c()),
      w: Math.sqrt(CA * m),
      ph: c() * Ve,
    });
  }
  return u;
}
export var l0 = class {
  declare A: any;
  declare B: any;
  declare ua: any;
  declare ub: any;
  declare sw: any;
  declare sl: any;
  declare t: any;
  declare S: any;
  declare top: any;
    constructor() {
      ((this.A = Sy(5, _r, Ra, 1, 17, 1.95, 0.95, 0.052, 0.04)),
        (this.B = Sy(11, dc, Ho, 2, 38, 1.8, 1.5, 0.05, 0.05)),
        (this.ua = new Float32Array(_r * 4)),
        (this.ub = new Float32Array(dc * 4)),
        (this.sw = new Float32Array(12)),
        (this.sl = 4.3),
        (this.t = 0));
      let t = (e, n) => [(Math.cos(n) * Ve) / e, (Math.sin(n) * Ve) / e];
      this.S = [
        [...t(122, 1.12), 1, 0.33, 2.5],
        [...t(83, 1.66), 0.34, 0.44, 1.1],
        [...t(190, 0.86), 0.6, 0.25, 0.5],
      ];
    }
    set(t, e, n, o, s) {
      this.t = t;
      for (let a = 0; a < _r; a++) {
        let r = this.A[a],
          l = a * 4;
        ((this.ua[l] = r.kx),
          (this.ua[l + 1] = r.kz),
          (this.ua[l + 2] = r.a * e),
          (this.ua[l + 3] = (r.ph - r.w * t) % Ve));
      }
      for (let a = 0; a < dc; a++) {
        let r = this.B[a],
          l = a * 4;
        ((this.ub[l] = r.kx),
          (this.ub[l + 1] = r.kz),
          (this.ub[l + 2] = r.a * n),
          (this.ub[l + 3] = (r.ph - r.w * t) % Ve));
      }
      for (let a = 0; a < 3; a++) {
        let r = this.S[a],
          l = a * 4;
        ((this.sw[l] = r[0]),
          (this.sw[l + 1] = r[1]),
          (this.sw[l + 2] = r[2] * o),
          (this.sw[l + 3] = (r[4] - r[3] * s) % Ve));
      }
      this.top = 0.42 * e + o * 2.25 + 0.12;
    }
    swell(t, e) {
      let n = 0;
      for (let o = 0; o < 12; o += 4) {
        let s = this.sw[o] * t + this.sw[o + 1] * e + this.sw[o + 3];
        n += this.sw[o + 2] * (Math.cos(s) + 0.16 * Math.cos(2 * s));
      }
      return n;
    }
    h(t, e) {
      let n = this.ua,
        o = t,
        s = e,
        a = 0;
      for (let r = 0; r < 3; r++) {
        let l = 0,
          c = 0;
        a = 0;
        for (let u = 0; u < _r; u++) {
          let f = u * 4,
            h = n[f] * o + n[f + 1] * s + n[f + 3],
            d = Math.sin(h),
            p = this.A[u].k;
          ((a += n[f + 2] * Math.cos(h)),
            (l -= ((Jf * n[f]) / p) * n[f + 2] * d),
            (c -= ((Jf * n[f + 1]) / p) * n[f + 2] * d));
        }
        r < 2 && ((o = t - l), (s = e - c));
      }
      return this.sl + this.swell(t, e) + a;
    }
  },
  c0 = class {
  declare n: any;
  declare pitch: any;
  declare p: any;
  declare q: any;
  declare cut: any;
    constructor(t, e) {
      ((this.n = t),
        (this.pitch = e),
        (this.p = new Float64Array((t + 1) * 3)),
        (this.q = new Float64Array((t + 1) * 3)),
        (this.cut = -1));
    }
    lay(t, e) {
      for (let n = 0; n <= this.n; n++) {
        let o = n / this.n;
        for (let s = 0; s < 3; s++) this.p[n * 3 + s] = this.q[n * 3 + s] = K(t[s], e[s], o);
      }
    }
    step(t, e, n, o, s?) {
      if (t <= 0) return;
      let { p: a, q: r, n: l, pitch: c } = this,
        u = l + 1,
        f = 3,
        h = t / f;
      for (let d = 0; d < f; d++) {
        for (let p = 0; p < u; p++) {
          let x = p * 3,
            v = a[x + 1] < o,
            m = Math.exp(-(v ? 2.4 : 0.35) * h),
            g = v ? -3.9 : -9.8;
          for (let b = 0; b < 3; b++) {
            let y = (a[x + b] - r[x + b]) * m;
            ((y = Ct(y, -0.16, 0.16)), (r[x + b] = a[x + b]), (a[x + b] += y + (b === 1 ? g * h * h : 0)));
          }
        }
        for (let p = 0; p < 22; p++) {
          ((a[0] = e[0]), (a[1] = e[1]), (a[2] = e[2]));
          let x = l * 3;
          ((a[x] = n[0]), (a[x + 1] = n[1]), (a[x + 2] = n[2]));
          for (let v = 0; v < l; v++) {
            if (v === this.cut) continue;
            let m = v * 3,
              g = m + 3,
              b = a[g] - a[m],
              y = a[g + 1] - a[m + 1],
              S = a[g + 2] - a[m + 2],
              M = Math.hypot(b, y, S) || 1e-6,
              w = ((M - c) / M) * 0.5,
              E = v === 0 ? 0 : 1,
              T = v === l - 1 ? 0 : 1,
              _ = E + T ? (2 * E) / (E + T) : 0,
              R = E + T ? (2 * T) / (E + T) : 0;
            ((a[m] += b * w * _),
              (a[m + 1] += y * w * _),
              (a[m + 2] += S * w * _),
              (a[g] -= b * w * R),
              (a[g + 1] -= y * w * R),
              (a[g + 2] -= S * w * R));
          }
          for (let v = 1; v < l; v++) {
            let m = v * 3 + 1;
            a[m] < 0.05 &&
              ((a[m] = 0.05),
              (r[m - 1] = K(r[m - 1], a[m - 1], 0.2)),
              (r[m + 1] = K(r[m + 1], a[m + 1], 0.2)));
          }
        }
        ((a[0] = e[0]), (a[1] = e[1]), (a[2] = e[2]));
      }
    }
    whip(t) {
      let e = this.cut;
      for (let n = 1; n < this.n; n++) {
        let o = n <= e,
          s = o ? n / Math.max(1, e) : 1 - (n - e - 1) / (this.n - e),
          a = s * s,
          r = n * 3;
        ((this.q[r] -= (o ? -0.022 : -0.03) * a + (t() - 0.5) * 0.012),
          (this.q[r + 1] -= (o ? 0.05 : -0.03) * a),
          (this.q[r + 2] -= Math.sin(n * 1.3 + 1) * 0.026 * a));
      }
    }
  };
export var Zs = (i) => i.toFixed(5),
  Ey = `
uniform vec4 uW[${_r}];
void main(){ vec2 x=vUv*${Zs(Ra)}; vec2 x0=x; float h; vec2 d,g; float j11,j12,j22;
 for(int it=0;it<3;it++){ h=0.; d=vec2(0); g=vec2(0); j11=0.; j12=0.; j22=0.;
  for(int i=0;i<${_r};i++){ vec4 w=uW[i]; float k=length(w.xy), th=dot(w.xy,x0)+w.w, s=sin(th), c=cos(th); vec2 n=w.xy/k; h+=w.z*c; d-=${Zs(Jf)}*n*w.z*s; g-=w.xy*w.z*s; float q=-${Zs(Jf)}*w.z*c/k; j11+=q*w.x*w.x; j12+=q*w.x*w.y; j22+=q*w.y*w.y; }
  if(it<2) x0=x-d; }
 float a=1.+j11,b=j12,e=1.+j22,det=a*e-b*b; vec2 s=vec2(e*g.x-b*g.y,a*g.y-b*g.x)/max(det,.2); o=vec4(h,s,det); }`,
  _y = `
uniform vec4 uW[${dc}];
void main(){ vec2 x=vUv*${Zs(Ho)}; vec2 x0=x; float h; vec2 d,g;
 for(int it=0;it<2;it++){ h=0.; d=vec2(0); g=vec2(0); for(int i=0;i<${dc};i++){ vec4 w=uW[i]; float k=length(w.xy), th=dot(w.xy,x0)+w.w, s=sin(th); h+=w.z*cos(th); d-=.7*w.xy/k*w.z*s; g-=w.xy*w.z*s; } if(it<1) x0=x-d; }
 o=vec4(h,g,1.); }`,
  Ty =
    Fe +
    `
float tn(vec2 p,float n){ vec2 i=floor(p),q=fract(p); q=q*q*q*(q*(q*6.-15.)+10.); vec2 a=mod(i,n),b=mod(i+1.,n); return mix(mix(hash12(a),hash12(vec2(b.x,a.y)),q.x),mix(hash12(vec2(a.x,b.y)),hash12(b),q.x),q.y); }
float tf(vec2 p,float n){ float s=0.,a=.5; for(int i=0;i<6;i++){ s+=a*tn(p,n); p*=2.; n*=2.; a*=.5; } return s; }
float wor(vec2 p,float n){ vec2 i=floor(p),q=fract(p); float a=9.,b=9.; for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ vec2 g=vec2(x,y); vec2 r=g+hash22(mod(i+g,n))-q; float d=dot(r,r); if(d<a){ b=a; a=d; } else b=min(b,d); } return sqrt(b)-sqrt(a); }
void main(){ vec2 p=vUv; vec2 w=vec2(tf(p*6.,6.),tf(p*6.+3.,6.))-.5; float c1=1.-smoothstep(.02,.30,wor((p+w*.06)*11.,11.)), c2=1.-smoothstep(.02,.34,wor((p+w*.05)*26.,26.)), c3=1.-smoothstep(.0,.4,wor(p*60.,60.));
 o=vec4(tf(p*8.,8.), clamp(c1*.75+c2*.5+c3*.3,0.,1.2)/1.2, tf(p*64.,64.), tf(p*3.,3.)); }`,
  pc =
    Fe +
    Sn +
    `
uniform sampler2D tA,tB,tSky,tCau,tN; uniform vec4 uSw0,uSw1,uSw2; uniform float uSL,uTop,uOpen,uT; uniform vec3 uSun,uSunW; uniform vec4 uCalm; uniform float uBamp,uFoam,uLow;
float calm(vec2 p){ return mix(uCalm.z,1.,smoothstep(uCalm.w*.12,uCalm.w,length(p-uCalm.xy))); }
float swell(vec2 p){ vec4 w=uSw0; float a=dot(w.xy,p)+w.w,h=w.z*(cos(a)+.16*cos(2.*a)); w=uSw1; a=dot(w.xy,p)+w.w; h+=w.z*(cos(a)+.16*cos(2.*a)); w=uSw2; a=dot(w.xy,p)+w.w; return h+w.z*(cos(a)+.16*cos(2.*a)); }
vec2 swellS(vec2 p){ vec4 w=uSw0; float a=dot(w.xy,p)+w.w; vec2 s=-w.xy*w.z*(sin(a)+.32*sin(2.*a)); w=uSw1; a=dot(w.xy,p)+w.w; s-=w.xy*w.z*(sin(a)+.32*sin(2.*a)); w=uSw2; a=dot(w.xy,p)+w.w; return s-w.xy*w.z*(sin(a)+.32*sin(2.*a)); }
float H(vec2 p){ return uSL+swell(p)+textureLod(tA,p/${Zs(Ra)},0.).x*calm(p); }
float Hf(vec2 p){ return uSL+swell(p)+(textureLod(tA,p/${Zs(Ra)},0.).x+textureLod(tB,p/${Zs(Ho)},0.).x*1.2)*calm(p); }
vec3 skyMap(vec3 d,float lod){ float y=max(d.y,0.); return textureLod(tSky,vec2(atan(d.x,-d.z)/6.2831853+.5,sqrt(y)),lod).rgb; }
// light under water
const vec3 SIG=vec3(.30,.085,.10);
vec3 waterFog(vec3 rd,float depth){ float up=rd.y*.5+.5; vec3 c=mix(vec3(.0005,.0032,.0052),vec3(.0024,.0205,.0245),smoothstep(.20,.64,up)); float g=max(dot(rd,uSunW),0.); c+=vec3(.010,.036,.031)*pow(g,4.)+vec3(.05,.085,.055)*pow(g,20.); return c*exp(-max(depth,0.)*vec3(.16,.075,.07))*mix(1.,1.5,uOpen); }
float caustic(vec3 p,float depth){ vec2 q=p.xz-uSunW.xz/uSunW.y*(p.y-uSL); float l=clamp(1.2+depth*.22,0.,4.); float a=textureLod(tCau,q/${Zs(Ho)},l).x, b=textureLod(tCau,mat2(.8,.6,-.6,.8)*q/${Zs(Ho * 1.73)}+.37,l).x; return pow(max(a*.55+b*.55,0.),1.5); }
`,
  gv = `
float cloudF(vec2 q){ float s=0.,a=.5; mat2 m=mat2(.8,.6,-.6,.8); vec2 w=vec2(textureLod(tN,q*.021+uT*.0006,1.).x,textureLod(tN,q*.021+.5,1.).x)-.5; q+=w*9.; for(int i=0;i<4;i++){ s+=a*textureLod(tN,q*.0165,float(i)*.0).x; q=m*q*2.1+uT*.05; a*=.48; } return s; }
vec3 sky(vec3 d){ float y=d.y; vec3 hs=normalize(vec3(uSun.x,0.,uSun.z)); float az=max(dot(normalize(vec3(d.x,1e-4,d.z)),hs),0.); float s=max(dot(d,uSun),0.); float far=pow(az,mix(5.,2.5,uOpen));
 // the clear band behind the storm: pale and cold first, gold once it opens
 vec3 lo=mix(vec3(.95,.70,.36),vec3(1.45,.64,.18),uOpen), hi=mix(vec3(.46,.48,.44),vec3(.50,.50,.42),uOpen);
 vec3 c=mix(mix(vec3(.15,.19,.22),lo,far),mix(vec3(.13,.19,.25),hi,far),smoothstep(0.,mix(.10,.20,uOpen),y)); c=mix(c,mix(vec3(.10,.18,.28),vec3(.13,.24,.36),uOpen),smoothstep(.10,.62,y));
 c+=mix(vec3(.50,.36,.18),vec3(1.0,.46,.13),uOpen)*pow(s,40.)+mix(vec3(1.2,.85,.45),vec3(3.,1.5,.5),uOpen)*pow(s,500.)+vec3(130.,84.,44.)*smoothstep(.99968,.99982,s)*mix(.025,1.,uOpen);
 vec2 ap=vec2(atan(d.x,-d.z),y);
 float bank=textureLod(tN,vec2(ap.x*.42+uT*.0006,ap.y*1.4),1.).x; float bk=smoothstep(.05,.0,y-(bank-.5)*.10-.008); c=mix(c,mix(vec3(.10,.125,.145),mix(vec3(.30,.22,.13),vec3(.62,.28,.10),uOpen),far),bk*.82*(1.-.6*smoothstep(.985,.9995,s)));
 // the deck, seen in perspective, lit from under its far edge
 float edge=mix(.060,.145,uOpen)-.062*uOpen*smoothstep(-.22,-.62,ap.x); vec2 q=d.xz/max(y+.045,.02)*2.7; q+=vec2(.4,-.3)*uT*.5; float n=cloudF(q);
 float rag=textureLod(tN,vec2(ap.x*.5+uT*.0008,y*.8),0.).x*.7+textureLod(tN,vec2(ap.x*1.7-uT*.001,y*2.3),0.).x*.3; float cover=smoothstep(-.02,.035,y-edge-(rag-.5)*mix(.10,.34,uOpen)-(1.-far)*mix(-.03,-.04,uOpen));
 float dens=cover*smoothstep(mix(.02,.22,uOpen),mix(.30,.50,uOpen),n+mix(.16,.06,uOpen)*1.);
 vec2 L2=normalize(uSun.xz); float nl=cloudF(q+L2*1.6); float lit=clamp((n-nl)*4.2+.40,0.,1.); float under=exp(-max(y-edge,0.)*mix(13.,10.,uOpen));
 vec3 dark=mix(vec3(.016,.023,.032),vec3(.070,.088,.105),lit*.75+.25*n)*(.45+1.1*n); dark=mix(dark,dark*vec3(1.12,1.16,1.25)+vec3(.006,.005,.006),uOpen);
 vec3 gl=mix(mix(vec3(.07,.08,.085),vec3(.50,.38,.21),far),mix(vec3(.12,.09,.085),vec3(1.5,.56,.17),far),uOpen)*under*(.06+lit*lit*1.1);
  c=mix(c,dark+gl,dens*mix(.985,.98,uOpen)); c+=vec3(1.3,.62,.2)*uOpen*far*pow(1.-abs(dens*2.-1.),3.)*.22*step(.02,dens);
 // rain falling out of it
 float rn=textureLod(tN,vec2(ap.x*1.6+uT*.002,y*.18+ap.x*.4),0.).x; float rp=smoothstep(.50,.72,textureLod(tN,vec2(ap.x*.28+.2,.2),0.).w); float rz=smoothstep(edge+.07,edge-.03,y)*smoothstep(-.01,.02,y); c=mix(c,vec3(.055,.072,.086)+vec3(.20,.14,.07)*far*.6,clamp(rp*smoothstep(.30,.62,rn)*rz*(1.-smoothstep(.90,.99,s))*1.1*(1.-uOpen*.9),0.,.92));
 return max(c,0.); }
`,
  Ay = `
uniform float uQ;
float traceAir(vec3 ro,vec3 rd,float tmax){
 float top=uSL+uTop,t=0.; if(ro.y>top){ if(rd.y>=-1e-4) return -1.; t=(top-ro.y)/rd.y; } float lh=length(rd.xz),sl=mix(.42,.62,clamp(uTop*.2,0.,1.)),pt=t; int N=int(92.*uQ);
 for(int i=0;i<N;i++){ vec3 p=ro+rd*t; if(rd.y>0.&&p.y>top) return -1.; float d=p.y-H(p.xz); if(d<.0006*t){ float a=pt,b=t; for(int k=0;k<7;k++){ float m=(a+b)*.5; vec3 pm=ro+rd*m; if(pm.y<H(pm.xz)) b=m; else a=m; } return b; } pt=t; t+=max(d/(sl*lh-rd.y+.02)*.95,.012+.022*t); if(t>tmax) break; }
 if(rd.y<-1e-5){ float tp=(uSL-ro.y)/rd.y; if(tp>0.) return max(tp,t*.98); } return -1.; }
float traceUnder(vec3 ro,vec3 rd,float tmax){ float lh=length(rd.xz),t=.0,pt=0.; int N=int(40.*uQ); for(int i=0;i<N;i++){ vec3 p=ro+rd*t; float d=H(p.xz)-p.y; if(d<0.){ float a=pt,b=t; for(int k=0;k<8;k++){ float m=(a+b)*.5; vec3 pm=ro+rd*m; if(pm.y>H(pm.xz)) b=m; else a=m; } return b; } pt=t; t+=max(d/(.6*lh+rd.y+.05)*.95,.03+.02*t); if(d>2.&&rd.y<0.) return -1.; if(t>tmax) return rd.y>0.?t:-1.; } return rd.y>0.?max((uSL-ro.y)/rd.y,t):-1.; }
`,
  u0 = `
uniform vec3 uTri[48]; uniform vec4 uBoatS; uniform vec3 uSunC;
bool boatRay(vec3 ro,vec3 rd,out float tb,out vec3 n){ tb=1e9; vec3 oc=ro-uBoatS.xyz; float b=dot(oc,rd),c=dot(oc,oc)-uBoatS.w*uBoatS.w; if(b*b-c<0.) return false; bool hit=false;
 for(int i=0;i<14;i++){ vec3 a=uTri[i*3],e1=uTri[i*3+1]-a,e2=uTri[i*3+2]-a,p=cross(rd,e2); float det=dot(e1,p); if(abs(det)<1e-6) continue; float inv=1./det; vec3 tv=ro-a; float u=dot(tv,p)*inv; if(u<0.||u>1.) continue; vec3 q=cross(tv,e1); float v=dot(rd,q)*inv; if(v<0.||u+v>1.) continue; float t=dot(e2,q)*inv; if(t>.005&&t<tb){ tb=t; n=normalize(cross(e1,e2)); hit=true; } }
 return hit; }
vec3 boatShade(vec3 n,vec3 rd){ if(dot(n,rd)>0.) n=-n; float l=max(dot(n,uSun),0.),tr=max(-dot(n,uSun),0.); return vec3(.8)*(uSunC*(l*.8+tr*.42*vec3(1.,.8,.55))+mix(vec3(.10,.13,.14),vec3(.34,.40,.46),n.y*.5+.5)); }
`;
export var Ca = (i) => i.toFixed(5),
  Ry =
    pc +
    gv +
    "void main(){ float a=(vUv.x-.5)*6.2831853; float y=vUv.y*vUv.y; float c=sqrt(max(1.-y*y,0.)); vec3 d=vec3(sin(a)*c,y,-cos(a)*c); o=vec4(min(sky(d),vec3(40.)),1.); }",
  Cy = `uniform vec3 uCam,uF,uR,uU; uniform vec2 uTan; uniform float uLens,uMen; uniform sampler2D tO,tD;
vec2 proj(vec3 d){ float z=max(dot(d,uF),1e-3); return vec2(dot(d,normalize(uR))/z/uTan.x,dot(d,normalize(uU))/z/uTan.y)*.5+.5; }
float sandH(vec2 p){ float r=length(p-vec2(1.,0.)); return (textureLod(tN,p*.035,1.).w-.5)*.5+(textureLod(tN,p*.09+.3,1.).x-.5)*.22-smoothstep(14.,70.,r)*9.; }
`,
  Py =
    pc +
    Cy +
    `
float ign(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); }
void main(){ vec2 n=vUv*2.-1.; vec3 rd=normalize(uF+n.x*uR+n.y*uU); float z=dot(rd,uF); vec3 lp=uCam+rd*(uLens/z); float e=lp.y-Hf(lp.xz); if(e>uMen*2.){ o=vec4(0); return; }
 vec4 ob=texture(tO,vUv); float tm=ob.a>.3?texture(tD,vUv).x/ob.a:1e3; float t0=uLens/z; if(rd.y<-.02) tm=min(tm,(0.-uCam.y)/rd.y); if(rd.y>.004) tm=min(tm,max((uSL+.22-uCam.y)/rd.y,t0+.4)); tm=min(tm,22.);
 float acc=0.,tot=0.; int N=18; float dt=(tm-t0)/float(N); float j=ign(gl_FragCoord.xy+floor(fract(uT*3.1)*8.)*5.588); vec3 s=vec3(0);
 for(int i=0;i<N;i++){ float t=t0+(float(i)+j)*dt; vec3 p=uCam+rd*t; float d=max(uSL-p.y,0.); vec2 q=p.xz-uSunW.xz/uSunW.y*(p.y-uSL); float c=textureLod(tCau,q/${Ca(Ho * 1.9)},3.4).x*.62+textureLod(tCau,mat2(.8,.6,-.6,.8)*q/${Ca(Ho * 0.9)},3.9).x*.38; c=max(c-1.02,0.)*3.0; float big=textureLod(tN,q*.028+uT*.004,1.).w; c*=smoothstep(.30,.62,big)*1.7; s+=c*exp(-vec3(.30,.20,.19)*d*1.0-SIG*t*.75)*dt; }
 float g=max(dot(rd,uSunW),0.); o=vec4(s*(.35+1.4*pow(g,4.)),1.); }`,
  Ly =
    pc +
    gv +
    Ay +
    u0 +
    Cy +
    `
uniform sampler2D tS; uniform mat4 uBoatInv; uniform float uDeep; uniform float uSwamp,uSplash,uQuiet,uSpray; uniform vec4 uRing;
vec3 waterN(vec3 p,float t,out float rough,out float foam,out float det){ float c=calm(p.xz); float px=t*.0011; float gz=1.; float la=log2(max(px*256./${Ca(Ra)},1e-3)), lb=log2(max(px*512./${Ca(Ho)}*2.2,1e-3)); vec4 a=textureLod(tA,p.xz/${Ca(Ra)},max(la,0.)); vec4 b=textureLod(tB,p.xz/${Ca(Ho)},max(lb,0.)); vec4 b2=textureLod(tB,mat2(.8,.6,-.6,.8)*p.xz/${Ca(Ho * 2.63)}+uT*.01,max(lb-1.3,0.)); 
 float gust=mix(mix(.45,.8,uOpen),1.35,smoothstep(.35,.65,textureLod(tN,p.xz*.0075+uT*.004,1.).x)); vec2 s=(a.yz+(b.yz+b2.yz*.7)*uBamp*gust)*c+swellS(p.xz); det=a.w; foam=smoothstep(uFoam,uFoam-.22,a.w); rough=clamp(.03+.055*log2(1.+t*.25)*(.5+uBamp*.6),.03,.36); return normalize(vec3(-s.x,1.,-s.y)); }
float foamTex(vec2 p,float k,float l){ float a=textureLod(tN,p*.31+uT*vec2(.006,-.004),l).y, b=textureLod(tN,p*.83-uT*vec2(.01,.006),l+1.4).y, c=textureLod(tN,p*.055,0.).x; float f=a*.62+b*.5; return smoothstep(1.-k,1.25-k*.75,f*(.6+.8*c)+k*.15); }
// hull outline on the water: <0 inside, metres outside
float hull(vec3 p,out vec3 l){ l=(uBoatInv*vec4(p,1.)).xyz; float g=clamp((l.y+.29)/.55,0.,1.2); float a=mix(.48,1.0,g),b=mix(.15,.42,g); float d=(abs(l.x)/a+abs(l.z)/b-1.)*b*1.1; return l.y>.6?9.:d*${Ca(1.75)}; }
vec3 sand(vec3 p,float depth){ vec2 e=vec2(.08,0.); float rp=0.; float w=textureLod(tN,p.xz*.06,1.).x*5.; float ph=p.x*8.5+p.z*3.2+w*3.; float r=sin(ph)+.35*sin(ph*2.1+1.); vec2 rs=vec2(8.5,3.2)*cos(ph)*.018; vec2 s=vec2(sandH(p.xz+e)-sandH(p.xz-e),sandH(p.xz+e.yx)-sandH(p.xz-e.yx))/(2.*e.x)+rs; vec3 n=normalize(vec3(-s.x,1.,-s.y)); float gr=textureLod(tN,p.xz*1.9,0.).z; vec3 alb=mix(vec3(.30,.27,.19),vec3(.46,.42,.31),.5+.25*r+.3*(gr-.5)); alb*=.8+.4*textureLod(tN,p.xz*.4,0.).x;
 float c=caustic(p,depth); vec3 ab=exp(-vec3(.34,.17,.155)*max(depth,0.)); vec3 ao=vec3(smoothstep(.0,1.1,length((p.xz-uRing.xy)*vec2(.8,1.3)))*.6+.4); return alb*(vec3(.80,.95,.78)*mix(.62,1.3,uOpen)*ab*max(dot(n,uSunW),0.)*mix(.26,c,.92)*1.1+vec3(.018,.066,.068)*exp(-depth*vec3(.22,.10,.09))*1.1)*ao; }
vec3 underBelow(vec3 p,vec3 rd,float depth0,vec2 uv,float tW){ // what is seen looking down into the water from the air
 float t=40.; if(rd.y<-.02) t=min((sandH(p.xz+rd.xz*3.)-p.y)/rd.y,40.); t=max(t,0.); vec3 q=p+rd*t; vec3 c=vec3(0.); float dp=max(uSL-q.y,0.); vec3 fog=vec3(.0030,.0120,.0155)*mix(1.,1.4,uOpen); c=sand(q,dp)*exp(-SIG*t*1.15)*(1.-uDeep); vec4 ob=texture(tO,uv); if(ob.a>.02){ float d=texture(tD,uv).x/ob.a-tW; if(d>0.) c=mix(c,ob.rgb/ob.a*vec3(.62,.50,.52)*exp(-SIG*(d+uDeep*14.)),ob.a); t=min(t,mix(t,max(d,0.),ob.a)); } return c*vec3(.24,.19,.23)+fog*(1.-exp(-t*vec3(.55,.30,.30))); }
void main(){ vec2 n=vUv*2.-1.; vec3 rd0=normalize(uF+n.x*uR+n.y*uU); float z=dot(rd0,uF); float t0=uLens/z; vec3 lp=uCam+rd0*t0; float hl=Hf(lp.xz)+(textureLod(tN,lp.xz*.35+uT*.05,1.).x-.5)*.015; float e=lp.y-hl; float m=1.-smoothstep(0.,uMen,abs(e)); bool under=e<0.; vec3 rd=normalize(rd0+uU/max(length(uU),1e-3)*(under?-1.:1.)*m*m*.42); vec2 uv=m>0.?clamp(proj(rd),.001,.999):vUv;
 vec4 ob=texture(tO,uv); float tO_=ob.a>.004?texture(tD,uv).x/ob.a:1e6; vec3 col; float tb; vec3 bn;
 if(!under){
  float tW=traceAir(lp,rd,420.); vec3 hl3; float hd=9.; vec3 p; if(tW>=0.){ tW+=t0; p=uCam+rd*tW; hd=tW<60.?hull(p,hl3):9.; if(hd<-.02&&ob.a>.5&&hl3.x<mix(1.3,-.2,uSwamp)&&hl3.y>-.35&&tO_>tW){ tW=-1.; } }
  if(tW<0.) col=sky(rd);
  else { float rough,foam,det; vec3 N=waterN(p,tW,rough,foam,det); float ring=uRing.w>0.?uRing.w*sin((length(p.xz-uBoatS.xz)-uRing.z)*7.)*exp(-pow((length(p.xz-uBoatS.xz)-uRing.z)*.9,2.)):0.; N=normalize(N+vec3(normalize(p.xz-uBoatS.xz+1e-4)*ring,0.).xzy*vec3(1,0,1));
   vec3 V=-rd; float nv=max(dot(N,V),.02); nv=mix(nv,max(nv,.12),clamp(tW/200.,0.,1.)); float F=.02+.98*pow(1.-nv,5.)*(1.-rough*.9); vec3 R=reflect(rd,N); R.y=abs(R.y)+.01; R=normalize(R); vec3 refl=skyMap(R,clamp(log2(1.+rough*28.),0.,6.)); 
   if(tW<40.&&boatRay(p+N*.01,R,tb,bn)) refl=boatShade(bn,R); else { float sl=max(dot(R,uSun),0.); float pw=mix(2600.,90.,smoothstep(.03,.36,rough)); refl+=uSunC*(pw*.011)*pow(sl,pw)*mix(1.,1.6,uOpen); }
   vec3 rf=refract(rd,N,.75); vec2 uv2=uv+(N.xz*vec2(1,-1))*.05/(1.+tW*.12)*vec2(1.,.6); vec3 body=underBelow(p,rf,0.,clamp(uv2,.001,.999),tW);
   // light through thin crests
   float crest=smoothstep(-.05,.9,(p.y-uSL-uLow)*mix(1.8,.23,clamp(uTop*.12,0.,1.))); vec3 hs=normalize(vec3(uSun.x,0.,uSun.z)); float sss=pow(max(dot(rd,hs),0.),3.)*pow(clamp(1.-N.y+.15+max(dot(N,-hs),0.)*.0,0.,1.),1.)*(.2+crest)*pow(max(1.-F,0.),2.); body+=sss*mix(vec3(.012,.048,.044),vec3(.15,.20,.085),uOpen); body+=vec3(.005,.013,.014)*(1.+crest)*uOpen;
   col=mix(body,refl,F);
   // foam: whitecaps, the hull's edge, the landing ring
   float fa=foam*.9; float lace=textureLod(tN,p.xz*.02+uT*.003,1.).x; float hf=hd<1.6?exp(-max(hd,0.)*mix(5.5,2.6,uSplash))*(.45+.9*uSplash):0.; float tr=0.; { float lx=-hl3.x; if(hd<9.&&uSpray>0.){ float w=.16+.16*max(lx,0.); tr=smoothstep(w,w*.35,abs(abs(hl3.z)-.08*max(lx,0.)))*smoothstep(-.2,.4,lx)*exp(-max(lx,0.)*.28)*uSpray; } }
   float k=clamp(fa*.75+hf+tr*.5+uQuiet*smoothstep(.56,.74,lace)*.24,0.,1.); float ft=k>.01?foamTex(p.xz*2.6,k,clamp(log2(tW*.0011*1024.*.85),0.,6.))*smoothstep(.0,.25,k):0.; ft*=mix(1.,.6,smoothstep(20.,160.,tW)); vec3 fl=uSunC*(.16+.5*max(dot(N,uSun),0.))+vec3(.30,.35,.38); col=mix(col,fl*.72,ft*.85);
   // distance haze
   float hz=1.-exp(-max(tW-18.,0.)*.0042); vec3 hc=skyMap(normalize(vec3(rd.x,.016,rd.z)),2.5)*mix(.8,1.,uOpen); col=mix(col,hc,hz*hz*.92); }
  float tb2=tW<0.?1e7:tW; if(ob.a>.004&&tO_<tb2+.02) col=mix(col,ob.rgb/ob.a,ob.a);
 } else {
  vec3 ro=lp; float dep=max(uSL-lp.y,0.); float tB=1e5; if(rd.y<-.004){ float t=(0.-ro.y)/rd.y; for(int i=0;i<4;i++){ vec3 q=ro+rd*t; t=(sandH(q.xz)-ro.y)/rd.y; } if(t>0.) tB=t; }
  float tU=traceUnder(ro,rd,40.); vec3 fog=waterFog(rd,dep); float tH=min(tB,tU>=0.?tU:1e5); vec3 bg=fog;
  if(tU>=0.&&tU<tB){ vec3 p=ro+rd*tU; float rough,foam,det; vec3 N=waterN(p,tU,rough,foam,det); N.xz*=1.25; N=normalize(N); vec3 Nu=dot(rd,N)>0.?-N:N; vec3 T=refract(rd,Nu,1.333); if(T.y<.02) T=vec3(0.); float c=max(dot(rd,N),0.); float F=1.; vec3 sk=vec3(0); if(dot(T,T)>.01){ float st=max(dot(T,N),0.); F=.02+.98*pow(1.-st,5.); if(boatRay(p+N*.01,T,tb,bn)) sk=boatShade(bn,T); else { sk=skyMap(T,1.5); sk+=uSunC*6.*pow(max(dot(T,uSun),0.),200.); } }
   vec3 R=reflect(rd,-N); vec3 rc=waterFog(normalize(vec3(R.x,max(R.y,-.9)*.3+.12,R.z)),0.)*1.5; { float gl=textureLod(tCau,p.xz/5.7*.8+N.xz*.25,1.5).x; rc+=vec3(.008,.030,.028)*max(gl-.55,0.)*1.2; rc+=texture(tS,clamp(proj(normalize(vec3(R.x,min(R.y,-.02),R.z))),.01,.99)).rgb*vec3(.62,1.,.80)*.032; } if(boatRay(p-N*.02,R,tb,bn)) rc=mix(rc,vec3(.08,.16,.16)*(.5+.5*abs(bn.y)),exp(-tb*.2)); else if(R.y<-.05){ float ts=(0.-p.y)/R.y; vec3 q=p+R*ts; rc=mix(rc,sand(q,max(uSL-q.y,0.)),exp(-ts*.28)); }
   bg=mix(sk*vec3(1.2,2.1,2.0)+vec3(.006,.030,.032),rc,F); bg+=vec3(.05,.12,.10)*pow(1.-abs(N.y),1.)*.3; }
  else if(tB<1e4){ vec3 p=ro+rd*tB; bg=sand(p,max(uSL-p.y,0.)); }
  if(ob.a>.004&&tO_-t0<tH+.05){ bg=mix(bg,ob.rgb/ob.a,ob.a); tH=mix(tH,tO_-t0,ob.a); }
  vec3 Tr=exp(-SIG*min(tH,60.)*.30-min(tH,60.)*.012); col=bg*Tr+fog*(1.-Tr);
  vec2 sp=2./uRes; vec3 sh=vec3(0); for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++) sh+=texture(tS,uv+vec2(x,y)*sp).rgb; sh/=9.; col+=sh*vec3(.55,1.,.84)*mix(.030,.05,uOpen); { float l=dot(col,vec3(.25,.6,.15)); col*=mix(mix(.24,.85,smoothstep(-.05,.02,rd.y)),1.,smoothstep(-.004,.085,l)); col=max(mix(vec3(l),col,1.10),0.)*vec3(.70,.78,.85); }
 }
 // the line itself: water climbing the glass
 float ed=abs(e)/uMen; float line=exp(-ed*ed*26.)*.9; vec3 lc=under?vec3(.02,.12,.12):col; col=mix(col,col*.30+vec3(.004,.02,.022),exp(-pow((e/uMen+.30)*3.2,2.))*.75); col+=exp(-pow((e/uMen-.05)*9.,2.))*(skyMap(normalize(vec3(rd0.x,.12,rd0.z)),3.)*.55);
 col=mix(col,skyMap(normalize(vec3(rd0.x,.10,rd0.z)),3.)*.34+vec3(.003,.014,.016),exp(-pow((e/uMen-.10)*4.6,2.))*.9); o=vec4(min(max(col,0.),vec3(80.)),smoothstep(.0,-uMen*.4,e)); }`,
  zy =
    "precision highp float; in vec2 position; uniform sampler2D tB; uniform float uFocus; out vec2 vA,vC; void main(){ vec2 s=textureLod(tB,position,2.2).yz; vec2 q=position+s*uFocus; vA=position; vC=q; gl_Position=vec4(q*2.-1.,0.,1.); }",
  Iy =
    "precision highp float; in vec2 vA,vC; out vec4 o; void main(){ float a=length(dFdx(vA))*length(dFdy(vA)), b=length(dFdx(vC))*length(dFdy(vC)); o=vec4(min(a/max(b,1e-9),9.)); }";
