/**
 * [INPUT]: 依赖 three、engine/math 的 ze、engine/gfx 的 Fe 与 09-selectall/data 的轨道数据、MR、SR。
 * [OUTPUT]: 提供地球表面、云层和光晕的 ub 构建器。
 * [POS]: 09-selectall 的地球层；从轨道数据生成地球渲染目标与叠加光带。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */
import * as THREE from "three";
import { ze } from "../../engine/math";
import { Fe } from "../../engine/gfx";
import { Ua, Ir, MR, SR } from "./data";

var ER =
    Fe +
    `
uniform vec3 uCy[6];
void main(){ float lo=(vUv.x-.5)*6.2831853, la=(vUv.y-.5)*3.14159265; vec3 n=vec3(cos(la)*cos(lo),sin(la),-cos(la)*sin(lo)); vec3 p=n; float eye=1.,cyc=0.;
 for(int i=0;i<6;i++){ vec3 c=uCy[i]; float d=acos(clamp(dot(n,c),-1.,1.)); float k=exp(-d*d*(i<2?260.:120.)); float a=k*3.2*sign(c.y); p=p*cos(a)+cross(c,p)*sin(a)+c*dot(c,p)*(1.-cos(a)); cyc=max(cyc,exp(-d*d*(i<2?420.:210.))); eye*=1.-.85*exp(-d*d*26000.); }
 vec3 w=vec3(fbm(p*3.1+1.),fbm(p*3.1+7.),fbm(p*3.1+13.))-.5; vec3 r=p*vec3(1.,1.7,1.)+w*.55; 
 float big=fbm(r*2.6+4.); float mid=fbm(r*9.+w*2.); float fin=fbm(r*31.); float cell=1.-abs(vnoise(r*58.)*2.-1.);
 float band=.5+.5*cos(la*6.)*.4+.25*exp(-pow((la-.07)*7.,2.))-.34*exp(-pow((abs(la)-.42)*5.,2.)); 
 float c=big*.62+mid*.34+fin*.2-.555+band*.13; c+=cyc*.2*(.4+mid); c=smoothstep(.0,.36,c+.02); c*=.55+.6*fin; c+=smoothstep(.5,.75,big)*cell*.12; c*=eye;
 float st=smoothstep(.5,.62,big+cyc*.2)*smoothstep(.5,.62,mid+cyc*.1)*smoothstep(.95,.5,abs(la)); float terr=fbm(n*17.); float rg=0.,ra=.5; { vec3 rp=n*34.+terr*1.5; for(int i=0;i<6;i++){ float v=1.-abs(vnoise(rp)*2.-1.); rg+=ra*v*v; rp=rp*2.13+3.7; ra*=.55; } } o=vec4(clamp(c,0.,1.),clamp(st*1.4,0.,1.),rg,terr); }`,
  _R = `precision highp float; in vec2 position; in vec4 iA,iB; uniform mat3 uView; uniform vec3 uC; uniform vec2 uShift; uniform float uTan,uAsp,uT,uOn,uPxH,uWid; out float vA; out float vS; out float vU;
vec3 pos(float u){ vec3 a=normalize(iA.xyz); vec3 k=normalize(cross(a,vec3(sin(iB.y*6.28),cos(iB.y*6.28),.3))); float dr=.07*pow(u,2.8)*(.2+iB.z), h=.12*u*(1.15-.15*u)*(.55+.8*iB.w); return (a*cos(dr)+k*sin(dr))*(1.+h); }
vec2 proj(vec3 v){ return vec2(v.x/(-v.z*uTan*uAsp)+uShift.x,v.y/(-v.z*uTan)+uShift.y); }
void main(){ float per=9.+iB.x*11.; float ph=fract(uT/per+iA.w); float live=step(iB.w*.999,uOn); float head=min(ph*1.5,1.); float s=position.x; float u=head*s; vec3 v=uView*pos(u)+uC, v2=uView*pos(u+.012)+uC; vec2 a=proj(v),b=proj(v2); vec2 d=(b-a)*vec2(uAsp,1.); d=d/max(length(d),1e-6); vec2 nn=vec2(-d.y,d.x)/vec2(uAsp,1.); float w=uWid*(.75+.9*(1.-s)*ph)/uPxH*2.; gl_Position=vec4(a+nn*position.y*w,0.,1.);
 vec3 rd=normalize(v); float bb=dot(rd,uC); vec3 q=uC-rd*bb; float occ=(dot(q,q)<.9995&&length(v)>bb)?0.:1.; vA=live*occ*smoothstep(0.,.03,ph)*smoothstep(1.,.62,ph)*step(.0,-v.z); vS=s; vU=position.y; }`,
  TR =
    "precision highp float; in float vA,vS,vU; out vec4 o; uniform float uGain; void main(){ float e=exp(-vU*vU*2.6); float h=exp(-(1.-vS)*34.); float tail=pow(vS,1.6)*.13+.012; vec3 c=mix(vec3(.62,.74,1.),vec3(1.,.95,.88),h)*(tail+h*2.4)*e*vA*uGain; o=vec4(c,0.); }";
