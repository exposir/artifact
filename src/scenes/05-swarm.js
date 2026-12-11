import * as THREE from "three";
import { Ct, K, bt, kt, ze } from "../engine/math.js";
import { Fe } from "../engine/gfx.js";
import { Ln } from "../engine/fonts.js";

var HA = 2.3,
  BA = 3.2,
  OA = 12e3,
  i5 = 12288,
  g0 = Math.sin,
  o5 = (i, t) => [
    14 * g0(t * 0.0113 + 0.6) + 22 * g0(t * 0.0041 + i * 0.0017 + 2),
    10 * g0(i * 0.0127 + 1.3) + 18 * g0(i * 0.0047 - t * 0.0023),
  ],
  oh = o5(0, 0),
  Ev = (i, t) => {
    let e = o5(i, t);
    return [i + e[0] - oh[0], t + e[1] - oh[1]];
  },
  VA = -150,
  sh = (() => {
    let [i, t] = Ev(0, VA);
    return new THREE.Vector3(i, 12.5, t);
  })(),
  Ei = `
#define PX ${HA.toFixed(3)}
#define PZ ${BA.toFixed(3)}
#define PLANET ${OA.toFixed(1)}
#define MAPS ${i5.toFixed(1)}
uniform sampler2D uMap, uNoise; uniform vec3 uCam; uniform float uT, uOn, uOnBand, uDawn; uniform vec4 uFog; uniform vec4 uLamp, uCore; uniform float uHigh;
float h12(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
vec4 h42(vec2 p){vec4 p4=fract(vec4(p.xyxy)*vec4(.1031,.1030,.0973,.1099));p4+=dot(p4,p4.wzxy+33.33);return fract((p4.xxyz+p4.yzzw)*p4.zywx);}
vec2 warpD(vec2 p){ return vec2(14.*sin(p.y*.0113+.6)+22.*sin(p.y*.0041+p.x*.0017+2.)-(${oh[0].toFixed(6)}), 10.*sin(p.x*.0127+1.3)+18.*sin(p.x*.0047-p.y*.0023)-(${oh[1].toFixed(6)})); }
vec2 unwarp(vec2 w){ vec2 l=w-warpD(w); l=w-warpD(l); l=w-warpD(l); return w-warpD(l); }
vec4 mapAt(vec2 p,float lod){ return textureLod(uMap,p/MAPS+.5,lod); }
float drop(vec2 p){ vec2 d=p-uCam.xz; return dot(d,d)/(2.*PLANET); }
// attention: sharp fronts that decay behind them, bent by noise, at three scales. ~0..1.6
float attention(vec2 p){
  float n=textureLod(uNoise,p*.00021+.13,0.).r, m=textureLod(uNoise,p*.0011+vec2(.5,.2),0.).g, q=textureLod(uNoise,p*.0052,0.).b;
  float a=fract(uT*.085-dot(p,vec2(.00032,-.00051))-n*1.5), b=fract(uT*.16+dot(p,vec2(.0023,.0031))+m*1.7), c=fract(uT*.34-dot(p,vec2(-.011,.017))+q*1.3);
  return smoothstep(0.,.035,a)*exp(-a*4.6)*(1.+2.0*uHigh)+smoothstep(0.,.05,b)*exp(-b*4.8)*.95+smoothstep(0.,.12,c)*exp(-c*3.4)*.30;
}
float onAt(vec2 w,float jit){ float d=length(w*vec2(1.,w.y<0.?.64:1.)); float n=textureLod(uNoise,w*.0013+.7,1.).r; d*=.72+.56*n; d+=jit*(3.+d*.13); return smoothstep(0.,1.,(uOn-d)/(2.5+d*uOnBand)); }
// how much lamplight hangs in the air over p
float glowAt(vec2 p,float lod){ vec4 m=mapAt(p,lod); return m.g*onAt(p,0.)*(.5+.75*attention(p)); }
float glow0(vec2 p,float lod){ vec4 m=mapAt(p,lod); if(m.g<.003) return 0.; return m.g*smoothstep(0.,1.,(uOn-length(p*vec2(1.,p.y<0.?.64:1.)))/(2.5+uOn*.12)); }
const vec3 PAPERLIGHT=vec3(1.,.91,.78);
float tauOf(vec3 a,vec3 b){ float H=uFog.y, d=length(b-a), dy=b.y-a.y; float ea=exp(-max(a.y,0.)/H), eb=exp(-max(b.y,0.)/H); float m=abs(dy)<.8?.5*(ea+eb):H*(ea-eb)/dy; return uFog.x*d*m; }
float pointScatter(vec3 ro,vec3 rd,float tmax,vec3 lp,float ext,out vec3 cp){ vec3 q=ro-lp; float b=dot(rd,q), c=dot(q,q); float h=sqrt(max(c-b*b,1e-3)); cp=ro-rd*min(b,0.); return (atan((tmax+b)/h)-atan(b/h))/h*exp(-h*ext); }
float wisps(vec3 p){ return textureLod(uNoise,p.xy*vec2(.05,.09)+vec2(uT*.006,-uT*.004),0.).r*textureLod(uNoise,p.zy*vec2(.06,.11)-vec2(uT*.007,uT*.003)+.4,0.).g; }
// returns colour to add and transmittance in a
vec4 fogX(vec3 b,float sky){
  vec3 a=uCam; float d=length(b-a); vec3 rd=(b-a)/d; float mist=.72+.56*textureLod(uNoise,mix(a.xz,b.xz,.6)*.0034+vec2(uT*.0035,0.),sky>.5?5.5:3.).r;
  float tau=tauOf(a,b)*mist; float T=exp(-tau);
  float g=.42*(sky>.5?glow0(b.xz,6.):glowAt(b.xz,4.5))+.36*glow0(mix(a.xz,b.xz,.55),5.)+.22*glow0(mix(a.xz,b.xz,.22),5.);
  vec3 c=vec3(.0055,.0084,.0100)*uFog.w+PAPERLIGHT*vec3(1.,.95,.9)*g*uFog.z; vec3 add=c*(1.-T);
  float e=exp(-max(min(a.y,b.y),0.)/uFog.y);
  vec3 cp; if(uLamp.w>0.){ float ps=pointScatter(a,rd,d,uLamp.xyz,.30,cp); add+=vec3(1.,.90,.74)*ps*uLamp.w*(.25+3.2*wisps(cp)); }
  if(uCore.w>0.){ float ps=pointScatter(a,rd,d,uCore.xyz,.035,cp); add+=vec3(1.,.87,.68)*ps*uCore.w*(.5+2.2*wisps(cp*.12)); }
  return vec4(add,T);
}
vec4 fogTo(vec3 b){ return fogX(b,0.); }
vec3 tintAt(vec2 p,vec4 r){ float z=textureLod(uNoise,p*.0041+.21,0.).b, y=textureLod(uNoise,p*.00043+.6,0.).r; float k=smoothstep(.36,.64,z*.45+y*.4+.15*r.x+(r.y-.5)*.16); vec3 t=mix(vec3(1.,.85,.64),vec3(.86,.955,1.),k); t=mix(t,vec3(1.,.95,.86),.30*(1.-abs(k-.5)*2.)); return fract(r.z*17.3)<.022?vec3(1.,.52,.16):t; }
struct Sheet{ vec3 p; float on,yaw,lean,lum,sun,sc; vec4 r; vec2 lat,blk; };
uniform vec3 uProb; uniform float uSun, uSunR;
bool sheetAt(ivec2 ci,out Sheet S){
  vec2 c=vec2(ci), B=vec2(14.,6.), b=floor(c/B), l=c-b*B; S.blk=b;
  if(l.x<.5||l.y<.5||abs(c.x)<3.5) return false;
  vec2 D=mod(c+vec2(42.,24.),vec2(84.,48.)); if(D.x<3.||D.y<2.) return false;
  vec4 r=h42(c+.37), rb=h42(b*1.7+19.1); S.r=r;
  vec2 lat=c*vec2(PX,PZ); float y=0., lean=.11; float yaw=rb.y<.66?0.:rb.y<.82?3.14159:(rb.z<.5?1.5708:-1.5708);
  if(rb.x<.2){ lat.y=(b.y*6.+3.)*PZ; y=(l.y-1.)*1.04; lean=0.; yaw=rb.y<.66?0.:3.14159; }
  else if(rb.x<.36){ float k=yaw>1.6?l.y-1.:5.-l.y; y=k*.75; lean=.2; if(abs(yaw-1.57)<.1||yaw<-1.) yaw=0.; }
  S.lat=lat; vec2 w=lat+warpD(lat); w+=(r.xy-.5)*vec2(.18,.3)*(rb.x<.2?0.:1.);
  vec4 m=mapAt(w,0.); if(r.z>m.g*1.12-.02) return false;
  if(length(w-uProb.xz)<25.+3.*sin(atan(w.y-uProb.z,w.x-uProb.x)*5.)) return false;
  S.on=onAt(w,r.y-.5); S.yaw=yaw+(r.x-.5)*.22; S.lean=lean+(r.w-.5)*.07;
  S.lum=(.45+.75*fract(r.w*7.31))*(.40+1.05*rb.w*rb.w)*(.6+.7*m.a); if(fract(r.x*13.7)<.035) S.lum*=.07; S.sc=1.; if(rb.x>.36&&rb.x<.44){ if(mod(l.x,4.)!=2.||mod(l.y,3.)!=1.) return false; S.sc=3.2; S.lum*=1.35; }
  S.p=vec3(w.x,max(m.r,0.)+.16+y+.05*sin(uT*.9+r.x*40.),w.y);
  float dp=length(w-uProb.xz); S.sun=uSun>0.?smoothstep(0.,1.,(uSun*(uSunR+60.)-dp)/46.)*smoothstep(uSunR,uSunR-12.,dp+ (r.y-.5)*10.):0.;
  return true;
}
`;
function s5(i) {
  let t = i.target({ w: 2048, h: 2048, mips: !0, filter: THREE.LinearFilter }),
    e = i.pass(
      Fe +
        `
  #define MAPS ${i5.toFixed(1)}
  float f3(vec2 p){float a=.5,s=0.;mat2 m=mat2(.8,.6,-.6,.8);for(int i=0;i<3;i++){s+=a*vnoise(p);p=m*p*2.03;a*=.42;}return s;}
  float ax(float z){ return 14.*sin(z*.0113+.6)+22.*sin(z*.0041+2.)-(${oh[0].toFixed(5)}); }
  void main(){ vec2 wp=(vUv-.5)*MAPS; float r=length(wp);
    vec2 q=wp+260.*(vec2(fbm(wp*.0011+7.),fbm(wp*.0011+31.))-.5)*2.;
    float rn=f3(q*.00062+3.3), rg=1.-abs(rn*2.-.88); float ridge=smoothstep(.84,1.,rg); ridge*=ridge;
    float rn2=f3(q*.0015+13.3), rg2=smoothstep(.86,1.,1.-abs(rn2*2.-.88));
    float far=smoothstep(360.,1000.,r);
    float vx=abs(wp.x-ax(wp.y))+60.*(f3(wp*.005)-.45); float valley=smoothstep(120.,420.,vx)*exp(-pow(abs(wp.y+120.)/640.,4.));
    float H=(78.*ridge+26.*rg2*rg2)*far*(.55+.9*f3(q*.003+2.))+74.*valley*valley*(.5+1.1*f3(wp*.005+5.));
    // coast: land to the north, sea to the south, bays and inland lakes
    float L=clamp((980.-wp.y)/900.,-2.,.62)+1.9*(fbm(wp*.00085+11.)-.5)+.42*(fbm(wp*.0043+4.)-.5)+1.5*exp(-r*r/(620.*620.))-1.35*exp(-pow((wp.x+1250.)/760.,2.)-pow((wp.y-640.)/520.,2.))+.55*exp(-pow((wp.x-1500.)/900.,2.)-pow((wp.y-1150.)/500.,2.));
    float land=smoothstep(-.015,.02,L); H*=smoothstep(0.,.22,L); H=max(H,0.);
    // cortex: warped voronoi, rivers on the seams, a hub in each lobe
    vec2 v=(q+ 110.*(vec2(fbm(wp*.004),fbm(wp*.004+9.))-.5))/640.; vec2 iv=floor(v), fv=v-iv; float f1=9.,f2=9.; vec2 best;
    for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ vec2 g=vec2(x,y); vec2 o2=hash22(iv+g+3.)*.8+.1; float d=length(g+o2-fv); if(d<f1){f2=f1;f1=d;best=iv+g;}else if(d<f2)f2=d; }
    float seam=(f2-f1)*640.*.5; float river=mix(1.,smoothstep(10.,20.,seam),smoothstep(380.,560.,r));
    float hub=exp(-f1*f1*5.5)*(.4+.6*hash12(best+.5));
    float lanes=exp(-pow((seam-34.)/16.,2.))*far;
    float blot=fbm(wp*.012+20.); float D=(.30+.75*hub+.65*lanes)+.5*smoothstep(.42,.75,blot)*.6; D=mix(D,.93,1.-smoothstep(300.,620.,r));
    D*=land*river*(1.-smoothstep(56.,95.,H)*.95)*(1.-smoothstep(.10,.5,ridge)*.97)*(1.-.75*smoothstep(.25,.8,rg2*rg2)*far)*smoothstep(.0,.05,L); float edge=1.-smoothstep(5200.,6050.,max(abs(wp.x),abs(wp.y)));
    o=vec4(H*edge,clamp(D,0.,1.)*edge,land,clamp(hub+lanes*.6+(1.-smoothstep(250.,560.,r))*.35,0.,1.2)); }`,
    );
  return (e.render(t), e.dispose(), (t.texture.wrapS = t.texture.wrapT = THREE.ClampToEdgeWrapping), t);
}
function a5(i) {
  let t = i.target({ w: 256, h: 256, mips: !0, wrap: THREE.RepeatWrapping, type: THREE.HalfFloatType }),
    e =
      i.pass(`float h(vec2 p,float s){p=mod(p,s);vec3 a=fract(vec3(p.xyx)*.1031+s*.013);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
  float vn(vec2 p,float s){vec2 i=floor(p),f=p-i;f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h(i,s),h(i+vec2(1,0),s),f.x),mix(h(i+vec2(0,1),s),h(i+vec2(1,1),s),f.x),f.y);}
  float fb(vec2 u,float s){float a=.5,r=0.,n=0.;for(int i=0;i<5;i++){r+=a*vn(u*s+float(i)*s*.5,s);n+=a;s*=2.;a*=.52;}return r/n;}
  void main(){ o=vec4(fb(vUv,8.),fb(vUv.yx,11.),fb(vUv,13.),fb(vUv.yx,17.)); o=clamp((o-.5)*1.6+.5,0.,1.); }`);
  return (e.render(t), e.dispose(), t);
}
var vc = 1024,
  Rr = 576;
