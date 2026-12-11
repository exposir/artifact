/**
 * [INPUT]: 依赖 three；依赖 engine/math、engine/gfx；依赖 ./world 的地形、噪声与纸片纹理。
 * [OUTPUT]: 提供纸片、点云、地表、天空、城市与光束的网格工厂。
 * [POS]: 05-swarm 的渲染构建层，向上支撑相机和场景入口。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */

import * as THREE from "three";
import { Ct, K, bt, kt, ze } from "../../engine/math";
import { Fe } from "../../engine/gfx";
import { Ln } from "../../engine/fonts";
import { HA, BA, OA, i5, g0, o5, oh, Ev, VA, sh, Ei, s5, a5, vc, Rr, r5 } from "./world";
export var xc = `precision highp float; precision highp int; precision highp sampler2D;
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
export function l5(i, t, e, { W: n = 300, H: o = 272 } = {}) {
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
export function b0(i, t, { W: e = 1024, H: n = 1024, stride: o = 1 } = {}) {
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
export function c5(i, t) {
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
export var gc = `precision highp float; precision highp int; precision highp sampler2D;
`;
export function u5(i, t, e) {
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
export function f5(i, t) {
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
export function h5(i, t, e, n) {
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
export var d5 = `precision highp float; precision highp int; precision highp sampler2D;
`;
export function _v(i, t, { n: e = 500, seg: n = 22, beam: o = !1 } = {}) {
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
export var w0 = `precision highp float; precision highp int; precision highp sampler2D;
`,
  M0 = 28.8,
  S0 = 16.2,
  yc = 0.7;
export function p5(i, t, e) {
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
