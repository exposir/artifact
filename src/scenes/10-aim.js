import * as THREE from "three";
import { Ct, Fn, K, Si, Ve, bt, kt, ze } from "../engine/math.js";
import { Bn, Fe } from "../engine/gfx.js";

var FR = { x0: -6, x1: 14, y0: -1.45, y1: 2.05, z0: -2.1, z1: 2.4 },
  N0 = new THREE.Vector3(-0.46, 0.36, 1).normalize(),
  $v =
    Bn +
    `
float vn2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash12(i),hash12(i+vec2(1,0)),f.x),mix(hash12(i+vec2(0,1)),hash12(i+vec2(1,1)),f.x),f.y);}
float fb2(vec2 p){return vn2(p)*.5+vn2(p*2.03+7.1)*.25+vn2(p*4.1+3.7)*.125+vn2(p*8.3+1.9)*.0625;}
`,
  Zv = `
uniform float uTime; uniform vec3 uSun; uniform float uGlow;
const float ZW=2.4; const vec3 SUNC=vec3(1.,.74,.45)*11.; const vec3 SKYC=vec3(.86,.88,.92)*.62; const vec3 SHOJ=vec3(1.,.86,.66);
float arch(vec2 q,float b){ float cx=mod(q.x+.35,2.3)-1.15; float w=.64; float Yc=.92; float d=q.y>Yc?length(vec2(cx,q.y-Yc))-w:abs(cx)-w; return smoothstep(b,-b,d)*smoothstep(-.62-b,-.62+b,q.y); }
float bars(vec2 q,float b){ float cx=mod(q.x+.35,2.3)-1.15; float a=smoothstep(.012-b,.012+b,abs(cx)); float by=mod(q.y+.62,.515)-.2575; by=.2575-abs(by); a*=smoothstep(.01-b,.01+b,by); return mix(1.,a,clamp(.03/b,0.,1.)); }
float gobo(vec2 q){ vec2 w=vec2(sin(uTime*.5+q.y*.7),cos(uTime*.43+q.x*.5))*.07; float n=vn2(q*1.35+w+3.)*.62+vn2(q*3.4+w*2.)*.38; return mix(.22,1.,smoothstep(.36,.6,n)); }
float win(vec3 p){ float t=(ZW-p.z)/uSun.z; if(t<0.) return 0.; vec2 q=p.xy+uSun.xy*t; float b=.006+.008*t; return arch(q,b)*bars(q,b)*gobo(q)*step(-6.2,q.x)*step(q.x,14.); }
float ao(vec3 p){ float a=1.; a*=.45+.55*smoothstep(0.,.9,p.y+1.45); a*=.5+.5*smoothstep(0.,.8,2.05-p.y); a*=.5+.5*smoothstep(0.,.7,p.z+2.1); a*=.6+.4*smoothstep(0.,.5,ZW-p.z); return a; }
vec3 amb(vec3 p,vec3 n){ float dz=ZW-p.z; float row=.75+.25*cos((p.x+.35-1.15)*2.732)*exp(-dz*.55); vec3 c=SKYC*(.12+.88*max(0.,.5+.5*n.z)*row/(1.+dz*.42));
 float dx=max(14.-p.x,0.); c+=SHOJ*max(0.,.45+.55*n.x)*1.25/(1.+dx*dx*.16); c+=vec3(1.,.66,.4)*(max(0.,.4-.6*n.z)*.16*exp(-max(p.z+2.1,0.)*.5)+max(0.,.35-.65*n.y)*.14); return c*smoothstep(-9.,3.,p.x); }
vec3 light(vec3 p,vec3 n){ return amb(p,n)*ao(p)+SUNC*max(dot(n,uSun),0.)*win(p+n*.004); }
vec3 sheetCol(vec2 yz,float fw){ float r=length(yz); vec3 c=vec3(.93,.92,.89); float k=0.; for(int i=1;i<=5;i++) k=max(k,smoothstep(fw*1.1+.0016,.0016,abs(r-float(i)*.08))); c=mix(c,vec3(.10,.105,.115),k*.86); c=mix(c,vec3(.62,.40,.14),smoothstep(fw+.026,.026,r)); return c; }
vec3 skyOut(vec3 d){ float h=clamp(d.y*2.2+.1,0.,1.); vec3 c=mix(vec3(1.25,.98,.7),vec3(.62,.68,.76),h); return c*mix(3.2,5.2,smoothstep(-.3,.9,d.x)); }
// cheap radiance of the room along a ray, for the floor's reflection
vec3 roomRay(vec3 o,vec3 d,float rough){ float tx=d.x>0.?(14.-o.x)/d.x:(-6.-o.x)/d.x; float tz=d.z>0.?(2.4-o.z)/d.z:(-2.1-o.z)/d.z; float ty=(2.05-o.y)/max(d.y,1e-3); float t=min(tx,min(tz,ty)); vec3 p=o+d*t; vec3 c,sc=vec3(0.); float sm=0.;
 float ts=(10.-o.x)/d.x; if(d.x>0.&&ts>0.&&ts<t){ vec3 s=o+d*ts; float b=.02+rough*ts; sm=smoothstep(b,-b,abs(s.z)-.8)*smoothstep(b,-b,abs(s.y)-.45); if(sm>.0) sc=vec3(.9,.88,.84)*(amb(s,vec3(-1,0,0))+SUNC*.4*uSun.x*-1.*win(s)+.12); }
 if(t==tz&&d.z>0.){ float a=arch(p.xy,.03+rough*t*.5); c=mix(vec3(.10,.09,.08),skyOut(d),a); }
 else if(t==tx&&d.x>0.){ float b=.02+rough*t*.4; float gz=abs(mod(p.z+.06,.92)-.46); float gy=abs(mod(p.y+.375,1.15)-.575); float l=smoothstep(.46-.02-b,.46-.02+b,gz); l=max(l,smoothstep(.575-.02-b,.575-.02+b,gy)); c=SHOJ*uGlow*(.55+.3*smoothstep(-1.,1.,p.y)+.9*exp(-dot(p.zy-vec2(.35,.25),p.zy-vec2(.35,.25))*.55))*(1.-l*.6/(1.+b*8.)); if(p.y<-.95) c*=.15; }
 else if(t==tz){ c=vec3(.42,.39,.34)*(amb(p,vec3(0,0,1))*ao(p)+SUNC*uSun.z*win(p)); }
 else { c=vec3(.06,.05,.045); }
 return mix(c,sc,sm); }
`,
  bb =
    "precision highp float; in vec3 position,normal; uniform mat4 modelMatrix,viewMatrix,projectionMatrix; uniform mat3 normalMatrix; out vec3 vP,vN,vO; void main(){ vec4 w=modelMatrix*vec4(position,1.); vP=w.xyz; vO=position; vN=normalize(mat3(modelMatrix)*normal); gl_Position=projectionMatrix*viewMatrix*w; }",
  kR =
    "precision highp float; precision highp int; in vec3 vP,vN,vO; out vec4 o; uniform vec3 uCam;" + $v + Zv;
