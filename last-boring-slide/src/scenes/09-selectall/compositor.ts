/**
 * [INPUT]: 依赖 three、engine/gfx 的 Kv 与 09-selectall/sphere。
 * [OUTPUT]: 提供八面体坐标、体积光、射线和 xb 合成器。
 * [POS]: 09-selectall 的最终合成层；组合球壳、太阳和体积光。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */
import * as THREE from "three";
import { Cs, Kv } from "./sphere";

var mb = `
vec2 octE(vec3 d){ d/=abs(d.x)+abs(d.y)+abs(d.z); vec2 p=d.y>=0.?d.xz:(1.-abs(d.zx))*vec2(d.x>=0.?1.:-1.,d.z>=0.?1.:-1.); return p*.5+.5; }
vec3 octD(vec2 u){ u=u*2.-1.; vec3 d=vec3(u.x,1.-abs(u.x)-abs(u.y),u.y); if(d.y<0.) d.xz=(1.-abs(d.zx))*vec2(d.x>=0.?1.:-1.,d.z>=0.?1.:-1.); return normalize(d); }`,
  vb = "fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))";
function xb({ gfx: i }, t, e) {
  let n = i.target({ scale: 0.5 }),
    o = i.target({ scale: 0.5 }),
    s = i.target({ scale: 0.25 }),
    a = i.target({ scale: 0.25 }),
    r = i.target({ w: 384, h: 384, type: THREE.UnsignedByteType, mips: !0 }),
    l = { tTab: t.U.tTab, uSh: t.U.uSh, uA: t.U.uA, uSlit: t.U.uSlit },
    c = i.pass(
      Kv +
        mb +
        "void main(){ vec3 d=octD(vUv); o=vec4(gate(d,0,.10)*gate(d,1,.10)*gate(d,2,.10),gate(d,0,.12),gate(d,0,.12)*gate(d,1,.12),1.); }",
      l,
    ),
    u = i.pass(
      mb +
        `
uniform sampler2D tMap,tN; uniform vec4 uSlit; uniform vec3 uCam; uniform mat3 uCamM; uniform vec2 uShift; uniform float uTan,uAsp,uQ,uI,uT,uA;
void main(){ vec2 cl=vUv*2.-1.; vec3 rd=normalize(uCamM*vec3((cl.x-uShift.x)*uTan*uAsp,(cl.y-uShift.y)*uTan,-1.)); vec3 ro=uCam; const float RV=8.5; float b=-dot(ro,rd); vec3 q=ro+rd*b; float q2=dot(q,q); if(q2>RV*RV||uI<=0.){ o=vec4(0.); return; }
 float h=sqrt(RV*RV-q2); float t0=max(b-h,0.),t1=b+h; float Ro=${(Cs[2] + 0.04).toFixed(3)}; float closed=smoothstep(.45,.95,uA); float D=sqrt(q2)+1e-3; float th0=atan(t0-b,D), th1=atan(t1-b,D); float tS=-1.; if(q2<Ro*Ro) tS=b-sqrt(Ro*Ro-q2);
 int N=int(mix(14.,28.,uQ)); float j=${vb}; float L=0.; float sw=step(.0005,uSlit.w);
 for(int i=0;i<N;i++){ float th=mix(th0,th1,(float(i)+j)/float(N)); float t=b+D*tan(th); vec3 p=ro+rd*t; float r=length(p); if(r<1.02) break; float inside=1.-smoothstep(Ro-.05,Ro+.05,r); float behind=tS>0.&&t>tS?closed*.97:0.; vec3 d=p/r; vec3 m=textureLod(tMap,octE(d),clamp(log2(r*.42),0.,2.)).rgb; float T=r>${Cs[2].toFixed(2)}?m.r:r>${Cs[1].toFixed(2)}?m.b:r>${Cs[0].toFixed(2)}?m.g:1.; T*=mix(1.,.10,inside); T=max(T,smoothstep(uSlit.w*1.3,uSlit.w*.6,abs(dot(d,uSlit.xyz)))*.5*sw*mix(1.,.8,inside));
  vec2 k=vec2(uT*.0016,uT*.0011); float dust=.12+2.9*textureLod(tN,p.xz*.10+k+p.y*.04,0.).r*textureLod(tN,p.yx*.21-k,0.).g; float ph=.6+.9*pow(max(dot(rd,d)*.5+.5,0.),3.); L+=T*dust*ph*(1.-behind)*smoothstep(RV,RV*.45,r); }
 o=vec4(vec3(1.,.87,.71)*L*(th1-th0)/(D*float(N))*uI,1.); }`,
      {
        tMap: r.texture,
        tN: e,
        uSlit: t.U.uSlit,
        uA: t.U.uA,
        uCam: t.U.uCam,
        uCamM: new THREE.Matrix3(),
        uShift: new THREE.Vector2(),
        uTan: 0.3,
        uAsp: 1.78,
        uQ: 1,
        uI: 0,
        uT: 0,
      },
    ),
    f = i.pass(
      "uniform sampler2D tA; uniform vec2 uD; void main(){ vec3 c=texture(tA,vUv).rgb*.29; c+=(texture(tA,vUv+uD*1.4).rgb+texture(tA,vUv-uD*1.4).rgb)*.235; c+=(texture(tA,vUv+uD*3.3).rgb+texture(tA,vUv-uD*3.3).rgb)*.12; o=vec4(c,1.); }",
      { tA: null, uD: new THREE.Vector2() },
    ),
    h = i.pass(
      `uniform sampler2D tA; uniform vec2 uS; uniform float uLen,uPre,uK; void main(){ vec2 d=(uS-vUv)*uLen; float j=uPre>.5?${vb}:.5; vec3 s=vec3(0.); float w=0.; for(int i=0;i<14;i++){ float f=(float(i)+j)/14.; vec3 c=texture(tA,vUv+d*f).rgb; if(uPre>.5){ c=mix(c,vec3(1.,.88,.74)*dot(c,vec3(.4,.4,.2)),.65); c=max(c-.5,0.); c/=1.+.25*max(c.r,max(c.g,c.b)); } float k=1.-.75*f; s+=c*k; w+=k; } o=vec4(s/w*uK,1.); }`,
      { tA: null, uS: new THREE.Vector2(), uLen: 0.5, uPre: 1, uK: 1 },
    ),
    d = i.pass(
      "uniform sampler2D tA,tB; uniform float uVa,uRa; void main(){ o=vec4(texture(tA,vUv).rgb*uVa+texture(tB,vUv).rgb*uRa,0.); }",
      { tA: null, tB: null, uVa: 1, uRa: 1 },
      { transparent: !0, blending: THREE.CustomBlending },
    );
  return (
    Object.assign(d.material, {
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneFactor,
      blendSrcAlpha: THREE.OneFactor,
      blendDstAlpha: THREE.OneFactor,
    }),
    {
      vol: u,
      render(p, x) {
        (c.render(r),
          u.render(n),
          (f.u.tA.value = n.texture),
          f.u.uD.value.set(1 / n.width, 0),
          f.render(o),
          (f.u.tA.value = o.texture),
          f.u.uD.value.set(0, 1 / n.height),
          f.render(n),
          (h.u.tA.value = p.texture),
          h.u.uS.value.set(x.sx, x.sy),
          (h.u.uLen.value = 0.62),
          (h.u.uPre.value = 1),
          (h.u.uK.value = 1),
          h.render(s),
          (h.u.tA.value = s.texture),
          (h.u.uLen.value = 0.055),
          (h.u.uPre.value = 0),
          h.render(a),
          (d.u.tA.value = n.texture),
          (d.u.tB.value = a.texture),
          (d.u.uVa.value = x.vols),
          (d.u.uRa.value = x.rays),
          d.render(p));
      },
    }
  );
}

export { mb, vb, xb };
