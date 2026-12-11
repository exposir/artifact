/**
 * [INPUT]: 依赖 three、engine/math 的 K/Ve/ze、engine/gfx 的 Fe 与 10-aim/prelude。
 * [OUTPUT]: 提供榻榻米房间、障子、弓箭、线稿和 wb 室内构建器。
 * [POS]: 10-aim 的近景层；生成房间几何、材质和体积光。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */
import * as THREE from "three";
import { K, Ve, ze } from "../../engine/math";
import { Fe } from "../../engine/gfx";
import { FR, N0, $v, Zv, bb, kR } from "./prelude";
import type { GfxContext } from "../../engine/types";

function wb(i: GfxContext, t?: unknown) {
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

export { wb };
