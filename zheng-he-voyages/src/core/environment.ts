/**
 * [INPUT]: 依赖 core/runtime 提供的 T、renderer、scene、camera、U、G_COMMON、G_WAVE、waveH 与 flash。
 * [OUTPUT]: 提供电影级后处理管线 Post、天穹 sky、海面与古海图一体网格 ocean、海面组 sea、GPU 粒子系统 P 与视觉特效 FX。
 * [POS]: core/ 环境与视觉特效层，封装海洋大气、二十四山宣纸针路海图、粒子发射与五级辉光/胶片颗粒后期合成。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */
import type * as THREE from "three";
import { GLOK, G_COMMON, G_WAVE, HDR, MOBILE, Q, T, U, V3, camera, flash, mkU, renderer, scene, waveH } from "./runtime";

const Post = (() => {
  if (!GLOK) return null as any;
  const fsScene = new T.Scene(), fsCam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const quad = new T.Mesh(new T.PlaneGeometry(2, 2), undefined); quad.frustumCulled = false; fsScene.add(quad);
  const VS = `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`;
  const mk = (fs: string, u: Record<string, any>, blend?: any) => new T.ShaderMaterial({ vertexShader: VS, fragmentShader: fs, uniforms: u, depthTest: false, depthWrite: false, blending: blend || T.NoBlending });
  const type = HDR ? T.HalfFloatType : T.UnsignedByteType;
  const rt = (depth?: boolean, ty?: any) => new T.WebGLRenderTarget(4, 4, { minFilter: T.LinearFilter, magFilter: T.LinearFilter, format: T.RGBAFormat, type: ty || type, depthBuffer: !!depth, stencilBuffer: false });
  const main = rt(true), ldr = rt(false, T.UnsignedByteType), mips: THREE.WebGLRenderTarget[] = [];
  for (let i = 0; i < Q.bloom; i++) mips.push(rt(false));
  const pre = mk(`varying vec2 vUv; uniform sampler2D tex; uniform vec2 px; uniform float thr;
    void main(){ vec3 c=(texture2D(tex,vUv+px*vec2(-1.,-1.)).rgb+texture2D(tex,vUv+px*vec2(1.,-1.)).rgb+texture2D(tex,vUv+px*vec2(-1.,1.)).rgb+texture2D(tex,vUv+px*vec2(1.,1.)).rgb)*.25;
      c=min(c,vec3(24.)); float b=max(c.r,max(c.g,c.b)); float w=max(b-thr,0.)/max(b,1e-4); gl_FragColor=vec4(c*w*w,1.); }`,
    { tex: { value: null }, px: { value: new T.Vector2() }, thr: { value: 1 } });
  const down = mk(`varying vec2 vUv; uniform sampler2D tex; uniform vec2 px;
    void main(){ vec3 c=texture2D(tex,vUv).rgb*4.; c+=texture2D(tex,vUv+px*vec2(-1.,-1.)).rgb+texture2D(tex,vUv+px*vec2(1.,-1.)).rgb+texture2D(tex,vUv+px*vec2(-1.,1.)).rgb+texture2D(tex,vUv+px*vec2(1.,1.)).rgb; gl_FragColor=vec4(c*.125,1.); }`,
    { tex: { value: null }, px: { value: new T.Vector2() } });
  const up = mk(`varying vec2 vUv; uniform sampler2D tex; uniform vec2 px; uniform float k;
    void main(){ vec3 c=texture2D(tex,vUv+px*vec2(-2.,0.)).rgb+texture2D(tex,vUv+px*vec2(2.,0.)).rgb+texture2D(tex,vUv+px*vec2(0.,-2.)).rgb+texture2D(tex,vUv+px*vec2(0.,2.)).rgb;
      c+=2.*(texture2D(tex,vUv+px*vec2(-1.,-1.)).rgb+texture2D(tex,vUv+px*vec2(1.,-1.)).rgb+texture2D(tex,vUv+px*vec2(-1.,1.)).rgb+texture2D(tex,vUv+px*vec2(1.,1.)).rgb);
      gl_FragColor=vec4(c/12.*k,1.); }`,
    { tex: { value: null }, px: { value: new T.Vector2() }, k: { value: 1 } }, T.AdditiveBlending);
  const FILM = `
    uniform float uGrain, uTime2, uVig, uFade, uFlash, uRain; uniform vec2 uRes;
    float h12(vec2 p){ vec3 p3=fract(vec3(p.xyx)*.1031); p3+=dot(p3,p3.yzx+33.33); return fract((p3.x+p3.y)*p3.z); }
    vec3 film(vec3 c, vec2 uv){
      vec2 q=(uv-.5)*vec2(min(uRes.x/uRes.y,1.),min(uRes.y/uRes.x,1.))*2.;
      float v=smoothstep(.35,1.55,length(q)); c*=1.-uVig*v;
      if(uRain>0.){ vec2 r=vec2(uv.x*uRes.x*.5+uv.y*uRes.y*.16, uv.y*14.+uTime2*26.); float s=h12(floor(vec2(r.x,floor(r.y)))); float st=step(.985,s)*fract(r.y); c+=vec3(.52,.58,.65)*st*uRain*.22; }
      float t=floor(uTime2*24.); float g=h12(gl_FragCoord.xy+t*17.13)+h12(gl_FragCoord.xy*1.37-t*7.7)-1.;
      float l=dot(c,vec3(.3,.5,.2)); c+=g*uGrain*(.35+.65*smoothstep(.0,.25,l)*(1.-.5*l));
      c=mix(c,vec3(1.,.96,.88),uFlash); c*=1.-uFade;
      return c;
    }`;
  const comp = mk(`varying vec2 vUv; uniform sampler2D tScene, tBloom; uniform float uBloom, uExp, uSat, uCon; uniform vec3 uTint; uniform float uFinal;
    ${FILM}
    vec3 aces(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
    void main(){
      vec3 c=texture2D(tScene,vUv).rgb; vec3 b=texture2D(tBloom,vUv).rgb;
      c=(c+b*uBloom)*uExp*uTint;
      c=aces(c); c=pow(c,vec3(1./2.2));
      float l=dot(c,vec3(.3,.59,.11)); c=mix(vec3(l),c,uSat); c=(c-.5)*uCon+.5;
      c=max(c,0.);
      if(uFinal>.5) c=film(c,vUv);
      gl_FragColor=vec4(c,1.);
    }`, {
    tScene: { value: null }, tBloom: { value: null }, uBloom: { value: .2 }, uExp: { value: 1 }, uSat: { value: 1 }, uCon: { value: 1 }, uTint: { value: V3(1, 1, 1) }, uFinal: { value: 1 },
    uGrain: { value: .05 }, uTime2: U.uTime, uVig: { value: .55 }, uFade: { value: 1 }, uFlash: { value: 0 }, uRain: { value: 0 }, uRes: { value: new T.Vector2(1, 1) }
  });
  const fxaa = mk(`varying vec2 vUv; uniform sampler2D tex; uniform vec2 px;
    ${FILM}
    float lum(vec3 c){ return dot(c,vec3(.299,.587,.114)); }
    void main(){
      vec3 m=texture2D(tex,vUv).rgb;
      float nw=lum(texture2D(tex,vUv+px*vec2(-1.,-1.)).rgb), ne=lum(texture2D(tex,vUv+px*vec2(1.,-1.)).rgb), sw=lum(texture2D(tex,vUv+px*vec2(-1.,1.)).rgb), se=lum(texture2D(tex,vUv+px*vec2(1.,1.)).rgb), lm=lum(m);
      float mn=min(lm,min(min(nw,ne),min(sw,se))), mx=max(lm,max(max(nw,ne),max(sw,se)));
      vec2 d=vec2(-((nw+ne)-(sw+se)), (nw+sw)-(ne+se));
      float red=max((nw+ne+sw+se)*.03125,.0078125); float rm=1./(min(abs(d.x),abs(d.y))+red);
      d=clamp(d*rm,vec2(-8.),vec2(8.))*px;
      vec3 a=.5*(texture2D(tex,vUv+d*(1./3.-.5)).rgb+texture2D(tex,vUv+d*(2./3.-.5)).rgb);
      vec3 b=a*.5+.25*(texture2D(tex,vUv+d*-.5).rgb+texture2D(tex,vUv+d*.5).rgb);
      float lb=lum(b); vec3 c=(lb<mn||lb>mx)?a:b;
      gl_FragColor=vec4(film(c,vUv),1.);
    }`, { tex: { value: null }, px: { value: new T.Vector2() }, uGrain: comp.uniforms.uGrain, uTime2: U.uTime, uVig: comp.uniforms.uVig, uFade: comp.uniforms.uFade, uFlash: comp.uniforms.uFlash, uRain: comp.uniforms.uRain, uRes: comp.uniforms.uRes });
  let W = 4, H = 4, scale = Q.scale;
  function pass(mat: THREE.ShaderMaterial, target: THREE.WebGLRenderTarget | null) { quad.material = mat; renderer.setRenderTarget(target); renderer.render(fsScene, fsCam); }
  function resize() {
    const pr = renderer.getPixelRatio(), cw = Math.max(2, Math.floor(innerWidth * pr)), ch = Math.max(2, Math.floor(innerHeight * pr));
    W = Math.max(2, Math.round(cw * scale)); H = Math.max(2, Math.round(ch * scale));
    main.setSize(W, H); ldr.setSize(W, H);
    let w = W, h = H; for (const m of mips) { w = Math.max(2, w >> 1); h = Math.max(2, h >> 1); m.setSize(w, h); }
    comp.uniforms.uRes.value.set(cw, ch);
  }
  function render() {
    renderer.setRenderTarget(main); renderer.clear(); renderer.render(scene, camera);
    pre.uniforms.tex.value = main.texture; pre.uniforms.px.value.set(.5 / W, .5 / H); pass(pre, mips[0]);
    for (let i = 1; i < mips.length; i++) { down.uniforms.tex.value = mips[i - 1].texture; down.uniforms.px.value.set(.5 / mips[i - 1].width, .5 / mips[i - 1].height); pass(down, mips[i]); }
    for (let i = mips.length - 1; i > 0; i--) { up.uniforms.tex.value = mips[i].texture; up.uniforms.px.value.set(.5 / mips[i].width, .5 / mips[i].height); pass(up, mips[i - 1]); }
    comp.uniforms.tScene.value = main.texture; comp.uniforms.tBloom.value = mips[0].texture;
    if (Q.fxaa) { comp.uniforms.uFinal.value = 0; pass(comp, ldr); fxaa.uniforms.tex.value = ldr.texture; fxaa.uniforms.px.value.set(1 / W, 1 / H); pass(fxaa, null); }
    else { comp.uniforms.uFinal.value = 1; pass(comp, null); }
  }
  return { resize, render, u: comp.uniforms, pre, get scale() { return scale; }, set scale(v: number) { scale = v; resize(); }, main, mips };
})();