function r5(i) {
  let t = document.createElement("canvas");
  ((t.width = vc * 4), (t.height = Rr * 4));
  let e = t.getContext("2d");
  ((e.fillStyle = "#000"), e.fillRect(0, 0, t.width, t.height));
  let n = 64,
    o = new Float32Array(n * 32 * 4),
    s = "aeiou",
    a = "bcdfglmnprstv",
    r,
    l = () => {
      let v = "",
        m = 1 + ((r() * 3) | 0);
      for (let g = 0; g < m; g++)
        v += a[(r() * a.length) | 0] + s[(r() * s.length) | 0] + (r() < 0.3 ? a[(r() * a.length) | 0] : "");
      return v;
    },
    c = [
      "\u2200",
      "\u2203",
      "\u03BB",
      "\u22A2",
      "\u2192",
      "\u21A6",
      "\u2264",
      "\u2211",
      "\u222B",
      "\u211D",
      "\u2102",
      "\u03B5",
      "\u03B4",
      "\u03B6",
      "\u27E8",
      "\u27E9",
      "\u2202",
      "\u2016",
      "\u2208",
      "\u2227",
      "\xAC",
      ":=",
    ],
    u = () => {
      let v = r();
      return v < 0.34
        ? c[(r() * c.length) | 0]
        : v < 0.5
          ? "xyzhnkstu"[(r() * 9) | 0] + "\u2080\u2081\u2082\u2083"[(r() * 4) | 0]
          : v < 0.62
            ? "(" + l().slice(0, 3) + ")"
            : v < 0.72
              ? "." + l()
              : l();
    };
  for (let v = 0; v < 16; v++) {
    r = ze(v * 77 + 5);
    let m = (v % 4) * vc,
      g = (v >> 2) * Rr,
      b = [],
      y = [],
      S = 0,
      M = [],
      w = (P, C, A, N, G, B, ot = !1) => {
        let ut = ot
            ? e.createLinearGradient(0, g + C, 0, g + C + N)
            : e.createLinearGradient(m + P, 0, m + P + A, 0),
          lt = (Z) => `rgb(0,${Math.round(Ct(Z) * 255)},0)`;
        (ut.addColorStop(0, lt(G)),
          ut.addColorStop(1, lt(B)),
          (e.fillStyle = ut),
          e.fillRect(m + P, g + C, A, N));
      },
      E = (P, C = 0) => `rgba(255,0,${C ? 255 : 0},${P})`,
      T = (P, C, A, N, G, B, { a: ot = 1, acc: ut = 0, align: lt = "left" } = {}) => {
        e.font = Ln(G, N);
        let Z = e.measureText(P).width,
          H = lt === "center" ? C - Z / 2 : C,
          Y = S,
          q = S + B;
        return (
          (S = q),
          M.push(() => {
            ((e.font = Ln(G, N)),
              (e.fillStyle = E(ot, ut)),
              (e.textBaseline = "alphabetic"),
              (e.textAlign = "left"),
              e.fillText(P, m + H, g + A));
          }),
          w(H - 4, A - N * 1, Z + 8, N * 1.36, Y, q),
          b.push([Y, q, H, H + Z, A - N * 0.36, N * 1.1]),
          [H, A - N, Z, N * 1.3]
        );
      },
      _ = (P, C, A, N = !1) => {
        let G = S;
        return (
          (S += A),
          w(C[0], C[1], C[2], C[3], G, S, N),
          M.push(() => {
            (e.save(), e.beginPath(), e.rect(m, g, vc, Rr), e.clip(), e.translate(m, g), P(), e.restore());
          }),
          b.push([G, S, C[0], N ? C[0] : C[0] + C[2], C[1] + C[3] / 2, 26]),
          C
        );
      },
      R = (P, C, A, N, G, B, ot, ut) => {
        for (let lt = 0; lt < N; lt++) {
          let Z = "";
          for (e.font = Ln(B, G); e.measureText(Z).width < A * (lt === N - 1 ? 0.55 : 0.9);)
            Z += l() + (r() < 0.1 ? ", " : " ");
          T(Z.trim(), P, C + lt * G * 1.5, G, B, ot, ut);
        }
      },
      L = [0, 1, 2, 3, 4, 5, 0, 6, 1, 3, 7, 2, 8, 4, 0, 9][v];
    if (L === 0) {
      let P = 0;
      for (let C = 0; C < 13; C++) {
        let A = "",
          N = 3 + ((r() * 7) | 0);
        for (let G = 0; G < N; G++) A += u() + " ";
        (T(A, 66 + P * 34, 74 + C * 37, 24, "mono", 0.075, {
          acc: r() < 0.22 ? 1 : 0,
          a: r() < 0.2 ? 0.55 : 1,
        }),
          (P = Ct(P + ((r() * 3) | 0) - 1, 0, 5)),
          r() < 0.1 && (P = 0));
      }
    }
    if (L === 1) {
      T(l() + " " + l(), 70, 118, 64, "display", 0.12);
      for (let P = 0; P < 4; P++)
        y.push(T("\u2022 " + l() + " " + l() + " " + l() + " " + l(), 80, 216 + P * 76, 40, "text", 0.19));
    }
    if (L === 2) {
      (y.push(T(l() + " " + l(), 64, 84, 40, "textBold", 0.07)),
        _(
          () => {
            ((e.strokeStyle = E(0.9)),
              (e.lineWidth = 3),
              e.beginPath(),
              e.moveTo(84, 130),
              e.lineTo(84, 500),
              e.lineTo(950, 500),
              e.stroke(),
              (e.strokeStyle = E(0.16)),
              (e.lineWidth = 2));
            for (let A = 1; A < 6; A++)
              (e.beginPath(), e.moveTo(84, 500 - A * 62), e.lineTo(950, 500 - A * 62), e.stroke());
          },
          [70, 120, 890, 390],
          0,
        ));
      let P = 3;
      M.push(() => {});
      let C = S;
      (w(84, 124, 880, 370, C, C + 0.78), (S += 0.78), b.push([C, S, 84, 950, 300, 30]));
      for (let A = 0; A < P; A++) {
        let N = 1.2 + r() * 2.4,
          G = r() * 6,
          B = 0.3 + r() * 0.6,
          ot = v;
        M.push(() => {
          (e.save(),
            e.translate(m, g),
            (e.strokeStyle = E(A ? 0.75 : 1, A === 0 ? 1 : 0)),
            (e.lineWidth = A ? 4 : 7),
            (e.lineJoin = "round"),
            e.beginPath());
          for (let ut = 0; ut <= 220; ut++) {
            let lt = ut / 220,
              Z =
                470 -
                330 *
                  Ct(
                    Math.pow(lt, N) * B +
                      0.08 * Math.sin(lt * 14 + G) * (1 - lt * 0.4) +
                      0.12 +
                      A * 0.06 * lt +
                      0.05 * Math.sin(lt * 47 + ot),
                  );
            ut ? e.lineTo(84 + lt * 840, Z) : e.moveTo(84, Z);
          }
          if ((e.stroke(), A === 1)) {
            e.fillStyle = E(0.8);
            let ut = ze(v + 9);
            for (let lt = 0; lt < 60; lt++) {
              let Z = ut(),
                H = 470 - 330 * Ct(Math.pow(Z, N) * B + 0.14 + (ut() - 0.5) * 0.22);
              (e.beginPath(), e.arc(84 + Z * 840, H, 5.5, 0, 7), e.fill());
            }
          }
          e.restore();
        });
      }
      y.push([600, 150, 300, 170]);
    }
    if (L === 3) {
      let C = [];
      for (let A = 0; A < 7; A++) C.push([80 + (A % 4) * 238, 90 + (A >> 2) * 210 + (A % 2) * 46, 168, 92]);
      (C.forEach((A, N) => {
        (y.push(
          _(
            () => {
              ((e.strokeStyle = E(1, N === 2 ? 1 : 0)),
                (e.lineWidth = 6),
                e.beginPath(),
                e.roundRect(A[0], A[1], A[2], A[3], N % 3 === 1 ? 46 : 8),
                e.stroke(),
                N % 4 === 0 && ((e.fillStyle = E(0.14)), e.fill()));
            },
            [A[0] - 4, A[1] - 4, A[2] + 8, A[3] + 8],
            0,
          ),
        ),
          (S += 0.045),
          (b[b.length - 1][1] = S));
      }),
        (S = 0.04),
        C.forEach((A, N) => {
          let G = 0.03 + N * 0.13;
          w(A[0] - 5, A[1] - 5, A[2] + 10, A[3] + 10, G, G + 0.07);
          let B = l();
          if (
            (M.push(() => {
              ((e.font = Ln("textMed", 26)),
                (e.fillStyle = E(1)),
                (e.textAlign = "center"),
                e.fillText(B, m + A[0] + A[2] / 2, g + A[1] + A[3] / 2 + 9),
                (e.textAlign = "left"));
            }),
            (b[N] = [G, G + 0.07, A[0], A[0] + A[2], A[1] + 46, 40]),
            N < 6)
          ) {
            let ot = C[N + 1],
              ut = A[0] + A[2],
              lt = A[1] + 46,
              Z = ot[0],
              H = ot[1] + 46,
              Y = Z > ut,
              q = Math.min(ut, Z),
              st = Math.max(ut, Z),
              ct = Math.min(lt, H) - 8,
              V = Math.max(lt, H) + 8;
            Y &&
              (w(ut + 5, ct, Z - ut - 10, V - ct, G + 0.07, G + 0.13),
              M.push(() => {
                (e.save(),
                  e.translate(m, g),
                  (e.strokeStyle = E(0.9)),
                  (e.lineWidth = 5),
                  e.beginPath(),
                  e.moveTo(ut + 6, lt),
                  e.bezierCurveTo(ut + 40, lt, Z - 40, H, Z - 8, H),
                  e.stroke(),
                  e.beginPath(),
                  e.moveTo(Z - 20, H - 9),
                  e.lineTo(Z - 7, H),
                  e.lineTo(Z - 20, H + 9),
                  e.stroke(),
                  e.restore());
              }));
          }
        }),
        b.sort((A, N) => A[0] - N[0]),
        (S = 1));
    }
    if (L === 4) {
      for (let A = 0; A < 6; A++)
        for (let N = 0; N < 5; N++)
          (N === 0
            ? T(l(), 66, 112 + A * 80, 28, A ? "text" : "textBold", 0.04)
            : T(
                A ? ((r() * 999) | 0) + "." + ((r() * 10) | 0) : l().slice(0, 4),
                300 + (N - 1) * 170,
                112 + A * 80,
                28,
                A ? "mono" : "textBold",
                0.03,
                { acc: r() < 0.12 ? 1 : 0 },
              ),
            N === 1 && A && y.push([288, 112 + A * 80 - 38, 150, 54]));
      M.push(() => {
        e.fillStyle = E(0.35);
        for (let A = 0; A < 6; A++) e.fillRect(m + 60, g + 134 + A * 80, 900, 2);
      });
      for (let A = 0; A < 6; A++) w(56, 130 + A * 80, 910, 8, 0.01, 0.06);
    }
    if (L === 5) {
      let P = () => {
        let C = "";
        for (let A = 0; A < 3 + r() * 3; A++)
          C +=
            [
              "\u2202",
              "\u2207",
              "u",
              "\u03BD",
              "\u0394",
              "p",
              "\u03B6",
              "s",
              "\u2211",
              "\u221E",
              "\xBD",
              "\u0393",
            ][(r() * 12) | 0] +
            ["", "\xB2", "\u2080", "\u2099", "\u2032"][(r() * 5) | 0] +
            [" + ", " \u2212 ", " = ", " \xB7 ", " \u2264 "][(r() * 5) | 0];
        return C.slice(0, -3);
      };
      for (let C = 0; C < 4; C++) {
        let A = T(P() + " = " + P(), 512, 130 + C * 110, 58 - C * 4, C % 2 ? "serif" : "serifIt", 0.16, {
          align: "center",
          acc: C === 3 ? 1 : 0,
        });
        (y.push(A),
          C % 2 && T(P(), 512, 130 + C * 110 + 44, 24, "serifIt", 0.06, { align: "center", a: 0.7 }));
      }
    }
    if (L === 6) {
      for (let N = 0; N < 9; N++)
        for (let G = 0; G < 16; G++) {
          let B = Ct(
              0.5 + 0.5 * Math.sin(G * 0.5 + N * 0.3) * Math.cos(N * 0.7 - G * 0.2) + (r() - 0.5) * 0.3,
            ),
            ot = ((G + N * 0.7) / 25) * 0.95;
          (w(80 + G * 54, 48 + N * 54, 54, 54, ot, ot + 0.04),
            M.push(() => {
              ((e.fillStyle = E(0.08 + B * 0.85, B > 0.86 ? 1 : 0)),
                e.fillRect(m + 80 + G * 54 + 2, g + 48 + N * 54 + 2, 50, 50));
            }));
        }
      ((S = 1), b.push([0, 1, 80, 900, 280, 60]), y.push([350, 156, 216, 162]));
    }
    if (L === 7) {
      _(
        () => {
          ((e.strokeStyle = E(1)),
            (e.lineWidth = 4),
            e.beginPath(),
            e.arc(360, 290, 200, 0, 7),
            e.stroke(),
            (e.strokeStyle = E(0.9, 1)),
            e.beginPath());
          let A = [0.4, 2.3, 4.4].map((N) => [360 + Math.cos(N) * 200, 290 + Math.sin(N) * 200]);
          (A.forEach((N, G) => (G ? e.lineTo(...N) : e.moveTo(...N))),
            e.closePath(),
            e.stroke(),
            (e.strokeStyle = E(0.6)),
            (e.lineWidth = 2.5));
          for (let N of A)
            (e.beginPath(),
              e.moveTo(360, 290),
              e.lineTo(...N),
              e.stroke(),
              e.beginPath(),
              e.arc(N[0], N[1], 9, 0, 7),
              (e.fillStyle = E(1)),
              e.fill());
          (e.setLineDash([8, 8]), e.beginPath(), e.moveTo(60, 500), e.lineTo(680, 60), e.stroke());
        },
        [130, 50, 560, 480],
        0.5,
      );
      for (let A = 0; A < 7; A++)
        T(l() + " " + c[(r() * 20) | 0] + " " + l(), 690, 110 + A * 64, 25, "mono", 0.07, {
          acc: A === 3 ? 1 : 0,
        });
      y.push([160, 90, 400, 400]);
    }
    if (L === 8) {
      let C = [];
      for (let A = 0; A < 22; A++) C.push([90 + r() * 840, 60 + r() * 450, 8 + r() * 16]);
      (_(
        () => {
          ((e.strokeStyle = E(0.6)), (e.lineWidth = 2.5));
          for (let A = 0; A < 22; A++) {
            let N = C.map((G, B) => [Math.hypot(G[0] - C[A][0], G[1] - C[A][1]), B]).sort(
              (G, B) => G[0] - B[0],
            );
            for (let G = 1; G < 4; G++)
              (e.beginPath(), e.moveTo(...C[A].slice(0, 2)), e.lineTo(...C[N[G][1]].slice(0, 2)), e.stroke());
          }
          C.forEach((A, N) => {
            ((e.fillStyle = E(1, N % 7 === 0 ? 1 : 0)),
              e.beginPath(),
              e.arc(A[0], A[1], A[2], 0, 7),
              e.fill());
          });
        },
        [30, 20, 964, 536],
        0.95,
      ),
        y.push([300, 180, 260, 180]));
    }
    L === 9 &&
      (T(l() + " " + l(), 60, 90, 44, "textBold", 0.08),
      R(60, 160, 430, 11, 24, "text", 0.04, { a: 0.9 }),
      R(540, 160, 420, 5, 24, "text", 0.04, { a: 0.9 }),
      _(
        () => {
          for (let P = 0; P < 8; P++) {
            let C = 40 + 150 * Math.abs(Math.sin(P * 1.3 + 1));
            ((e.fillStyle = E(0.9, P === 5 ? 1 : 0)), e.fillRect(545 + P * 52, 530 - C, 36, C));
          }
        },
        [540, 330, 420, 205],
        0.25,
      ),
      y.push([536, 330, 424, 206]));
    let k = S > 0 ? 1 / Math.max(S, 0.001) : 1;
    e.globalCompositeOperation = "lighter";
    for (let P of M) P();
    ((e.globalCompositeOperation = "source-over"), y.length || y.push([60, 60, 300, 90]));
    for (let P = 0; P < n; P++) {
      let C = (P / (n - 1)) * 1,
        A = b.find((ot) => C >= ot[0] && C < ot[1]) || b[b.length - 1] || [0, 1, 60, 60, 60, 30],
        N = Ct((C - A[0]) / Math.max(1e-4, A[1] - A[0])),
        G = (v * 2 * n + P) * 4;
      o.set([K(A[2], A[3], N) / vc, 1 - A[4] / Rr, A[5] / Rr, C < 1 ? 1 : 0], G);
      let B = y[Math.min(y.length - 1, ((P * y.length) / n) | 0)];
      ((G = ((v * 2 + 1) * n + P) * 4),
        o.set(
          [(B[0] + B[2] / 2) / vc, 1 - (B[1] + B[3] / 2) / Rr, B[2] / 2 / vc + 0.012, B[3] / 2 / Rr + 0.02],
          G,
        ));
    }
  }
  let f = new THREE.CanvasTexture(t);
  ((f.colorSpace = THREE.NoColorSpace),
    (f.generateMipmaps = !0),
    (f.minFilter = THREE.LinearMipmapLinearFilter),
    (f.anisotropy = 8),
    (f.flipY = !0));
  let h = new THREE.DataTexture(o, n, 32, THREE.RGBAFormat, THREE.FloatType);
  ((h.minFilter = h.magFilter = THREE.NearestFilter), (h.needsUpdate = !0));
  let d = document.createElement("canvas");
  ((d.width = 2048), (d.height = 1024));
  let p = d.getContext("2d");
  ((p.fillStyle = "#000"), p.fillRect(0, 0, 2048, 1024), (r = ze(991)), (p.textBaseline = "middle"));
  for (let v = 0; v < 24; v++) {
    let m = -r() * 60,
      g = ((v + 0.5) * 1024) / 24,
      b = 0;
    for (; m < 2048;) {
      let y = u();
      p.font = Ln("mono", 33);
      let S = p.measureText(y + " ").width;
      if (m + S > 2040) break;
      let M = 0.45 + 0.55 * r();
      ((p.fillStyle = `rgba(255,255,255,${M})`),
        p.fillText(y, m, g),
        (m += S),
        r() < 0.045 && (m += 120 + r() * 260));
    }
  }
  let x = new THREE.CanvasTexture(d);
  return (
    (x.colorSpace = THREE.NoColorSpace),
    (x.wrapS = x.wrapT = THREE.RepeatWrapping),
    (x.generateMipmaps = !0),
    (x.minFilter = THREE.LinearMipmapLinearFilter),
    (x.anisotropy = 16),
    { tex: f, tab: h, stream: x, canvas: t }
  );
}
var xc = `precision highp float; precision highp int; precision highp sampler2D;
`,
  y0 = `
uniform sampler2D uPages, uTab, uStreamT;
vec3 pageInk(vec2 uv,float page,float w,float sel,float px){ // px: page widths per pixel
  float prog=smoothstep(0.,1.,w/.86)*1.02; prog=mix(w/.86,prog,.3); float scroll=smoothstep(.935,.995,w); vec2 q=uv; q.y-=scroll*1.08;
  vec3 ink=vec3(0.); float inside=step(0.,q.y)*step(q.y,1.);
  vec2 a=vec2(mod(page,4.),floor(page/4.)); vec2 tc=vec2((a.x+clamp(q.x,.004,.996))/4.,1.-(a.y+1.-clamp(q.y,.004,.996))/4.);
  vec3 t=texture(uPages,tc).rgb; float shown=smoothstep(t.g-.006,t.g+.004,prog); float i=t.r*shown*inside; i=1.-pow(1.-clamp(i,0.,1.),1.9);
  vec3 paper=vec3(1.); vec3 inkc=mix(vec3(.055,.06,.07),vec3(.02,.09,.62),clamp(t.b/max(t.r,.02),0.,1.)); paper=mix(paper,inkc,i*.94);
  float detail=smoothstep(.012,.003,px);
  if(detail>0.){ int k=int(clamp(prog,0.,1.)*63.); vec4 c=texelFetch(uTab,ivec2(k,int(page)*2),0);
    if(c.w>.5&&prog<1.){ vec2 d=abs(q-vec2(c.x+.012,c.y)); float car=smoothstep(.0045+px,.0045-px*.3,d.x)*smoothstep(c.z*.55+px,c.z*.55,d.y); paper=mix(paper,vec3(.03,.1,.75),car*detail); }
    if(sel>0.){ vec4 s=texelFetch(uTab,ivec2(k,int(page)*2+1),0); vec2 b=abs(uv-s.xy)-s.zw; vec2 asp=vec2(1.,.5625); vec2 bb=b*asp; float d=abs(max(bb.x,bb.y)); d=max(d,0.); float ln=smoothstep(.0022+px*.6,.0008,d)*step(max(bb.x,bb.y),.004);
      float h=1e3; for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ if(x==0&&y==0)continue; h=min(h,length((uv-s.xy-vec2(x,y)*s.zw)*asp)); } h=min(h,length((uv-s.xy-vec2(0.,s.w+.055))*asp));
      vec3 blue=vec3(.0242,.107,1.); paper=mix(paper,blue,ln*detail*sel*.95); paper=mix(paper,blue,smoothstep(.0085+px*.5,.0085-px*.5,h)*detail*sel); paper=mix(paper,vec3(1.),smoothstep(.0058+px*.5,.0058-px*.5,h)*detail*sel); } }
  return paper; }
`,
  GA = `
void frame(Sheet S,out vec3 r,out vec3 u,out vec3 n){
  float lean=mix(1.5,S.lean,S.on); vec3 n0=vec3(sin(S.yaw),0.,cos(S.yaw)); n=n0*cos(lean)+vec3(0,1,0)*sin(lean);
  if(S.sun>0.){ vec3 d=normalize(uProb-S.p); n=normalize(mix(n,d,S.sun)); }
  r=normalize(cross(vec3(0,1,0),n+vec3(1e-4,0.,0.))); u=cross(n,r); }
`;
function l5(i, t, e, { W: n = 300, H: o = 272 } = {}) {
  let s = new THREE.InstancedBufferGeometry();
  (s.setAttribute(
    "position",
    new THREE.BufferAttribute(new Float32Array([-0.8, 0, 0, 0.8, 0, 0, 0.8, 0.9, 0, -0.8, 0.9, 0]), 3),
  ),
    s.setIndex([0, 1, 2, 0, 2, 3]),
    (s.instanceCount = n * o));
  let a = (r) => {
    let l = {
        ...t,
        uPages: { value: e.tex },
        uTab: { value: e.tab },
        uStreamT: { value: e.stream },
        uFocus: { value: new THREE.Vector2() },
        uProj: { value: 1500 },
        uQuadK: { value: 1 },
        uStream: { value: 0 },
      },
      c = new THREE.RawShaderMaterial({
        glslVersion: THREE.GLSL3,
        side: THREE.DoubleSide,
        uniforms: l,
        vertexShader:
          xc +
          Ei +
          GA +
          `in vec3 position; uniform mat4 projectionMatrix,viewMatrix; uniform vec2 uFocus; uniform float uProj,uQuadK,uStream;
      out vec2 vUv,vSt; out vec3 vTint; out vec4 vFog; out vec3 vW; flat out vec4 vP; out float vLum; flat out vec3 vN;
      void main(){ ivec2 c=ivec2(gl_InstanceID%${n},gl_InstanceID/${n})-ivec2(${n / 2},${o / 2})+ivec2(uFocus); Sheet S; gl_Position=vec4(2.,2.,2.,1.);
        if(uQuadK<=0.||!sheetAt(c,S)) return; if(S.on<=.002) return; vec3 d3=S.p-uCam; float dist=length(d3); float px=1.6*S.sc*uProj/dist; if(px<1.1) return;
        vec4 ch=projectionMatrix*viewMatrix*vec4(S.p.x,(${r ? "-" : ""}S.p.y)-drop(S.p.xz),S.p.z,1.); float mg=3.*ch.w/dist*2.+3.; if(ch.w<-3.||abs(ch.x)>ch.w*1.02+mg*2.||abs(ch.y)>ch.w*1.02+mg*2.5) return;
        vec3 r,u,n; frame(S,r,u,n); float sc=S.sc*mix(.9,1.,S.on)*smoothstep(1.1,2.2,px); vec2 q=position.xy*sc; vec3 w=S.p+r*q.x+u*q.y; if(S.sun>0.) w+=u*(-.45*sc)*0.;
        vW=w; vN=n; w.y=${r ? "-w.y" : "w.y"}; w.y-=drop(w.xz); gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);
        vUv=position.xy/vec2(1.6,.9)+vec2(.5,0.); vSt=vec2((S.lat.x+position.x),S.p.y-.16+position.y);
        float per=9.+9.*S.r.z; float cyc=uT/per+S.r.x*7.; float pg=floor(h12(vec2(floor(cyc),S.r.y*91.))*16.); vP=vec4(pg,fract(cyc),S.r.w<.3?1.:0.,S.sun);
        float at=attention(S.p.xz); vLum=S.lum*S.on*S.on*(.55+1.25*at)*mix(1.,1.35,S.sun);
        vTint=tintAt(S.p.xz,S.r); vLum=mix(vLum,(.74+.55*at)*(.6+.4*S.r.w)*(1.-.66*uStream)+.25*vLum,S.sun*.85); vLum*=1.+.5*smoothstep(60.,320.,dist)+.32*smoothstep(80.,16.,dist);
        vFog=${r ? "vec4(0.,0.,0.,1.)" : "fogTo(vW)"}; }`,
        fragmentShader:
          xc +
          Ei +
          y0 +
          `in vec2 vUv,vSt; in vec3 vTint; in vec4 vFog; in vec3 vW; flat in vec4 vP; in float vLum; flat in vec3 vN; uniform float uStream; out vec4 o;
      void main(){ vec2 uv=vUv; bool front=dot(uCam-vW,vN)>0.; if(!front) uv.x=1.-uv.x; float px=length(fwidth(vUv))*.7;
        ${
          r
            ? "vec3 c=vec3(1.);"
            : `vec3 c=pageInk(uv,vP.x,vP.y,vP.z,px);
        float sk=uStream*smoothstep(0.,.35,uStream*1.4-length(vW.xz-uProb.xz)*.0022); if(sk>0.){ float row=floor(vSt.y*7.5); vec2 su=vec2(vSt.x*.16-uT*(.35+.22*h12(vec2(row,3.)))*1.,fract(vSt.y*7.5)/24.+row*(5./24.)); float s=textureGrad(uStreamT,su,dFdx(vec2(vSt.x*.16,vSt.y*.3)),dFdy(vec2(vSt.x*.16,vSt.y*.3))).r; float run=pow(.5+.5*sin(vSt.x*.12-uT*(2.5+1.5*h12(vec2(row,8.)))+row*1.7),6.); c=mix(c,mix(vec3(.66+1.6*run),vec3(.06,.06,.07),min(1.,s*1.4)),smoothstep(0.,.3,sk)); }`
        }
        vec2 e=abs(vUv-.5)*2.; float edge=.9+.14*(1.-max(e.x*e.x,e.y*e.y)); float fr=front?1.:.36; c=front?c:mix(c,vec3(1.,.86,.66),.55);
        vec3 col=c*vTint*vLum*edge*fr*2.3; o=vec4(col*vFog.a+vFog.rgb,1.); }`,
      }),
      u = new THREE.Mesh(s, c);
    u.frustumCulled = !1;
    let f = new THREE.Scene();
    return (f.add(u), { mesh: u, m: c, u: l, scene: f });
  };
  return { main: a(!1), mirror: a(!0) };
}
function b0(i, t, { W: e = 1024, H: n = 1024, stride: o = 1 } = {}) {
  let s = {
      ...t,
      uFocus: { value: new THREE.Vector2() },
      uProj: { value: 1500 },
      uK: { value: 1 },
      uHole: { value: new THREE.Vector4(0, 0, -1, -1) },
      uSplat: { value: 1 },
    },
    a = new THREE.BufferGeometry();
  a.setDrawRange(0, e * n);
  let r = new THREE.RawShaderMaterial({
      glslVersion: THREE.GLSL3,
      uniforms: s,
      transparent: !0,
      depthWrite: !1,
      depthTest: !0,
      blending: THREE.CustomBlending,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneFactor,
      blendSrcAlpha: THREE.ZeroFactor,
      blendDstAlpha: THREE.OneFactor,
      vertexShader:
        xc +
        Ei +
        `uniform mat4 projectionMatrix,viewMatrix; uniform vec2 uFocus; uniform float uProj,uK,uSplat; uniform vec4 uHole; out vec3 vC;
    void main(){ ivec2 c=(ivec2(gl_VertexID%${e},gl_VertexID/${e})-ivec2(${e / 2},${n / 2}))*${o}+ivec2(uFocus); gl_Position=vec4(2.,2.,2.,1.); gl_PointSize=1.;
      if(uK<=0.||(abs(float(c.x)-uHole.x)<uHole.z&&abs(float(c.y)-uHole.y)<uHole.w)) return;
      vec2 rough=vec2(c)*vec2(PX,PZ); rough+=warpD(rough); vec4 cl=projectionMatrix*viewMatrix*vec4(rough.x,-drop(rough),rough.y,1.); if(cl.w<1.||abs(cl.x)>cl.w*1.05||abs(cl.y)>cl.w*1.3) return;
      Sheet S; if(!sheetAt(c,S)||S.on<=.002) return; vec3 p=S.p+vec3(0.,.45,0.); vec3 dv=uCam-p; float dist=length(dv); float px=uProj/dist*1.6; float k=uK*smoothstep(7.,3.2,px); if(k<=0.) return;
      vec3 w=p+dv*.012; w.y-=drop(p.xz); gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);
      vec2 n=vec2(sin(S.yaw),cos(S.yaw)); float face=.30+.70*max(dot(n,normalize(dv.xz)),0.);
      float at=attention(p.xz); float L=S.lum*S.on*S.on*mix(.24+1.5*at,.09+1.5*at,uHigh)*face*S.sc*S.sc; float big=1.+3.*step(.985,S.r.x)*S.r.w; L*=big;
      float area=px*px*.5625*${(o * o * 0.62).toFixed(3)}; float size=clamp(px*1.1,2.,6.); L*=min(area/(size*size*.42),6.);
      vec3 tint=tintAt(p.xz,S.r); tint*=tint*tint; vec4 f=fogTo(p);
      vC=tint*L*f.a*k*(2.9+1.5*uHigh); gl_PointSize=size; }`,
      fragmentShader:
        xc +
        "in vec3 vC; out vec4 o; void main(){ vec2 d=gl_PointCoord*2.-1.; float r=dot(d,d); o=vec4(vC*exp(-r*2.2)*smoothstep(1.,.6,r),0.); }",
    }),
    l = new THREE.Points(a, r);
  l.frustumCulled = !1;
  let c = new THREE.Scene();
  return (c.add(l), { mesh: l, m: r, u: s, scene: c });
}
function c5(i, t) {
  let e = new THREE.PlaneGeometry(1.6, 0.9),
    n = {
      ...i,
      uPages: { value: t.tex },
      uTab: { value: t.tab },
      uStreamT: { value: t.stream },
      uM: { value: new THREE.Matrix4() },
      uPage: { value: 0 },
      uW: { value: 0 },
      uMir: { value: 0 },
      uL: { value: 1 },
      uFace: { value: 1 },
    },
    o = (s) => {
      let a = new THREE.RawShaderMaterial({
          glslVersion: THREE.GLSL3,
          side: THREE.DoubleSide,
          uniforms: { ...n },
          vertexShader:
            xc +
            Ei +
            `in vec3 position; in vec2 uv; uniform mat4 projectionMatrix,viewMatrix,uM; out vec2 vUv; out vec3 vW; out vec4 vFog; void main(){ vUv=uv; vec3 w=(uM*vec4(position,1.)).xyz; vW=w; vFog=fogTo(w); w.y=${s ? "-w.y" : "w.y"}; w.y-=drop(w.xz); gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }`,
          fragmentShader:
            xc +
            Ei +
            y0 +
            `in vec2 vUv; in vec3 vW; in vec4 vFog; uniform float uPage,uW,uL,uFace; out vec4 o; void main(){ vec2 uv=vUv; float px=length(fwidth(vUv))*.7; bool fr=${s ? "!gl_FrontFacing" : "gl_FrontFacing"}; if(!fr) uv.x=1.-uv.x; vec3 c=pageInk(uv,uPage,uW,1.,px); vec2 e=abs(vUv-.5)*2.; float ed=.93+.1*(1.-max(e.x*e.x,e.y*e.y)); c=mix(vec3(1.),c,uFace)*vec3(1.,.965,.91)*ed*(fr?1.:.4)*uL*1.35; o=vec4(${s ? "c" : "c*vFog.a+vFog.rgb"},1.); }`,
        }),
        r = new THREE.Mesh(e, a);
      return ((r.frustumCulled = !1), r);
    };
  return { main: o(!1), mirror: o(!0), u: n };
}
var gc = `precision highp float; precision highp int; precision highp sampler2D;
`;
function u5(i, t, e) {
  let s = new Float32Array(317400),
    a = new Uint32Array(229 * 460 * 6),
    r = 0;
  for (let h = 0; h < 230; h++)
    for (let d = 0; d < 460; d++) ((s[r++] = (d / 460) * Math.PI * 2), (s[r++] = h / 229), (s[r++] = 0));
  r = 0;
  for (let h = 0; h < 229; h++)
    for (let d = 0; d < 460; d++) {
      let p = h * 460 + d,
        x = h * 460 + ((d + 1) % 460),
        v = p + 460,
        m = x + 460;
      ((a[r++] = p), (a[r++] = x), (a[r++] = v), (a[r++] = x), (a[r++] = m), (a[r++] = v));
    }
  let l = new THREE.BufferGeometry();
  (l.setAttribute("position", new THREE.BufferAttribute(s, 3)), l.setIndex(new THREE.BufferAttribute(a, 1)));
  let c = {
      ...t,
      uRefl: { value: null },
      uRes: { value: new THREE.Vector2(1, 1) },
      uR0: { value: 0.3 },
      uStreamT: { value: e.stream },
      uRiver: { value: 0 },
      uPool: { value: 1 },
      uPoolT: { value: null },
    },
    u = new THREE.RawShaderMaterial({
      glslVersion: THREE.GLSL3,
      side: THREE.DoubleSide,
      uniforms: c,
      vertexShader:
        gc +
        Ei +
        "in vec3 position; uniform mat4 projectionMatrix,viewMatrix; uniform float uR0; out vec3 vW; out vec4 vFog; void main(){ float r=uR0*pow(15000./uR0,position.y); if(position.y<.0001) r=0.; vec2 p=uCam.xz+r*vec2(cos(position.x),sin(position.x)); float h=max(mapAt(p,0.).r,0.); vec3 w=vec3(p.x,h,p.y); vW=w; w.y-=drop(p); gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }",
      fragmentShader:
        gc +
        Ei +
        `in vec3 vW; uniform sampler2D uRefl,uStreamT,uPoolT; uniform vec2 uRes; uniform float uRiver,uPool; out vec4 o;
    void main(){ vec3 p=vW; vec3 V=uCam-p; float d=length(V); V/=d; vec2 suv=gl_FragCoord.xy/uRes; vec4 mp=mapAt(p.xz,0.);
      float lod=log2(max(d*.004,1.)); vec2 n1=textureLod(uNoise,p.xz*vec2(.075,.12)+vec2(uT*.013,uT*.02),max(0.,log2(d*.06))).rg-.5, n2=textureLod(uNoise,p.xz*.47-vec2(uT*.031,-uT*.022),max(0.,log2(d*.25))).ba-.5, n3=textureLod(uNoise,p.xz*.021+vec2(uT*.006,0.),0.).rg-.5;
      vec2 rp=n1*.8+n2*.22+n3*.6; float wet=smoothstep(2.5,.0,mp.r); vec3 N=normalize(vec3(rp.x*.22,1.,rp.y*.22)); float nv=max(dot(N,V),.0); float F=.035+.965*pow(1.-nv,4.2);
      // mirror with a tall, slightly broken smear
      float sp=mix(.35,1.5,smoothstep(0.,.5,1.-nv)); vec2 off=vec2(rp.x*.014,rp.y*.026+abs(rp.y)*.004); vec3 R=vec3(0.); float wsum=0.; float jit=h12(gl_FragCoord.xy)-.5;
      if(uCam.y<262.) for(int i=0;i<9;i++){ float t=(float(i)+jit*.9)/8.-.5; float w=1.-abs(t)*1.3; vec2 q=suv+off+vec2(rp.y*.004*t,t*.034*sp); R+=texture(uRefl,q).rgb*w; wsum+=w; } R/=max(wsum,1e-3);
      float refl=mix(.10,.34+.66*F,wet)*mix(.8,1.,F); vec3 col=R*refl*mix(.55,.92,wet);
      // light pools and the general lamplight the ground receives
      float g=glowAt(p.xz,2.6); vec3 alb=vec3(.020,.0205,.021)*(.6+.8*n3.x+.5); col+=alb*PAPERLIGHT*g*mix(2.6,1.,wet); if(uHigh>0.) col+=PAPERLIGHT*vec3(1.,.9,.78)*pow(glowAt(p.xz,3.8),1.6)*.075*uHigh*(.2+mp.a);
      vec2 pu=(p.xz-vec2(0.,-147.2))/vec2(704.,896.)+.5; if(uPool>0.&&all(greaterThan(pu,vec2(0.)))&&all(lessThan(pu,vec2(1.)))){ vec4 pl=texture(uPoolT,pu); float o2=onAt(p.xz,0.); col+=alb*pl.rgb*o2*o2*(.45+1.1*attention(p.xz))*uPool*3.4*mix(1.4,1.,wet); }
      // the one, and the core
      vec2 hq=p.xz; col+=vec3(.022)*vec3(1.,.95,.86)*(1.2/(dot(hq-vec2(0.,.45),hq-vec2(0.,.45))*.55+.55))*smoothstep(-.9,1.4,hq.y)*uLamp.w*40.;
      if(uCore.w>0.){ vec3 L=uCore.xyz-p; float l2=dot(L,L); col+=vec3(.05)*vec3(1.,.92,.78)*uCore.w*900.*max(L.y,0.)/(l2*sqrt(l2)+60.)*8.; }
      // the sea keeps a long track of the lights on the shore
      float sea=1.-mp.b; if(uCam.y>150.&&sea>.02){ vec2 dir=normalize(p.xz-uCam.xz); vec3 tr=vec3(0.); float st=1.; for(int i=1;i<=5;i++){ vec2 q=p.xz+dir*float(i)*float(i)*26.; tr+=glow0(q,2.5)*st; st*=.72; } float gl=textureLod(uNoise,p.xz*.013+uT*.004,1.5).g; col+=PAPERLIGHT*tr*sea*.06*(.3+2.2*gl*gl); }
      // river of proof on the canal
      if(uRiver>0.){ vec2 la=unwarp(p.xz); float ax=abs(la.x); if(ax<7.2){ float al=la.y-(-150.0); float reach=uRiver*700.; float on=smoothstep(0.,60.,reach-abs(al))*smoothstep(7.1,6.0,ax); vec2 q=vec2(la.y*.062,la.x*.0595); float rowf=(la.x+7.2)/14.4*20.; float row=floor(rowf); float sgn=al>0.?-1.:1.; float spd=.55+.5*h12(vec2(row,1.)); vec2 uvs=vec2(sgn*al*.052+uT*spd*(-1.),0.); uvs.x=al*.052*sgn*-1.*sgn; uvs.x=abs(al)*.052-uT*spd+h12(vec2(row,9.)); uvs.y=(floor(h12(vec2(row,5.))*24.)+fract(al>0.?rowf:1.-fract(rowf)))/24.; vec2 gx=dFdx(la),gy=dFdy(la); float s=textureGrad(uStreamT,uvs+rp*.004,vec2(gx.y*.052,gx.x*.058),vec2(gy.y*.052,gy.x*.058)).r; float pulse=.6+.9*pow(.5+.5*sin(abs(al)*.045-uT*2.2+row*.8),3.); col+=vec3(1.,.95,.86)*(s*2.4+.05)*on*pulse*(.55+.45*smoothstep(7.,2.,ax)); } }
      vec4 f=fogTo(p); o=vec4(col*f.a+f.rgb,1.); }`,
    }),
    f = new THREE.Mesh(l, u);
  return ((f.frustumCulled = !1), { mesh: f, u: c });
}
function f5(i, t) {
  let e = new THREE.BufferGeometry();
  e.setAttribute("position", new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
  let n = new THREE.RawShaderMaterial({
      glslVersion: THREE.GLSL3,
      uniforms: t,
      depthWrite: !1,
      vertexShader:
        gc +
        "in vec3 position; out vec2 vQ; void main(){ vQ=position.xy; gl_Position=vec4(position.xy,.999999,1.); }",
      fragmentShader:
        gc +
        Ei +
        `in vec2 vQ; out vec4 o; uniform mat4 uInv;
  void main(){ vec4 h=uInv*vec4(vQ,1.,1.); vec3 rd=normalize(h.xyz/h.w-uCam); float dip=sqrt(2.*max(uCam.y,0.)/PLANET); float el=rd.y+dip/sqrt(1.+dip*dip); float a=max(el,0.);
    vec3 c=mix(vec3(.0105,.0135,.0155),vec3(.0016,.0021,.0027),smoothstep(0.,.55,a))*uFog.w;
    // lamplight scattered up from the land
    float g=0.; vec2 az=normalize(rd.xz+1e-4); for(int i=0;i<4;i++){ float q=float(i); vec2 gp=uCam.xz+az*(120.+q*q*260.+q*140.); g+=mapAt(gp,6.6).g*smoothstep(0.,1.,(uOn*1.2-length(gp))/(40.+uOn*.5))*(1.-q*.2); } g*=.31;
    float m=.8+.4*textureLod(uNoise,vec2(atan(rd.x,-rd.z)*.22+uT*.0015,a*.35-uT*.001),2.).r;
    c+=PAPERLIGHT*g*uFog.z*(.80*exp(-a*mix(9.,16.,uHigh))+.14*exp(-a*3.6))*m*mix(1.15,1.,uHigh); { vec4 f=fogX(uCam+rd*(420.+uCam.y*3.),1.); f.a=mix(f.a,1.,uHigh); c=c*f.a+f.rgb*(1.-uHigh); }
    // first hint of morning along the limb
    float east=.35+.65*smoothstep(-.6,.55,rd.x); c+=uDawn*east*(vec3(.42,.60,.66)*exp(-a*15.)*.20+vec3(1.,.68,.42)*exp(-abs(a-.002)*60.)*.42+vec3(.16,.26,.30)*exp(-a*4.5)*.05);
    vec2 sp=vec2(atan(rd.x,-rd.z),rd.y)*260.; vec2 id=floor(sp); float st=h12(id); if(st>.987){ vec2 fp=fract(sp)-.5-(h42(id).xy-.5)*.6; c+=vec3(.8,.9,1.)*exp(-dot(fp,fp)*90.)*(st-.987)*9.*smoothstep(.06,.4,a)*(.7+.3*sin(uT*.8+st*900.)); }
    o=vec4(c,1.); }`,
    }),
    o = new THREE.Mesh(e, n);
  return ((o.frustumCulled = !1), (o.renderOrder = 5), o);
}
function h5(i, t, e, n) {
  let o = i.target({ w: 2048, h: 2048, mips: !0 }),
    s = new THREE.InstancedBufferGeometry();
  (s.setAttribute(
    "position",
    new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3),
  ),
    s.setIndex([0, 1, 2, 0, 2, 3]),
    (s.instanceCount = e * n));
  let a = new THREE.RawShaderMaterial({
      glslVersion: THREE.GLSL3,
      side: THREE.DoubleSide,
      uniforms: { ...t, uOn: { value: 1e6 } },
      depthTest: !1,
      depthWrite: !1,
      transparent: !0,
      blending: THREE.CustomBlending,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneFactor,
      vertexShader:
        gc +
        Ei +
        `in vec3 position; out vec2 vQ; flat out vec4 vS; flat out vec3 vT; void main(){ ivec2 c=ivec2(gl_InstanceID%${e},gl_InstanceID/${e})-ivec2(${e / 2},${n / 2})+ivec2(0,-46); Sheet S; gl_Position=vec4(2.,2.,2.,1.); if(!sheetAt(c,S)) return; vQ=position.xy*7.*S.sc; vS=vec4(S.yaw,S.p.y-max(mapAt(S.p.xz,0.).r,0.)+.4*S.sc,S.lum,S.sc); vT=tintAt(S.p.xz,S.r); vT*=vT; vec2 w=S.p.xz+vQ; vec2 u=(w-vec2(0.,-147.2))/vec2(704.,896.); gl_Position=vec4(u*2.,0.,1.); }`,
      fragmentShader:
        gc +
        "in vec2 vQ; flat in vec4 vS; flat in vec3 vT; out vec4 o; void main(){ vec2 q=vQ; float r2=dot(q,q); vec2 n=vec2(sin(vS.x),cos(vS.x)); float f=dot(q/sqrt(r2+.2),n); float e=(.30+.70*smoothstep(-.35,.75,f))/(r2*.55+vS.y*vS.y+.35)*smoothstep(1.,.2,r2/(49.*vS.w*vS.w))*vS.w; o=vec4(vT*e*vS.z,0.); }",
    }),
    r = new THREE.Mesh(s, a);
  r.frustumCulled = !1;
  let l = new THREE.Scene();
  return (
    l.add(r),
    i.draw(l, new THREE.Camera(), o, { color: 0, alpha: 0 }),
    (o.texture.anisotropy = 8),
    a.dispose(),
    o
  );
}
var d5 = `precision highp float; precision highp int; precision highp sampler2D;
`;
function _v(i, t, { n: e = 500, seg: n = 22, beam: o = !1 } = {}) {
  let s = new Float32Array((n + 1) * 2 * 3),
    a = [];
  for (let h = 0; h <= n; h++)
    if ((s.set([h / n, -1, 0], h * 6), s.set([h / n, 1, 0], h * 6 + 3), h < n)) {
      let d = h * 2;
      a.push(d, d + 1, d + 2, d + 1, d + 3, d + 2);
    }
  let r = new THREE.InstancedBufferGeometry();
  (r.setAttribute("position", new THREE.BufferAttribute(s, 3)), r.setIndex(a), (r.instanceCount = e));
  let l = {
      ...t,
      uC: { value: new THREE.Vector2() },
      uR: { value: 60 },
      uL: { value: 10 },
      uA: { value: 0 },
      uPx: { value: 0.001 },
      uPer: { value: 2.2 },
      uReach: { value: 0 },
      uWmin: { value: 0.012 },
    },
    c = new THREE.RawShaderMaterial({
      glslVersion: THREE.GLSL3,
      uniforms: l,
      side: THREE.DoubleSide,
      transparent: !0,
      depthWrite: !1,
      blending: THREE.CustomBlending,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneFactor,
      blendSrcAlpha: THREE.ZeroFactor,
      blendDstAlpha: THREE.OneFactor,
      vertexShader:
        d5 +
        Ei +
        `in vec3 position; uniform mat4 projectionMatrix,viewMatrix; uniform vec2 uC; uniform float uR,uL,uA,uPx,uPer,uReach,uWmin; out vec3 vC; out float vY; out float vT; flat out vec4 vR; flat out float vLen;
    vec3 curve(vec3 a,vec3 b,float h,float t){ vec3 p=mix(a,b,t); p.y+=h*4.*t*(1.-t); return p; }
    void main(){ gl_Position=vec4(2.,2.,2.,1.); float id=float(gl_InstanceID); vec4 r0=h42(vec2(id,3.7)); if(uA<=.001) return;
      ${o ? "float seed=0.; vec4 r=h42(vec2(id*1.31,11.)); float ang=r.x*6.28318, rad=34.+sqrt(r.y)*(uSunR-38.); vec2 wa=uProb.xz+vec2(cos(ang),sin(ang))*rad; ivec2 c=ivec2(floor(unwarp(wa)/vec2(PX,PZ)+.5)); Sheet A; if(!sheetAt(c,A)||A.on<.5){ c+=ivec2(1,1); if(!sheetAt(c,A)||A.on<.5) return; } vec3 a=A.p+vec3(0.,.5,0.), b=uProb+vec3((r.z-.5)*15.,(r.w-.5)*7.,(r.x-.5)*2.); float ln=length(b-a), hh=ln*(.015+.05*r.z);" : "float tt=uT/uPer/(.7+.6*r0.w)+r0.z; float cyc=floor(tt); vec4 r=h42(vec2(id*1.31,cyc*.71+5.)); vec2 lat=uC/vec2(PX,PZ)+(sqrt(r.x)*vec2(cos(r.y*6.283),sin(r.y*6.283)))*uR/vec2(PX,PZ); ivec2 c=ivec2(floor(lat)); Sheet A,B; if(!sheetAt(c,A)||A.on<.6) return; float L=uL*(.35+1.1*r.z*r.z); float an=r.w*6.283; ivec2 c2=c+ivec2(floor(vec2(cos(an),sin(an))*L/vec2(PX,PZ)+.5)); if(!sheetAt(c2,B)||B.on<.6) return; vec3 a=A.p+vec3(0.,.8,0.), b=B.p+vec3(0.,.8,0.); float ln=length(b-a), hh=ln*(.16+.12*r.x);"}
      float t=position.x; vec3 p=curve(a,b,hh,t), q=curve(a,b,hh,t+.01); vec3 tg=normalize(q-p); float d=length(uCam-p); vec3 sd=normalize(cross(tg,uCam-p)); float wd=max(uWmin,d*uPx); vec3 w=p+sd*wd*position.y; w.y-=drop(w.xz); gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); gl_Position.z-=.0004*gl_Position.w;
      vec4 f=fogTo(p); float k=min(1.,uWmin/(d*uPx)+.35);
      ${o ? "float reach=smoothstep(0.,.25,uReach*1.5-t-r.y*.4); vC=vec3(1.,.93,.81)*f.a*uA*reach*k*smoothstep(6.,46.,d)*(.35+1.2*r.w*r.w);" : "float fr=fract(tt), hd=fr*1.45; vC=mix(vec3(1.,.95,.86),vec3(1.,.72,.40),step(.82,r0.x))*f.a*uA*k*smoothstep(hd-.42,hd,t)*smoothstep(hd+.012,hd,t)*(1.+3.*smoothstep(hd-.05,hd,t));"}
      vY=position.y; vT=t; vR=r; vLen=ln; }`,
      fragmentShader:
        d5 +
        `in vec3 vC; in float vY,vT; flat in vec4 vR; flat in float vLen; uniform float uT; out vec4 o;
    void main(){ float e=1.-vY*vY; ${o ? "float s=vT*vLen*.09-uT*(1.1+1.5*vR.w)+vR.x*9.; float ps=fract(s*.22); float pk=smoothstep(.0,.04,ps)*exp(-ps*7.); float dash=step(.35,fract(vT*vLen*.7-uT*9.*(.5+.5*vR.y)))*.5+.5; float b=(.10+1.9*pk)*dash*smoothstep(0.,.06,vT)*mix(.6,1.3,vT*vT); o=vec4(vC*b*e,0.);" : "o=vec4(vC*e,0.);"} }`,
    }),
    u = new THREE.Mesh(r, c);
  u.frustumCulled = !1;
  let f = new THREE.Scene();
  return (f.add(u), { mesh: u, u: l, scene: f });
}
var w0 = `precision highp float; precision highp int; precision highp sampler2D;
`,
  M0 = 28.8,
  S0 = 16.2,
  yc = 0.7;