function wb(i, t) {
  let e = new THREE.Scene(),
    n = {
      uTime: { value: 0 },
      uSun: { value: N0 },
      uGlow: { value: 1.9 },
      uCam: { value: new THREE.Vector3() },
    },
    o = ($, tt = {}, W = bb, D = {}) =>
      new THREE.RawShaderMaterial({
        glslVersion: THREE.GLSL3,
        vertexShader: W,
        fragmentShader: kR + $,
        uniforms: { ...n, ...tt },
        side: THREE.DoubleSide,
        ...D,
      }),
    s = ($, tt) => {
      let W = new THREE.Mesh($, tt);
      return (e.add(W), W);
    },
    a = ($, tt, W = 1, D = 1) => new THREE.PlaneGeometry($, tt, W, D),
    { x0: r, x1: l, y0: c, y1: u, z0: f, z1: h } = FR,
    d = l - r,
    p = u - c,
    x = h - f,
    v = (r + l) / 2,
    m = (c + u) / 2,
    g = (f + h) / 2,
    b = s(
      a(d, x),
      o(`
   void main(){ vec3 n=vec3(0,1,0); float w=.125; float row=floor((vP.z+10.)/w); float off=hash11(row)*3.; float L=2.4; float id=floor((vP.x+off)/L); float h=hash12(vec2(row,id)); vec2 fz=vec2(fract((vP.z+10.)/w),fract((vP.x+off)/L));
    float fw=fwidth(vP.z)/w; float fx=fwidth(vP.x)/L; float seam=1.-smoothstep(.0,.025+fw,min(fz.x,1.-fz.x))*smoothstep(0.,.0015+fx,min(fz.y,1.-fz.y)); seam*=clamp(.35/fw,0.,1.);
    float g=fb2(vec2(vP.x*1.6+h*31.,vP.z*34.+h*9.)); float g2=vn2(vec2(vP.x*9.+h*17.,vP.z*150.)); vec3 alb=mix(vec3(.17,.105,.06),vec3(.36,.235,.135),g*.8+.25*g2*clamp(.1/fw,0.,1.))*(.72+.5*h); alb*=1.-seam*.75;
    vec3 c=alb*light(vP,n); vec3 V=normalize(uCam-vP); float bump=(vn2(vec2(vP.x*2.3,vP.z*5.))-.5)*.010+(h-.5)*.005; vec3 nn=normalize(vec3(bump,1.,(vn2(vP.xz*vec2(1.3,9.)+4.)-.5)*.03+(hash12(vec2(row,id)+3.)-.5)*.009)); vec3 R=reflect(-V,nn); R.y=abs(R.y); float f=.045+.62*pow(1.-max(dot(nn,V),0.),4.2); f*=1.-seam*.6; f*=.7+.3*g; vec3 R2=normalize(R+vec3((hash12(gl_FragCoord.xy+uTime)-.5)*.05,0.,0.)*0.+vec3(0.,0.,.0)); c+=roomRay(vP+vec3(0,.002,0),R2,.09)*f;
    o=vec4(c,1.); }`),
    );
  ((b.rotation.x = -Math.PI / 2), b.position.set(v, c, g));
  let y = "float gr=fb2(vP.xy*1.7+vP.z)*.22+fb2(vP.xy*9.+vP.z*3.)*.1; vec3 alb=vec3(.50,.465,.41)*(.84+gr);";
  s(
    a(d, p),
    o(
      `void main(){ vec3 n=vec3(0,0,1); ${y} float panel=smoothstep(.004+fwidth(vP.y),.0,abs(vP.y+.62)-.012); float low=step(vP.y,-.62); float px=abs(mod(vP.x,1.15)-.575); float stile=smoothstep(.06+fwidth(vP.x),.06,.575-px); alb=mix(alb,vec3(.13,.085,.055)*(.8+.5*fb2(vec2(vP.x*14.,vP.y*1.5))),low); float grv=smoothstep(.006+fwidth(vP.x),.006,abs(.575-px-.06)); alb*=1.-low*grv*.5; alb*=1.-panel*.6; float bs=step(vP.y,-1.3); alb=mix(alb,vec3(.07,.05,.035),bs); o=vec4(alb*light(vP,n),1.); }`,
    ),
  ).position.set(v, m, f);
  let M = s(
    a(d, p),
    o(`void main(){ vec3 n=vec3(0,0,-1); ${y} alb*=.9; vec3 d=normalize(vP-uCam); float b=fwidth(vP.x)*.7+.001; float a=arch(vP.xy,b);
    vec3 c=alb*light(vP,n); float rim=arch(vP.xy,.09)-a; c*=1.-.35*clamp(rim,0.,1.); vec3 q=vP+d*(.3/max(d.z,.05)); float a2=arch(q.xy,b+.004); vec3 jamb=vec3(.55,.5,.43)*(1.1+.9*max(d.x,0.)); vec3 sk=skyOut(d); float tr=fb2(q.xy*.9+vec2(uTime*.012,0.)+d.xy*4.); float tl=smoothstep(.35,.75,tr+.25-q.y*.22); sk=mix(sk,vec3(.34,.30,.22)*1.2,tl*.75); float br=bars(vP.xy+d.xy*.12,b+.003); sk*=mix(.07,1.,br); vec3 in_=mix(jamb,sk,a2); c=mix(c,in_,a); float low=step(vP.y,-.74); c=mix(c,vec3(.12,.08,.05)*light(vP,n),low*(1.-a)); o=vec4(c,1.); }`),
  );
  ((M.rotation.y = Math.PI), M.position.set(v, m, h));
  let w = s(
    a(d, x),
    o(
      "void main(){ vec3 n=vec3(0,-1,0); float w=.2; float s=fract(vP.z/w); vec3 alb=vec3(.16,.11,.075)*(.7+.6*fb2(vec2(vP.x*1.5,vP.z*18.)))*(1.-.6*smoothstep(.06,.0,min(s,1.-s))); o=vec4(alb*light(vP,n),1.); }",
    ),
  );
  ((w.rotation.x = Math.PI / 2), w.position.set(v, u, g));
  let E = o(
    "void main(){ vec3 n=normalize(vN); if(dot(n,uCam-vP)<0.) n=-n; vec3 alb=vec3(.11,.072,.045)*(.7+.7*fb2(vec2(vP.z*1.4+vP.x*5.,vP.y*14.+vP.x*9.))); vec3 c=alb*light(vP,n); vec3 V=normalize(uCam-vP); c+=amb(vP,reflect(-V,n))*.05*pow(1.-max(dot(n,V),0.),3.)*3.; o=vec4(c,1.); }",
  );
  for (let $ = 0; $ < 9; $++)
    (s(new THREE.BoxGeometry(0.13, 0.2, x), E).position.set(-4.95 + $ * 2.3, u - 0.1, g),
      s(new THREE.BoxGeometry(0.13, p, 0.09), E).position.set(-4.95 + $ * 2.3, m, f + 0.045),
      s(new THREE.BoxGeometry(0.13, p, 0.09), E).position.set(-4.95 + $ * 2.3, m, h - 0.045));
  let T = s(
    a(x, p),
    o(
      `uniform float uPass; void main(){ vec2 u=vP.zy; float gz=.46-abs(mod(u.x+.06,.92)-.46); float gy=.575-abs(mod(u.y+.375,1.15)-.575); float fw=fwidth(u.x)+.0005; float bar=max(smoothstep(.02+fw,.02,gz),smoothstep(.02+fw,.02,gy)); float gz2=.23-abs(mod(u.x+.06,.46)-.23), gy2=.19166-abs(mod(u.y+.375,.38333)-.19166); bar=max(bar,max(smoothstep(.006+fw,.006,gz2),smoothstep(.006+fw,.006,gy2))*.9*(1.-uPass)); bar*=1.-uPass; float fib=fb2(u*vec2(26.,9.))*.5+fb2(u*vec2(7.,40.)+9.)*.5+vn2(u*130.)*.16;
    float br=0.; vec2 q=u+vec2(sin(uTime*.4)*.02,cos(uTime*.33)*.015); float bn=fb2(q*vec2(1.1,1.6)+2.); br=smoothstep(.43,.58,bn)*smoothstep(-.9,.9,u.y)*.42; vec3 pap=mix(SHOJ,vec3(1.,.80,.52),.45*exp(-dot(u-vec2(.35,.25),u-vec2(.35,.25))*.3))*uGlow*(.5+.5*smoothstep(-1.2,1.3,u.y)+1.25*exp(-dot(u-vec2(.35,.25),u-vec2(.35,.25))*.55))*(.82+.36*fib)*(1.-br)*(1.-.52*uPass); vec3 c=mix(pap,vec3(.05,.035,.022),bar); float low=step(u.y,-.95)*(1.-uPass); c=mix(c,vec3(.10,.066,.04)*amb(vP,vec3(-1,0,0))*1.6,low); o=vec4(c,1.); }`,
      { uPass: { value: 0 } },
    ),
  );
  ((T.rotation.y = -Math.PI / 2), T.position.set(l, m, g));
  let _ = s(a(x, p), o(`void main(){ vec3 n=vec3(1,0,0); ${y} o=vec4(alb*light(vP,n)*.6,1.); }`));
  ((_.rotation.y = Math.PI / 2), _.position.set(r, m, g));
  let R = { uHit: { value: new THREE.Vector4(0, 0.1745, 0, 0) }, uHole: { value: 0 } },
    k = s(
      a(1.6, 0.9, 64, 36),
      o(
        `uniform vec4 uHit; uniform float uHole; void main(){ vec3 n=normalize(vN); vec3 V=normalize(uCam-vP); bool bk=dot(n,V)<0.; if(bk) n=-n; float fw=fwidth(length(vO.xy)); float r=length(vO.xy-uHit.xy); float ang=atan(vO.x-uHit.x,vO.y-uHit.y); float tear=.009+.004*vn2(vec2(ang*2.5,3.)); if(uHole>.5&&r<tear) discard; vec3 alb=sheetCol(vO.xy,fw); alb*=.985+.03*vn2(vP.yz*240.);
    if(uHole>.5){ alb*=1.-.45*smoothstep(tear+.012,tear,r); float cr=smoothstep(.0035,.0,abs(sin(ang*2.5+1.))*r*.5)*smoothstep(.07,.01,r); alb*=1.-cr*.4; }
    vec3 c=alb*(light(vP,n)*1.15+vec3(1.,.93,.82)*(.62+.22*vO.x+.16*vO.y)); float tl=win(vP-n*.01)*max(dot(-n,uSun),0.); c+=alb*vec3(1.,.8,.55)*tl*1.2; c+=alb*SHOJ*.22*(bk?4.:.5);
    float gl=uHit.w*(exp(-r*r*900.)*2.2+exp(-r*9.)*.16)*(.75+.25*sin(uTime*3.)); c+=vec3(1.,.82,.5)*gl; o=vec4(c,1.); }`,
        R,
        `precision highp float; in vec3 position,normal; uniform mat4 modelMatrix,viewMatrix,projectionMatrix; uniform float uTime; uniform vec4 uHit; out vec3 vP,vN,vO;
   float wv(vec2 q){ float r=length(q-uHit.xy); float t=uHit.z; float a=uHit.w; float y=a*.02*exp(-t*1.5)*exp(-r*1.7)*sin(r*26.-t*24.)*smoothstep(r-.02,r+.1,t*1.1+.02); y+=a*.018*exp(-t*2.)*exp(-r*r*40.)*cos(t*31.); y+=.004*sin(uTime*.9+q.y*2.2)*(q.x+.45); return y; }
   void main(){ vec2 q=position.yx; float e=.01; float y=wv(q); float yy=(wv(q+vec2(e,0))-y)/e, yz=(wv(q+vec2(0,e))-y)/e; vP=vec3(10.+y,q.x,q.y); vO=vec3(q,0.); vN=normalize(vec3(-1.,yy,yz)); gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`,
      ),
    );
  k.frustumCulled = !1;
  let P = o(
      "void main(){ vec3 n=normalize(vN); vec3 V=normalize(uCam-vP); vec3 R=reflect(-V,n); vec3 alb=vec3(.62,.46,.22); vec3 c=alb*(amb(vP,R)*.9*ao(vP)+.04)+alb*SUNC*.10*pow(max(dot(R,uSun),0.),14.)*win(vP+n*.02)*4.+alb*SUNC*.12*max(dot(n,uSun),0.)*win(vP); o=vec4(c,1.); }",
    ),
    C = ($, tt, W, D, z, pt, ht, gt = P) => {
      let dt = new THREE.Vector3($, tt, W),
        Kt = new THREE.Vector3(D, z, pt),
        Ot = dt.distanceTo(Kt),
        Ut = s(new THREE.CylinderGeometry(ht, ht, Ot, 14, 1), gt);
      return (
        Ut.position.copy(dt).lerp(Kt, 0.5),
        Ut.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), Kt.clone().sub(dt).normalize()),
        Ut
      );
    };
  C(10.02, -0.47, -0.8, 10.02, -0.47, 0.8, 0.01);
  for (let $ of [-0.62, 0.62])
    (C(10.03, 0.5, $, 9.75, c, $ * 1.18, 0.012), C(10.03, 0.5, $, 10.5, c, $ * 1.1, 0.012));
  C(10.03, 0.5, -0.62, 10.03, 0.5, 0.62, 0.009);
  for (let $ of [-0.8, 0.8]) s(new THREE.BoxGeometry(0.03, 0.05, 0.06), P).position.set(10, -0.45, $ * 0.9);
  let A = s(
    a(2.2, 1.6),
    new THREE.RawShaderMaterial({
      glslVersion: THREE.GLSL3,
      transparent: !0,
      depthWrite: !1,
      vertexShader: bb,
      fragmentShader:
        "precision highp float; in vec3 vO; out vec4 o; void main(){ float d=length(vO.xy*vec2(.95,1.4)); o=vec4(0.,0.,0.,.42*smoothstep(1.,.1,d)); }",
    }),
  );
  ((A.rotation.x = -Math.PI / 2), A.position.set(10.1, c + 0.004, 0));
  let N = { uDraw: { value: 1 }, uVib: { value: 0 } },
    G =
      "uniform float uDraw,uVib; vec3 limb(float u){ float a=abs(u); float y=sign(u)*(mix(.86,.77,uDraw)*sin(a*1.5708*.93)+.0); float x=.035*smoothstep(0.,.2,a)-mix(.13,.36,uDraw)*pow(a,2.3)+mix(.10,.055,uDraw)*pow(a,9.)+uVib*.02*a*a; return vec3(x,y,0.); }",
    B = 120,
    ot = 14,
    ut = [],
    lt = [];
  for (let $ = 0; $ <= B; $++) for (let tt = 0; tt < ot; tt++) ut.push(($ / B) * 2 - 1, (tt / ot) * Ve, 0);
  for (let $ = 0; $ < B; $++)
    for (let tt = 0; tt < ot; tt++) {
      let W = $ * ot + tt,
        D = $ * ot + ((tt + 1) % ot);
      lt.push(W, D, W + ot, D, D + ot, W + ot);
    }
  let Z = new THREE.BufferGeometry();
  (Z.setAttribute("position", new THREE.Float32BufferAttribute(ut, 3)), Z.setIndex(lt));
  let H = s(
    Z,
    o(
      `void main(){ vec3 n=normalize(vN); vec3 V=normalize(uCam-vP); if(dot(n,V)<0.) n=-n; float a=abs(vO.x); float g=fb2(vec2(vO.x*30.,vO.y*1.2+vO.x*3.)); vec3 alb=mix(vec3(.085,.045,.022),vec3(.20,.11,.05),g); float lam=smoothstep(.75,1.,abs(sin(vO.y))); alb=mix(alb,vec3(.34,.25,.15),lam*.7*smoothstep(.12,.2,a)); float grip=smoothstep(.115,.105,a); float wrap=sin(vO.x*520.); alb=mix(alb,vec3(.05,.035,.026)*(1.+.35*wrap),grip); float ring=smoothstep(.006,.003,abs(a-.118))+smoothstep(.006,.003,abs(a-.96)); alb=mix(alb,vec3(.6,.42,.18),clamp(ring,0.,1.));
    vec3 R=reflect(-V,n); float fr=.04+.5*pow(1.-max(dot(n,V),0.),4.); vec3 c=alb*light(vP,n); c+=(amb(vP,R)*1.1+SUNC*.35*pow(max(dot(R,uSun),0.),38.)*win(vP+vec3(0,0,.05)))*fr*(1.-grip*.8)*1.6; c+=vec3(1.,.8,.5)*.05*exp(-length(vP.yz)*9.)*max(0.,-n.x*.4+.6); o=vec4(c,1.); }`,
      N,
      `precision highp float; in vec3 position; uniform mat4 viewMatrix,projectionMatrix; out vec3 vP,vN,vO; ${G}
    void main(){ float u=position.x,t=position.y; float a=abs(u); vec3 c=limb(u); vec3 d=normalize(limb(u+.004)-limb(u-.004)); vec3 nx=normalize(vec3(d.y,-d.x,0.)); if(abs(u)<.001) nx=vec3(1,0,0); float tz=mix(.019,.007,pow(a,1.3)), tx=mix(.0085,.0035,a); float gr=smoothstep(.16,.04,a); tz=mix(tz,.015,gr); tx=mix(tx,.021,gr); tx*=smoothstep(1.003,.985,a); tz*=smoothstep(1.003,.985,a); float ct=cos(t),st=sin(t); vP=c+nx*tx*st+vec3(0,0,1)*tz*ct; vN=normalize(nx*st*tz+vec3(0,0,1)*ct*tx); vO=vec3(u,t,0.); gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`,
    ),
  );
  H.frustumCulled = !1;
  let Y = { uFlex: { value: 0 }, uHot: { value: 1 } },
    q =
      "precision highp float; in vec3 position,normal; uniform mat4 modelMatrix,viewMatrix,projectionMatrix; uniform float uFlex; out vec3 vP,vN,vO; void main(){ vec3 p=position; float u=-p.x/.8; p.z+=uFlex*(sin(u*3.1416)-.4); vec4 w=modelMatrix*vec4(p,1.); vP=w.xyz; vO=position; vN=normalize(mat3(modelMatrix)*normal); gl_Position=projectionMatrix*viewMatrix*w; }",
    st = new THREE.Group();
  e.add(st);
  let ct = o(
      "uniform float uHot; void main(){ vec3 n=normalize(vN); vec3 V=normalize(uCam-vP); if(dot(n,V)<0.) n=-n; float u=-vO.x/.8; vec3 alb=vec3(.045,.042,.04); if(vO.x>-.045) alb=vec3(.55,.40,.18); if(u>.985) alb=vec3(.6,.5,.35); vec3 R=reflect(-V,n); vec3 c=alb*light(vP,n)+amb(vP,R)*(.06+.4*pow(1.-max(dot(n,V),0.),4.)); float inl=smoothstep(.55,.98,dot(n,V)); c+=vec3(1.,.8,.47)*uHot*(inl*2.6+.35)*(.85+.15*sin(uTime*9.+u*20.)); o=vec4(c,1.); }",
      Y,
      q,
    ),
    V = o(
      "uniform float uHot; void main(){ vec3 n=normalize(vN); vec3 V=normalize(uCam-vP); if(dot(n,V)<0.) n=-n; float b=abs(sin(vO.x*700.)); vec3 alb=vec3(.82,.77,.68)*(.8+.2*b); vec3 c=alb*(light(vP,n)+.5*SUNC*max(dot(-n,uSun),0.)*win(vP)); c+=vec3(1.,.8,.5)*uHot*.12; o=vec4(c,1.); }",
      Y,
      q,
    );
  {
    let $ = new THREE.CylinderGeometry(0.0034, 0.0034, 0.8, 14, 24, !0);
    ($.rotateZ(Math.PI / 2), $.translate(-0.4, 0, 0), st.add(new THREE.Mesh($, ct)));
    let tt = new THREE.CylinderGeometry(2e-4, 0.0052, 0.05, 14, 1);
    (tt.rotateZ(-Math.PI / 2), tt.translate(0, 0, 0));
    let W = new THREE.Mesh(tt, ct);
    st.add(W);
    let D = new THREE.Shape();
    (D.moveTo(-0.63, 0.003),
      D.lineTo(-0.75, 0.003),
      D.lineTo(-0.775, 0.02),
      D.quadraticCurveTo(-0.7, 0.021, -0.63, 0.003));
    for (let z = 0; z < 3; z++) {
      let pt = new THREE.ShapeGeometry(D, 10);
      pt.rotateX((z * Ve) / 3 + 0.5);
      let ht = new THREE.Mesh(pt, V);
      st.add(ht);
    }
    st.children.forEach((z) => (z.frustumCulled = !1));
  }
  let ft = 1500,
    nt = ze(11),
    Mt = new Float32Array(ft * 4);
  for (let $ = 0; $ < ft; $++)
    ((Mt[$ * 4] = nt()), (Mt[$ * 4 + 1] = nt()), (Mt[$ * 4 + 2] = nt()), (Mt[$ * 4 + 3] = nt()));
  let Et = new THREE.BufferGeometry();
  (Et.setAttribute("position", new THREE.BufferAttribute(new Float32Array(ft * 3), 3)),
    Et.setAttribute("aR", new THREE.BufferAttribute(Mt, 4)));
  let at = { uPx: { value: 1 } },
    rt = new THREE.Points(
      Et,
      new THREE.RawShaderMaterial({
        glslVersion: THREE.GLSL3,
        transparent: !0,
        depthWrite: !1,
        blending: THREE.CustomBlending,
        blendSrc: THREE.OneFactor,
        blendDst: THREE.OneFactor,
        uniforms: { ...n, ...at },
        vertexShader: `precision highp float; in vec4 aR; uniform mat4 viewMatrix,projectionMatrix; uniform float uPx; uniform vec3 uCam; out vec3 vC; ${$v}${Zv}
    void main(){ vec3 p=vec3(-3.+16.*aR.x,-1.3+3.1*aR.y,-1.9+4.2*aR.z); float t=uTime; p+=vec3(sin(t*.21+aR.w*40.)*.22+sin(t*.5+aR.x*70.)*.05,sin(t*.17+aR.x*30.)*.16+cos(t*.6+aR.z*50.)*.03,cos(t*.19+aR.y*50.)*.2); vec4 v=viewMatrix*vec4(p,1.); gl_Position=projectionMatrix*v; float d=-v.z; float coc=abs(1./d-.28)*5.+1.; float s=(.0016+.0024*aR.w*aR.w)*projectionMatrix[1][1]*uPx/max(d,.1); float sz=max(s*coc,1.); float e=min(1.,(s*s)/(sz*sz)*2.4+.015)*smoothstep(.15,.5,d); float l=win(p)+.03; float fs=.55+.45*pow(max(dot(normalize(p-uCam),uSun),0.),2.)*2.; vC=vec3(1.,.8,.55)*l*e*fs*3.2*(.6+.4*sin(t*1.3+aR.w*90.)); gl_PointSize=min(sz*2.,26.); if(d<.1) gl_Position=vec4(2.); }`,
        fragmentShader:
          "precision highp float; in vec3 vC; out vec4 o; void main(){ float r=length(gl_PointCoord-.5)*2.; float a=smoothstep(1.,.55,r); if(a<=0.) discard; o=vec4(vC*a,0.); }",
      }),
    );
  ((rt.frustumCulled = !1), e.add(rt));
  let U = i.target({ scale: 0.5 }),
    j = i.pass(
      $v +
        Zv.replace("uniform float uTime;", "") +
        `uniform vec3 uCam,uR,uU,uF; uniform vec2 uTan; uniform float uSteps,uFade;
   float ign(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); }
   void main(){ vec2 n=vUv*2.-1.; vec3 d=normalize(uF+uR*n.x*uTan.x+uU*n.y*uTan.y); vec3 a=(vec3(-6.,-1.45,-2.1)-uCam)/d,b=(vec3(14.,2.05,2.4)-uCam)/d; vec3 hi=max(a,b); float t1=min(hi.x,min(hi.y,hi.z)); float ts=(10.-uCam.x)/d.x; if(ts>0.&&ts<t1){ vec3 s=uCam+d*ts; if(abs(s.y)<.45&&abs(s.z)<.8) t1=ts; } t1=max(t1,0.); float N=uSteps; float j=ign(gl_FragCoord.xy+mod(floor(uTime*60.),64.)*vec2(5.588,3.17)); vec3 acc=vec3(0.); float mu=dot(d,uSun); float ph=.35+.65*pow(max(.5+.5*mu,0.),2.2); float prev=0.; for(float i=0.;i<N;i++){ float f=(i+j)/N; float t=t1*f*f*(.35+.65)+0.; float dt=t1*2.*f/N; vec3 p=uCam+d*t; float den=.75+.5*vn2(p.xz*1.1+vec2(uTime*.05,p.y*1.3)); acc+=SUNC*win(p)*den*dt; float dx=14.-p.x; acc+=SHOJ*.20*dt/(1.+dx*dx*.3); }
    o=vec4(acc*.0155*ph*uFade,1.); }`,
      {
        uCam: n.uCam,
        uSun: n.uSun,
        uGlow: n.uGlow,
        uR: new THREE.Vector3(),
        uU: new THREE.Vector3(),
        uF: new THREE.Vector3(),
        uTan: new THREE.Vector2(),
        uSteps: 16,
        uFade: 1,
      },
    ),
    J = i.pass(
      "uniform sampler2D tA; uniform vec2 uPx; void main(){ vec3 c=texture(tA,vUv).rgb*.25; c+=(texture(tA,vUv+uPx*vec2(1.2,.4)).rgb+texture(tA,vUv+uPx*vec2(-1.2,-.4)).rgb+texture(tA,vUv+uPx*vec2(-.4,1.2)).rgb+texture(tA,vUv+uPx*vec2(.4,-1.2)).rgb)*.1875; o=vec4(c,1.); }",
      { tA: null, uPx: new THREE.Vector2() },
      { blending: THREE.AdditiveBlending, transparent: !0 },
    ),
    Pt = ($, tt, W) => {
      let D = Math.abs($);
      return [
        0.035 * 1 - K(0.13, 0.36, tt) * D ** 2.3 + K(0.1, 0.055, tt) * D ** 9 + W * 0.02 * D * D,
        Math.sign($) * K(0.86, 0.77, tt) * Math.sin(((D * Math.PI) / 2) * 0.93),
      ];
    };
  return {
    scene: e,
    arrow: st,
    bowU: N,
    arU: Y,
    shU: R,
    shojiU: T.material.uniforms,
    U: n,
    limb: Pt,
    vol: j,
    set($) {
      ((n.uTime.value = $.t), n.uCam.value.copy($.cam), (at.uPx.value = i.H * 0.5));
    },
    draw($, tt, W, D = 1) {
      i.draw(e, $, tt, { clear: !0 });
      let z = $.matrixWorld.elements;
      (j.u.uR.value.set(z[0], z[1], z[2]),
        j.u.uU.value.set(z[4], z[5], z[6]),
        j.u.uF.value.set(-z[8], -z[9], -z[10]),
        j.u.uTan.value.set(1 / $.projectionMatrix.elements[0], 1 / $.projectionMatrix.elements[5]),
        (j.u.uTime.value = W.t),
        (j.u.uSteps.value = Math.round(16 * W.q)),
        (j.u.uFade.value = D),
        j.render(U),
        (J.u.tA.value = U.texture),
        J.u.uPx.value.set(1 / U.width, 1 / U.height),
        J.render(tt));
    },
  };
}
var DR = new THREE.Vector3(0.66, 0.15, 0.7).normalize(),
  Mb = `
vec3 skyDawn(vec3 d,vec3 sun,float alt){ float mu=max(dot(d,sun),0.); float az=max(dot(normalize(d.xz+1e-4),normalize(sun.xz)),0.); float h=max(d.y+alt*.02,0.); float hz=exp(-h*8.); float hz2=exp(-h*2.8);
 vec3 zen=mix(vec3(.040,.052,.078),vec3(.008,.010,.015),alt); vec3 c=mix(zen,vec3(.215,.212,.225),hz2*.8*(1.-alt*.8)); c=mix(c,mix(vec3(.245,.262,.292),vec3(.90,.68,.47),pow(az,3.2)),hz*.85*(1.-alt*.7)); c+=vec3(1.,.66,.36)*(pow(mu,8.)*.24+pow(mu,60.)*.9)*(1.-alt*.6)+vec3(1.,.62,.30)*(pow(mu,420.)*1.6+pow(mu,3000.)*3.+smoothstep(.99988,.99993,mu)*12.)*(1.-alt*.6); return c; }`,
  Jv =
    Bn +
    `
vec3 noised(vec2 p){ vec2 i=floor(p),f=fract(p); vec2 u=f*f*f*(f*(f*6.-15.)+10.),du=30.*f*f*(f*(f-2.)+1.); float a=hash12(i),b=hash12(i+vec2(1,0)),c=hash12(i+vec2(0,1)),d=hash12(i+vec2(1,1)); return vec3(a+(b-a)*u.x+(c-a)*u.y+(a-b-c+d)*u.x*u.y,du*(vec2(b-a,c-a)+(a-b-c+d)*u.yx)); }
const mat2 M2=mat2(.8,-.6,.6,.8);
// height in metres, gradient in yz
vec3 terr(vec2 p,float lod){ float r=length(p); float cap=clamp(r/7000.,.0006,1.); float s=0.; vec2 d=vec2(0.); vec2 g=vec2(0.); float a=1250.; float f=1./7600.; vec2 q=p*f+vec2(3.1,7.7); mat2 m=mat2(1.,0.,0.,1.); vec2 dd=vec2(0.);
 for(int i=0;i<12;i++){ float wl=1./f; float fade=smoothstep(lod*1.5,lod*4.,wl); if(fade<=0.) break; float own=min(a,cap*1500.*.62); own=min(a,max(a*.0,cap*1500.*pow(.5,max(0.,float(i)-log2(1./cap)*.9)))); vec3 n=noised(q); dd+=m*n.yz; if(i<7){ float sg=n.x>.5?-1.:1.; float v=1.-abs(2.*n.x-1.); float v2=v*v*(1.6-.6*v); vec3 rd=vec3(v2,(3.2*v-1.8*v*v)*sg*2.*n.yz); float rk=i<5?.85:.5; n=mix(n,vec3(rd.x*.95+.02,rd.yz*.6),rk); } vec2 nd=m*n.yz; float k=1./(1.+dot(dd,dd)*.4); s+=own*(n.x-.46)*k*fade; g+=own*nd*f*k*fade; a*=.47; f*=2.02; q=M2*q*2.02; m=m*transpose(M2); }
 float base=-2.2-.135*r*1./(1.+r/7200.); float bg=-.135/((1.+r/7200.)*(1.+r/7200.)); float side=smoothstep(.10,.6,abs(p.y)/(abs(p.x)+30.)); float sm=mix(.86,2.6,side); s*=sm; g*=sm; return vec3(base+s,g+(r>1.?p/r*bg:vec2(0.))); }
`,
  UR = `float terrLo(vec2 p,float lod){ return terr(p,lod).x; }
 float sunShadow(vec2 w,float h0,float dist){ vec2 L=normalize(uSun.xz); float tn=uSun.y/length(uSun.xz); float m=-1.; float st=dist*.035+6.; float t=st*.6; for(int i=0;i<4;i++){ float hh=terrLo(w+L*t,max(dist*.05,t*.22)+6.)-(h0+t*tn); m=max(m,hh/(t*.10+2.)); t*=2.2; } return 1.-smoothstep(-.35,.45,m); }`;
