/**
 * [INPUT]: 依赖 three 与 11-futures/shaders 的 B0。
 * [OUTPUT]: 提供 KR 全屏三角形、jR 体积 shader 与 Fb 体积云构建器。
 * [POS]: 11-futures 的体积云层；为两套世界提供半分辨率云渲染。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */
import * as THREE from "three";
import { B0 } from "./shaders";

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

export { KR, jR, Fb };