function p5(i, t, e) {
  let n = ze(31),
    o = [2.2, -0.8],
    s = 17,
    a = [0.55, 1.5, 3.3, 6.6, 12, 48],
    r = [];
  for (let M = 0; M < s; M++) {
    let w = ((M + (n() - 0.5) * 0.62) / s) * 6.2832,
      E = [],
      T = w;
    for (let _ = 0; _ < a.length; _++) {
      T += (n() - 0.5) * 0.1;
      let R = a[_] * (0.74 + 0.52 * n());
      E.push([o[0] + Math.cos(T) * R * 1.15, o[1] + Math.sin(T) * R]);
    }
    r.push(E);
  }
  let l = [];
  for (let M = 0; M < s; M++) {
    let w = r[M],
      E = r[(M + 1) % s],
      T = -1;
    for (let _ = 0; _ < a.length; _++) {
      if (_ < a.length - 1 && n() < (_ === 0 ? 0.25 : 0.34)) continue;
      let R = T < 0 ? [o.slice(), w[0]] : [w[T]];
      for (let L = Math.max(T + 1, T < 0 ? 1 : T + 1); L <= _; L++) R.push(w[L]);
      for (let L = _; L > T; L--) R.push(E[L]);
      (T >= 0 && R.push(E[T]), l.push(R), (T = _));
    }
  }
  let c = (M) => {
      for (let [w, E, T] of [
        [0, 1, M0 / 2],
        [0, -1, M0 / 2],
        [1, 1, S0 / 2],
        [1, -1, S0 / 2],
      ]) {
        let _ = (L) => L[w] * E - T,
          R = [];
        for (let L = 0; L < M.length; L++) {
          let k = M[L],
            P = M[(L + 1) % M.length],
            C = _(k),
            A = _(P);
          if ((C <= 0 && R.push(k), C * A < 0)) {
            let N = C / (C - A);
            R.push([k[0] + (P[0] - k[0]) * N, k[1] + (P[1] - k[1]) * N]);
          }
        }
        M = R;
      }
      return M.filter((w, E) => {
        let T = M[(E + 1) % M.length];
        return Math.hypot(w[0] - T[0], w[1] - T[1]) > 1e-4;
      });
    },
    u = [],
    f = [],
    h = [],
    d = [],
    p = [],
    x = (M, w, E, T, _, R) => {
      (u.push(...M), f.push(...w), h.push(...E), d.push(...T), p.push(_, R));
    };
  for (let M of l) {
    let w = c(M);
    if (w.length < 3) continue;
    let E = 0,
      T = 0,
      _ = 0;
    if (
      (w.forEach((k, P) => {
        let C = w[(P + 1) % w.length],
          A = k[0] * C[1] - C[0] * k[1];
        ((E += A), (T += (k[0] + C[0]) * A), (_ += (k[1] + C[1]) * A));
      }),
      Math.abs(E) < 0.001)
    )
      continue;
    ((T /= 3 * E), (_ /= 3 * E));
    let R = [n(), n(), n(), n()],
      L = [T, _, 0];
    w.forEach((k, P) => {
      let C = w[(P + 1) % w.length],
        A = [0, 1].some((Y) => {
          let q = Y ? S0 / 2 : M0 / 2;
          return Math.abs(Math.abs(k[Y]) - q) < 0.001 && Math.abs(k[Y] - C[Y]) < 0.001;
        }),
        N = C[0] - k[0],
        G = C[1] - k[1],
        B = Math.hypot(N, G) || 1,
        ot = Math.abs((T - k[0]) * G - (_ - k[1]) * N) / B,
        ut =
          Math.abs(((k[0] + C[0]) / 2 - o[0]) * N + ((k[1] + C[1]) / 2 - o[1]) * G) /
          (B * (Math.hypot((k[0] + C[0]) / 2 - o[0], (k[1] + C[1]) / 2 - o[1]) || 1)),
        lt = A ? 0 : ut > 0.7 ? 1 : 0.38;
      for (let Y of [yc / 2, -yc / 2]) {
        let q = [0, 0, Math.sign(Y)];
        (x([T, _, Y], q, L, R, ot, lt),
          x([k[0], k[1], Y], q, L, R, 0, lt),
          x([C[0], C[1], Y], q, L, R, 0, lt));
      }
      let Z = [G / B, -N / B, 0],
        H = [
          [k[0], k[1], yc / 2],
          [C[0], C[1], yc / 2],
          [C[0], C[1], -yc / 2],
          [k[0], k[1], -yc / 2],
        ];
      for (let Y of [0, 2, 1, 0, 3, 2]) x(H[Y], Z, L, R, -1, lt);
    });
  }
  let v = new THREE.BufferGeometry(),
    m = (M, w, E) => v.setAttribute(M, new THREE.BufferAttribute(new Float32Array(w), E));
  (m("position", u, 3), m("normal", f, 3), m("aC", h, 3), m("aR", d, 4), m("aE", p, 2));
  let g = {
      ...t,
      uCrack: { value: 0 },
      uOpen: { value: 0 },
      uRise: { value: 0 },
      uPages: { value: e.tex },
      uTab: { value: e.tab },
      uStreamT: { value: e.stream },
    },
    b = (M) => {
      let w = new THREE.RawShaderMaterial({
          glslVersion: THREE.GLSL3,
          side: THREE.DoubleSide,
          uniforms: g,
          vertexShader:
            w0 +
            Ei +
            `in vec3 position,normal,aC; in vec4 aR; in vec2 aE; uniform mat4 projectionMatrix,viewMatrix; uniform float uOpen,uRise; out vec3 vW,vN,vL; out vec2 vEE; flat out float vSide; out vec4 vFog; flat out vec4 vR;
    mat3 rot(vec3 a,float t){ float c=cos(t),s=sin(t),o=1.-c; return mat3(o*a.x*a.x+c,o*a.x*a.y+a.z*s,o*a.z*a.x-a.y*s,o*a.x*a.y-a.z*s,o*a.y*a.y+c,o*a.y*a.z+a.x*s,o*a.z*a.x+a.y*s,o*a.y*a.z-a.x*s,o*a.z*a.z+c); }
    void main(){ vec2 hp=aC.xy-vec2(${o}); float dh=length(hp); float k=clamp(uOpen*1.5-dh*.022,0.,1.); k=1.-pow(1.-k,3.); vec3 ax=normalize(aR.xyz-.5); float spin=k*(.35+1.5*aR.w)+k*sin(uT*.25+aR.x*9.)*.12; mat3 M=rot(ax,spin);
      vec2 dir=hp/max(dh,.1); vec3 off=vec3(dir*(7.+9.*aR.x)*vec2(1.25,.8),(aR.y-.35)*13.)*k; off.y+=k*(1.2*sin(uT*.31+aR.z*20.)+1.5); off.xy+=aC.xy*k*.22; float jit=smoothstep(0.,.3,uOpen*2.)*(1.-k)*.12; off+=vec3(aR.xy-.5,aR.z*.6)*jit;
      vec3 l=aC+M*(position-aC)+off; vL=position; vN=M*normal; vec3 w=uProb+l+vec3(0.,(uRise-1.)*24.,0.); vW=w; vEE=aE; vSide=step(aE.x,-.5); vR=aR; vFog=${M ? "vec4(0,0,0,1)" : "fogTo(w)"}; w.y=${M ? "-w.y" : "w.y"}; w.y-=drop(w.xz); gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); ${M ? "if(vW.y<0.) gl_Position=vec4(2.,2.,2.,1.);" : ""} }`,
          fragmentShader:
            w0 +
            Ei +
            `in vec3 vW,vN,vL; in vec2 vEE; flat in float vSide; in vec4 vFog; flat in vec4 vR; uniform float uCrack,uOpen; out vec4 o;
    void main(){ float vE=max(vEE.x,0.); bool side=vSide>.5; if(vW.y<0.) discard; vec3 V=normalize(uCam-vW), N=normalize(vN); if(dot(N,V)<0.) N=-N; vec3 R=reflect(-V,N); float F=.05+.95*pow(1.-max(dot(N,V),0.),5.);
      // black lacquer: it reflects a low horizon of lamplight
      float hz=exp(-abs(R.y+.02)*7.)*(.5+.5*textureLod(uNoise,vec2(atan(R.x,R.z)*1.3,R.y*3.)+uT*.004,0.).r); vec3 col=vec3(.004,.0045,.005)+PAPERLIGHT*hz*F*.6; col+=vec3(.010)*PAPERLIGHT*smoothstep(.2,-.9,N.y);
      float dh=length(vL.xy-vec2(${o})); float lit=smoothstep(0.,1.,uCrack*1.35-dh*.034); vec3 hot=vec3(1.,.90,.74);
      if(!side){ float w=max(fwidth(vE),.004); float edgeK=step(.1,vEE.y); float th=.055*vEE.y*exp(-dh*.15); float ln=smoothstep(w*1.0+th,th*.3,vE)*mix(.45,1.,vEE.y); float gl=exp(-vE*6.)*vEE.y; float fade=1.-smoothstep(.0,.25,uOpen); col+=hot*lit*edgeK*(ln*(2.+5.*exp(-dh*.2))+gl*.8*exp(-dh*.12))*fade; } else col+=hot*lit*step(.1,vEE.y)*(2.2*(1.-smoothstep(.05,.45,uOpen)));
      vec3 L=uProb-vW; float ll=length(L); float thru=pow(max(dot(N,L/ll),0.),1.3); col+=hot*uOpen*(thru+.02)*(side?1.6:.55)*26./(ll*ll*.14+9.);
      o=vec4(col*vFog.a+vFog.rgb,1.); }`,
        }),
        E = new THREE.Mesh(v, w);
      return ((E.frustumCulled = !1), E);
    },
    y = new THREE.PlaneGeometry(M0 * 0.8, S0 * 0.8),
    S = (M) => {
      let w = new THREE.RawShaderMaterial({
          glslVersion: THREE.GLSL3,
          side: THREE.DoubleSide,
          uniforms: g,
          vertexShader:
            w0 +
            Ei +
            `in vec3 position; in vec2 uv; uniform mat4 projectionMatrix,viewMatrix; uniform float uOpen,uRise; out vec2 vUv; out vec4 vFog; out vec3 vW; void main(){ vec3 w=uProb+vec3(position.xy,-1.3); w.y+=(uRise-1.)*24.; vW=w; vFog=${M ? "vec4(0,0,0,1)" : "fogTo(w)"}; w.y=${M ? "-w.y" : "w.y"}; w.y-=drop(w.xz); vUv=uv; gl_Position=uOpen<=0.?vec4(2.):projectionMatrix*viewMatrix*vec4(w,1.); }`,
          fragmentShader:
            w0 +
            Ei +
            y0 +
            "in vec2 vUv; in vec4 vFog; in vec3 vW; uniform float uOpen; out vec4 o; void main(){ float row=floor(vUv.y*19.); vec2 su=vec2(vUv.x*.9-uT*(.10+.10*h12(vec2(row,2.))),(fract(vUv.y*19.)+mod(row*5.+floor(0.),24.))/24.); float s=textureGrad(uStreamT,su,dFdx(vec2(vUv.x*.9,vUv.y*.79)),dFdy(vec2(vUv.x*.9,vUv.y*.79))).r; vec3 c=mix(vec3(1.,.94,.84)*1.35,vec3(.06,.055,.05),min(1.,s*1.25)*smoothstep(.35,1.,uOpen)); vec2 e=abs(vUv-.5)*2.; c*=.9+.2*(1.-max(e.x*e.x,e.y*e.y)); o=vec4(c*mix(2.0,.72,smoothstep(.3,1.,uOpen))*vFog.a+vFog.rgb,1.); }",
        }),
        E = new THREE.Mesh(y, w);
      return ((E.frustumCulled = !1), E);
    };
  return { main: [b(!1), S(!1)], mirror: [b(!0), S(!0)], u: g };
}
var Ts = (i, t, e) => new THREE.Vector3(i, t, e),
  _i = (i, t, e) => {
    let [n, o] = Ev(i, e);
    return Ts(n, t, o);
  },
  is = { x: 0, y: 0.66, z: 0 },
  Ao = [
    [0, Ts(26, 92, 262), Ts(0, 0, -78), 37, 0],
    [0.9, _i(13, 48, 168), _i(0, 4, -30), 42, 0.03],
    [1.75, _i(4.6, 9.5, 74), _i(0.5, 5, -40), 50, -0.05],
    [2.25, _i(3.4, 3.4, 26), _i(1, 5, -90), 55, -0.09],
    [2.75, _i(2.2, 2.3, -24), _i(0, 8, -150), 54, 0.03],
    [3.35, _i(1, 3.4, -62), _i(-3, 11, -150), 48, 0.04],
    [4, _i(4, 6.5, -78), _i(-6, 11, -150), 45, 0],
    [5.2, _i(18, 17, -70), _i(-14, 11, -150), 44, 0.01],
    [6.4, _i(31, 27, -54), _i(-20, 11.5, -150), 43, 0],
    [7, _i(33, 28.5, -51), _i(-21, 11.5, -150), 43, 0],
  ],
  E0 = (i, t) => {
    let e = Ao[Math.max(0, i - 1)],
      n = Ao[Math.min(Ao.length - 1, i + 1)],
      o = n[0] - e[0] || 1;
    return i === 0 || i === Ao.length - 1
      ? typeof Ao[i][t] == "number"
        ? 0
        : Ts(0, 0, 0)
      : typeof e[t] == "number"
        ? (n[t] - e[t]) / o
        : n[t]
            .clone()
            .sub(e[t])
            .multiplyScalar(1 / o);
  },
  m5 = Ao.map((i, t) => [0, E0(t, 1), E0(t, 2), E0(t, 3), E0(t, 4)]);