function Sb(i) {
  let n = [],
    o = [];
  for (let h = 0; h <= 250; h++) for (let d = 0; d <= 300; d++) n.push(h / 250, d / 300, 0);
  for (let h = 0; h < 250; h++)
    for (let d = 0; d < 300; d++) {
      let p = h * 301 + d;
      o.push(p, p + 1, p + 300 + 1, p + 1, p + 300 + 2, p + 300 + 1);
    }
  let s = new THREE.BufferGeometry();
  (s.setAttribute("position", new THREE.Float32BufferAttribute(n, 3)), s.setIndex(o));
  let a = {
      uTime: { value: 0 },
      uSun: { value: DR },
      uPos: { value: new THREE.Vector3() },
      uYaw: { value: 0 },
      uR0: { value: 1 },
      uFade: { value: 1 },
      uAlt: { value: 0 },
      uPxA: { value: 0.001 },
    },
    r = `uniform vec3 uPos,uSun; uniform float uTime,uAlt,uPxA;
   vec3 fog(vec3 c,vec3 rel,float dist){ vec3 d=rel/dist; float h0=uPos.y; float H=105.; float base=-600.; float a=(h0-base)/H; float b=(h0+rel.y-base)/H; float od; float dy=rel.y; float e0=exp(-clamp(a,-8.,30.)),e1=exp(-clamp(b,-8.,30.)); float avg=abs(dy)>1.?H*(e1-e0)/(-dy):e0; od=avg*dist*.00027; float haze=dist/50000.*max(.5,exp(-max(h0,0.)/9000.)); float f=1.-exp(-od); float f2=1.-exp(-haze); float mu=max(dot(d,uSun),0.); vec3 mist=mix(vec3(.185,.20,.225),vec3(1.02,.81,.59),pow(mu,3.4)*.95); vec3 hz=skyDawn(normalize(vec3(d.x,max(d.y,.015),d.z)),uSun,uAlt); c=mix(c,hz,f2); return mix(c,mist,clamp(f,0.,.94)); }`,
    l = new THREE.RawShaderMaterial({
      glslVersion: THREE.GLSL3,
      side: THREE.DoubleSide,
      uniforms: a,
      vertexShader: `precision highp float; in vec3 position; uniform mat4 viewMatrix,projectionMatrix; uniform vec3 uPos; uniform float uYaw,uR0; out vec3 vRel; ${Jv}
    void main(){ float r=uR0*(exp(position.x*log(340000./uR0))); float an=uYaw+(position.y-.5)*3.3; vec2 off=vec2(cos(an),-sin(an))*r; vec2 w=uPos.xz+off; float lod=r*3.3/300.; vec3 h=terr(w,lod); float y=h.x-dot(w,w)/(2.*6371000.); vRel=vec3(off.x,y-uPos.y,off.y); gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*vRel,1.); }`,
      fragmentShader: `precision highp float; in vec3 vRel; out vec4 o; ${Jv}${Mb}${r}${UR}
    void main(){ float dist=length(vRel); vec2 w=uPos.xz+vRel.xz; float px=dist*uPxA; vec3 h=terr(w,px*.9); vec3 n=normalize(vec3(-h.y,1.,-h.z)); float slope=1.-n.y; float nl=max(dot(n,uSun),0.); float f1=noised(w/900.).x,f2=noised(w/130.+3.).x; float f3=mix(.5,hash12(floor(w/9.)),smoothstep(6.,1.,px));
     float bs=-2.2-.135*length(w)/(1.+length(w)/7200.); float up=(h.x-bs)/(120.+.05*length(w)); vec3 rock=vec3(.150,.148,.150),grass=vec3(.072,.076,.072),forest=vec3(.028,.032,.032),snow=vec3(.80,.80,.80); float f4=noised(w/34.+9.).x; vec3 a=mix(grass*(.75+.5*f4),rock*(.7+.6*f2),smoothstep(.06,.30,slope+f2*.1)); float fo=smoothstep(.40,.72,f1*.55+f2*.3+f4*.2)*smoothstep(.26,.08,slope); a=mix(a,forest*(.7+.6*f3),fo*.9); a=mix(a,snow,smoothstep(.05,1.05,up*.55+f2*.5+f4*.14-.12+h.x/2600.)*smoothstep(.5,.22,slope)*.85);
      float occ=mix(.18,1.,smoothstep(-.9,1.1,up)); float shd=mix(.35,1.,smoothstep(-.6,.3,up))*sunShadow(w,h.x,dist); nl*=mix(.02,1.,shd); float amb=(.5+.5*n.y)*occ; vec3 c=a*(vec3(.33,.39,.49)*amb*.50+vec3(1.,.81,.62)*nl*9.5+vec3(1.,.78,.54)*1.6*pow(1.-max(dot(n,-vRel/dist),0.),4.)*pow(max(dot(vRel/dist,uSun),0.),2.)*shd+vec3(.30,.32,.36)*max(0.,-dot(n,uSun)*.5+.5)*.06);
     // still water in the low ground
     o=vec4(fog(c,vRel,dist),1.); }`,
    }),
    c = new THREE.Mesh(s, l);
  c.frustumCulled = !1;
  let u = new THREE.Scene();
  u.add(c);
  let f = i.pass(
    Mb +
      Jv +
      `uniform vec3 uR,uU,uF,uSun; uniform vec2 uTan; uniform float uAlt; float fb(vec2 p){ return noised(p).x*.5+noised(p*2.1+3.).x*.25+noised(p*4.3+7.).x*.125+noised(p*8.7).x*.0625; }
   void main(){ vec2 n=vUv*2.-1.; vec3 d=normalize(uF+uR*n.x*uTan.x+uU*n.y*uTan.y); vec3 c=skyDawn(d,uSun,uAlt); if(d.y>.01){ vec2 q=d.xz/(d.y+.09); q=vec2(q.x*.35,q.y*1.1)*.7; float cl=fb(q+vec2(uTime*.01,0.)); float m=smoothstep(.46,.8,cl)*smoothstep(.0,.12,d.y)*(1.-uAlt); float mu=max(dot(d,uSun),0.); c=mix(c,mix(vec3(.22,.225,.24),vec3(1.1,.76,.48),pow(mu,2.5)),m*.26*smoothstep(.9996,.997,mu)); } o=vec4(c,1.); }`,
    {
      uR: new THREE.Vector3(),
      uU: new THREE.Vector3(),
      uF: new THREE.Vector3(),
      uSun: a.uSun,
      uTan: new THREE.Vector2(),
      uAlt: a.uAlt,
    },
  );
  return {
    U: a,
    scene: u,
    draw(h, d, p, x, v, m, g) {
      ((a.uTime.value = p),
        a.uPos.value.copy(x),
        (a.uYaw.value = v),
        (a.uAlt.value = m),
        (a.uR0.value = Math.max(0.25, g * 0.25)));
      let b = h.matrixWorld.elements;
      (f.u.uR.value.set(b[0], b[1], b[2]),
        f.u.uU.value.set(b[4], b[5], b[6]),
        f.u.uF.value.set(-b[8], -b[9], -b[10]),
        f.u.uTan.value.set(1 / h.projectionMatrix.elements[0], 1 / h.projectionMatrix.elements[5]),
        (f.u.uTime.value = p),
        (a.uPxA.value = 2 / h.projectionMatrix.elements[5] / i.H),
        f.render(d, !0));
      let y = h.near,
        S = h.far;
      ((h.near = Math.max(0.05, g * 0.05)),
        (h.far = 6e5),
        h.updateProjectionMatrix(),
        i.draw(u, h, d, { clear: !1 }),
        (h.near = y),
        (h.far = S),
        h.updateProjectionMatrix());
    },
  };
}
var Ha = THREE.Vector3;
function Eb(i) {
  let t = i.r,
    e = i.target({ w: 2048, h: 2048, type: THREE.HalfFloatType }),
    n = i.target({ w: 2048, h: 2048, type: THREE.HalfFloatType, mips: !0 }),
    o =
      "vec3 disc2dir(vec2 uv){ vec2 q=(uv*2.-1.)*1.18; float r2=min(dot(q,q),1.999); float z=1.-r2; float k=sqrt(max(2.-r2,0.)); return vec3(z,q.y*k,q.x*k); }",
    s = i.pass(
      Fe +
        o +
        `
   vec2 crat(vec3 p,float f,float dens,float seed){ vec3 q=p*f; vec3 b=floor(q-.5); float h=0.,al=0.; for(int k=0;k<8;k++){ vec3 c=b+vec3(k&1,(k>>1)&1,(k>>2)&1); vec3 rn=hash33(c+seed); if(rn.z*1.37-floor(rn.z*1.37)>dens) continue; vec3 ct=c+.5+(rn-.5)*.55; ct=normalize(ct)*f; float R=.16+.26*rn.x*rn.x; float d=length(q-ct)/R; if(d>2.6) continue; float fresh=rn.y; float bowl=d<1.?(-.75+1.05*d*d*d):0.; bowl=max(bowl,-.45); float rim=.36*exp(-(d-1.)*(d-1.)*(d<1.?30.:6.)); float pk=(R>.3?1.:0.)*.28*exp(-d*d*36.); float w=R/f; h+=(bowl*smoothstep(1.06,.94,d)+rim+pk)*w*(.16+.62*fresh*fresh); al+=(fresh>.86?1.:0.)*(.55*exp(-d*1.4)+.2*smoothstep(1.,.6,d))*(.5+.5*R); } return vec2(h,al); }
   void main(){ vec3 p=disc2dir(vUv); float mare=0.; { vec3 w=p+.16*vec3(fbm(p*2.3+1.),fbm(p*2.3+5.),fbm(p*2.3+9.))-.08; float a=0.; a=max(a,1.-smoothstep(.30,.42,length(w-normalize(vec3(.75,.50,-.42))))); a=max(a,1.-smoothstep(.20,.30,length(w-normalize(vec3(.80,.42,.22))))); a=max(a,1.-smoothstep(.20,.31,length(w-normalize(vec3(.86,.14,.42))))); a=max(a,1.-smoothstep(.12,.19,length(w-normalize(vec3(.66,.24,.72))))); a=max(a,1.-smoothstep(.26,.44,length(w-normalize(vec3(.72,.05,-.62))))); a=max(a,1.-smoothstep(.12,.25,length(w-normalize(vec3(.88,-.26,-.28))))); a=max(a,1.-smoothstep(.13,.22,length(w-normalize(vec3(.78,-.12,.60))))); mare=a; }
    float h=0.,al=0.; float rough=mix(1.,.16,mare); vec2 c; c=crat(p,3.6,.5*rough,3.); h+=c.x*.45; al+=c.y*.5; c=crat(p,7.5,.55*rough+.02,11.); h+=c.x*.62; al+=c.y*.8; c=crat(p,15.,.55*rough+.04,19.); h+=c.x*.8; al+=c.y*.8; c=crat(p,31.,.5*rough+.05,23.); h+=c.x*.95; al+=c.y*.5; c=crat(p,63.,.5*rough+.07,31.); h+=c.x; al+=c.y*.3; c=crat(p,128.,.5*rough+.1,41.); h+=c.x; c=crat(p,250.,.5,53.); h+=c.x*.9; h+=(fbm(p*9.)-.5)*.022*rough+(fbm(p*40.)-.5)*.004;
    float n=fbm(p*6.+3.); float n2=fbm(p*34.); float alb=mix(.60+.16*(n-.5)+.12*(n2-.5),.27+.10*(n-.5)+.06*(n2-.5),mare); alb+=al*.16*(1.-mare*.5); 
    // one big rayed crater in the south
    vec3 ty=normalize(vec3(.70,-.69,-.10)); float td=acos(clamp(dot(p,ty),-1.,1.)); vec3 tx=normalize(cross(ty,vec3(0,1,0))),tz=cross(tx,ty); float an=atan(dot(p,tz),dot(p,tx)); float ray=pow(vnoise(vec2(an*5.,td*1.2)),2.2)+.7*pow(vnoise(vec2(an*13.+3.,td*2.)),3.); alb+=ray*.36*exp(-td*1.55)*smoothstep(.04,.10,td); float d=td/.052; h+=(d<1.?(-.8+1.1*d*d*d):0.)*.03*smoothstep(1.1,.9,d)+.018*exp(-(d-1.)*(d-1.)*9.)+.012*exp(-d*d*40.); alb+=.18*smoothstep(1.3,.8,d);
    o=vec4(h,alb,mare,1.); }`,
    ),
    a = i.pass(
      o +
        "uniform sampler2D tA; void main(){ vec2 px=vec2(1./2048.); vec3 p=disc2dir(vUv); float hx=texture(tA,vUv+vec2(px.x,0)).r,hX=texture(tA,vUv-vec2(px.x,0)).r,hy=texture(tA,vUv+vec2(0,px.y)).r,hY=texture(tA,vUv-vec2(0,px.y)).r; vec3 a=disc2dir(vUv+vec2(px.x,0))*(1.+hx)-disc2dir(vUv-vec2(px.x,0))*(1.+hX); vec3 b=disc2dir(vUv+vec2(0,px.y))*(1.+hy)-disc2dir(vUv-vec2(0,px.y))*(1.+hY); vec3 n=normalize(cross(a,b)); if(dot(n,p)<0.) n=-n; float h0=texture(tA,vUv).r; float occ=0.; for(int i=0;i<8;i++){ float an=float(i)*.785; vec2 d=vec2(cos(an),sin(an)); occ+=max(0.,texture(tA,vUv+d*px*5.).r-h0)+max(0.,texture(tA,vUv+d*px*14.).r-h0)*.6; } n-=p*dot(n,p)*0.; vec4 t=texture(tA,vUv); o=vec4(n,t.g*(1.-clamp(occ*3.,0.,.22))); }",
      { tA: null },
    ),
    r = i.target({ w: 2048, h: 1024, type: THREE.HalfFloatType, mips: !0, wrap: THREE.RepeatWrapping }),
    l = i.pass(
      Fe +
        `float fb(vec3 p){ float a=.5,s=0.; for(int i=0;i<7;i++){ s+=a*vnoise(p); p=p*2.03+vec3(1.7,9.2,3.1); a*=.52; } return s; }
   void main(){ float lo=(vUv.x-.5)*6.28318,la=(vUv.y-.5)*3.14159; vec3 p=vec3(cos(la)*cos(lo),sin(la),cos(la)*sin(lo)); float land=fb(p*1.9+vec3(4.3,1.2,7.7)); float w1=fb(p*2.6+9.),w2=fb(p*2.6+21.); vec3 q=p*3.1+vec3(w1,w2*.6,w1-w2)*1.9; float cl=fb(q); float fine=fb(p*16.+vec3(w1*3.,w2*3.,0.)); float band=.10*cos(la*6.)+.05*cos(la*12.); float wsp=fb(vec3(p.x*9.,p.y*9.,p.z*9.)+vec3(w2,w1,w2-w1)*5.); float c=smoothstep(.44,.72,cl+band*.6+(fine-.5)*.2+(wsp-.5)*.55); float cu=smoothstep(.55,.72,fb(p*26.+w1*4.))*smoothstep(.40,.52,cl); c=max(c,cu*.7); o=vec4(smoothstep(.548,.56,land),c,fine,land); }`,
    ),
    c = () => ({ uR: new Ha(), uU: new Ha(), uF: new Ha(), uTan: new THREE.Vector2() }),
    u = (nt, Mt) => {
      let Et = Mt.matrixWorld.elements,
        at = Mt.projectionMatrix.elements;
      (nt.u.uR.value.set(Et[0], Et[1], Et[2]),
        nt.u.uU.value.set(Et[4], Et[5], Et[6]),
        nt.u.uF.value.set(-Et[8], -Et[9], -Et[10]),
        nt.u.uTan.value.set(1 / at[0], 1 / at[5]));
    },
    f = i.pass(
      Fe +
        `uniform vec3 uR,uU,uF; uniform vec2 uTan; uniform float uA; float f4(vec3 p){ return vnoise(p)*.5+vnoise(p*2.1+3.)*.27+vnoise(p*4.5+7.)*.15+vnoise(p*9.4+1.)*.08; }
   void main(){ vec2 n=vUv*2.-1.; vec3 d=normalize(uF+uR*n.x*uTan.x+uU*n.y*uTan.y); vec3 ax=normalize(vec3(-.10,.80,-.60)); float b=dot(d,ax); vec3 w=d*2.4; float n1=f4(w+vec3(5.)); vec3 wq=d*4.2+vec3(n1*2.2,f4(d*3.+2.)*1.6,0.); float n2=f4(wq); float n3=f4(wq*2.7+4.); float bb=b+(n1-.5)*.10; float band=exp(-bb*bb/.045); float core=exp(-bb*bb/.0075); float lane=smoothstep(.40,.66,n2*.7+n3*.3)*exp(-pow((b+(n2-.5)*.16)/.10,2.)); vec3 c=vec3(.0016,.0017,.0020); c+=vec3(.0150,.0148,.0150)*band*(.65+.35*n3); c+=vec3(.046,.041,.0355)*core*(.6+.5*n3); c*=1.-.6*lane; o=vec4(c*uA,1.); }`,
      { ...c(), uA: 1 },
    ),
    h = ze(5),
    d = 11e3,
    p = new Float32Array(d * 3),
    x = new Float32Array(d * 4);
  for (let nt = 0; nt < d; nt++) {
    let Mt = h() * 2 - 1,
      Et = h() * Ve,
      at = Math.sqrt(1 - Mt * Mt);
    {
      let j = at * Math.cos(Et),
        J = Mt,
        Pt = at * Math.sin(Et);
      if (nt > 5200) {
        let D = Math.hypot(-0.1, 0.8, -0.6),
          z = (j * -0.1 + J * 0.8 + Pt * -0.6) / D,
          pt = z * (1 - (0.1 + 0.25 * h()));
        ((j -= (-0.1 / D) * pt), (J -= (0.8 / D) * pt), (Pt -= (-0.6 / D) * pt));
        let ht = Math.hypot(j, J, Pt);
        ((j /= ht), (J /= ht), (Pt /= ht));
      }
      p.set([j, J, Pt], nt * 3);
    }
    let rt = Math.pow(h(), 7) * (nt > 5200 ? 0.35 : 1),
      U = h();
    x.set([rt, U, h(), 0.35 + 0.65 * h()], nt * 4);
  }
  let v = new THREE.BufferGeometry();
  (v.setAttribute("position", new THREE.BufferAttribute(p, 3)),
    v.setAttribute("aS", new THREE.BufferAttribute(x, 4)));
  let m = { uTime: { value: 0 }, uA: { value: 1 }, uPx: { value: 1 } },
    g = {
      transparent: !0,
      depthWrite: !1,
      depthTest: !1,
      blending: THREE.CustomBlending,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneFactor,
      glslVersion: THREE.GLSL3,
    },
    b = new THREE.Points(
      v,
      new THREE.RawShaderMaterial({
        ...g,
        uniforms: m,
        vertexShader:
          "precision highp float; in vec3 position; in vec4 aS; uniform mat4 viewMatrix,projectionMatrix; uniform float uTime,uA,uPx; out vec3 vC; void main(){ vec4 v=vec4(mat3(viewMatrix)*position*1000.,1.); gl_Position=projectionMatrix*v; gl_Position.z=gl_Position.w*.9; float s=(1.35+aS.x*2.6)*uPx; gl_PointSize=s+1.2; vec3 col=mix(vec3(1.,.80,.60),vec3(.80,.88,1.),aS.y); vC=col*(.085+.95*aS.x)*aS.w*(1.1+.25*sin(uTime*(1.+aS.z*2.)+aS.z*90.))*uA*3.1; }",
        fragmentShader:
          "precision highp float; in vec3 vC; out vec4 o; void main(){ float r=length(gl_PointCoord-.5)*2.; o=vec4(vC*exp(-r*r*3.2)*smoothstep(1.,.8,r),0.); }",
      }),
    );
  b.frustumCulled = !1;
  let y = 520,
    S = new Float32Array(y * 4),
    M = new THREE.InstancedBufferGeometry();
  for (let nt = 0; nt < y; nt++) S.set([h(), h(), h(), h()], nt * 4);
  (M.setAttribute("position", new THREE.Float32BufferAttribute([0, -1, 0, 1, -1, 0, 1, 1, 0, 0, 1, 0], 3)),
    M.setIndex([0, 1, 2, 0, 2, 3]),
    M.setAttribute("aR", new THREE.InstancedBufferAttribute(S, 4)),
    (M.instanceCount = y));
  let w = {
      uTr: { value: 0 },
      uLen: { value: 0 },
      uA: { value: 0 },
      uRes: { value: new THREE.Vector2() },
      uCol: { value: new Ha(1, 0.93, 0.84) },
    },
    E = new THREE.Mesh(
      M,
      new THREE.RawShaderMaterial({
        ...g,
        side: THREE.DoubleSide,
        uniforms: w,
        vertexShader:
          "precision highp float; in vec3 position; in vec4 aR; uniform mat4 viewMatrix,projectionMatrix; uniform float uTr,uLen,uA; uniform vec2 uRes; out vec2 vU; out vec3 vC; void main(){ float L=44.; float x=mod(aR.x*L-uTr,L)-L*.35; float an=aR.y*6.28318; float ra=1.6+13.*sqrt(aR.z); vec3 p=vec3(x,cos(an)*ra,sin(an)*ra); vec3 q=p+vec3(uLen*(1.+aR.w),0.,0.); vec4 a=projectionMatrix*vec4(mat3(viewMatrix)*p,1.),b=projectionMatrix*vec4(mat3(viewMatrix)*q,1.); float ok=step(.1,a.w)*step(.1,b.w); vec2 s=a.xy/a.w*uRes,t=b.xy/b.w*uRes; vec2 d=t-s; float l=length(d); d=l>1e-3?d/l:vec2(1,0); vec2 n=vec2(-d.y,d.x); float w=(1.1+.7*aR.w*step(.8,aR.w)); vec2 c=mix(s-d*w,t+d*w,position.x)+n*position.y*w; vU=vec2(position.x,position.y); gl_Position=ok>.5?vec4(c/uRes,0.,1.):vec4(2.,2.,2.,1.); float fd=smoothstep(L*.63,L*.3,x)*smoothstep(-L*.35,-L*.2,x)*smoothstep(0.,2.,a.w); vC=mix(vec3(1.,.84,.66),vec3(.86,.91,.97),aR.w)*uA*.62*fd*(.2+.8*aR.w*aR.w)/(1.+l*.012); }",
        fragmentShader:
          "precision highp float; in vec2 vU; in vec3 vC; out vec4 o; void main(){ float a=exp(-vU.y*vU.y*2.4)*smoothstep(0.,.1,vU.x)*smoothstep(1.,.6,vU.x); o=vec4(vC*a,0.); }",
      }),
    );
  E.frustumCulled = !1;
  let T = new THREE.Scene();
  T.add(b, E);
  let _ = i.pass(
    Fe +
      `uniform vec3 uR,uU,uF,uSun,uO; uniform vec2 uTan; uniform float uC,uA,uPxA,uSpin; uniform sampler2D tE;
   vec4 em(vec3 p){ float lo=atan(p.z,p.x),la=asin(clamp(p.y,-1.,1.)); return textureLod(tE,vec2(lo/6.28318+.5,la/3.14159+.5),0.); }
   float fine(vec3 p){ return vnoise(p*180.)*.5+vnoise(p*430.)*.3+vnoise(p*1100.)*.2; }
   void main(){ vec2 n=vUv*2.-1.; vec3 d=normalize(uF+uR*n.x*uTan.x+uU*n.y*uTan.y); float b=dot(uO,d); float disc=b*b-uC; float mu=dot(d,uSun); vec3 c=vec3(0.); float al=0.;
    float tca=-b; vec3 pc=uO+d*tca; float rm=length(pc); float H=.0072; 
    if(disc>0.&&-b-sqrt(disc)>0.){ float t=-b-sqrt(disc); vec3 p=normalize(uO+d*t); vec3 pr=vec3(p.x*cos(uSpin)-p.y*sin(uSpin),p.x*sin(uSpin)+p.y*cos(uSpin),p.z); pr=vec3(pr.y,pr.z,pr.x); vec4 m=em(pr); float px=t*uPxA; float det=smoothstep(.006,.0006,px); float fn=0.; if(det>0.) fn=(fine(pr)-.5)*det; float nl=dot(p,uSun); float day=smoothstep(-.10,.22,nl); float land=smoothstep(.4,.6,m.r+fn*.8); vec3 alb=mix(vec3(.010,.017,.030),mix(vec3(.10,.085,.055),vec3(.055,.06,.035),m.b),land); vec3 V=-d; vec3 hv=normalize(V+uSun); float nv=max(dot(p,V),0.); vec3 warm=mix(vec3(1.,.55,.30),vec3(1.,.94,.86),smoothstep(-.02,.24,nl)); vec3 sunl=warm*3.0*smoothstep(-.04,.30,nl)*(.05+max(nl,0.)); c=alb*sunl*1.3; float gl=pow(max(dot(p,hv),0.),70.)*(1.-land); c+=warm*gl*.9*day;
      float cl=clamp(m.g+fn*1.1*smoothstep(.05,.6,m.g+.1),0.,1.); vec4 m2=vec4(0.); float cs=em(normalize(pr+vec3(0.,0.,0.)+vec3(.004,.002,.004))).g; vec3 cc=vec3(.86,.85,.83)*(sunl*.62*(1.-.35*clamp(cs-cl+.2,0.,1.))+warm*.05*day); c=mix(c,cc,cl*.93);
      float path=1./max(nv,.06); float air=1.-exp(-.105*path); vec3 ac=mix(vec3(.50,.57,.68),vec3(.95,.60,.36),exp(-max(nl,0.)*9.))*.42; c=mix(c,ac*day*smoothstep(-.12,.5,nl),air*.5); al=1.; c+=vec3(.006,.007,.009); }
    // thin bright air at the limb
    { vec3 pn=normalize(pc); float alt=max(rm-1.,0.); float hit=disc>0.&&-b-sqrt(disc)>0.?1.:0.; float dens=exp(-alt/H); float nl=dot(pn,uSun); float lit=smoothstep(-.22,.18,nl); vec3 ac=mix(vec3(1.,.55,.28),vec3(.66,.74,.84),smoothstep(-.05,.30,nl)); float fw=.5+1.6*pow(max(mu,0.),5.); float a=dens*lit*fw; float w=smoothstep(-.06,.10,tca); if(hit<.5){ c+=ac*(a*.62+exp(-alt/(H*2.4))*lit*.05)*w; al=max(al,clamp(dens*1.2,0.,1.)*w); } }
    o=vec4(c,al)*uA; }`,
    { ...c(), uSun: N0, uO: new Ha(), uC: 0, uA: 1, uPxA: 0.001, uSpin: 0, tE: null },
    { blending: THREE.CustomBlending, transparent: !0 },
  );
  ((_.material.blendSrc = THREE.OneFactor), (_.material.blendDst = THREE.OneMinusSrcAlphaFactor));
  let R = new THREE.Scene(),
    L =
      "precision highp float; in vec3 position; uniform mat4 viewMatrix,projectionMatrix; uniform vec4 uS; out vec3 vN,vP; void main(){ vN=position; vP=uS.xyz+position*uS.w; gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*vP,1.); }",
    k = new THREE.SphereGeometry(1, 160, 100),
    P = new THREE.SphereGeometry(1, 96, 64),
    C = {
      uS: { value: new THREE.Vector4() },
      uSun: { value: new Ha(-0.2, 0.3, 1).normalize() },
      tN: { value: null },
      uTouch: { value: 0 },
      uTime: { value: 0 },
      uE: { value: 1 },
      uLib: { value: 0 },
    },
    A = new THREE.Mesh(
      k,
      new THREE.RawShaderMaterial({
        glslVersion: THREE.GLSL3,
        uniforms: C,
        vertexShader: L,
        fragmentShader: `precision highp float; in vec3 vN,vP; out vec4 o; uniform vec4 uS; uniform vec3 uSun; uniform sampler2D tN; uniform float uTouch,uTime,uE,uLib;
   void main(){ vec3 p=normalize(vN); vec3 f=vec3(-p.x,p.y,-p.z); float cl=cos(uLib),sl=sin(uLib); f.xz=mat2(cl,-sl,sl,cl)*f.xz; float x=max(f.x,-.28); vec2 q=f.zy/sqrt(1.+x); vec2 uv=q/1.18*.5+.5; vec4 t=texture(tN,uv); vec3 nn=t.xyz; nn.xz=mat2(cl,sl,-sl,cl)*nn.xz; vec3 n=normalize(vec3(-nn.x,nn.y,-nn.z)); vec3 V=normalize(-vP); float ng=dot(p,uSun); float relief=mix(1.15,1.0,smoothstep(.05,.7,ng)); n=normalize(mix(p,n,relief)); float nl=max(dot(n,uSun),0.)*smoothstep(-.10,.16,ng); float nv=max(dot(n,V),.08); float ls=nl/(nl+nv*.8+.08)*.62+nl*.62; float al=t.a; al=al*al*1.25+.03; vec3 alb=al*vec3(1.,.955,.895); vec3 c=alb*ls*vec3(1.,.94,.85)*1.75*(.4+.6*smoothstep(-.1,.7,ng))*uE; c+=(alb*.4+.13)*vec3(.62,.64,.68)*.13*(.35+.65*max(0.,dot(p,V)))*max(0.,.5-.5*p.x)*uE; float td=length(vP-(uS.xyz-vec3(uS.w,0.,0.)))/uS.w; c+=vec3(.86,.9,1.)*uTouch*(exp(-td*td*1400.)*5.+exp(-td*14.)*.42*(.8+.2*sin(uTime*2.6))+.35*smoothstep(.012,.0,abs(td-fract(uTime*.35)*.5))*(1.-fract(uTime*.35))); o=vec4(c,1.); }`,
      }),
    );
  ((A.frustumCulled = !1),
    R.add(A),
    (A.material.transparent = !0),
    (A.material.blending = THREE.CustomBlending),
    (A.material.blendSrc = THREE.OneFactor),
    (A.material.blendDst = THREE.ZeroFactor));
  let N = (nt) => {
      let Mt = {
          uS: { value: new THREE.Vector4() },
          uSun: { value: N0 },
          uTime: { value: 0 },
          uE: { value: 1 },
        },
        Et = new THREE.Mesh(
          P,
          new THREE.RawShaderMaterial({
            glslVersion: THREE.GLSL3,
            uniforms: Mt,
            vertexShader: L,
            fragmentShader: `precision highp float; in vec3 vN,vP; out vec4 o; uniform vec3 uSun; uniform float uTime,uE; ${Fe}
     void main(){ vec3 p=normalize(vN); vec3 V=normalize(-vP); float nl=dot(p,uSun); float nv=max(dot(p,V),0.); vec3 a; float rim=.0;
      ${nt === 0 ? "float n=fbm(p*2.2+3.),n2=fbm(p*7.); a=mix(vec3(.46,.25,.14),vec3(.20,.12,.085),smoothstep(.42,.62,n+n2*.15)); a=mix(a,vec3(.85,.80,.74),smoothstep(.88,.93,abs(p.y)+n2*.08)); rim=.25;" : nt === 1 ? "float la=p.y*9.+.45*(vnoise(vec3(p.xz*3.5,p.y*9.))-.5)+.25*vnoise(vec3(p.xz*9.,p.y*30.+2.)); float b=vnoise(vec2(la,1.5))*.6+vnoise(vec2(la*2.7,4.))*.4; float tb=fbm(vec3(p.x*6.,p.y*26.,p.z*6.)); a=mix(vec3(.80,.70,.56),vec3(.45,.28,.17),smoothstep(.35,.7,b+(tb-.5)*.35)); float sp=length((p-normalize(vec3(-.75,-.33,.55)))*vec3(1.,2.,1.)); a=mix(a,vec3(.55,.25,.14),smoothstep(.24,.15,sp)); rim=.3;" : nt === 2 ? "float b=vnoise(vec2(p.y*11.,2.))*.6+vnoise(vec2(p.y*27.,5.))*.4; a=mix(vec3(.82,.70,.50),vec3(.62,.50,.33),b); vec3 rn=normalize(vec3(.18,.92,.34)); float ts=-dot(p,rn)/dot(uSun,rn); vec3 rp=p+uSun*ts; float rr=length(rp); if(ts>0.&&rr>1.35&&rr<2.25) nl*=.35; rim=.3;" : "float b=fbm(vec3(p.x*2.,p.y*9.,p.z*2.)); a=mix(vec3(.46,.55,.64),vec3(.32,.40,.50),b); rim=.45;"}
      float l=smoothstep(-.05,.9,nl); l*=l*.55+.45; a=mix(vec3(dot(a,vec3(.3,.55,.15))),a,.62); a=pow(a,vec3(1.5)); vec3 c=a*l*vec3(1.,.93,.84)*1.8*uE; c+=vec3(1.,.8,.6)*rim*pow(1.-nv,3.)*smoothstep(-.1,.5,nl)*.9*uE; c+=a*.012; o=vec4(c,1.); }`,
          }),
        );
      return ((Et.frustumCulled = !1), R.add(Et), { m: Et, u: Mt });
    },
    G = [0, 1, 2, 3].map(N),
    B = G[2].u,
    ot = new THREE.RingGeometry(1.3, 2.3, 160, 1);
  {
    let nt = new THREE.Quaternion().setFromUnitVectors(new Ha(0, 0, 1), new Ha(0.18, 0.92, 0.34).normalize());
    ot.applyQuaternion(nt);
  }
  let ut = new THREE.Mesh(
    ot,
    new THREE.RawShaderMaterial({
      glslVersion: THREE.GLSL3,
      uniforms: B,
      side: THREE.DoubleSide,
      transparent: !0,
      vertexShader: L,
      fragmentShader: `precision highp float; in vec3 vN,vP; out vec4 o; uniform vec3 uSun; uniform float uE; ${Fe} void main(){ float r=length(vN); float b=vnoise(vec2(r*26.,1.))*.5+vnoise(vec2(r*70.,3.))*.3+vnoise(vec2(r*9.,5.))*.35; float gap=smoothstep(.02,.05,abs(r-1.96)); float a=smoothstep(1.3,1.36,r)*smoothstep(2.3,2.24,r)*gap*(.35+.6*b); float t=-dot(vN,uSun); float sh=1.; if(t>0.||true){ float bb=dot(vN,uSun); float cc=dot(vN,vN)-1.; float ds=bb*bb-cc; if(ds>0.&&bb<0.) sh=mix(.06,1.,smoothstep(.06,0.,ds)); } o=vec4(vec3(.74,.62,.45)*.95*sh*uE*(.5+.6*b),1.)*a; o.a=a; }`,
    }),
  );
  ((ut.material.blending = THREE.CustomBlending),
    (ut.material.blendSrc = THREE.OneFactor),
    (ut.material.blendDst = THREE.OneMinusSrcAlphaFactor),
    (ut.frustumCulled = !1),
    R.add(ut));
  let lt = 8,
    Z = new Float32Array(lt * 3),
    H = new Float32Array(lt * 4),
    Y = new THREE.InstancedBufferGeometry();
  (Y.setAttribute("position", new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)),
    Y.setIndex([0, 1, 2, 0, 2, 3]));
  let q = new THREE.InstancedBufferAttribute(Z, 3),
    st = new THREE.InstancedBufferAttribute(H, 4);
  (q.setUsage(THREE.DynamicDrawUsage),
    st.setUsage(THREE.DynamicDrawUsage),
    Y.setAttribute("aP", q),
    Y.setAttribute("aS", st));
  let ct = { uRes: { value: new THREE.Vector2() }, uTime: { value: 0 } },
    V = new THREE.Mesh(
      Y,
      new THREE.RawShaderMaterial({
        ...g,
        depthTest: !0,
        side: THREE.DoubleSide,
        uniforms: ct,
        vertexShader:
          "precision highp float; in vec3 position,aP; in vec4 aS; uniform mat4 viewMatrix,projectionMatrix; uniform vec2 uRes; out vec2 vU; out vec4 vC; void main(){ vec4 c=projectionMatrix*vec4(mat3(viewMatrix)*aP,1.); c.xy+=position.xy*aS.w*22./uRes*c.w; vU=position.xy*22.; vC=vec4(aS.rgb,1.); gl_Position=c; if(c.w<.02) gl_Position=vec4(2.,2.,2.,1.); }",
        fragmentShader:
          "precision highp float; in vec2 vU; in vec4 vC; out vec4 o; void main(){ float r=length(vU); float w=smoothstep(22.,8.,r); vec3 c=vC.rgb*(exp(-r*r*.9)*1.+.10*exp(-r*.75)+.012/(1.+r*r*.05))*w; o=vec4(c,0.); }",
      }),
    );
  ((V.frustumCulled = !1), (V.renderOrder = 30));
  let ft = new THREE.Scene();
  return (
    ft.add(V),
    {
      bodies: R,
      moon: A,
      moonU: C,
      beads: G,
      ring: ut,
      sky: f,
      earth: _,
      kU: w,
      sU: m,
      init() {
        (s.render(e),
          (a.u.tA.value = e.texture),
          a.render(n),
          (n.texture.anisotropy = 8),
          (C.tN.value = n.texture),
          l.render(r),
          (_.u.tE.value = r.texture));
      },
      drawSky(
        nt,
        Mt,
        Et,
        { a: at = 1, stars: rt = 1, trav: U = 0, len: j = 0, streak: J = 0, clear: Pt = !0 } = {},
      ) {
        (Pt && (u(f, nt), (f.u.uA.value = at), (f.u.uTime.value = Et), f.render(Mt, !0)),
          (m.uTime.value = Et),
          (m.uA.value = rt),
          (m.uPx.value = i.H / 1080),
          (w.uTr.value = U),
          (w.uLen.value = j),
          (w.uA.value = J),
          w.uRes.value.set(i.W * 0.5, i.H * 0.5),
          (E.visible = J > 0.002),
          (b.visible = rt > 0.002),
          i.draw(T, nt, Mt, { clear: !1 }));
      },
      drawEarth(nt, Mt, Et, at, rt, U) {
        (u(_, nt),
          _.u.uO.value.copy(Et),
          (_.u.uC.value = at),
          (_.u.uA.value = rt),
          (_.u.uSpin.value = U),
          (_.u.uPxA.value = 2 / nt.projectionMatrix.elements[5] / i.H),
          _.render(Mt));
      },
      glow(nt, Mt, Et, at, rt, U, j, J) {
        ((Z[nt * 3] = Mt),
          (Z[nt * 3 + 1] = Et),
          (Z[nt * 3 + 2] = at),
          (H[nt * 4] = rt),
          (H[nt * 4 + 1] = U),
          (H[nt * 4 + 2] = j),
          (H[nt * 4 + 3] = J));
      },
      drawGlow(nt, Mt, Et, at) {
        ((Y.instanceCount = Et),
          (q.needsUpdate = st.needsUpdate = !0),
          ct.uRes.value.set(i.W * 0.5, i.H * 0.5),
          (ct.uTime.value = at),
          i.draw(ft, nt, Mt, { clear: !1 }));
      },
    }
  );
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
        } = {},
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
var BR =
    "precision highp float; in vec3 position; uniform mat4 projectionMatrix; uniform vec4 uRect; uniform float uPad,uRot; out vec2 vP; void main(){ vec2 h=uRect.zw*.5+uPad; vP=position.xy*2.*h; float s=sin(uRot),c=cos(uRot); gl_Position=projectionMatrix*vec4(uRect.xy+uRect.zw*.5+vec2(vP.x*c-vP.y*s,vP.x*s+vP.y*c),0.,1.); }",
  OR = `precision highp float; in vec2 vP; out vec4 o; uniform vec4 uRect; uniform vec3 uC,uB; uniform float uA,uRad,uSh,uPx,uBw; float sd(vec2 p,vec2 b,float r){ vec2 q=abs(p)-b+r; return length(max(q,0.))+min(max(q.x,q.y),0.)-r; }
void main(){ float d=sd(vP,uRect.zw*.5,uRad); float f=smoothstep(uPx*.6,-uPx*.6,d); float b=uBw>0.?smoothstep(uPx*.6,-uPx*.6,abs(d+uBw*.5)-uBw*.5):0.; float s=0.; if(uSh>0.){ float ds=sd(vP-vec2(0.,uSh*.35),uRect.zw*.5,uRad+2.); s=.42*exp(-max(ds,0.)/uSh*2.2)*(1.-f); } vec3 c=mix(uC,uB,b); float a=max(f,0.); o=vec4(c*a,a+s)*uA; }`,
  Qs = class {
    constructor({ c: t = [1, 1, 1], b: e = [0, 0, 0], rad: n = 0, sh: o = 0, bw: s = 0, order: a = 5 } = {}) {
      ((this.m = new THREE.RawShaderMaterial({
        glslVersion: THREE.GLSL3,
        vertexShader: BR,
        fragmentShader: OR,
        transparent: !0,
        depthTest: !1,
        depthWrite: !1,
        side: THREE.DoubleSide,
        blending: THREE.CustomBlending,
        blendSrc: THREE.OneFactor,
        blendDst: THREE.OneMinusSrcAlphaFactor,
        uniforms: {
          uRect: { value: new THREE.Vector4() },
          uC: { value: new THREE.Vector3(...t) },
          uB: { value: new THREE.Vector3(...e) },
          uA: { value: 1 },
          uRad: { value: n },
          uSh: { value: o },
          uPad: { value: o ? o * 3 : 3 },
          uPx: { value: 1 },
          uBw: { value: s },
          uRot: { value: 0 },
        },
      })),
        (this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), this.m)),
        (this.mesh.frustumCulled = !1),
        (this.mesh.renderOrder = a));
    }
    set(t, e, n, o, s = 0) {
      return ((this.m.uniforms.uRot.value = s), this.m.uniforms.uRect.value.set(t, e, n, o), this);
    }
    alpha(t) {
      return ((this.m.uniforms.uA.value = t), (this.mesh.visible = t > 0.003), this);
    }
    px(t) {
      return ((this.m.uniforms.uPx.value = t), this);
    }
  },
  Nr = (i) => [i / 255, i / 255, i / 255];
