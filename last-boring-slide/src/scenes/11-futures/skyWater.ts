/**
 * [INPUT]: 依赖 three、engine/gfx 的 Bn、materials 的 cn/pn 与 volume 的 KR。
 * [OUTPUT]: 提供 r2 天空/群体渲染器和 l2 水面渲染器。
 * [POS]: 11-futures 的天空与水面层。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */
import * as THREE from "three";
import { Bn } from "../../engine/gfx";
import { cn, pn } from "./materials";
import { KR } from "./volume";

function r2(i, t?) {
  return cn(
    KR(),
    pn(
      i,
      "out vec2 vN; void main(){ vN=position.xy; gl_Position=vec4(position.xy,1.,1.); }",
      Bn +
        `in vec2 vN; uniform mat4 uIV,uCVP; uniform sampler2D tCl; uniform float uMain;
   vec3 rect(vec2 p,vec2 sz,float fill){ vec2 c=p/sz; vec2 f=abs(fract(c)-.5)*sz; vec2 hs=sz*.5*fill; vec2 d=f-hs; float aa=length(fwidth(p))*.8+1e-5; float m=smoothstep(aa,-aa,max(d.x,d.y)); return vec3(m,floor(c)); }
   void main(){ vec4 f=uIV*vec4(vN,1.,1.); vec3 d=normalize(f.xyz/f.w-uCamP); if(uMode>.5) discard; vec3 c=skyBase(d); float m=dot(d,uSunV); float ang=acos(clamp(m,-1.,1.)); vec4 cl=vec4(0.);
   if(uWorld>.5){ vec2 q=d.xz/(d.y+.16); float ci=texture(tNo,q*vec2(.10,.22)+vec2(uT*.0016,0.)).r*texture(tNo,q*vec2(.5,.16)+7.).g; c=mix(c,vec3(.98,.92,.86),smoothstep(.22,.62,ci)*.10*smoothstep(-.25,.15,d.x)*smoothstep(.05,.2,d.y)); c+=vec3(1.,.74,.40)*(3.2*smoothstep(.0205,.0150,ang)+.9*exp(-ang*38.));
     vec4 pc=uCVP*vec4(uCamP+(uMain>.5?d:vec3(d.x,d.y,d.z))*100.,1.); vec2 pu=pc.xy/pc.w*.5+.5; vec2 tx=1./vec2(textureSize(tCl,0)); pu=clamp(pu,.002,.998); cl=texture(tCl,pu)*.36; for(int i=0;i<4;i++){ vec2 o2=i==0?vec2(1.1,.4):i==1?vec2(-.4,1.1):i==2?vec2(-1.1,-.4):vec2(.4,-1.1); cl+=texture(tCl,pu+o2*tx)*.16; } c=c*(1.-cl.a)+cl.rgb; }
   else { // the swarm: perfect lattices overhead, all moving at exactly one speed
     float k=0.; vec2 q=d.xz/(max(d.y,0.)+.035); vec3 sw=vec3(0.); for(int i=0;i<3;i++){ float fi=float(i); float sc=fi<.5?.95:fi<1.5?1.9:3.4; vec2 p=q*sc+vec2(uTime*.018*(1.-fi*.28),uTime*.011*(fi-1.)); vec3 r=rect(p,vec2(.32,.18),.62); float fade=smoothstep(.06,.17,d.y)*smoothstep(.12,.0,length(fwidth(p))); float tw=.55+.45*sin(dot(r.yz,vec2(.21,.33))-uTime*.25); k+=r.x*fade*tw*(.34-.05*fi); sw+=r.x*fade*tw*mix(vec3(.70,.84,1.),vec3(.9,.95,1.),fi*.5); }
     c*=1.-min(k,.5)*.62; float dk=smoothstep(.0050,.0040,ang); vec2 sp=vec2(d.x-uSunV.x,d.y-uSunV.y)+vec2(uTime*.00075,uTime*.0001); vec3 lt=rect(sp,vec2(.0128,.0072),.90); float gl=exp(-ang*34.); c*=mix(1.,1.-.62*lt.x,smoothstep(.16,.02,ang)); c+=vec3(.80,.91,1.)*gl*(1.-lt.x)*.20; c+=vec3(.86,.95,1.)*dk*(4.2-1.8*lt.x); c+=vec3(.80,.91,1.)*exp(-ang*150.)*.35; }
   finS(c); }`,
      {
        uniforms: { uIV: new THREE.Matrix4(), uCVP: new THREE.Matrix4(), tCl: null, uMain: 1, ...t },
        depthWrite: !1,
      },
    ),
    60,
  );
}
function l2(i, t?) {
  let o = [],
    s = new THREE.BufferGeometry();
  for (let r = 0; r <= 150; r++) {
    let l = 8 * Math.pow(60, r / 150);
    for (let c = 0; c <= 8; c++) o.push(l * 1.1 * ((2 * c) / 8 - 1), 0, 34 - l);
  }
  let a = [];
  for (let r = 0; r < 150; r++)
    for (let l = 0; l < 8; l++) {
      let c = r * 9 + l;
      a.push(c, c + 1, c + 8 + 1, c + 1, c + 8 + 2, c + 8 + 1);
    }
  return (
    s.setAttribute("position", new THREE.BufferAttribute(new Float32Array(o), 3)),
    s.setIndex(a),
    cn(
      s,
      pn(
        i,
        "out vec3 vW; void main(){ vW=vec3(position.x,uSea,position.z); gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.); }",
        `in vec3 vW; uniform sampler2D tR; uniform mat4 uRM;
   float wh(vec2 p,float t){ return texture(tNo,p*.055+vec2(-t*.010,t*.004)).r*1.5+texture(tNo,vec2(p.x*.8-p.y*.6,p.x*.6+p.y*.8)*.14+vec2(t*.014,-t*.012)).g*.75+texture(tNo,p*.40+vec2(-t*.034,t*.02)).g*.34; }
   vec2 wv(vec2 p,float t){ float e=.10+.0015*length(p-uCamP.xz); float h=wh(p,t); return vec2(wh(p+vec2(e,0.),t)-h,wh(p+vec2(0.,e),t)-h)/e; }
   vec3 refl(vec3 w,vec2 off){ vec4 q=uRM*vec4(w,1.); vec2 u=q.xy/q.w+off; return texture(tR,clamp(u,.002,.998)).rgb; }
   void main(){ vec3 V=uCamP-vW; float d=length(V); V/=d; vec4 b=baked(vW.xz); vec2 fe=abs((vW.xz-uDF.xy)*uDF.zw-.5); float dep=max(fe.x,fe.y)>.49?6.:uSea-b.b; 
    if(uWorld>.5){ float g=gust(vW.xz); vec2 n2=wv(vW.xz,uT); float amp=(.085+.13*g*uWind)*smoothstep(0.,1.2,dep); vec3 N=normalize(vec3(n2.x*amp,1.,n2.y*amp)); float fr=.03+.97*pow(1.-max(dot(V,normalize(mix(vec3(0.,1.,0.),N,.8))),.0),5.); fr=min(fr,.80); float ds=1./(1.+d*.02);
      vec3 rc=refl(vW,vec2(n2.x,n2.y*1.7)*amp*.15*ds); 
      vec3 shal=vec3(.055,.34,.33),deep=vec3(.008,.085,.135); vec3 wc=mix(shal,deep,smoothstep(.1,2.6,dep)); wc=mix(vec3(.46,.42,.30),wc,smoothstep(.0,.45,dep)); float sh=shadow(vW,.5); wc*=.35+.75*sh; wc+=vec3(.0,.05,.045)*g; 
      vec3 c=mix(wc,rc,fr); vec3 H=normalize(V+uSunV); float nd=max(dot(normalize(vec3(n2.x*amp*1.35,1.,n2.y*amp*1.3)),H),0.); float sp=pow(nd,420.)*5.+pow(nd,70.)*.22; c+=vec3(1.,.72,.40)*sp*1.3*(1.+.4*uOpen)*(1.-.5*uCool);
      vec3 H2=normalize(V+uSunL); c+=sunC()*pow(max(dot(N,H2),0.),260.)*.25;
      float fo=texture(tNo,vW.xz*.22+vec2(uT*.012,0.)).g; float ph=dep*3.4-uT*.55+fo*2.6; float line=smoothstep(.72,.98,sin(ph)*.5+.5)*smoothstep(.95,.1,dep); float foam=max(smoothstep(.22,.02,dep+ (fo-.5)*.35),line*.75*smoothstep(.35,.6,fo)); float cap=smoothstep(.70,.80,texture(tNo,vW.xz*vec2(.5,.9)+vec2(-uT*.05,uT*.01)).g*.75+texture(tNo,vW.xz*2.1).g*.25)*smoothstep(.35,.8,g)*.35*smoothstep(80.,20.,d); c=mix(c,vec3(.86,.90,.90)*(.55+.5*sh),clamp(foam+cap,0.,.9)); fin(c,vW); }
    else { // glass
      float fr=.38+.62*pow(1.-max(V.y,0.),3.); vec2 off=vec2(0.); float rip=sin(length(vW.xz-vec2(6.1,-41.))*.55-uTime*.35); off.y=rip*.00035; vec3 rc=refl(vW,off); vec3 wc=mix(vec3(.11,.13,.15),vec3(.010,.016,.022),smoothstep(.0,2.0,dep)); wc*=.6+.4*shadow(vW,.4); vec3 c=mix(wc,rc*vec3(.94,.97,1.),fr); vec3 H=normalize(V+uSunV);  
      c=mix(c,vec3(.30,.34,.38),smoothstep(.05,.0,abs(dep-.03))*.5); fin(c,vW); } }`,
        { uniforms: { tR: null, uRM: new THREE.Matrix4() } },
      ),
      30,
    )
  );
}

export { r2, l2 };