const sea = new T.Group();
scene.add(sea);

const sky = new T.Mesh(new T.SphereGeometry(30000, 32, 16), new T.ShaderMaterial({
  uniforms: mkU({ uPolaris: { value: V3(.855, .295, -.426).normalize() } }), side: T.BackSide, depthWrite: false, depthTest: false,
  vertexShader: `varying vec3 vDir; void main(){ vDir=position; vec4 p=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.); gl_Position=p.xyww; }`,
  fragmentShader: G_COMMON + `
    varying vec3 vDir; uniform float uCloud, uStars, uLightning; uniform vec3 uPolaris;
    void main(){
      vec3 d=normalize(vDir); vec3 c;
      if(d.y<0.){ c=skyBase(normalize(vec3(d.x,.03,d.z))); }
      else {
        c=skyBase(d);
        float sd=max(dot(d,uSunDir),0.);
        c+=uSunCol*uSunGlow*(smoothstep(.99945,.9998,sd)*5.+pow(sd,700.)*1.2);
        vec2 p=d.xz/(d.y+.14);
        float n=fbm(p*1.3+vec2(uTime*.004,0.)), n2=fbm2(p*3.4-vec2(uTime*.007,3.));
        float cov=smoothstep(1.-uCloud,1.2-uCloud*.7,n*.8+n2*.3);
        vec3 cc=mix(uSkyHor*1.1,uSkyZen*.7+uAmb*.5,.45+.4*n2);
        cc+=uSunCol*uSunGlow*.22*pow(sd,3.)*(1.-n2);
        cc+=vec3(.65,.78,1.)*uLightning*(.2+1.6*n*n);
        float cm=cov*smoothstep(0.,.1,d.y)*.9;
        c=mix(c,cc,cm);
        if(uStars>0.){
          vec3 q=d*175.; vec3 id=floor(q); float h=hash12(id.xy+id.z*31.7); vec3 f=fract(q)-.5;
          float s=smoothstep(.16,.0,length(f))*step(.973,h);
          float mw=exp(-pow((d.z*.72+d.x*.32-d.y*.28)*3.8,2.))*smoothstep(.03,.38,d.y);
          c+=vec3(.16,.21,.34)*mw*uStars*(1.-cm)*.32;
          c+=vec3(.88,.93,1.)*s*uStars*(.55+.45*sin(uTime*1.7+h*90.))*smoothstep(.02,.25,d.y)*(1.-cm)*2.1;
          float pd=max(dot(d,uPolaris),0.);
          c+=vec3(1.,.86,.56)*uStars*(smoothstep(.99986,.99998,pd)*5.5+pow(pd,900.)*1.1)*(1.-cm*.5);
        }
      }
      gl_FragColor=vec4(c,1.);
    }`
}));
sky.frustumCulled = false;
sky.renderOrder = -10;
sea.add(sky);