function qA(i, t) {
  i = Ct(i, 0, 7);
  let e = 0;
  for (; e < Ao.length - 2 && i > Ao[e + 1][0];) e++;
  let n = Ao[e],
    o = Ao[e + 1],
    s = o[0] - n[0],
    a = (i - n[0]) / s,
    r = a * a,
    l = r * a,
    c = 2 * l - 3 * r + 1,
    u = (l - 2 * r + a) * s,
    f = 3 * r - 2 * l,
    h = (l - r) * s,
    d = m5[e],
    p = m5[e + 1];
  for (let [x, v] of [
    [1, t.p],
    [2, t.t],
  ])
    v.set(0, 0, 0)
      .addScaledVector(n[x], c)
      .addScaledVector(d[x], u)
      .addScaledVector(o[x], f)
      .addScaledVector(p[x], h);
  ((t.fov = n[3] * c + d[3] * u + o[3] * f + p[3] * h), (t.roll = n[4] * c + d[4] * u + o[4] * f + p[4] * h));
}
var Tv = (i, t, e, n, o) =>
    o.set(i.x + Math.sin(e) * Math.cos(t) * n, i.y + Math.sin(t) * n, i.z + Math.cos(e) * Math.cos(t) * n),
  Iv = (i, t) => {
    let e = i.clone().sub(t),
      n = e.length();
    return { r: n, el: Math.asin(e.y / n), az: Math.atan2(e.x, e.z) };
  },
  Pv = Ao[Ao.length - 1],
  v5 = Ts(0, 0, -140),
  Av = Iv(Pv[1], v5),
  Rv = { r: 3150, el: 0.575, az: -0.08 },
  WA = Ts(is.x, is.y, is.z),
  Lv = Ao[0],
  Nv = Ts(0, 1.1, 0),
  Cv = Iv(Lv[1], Nv);