function ub(i) {
  let { gfx: t } = i,
    e = null,
    n = {
      tMap: null,
      tCloud: null,
      uC: new THREE.Vector3(0, 0, -3),
      uSun: new THREE.Vector3(0, 0, -1),
      uMoon: new THREE.Vector3(-0.5, 0.5, 0.7).normalize(),
      uGeo: new THREE.Matrix3(),
      uShift: new THREE.Vector2(),
      uTan: 0.3,
      uAsp: 1.78,
      uPx: 0,
      uD: 0,
      uFac: 2,
      uCity: 1,
      uMoonI: 1,
      uSunI: 20,
      uT: 0,
      uAir: 1,
      uQ: 1,
      uFadeFac: 0,
      uR: { value: Ir.map(() => new THREE.Vector4()) },
      uS: { value: Ir.map((c, u) => new THREE.Vector4(...MR[u], c[2])) },
    },
    o = null,
    s = null,
    a = {
      uView: { value: new THREE.Matrix3() },
      uC: { value: n.uC },
      uShift: { value: n.uShift },
      uTan: { value: 0.3 },
      uAsp: { value: 1.78 },
      uT: { value: 0 },
      uOn: { value: 0 },
      uPxH: { value: 1080 },
      uWid: { value: 1.6 },
      uGain: { value: 1 },
    },
    r = new THREE.Camera(),
    l = new THREE.Scene();
  return {
    u: n,
    tu: a,
    async init() {
      ((e = await new THREE.TextureLoader().loadAsync(i.asset("selectall-earth.jpg"))),
        (e.colorSpace = THREE.NoColorSpace),
        (e.wrapS = THREE.RepeatWrapping),
        (e.generateMipmaps = !0),
        (e.minFilter = THREE.LinearMipmapLinearFilter),
        (e.anisotropy = 8),
        (e.needsUpdate = !0),
        t.r.initTexture(e));
      let c = t.target({
        w: 4096,
        h: 2048,
        type: THREE.UnsignedByteType,
        mips: !0,
        wrap: THREE.RepeatWrapping,
      });
      c.texture.anisotropy = 4;
      let u = [Ua(14, 63), Ua(17, 89), Ua(-16, 58), Ua(19, 128), Ua(40, -30), Ua(51, 24)].map(
          (y) => new THREE.Vector3(...y),
        ),
        f = t.pass(ER, { uCy: { value: u } });
      (f.render(c),
        f.dispose(),
        (o = t.pass(SR, n, { transparent: !0, blending: THREE.CustomBlending })),
        Object.assign(o.material, {
          blendSrc: THREE.OneFactor,
          blendDst: THREE.OneMinusSrcAlphaFactor,
          blendSrcAlpha: THREE.OneFactor,
          blendDstAlpha: THREE.OneMinusSrcAlphaFactor,
        }),
        (o.u.tMap.value = e),
        (o.u.tCloud.value = c.texture),
        ((this as any).pass = o));
      let h = 40,
        d = 44,
        p = ze(11),
        x = new THREE.InstancedBufferGeometry(),
        v = [],
        m = [];
      for (let y = 0; y <= d; y++) v.push(y / d, -1, y / d, 1);
      for (let y = 0; y < d; y++) m.push(y * 2, y * 2 + 1, y * 2 + 2, y * 2 + 1, y * 2 + 3, y * 2 + 2);
      let g = [],
        b = [];
      for (let y = 0; y < h; y++) {
        let S = Math.floor(p() * 26),
          M = Ir[S],
          w = Ua(M[0] + (p() - 0.5) * 7, M[1] + (p() - 0.5) * 9);
        (g.push(...w, p()), b.push(p(), p(), p(), p()));
      }
      (x.setAttribute("position", new THREE.BufferAttribute(new Float32Array(v), 2)),
        x.setIndex(m),
        x.setAttribute("iA", new THREE.InstancedBufferAttribute(new Float32Array(g), 4)),
        x.setAttribute("iB", new THREE.InstancedBufferAttribute(new Float32Array(b), 4)),
        (x.instanceCount = h),
        (x.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e6)),
        (s = new THREE.Mesh(
          x,
          new THREE.RawShaderMaterial({
            vertexShader: _R,
            fragmentShader: TR,
            glslVersion: THREE.GLSL3,
            uniforms: a,
            transparent: !0,
            depthTest: !1,
            depthWrite: !1,
            side: THREE.DoubleSide,
            blending: THREE.CustomBlending,
            blendSrc: THREE.OneFactor,
            blendDst: THREE.OneFactor,
          }),
        )),
        (s.frustumCulled = !1),
        l.add(s));
    },
    render(c, u) {
      let f = o.u;
      for (let h in n)
        h !== "uS" &&
          h !== "uR" &&
          h !== "tMap" &&
          h !== "tCloud" &&
          !(n[h] && n[h].isVector3) &&
          typeof n[h] == "number" &&
          (f[h].value = n[h]);
      (o.render(c),
        u &&
          ((a.uTan.value = n.uTan),
          (a.uAsp.value = n.uAsp),
          (a.uT.value = n.uT),
          (a.uPxH.value = c.height),
          t.r.render(l, r)));
    },
  };
}

export { ER, _R, TR, ub };