function Tb(i, t) {
  let c = new Qs({ c: Nr(222), b: Nr(160), bw: 1.5, rad: 0, sh: 0, order: 30 }),
    u = new Qs({ c: Nr(242), b: Nr(160), bw: 1.5, sh: 34, order: 29 }),
    f = new Qs({ c: Nr(198), order: 31 }),
    h = new Qs({ c: Nr(204), order: 32 }),
    d = new Qs({ c: Nr(205), order: 32 }),
    p = (b, y, S) => {
      let M = i.text(b, { x: 702, y, size: 50, font: "arial", valign: "middle", color: S });
      return ((M.mesh.renderOrder = 40), M);
    },
    x = p("Edit", 145 + 84 / 2 + 1, "#1a1a1a");
  x.x = 684;
  let m = ["Undo", "Cut", "Copy", "Paste", "Select All"].map((b, y) =>
    p(b, 241 + 90 * (y + 0.5) + 1, y === 0 ? "#959595" : "#1a1a1a"),
  );
  t.add(u, c, f, d, h, x, ...m);
  let g = [c, u, f, h, d];
  return (
    x.animate(),
    m.forEach((b) => b.animate()),
    {
      update(b, y, S, M, w, E) {
        let T = b > 0.002;
        for (let C of g) C.alpha(T ? 1 : 0).px(E);
        if (((x.mesh.visible = T), m.forEach((C) => (C.mesh.visible = T)), !T)) return;
        let _ = Ct(b / 0.18),
          R = bt.out3(Ct((b - 0.22) / 0.5)),
          L = M * 7 * Math.sin(w * 34),
          k = Math.max(2, 84 + 474 * R);
        (c.alpha(bt.out3(_)).set(650, 145, 620, 84),
          u.alpha(bt.out3(_)).set(650, 145, 620, k),
          f.alpha(Ct((b - 0.1) / 0.15)).set(656, 151, 152, 72),
          d.alpha(R > 0.4 ? 1 : 0).set(670, 601 - 0.5, 580, 2),
          R * 462 < 372 && d.alpha(0),
          (x.alpha = bt.out3(_)),
          (x.mesh.visible = x.alpha > 0.01));
        let P = 145 + k;
        (m.forEach((C, A) => {
          let N = 241 + 90 * A + 70.2;
          ((C.alpha = Ct((P - N) / 12)),
            (C.mesh.visible = C.alpha > 0.01),
            (C.mesh.position.x = C.x + (A === 0 ? L : 0)));
        }),
          h.alpha(S).set(655 + (Math.round(y) === 0 ? L : 0), 241 + 90 * Math.round(y), 610, 90));
      },
      box: { x: 650, y: 145, w: 620, h: 558 },
    }
  );
}
var ta = Math.PI / 180,
  k0 = 10 * oi,
  kr = 3844e5,
  Ab = 1737400,
  Qv = 40114e12,
  Fr = 6371e3,
  VR = kr * oi;