const ocean = (() => {
  const R = Q.rings, S = Q.segs, pos = new Float32Array((R + 1) * S * 3), idx: number[] = [];
  for (let i = 0; i <= R; i++) {
    const r = i === 0 ? 0 : 1.6 * (Math.exp(i / R * 9.75) - 1) + i * .9;
    for (let j = 0; j < S; j++) { const a = j / S * Math.PI * 2, o = (i * S + j) * 3; pos[o] = Math.cos(a) * r; pos[o + 1] = 0; pos[o + 2] = Math.sin(a) * r; }
  }
  for (let i = 0; i < R; i++) for (let j = 0; j < S; j++) { const a = i * S + j, b = i * S + (j + 1) % S, c = a + S, d = b + S; idx.push(a, c, b, b, c, d); }
  const g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(pos, 3)); g.setIndex(idx);
  const m = new T.ShaderMaterial({
    uniforms: mkU({ uCenter: { value: new T.Vector2() }, uRose: { value: new T.Vector2(-1950, 2150) } }), side: T.DoubleSide,
    vertexShader: G_COMMON + G_WAVE + `
      uniform vec2 uCenter; varying vec3 vW; varying float vFade;
      void main(){ vec2 p=position.xz+uCenter; float r=length(position.xz); vFade=1./(1.+r*r/5.0e6);
        vec3 w=waveD(p,uTime); vW=vec3(p.x,w.x*vFade*(1.-uChart),p.y);
        gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.); }`,
    fragmentShader: G_COMMON + G_WAVE + `
      varying vec3 vW; varying float vFade; uniform vec3 uWater, uChartC; uniform float uFoam, uLightning; uniform vec2 uRose;
      float rip(vec2 p,float t){ return vnoise(p*.42+vec2(t*.35,t*.12))+.5*vnoise(p*1.13+vec2(-t*.5,t*.33))${MOBILE ? "" : "+.25*vnoise(p*2.9+vec2(t*.6,-t*.7))"}; }
      vec3 chart(vec2 p){
        float gw=max(fwidth(p.x),fwidth(p.y))+1e-3;
        float paper=fbm(p*.0032)*.6+fbm2(p*.028)*.3+vnoise(p*.48)*.1;
        vec3 col=mix(vec3(.49,.38,.23),vec3(.80,.68,.46),paper);
        col*=.82+.34*fbm(p*.001+2.7);
        vec3 ink=vec3(.20,.13,.07), cinnabar=vec3(.48,.15,.08);
        vec2 gp=abs(fract(p/580.-.5)-.5)*580.; col=mix(col,ink,(1.-smoothstep(0.,gw*1.3,min(gp.x,gp.y)))*.28);
        vec2 r=p-uRose; float rl=length(r), a=atan(r.y,r.x)/6.2831853;
        float seg24=abs(fract(a*24.-.5)-.5)/24.*6.2831853*rl;
        col=mix(col,ink,(1.-smoothstep(0.,gw*1.2,seg24))*.16*smoothstep(260.,340.,rl));
        float ring=min(min(abs(rl-360.),abs(rl-315.)),abs(rl-235.));
        col=mix(col,ink,(1.-smoothstep(0.,gw*1.45,ring))*.56);
        float a8=abs(fract(a*8.)-.5)*2., a4=abs(fract(a*4.)-.5)*2.;
        float star=max(step(rl,mix(75.,230.,pow(a4,6.))),step(rl,mix(55.,155.,pow(a8,6.))));
        col=mix(col,mix(ink,cinnabar,step(.5,fract(a*8.+.25))),star*.64);
        vec2 c=p-uChartC.xz; float lamp=exp(-dot(c,c)/(uChartC.y*uChartC.y));
        return col*(.17+.85*lamp)*vec3(1.08,.93,.72);
      }
      void main(){
        vec3 Vv=cameraPosition-vW; float dist=length(Vv); vec3 V=Vv/dist;
        vec3 c;
        if(uChart<.999){
          vec3 w=waveD(vW.xz,uTime);
          float rf=1./(1.+dist*.0035), e=.4, t=uTime;
          float n0=rip(vW.xz,t); vec2 g=vec2(rip(vW.xz+vec2(e,0.),t)-n0,rip(vW.xz+vec2(0.,e),t)-n0)/e;
          float gk=.5*(.35+.65*uChop)*rf;
          vec3 n=normalize(vec3(-w.y*vFade-g.x*gk,1.,-w.z*vFade-g.y*gk));
          float fr=.02+.98*pow(1.-max(dot(n,V),0.),5.);
          vec3 R=reflect(-V,n); R.y=abs(R.y)+.02; R=normalize(R);
          vec3 refl=skyBase(R);
          float sd=max(dot(R,uSunDir),0.);
          refl+=uSunCol*uSunGlow*(pow(sd,300.)*16.+pow(sd,30.)*.35);
          refl+=vec3(.6,.75,1.)*uLightning*.5;
          vec3 body=uWater*(uAmb*2.2+uSunCol*(.25+.5*max(uSunDir.y,0.)));
          body+=uWater*uSunCol*smoothstep(.3,2.6,w.x*vFade)*.95*max(dot(-V.xz,normalize(uSunDir.xz+1e-4)),0.);
          c=mix(body,refl,fr);
          for(int i=0;i<4;i++){ vec3 L=uLPos[i].xyz-vW; float r2=uLPos[i].w; float d2=dot(L,L); float at=1./(1.+d2/(r2*r2*6.)); c+=uLCol[i]*at*at*(pow(max(dot(R,L*inversesqrt(d2)),0.),18.)*1.5+.04); }
          if(uFoam>0.){ float f=smoothstep(.62,1.,n0*.42+w.x*vFade*.11/max(uSwell,1.)+.32*uFoam)*uFoam*rf*1.6; c=mix(c,vec3(.82,.86,.91)*(uAmb*2.4+uSunCol*.6+uLightning),clamp(f,0.,1.)); }
          c=applyFog(c,vW);
        }
        if(uChart>.001) c=mix(c,chart(vW.xz),uChart);
        gl_FragColor=vec4(c,1.);
      }`
  });
  const mesh = new T.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = -5; sea.add(mesh);
  return mesh;
})();

