/**
 * [INPUT]: 依赖 engine/math 的 Ve/ze 与 09-selectall/data 的轨道数据。
 * [OUTPUT]: 提供环带粒子表、球壳几何和 pb 球壳渲染器。
 * [POS]: 09-selectall 的球壳与粒子层；把选择框架和太阳表面分别写入目标。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */
import * as THREE from "three";
import { Ve, ze } from "../../engine/math";
import { Ir, Ua } from "./data";

var Cs = [1.62, 1.86, 2.16],
  z0 = 368,
  Co = z0 / 16,
  yh = 34,
  gh = [
    [0.3, 0],
    [-0.42, 1.9],
    [0.16, 3.6],
  ],
  hb = [0.03, -0.022, 0.017],
  CR = [0.3, 0.32, 0.3],
  PR = (i) =>
    Math.max(
      1,
      Math.round((Ve * Math.cos(((i + 0.5) / Co) * Math.PI - Math.PI / 2)) / (((Math.PI / Co) * 16) / 9)),
    );
function db() {
  let i = ze(5),
    t = new Float32Array(yh * Co * 3 * 4),
    e = [];
  for (let o = 0; o < Co; o++) e.push(PR(o));
  for (let o = 0; o < 3; o++)
    for (let s = 0; s < Co; s++)
      for (let a = 0; a < yh; a++) {
        let r = ((o * Co + s) * yh + a) * 4,
          l = i() < CR[o],
          c = Math.abs((s + 0.5) / Co - 0.5) * 2,
          u = a / e[s],
          f = (0.45 * c + 0.55 * (0.5 + 0.5 * Math.sin(u * Ve + o * 2))) * 0.8 + i() * 0.2;
        ((t[r] = l ? 9 : 0.42 + 0.16 * o + f * 0.26), (t[r + 1] = e[s]), (t[r + 2] = i()), (t[r + 3] = 1));
      }
  let n = new THREE.DataTexture(t, yh, Co * 3, THREE.RGBAFormat, THREE.FloatType);
  return (
    (n.minFilter = n.magFilter = THREE.NearestFilter),
    (n.needsUpdate = !0),
    { tex: n, data: t, cols: e }
  );
}
var Kv = `
uniform sampler2D tTab; uniform mat3 uSh[3]; uniform float uA; uniform vec4 uSlit;
float slit(vec3 d){ return smoothstep(uSlit.w*1.25,uSlit.w*.75,abs(dot(d,uSlit.xyz))); }
float gate(vec3 d,int s,float soft){ vec3 q=uSh[s]*d; float la=asin(clamp(q.y,-1.,1.))/3.14159265+.5, lo=atan(q.z,q.x)/6.2831853+.5; float y=la*${Co}.; int r=int(clamp(floor(y),0.,${Co - 1}.)); vec4 t=texelFetch(tTab,ivec2(0,s*${Co}+r),0); float x=lo*t.g; int c=int(min(floor(x),t.g-1.)); t=texelFetch(tTab,ivec2(c,s*${Co}+r),0); float open=smoothstep(uA-.05,uA+.05,t.r); vec2 f=vec2(fract(x),fract(y)); vec2 e=smoothstep(vec2(0.),vec2(soft),f)*smoothstep(vec2(1.),vec2(1.-soft),f); float k=e.x*e.y; return mix(.0,1.,open)*mix(k,1.,smoothstep(.75,.25,uA)); }
`,
  LR = `precision highp float; precision highp int; precision highp sampler2D; in vec4 aH,aI; uniform mat4 uV,uP; uniform mat3 uShI[3]; uniform vec3 uCam; uniform vec2 uRes; uniform float uT,uPass,uSheet,uSunR2,uGlint,uPxS; uniform vec2 uSunS; uniform vec4 uCalm; ${Kv}
flat out vec3 vC; flat out vec4 vM; flat out vec3 vHalf; out float vAl;
vec3 dirOf(float la,float lo){ return vec3(cos(la)*cos(lo),sin(la),cos(la)*sin(lo)); }
void main(){ int s=int(aI.x+.5); float la0=aH.x, lo0=aH.y, tA=aH.z, rnd=aH.w; float lag=aI.y, lat=aI.z, pl=aI.w; float R=s==0?${Cs[0]}:s==1?${Cs[1]}:${Cs[2]};
 float flight=.46; float u=clamp((uA-(tA-flight)-lag*.075)/flight,0.,1.); if(u<=0.){ gl_Position=vec4(9.,9.,9.,1.); gl_PointSize=0.; return; } float w=1.-u; float far=w*w*(.4+.6*w);
 float Rp=9.+5.*fract(pl*3.7); float r=R*pow(Rp/R,far)+.5*far*(1.-far)*lat*.05; float lp=pl*6.2831853+.9*float(s); float tw0=2.7*(1.-far); float h=smoothstep(.42,1.,u); h=h*h*(1.6-.6*h); float dl=mod(lo0-lp-2.7,6.2831853)+.6*step(mod(lo0-lp-2.7,6.2831853),.6)*0.; float lo=lp+tw0+dl*h; float hl=smoothstep(.5,1.,u); float la=la0*hl+lat*.0046*(1.-hl)+.02*(1.-hl)*sin(tw0*3.+pl*9.);
 vec3 q=dirOf(la,lo)*r; vec3 p=uShI[s]*q; vec3 n=uShI[s]*dirOf(la,lo); vec3 ee=uShI[s]*vec3(-sin(lo),0.,cos(lo)); vec3 nn=cross(ee,n);
 // sheets roll slowly as they fly, and settle square to the Sun
 float tw=w*(1.25*sin(uT*.42+tw0*2.6+pl*5.+lat*.05)+.5*sin(rnd*6.28+uT*.6)+1.2*far); float ct=cos(tw),st=sin(tw); vec3 nz=normalize(n*ct+ee*st), ex=normalize(ee*ct-n*st); float sl=dot(n,uSlit.xyz); float lv=smoothstep(uSlit.w*1.9+.0001,uSlit.w*.7,abs(sl))*step(.0005,uSlit.w); vec3 ax=normalize(cross(uSlit.xyz,n)); float la2=lv*1.45*sign(sl+1e-5); float c2=cos(la2),s2=sin(la2); nz=nz*c2+cross(ax,nz)*s2+ax*dot(ax,nz)*(1.-c2); ex=ex*c2+cross(ax,ex)*s2+ax*dot(ax,ex)*(1.-c2); nn=nn*c2+cross(ax,nn)*s2+ax*dot(ax,nn)*(1.-c2); 
 float hs=uSheet*R*(1.+.25*w*step(.5,rnd)); ex*=hs*1.7778*.5; vec3 ey=-nn*hs*.5; 
 vec3 vd=uCam-p; float D=length(vd); vd/=D; float side=dot(p,normalize(uCam)); bool near=side>0.; if((uPass<.5)==near){ gl_Position=vec4(9.,9.,9.,1.); gl_PointSize=0.; return; }
 vec4 vp=uV*vec4(p,1.); if(vp.z>-.15){ gl_Position=vec4(9.,9.,9.,1.); gl_PointSize=0.; return; } gl_Position=uP*vp; float k=uPxS/(-vp.z); vec3 vx=mat3(uV)*ex, vy=mat3(uV)*ey; vec2 a=(vx.xy-vp.xy/vp.z*vx.z)*k, b=(vy.xy-vp.xy/vp.z*vy.z)*k; 
 float L=length(abs(a)+abs(b)); float la_=max(length(a),.001), lb_=max(length(b),.001); float grow=1.; float al=1.; float mn=min(la_,lb_); 
 // inverse basis, in pixels
 float det=a.x*b.y-a.y*b.x; float mdet=.16; if(abs(det)<mdet*max(la_,1.)){ al*=abs(det)/(mdet*max(la_,1.)); vec2 pp=normalize(vec2(-a.y,a.x))*mdet*max(la_,1.)/max(la_,.6); b+=pp*(dot(b,pp)<0.?-1.:1.); det=a.x*b.y-a.y*b.x; }
 gl_PointSize=min(ceil(2.*max(abs(a.x)+abs(b.x),abs(a.y)+abs(b.y))+1.6),500.); vM=vec4(b.y,-b.x,-a.y,a.x)/det; vHalf=vec3(gl_PointSize*.5,la_,abs(det)/la_);
 // light: the face toward the Sun blazes, the other is dark and gives off its heat
 float facing=dot(nz,vd); vec3 sd=normalize(p); float shade=1.; float rr=dot(p,p); if(s>0) shade*=mix(1.,gate(sd,0,.25),step(${Cs[0]}+.02,r)); if(s>1) shade*=mix(1.,gate(sd,1,.25),step(${Cs[1]}+.02,r)); shade=max(max(shade,.015),slit(sd));
 float inc=abs(dot(nz,sd)); float I=(4.6+4.*u*step(.999,u)*0.)/pow(rr,.8)*shade*inc*(.72+.4*rnd); bool lit=facing*dot(nz,sd)<0.; vec3 warm=mix(vec3(1.,.86,.66),vec3(1.,.95,.88),clamp(rr*.02,0.,1.)); 
 float heat=(s==0?.9:s==1?.34:.13)*(.6+.4*rnd)*(.25+.75*u); vec3 outc=(vec3(.17,.019,.0035)*heat+warm*I*.008)*(.2+.8*abs(facing)); vec3 c=lit?warm*I*(.45+.55*abs(facing)):outc; 
 vec3 hv=reflect(-sd,nz); float gl=pow(max(dot(normalize(hv),vd),0.),40.)*w; c+=warm*gl*5.*uGlint*shade; 
 { vec2 nd=gl_Position.xy/gl_Position.w; vec2 cd=(nd-uCalm.xy)/uCalm.zw; float cal=exp(-dot(cd*cd,cd*cd)); c*=1.-.86*cal; }
 vC=c; vAl=al*(1.-.93*smoothstep(.5,.95,lv))*smoothstep(0.,.08,u)*smoothstep(.15,.9,-vp.z);
 if(!near){ vec2 sc=gl_Position.xy/gl_Position.w*uRes*.5-uSunS; vAl*=smoothstep(uSunR2-1.,uSunR2+1.,length(sc)); } }`,
  zR =
    "precision highp float; flat in vec3 vC; flat in vec4 vM; flat in vec3 vHalf; in float vAl; out vec4 o; void main(){ vec2 d=(gl_PointCoord*2.-1.)*vHalf.x; d.y=-d.y; vec2 q=vec2(vM.x*d.x+vM.y*d.y,vM.z*d.x+vM.w*d.y); vec2 cov=clamp((1.-abs(q))*vHalf.yz+.5,0.,1.); float a=cov.x*cov.y*vAl; if(a<.004) discard; o=vec4(vC*a,a); }";