function fo(i) {
  let t = i.length,
    e = i.map((a) => a[0]),
    n = i.map((a) => a[1]),
    o = new Array(t).fill(0),
    s = [];
  for (let a = 0; a < t - 1; a++) s.push((n[a + 1] - n[a]) / (e[a + 1] - e[a]));
  for (let a = 1; a < t - 1; a++) o[a] = s[a - 1] * s[a] <= 0 ? 0 : (2 * s[a - 1] * s[a]) / (s[a - 1] + s[a]);
  return (
    i.forEach((a, r) => {
      a.length > 2 && (o[r] = a[2]);
    }),
    (a) => {
      if (a <= e[0]) return n[0];
      if (a >= e[t - 1]) return n[t - 1];
      let r = 0;
      for (; a > e[r + 1];) r++;
      let l = e[r + 1] - e[r],
        c = (a - e[r]) / l,
        u = c * c,
        f = u * c;
      return (
        n[r] * (2 * f - 3 * u + 1) +
        o[r] * l * (f - 2 * u + c) +
        n[r + 1] * (-2 * f + 3 * u) +
        o[r + 1] * l * (f - u)
      );
    }
  );
}
var vn = Math.log,
  Oo = 14,
  bh = 7.4,
  D0 = (i) => vn(kr * (1 + i / 57.29)),
  Rb = (i) => vn(Qv * (1 + i / 57.29)),
  uo = {
    lnX: fo([
      [0, vn(bh), 0],
      [1.25, vn(13.9), 0.9],
      [2.2, vn(1100), 2],
      [3.2, vn(4600), 1.2],
      [4, vn(12e4), 3.4],
      [4.7, vn(19e5), 2],
      [5.5, vn(9e6), 1.6],
      [6.2, vn(36e6), 2.4],
      [7, D0(-5.2), 0.06],
      [8.6, D0(-1.6), 0.023],
      [9.75, D0(-0.42), 0.02],
      [10.35, D0(1.2), 0.2],
      [11.05, vn(245e9), 0.5],
      [12.1, vn(475e9), 0.7],
      [13.25, Rb(-5), 0.14],
      [14, Rb(-1.05), 0.004],
    ]),
    gy: fo([
      [0, 0.24 / (bh * oi)],
      [0.6, 2],
      [1.25, 1.5],
      [2, 4],
      [3.1, 4.6],
      [3.9, 7.5],
      [4.6, 3.4],
      [5.3, 1.7],
      [6.1, 1.5],
      [7, 0.62],
      [8.6, 0.36],
      [9.6, 0.17],
      [10.9, 0.42],
      [12, 0.42],
      [14, 0.12],
    ]),
    gz: fo([
      [0, 0.66 / (bh * oi)],
      [0.65, 5.6],
      [1.25, 2.1],
      [2, 1.3],
      [3.1, 2.5],
      [3.9, 2.4],
      [4.6, 5.2],
      [5.3, 4.6],
      [6.1, 3.6],
      [7, 0.8],
      [8.6, 0.78],
      [9.7, 0.57],
      [10.9, 1.3],
      [12, 1.25],
      [14, 0.93],
    ]),
    yaw: fo([
      [0, 23.5],
      [0.6, 12],
      [1.25, 1],
      [2.2, -12],
      [3.2, -18],
      [3.9, -8],
      [4.5, 52],
      [5.1, 152],
      [5.7, 164],
      [6.4, 60],
      [7, 6],
      [8.6, 13],
      [9.2, 23],
      [9.8, 40],
      [10.15, 38],
      [10.6, 14],
      [11, 6],
      [12.2, 6],
      [14, 14],
    ]),
    pitch: fo([
      [0, -3],
      [0.6, -4],
      [1.25, 0],
      [2.2, -4],
      [3.2, -5.5],
      [3.9, -12],
      [4.6, -21],
      [5.4, -12],
      [6.2, -15],
      [7, -5],
      [8.6, -4],
      [9.8, -5],
      [10.9, -7],
      [12, -7],
      [14, -2],
    ]),
    roll: fo([
      [0, 0],
      [1.2, -2],
      [2.2, 5],
      [3.1, 2],
      [3.9, -5],
      [4.9, -14],
      [5.6, -9],
      [6.4, -4],
      [7, 0],
      [8.6, 1],
      [9.8, 6],
      [10.9, -3],
      [12, 2],
      [14, 0],
    ]),
    fov: fo([
      [0, 31],
      [1.2, 50],
      [2.3, 54],
      [3.1, 46],
      [3.9, 54],
      [4.9, 50],
      [5.6, 44],
      [6.4, 46],
      [7, 34],
      [8.6, 37],
      [9.8, 55],
      [10.9, 46],
      [12, 48],
      [14, 40],
    ]),
    tip: fo([
      [0, 1],
      [1, 9],
      [13, 9],
    ]),
  };