const P = (() => {
  const N = Q.pcap, g = new T.InstancedBufferGeometry(), q = new T.PlaneGeometry(1, 1);
  g.index = q.index; g.setAttribute("position", q.attributes.position);
  const A: Record<string, THREE.InstancedBufferAttribute> = {};
  const add = (n: string, s: number) => { A[n] = new T.InstancedBufferAttribute(new Float32Array(N * s), s); A[n].setUsage(T.DynamicDrawUsage); g.setAttribute(n, A[n]); };
  add("aP", 3); add("aV", 3); add("aT", 4); add("aC", 4); add("aM", 4);
  for (let i = 0; i < N; i++) { A.aT.array[i * 4] = -1e6; A.aT.array[i * 4 + 1] = 1; }
  g.instanceCount = N;
  const m = new T.ShaderMaterial({
    uniforms: mkU({ uWind: { value: V3(2.2, 0, .7) }, uPolaris: sky.material.uniforms.uPolaris }), transparent: true, depthWrite: false,
    blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, blendEquation: T.AddEquation,
    vertexShader: G_COMMON + `
      attribute vec3 aP, aV; attribute vec4 aT, aC, aM; uniform vec3 uWind;
      varying vec2 vUv; varying vec4 vC; varying vec3 vW; varying float vK, vSeed, vType;
      void main(){
        float age=uTime-aT.x, k=age/aT.y; vUv=position.xy*2.; vK=k; vC=vec4(aC.rgb,aM.w); vSeed=aM.z; vType=aC.w; vW=aP;
        if(age<0.||k>=1.){ gl_Position=vec4(2.,2.,2.,1.); return; }
        float dr=aM.y, tt=dr>0.?(1.-exp(-dr*age))/dr:age;
        vec3 c=aP+aV*tt+vec3(0.,-.5*aM.x*age*age,0.)+uWind*age*smoothstep(0.,2.5,age)*step(aC.w,.5);
        float s=mix(aT.z,aT.w,pow(k,.6));
        float rot=aM.z*6.283+age*((aC.w>1.5&&aC.w<2.5)?11.*(aM.z-.5):.1*(aM.z-.5));
        float cr=cos(rot), sr=sin(rot);
        vec4 mv=viewMatrix*vec4(c,1.); mv.xy+=mat2(cr,-sr,sr,cr)*position.xy*s;
        vW=c; gl_Position=projectionMatrix*mv;
      }`,
    fragmentShader: G_COMMON + `
      varying vec2 vUv; varying vec4 vC; varying vec3 vW; varying float vK, vSeed, vType;
      void main(){
        float r=length(vUv); if(r>1.) discard;
        float fin=smoothstep(0.,.07,vK), fout=1.-smoothstep(.5,1.,vK);
        if(vType<.5){
          float n=fbm2(vUv*1.5+vSeed*37.+vec2(0.,vK*1.3));
          float a=smoothstep(1.,.1,r+(n-.5)*.75)*vC.a*fin*fout;
          vec3 lit=uAmb*1.7+uSunCol*uSunK*(.3+.35*n)+ptScatter(vW)*1.5;
          vec3 col=applyFog(vC.rgb*lit*(.65+.55*n),vW);
          gl_FragColor=vec4(col*a,a);
        } else if(vType<1.5){
          float g=pow(1.-r,2.4)*(1.-vK); gl_FragColor=vec4(vC.rgb*g*vC.a,0.);
        } else if(vType<2.5){
          if(max(abs(vUv.x),abs(vUv.y)*3.)>.9) discard;
          vec3 col=vC.rgb*(uAmb*1.6+uSunCol*uSunK*.7+ptScatter(vW)); gl_FragColor=vec4(applyFog(col,vW)*fout,fout);
        } else {
          float n=vnoise(vUv*3.+vSeed*50.); float a=smoothstep(1.,.2,r)*n*vC.a*fout*fin;
          vec3 col=vC.rgb*(uAmb*2.4+uSunCol*uSunK*.8+ptScatter(vW)); gl_FragColor=vec4(applyFog(col,vW)*a,a);
        }
      }`
  });
  const mesh = new T.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = 20; scene.add(mesh);
  let head = 0, dirty = false;
  function spawn(x: number, y: number, z: number, vx: number, vy: number, vz: number, life: number, s0: number, s1: number, r: number, gr: number, b: number, type?: number, grav?: number, drag?: number, alpha?: number) {
    const i = head; head = (head + 1) % N;
    (A.aP.array as Float32Array).set([x, y, z], i * 3); (A.aV.array as Float32Array).set([vx, vy, vz], i * 3);
    (A.aT.array as Float32Array).set([U.uTime.value, life, s0, s1], i * 4); (A.aC.array as Float32Array).set([r, gr, b, type || 0], i * 4);
    (A.aM.array as Float32Array).set([grav || 0, drag || 0, Math.random(), alpha == null ? 1 : alpha], i * 4); dirty = true;
  }
  function flush() { if (dirty) { for (const k in A) A[k].needsUpdate = true; dirty = false; } }
  function clear() { for (let i = 0; i < N; i++) (A.aT.array as Float32Array)[i * 4] = -1e6; dirty = true; }
  return { spawn, flush, clear, mesh, wind: m.uniforms.uWind.value, N };
})();

