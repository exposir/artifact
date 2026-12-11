/**
 * [INPUT]: 依赖 three；依赖 engine/math 的插值、随机与缓动函数；依赖 engine/gfx 的 GLSL 片段；依赖 engine/fonts 的字体族。
 * [OUTPUT]: 提供蜂群世界常量、地形纹理、噪声纹理与纸片数据纹理生成器。
 * [POS]: 05-swarm 的世界数据与着色器基础层。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */

import * as THREE from "three";
import { Ct, K, bt, kt, ze } from "../../engine/math";
import { Fe } from "../../engine/gfx";
import { Ln } from "../../engine/fonts";
export var HA = 2.3,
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
export function s5(i) {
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
export function a5(i) {
  let t = i.target({ w: 256, h: 256, mips: !0, wrap: THREE.RepeatWrapping, type: THREE.HalfFloatType }),
    e =
      i.pass(`float h(vec2 p,float s){p=mod(p,s);vec3 a=fract(vec3(p.xyx)*.1031+s*.013);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
  float vn(vec2 p,float s){vec2 i=floor(p),f=p-i;f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h(i,s),h(i+vec2(1,0),s),f.x),mix(h(i+vec2(0,1),s),h(i+vec2(1,1),s),f.x),f.y);}
  float fb(vec2 u,float s){float a=.5,r=0.,n=0.;for(int i=0;i<5;i++){r+=a*vn(u*s+float(i)*s*.5,s);n+=a;s*=2.;a*=.52;}return r/n;}
  void main(){ o=vec4(fb(vUv,8.),fb(vUv.yx,11.),fb(vUv,13.),fb(vUv.yx,17.)); o=clamp((o-.5)*1.6+.5,0.,1.); }`);
  return (e.render(t), e.dispose(), t);
}
export var vc = 1024,
  Rr = 576;
export function r5(i) {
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
          let A: [number, number][] = [0.4, 2.3, 4.4].map((N): [number, number] => [
            360 + Math.cos(N) * 200,
            290 + Math.sin(N) * 200,
          ]);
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
              (e.beginPath(),
              e.moveTo(...(C[A].slice(0, 2) as [number, number])),
              e.lineTo(...(C[N[G][1]].slice(0, 2) as [number, number])),
              e.stroke());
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