function Cb(i) {
  let t = 0,
    e = Oo;
  for (let n = 0; n < 50; n++) {
    let o = (t + e) / 2;
    uo.lnX(o) < vn(i) ? (t = o) : (e = o);
  }
  return t;
}
var U0 = Cb(14),
  H0 = Cb(15e4),
  Pb = {
    id: "aim",
    title: "Aim",
    enterWith: "line",
    hud: { color: "#e9e1d2", font: "monoMed" },
    beats: [
      { dur: 5, delay: 1.2, hold: 3, page: "\u221E" },
      { dur: 5, hold: 3.5, page: "\u221E" },
      { dur: Oo, hold: 3.5, page: "\u221E" },
      { dur: 5, hold: 5, page: "\u221E" },
    ],
    notes: [
      "Everything so far assumed one thing: that it aims where we meant it to. Alignment is the question of what it actually wants.",
      "Suppose we get it almost right. One degree off. At ten metres that is seventeen centimetres. Every demo and every test happens at ten metres.",
      "But the same degree keeps going. At the Moon you miss by about 6,700 kilometres, almost two whole Moons. At the nearest star you miss by 4,700 times the distance from the Earth to the Sun. It is only geometry: the tangent of one degree times the distance.",
      "And for a system that can stop us from changing it, there may be no second try.",
    ],
    create(i) {
      let { gfx: t, view: e } = i,
        n = t.target({ samples: 4, depth: !0 }),
        o = t.target({}),
        s = i.overlay(),
        a = new THREE.PerspectiveCamera(35, 1, 0.03, 80),
        r = wb(t),
        l = Sb(t),
        c = Eb(t),
        u = _b(t),
        f = Tb(i, s),
        h = t.pass(
          Fe +
            "uniform float uA,uK; uniform vec2 uOff; void main(){ vec2 p=(vUv-.5)*vec2(uRes.x/uRes.y,1.); float f=fbm(p*vec2(9.,26.))*.5+fbm(p*vec2(40.,8.)+3.)*.5; vec3 pap=vec3(1.,.86,.66)*(.58+.40*f)*(.95-.45*dot(p,p)); float n=fbm(p*1.6/(1.+uK)+uOff)+.5*fbm(p*4.+uOff*2.)-.25; float a=uA; if(uK>=0.&&uOff.x!=0.){ pap=mix(vec3(.20,.20,.205),vec3(.62,.50,.37),smoothstep(-.8,1.1,p.x+n*.9)); a=smoothstep(1.-uA*1.6,1.8-uA*1.6,n*.5+.4)*min(1.,uA*1.5); } o=vec4(pap*a,a); }",
          { uA: 0, uK: 0, uOff: new THREE.Vector2() },
          { blending: THREE.CustomBlending, transparent: !0 },
        );
      ((h.material.blendSrc = THREE.OneFactor), (h.material.blendDst = THREE.OneMinusSrcAlphaFactor));
      let d = t.pass(
          "uniform sampler2D tA; uniform vec2 uC; uniform float uK; float ign(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); } void main(){ vec2 d=vUv-uC; float j=ign(gl_FragCoord.xy); vec3 c=vec3(0.); for(int i=0;i<15;i++){ float f=((float(i)+j*.8)/15.-.5)*uK; c+=min(texture(tA,uC+d*(1.+f)).rgb,vec3(30.)); } o=vec4(c/15.,1.); }",
          { tA: null, uC: new THREE.Vector2(0.5, 0.5), uK: 0 },
        ),
        p = "#f1e9da",
        x = "#17181b",
        v = i.text(
          `What does
it want?`,
          { x: 120, y: 250, size: 112, font: "display", color: p, valign: "middle", leading: 1.16 },
        ),
        m = i.text(
          `Miss by
one degree.`,
          { x: 120, y: 240, size: 88, font: "display", color: p, valign: "middle", leading: 1.16 },
        ),
        g = i.text("10 metres: 17 cm", { x: 0, y: 0, size: 36, font: "monoMed", color: x, valign: "middle" }),
        b = i.text("The Moon: 6,700 km", {
          x: 0,
          y: 0,
          size: 38,
          font: "monoMed",
          color: p,
          align: "center",
          valign: "middle",
        }),
        y = i.text("The nearest star: 4,700 times the distance to the Sun", {
          x: 960,
          y: 900,
          size: 34,
          font: "monoMed",
          color: p,
          align: "center",
          valign: "middle",
        }),
        S = i.text("There is no undo.", {
          x: 960,
          y: 850,
          size: 96,
          font: "display",
          color: p,
          align: "center",
          valign: "middle",
        }),
        M = [0, 1, 2].map(() => new Qs({ c: [1, 1, 1], order: 8 })),
        w = new i.SelectBox({ handle: 7, line: 2 });
      s.add(...M, v, m, g, b, y, S, w);
      let E = (V, ft, nt, Mt, Et, at, rt = 12, U = 2) => {
          let j = Math.hypot(nt - V, Mt - ft),
            J = at;
          M.forEach((W) => {
            (W.m.uniforms.uC.value.set(...J), W.alpha(Et).px(1 / e.ppu));
          });
          let Pt = Math.atan2(Mt - ft, nt - V),
            $ = (V + nt) / 2,
            tt = (ft + Mt) / 2;
          (M[0].set($ - j / 2, tt - U / 2, j, U, Pt),
            M[1].set(V - U / 2, ft - rt, U, rt * 2, Pt),
            M[2].set(nt - U / 2, Mt - rt, U, rt * 2, Pt));
        },
        T = { X: bh, px: 0, py: 0, pz: 0, yaw: 0, pitch: 0, roll: 0, fov: 35, unit: 1, ride: !1 },
        _ = new THREE.Vector3(),
        R = new THREE.Vector3(),
        L = new THREE.Vector3(),
        k = new THREE.Vector3(),
        P = { uA: 0 },
        C = {},
        A = (V, ft, nt, Mt) => {
          (ft && !C[V] && Mt.dt > 0 && Mt.dir > 0 && Mt.enter >= 0 && nt(), (C[V] = ft));
        },
        N = (V, ft, nt) => (
          _.set(V, ft, nt).project(a),
          [e.x0 + (_.x * 0.5 + 0.5) * e.w, e.y0 + (-_.y * 0.5 + 0.5) * e.h, _.z]
        ),
        G = (V, ft, nt) => {
          if ((_.set(V, ft, nt).applyQuaternion(B), _.z > -0.001)) return null;
          let Mt = a.projectionMatrix.elements;
          return [
            e.x0 + (((_.x * Mt[0]) / -_.z) * 0.5 + 0.5) * e.w,
            e.y0 + (-((_.y * Mt[5]) / -_.z) * 0.5 + 0.5) * e.h,
          ];
        },
        B = new THREE.Quaternion(),
        ot = new THREE.Euler(0, 0, 0, "YXZ"),
        ut = [1, 0.8, 0.5],
        lt = [0.8, 0.82, 0.86],
        Z = {};
      function H(V, ft) {
        let nt = V.k(0, -0.6, 3.6, bt.io3),
          Mt = nt * 80 * ta,
          Et = K(1.72, 1.78, nt),
          at = -0.3 - Et * Math.sin(Mt),
          rt = K(0.015, 0.27, nt),
          U = Et * Math.cos(Mt) + 0.02,
          j = 90 - 80 * nt,
          J = -5.5 * nt,
          Pt = K(31, 33, nt),
          $ = V.t;
        ((at += 0.03 * Math.sin($ * 0.23) * nt),
          (rt += 0.012 * Math.sin($ * 0.31)),
          (U += 0.03 * Math.sin($ * 0.19 + 1) * nt),
          (j += 0.5 * Math.sin($ * 0.17) * nt));
        let tt = V.k(1, 0.25, 3.4, bt.lin);
        if (tt > 0) {
          let W = q(V),
            D = (Kt) => Kt(tt),
            z = Y.x(tt),
            pt = Y.y(tt),
            ht = Y.z(tt),
            gt = kt(tt / 0.16);
          ((at = K(at, z + W * (1 - kt((tt - 0.72) / 0.28)) + bh * kt((tt - 0.72) / 0.28) * 1, gt)),
            (rt = K(rt, pt, gt)),
            (U = K(U, ht, gt)),
            (j = K(j, Y.yaw(tt), gt)),
            (J = K(J, Y.pitch(tt), gt)),
            (Pt = K(Pt, Y.fov(tt), gt)));
          let dt = V.k(1, 3, 5, bt.io3);
          ((at += dt * 0.05 * Math.sin($ * 0.21)),
            (rt += dt * 0.02 * Math.sin($ * 0.27)),
            (U += dt * 0.05 * Math.sin($ * 0.18 + 0.6)),
            (j += dt * 0.7 * Math.sin($ * 0.18 + 0.6)));
        }
        return [at, rt, U, j, J, 0, Pt];
      }
      let Y = {
          x: fo([
            [0, -1.9],
            [0.25, -0.75],
            [0.6, -0.72],
            [0.8, -1.1],
            [1, 0],
          ]),
          y: fo([
            [0, 0.27],
            [0.25, 0.13],
            [0.6, 0.1],
            [1, 0.24],
          ]),
          z: fo([
            [0, 0.34],
            [0.25, 0.62],
            [0.6, 0.66],
            [1, 0.66],
          ]),
          yaw: fo([
            [0, 10],
            [0.25, 34],
            [0.55, 40],
            [0.8, 22.5],
            [1, 23.5],
          ]),
          pitch: fo([
            [0, -5.5],
            [0.3, -5],
            [0.6, -4],
            [1, -3],
          ]),
          fov: fo([
            [0, 33],
            [0.3, 40],
            [0.7, 39],
            [1, 31],
          ]),
        },
        q = (V) => {
          let ft = V.k(1, 0.3, 3.3, bt.lin);
          return 0.08 + 9.93 * (0.1 * bt.out3(ft * 4) + 0.9 * Math.pow(ft, 1.15));
        };
      return {
        async init() {
          c.init();
          let V = { t: 0, q: 1 };
          (a.position.set(-0.3, 0, 1.7),
            a.quaternion.setFromEuler(ot.set(0, -0.2, 0)),
            (a.aspect = t.aspect),
            (a.near = 0.03),
            (a.far = 60),
            a.updateProjectionMatrix(),
            a.updateMatrixWorld(),
            B.copy(a.quaternion).invert(),
            r.set({ t: 0, cam: a.position }),
            r.draw(a, n, V, 1),
            l.draw(a, n, 0, L.set(3e3, 400, 0), 0, 0, 500),
            c.drawSky(a, n, 0, { streak: 1, len: 0.5 }),
            c.drawEarth(a, n, k.set(0.1, 1.1, 0), 0.22, 1, 0),
            (c.moon.visible = c.ring.visible = !0),
            c.moonU.uS.value.set(4, 0, 0, 0.3),
            c.beads.forEach((ft, nt) => {
              ((ft.m.visible = !0), ft.u.uS.value.set(5 + nt, 0, 0, 0.3));
            }),
            t.draw(c.bodies, a, n, { clear: !1 }),
            u.begin(a, 0),
            u.line(-1, -0.1, -1, 5, -0.1, -3, { c: ut }),
            u.sheet(-5, -0.1, -1, 20, 1, 0.1),
            u.draw(a, n),
            c.glow(0, 3, 0, -1, 1, 1, 1, 2),
            c.drawGlow(a, n, 1, 0),
            (h.u.uA.value = 0.5),
            h.render(n),
            (d.u.tA.value = n.texture),
            (d.u.uK.value = 0.05),
            d.render(o));
        },
        enter() {
          C = {};
          for (let V of [
            "loose",
            "hit",
            "paper",
            "cloud",
            "moon",
            "bead0",
            "bead1",
            "star",
            "menu",
            "u0",
            "u1",
            "u2",
            "u3",
            "sh",
          ])
            C[V] = !0;
          C.fresh = !0;
        },
        update(V) {
          let ft = V.at(2),
            nt = V.p[2] > 0,
            Mt = V.t,
            [Et, at, rt, U, j, J, Pt] = H(V),
            $ = Et,
            tt = Math.max($, 0.02) * oi;
          if (nt) {
            let Jt = kt(ft / 0.8);
            $ = Math.exp(uo.lnX(ft));
            let te = V.since(2);
            tt = $ * oi;
            let se = uo.gy(ft) * tt,
              ee = uo.gz(ft) * tt;
            ((Et = ft < 1.5 ? K(Et, $, Jt) : $),
              ($ = Et),
              (tt = $ * oi),
              (at = K(at, se, Jt)),
              (rt = K(rt, ee, Jt)),
              (U = K(U, uo.yaw(ft), Jt)),
              (j = K(j, uo.pitch(ft), Jt)),
              (J = uo.roll(ft)),
              (Pt = uo.fov(ft)));
          }
          let W = V.k(2, Oo - 1.2, Oo, bt.io3),
            D = W * (1 - Math.exp(-Math.max(0, V.since(2) - Oo) / 40)),
            z = 0;
          if (W > 0) {
            let te = 1.05 - D * 0.25;
            $ = Qv * (1 - te / 57.29);
            let se = $ * oi;
            ft >= Oo - 0.001
              ? ((tt = se),
                (at = uo.gy(ft) * tt * (1 + 0.06 * Math.sin(Mt * 0.13) * W)),
                (rt = uo.gz(ft) * tt * (1 + 0.02 * Math.sin(Mt * 0.1) * W)))
              : ($ = Et);
          }
          let pt = Math.max(1, 16 / 9 / t.aspect);
          ((a.aspect = t.aspect), (a.fov = (2 * Math.atan(Math.tan((Pt * ta) / 2) * pt)) / ta));
          let ht = V.mouse.x * 2.2,
            gt = V.mouse.y * 1.4;
          (ot.set((j + gt) * ta, -90 * ta + (U - ht) * ta, J * ta),
            a.quaternion.setFromEuler(ot),
            a.position.set(Et, at, rt),
            B.copy(a.quaternion).invert());
          let dt = $ < 14;
          (dt ? a.position.set(Et, at, rt) : a.position.set(0, 0, 0),
            (a.near = dt ? 0.03 : 0.02),
            (a.far = dt ? 60 : 3e3),
            a.updateProjectionMatrix(),
            a.updateMatrixWorld(),
            (Z.X = $),
            (Z.y = at),
            (Z.z = rt),
            (Z.unit = tt),
            (Z.yaw = U),
            (Z.T2 = ft),
            (Z.ride = nt),
            (Z.inRange = dt),
            (Z.rate = nt ? (uo.lnX(ft + 0.02) - uo.lnX(ft - 0.02)) / 0.04 : 0),
            (ft >= Oo || ft <= 0) && (Z.rate = 0));
          let Kt = V.at(1) - 0.3,
            Ot = V.p[1] > 0 && Kt > 0,
            Ut = q(V),
            O = V.k(1, 0.3, 3.3, bt.lin),
            I = V.k(0, -1.2, 2.6, bt.io3),
            et = (1 - (Ot ? 1 : 0)) * I,
            Tt = K(0.82, 1, I) + et * 0.004 * Si(Mt * 17),
            vt = Ot ? Math.exp(-Kt * 2.2) * Math.cos(Kt * 46) : 0;
          Ot && (Tt = Math.max(0, 1 - Kt * 14) - 0);
          let zt = -0.2 - 0.52 * Tt;
          ((r.bowU.uDraw.value = Ot ? Math.max(0, Tt) + vt * 0.1 : Tt), (r.bowU.uVib.value = vt * 0.6));
          let Ft = V.k(1, 3.28, 3.3, bt.lin),
            wt = Math.max(0, V.at(1) - 3.3) + (V.p[1] >= 1 ? Math.max(0, V.since(1) - 5) : 0);
          (r.shU.uHit.value.set(0, k0, wt, Ft), (r.shU.uHole.value = Ft));
          let mt = Ot ? Ut : zt + 0.8,
            Dt = nt ? uo.tip(ft) : 0;
          (nt && (mt = Math.max(mt, 10.01 + Fn(ft / 1.2) * 14)), (Z.tip = mt));
          let it = mt * oi;
          (r.arrow.position.set(
            mt,
            Ot ? 0 : 8e-4 * Si(Mt * 23),
            (Ot ? mt * oi : 0) + (Ot ? 0 : 0.0012 * Si(Mt * 19 + 5)),
          ),
            (r.arrow.rotation.y = Ot ? -1 * ta : 0),
            (r.arrow.visible = mt < 13.9),
            (r.arU.uFlex.value = Ot
              ? 0.022 * Math.exp(-Kt * 0.9) * Math.cos(Kt * 15) * (Ft ? 0 : 1) +
                Ft * 0.02 * Math.exp(-wt * 2.2) * Math.cos(wt * 38)
              : 0),
            (r.arU.uHot.value =
              (0.55 + 0.25 * Math.sin(Mt * 2.1) + (Ot ? 0.4 : 0)) * (1 - 0.85 * Ft * (1 - V.k(2, 0, 0.4)))),
            (r.shojiU.uPass.value = nt ? kt((ft - U0 + 0.75) / 0.4) : 0),
            r.set({ t: Mt, cam: a.position }),
            (Z.nock = mt - 0.8),
            (Z.string = Ot ? -0.2 - 0.05 * vt : zt),
            (Z.draw = r.bowU.uDraw.value),
            (Z.vib = vt),
            (Z.loosed = Ot),
            v.show(V.k(0, 1.6, 3.4, bt.lin), { style: "rise", by: "word", q: V.k(1, 0, 0.9, bt.lin) }),
            m.show(V.k(1, 3.5, 4.9, bt.lin), { style: "rise", by: "word", q: V.k(2, 0, 0.8, bt.lin) }),
            M.forEach((Jt) => Jt.alpha(0)));
          let Rt = V.k(2, 0, 0.5, bt.lin),
            xt = V.k(1, 3.7, 4.8, bt.out4);
          if (xt > 0 && Rt < 1 && dt) {
            let Jt = N(10, -0.12, 0),
              te = N(10, -0.12, k0);
            E(
              Jt[0],
              (Jt[1] + te[1]) / 2,
              K(Jt[0], te[0], xt),
              (Jt[1] + te[1]) / 2,
              1 - Rt,
              [0.09, 0.095, 0.105],
            );
            let se = N(10, -0.5, k0 / 2);
            ((g.x = (Jt[0] + te[0]) / 2 - g.width / 2),
              (g.y = (Jt[1] + te[1]) / 2 + 44),
              g.mesh.position.set(g.x, g.y, 0));
          }
          g.show(V.k(1, 4, 4.9, bt.lin), { style: "blur", q: Rt, by: "word" });
          let Wt = (kr - $) / tt,
            Xt = Ab / tt;
          ((Z.moon = nt && $ > 3e6 && $ < kr * 3 ? 1 : 0), (Z.mx = Wt), (Z.mr = Xt));
          let Vt = Ct((ft - 7.2) / 1),
            Q = Ct((ft - 9) / 0.4);
          if (Z.moon && Vt > 0 && Q < 1) {
            let Jt = G(Wt, -at / tt, -rt / tt),
              te = G(Wt, -at / tt, (VR / tt) * 1 - rt / tt);
            if (Jt && te) {
              let se = bt.out4(Vt);
              (E(
                Jt[0],
                Jt[1],
                K(Jt[0], te[0], se),
                K(Jt[1], te[1], se),
                (1 - Q) * 0.9,
                [0.95, 0.91, 0.85],
                14,
                2.2,
              ),
                (b.x = K(Jt[0], te[0], 0.56)),
                (b.y = K(Jt[1], te[1], 0.56) + 54),
                (b.rotation = Math.atan2(te[1] - Jt[1], te[0] - Jt[0])),
                b.mesh.position.set(b.x, b.y, 0));
            }
          }
          b.show(Ct((ft - 7.5) / 1.1), { style: "blur", q: Q, by: "word" });
          let Lt = (Qv - $) / tt;
          ((Z.sx = Lt), (Z.star = nt && $ > 1e14));
          let yt = V.k(2, Oo - 0.9, Oo, bt.lin);
          if ((y.show(yt, { style: "blur", by: "word", q: V.k(3, 0, 0.7, bt.lin) }), w.alpha(0), Z.star)) {
            let Jt = G(Lt, -at / tt, -rt / tt),
              te = V.k(2, Oo - 0.45, Oo, bt.lin);
            if (Jt && te > 0) {
              let se = Mt * 0.85,
                ee = Math.floor(se),
                me = bt.io4(Ct((se - ee) * 2.2)),
                be = (Ge, yn) => {
                  let si = Math.sin(Ge * 91.7 + yn * 37.3) * 4375.5;
                  return si - Math.floor(si);
                },
                Ae = (Ge) => {
                  let yn = be(Ge, 1) < 0.4 ? 0.25 : 1;
                  return [
                    (be(Ge, 2) - 0.5) * 190 * yn,
                    (be(Ge, 3) - 0.5) * 220 * yn,
                    44 + 70 * be(Ge, 4) * yn,
                    34 + 56 * be(Ge, 5) * yn,
                  ];
                },
                ln = Ae(ee),
                mn = Ae(ee + 1),
                un = [0, 1, 2, 3].map((Ge) => K(ln[Ge], mn[Ge], me)),
                Re = Math.max(Jt[0], e.x0 + 110) + un[0] * (Jt[0] < e.x0 + 150 ? 0.4 : 1),
                Ne = Jt[1] + un[1];
              (w.set(Re - un[2] / 2, Ne - un[3] / 2, un[2], un[3]).appear(te), (Z.starS = Jt));
            }
          }
          let It = V.k(3, 0.2, 1.3, bt.lin),
            St = V.at(3),
            _t = 4,
            Yt = 0,
            jt = 0;
          if (St > 1.2) {
            Yt = 1;
            let Jt = Ct((St - 1.35) / 1.25);
            if (((_t = 4 - Math.min(4, Math.floor(Jt * 4.999))), St > 2.6)) {
              let te = St < 4.99 ? St - 2.9 : (V.since(3) - 2.9) % 4.2,
                se = te < 1.4 ? Math.max(0, 1 - Math.abs(((te % 0.7) - 0.18) / 0.18)) : 0;
              jt = St < 2.9 ? 0 : se;
            }
          }
          (f.update(It, _t, Yt, jt, Mt, 1 / e.ppu),
            S.show(V.k(3, 2.8, 4.6, bt.lin), { style: "rise", by: "word" }));
          let le = i.audio;
          V.exit < 0.5 &&
            (le.param("tension", V.p[1] > 0 ? 0.25 : 0.35 + 0.5 * I),
            le.param("wind", nt ? Ct(Z.rate / 4) : 0),
            le.param("speed", nt ? Ct(Z.rate / 4) : 0));
          let ye = (Jt, te, se) => {
            C.fresh ? (C[Jt] = te) : A(Jt, te, se, V);
          };
          (ye("creak", V.p[0] > 0.02, () => i.sfx("creak", { gain: 0.8 })),
            ye("loose", Ot, () => {
              (i.sfx("snap", { gain: 1 }), i.sfx("whoosh", { gain: 0.5, pitch: 1.4 }));
            }),
            ye("hit", Ft > 0.5, () => i.sfx("thud", { gain: 0.7, pitch: 1.4 })),
            ye("paper", nt && ft > U0 - 0.35, () => {
              (i.sfx("paper", { gain: 0.6 }), i.sfx("whoosh", { gain: 1 }));
            }),
            ye("cloud", nt && ft > H0 - 0.4, () => i.sfx("whoosh", { gain: 0.8, pitch: 0.8 })),
            ye("moon", nt && ft > 7.2, () => i.sfx("sub", { gain: 0.9 })),
            ye("away", nt && ft > 10, () => i.sfx("whoosh", { gain: 1, pitch: 0.7 })),
            ye("star", nt && ft > Oo - 1.3, () => i.sfx("sub", { gain: 0.7, pitch: 0.8 })),
            ye("menu", St > 0.2, () => i.sfx("click", { gain: 0.6 })));
          for (let Jt = 0; Jt < 5; Jt++)
            ye("u" + Jt, St > 1.35 + Jt * 0.25, () => i.sfx("tick", { gain: 0.4 }));
          (ye("sh0", St > 3, () => i.sfx("tick", { gain: 0.5, pitch: 0.6 })),
            ye("sh1", St > 3.7, () => i.sfx("tick", { gain: 0.5, pitch: 0.6 })),
            (C.fresh = !1));
        },
        exit() {
          for (let V of ["tension", "wind", "speed"]) i.audio.param(V, 0);
        },
        render(V, ft) {
          let { X: nt, y: Mt, z: Et, unit: at, T2: rt, ride: U, inRange: j } = Z,
            J = ft.t,
            Pt = 1,
            $ = 0.5,
            tt = 1,
            W = 0.34,
            D = [0.012, 0.011, 0.01];
          if ((u.begin(a, J), j)) {
            r.draw(a, n, ft, 1);
            let ht = a.position.x,
              gt = a.position.y,
              dt = a.position.z,
              Kt = 1 - kt((ft.enter - 0.55) / 0.45) * kt(ft.t / 3.2),
              Ot = 0.32 + 0.25 * ft.k(1, 0, 1) + Kt * 2.2,
              Ut = r.limb(1, Z.draw, Z.vib),
              O = r.limb(-1, Z.draw, Z.vib),
              I = [0.62, 0.56, 0.47];
            if (
              (u.line(Ut[0] - ht, Ut[1] - gt, -dt, Z.string - ht, -gt, -dt, {
                r: 0.0011,
                min: 0.9,
                c: I,
                i: 0.55,
                halo: 0,
                pad: 3,
                spread: 1,
              }),
              u.line(O[0] - ht, O[1] - gt, -dt, Z.string - ht, -gt, -dt, {
                r: 0.0011,
                min: 0.9,
                c: I,
                i: 0.55,
                halo: 0,
                pad: 3,
                spread: 1,
              }),
              u.line(-ht, -gt, -dt, 10 - ht, -gt, -dt, {
                r: 0.001,
                min: 1.2,
                c: lt,
                i: Ot * 1.2,
                halo: 0.8,
                sa: 0,
                sb: 57,
                a: 1,
                b: 1,
              }),
              Kt > 0.01 &&
                u.line(-8 - ht, -gt, -dt, 14 - ht, -gt, -dt, {
                  r: 0.0035,
                  min: 2,
                  c: ut,
                  i: 3.2 * Kt,
                  halo: 2,
                  sa: -40,
                  sb: 60,
                }),
              !Z.loosed)
            ) {
              let Tt = 3 + 0.7 * Math.sin(J * 2.1);
              u.line(Z.nock + 0.04 - ht, -gt, -dt, Z.tip - ht, -gt, Z.tip * oi * 0 - dt, {
                r: 0.0016,
                min: 1.4,
                c: ut,
                i: Tt,
                halo: 1.6,
                sa: -4,
                sb: 0,
                a: 0.25,
                b: 1,
              });
            }
            if (Z.loosed) {
              let Tt = r.shojiU.uPass.value;
              u.mat.depthTest = Tt < 0.3;
              let vt = Tt > 0.3 ? 14 + 60 * kt((Tt - 0.3) / 0.7) : Math.min(Z.tip - 0.78, 14);
              (Tt > 0.3 &&
                u.line(10 - ht, -gt, -dt, vt - ht, -gt, -dt, {
                  r: 0.001,
                  min: 1.4,
                  c: lt,
                  i: 1.1,
                  halo: 0.8,
                  sa: 57,
                  sb: 400,
                  a: 1,
                  b: 0.8,
                }),
                u.line(-ht, -gt, -dt, vt - ht, -gt, vt * oi - dt, {
                  r: 0.0022,
                  min: 1.6,
                  c: ut,
                  i: 2.6,
                  halo: 1.4,
                  sa: 0,
                  sb: vt * 5.7,
                  a: 0.7,
                  b: 1,
                }),
                u.sheet(-ht, -gt, -dt, Math.min(Z.tip, 10), k0, 0.16 * ft.k(1, 0.6, 1.4)));
            } else u.sheet(0, 0, 0, 1, 1, 0);
            u.draw(a, n);
            let et = Z.tip * oi;
            (c.glow(0, Z.tip - ht, -gt, et - dt, 2, 1.55, 0.9, 2.2 + (Z.loosed ? 1 : 0)),
              (u.mat.depthTest = !0),
              Z.tip < 13.9 && c.drawGlow(a, n, 1, J),
              (Pt = 1),
              (W = 0.42),
              ($ = 0.55),
              (tt = 1.1));
          } else {
            u.mat.depthTest = !0;
            let ht = kt((vn(nt) - vn(3e4)) / (vn(6e5) - vn(3e4)));
            L.set(nt, Mt, Et);
            let gt = 1 / at,
              dt = kt((vn(nt) - vn(12e4)) / (vn(22e5) - vn(12e4))),
              Kt = nt > 9e4 && nt < 3e9,
              Ot = !0;
            if (nt < 15e4) {
              let xt = 2.2 + (0.135 * nt) / (1 + nt / 7200);
              (l.draw(a, n, J, L, Z.yaw * ta, ht, Math.max(1.5, Mt + xt)), (Ot = !1));
            }
            if (nt >= 15e4) {
              let xt = dt,
                Wt = Z.trav || 0,
                Xt = Ct(Z.rate / 2.4),
                Vt = kt((vn(nt) - vn(5e7)) / 3);
              c.drawSky(a, n, J, {
                a: 0.25 + 0.75 * dt,
                stars: xt,
                trav: ct(ft),
                len: 0.05 + 1.5 * kt((Z.rate - 0.4) / 5),
                streak: Vt * (0.45 + 0.2 * Xt) * (1 - 0 * ft.k(3, 0, 1)),
              });
            }
            if (Kt && nt >= 15e4) {
              k.set(nt / Fr, 1 + Mt / Fr, Et / Fr);
              let xt = (nt / Fr) ** 2 + (Et / Fr) ** 2 + (2 * Mt) / Fr + (Mt / Fr) ** 2;
              c.drawEarth(a, n, k, xt, 1 - kt((vn(nt) - vn(1e9)) / 1), -0.35 + J * 0.004);
            }
            (st(rt), t.r.setRenderTarget(n), t.r.clear(!1, !0, !1));
            let Ut = -Mt * gt,
              O = -Et * gt;
            c.moon.visible = !!Z.moon && Z.mx > -30 && Z.mx < 3e3;
            let I = c.moonU;
            (I.uS.value.set(Z.mx, Ut, O, Z.mr), (I.uTime.value = J));
            {
              let xt = kt((rt - 7) / 2.7);
              I.uSun.value.set(K(-0.3, 0.95, xt), K(0.3, 0.22, xt), K(1, 0.5, xt)).normalize();
            }
            ((I.uTouch.value = kt((rt - 7) / 0.8)), (I.uE.value = kt((vn(nt) - vn(2e6)) / 2.5)));
            let et = nt < 15e4 && nt > 200;
            ((c.moon.material.blendDst = et ? THREE.OneFactor : THREE.ZeroFactor),
              et &&
                ((c.moon.visible = !0),
                I.uS.value.set(2400, Ut, O, (2400 * Ab) / kr),
                (I.uE.value = 0.9),
                (I.uTouch.value = 0)),
              et &&
                (c.beads.forEach((xt) => {
                  xt.m.visible = !1;
                }),
                (c.ring.visible = !1),
                t.draw(c.bodies, a, n, { clear: !1 }),
                (c.moon.visible = !1)));
            let Tt = [
              [3e11, 0.3],
              [3e11 * Math.exp(0.16), 0.72],
              [3e11 * Math.exp(0.3), 0.42],
              [3e11 * Math.exp(0.42), 0.36],
            ];
            (c.beads.forEach((xt, Wt) => {
              let [Xt, Vt] = Tt[Wt],
                Q = (Xt - nt) * gt;
              ((xt.m.visible = nt > 8e9 && Q > -30 && Q < 1500),
                xt.u.uS.value.set(Q, Ut, O, Vt),
                (xt.u.uTime.value = J),
                (xt.u.uE.value = 1));
            }),
              (c.ring.visible = c.beads[2].m.visible),
              (c.moon.visible || (nt > 2e9 && nt < 1e14)) && t.draw(c.bodies, a, n, { clear: !1 }));
            let vt = -57.29,
              zt = Z.moon && nt < kr * 1.2 ? Z.mx - Z.mr * 0.995 : Z.star ? Z.sx : 2600,
              Ft = Math.min(zt, 2600),
              wt = 60,
              mt = nt < 15e4 ? 1 : 0,
              Dt = 1800;
            (Z.moon && Z.mx < 0 && nt < kr * 1.05 && Z.mx < -1e-4
              ? u.line(vt, Ut, O, Z.mx - Z.mr * 0.995, Ut, O, {
                  r: 0.002,
                  min: 1.5,
                  max: 4,
                  c: lt,
                  i: 0.8,
                  halo: 0.8,
                  sa: vt,
                  sb: Z.mx,
                  a: 0.6,
                  b: 0.9,
                })
              : u.line(vt, Ut, O, Ft, Ut, O, {
                  r: 0.002,
                  min: 1.5,
                  max: 4,
                  c: lt,
                  i: 0.8 + mt * 0.5,
                  halo: 0.8,
                  sa: vt,
                  sb: Ft,
                  a: 0.6,
                  b: 0.9,
                }),
              u.line(vt, Ut, O, Dt, Ut, O + (Dt + 57.29) * oi, {
                r: 0.003,
                min: 2,
                max: 7,
                c: ut,
                i: 2.5 + mt * 1.2,
                halo: 1.5,
                sa: vt,
                sb: Dt,
                a: 0.6,
                b: 0.9,
              }),
              u.sheet(vt, Ut, O, 57.29 + 220, 1, 0.062 + 0.05 * mt, (57.29 + 220) * oi),
              u.draw(a, n));
            let Rt = 0;
            if ((c.glow(Rt++, Dt, Ut, O + (Dt + 57.29) * oi, 1.6, 1.3, 0.8, 2.6), Z.star)) {
              let xt = kt((vn(nt) - vn(3e15)) / 2.2);
              c.glow(Rt++, Z.sx, Ut, O, 4.2 * xt, 1.9 * xt, 1 * xt, 2.3);
              let Wt = 2.75;
              (c.glow(
                Rt++,
                Z.sx + 1.6,
                Ut + 0.62 * Wt * 0.4,
                O - Wt * 0.22,
                2.6 * xt,
                2.15 * xt,
                1.5 * xt,
                2.6,
              ),
                c.glow(
                  Rt++,
                  Z.sx + 1.6,
                  Ut + 0.62 * Wt * 0.4 - 0.012,
                  O - Wt * 0.22 + 0.022,
                  1.9 * xt,
                  1.35 * xt,
                  0.8 * xt,
                  2,
                ));
            }
            (c.drawGlow(a, n, Rt, J), (Pt = 1), ($ = 0.5), (tt = 1.1), (W = nt < 15e4 ? 0.3 : 0.25));
          }
          let z = n,
            pt = Ct(Z.rate * (nt < 15e4 ? 0.0055 : 0.004), 0, nt < 15e4 ? 0.1 : 0.026);
          if (pt > 0.004) {
            let ht = G(100, 0, 0);
            ht &&
              ((d.u.tA.value = n.texture),
              d.u.uC.value.set((ht[0] - e.x0) / e.w, 1 - (ht[1] - e.y0) / e.h),
              (d.u.uK.value = pt),
              d.render(o),
              (z = o));
          }
          (t.post(z, V, {
            bloom: $,
            threshold: tt,
            tone: "agx",
            exposure: Pt,
            contrast:
              1.1 +
              (nt > 14 && nt < 15e4 ? 0.16 * kt((vn(nt) - 2.7) / 2) * (1 - kt((vn(nt) - vn(4e4)) / 1.3)) : 0),
            saturation: 1.06,
            grain: 0.035,
            vignette: W,
            lift: D,
            gain: [1, 0.992, 0.975],
            halation: 0.6,
            time: J,
          }),
            s.render(V));
        },
      };
      function st(V) {
        let ft = V < U0 ? 0 : 1 - kt((V - U0) / 0.7);
        ft > 0.002 && ((h.u.uA.value = ft), h.u.uOff.value.set(0, 0), (h.u.uK.value = -1), h.render(n));
        let nt = kt((V - H0 + 0.45) / 0.42) * (1 - kt((V - H0 - 0.05) / 0.55));
        nt > 0.002 &&
          ((h.u.uA.value = nt),
          (h.u.uK.value = (V - H0) * 0.8 + 0.5),
          h.u.uOff.value.set(3.1 + V * 0.7, 1.7),
          h.render(n));
      }
      function ct(V) {
        let ft = V.at(2);
        return uo.lnX(ft) * 12 + V.t * 0.5;
      }
    },
  };

export { Pb };