const R1 = (a: number, b: number) => a + Math.random() * (b - a);
const FX = {
  shot(x: number, y: number, z: number, dx: number, dz: number, sc?: number, light?: boolean) {
    sc = sc || 1;
    P.spawn(x + dx * 2 * sc, y, z + dz * 2 * sc, dx * 8, 0, dz * 8, .18, 5 * sc, 14 * sc, 7.5, 3.6, 1.2, 1, 0, 0, 1);
    for (let i = 0; i < 3; i++) {
      const v = R1(14, 44) * sc;
      P.spawn(x + dx * 2, y + R1(-.5, .5), z + dz * 2, dx * v + R1(-3, 3), R1(0, 3), dz * v + R1(-3, 3), R1(8, 15), 3 * sc, R1(18, 30) * sc, .82, .78, .72, 0, 0, 1.5, R1(.28, .46));
    }
    if (light !== false) flash(x + dx * 4, y + 1, z + dz * 4, 9, 4.4, 1.4, 28 * sc, .36);
  },
  puff(x: number, y: number, z: number, size: number, life: number, shade: number, alpha?: number, vy?: number) {
    P.spawn(x, y, z, R1(-1, 1), vy == null ? R1(.3, 1.5) : vy, R1(-1, 1), life, size * .5, size, shade, shade * .97, shade * .93, 0, 0, .4, alpha == null ? .45 : alpha);
  },
  splash(x: number, z: number, sc?: number) {
    sc = sc || 1; const y = waveH(x, z, U.uTime.value);
    for (let i = 0; i < 7; i++) P.spawn(x, y, z, R1(-2.5, 2.5) * sc, R1(7, 14) * sc, R1(-2.5, 2.5) * sc, R1(1.1, 1.8), 1.2 * sc, R1(3, 5) * sc, .85, .88, .9, 3, 13, .3, .8);
  },
  splinters(x: number, y: number, z: number, n: number, sp?: number) {
    sp = sp || 1;
    for (let i = 0; i < n; i++) P.spawn(x, y, z, R1(-7, 7) * sp, R1(2, 11) * sp, R1(-7, 7) * sp, R1(1, 2.2), R1(.25, .7), R1(.25, .7), .36, .22, .11, 2, 12, .2, 1);
    P.spawn(x, y, z, 0, 2, 0, 1.6, 1, 5, .55, .5, .42, 0, 0, 1, .5);
  },
  fire(x: number, y: number, z: number, sc?: number) {
    sc = sc || 1;
    P.spawn(x + R1(-6, 6) * sc, y + R1(0, 4), z + R1(-2, 2) * sc, R1(-1, 1), R1(5, 11), R1(-1, 1), R1(.6, 1.1), R1(5, 9) * sc, 2, 6.2, 2.1, .42, 1, 0, 0, .82);
    if (Math.random() < .5) P.spawn(x + R1(-5, 5) * sc, y + 8, z, R1(-1, 1), R1(8, 13), R1(-1, 1), R1(13, 20), 9 * sc, R1(38, 66) * sc, .1, .09, .085, 0, 0, .12, .58);
  },
  ember(x: number, y: number, z: number, sc?: number) {
    sc = sc || 1;
    P.spawn(x + R1(-2, 2) * sc, y, z + R1(-2, 2) * sc, R1(-1.2, 1.2), R1(1.8, 4.5), R1(-1.2, 1.2), R1(2.2, 4.2), .55 * sc, .15 * sc, 4.5, 2.1, .6, 1, 0, .25, .85);
  },
  dust(x: number, y: number, z: number, n: number) {
    for (let i = 0; i < n; i++) P.spawn(x + R1(-.6, .6), y, z + R1(-.6, .6), R1(-.1, .1), R1(-.45, -.12), R1(-.1, .1), R1(2.5, 5), .04, R1(.18, .38), .82, .71, .54, 0, 0, .5, .14);
  }
};

export { FX, P, Post, R1, ocean, sea, sky };