function pb(i, t) {
  let { gfx: e } = i,
    n = [],
    o = [],
    s = [0],
    a = ze(21),
    r = [0.07, 0.41, 0.72];
  for (let g = 0; g < 3; g++) {
    for (let b = 0; b < z0; b++) {
      let y = Math.floor(b / 16),
        S = t.cols[y] * 16,
        M = ((b + 0.5) / z0) * Math.PI - Math.PI / 2;
      for (let w = 0; w < S; w++) {
        let E = Math.floor(w / 16),
          T = ((g * Co + y) * yh + E) * 4,
          _ = t.data[T];
        if (_ > 2) continue;
        let R = t.data[T + 2];
        (n.push(M, ((w + 0.5) / S) * Ve - Math.PI, _, a()),
          o.push(
            g,
            (w % 16) / 16 + (Math.abs((b % 16) - 7.5) / 8) * 0.25,
            (b % 16) - 7.5 + (Math.floor(((R * 13) % 1) * 3) - 1) * 19,
            r[Math.floor(R * 2.999)],
          ));
      }
    }
    s.push(n.length / 4);
  }
  let l = n.length / 4,
    c = new THREE.BufferGeometry();
  (c.setAttribute("aH", new THREE.BufferAttribute(new Float32Array(n), 4)),
    c.setAttribute("aI", new THREE.BufferAttribute(new Float32Array(o), 4)),
    c.setAttribute("position", c.getAttribute("aH")),
    (c.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e6)));
  let u = {
      tTab: { value: t.tex },
      uSh: { value: [new THREE.Matrix3(), new THREE.Matrix3(), new THREE.Matrix3()] },
      uShI: { value: [new THREE.Matrix3(), new THREE.Matrix3(), new THREE.Matrix3()] },
      uA: { value: 0 },
      uV: { value: new THREE.Matrix4() },
      uP: { value: new THREE.Matrix4() },
      uCam: { value: new THREE.Vector3() },
      uRes: { value: new THREE.Vector2() },
      uT: { value: 0 },
      uPass: { value: 0 },
      uSheet: { value: (Math.PI / z0) * 0.97 },
      uSunS: { value: new THREE.Vector2() },
      uSunR2: { value: 1 },
      uGlint: { value: 1 },
      uPxS: { value: 1 },
      uSlit: { value: new THREE.Vector4(0, 1, 0, 0) },
      uCalm: { value: new THREE.Vector4(-9, 0, 1, 1) },
    },
    f = new THREE.RawShaderMaterial({
      vertexShader: LR,
      fragmentShader: zR,
      glslVersion: THREE.GLSL3,
      uniforms: u,
      transparent: !0,
      depthTest: !1,
      depthWrite: !1,
      blending: THREE.CustomBlending,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneMinusSrcAlphaFactor,
      blendSrcAlpha: THREE.OneFactor,
      blendDstAlpha: THREE.OneMinusSrcAlphaFactor,
    }),
    h = new THREE.Points(c, f);
  h.frustumCulled = !1;
  let d = new THREE.Scene();
  d.add(h);
  let p = new THREE.Camera(),
    x = new THREE.Euler(),
    v = new THREE.Matrix4(),
    m = new THREE.Matrix4();
  return {
    U: u,
    N: l,
    starts: s,
    spin(g) {
      for (let b = 0; b < 3; b++)
        (x.set(gh[b][0] + 0.05 * Math.sin(g * 0.05 + b * 2), gh[b][1] + g * hb[b], 0, "YXZ"),
          x.set(0, 0, 0),
          v.makeRotationFromEuler(
            x.set(gh[b][0] + 0.06 * Math.sin(g * 0.06 + b * 2), gh[b][1], 0.5 * gh[b][0], "YXZ"),
          ),
          m.makeRotationY(g * hb[b]),
          v.multiply(m),
          u.uShI.value[b].setFromMatrix4(v),
          u.uSh.value[b].copy(u.uShI.value[b]).transpose());
    },
    draw(g, b) {
      ((u.uPass.value = b), u.uRes.value.set(g.width, g.height), e.r.setRenderTarget(g));
      let y = b < 0.5 ? [2, 1, 0] : [0, 1, 2];
      for (let S of y) (c.setDrawRange(s[S], s[S + 1] - s[S]), e.r.render(d, p));
    },
  };
}

export { Cs, z0, Co, yh, gh, hb, CR, PR, db, Kv, LR, zR, pb };
