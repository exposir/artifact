import * as THREE from "three";
import { Ct, Fn, K, Si, Ve, bt, kt, ze } from "../engine/math.js";
import { Fe, Sn } from "../engine/gfx.js";

var Ra = 46,
  Ho = 5.7,
  _r = 28,
  dc = 34,
  Jf = 0.85,
  CA = 9.81;
function Sy(i, t, e, n, o, s, a, r, l) {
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
var l0 = class {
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
    step(t, e, n, o, s) {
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
var Zs = (i) => i.toFixed(5),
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
var Ca = (i) => i.toFixed(5),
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
function Qf(i, t = !1) {
  let e = i[0].index !== null,
    n = new Set(Object.keys(i[0].attributes)),
    o = new Set(Object.keys(i[0].morphAttributes)),
    s = {},
    a = {},
    r = i[0].morphTargetsRelative,
    l = new THREE.BufferGeometry();
  l.morphTargetsRelative = r;
  let c = 0;
  for (let u = 0; u < i.length; ++u) {
    let f = i[u],
      h = 0,
      d = 0;
    if (e !== (f.index !== null))
      return (
        console.error(
          "THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " +
            u +
            ". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them.",
        ),
        null
      );
    for (let p in f.attributes) {
      if (!n.has(p))
        return (
          console.error(
            "THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " +
              u +
              '. All geometries must have compatible attributes; make sure "' +
              p +
              '" attribute exists among all geometries, or in none of them.',
          ),
          null
        );
      (s[p] === void 0 && (s[p] = []), s[p].push(f.attributes[p]), h++);
    }
    if (h !== n.size)
      return (
        console.error(
          "THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " +
            u +
            ". Make sure all geometries have the same number of attributes.",
        ),
        null
      );
    if (r !== f.morphTargetsRelative)
      return (
        console.error(
          "THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " +
            u +
            ". .morphTargetsRelative must be consistent throughout all geometries.",
        ),
        null
      );
    for (let p in f.morphAttributes) {
      if (!o.has(p))
        return (
          console.error(
            "THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " +
              u +
              ".  .morphAttributes must be consistent throughout all geometries.",
          ),
          null
        );
      if (f.morphAttributes[p].length !== i[0].morphAttributes[p].length)
        return (
          console.error(
            "THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " +
              u +
              '. All geometries must have the same number of morph targets for the "' +
              p +
              '" morph attribute.',
          ),
          null
        );
      (a[p] === void 0 && (a[p] = []), a[p].push(f.morphAttributes[p]), d++);
    }
    if (d !== o.size)
      return (
        console.error(
          "THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " +
            u +
            ". Make sure all geometries have the same number of morph attributes.",
        ),
        null
      );
    if (t) {
      let p;
      if (e) p = f.index.count;
      else if (f.attributes.position !== void 0) p = f.attributes.position.count;
      else
        return (
          console.error(
            "THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " +
              u +
              ". The geometry must have either an index or a position attribute",
          ),
          null
        );
      (l.addGroup(c, p, u), (c += p));
    }
  }
  if (e) {
    let u = 0,
      f = [];
    for (let h = 0; h < i.length; ++h) {
      let d = i[h].index;
      for (let p = 0; p < d.count; ++p) f.push(d.getX(p) + u);
      u += i[h].attributes.position.count;
    }
    l.setIndex(f);
  }
  for (let u in s) {
    let f = Ny(s[u]);
    if (!f)
      return (
        console.error(
          "THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the " +
            u +
            " attribute.",
        ),
        null
      );
    l.setAttribute(u, f);
  }
  for (let u in a) {
    let f = a[u][0].length;
    if (f !== 0) {
      ((l.morphAttributes = l.morphAttributes || {}), (l.morphAttributes[u] = []));
      for (let h = 0; h < f; ++h) {
        let d = [];
        for (let x = 0; x < a[u].length; ++x) d.push(a[u][x][h]);
        let p = Ny(d);
        if (!p)
          return (
            console.error(
              "THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the " +
                u +
                " morphAttribute.",
            ),
            null
          );
        l.morphAttributes[u].push(p);
      }
    }
  }
  return l;
}
function Ny(i) {
  let t,
    e,
    n,
    o = -1,
    s = 0;
  for (let c = 0; c < i.length; ++c) {
    let u = i[c];
    if ((t === void 0 && (t = u.array.constructor), t !== u.array.constructor))
      return (
        console.error(
          "THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes.",
        ),
        null
      );
    if ((e === void 0 && (e = u.itemSize), e !== u.itemSize))
      return (
        console.error(
          "THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes.",
        ),
        null
      );
    if ((n === void 0 && (n = u.normalized), n !== u.normalized))
      return (
        console.error(
          "THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes.",
        ),
        null
      );
    if ((o === -1 && (o = u.gpuType), o !== u.gpuType))
      return (
        console.error(
          "THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes.",
        ),
        null
      );
    s += u.count * e;
  }
  let a = new t(s),
    r = new THREE.BufferAttribute(a, e, n),
    l = 0;
  for (let c = 0; c < i.length; ++c) {
    let u = i[c];
    if (u.isInterleavedBufferAttribute) {
      let f = l / e;
      for (let h = 0, d = u.count; h < d; h++)
        for (let p = 0; p < e; p++) {
          let x = u.getComponent(h, p);
          r.setComponent(h + f, p, x);
        }
    } else a.set(u.array, l);
    l += u.count * e;
  }
  return (o !== void 0 && (r.gpuType = o), r);
}
var f0 = 1.75,
  mc = {
    B: [1.04, 0.47, 0],
    S: [-1.04, 0.47, 0],
    K1: [0.5, -0.26, 0],
    K2: [-0.5, -0.26, 0],
    Mp: [0, -0.29, 0.17],
    Mn: [0, -0.29, -0.17],
    Rp: [0, 0.27, 0.42],
    Rn: [0, 0.27, -0.42],
    A: [0, 1.02, 0],
    E1: [0.52, 0.2, 0],
    E2: [-0.52, 0.2, 0],
    Gp: [0, 0.02, 0.2],
    Gn: [0, 0.02, -0.2],
  },
  Fy = [
    ["B", "K1", "Rp", 0, [0, 0], [0.25, 0.5], [0.5, 0]],
    ["K1", "Mp", "Rp", 0, [0.25, 0.5], [0.5, 0.55], [0.5, 0]],
    ["Mp", "K2", "Rp", 0, [0.5, 0.55], [0.75, 0.5], [0.5, 0]],
    ["K2", "S", "Rp", 0, [0.75, 0.5], [1, 0], [0.5, 0]],
    ["B", "Rn", "K1", 0, [1, 1], [0.5, 1], [0.75, 0.5]],
    ["K1", "Rn", "Mn", 0, [0.75, 0.5], [0.5, 1], [0.5, 0.45]],
    ["Mn", "Rn", "K2", 0, [0.5, 0.45], [0.5, 1], [0.25, 0.5]],
    ["K2", "Rn", "S", 0, [0.25, 0.5], [0.5, 1], [0, 1]],
    ["K1", "Mn", "Mp", 2, [0.2, 0.2], [0.3, 0.4], [0.4, 0.2]],
    ["K2", "Mp", "Mn", 2, [0.2, 0.2], [0.3, 0.4], [0.4, 0.2]],
    ["A", "E1", "Gp", 1, [0.5, 1], [0.98, 0.06], [0.5, 0.02]],
    ["A", "Gp", "E2", 1, [0.5, 1], [0.5, 0.02], [0.02, 0.06]],
    ["A", "Gn", "E1", 1, [0.5, 1], [0.5, 0.02], [0.98, 0.06]],
    ["A", "E2", "Gn", 1, [0.5, 1], [0.02, 0.06], [0.5, 0.02]],
    ["E1", "B", "Rp", 3, [0.3, 0.3], [0.5, 0.5], [0.5, 0.2]],
    ["E2", "Rp", "S", 3, [0.3, 0.3], [0.5, 0.5], [0.5, 0.2]],
  ],
  ky = Fy.slice(0, 14).map((i) => [mc[i[0]], mc[i[1]], mc[i[2]]]);
function Dy(i = 7) {
  let t = [],
    e = [],
    n = [],
    o = [],
    s = [],
    a = new THREE.Vector3(),
    r = new THREE.Vector3();
  Fy.slice(0, 14).forEach((c, u) => {
    let f = new THREE.Vector3(...mc[c[0]]),
      h = new THREE.Vector3(...mc[c[1]]),
      d = new THREE.Vector3(...mc[c[2]]);
    r.copy(h).sub(f).cross(new THREE.Vector3().copy(d).sub(f)).normalize();
    let p = c[3],
      x = p === 1 ? 0.1 : p === 0 ? -0.06 : 0,
      v = u * 1.7,
      m = (y, S, M) => {
        let w = new THREE.Vector3().addScaledVector(f, y).addScaledVector(h, S).addScaledVector(d, M),
          E = y * S * M * 27,
          T = Math.sin(y * 5 + v) * Math.cos(S * 7 - v) * 0.012 * Math.min(1, E * 2);
        return w.addScaledVector(r, x * E * 0.55 + T);
      },
      g = (y, S) => {
        let M = y / i,
          w = S / i;
        return [M, w, 1 - M - w];
      },
      b = (y) => {
        let M = m(...y),
          w = m(y[0] + 0.004, y[1] - 0.004, y[2]),
          E = m(y[0], y[1] + 0.004, y[2] - 0.004),
          T = w.sub(M).cross(E.sub(M)).normalize();
        (T.dot(r) < 0 && T.negate(), t.push(M.x, M.y, M.z), e.push(T.x, T.y, T.z));
        let [_, R, L] = y;
        (n.push(c[4][0] * _ + c[5][0] * R + c[6][0] * L, c[4][1] * _ + c[5][1] * R + c[6][1] * L),
          o.push(_, R, L),
          s.push(p, u));
      };
    for (let y = 0; y < i; y++)
      for (let S = 0; S < i - y; S++)
        (b(g(y, S)),
          b(g(y + 1, S)),
          b(g(y, S + 1)),
          y + S < i - 1 && (b(g(y + 1, S)), b(g(y + 1, S + 1)), b(g(y, S + 1))));
  });
  let l = new THREE.BufferGeometry();
  (l.setAttribute("position", new THREE.Float32BufferAttribute(t, 3)),
    l.setAttribute("normal", new THREE.Float32BufferAttribute(e, 3)));
  for (let c = 0; c < n.length / 2; c++) {
    let u = t[c * 3],
      f = t[c * 3 + 1],
      h = t[c * 3 + 2] < 0 ? -1 : 1;
    s[c * 2] === 1
      ? ((n[c * 2] = 0.5 + u * 0.62 * h), (n[c * 2 + 1] = 0.02 + f * 0.9))
      : ((n[c * 2] = 0.5 - u * 0.46 * h), (n[c * 2 + 1] = 0.62 - f * 0.95));
  }
  return (
    l.setAttribute("uv", new THREE.Float32BufferAttribute(n, 2)),
    l.setAttribute("aB", new THREE.Float32BufferAttribute(o, 3)),
    l.setAttribute("aK", new THREE.Float32BufferAttribute(s, 2)),
    l
  );
}
function Uy(i, t) {
  let e = i * 0.34,
    n = (i + t * 2 - 2 * e) * 0.5,
    o = [];
  class s extends THREE.Curve {
    getPoint(c, u = new THREE.Vector3()) {
      let f = 2 * Math.PI * e + 4 * n,
        h = (((c % 1) + 1) % 1) * f;
      if (h < 2 * n) return u.set(-n + h, -e, 0);
      if (((h -= 2 * n), h < Math.PI * e)) {
        let p = -Math.PI / 2 + h / e;
        return u.set(n + Math.cos(p) * e, Math.sin(p) * e, 0);
      }
      if (((h -= Math.PI * e), h < 2 * n)) return u.set(n - h, e, 0);
      h -= 2 * n;
      let d = Math.PI / 2 + h / e;
      return u.set(-n + Math.cos(d) * e, Math.sin(d) * e, 0);
    }
  }
  o.push(new THREE.TubeGeometry(new s(), 44, t, 10, !0));
  let a = new THREE.CylinderGeometry(t * 0.72, t * 0.72, e * 2, 8);
  return (o.push(a), Qf(o.map((l) => l.toNonIndexed())));
}
function Hy() {
  let i = [],
    t = (l, c) => {
      let u = l.index ? l.toNonIndexed() : l;
      (u.deleteAttribute("uv"), c && u.applyMatrix4(c), i.push(u));
    },
    e = new THREE.Matrix4();
  (t(new THREE.CylinderGeometry(0.075, 0.125, 2.1, 14, 6), e.clone().makeTranslation(0, 1.05, 0)),
    t(new THREE.TorusGeometry(0.17, 0.042, 10, 28), e.clone().makeTranslation(0, 2.26, 0)),
    t(new THREE.SphereGeometry(0.115, 12, 8), e.clone().makeTranslation(0, 2.07, 0)));
  let n = new THREE.CylinderGeometry(0.05, 0.085, 0.92, 12, 4),
    o = n.clone();
  (t(
    n,
    e
      .clone()
      .makeRotationX(Math.PI / 2)
      .premultiply(e.clone().makeTranslation(0, 1.86, 0.48)),
  ),
    t(
      o,
      e
        .clone()
        .makeRotationX(-Math.PI / 2)
        .premultiply(e.clone().makeTranslation(0, 1.86, -0.48)),
    ));
  for (let l of [-0.98, 0.98])
    t(new THREE.SphereGeometry(0.085, 12, 8), e.clone().makeTranslation(0, 1.86, l));
  class s extends THREE.Curve {
    getPoint(c, u = new THREE.Vector3()) {
      let f = K(-0.98, 0.98, c),
        h = 1.12;
      return u.set(Math.sin(f) * h, 1.14 - Math.cos(f) * h, 0);
    }
  }
  let a = new THREE.TubeGeometry(new s(), 40, 0.115, 12, !1);
  {
    let l = a.attributes.position,
      c = new THREE.Vector3(),
      u = new s();
    for (let f = 0; f < l.count; f++) {
      let h = Math.floor(f / 13) / 40;
      u.getPoint(h, c);
      let d = K(1.2, 0.42, Math.abs(h - 0.5) * 2);
      l.setXYZ(f, c.x + (l.getX(f) - c.x) * d, c.y + (l.getY(f) - c.y) * d, c.z + (l.getZ(f) - c.z) * d);
    }
    a.computeVertexNormals();
  }
  (t(a), t(new THREE.SphereGeometry(0.17, 14, 10), e.clone().makeTranslation(0, 0.03, 0)));
  for (let l of [-1, 1]) {
    let c = new THREE.Shape();
    (c.moveTo(0, 0.42),
      c.quadraticCurveTo(0.3, 0.1, 0.25, -0.24),
      c.lineTo(0, -0.12),
      c.lineTo(-0.25, -0.24),
      c.quadraticCurveTo(-0.3, 0.1, 0, 0.42));
    let u = new THREE.ExtrudeGeometry(c, {
      depth: 0.05,
      bevelEnabled: !0,
      bevelSize: 0.014,
      bevelThickness: 0.014,
      bevelSegments: 2,
      curveSegments: 10,
    });
    u.translate(0, 0, -0.02);
    let f = e.clone().makeRotationY(Math.PI / 2);
    (f.premultiply(e.clone().makeRotationZ(l * -0.62)),
      f.premultiply(e.clone().makeTranslation(l * 0.83, 0.5, 0)),
      t(u, f));
  }
  let r = Qf(i);
  return (
    r.computeVertexNormals(),
    r.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(r.attributes.position.count * 2), 2)),
    r
  );
}
function yv(i) {
  let t = new THREE.IcosahedronGeometry(1, 4),
    e = t.attributes.position,
    n = new THREE.Vector3(),
    o = ze(i),
    s = Array.from({ length: 9 }, () => new THREE.Vector3(o() - 0.5, o() - 0.5, o() - 0.5).normalize()),
    a = s.map(() => K(0.55, 0.95, o()));
  for (let r = 0; r < e.count; r++) {
    n.fromBufferAttribute(e, r).normalize();
    let l = 1;
    (s.forEach((c, u) => {
      let f = n.dot(c);
      f > 0 && (l = Math.min(l, a[u] / f));
    }),
      (l *= 1 + 0.04 * Math.sin(n.x * 9 + n.y * 7) * Math.sin(n.z * 8)),
      e.setXYZ(r, n.x * l, n.y * l * 0.7, n.z * l));
  }
  return (t.computeVertexNormals(), t);
}
function By(i = 10) {
  let t = new THREE.PlaneGeometry(1, 1, 2, i);
  return (t.translate(0, 0.5, 0), t);
}
function Oy() {
  let i = [],
    t = [],
    e = [],
    s = (c) => (c < 0.78 ? 0.17 * Math.pow(Math.sin(Math.PI * Math.pow(c / 0.8, 0.72)), 0.8) + 0.012 : 0.02),
    a = (c, u) => {
      let f = (c / 10) * 0.8,
        h = (u / 8) * Ve,
        d = s(f);
      return [0.5 - f, Math.sin(h) * d, Math.cos(h) * d * 0.42];
    },
    r = (c, u, f) => {
      let h = new THREE.Vector3(...c),
        d = new THREE.Vector3(...u),
        p = new THREE.Vector3(...f),
        x = d.clone().sub(h).cross(p.clone().sub(h)).normalize();
      for (let v of [c, u, f]) (i.push(...v), t.push(x.x, x.y, x.z), e.push(v[0] + 0.5, v[1]));
    };
  for (let c = 0; c < 10; c++)
    for (let u = 0; u < 8; u++) {
      let f = a(c, u),
        h = a(c + 1, u),
        d = a(c + 1, u + 1),
        p = a(c, u + 1);
      (r(f, h, d), r(f, d, p));
    }
  (r([-0.28, 0, 0], [-0.5, 0.15, 0], [-0.43, 0, 0]),
    r([-0.28, 0, 0], [-0.43, 0, 0], [-0.5, -0.15, 0]),
    r([0.12, 0.14, 0], [-0.1, 0.22, 0], [-0.14, 0.1, 0]));
  let l = new THREE.BufferGeometry();
  return (
    l.setAttribute("position", new THREE.Float32BufferAttribute(i, 3)),
    l.setAttribute("normal", new THREE.Float32BufferAttribute(t, 3)),
    l.setAttribute("uv", new THREE.Float32BufferAttribute(e, 2)),
    l
  );
}
var PA = `precision highp float; precision highp int;
in vec3 position,normal; in vec2 uv;
#ifdef INST
in mat4 instanceMatrix; in vec4 aS;
#endif
#if KIND==0
in vec3 aB; in vec2 aK; out vec3 vB; flat out vec2 vK; out vec3 vL;
#endif
uniform mat4 modelMatrix,viewMatrix,projectionMatrix; uniform float uT,uFlut,uTen,uSL; uniform vec3 uFishC; out vec3 vP,vN; out vec2 vUv; out vec3 vO;
void main(){ vec3 p=position,n=normal; vUv=uv; vO=position; mat4 M=modelMatrix;
#ifdef INST
 M=M*instanceMatrix;
#endif
#if KIND==0
 vB=aB; vK=aK; vL=position; float up=smoothstep(.2,1.04,p.y); p.z+=up*up*(sin(uT*2.3+p.x*2.)*.018+sin(uT*5.1+p.y*6.)*.008)*uFlut; float bw=smoothstep(.45,1.04,p.x); p.y-=bw*bw*.10*uTen; p.z+=bw*uTen*sin(p.y*16.+uT*9.)*.012; p.z*=1.-bw*.25*uTen;
#endif
#if KIND==3
 { float y=p.y; float ph=aS.x*6.28; float w=sin(uT*.9+ph+instanceMatrix[3].x*.6)*.16+sin(uT*.37+ph*2.)*.14+.10; p.x*=(1.-y*.85)*(.6+.4*sin(y*9.+ph)); p.x+=y*y*w*aS.y; p.z+=y*y*sin(uT*.7+ph*1.7)*.16*aS.y+.05*sin(y*8.+ph); n=vec3(0.,0.,1.); }
#endif
#if KIND==4
 { float a=uT*(.10+.012*aS.w)+aS.x*.55; vec3 c=uFishC+vec3(cos(a)*(2.6+aS.y*.8),(aS.z-.5)*1.5+sin(a*1.7+aS.x*9.)*.35,sin(a)*(1.6+aS.y*.6)); c.y=min(c.y,uSL-.75-.3*aS.z); vec3 d=normalize(vec3(-sin(a)*2.6,.35*1.7*cos(a*1.7+aS.x*9.)*.4,cos(a)*1.9)); float sw=sin(uT*(7.+aS.w*3.)+aS.x*40.-p.x*5.)*.07*(.6-p.x); p.z+=sw; vec3 r=normalize(cross(vec3(0,1,0),d)),u=cross(d,r); float sz=.17+.14*aS.w; vec3 q=c+(d*p.x+u*p.y+r*p.z)*sz; vP=q; vN=normalize(d*n.x+u*n.y+r*n.z); gl_Position=projectionMatrix*viewMatrix*vec4(q,1.); return; }
#endif
 vec4 w=M*vec4(p,1.); vP=w.xyz; vN=normalize(mat3(M)*n); gl_Position=projectionMatrix*viewMatrix*w; }`,
  LA =
    `precision highp float; precision highp int; precision highp sampler2D;
layout(location=0) out vec4 o0; layout(location=1) out vec4 o1; in vec3 vP,vN,vO; in vec2 vUv; uniform vec3 uCam; uniform float uSoak,uFlut,uSwamp;
#if KIND==0
in vec3 vB; flat in vec2 vK; in vec3 vL; uniform sampler2D tInk,tPrev; uniform float uPrev;
#endif
` +
    pc +
    u0 +
    `
float sheets(vec3 ro,vec3 rd){ float c=0.; for(int i=0;i<14;i++){ vec3 a=uTri[i*3],e1=uTri[i*3+1]-a,e2=uTri[i*3+2]-a,p=cross(rd,e2); float det=dot(e1,p); if(abs(det)<1e-6) continue; float inv=1./det; vec3 tv=ro-a; float u=dot(tv,p)*inv; if(u<0.||u>1.) continue; vec3 q=cross(tv,e1); float v=dot(rd,q)*inv; if(v<0.||u+v>1.) continue; float t=dot(e2,q)*inv; if(t>.06) c+=smoothstep(.06,.16,t); } return c; }
void main(){ vec3 V=normalize(uCam-vP); vec3 N=normalize(vN); bool face=dot(N,V)>0.; if(!face) N=-N; float sea=H(vP.xz), dep=sea-vP.y; float under=smoothstep(-.01,.02,dep); vec3 col;
 vec3 ab=exp(-vec3(.34,.15,.14)*max(dep,0.)*1.1); float cau=dep>0.?caustic(vP,dep):1.; vec3 sunW=vec3(.85,1.0,.82)*ab*mix(.75,1.4,uOpen); vec3 ambW=mix(vec3(.005,.026,.030),vec3(.040,.130,.135),N.y*.5+.5)*exp(-max(dep,0.)*vec3(.22,.10,.09));
 vec3 ambA=mix(vec3(.075,.095,.105),mix(vec3(.19,.235,.285),vec3(.17,.20,.25),uOpen),N.y*.5+.5);
#if KIND==0
 // paper (the inside of the hull stays dry until it is swamped)
 { bool ins=vK.x<.5?face:(vK.x>1.5?V.y>0.:true); if(ins) under*=clamp(uSwamp*2.5,0.,1.); }
 float fib=textureLod(tN,vUv*vec2(3.1,2.3),0.).z*.5+textureLod(tN,vUv*9.,0.).z*.5; vec3 paper=vec3(.885,.88,.862)*(.95+.08*fib);
 vec2 iu=vUv; float ink=texture(tInk,iu).r; paper*=mix(vec3(1.),vec3(.70,.75,.84),ink*(vK.x>.5&&vK.x<1.5?.85:.22));
 if(uPrev>.001){ vec3 pv=toLin(texture(tPrev,vec2(iu.x,iu.y)).rgb); paper=mix(paper,pv*1.15,uPrev); }
 // creases: along every face edge the fibre is broken and bright on the fold, darker beside it
 vec3 db=fwidth(vB); vec3 e3=vB/max(db,1e-5); float e=min(vB.x,min(vB.y,vB.z)); float eo=min(e3.x,min(e3.y,e3.z)); float cr=1.-smoothstep(.0,.030,e); paper*=1.-.11*cr; float line=1.-smoothstep(.6,1.7,eo);
 float wl=dep+uSoak*(.55+.9*textureLod(tN,vP.xz*.21+vP.y*.17,0.).x)+(textureLod(tN,vUv*2.3,0.).x-.5)*.14; float wet=smoothstep(-.12,.03,wl); if((vK.x<.5?face:vK.x<1.5)&&uSwamp<.4) wet*=.35;
 paper=mix(paper,paper*vec3(.56,.60,.62),wet*.82);
 float T=mix(.34,.50,wet); float sh=sheets(vP,uSun); if(vK.x<.5) sh=min(sh,1.); float through=pow(.70,sh);
 float nl=dot(N,uSun); vec3 sunA=uSunC*through; vec3 airc=paper*(sunA*max(nl,0.)*.85+sunA*max(-nl,0.)*T*mix(vec3(.80,.81,.80),vec3(1.06,.85,.62),uOpen)*1.25);
 // ambient with the folds closing it off
 float cav=vK.x>.5&&vK.x<1.5?smoothstep(-.05,.42,vL.y):mix(.62,1.,smoothstep(-.3,.25,vL.y)); airc+=paper*ambA*cav; { vec3 kd=normalize(vec3(-.55,.55,.62)); airc+=paper*vec3(.33,.37,.42)*pow(max(dot(N,kd)*.6+.4,0.),2.2)*cav*mix(1.,.55,uOpen); } airc+=paper*vec3(.030,.052,.050)*(1.-N.y)*.8; airc+=line*vec3(.10)*dot(airc,vec3(.33))*2.;
 float gl=wet*pow(max(dot(reflect(-V,N),vec3(0.,.8,.0)+uSun*.6),0.),10.)*.12; airc+=gl*vec3(.8,.85,.9);
 float nw=dot(N,uSunW), shw=pow(.5,sheets(vP,uSunW)); vec3 wc=paper*1.1*(sunW*shw*(max(nw,0.)*.75+max(-nw,0.)*.55+.12)*mix(.65,cau,.72)+ambW*1.35);
 col=mix(airc,wc,under);
#elif KIND==1
 float n1=textureLod(tN,vO.xy*1.1+vO.z*.7,1.).x, n2=textureLod(tN,vO.zy*4.3+vO.x*2.,0.).x; float rust=smoothstep(.42,.62,n1*.6+n2*.45); vec3 alb=mix(vec3(.030,.032,.034),vec3(.085,.040,.022),rust); alb=mix(alb,vec3(.10,.115,.08),smoothstep(.45,.75,n2)*.4); vec3 bn=normalize(N+(vec3(n2,n1,textureLod(tN,vO.xz*5.,0.).x)-.5)*.55);
 float nw=max(dot(bn,uSunW),0.); vec3 hv=normalize(uSunW+V); float sp=pow(max(dot(bn,hv),0.),28.)*mix(.9,.25,rust); float fr=pow(1.-max(dot(bn,V),0.),4.);
 vec3 wc=alb*(sunW*nw*mix(.5,cau,.8)*1.5+ambW*.9)+sunW*sp*cau*.40+fr*waterFog(reflect(-V,bn),dep)*.5; float nl=max(dot(bn,uSun),0.); vec3 ha=normalize(uSun+V); vec3 ac=alb*(uSunC*nl+ambA)+uSunC*pow(max(dot(bn,ha),0.),60.)*.18+fr*ambA*1.3+ambA*.045; col=mix(ac,wc,under); float ao=smoothstep(-.05,.35,vP.y); col*=mix(.35,1.,ao);
#elif KIND==2
 float n1=textureLod(tN,vO.xz*.7+vO.y*.4,0.).x,n2=textureLod(tN,vO.xy*2.1,0.).x; vec3 bn=normalize(N+(vec3(n2,n1,n2*n1*2.)-.5)*.8); vec3 alb=mix(vec3(.055,.060,.052),vec3(.12,.14,.085),n1*smoothstep(.0,.8,N.y)); col=alb*(sunW*max(dot(bn,uSunW),0.)*mix(.4,cau,.85)*1.5+ambW*1.9)*mix(.4,1.,smoothstep(0.,.3,vP.y));
#elif KIND==3
 vec3 alb=mix(vec3(.020,.050,.018),vec3(.10,.15,.035),vO.y); float tr=.55+.45*abs(dot(N,uSunW)); col=alb*(sunW*tr*mix(.5,cau,.7)*1.9+ambW*2.2);
#elif KIND==4
 float b=smoothstep(-.35,.5,N.y); vec3 alb=mix(vec3(.55,.60,.60),vec3(.045,.085,.095),b); float sp=pow(max(dot(normalize(uSunW+V),N),0.),24.); col=alb*(sunW*max(dot(N,uSunW),0.)*cau*1.1+ambW*1.8)+sunW*sp*.9*cau;
#endif
 o0=vec4(min(max(col,0.),vec3(60.)),1.); o1=vec4(length(uCam-vP),0.,0.,1.); }`;
function Tr(i, t, e = !1) {
  return new THREE.RawShaderMaterial({
    vertexShader: PA,
    fragmentShader: LA,
    glslVersion: THREE.GLSL3,
    uniforms: t,
    defines: e ? { KIND: i, INST: 1 } : { KIND: i },
    side: THREE.DoubleSide,
  });
}
function Vy() {
  let i = document.createElement("canvas");
  ((i.width = 1024), (i.height = 576));
  let t = i.getContext("2d");
  ((t.fillStyle = "#000"),
    t.fillRect(0, 0, 1024, 576),
    (t.strokeStyle = t.fillStyle = "#fff"),
    (t.lineWidth = 5),
    t.beginPath(),
    t.moveTo(150, 70),
    t.lineTo(150, 490),
    t.lineTo(900, 490),
    t.stroke(),
    (t.globalAlpha = 0.75),
    [38, 62, 96, 140, 196, 270, 360].forEach((e, n) => t.fillRect(200 + n * 98, 487 - e, 56, e)),
    (t.globalAlpha = 1),
    (t.lineWidth = 7),
    t.beginPath());
  for (let e = 0; e <= 60; e++) {
    let n = 170 + e * 11.8,
      o = 470 - 30 * Math.exp((e / 60) * 2.55);
    e ? t.lineTo(n, o) : t.moveTo(n, o);
  }
  (t.stroke(), (t.globalAlpha = 0.35), (t.lineWidth = 2));
  for (let e = 1; e < 5; e++)
    (t.beginPath(), t.moveTo(150, 490 - e * 90), t.lineTo(900, 490 - e * 90), t.stroke());
  return i;
}
var Gy = new THREE.PlaneGeometry(1, 1);
function zA(i, t) {
  let e = new THREE.InstancedBufferGeometry();
  ((e.index = Gy.index), e.setAttribute("position", Gy.attributes.position));
  let n = ze(t),
    o = new Float32Array(i * 4),
    s = new Float32Array(i * 4);
  for (let a = 0; a < i * 4; a++) ((o[a] = n()), (s[a] = n()));
  return (
    e.setAttribute("aA", new THREE.InstancedBufferAttribute(o, 4)),
    e.setAttribute("aC", new THREE.InstancedBufferAttribute(s, 4)),
    (e.instanceCount = i),
    (e.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e6)),
    e
  );
}
var Xy =
    "precision highp float; in vec3 position; in vec4 aA,aC; uniform mat4 viewMatrix,projectionMatrix; uniform vec3 uCam,uP,uDir; uniform float uSea; uniform float uTau,uPow,uLoop,uKind,uT,uWide; out vec2 vQ; out float vA; out float vK; out vec2 vS;",
  th =
    Xy +
    `
void main(){ float kind=step(aC.w,.07)*uKind; float T=1.15+aC.x*.9; float tau=uLoop>.5?mod(uT*(.7+.3*aC.y)+aA.w*T,T):uTau-aA.w*.16; if(tau<=0.||tau>T*1.5){ gl_Position=vec4(2.,2.,2.,1.); return; }
 float jet=floor(aA.x*23.), jh=fract(sin(jet*91.7+uWide*3.)*437.5); float an=(jet+(aC.y-.5)*(.9+kind))/23.*6.2831853, up=.22+.78*sqrt(aA.y); float js=.45+.75*jh; vec3 v=vec3(cos(an)*(.45+.95*jh)*uWide,1.0+3.4*js*(.5+.5*aA.z),sin(an)*(.45+.95*jh)*uWide*.75)*uPow*up+(vec3(aC.x,aC.z,aA.z)-.5)*.5*uPow+uDir*(.4+aC.z); float dr=1.1+kind*1.6; vec3 p0=uP+vec3(cos(an),0.,sin(an)*.5)*(.15+.5*aC.y)*min(uWide,1.); float ex=(1.-exp(-dr*tau))/dr; vec3 p=p0+v*ex+vec3(0.,-1.,0.)*(3.6*(1.-kind*.75))*tau*tau; vec3 vel=v*exp(-dr*tau)-vec3(0.,7.2*(1.-kind*.75),0.)*tau;
 vec4 c=viewMatrix*vec4(p,1.); vec3 vv=mat3(viewMatrix)*vel; float sp=length(vv.xy); vec2 d=sp>1e-3?vv.xy/sp:vec2(0,1); float r=kind>.5?(.12+.42*aC.z)*(1.+tau*1.5):(.003+.015*aC.z*aC.z*aC.z)*(1.+uPow*.18); float len=kind>.5?r:r+min(sp*.011,.12); vec2 q=position.xy*2.; c.xy+=(d*q.y*len+vec2(d.y,-d.x)*q.x*r); vQ=q; vK=kind; vS=aC.xy; float f=tau/T; vA=smoothstep(0.,.05,tau)*smoothstep(1.25,.45,f)*(kind>.5?smoothstep(uSea-.1,uSea+.7,p.y):smoothstep(uSea-.12,uSea+.03,p.y))*(kind>.5?.030:1.); gl_Position=projectionMatrix*c; }`,
  eh =
    "precision highp float; in vec2 vQ; in float vA; in float vK; in vec2 vS; out vec4 o; uniform sampler2D tN; uniform vec3 uCol,uGold; uniform float uGain; void main(){ float r=length(vQ); if(r>1.) discard; float a=vK>.5?pow(1.-r,1.4)*smoothstep(.40,.72,texture(tN,vQ*.05+vS*7.).x)*2.2:smoothstep(1.,.35,r); vec3 c=mix(uCol,uGold,vK>.5?.45:.35+.5*smoothstep(.2,-.8,vQ.y+vQ.x)); a*=vA*uGain; a*=vK>.5?1.:.75; o=vec4(c*a,a*.7); }",
  qy =
    Xy +
    `
void main(){ float T=1.6+aC.x*1.8; float tau=uLoop>.5?mod(uT*.6+aA.w*T,T):uTau-aA.w*.5; if(tau<=0.||tau>T){ gl_Position=vec4(2.,2.,2.,1.); return; } float an=aA.x*6.2831853; vec3 v=vec3(cos(an)*aA.z,(aA.y-.35)*1.8,sin(an)*aA.z)*uPow; vec3 p=uP+(aC.xyz-.5)*vec3(1.9,1.2,.8)*uPow*.34+uDir*aC.y*1.2+v*(1.-exp(-2.2*tau))/2.2+vec3(sin(uT*5.+aC.z*40.)*.04,tau*(.35+.7*aC.z),0.); vec4 c=viewMatrix*vec4(p,1.); float r=.010+.045*aC.z*aC.z*aC.z; c.xy+=position.xy*2.*r; vQ=position.xy*2.; vK=aC.z; vA=smoothstep(0.,.08,tau)*smoothstep(T,T*.7,tau)*(p.y>uWide?0.:1.); gl_Position=projectionMatrix*c; }`,
  Wy =
    "precision highp float; in vec2 vQ; in float vA; in float vK; out vec4 o; uniform vec3 uCol,uGold; uniform float uGain; void main(){ float r=length(vQ); if(r>1.) discard; float ring=smoothstep(.45,.95,r)*smoothstep(1.,.93,r); float hi=smoothstep(.35,.0,length(vQ-vec2(-.35,.45))); float a=(ring*.7+hi+.08)*vA*uGain; o=vec4(uCol*a,a*.3); }",
  IA =
    "precision highp float; in vec3 position; in vec4 aA,aC; uniform mat4 viewMatrix,projectionMatrix; uniform vec3 uCam; uniform float uT,uSL; out vec2 vQ; out float vA; void main(){ vec3 B=vec3(11.,7.5,11.); vec3 p=(aA.xyz)*B; p+=vec3(sin(uT*.21+aA.w*30.)*.4+uT*.10,-uT*.045+sin(uT*.3+aC.x*20.)*.2,cos(uT*.17+aC.y*30.)*.4); vec3 c0=uCam+vec3(0.,-1.2,-5.4); p=mod(p-c0+B*.5,B)+c0-B*.5; vec4 c=viewMatrix*vec4(p,1.); float d=-c.z; float r=(.0035+.011*aC.z*aC.z*aC.z)*(1.+.7*smoothstep(2.2,.6,d)); c.xy+=position.xy*2.*r; vQ=position.xy*2.; vA=smoothstep(.5,1.5,d)*exp(-d*.20)*step(p.y,uSL-.15)*step(.02,p.y)*(.25+.75*aC.w); gl_Position=projectionMatrix*c; }",
  NA =
    "precision highp float; in vec2 vQ; in float vA; out vec4 o; void main(){ float r=length(vQ); float a=smoothstep(1.,.0,r); o=vec4(vec3(.42,.72,.62)*a*a*vA,0.); }";