function Fv(i, t, e, n = 0) {
  e.roll = 0;
  let o = Math.tan((17 * Math.PI) / 180);
  if (i < 2) {
    let u = Math.min(0.45 / o, 0.8 / (t * o)),
      f = Ct(i),
      h = kt(f),
      d = Ct(i - 1),
      p = kt(d),
      x = u * Math.pow(3.9 / u, h) * K(1, 1.16, p),
      v = 0.3 * h + 0.1 * p,
      m = 0.05 * h + 0.03 * p;
    return (
      (e.fov = 34),
      Tv(WA, m, v, x, e.p),
      e.t.set(K(0, -0.86, h) * Math.cos(v), is.y - 0.1 * h, K(0, 0.86, h) * Math.sin(v)),
      e.t.multiplyScalar(1),
      (e.r1 = x),
      e
    );
  }
  if (i < 3) {
    let u = i - 2,
      f = YA,
      h = u,
      d = Math.exp(K(Math.log(f.r), Math.log(Cv.r), h)),
      p = K(f.el, Cv.el, bt.io3(Math.pow(h, 0.8))),
      x = K(f.az, Cv.az, kt(h));
    return (Tv(Nv, p, x, d, e.p), e.t.copy(f.t).lerp(Lv[2], Math.pow(h, 2.2)), (e.fov = K(34, Lv[3], h)), e);
  }
  if (i < 4) return (qA((i - 3) * 7, e), e);
  let s = i - 4,
    a = Ct(s),
    r = Math.exp(K(Math.log(Av.r), Math.log(Rv.r), a)),
    l = K(Av.el, Rv.el, bt.io3(Math.pow(a, 0.7))),
    c = K(Av.az, Rv.az, kt(a));
  return (Tv(v5, l, c, r, e.p), e.t.copy(Pv[2]).lerp(XA, Math.pow(a, 3)), (e.fov = K(Pv[3], 36, a)), e);
}
var XA = Ts(90, 0, 40),
  zv = { p: Ts(0, 0, 0), t: Ts(0, 0, 0), fov: 34, roll: 0 };
Fv(1.99999, 16 / 9, zv);
var YA = { ...Iv(zv.p, Nv), t: zv.t.clone() };
function x5(i, t, e) {
  let s = "";
  for (let x = 0; x < 7; x++) s += "0123456789";
  s += ".,";
  let a = i.text(s, {
      x: t,
      y: e + 60,
      size: 210,
      font: { family: "Geist", weight: 300 },
      color: "#fffaf0",
      leading: 1.12,
    }),
    r = a.glyphs,
    l = Math.max(...r.slice(0, 10).map((x) => x.w)) * 0.95,
    c = r[70].w,
    u = r[71].w,
    f = i.text("Since this slide opened they have thought for", {
      x: t + 4,
      y: e,
      size: 36,
      font: "text",
      color: "#e9e2d4",
    }),
    h = i.text("years.", { x: t + 600, y: e + 60, size: 210 * 0.36, font: "display", color: "#fbf6ec" }),
    d = 0,
    p = 0;
  return {
    blocks: [f, a, h],
    update(x, v, m) {
      f.show(v, { style: "rise", by: "word" });
      let g = bt.out3(Ct(v * 1.6 - 0.5));
      if (((a.alpha = g), (h.alpha = g), v <= 0)) {
        ((a.mesh.visible = h.mesh.visible = !1), (d = 0));
        return;
      }
      let b = Math.max(1, Math.floor(Math.log10(Math.max(1, x + 1e-6))) + 1),
        y = Math.floor(x),
        S = x - y,
        M = kt((S - 0.62) / 0.38);
      d += (b - d) * (d === 0 ? 1 : 1 - Math.exp(-5 * Math.max(m.dt, 1e-4)));
      let w = d * l + (b > 3 ? u * 0.9 : 0),
        E = [];
      for (let _ = 0; _ < 6; _++) {
        let R = Math.floor(y / 10 ** _) % 10,
          L = M;
        for (let k = 0; k < _; k++) Math.floor(y / 10 ** k) % 10 !== 9 && (L = 0);
        E.push(R + L);
      }
      let T = (x * 10) % 10;
      ((a.mesh.visible = !0),
        a.animate((_, R) => {
          if (((R.clip = 1), _.n >= 70)) {
            _.n === 70
              ? (R.dx = w - _.x + l * -0.02)
              : ((R.dx = w - 3 * l - u * 0.95 - _.x), (R.alpha = b > 3 ? 1 : 0));
            return;
          }
          let L = Math.floor(_.n / 10),
            k = _.n % 10,
            P = L < 6 ? E[L] : T,
            C = k - P;
          if (((C -= Math.round(C / 10) * 10), Math.abs(C) > 1.05)) {
            R.alpha = 0;
            return;
          }
          let A = L < 6 ? w - (L + 1) * l - (L > 2 ? u * 0.9 : 0) : w + c * 0.92;
          ((R.dx = A + (l - _.w) / 2 - _.x), (R.dy = C * 210 * 0.74 + (1 - g) * 60));
          let N = 1 - kt((Math.abs(C) - 0.25) / 0.6);
          ((R.alpha = N * (L < 6 && L >= b ? (L === b && E[L] > 0 ? 1 : 0) : 1)), L === 6 && (R.blur = 3));
        }),
        (h.x = t + w + c + l + 34),
        (h.y = e + 60 + 210 * 1.12 * 0.5 + 210 * 0.35 - 210 * 0.36 * (0.56 + 0.35)),
        h.animate((_, R) => {
          R.dy = (1 - g) * 40;
        }),
        (h.mesh.visible = !0));
    },
  };
}
var KA = (1e6 * 50) / 31557600,
  g5 = {
    id: "swarm",
    title: "A country of them",
    enterWith: "portal-in",
    hud: { color: "#e8e2d6", font: "monoMed" },
    beats: [
      { dur: 4, hold: 3, delay: 1.6, page: "121,393" },
      { dur: 6, hold: 4, page: "832,040" },
      { dur: 7, hold: 4, page: "2,178,309" },
      { dur: 8, hold: 8, page: "39,088,169" },
    ],
    notes: [
      "This is one of them, working alone.",
      "Now thirty thousand at the same time. That is the number of agents at work inside Anthropic in August 2026.",
      "In September 2026 OpenAI said about ten thousand agents, working together for 88 hours, settled the Navier-Stokes Millennium problem, with the proof checked in Lean. In November, Levent Alp\xF6ge of Anthropic, working with Claude, released seventeen million lines of proof of the Riemann hypothesis. The Lean and Mathlib groups certified it. No person has read and understood the whole thing.",
      "This one is an illustration. A million of them at fifty times human speed is about a year and a half of thinking every second. Let the counter run while you talk.",
    ],
    create(i) {
      let { gfx: t, view: e } = i,
        n = i.overlay(),
        o = t.target({ samples: 4, depth: !0 }),
        s = t.target({ scale: 0.5, depth: !0 }),
        a = new THREE.PerspectiveCamera(34, 1, 0.05, 16e3),
        r = { p: new THREE.Vector3(), t: new THREE.Vector3(), fov: 34, roll: 0 },
        l = {
          uMap: { value: null },
          uNoise: { value: null },
          uCam: { value: new THREE.Vector3() },
          uT: { value: 0 },
          uOn: { value: 0 },
          uOnBand: { value: 0.1 },
          uDawn: { value: 0 },
          uFog: { value: new THREE.Vector4() },
          uLamp: { value: new THREE.Vector4() },
          uCore: { value: new THREE.Vector4() },
          uHigh: { value: 0 },
          uProb: { value: sh },
          uSun: { value: 0 },
          uSunR: { value: 187 },
        },
        c,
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
        S = new THREE.Scene(),
        M = new THREE.Scene(),
        w = new THREE.Matrix4(),
        E = i.text("One.", {
          x: 120,
          y: 540,
          size: 128,
          font: "display",
          valign: "middle",
          color: "#fbf6ec",
        }),
        T = i.text("30,000 at once.", { x: 120, y: 92, size: 108, font: "display", color: "#fbf6ec" }),
        _ = i.text("Agents at work inside Anthropic, August 2026", {
          x: 126,
          y: 226,
          size: 32,
          font: "text",
          color: "#cfc8ba",
        }),
        R = i.text(
          `10,000 of them, 88 hours:
Navier\u2013Stokes.`,
          { x: 120, y: 92, size: 82, font: "display", color: "#fbf6ec", leading: 1.16 },
        ),
        L = i.text("OpenAI says it settles the Millennium Prize problem. September 2026", {
          x: 125,
          y: 304,
          size: 32,
          font: "text",
          color: "#cfc8ba",
        }),
        k = i.text(
          `17 million lines of proof:
Riemann.`,
          { x: 120, y: 92, size: 82, font: "display", color: "#fbf6ec", leading: 1.16 },
        ),
        P = i.text("Claude with Levent Alp\xF6ge. Proof certified in Lean, November 2026", {
          x: 125,
          y: 304,
          size: 32,
          font: "text",
          color: "#cfc8ba",
        }),
        C = i.text(
          `Now a million of them,
fifty times your speed.`,
          { x: 120, y: 84, size: 78, font: "display", color: "#fbf6ec", leading: 1.16 },
        ),
        A = i.text("illustration", {
          x: 125,
          y: 1004,
          size: 26,
          font: "text",
          color: "#b9b2a4",
          valign: "middle",
        }),
        N = t.pass(
          "uniform float k; void main(){ vec2 p=vec2(vUv.x*uRes.x/uRes.y,vUv.y); float a=.72*k*smoothstep(1.15,.15,length((p-vec2(.2,.16))*vec2(.72,1.25))); o=vec4(0.,0.,0.,a); }",
          { k: 0 },
          { blending: THREE.NormalBlending, transparent: !0 },
        ),
        G = x5(i, 120, 700);
      n.add(E, T, _, R, L, k, P, C, A, ...G.blocks);
      let B = 0,
        ot = {},
        ut = new THREE.Matrix4(),
        lt = new THREE.Vector3(),
        Z = (q, st, ct, V) => {
          st && !ot[q] ? ((ot[q] = 1), V.dt > 0 && V.dir > 0 && ct()) : st || (ot[q] = 0);
        },
        H = [
          [-0.8, 0.45],
          [0.8, 0.45],
          [0.8, -0.45],
          [-0.8, -0.45],
        ];
      function Y(q) {
        let st = bt.io3(q.enter),
          ct = q.k(0, 0, 4, bt.io3),
          V = q.k(1, 0, 6, bt.io4) * 0 + q.k(1, 0, 6, bt.io3),
          ft = q.k(2, 0, 7, bt.lin),
          nt = q.k(3, 0, 8, bt.io3),
          Mt = st + ct + V + ft + nt;
        (Fv(Mt, t.aspect, r), (q._U = Mt));
        let Et = r.p.distanceTo(r.t),
          at = Ct(Mt - 0.9, 0, 1),
          rt = Math.sin(q.t * 0.11) * 0.02 * at + q.mouse.x * 0.035 * at,
          U = Math.sin(q.t * 0.083 + 1) * 0.01 * at + q.mouse.y * 0.02 * at;
        lt.subVectors(r.p, r.t);
        let j = lt.length(),
          J = Math.atan2(lt.x, lt.z) + rt,
          Pt = Ct(Math.asin(lt.y / j) + U * 0.7, -0.1, 1.4);
        (r.p.set(
          r.t.x + Math.sin(J) * Math.cos(Pt) * j,
          Math.max(0.35, r.t.y + Math.sin(Pt) * j),
          r.t.z + Math.cos(J) * Math.cos(Pt) * j,
        ),
          a.position.copy(r.p),
          a.up.set(0, 1, 0),
          (a.fov = r.fov),
          (a.aspect = t.aspect),
          t.aspect < 1.7 &&
            (a.fov =
              (2 *
                Math.atan(Math.tan((r.fov * Math.PI) / 360) * K(1, 1.78 / t.aspect, Ct(Mt - 1) * 0.8)) *
                180) /
              Math.PI),
          (a.near = Ct(r.p.y * 0.02, 0.04, 12)),
          (a.far = 16e3),
          a.lookAt(r.t),
          a.rotateZ(r.roll + Math.sin(q.t * 0.07) * 0.002 * at),
          a.updateProjectionMatrix(),
          a.updateMatrixWorld(),
          ut.makeRotationFromEuler(
            new THREE.Euler(-0, Math.sin(q.t * 0.23) * 0.03 * at, Math.sin(q.t * 0.17) * 0.006 * at),
          ),
          ut.setPosition(is.x, is.y + Math.sin(q.t * 0.6) * 0.03 * at, is.z));
      }
      return {
        init() {
          ((l.uMap.value = s5(t).texture),
            (l.uNoise.value = a5(t).texture),
            (c = r5(t)),
            (u = l5(t, l, c)),
            (f = b0(t, l, { W: 660, H: 660, stride: 1 })),
            (h = b0(t, l, { W: 1e3, H: 1e3, stride: 2 })),
            (d = b0(t, l, { W: 640, H: 560, stride: 6 })),
            (p = c5(l, c)),
            (g = u5(t, l, c)),
            (g.u.uPoolT.value = h5(t, l, 300, 272).texture),
            (b = f5(t, { ...l, uInv: { value: w } })),
            S.add(b),
            (x = p5(t, l, c)),
            (v = _v(t, l, { n: 700, beam: !0 })),
            (m = [
              [260, 70, 9, 1.8],
              [520, 300, 46, 2.6],
              [900, 2600, 460, 4.6],
            ].map(([q, st, ct, V]) => {
              let ft = _v(t, l, { n: q });
              return ((ft.u.uR.value = st), (ft.u.uL.value = ct), (ft.u.uPer.value = V), ft);
            })),
            m[2].u.uC.value.set(0, -900),
            S.add(...x.main),
            M.add(...x.mirror),
            S.add(p.main, u.main.mesh, g.mesh),
            M.add(p.mirror, u.mirror.mesh),
            (p.main.renderOrder = 0),
            (u.main.mesh.renderOrder = 1),
            (g.mesh.renderOrder = 2),
            (y = t.pass(
              "uniform vec4 uBox; uniform float uA; void main(){ vec2 p=vec2(vUv.x,1.-vUv.y); vec2 d=max(abs(p-uBox.xy)-uBox.zw,0.)/vec2(.34,.34); float k=exp(-dot(d,d)*3.2)*uA; o=vec4(0.,0.,0.,k); }",
              { uBox: new THREE.Vector4(), uA: 0 },
              { transparent: !0, blending: THREE.NormalBlending },
            )));
        },
        enter(q) {
          ((B = q.beat >= 3 ? q.since(3) : 0), (ot = {}));
        },
        update(q) {
          Y(q);
          let st = q.at(1),
            ct = q.at(3);
          q.since(3) === 0 && (B = 0);
          let V = (O, I, et) => kt((O - I) / (et - I)),
            ft = (O, I, et) => Math.exp(K(Math.log(O), Math.log(I), et)),
            nt = 0;
          (q.p[1] > 0 &&
            ((nt = ft(3.2, 15, V(st, 0, 1.1))),
            (nt = ft(nt, 55, V(st, 1.2, 2.4))),
            (nt = ft(nt, 140, V(st, 2.4, 3.7))),
            (nt = ft(nt, 300, V(st, 3.6, 5.6)))),
            (nt *= V(st, 0, 0.25)));
          let Mt = 0.1;
          (q.p[3] > 0 &&
            ((nt = ft(Math.max(nt, 1), 900, V(ct, 0.2, 2.8))),
            (nt = ft(nt, 2600, V(ct, 2.4, 5))),
            (nt = ft(nt, 13e3, V(ct, 4.2, 7.8)))),
            (l.uOn.value = nt),
            (l.uOnBand.value = Mt),
            (l.uT.value = q.t + 40),
            l.uCam.value.copy(a.position));
          let Et = q.k(1, 0, 6),
            at = q.k(2, 0, 4),
            rt = q.k(3, 0.3, 7.2),
            U = ft(0.02, 0.0034, Et);
          ((U = ft(U, 0.0046, q.k(2, 0.6, 2.4))),
            (U = ft(U, 0.0036, q.k(2, 4.2, 6.5))),
            (U = ft(U, 0.0021, rt)));
          let j = K(6, 34, Et);
          ((j = K(j, 26, q.k(2, 0.6, 2.4))),
            (j = K(j, 34, rt)),
            l.uFog.value.set(U, j, K(0.05, 0.17, Et) * K(1, 0.72, q.k(2, 4, 6)) * K(1, 2.2, rt), 1));
          let J = kt(Ct(q.enter * 1.6 - 0.5));
          (l.uLamp.value.set(is.x, is.y, is.z, 0.03 * J * (1 - 0.93 * q.k(1, 0.5, 3.5))),
            (l.uHigh.value = kt((r.p.y - 220) / 1100)),
            (l.uDawn.value = q.k(3, 3, 8)),
            (l.uSun.value = q.k(2, 0.2, 3.6, bt.lin)));
          let Pt = q.k(2, 0.1, 2.2, bt.out3),
            $ = q.k(2, 2.7, 3.9, bt.in2),
            tt = q.k(2, 3.5, 6, bt.io3);
          ((x.u.uRise.value = Pt), (x.u.uCrack.value = $), (x.u.uOpen.value = tt));
          for (let O of [...x.main, ...x.mirror]) O.visible = Pt > 0 && r.p.y < 1500;
          l.uCore.value.set(sh.x, sh.y, sh.z, ($ * 0.05 + tt * 0.085) * (1 - 0.9 * q.k(3, 1, 5)));
          let W = r.p.y;
          ((v.u.uReach.value = q.k(2, 0.9, 3.4, bt.lin)),
            (v.u.uA.value = 0.95 * q.k(2, 0.8, 1.8) * K(1, 0.3, q.k(2, 4.2, 5.6)) * (1 - q.k(3, 0.5, 3))));
          let D = (1.1 / t.H) * Math.tan((a.fov * Math.PI) / 360);
          ((v.u.uPx.value = D), (v.mesh.visible = v.u.uA.value > 0.002));
          let z = [kt((170 - W) / 120) * q.k(1, 1, 3), q.k(1, 3, 6) * kt((900 - W) / 500), q.k(3, 2, 6)];
          (m.forEach((O, I) => {
            ((O.u.uA.value = z[I] * [1.1, 1.3, 3.4][I]),
              (O.u.uPx.value = D * [1.1, 1.3, 1.6][I]),
              (O.mesh.visible = z[I] > 0.002));
          }),
            m[0].u.uC.value.set(0, Ct(r.p.z - 60, -120, 30)),
            m[1].u.uC.value.set(0, -120),
            (g.u.uRiver.value = q.k(2, 4, 7, bt.io3)),
            (u.main.u.uStream.value = q.k(2, 4.2, 6.6, bt.lin) * (1 - q.k(3, 2, 5))),
            (g.u.uR0.value = Math.max(0.3, W * 0.5)));
          let pt = 0,
            ht = -46,
            gt = (t.H * 0.5) / Math.tan((a.fov * Math.PI) / 360),
            dt = r.p.y;
          for (let O of [u.main, u.mirror])
            (O.u.uFocus.value.set(pt, ht), (O.u.uProj.value = gt), (O.mesh.visible = dt < 900 && nt > 0));
          ((u.mirror.mesh.visible = dt < 260 && nt > 0),
            (f.u.uProj.value = h.u.uProj.value = d.u.uProj.value = gt),
            d.u.uFocus.value.set(0, -600),
            d.u.uHole.value.set(0, -260, 1e3, 1e3),
            (d.mesh.visible = q.p[3] > 0.2),
            f.u.uFocus.value.set(0, -120),
            h.u.uFocus.value.set(0, -260),
            h.u.uHole.value.set(0, -120, dt < 800 ? 330 : 0, 330),
            (f.mesh.visible = q.p[3] > 0 && dt < 1400),
            (h.mesh.visible = q.p[3] > 0.05),
            p.u.uM.value.copy(ut));
          let Kt = 11,
            Ot = (q.t + 3) / Kt;
          for (let O of [p.main, p.mirror]) {
            let I = O.material.uniforms;
            ((I.uM.value = ut),
              (I.uPage.value = [14, 5, 1, 7, 11, 13, 10, 2][Math.floor(Ot) % 8]),
              (I.uW.value = Ot % 1),
              (I.uL.value = K(0.6, 0.95, q.k(1, 0, 2))));
          }
          p.main.visible = p.mirror.visible = dt < 400;
          {
            let O = q.k(1, 2.4, 4) * (1 - q.k(2, 0, 0.8)),
              I = q.k(2, 0.8, 2) * (1 - q.k(3, 0, 0.8)),
              et = q.k(3, 0.3, 1.6),
              Tt = e.w / 1920,
              vt = y.u,
              zt = (Ft, wt, mt, Dt, it) => {
                let Rt = (Ft - e.x0) / e.w,
                  xt = (wt - e.y0) / e.h,
                  Wt = mt / e.w,
                  Xt = Dt / e.h;
                (vt.uBox.value.set(Rt + Wt / 2, xt + Xt / 2, Wt / 2, Xt / 2), (vt.uA.value = it));
              };
            et > 0.01
              ? zt(-100, 660, 900, 480, 0.74 * et)
              : zt(-100, -100, 900, 360, Math.max(0.45 * O, 0.72 * I));
          }
          let Ut = bt.lin;
          (E.show(q.k(0, 0.5, 2.2, Ut), { style: "rise", q: q.k(1, 0, 0.8, Ut) }),
            T.show(q.k(1, 2.6, 4.4, Ut), { style: "rise", q: q.k(2, 0, 0.7, Ut) }),
            _.show(q.k(1, 3.8, 5.2, Ut), { style: "blur", q: q.k(2, 0, 0.5, Ut) }),
            R.show(q.k(2, 0.9, 2.5, Ut), { style: "rise", q: q.k(2, 3.7, 4.4, Ut) }),
            L.show(q.k(2, 1.7, 2.7, Ut), { style: "blur", q: q.k(2, 3.6, 4.1, Ut) }),
            k.show(q.k(2, 4.5, 6.1, Ut), { style: "rise", q: q.k(3, 0, 0.7, Ut) }),
            P.show(q.k(2, 5.4, 6.6, Ut), { style: "blur", q: q.k(3, 0, 0.5, Ut) }),
            C.show(q.k(3, 4.9, 6.9, Ut), { style: "rise" }),
            A.show(q.k(3, 6.4, 7.6, Ut), { style: "fade" }),
            G.update(Math.max(0, q.since(3) - B) * KA, q.k(3, 1, 2.6, Ut), q),
            i.audio.param("hum", Ct(0.15 + 0.3 * Et + 0.4 * rt)),
            Z("rise", q.p[1] > 0.02, () => i.sfx("riser", { gain: 0.5 }), q),
            Z("wh", q.at(2) > 0.9, () => i.sfx("whoosh", { gain: 0.9 }), q),
            Z("mil", q.p[3] > 0.04, () => i.sfx("rise", { gain: 0.7 }), q));
        },
        render(q, st) {
          (a.updateMatrixWorld(),
            w.multiplyMatrices(a.projectionMatrix, a.matrixWorldInverse).invert(),
            t.draw(M, a, s, { color: 0 }),
            (g.u.uRefl.value = s.texture),
            g.u.uRes.value.set(o.width, o.height),
            t.draw(S, a, o, { color: 0 }),
            v.mesh.visible && t.draw(v.scene, a, o, { clear: !1 }));
          for (let V of m) V.mesh.visible && t.draw(V.scene, a, o, { clear: !1 });
          f.mesh.visible && t.draw(f.scene, a, o, { clear: !1 });
          for (let V of [h, d]) V.mesh.visible && t.draw(V.scene, a, o, { clear: !1 });
          (y.render(o),
            t.post(o, q, {
              exposure: 1,
              bloom: K(0.5, 0.85, st.k(1, 0, 2)),
              threshold: 0.6,
              radius: 0.9,
              tone: "aces",
              contrast: 1.06,
              saturation: 1.1,
              vignette: 0.3,
              grain: 0.028,
              halation: 0.4,
              lift: [-0.002, 0.003, 0.0125],
              time: st.t,
            }));
          let ct = st.k(3, 0.6, 2.4);
          (ct > 0.001 && ((N.u.k.value = ct), N.render(q)), n.render(q));
        },
        portal: {
          in(q) {
            let st = Ct(q.enter),
              ct = [
                [-1, 1],
                [1, 1],
                [1, -1],
                [-1, -1],
              ],
              V = kt(Ct(st / 0.35));
            return {
              c: H.map(
                (nt, Mt) => (
                  lt.set(nt[0], nt[1], 0).applyMatrix4(ut).project(a),
                  [K(ct[Mt][0], lt.x, V), K(ct[Mt][1], lt.y, V)]
                ),
              ),
              a: 1 - kt((st - 0.5) / 0.42),
              shade: K(1, 0.96, st),
            };
          },
        },
      };
    },
  };

export { g5 };