function Yy(i) {
  let t = new THREE.Scene(),
    e = {},
    n = (o, s, a, r, l, c = {}) => {
      let u = new THREE.RawShaderMaterial({
          vertexShader: o,
          fragmentShader: s,
          glslVersion: THREE.GLSL3,
          transparent: !0,
          depthTest: !1,
          depthWrite: !1,
          blending: THREE.CustomBlending,
          blendSrc: l ? THREE.DstAlphaFactor : THREE.OneMinusDstAlphaFactor,
          blendDst: l ? THREE.OneFactor : THREE.OneMinusSrcAlphaFactor,
          blendSrcAlpha: THREE.ZeroFactor,
          blendDstAlpha: THREE.OneFactor,
          uniforms: {
            uCam: i.uCam,
            tN: i.tN,
            uT: i.uT,
            uSL: i.uSL,
            uP: { value: new THREE.Vector3() },
            uDir: { value: new THREE.Vector3() },
            uTau: { value: -1 },
            uSea: { value: 0 },
            uPow: { value: 1 },
            uLoop: { value: 0 },
            uKind: { value: 1 },
            uWide: { value: 1 },
            uGain: { value: 1 },
            uCol: { value: new THREE.Vector3(0.42, 0.48, 0.52) },
            uGold: { value: new THREE.Vector3(1.7, 1.05, 0.52) },
            ...c,
          },
        }),
        f = new THREE.Mesh(zA(a, r), u);
      return ((f.frustumCulled = !1), t.add(f), { mesh: f, u: u.uniforms });
    };
  return (
    (e.land = n(th, eh, 900, 2, !1)),
    (e.breach = n(th, eh, 3600, 3, !1)),
    (e.fall = n(th, eh, 1500, 4, !1)),
    (e.bow = n(th, eh, 900, 5, !1)),
    (e.wash = n(th, eh, 600, 6, !1)),
    (e.bub = n(qy, Wy, 700, 7, !0, { uCol: { value: new THREE.Vector3(0.5, 0.85, 0.78) } })),
    (e.leak = n(qy, Wy, 160, 8, !0, { uCol: { value: new THREE.Vector3(0.45, 0.8, 0.72) } })),
    (e.snow = n(IA, NA, 900, 9, !0)),
    (e.bow.u.uLoop.value = 1),
    (e.wash.u.uLoop.value = 1),
    (e.leak.u.uLoop.value = 1),
    { scene: t, ...e }
  );
}
var nh = 4.15,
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
      let st = Yy(v),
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

export { Ky, Qf };
