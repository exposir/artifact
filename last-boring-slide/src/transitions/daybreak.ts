/**
 * [INPUT]: 依赖 three 的实例化几何、混合材质与渲染目标；依赖 engine/gfx 的 Fe、Sn；依赖 engine/types 的 TransitionDef；依赖 helpers 的 mip、数值曲线与阻尼映射。
 * [OUTPUT]: 提供 sw/daybreak 粒子破晓转场及其语义别名。
 * [POS]: transitions 的粒子与辉光实现，组合两组 mip、加法混合碎屑以及最终色调合成。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */
import * as THREE from "three";
import { Fe, Sn } from "../engine/gfx";
import type { TransitionDef } from "../engine/types";
import { Br, ia, ke, we, xn } from "./helpers";

var K0 = 34,
  ow = 20,
  sw: TransitionDef = {
    dur: 3.4,
    create(i) {
      let { gfx: t } = i,
        e = ia(i, 0),
        n = ia(i, 1),
        o = t.target({ scale: 0.5 }),
        s = t.target({ scale: 0.5 }),
        a = t.target({ scale: 0.5 }),
        r = t.target({ scale: 0.5 }),
        l = t.pass(
          Fe +
            "uniform sampler2D tM; uniform float uR,uAsp,uHi,uExp; uniform vec2 uDrift; void main(){ float j=hash12(gl_FragCoord.xy)*6.2831; float sy=float(textureSize(tM,0).y); float lod=max(0.,log2(uR*sy/4.6)); vec3 s=vec3(0.); float w=0.; vec2 fc=(vUv-.5); float cat=clamp(length(fc*vec2(1.,.8))*1.15,0.,.75); vec2 cd=normalize(fc+1e-5); for(int i=0;i<40;i++){ float f=(float(i)+.5)/40.; float a=float(i)*2.399963+j; vec2 d=vec2(cos(a),sin(a))*sqrt(f); d-=cd*dot(d,cd)*cat*.45; vec3 c=textureLod(tM,vUv+uDrift+d*uR*vec2(1./uAsp,1.),lod).rgb; float l=dot(c,vec3(.2126,.7152,.0722)); float k=1.+uHi*l*l*l+.0*f; c*=1.+uExp*l*l; s+=c*k; w+=k; } o=vec4(s/w,1.); }",
          { tM: null, uR: 0, uAsp: 1, uHi: 0, uExp: 0, uDrift: new THREE.Vector2() },
        ),
        c = t.pass(
          "uniform sampler2D tM; uniform float uR,uAsp; void main(){ vec3 s=texture(tM,vUv).rgb; float w=1.; for(int i=0;i<12;i++){ float f=(float(i)+.5)/12.; float a=float(i)*2.399963; s+=texture(tM,vUv+vec2(cos(a),sin(a))*sqrt(f)*uR*vec2(1./uAsp,1.)).rgb; w+=1.; } o=vec4(s/w,1.); }",
          { tM: null, uR: 0, uAsp: 1 },
        ),
        u = (m, g, b, y, S, M) => {
          let w = l.u;
          ((w.tM.value = m),
            (w.uR.value = g),
            (w.uAsp.value = t.aspect),
            (w.uHi.value = b),
            (w.uExp.value = y),
            w.uDrift.value.set(S, 0),
            l.render(o),
            (c.u.tM.value = o.texture),
            (c.u.uR.value = g * 0.24),
            (c.u.uAsp.value = t.aspect),
            c.render(M));
        },
        f = { tM: { value: null }, p: { value: 0 }, uAsp: { value: 1 }, uTime: { value: 0 } },
        h = new THREE.Scene(),
        d = new THREE.Camera(),
        p = new THREE.InstancedBufferGeometry();
      (p.setAttribute(
        "position",
        new THREE.BufferAttribute(new Float32Array([-1, -1, 1, -1, 1, 1, -1, 1]), 2),
      ),
        p.setIndex([0, 1, 2, 0, 2, 3]),
        (p.instanceCount = K0 * ow),
        (p.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e6)));
      let x = new THREE.Mesh(
        p,
        new THREE.RawShaderMaterial({
          glslVersion: THREE.GLSL3,
          uniforms: f,
          transparent: !0,
          depthTest: !1,
          depthWrite: !1,
          blending: THREE.CustomBlending,
          blendSrc: THREE.OneFactor,
          blendDst: THREE.OneFactor,
          blendSrcAlpha: THREE.OneFactor,
          blendDstAlpha: THREE.OneFactor,
          vertexShader:
            "precision highp float; precision highp int; precision highp sampler2D; in vec2 position; out vec2 vQ; flat out vec3 vC; flat out float vSoft; flat out vec2 vCat; uniform sampler2D tM; uniform float p,uAsp,uTime; " +
            Fe +
            `
    float ss(float a,float b,float x){ return smoothstep(a,b,x); }
    void main(){ float i=float(gl_InstanceID); vec2 id=vec2(mod(i,${K0}.),floor(i/${K0}.)); vec2 h=hash22(id+1.), h2=hash22(id+51.); vec2 c=(id+.5+(h-.5)*1.1)/vec2(${K0}.,${ow}.); vec3 col=textureLod(tM,c,4.2).rgb; float l=dot(col,vec3(.2126,.7152,.0722)); vec3 far=textureLod(tM,c,6.6).rgb; float lf=dot(far,vec3(.2126,.7152,.0722)); float keep=ss(.03,.42,(l-.62*lf)*1.15+.16*(h2.x-.5))*step(.34,fract(h.x*7.+h2.y*3.)); float big=step(.80,h2.y)*ss(.25,.8,l); 
     float on=ss(.10+.10*h.x,.34+.10*h.x,p), off=1.-ss(.70+.10*h2.y,.92+.06*h2.x,p); float shrink=ss(.34+.08*h.y,.84+.10*h2.x,p); float R=mix(.020+.034*h2.y+.050*big,.0015+.0011*h.x,shrink)*mix(.25,1.,ss(.08,.36,p)); 
     vec2 dr=vec2((h.x-.5)*.16+.10*sin(p*5.+h2.x*6.28)*.5,(h.y-.35)*.22)*ss(.05,1.,p)+vec2(.015*sin(uTime*.4+h.x*6.),.015*cos(uTime*.33+h.y*6.)); vec2 q=(c*2.-1.)*vec2(uAsp,1.); q*=1.+.22*ss(.1,1.,p)*(.4+h2.y); q+=dr*2.; 
     float area=pow(.030/max(R,.0012),.70); float a=keep*on*off*mix(.62,.30,shrink)*min(area,5.5); vec3 tint=mix(max(mix(vec3(l),col,2.3),0.)/max(l,.05)*.5,mix(vec3(1.,.72,.42),vec3(.75,.86,1.),h2.x),shrink*.75); vC=tint*a*(.45+.8*h2.y); vQ=position; vSoft=clamp(2.2/(R*1080.*.25),.03,1.); vec2 cd=q/vec2(uAsp,1.); float cat=min(.42,length(cd)*.34)*(1.-shrink); vec2 n=normalize(cd+1e-5); vec2 P=position*R; P-=n*dot(P,n)*cat; if(a<.0005){ gl_Position=vec4(2.); return; } gl_Position=vec4((q+P*1.06)/vec2(uAsp,1.),0.,1.); vCat=n*cat; }`,
          fragmentShader:
            "precision highp float; in vec2 vQ; flat in vec3 vC; flat in float vSoft; flat in vec2 vCat; out vec4 o; void main(){ float r=length(vQ)*1.06; float d=1.-smoothstep(1.-vSoft,1.,r); float ring=.82+.30*smoothstep(.62,.95,r)*(1.-vSoft); float onion=1.+.03*sin(r*26.); float core=mix(1.,exp(-r*r*3.)*2.2,smoothstep(.35,.9,vSoft)); o=vec4(vC*d*ring*onion*core,0.); }",
        }),
      );
      ((x.frustumCulled = !1), h.add(x));
      let v = t.pass(
        Sn +
          Fe +
          `uniform sampler2D tA,tB,mA,mB,hA,hB,tS; uniform float p,uAsp,uRA,uRB,uWA,uWB,uGlow,uExpA;
    float ss(float a,float b,float x){ return smoothstep(a,b,x); }
    vec3 glow(vec2 uv){ vec3 s=vec3(0.); float w=0.; for(int i=-4;i<=4;i++){ float f=float(i)/4.; float k=exp(-f*f*2.2); vec3 c=textureLod(mA,uv+vec2(f*.30/uAsp*1.78,0.),5.5).rgb; float l=dot(c,vec3(.3,.55,.15)); s+=c*l*l*k; c=textureLod(mA,uv+vec2(f*.10,f*.07),4.5).rgb; l=dot(c,vec3(.3,.55,.15)); s+=c*l*l*l*k*1.1; w+=k; } return s/w; }
    void main(){ vec3 c=vec3(0.); float n=hash12(gl_FragCoord.xy)-.5;
      if(uWA>0.){ vec3 s=toLin(clamp(texture(tA,vUv).rgb,0.,1.)); vec3 b=texture(hA,vUv).rgb; vec3 a=mix(s,b,ss(.0012,.0045,uRA)); c+=a*uWA*uExpA; }
      if(uWB>0.){ vec3 s=toLin(clamp(texture(tB,vUv).rgb,0.,1.)); vec3 b=texture(hB,vUv).rgb; vec3 a=mix(s,b,ss(.0012,.0045,uRB)); c+=a*uWB; }
      if(uGlow>0.){ vec3 g=glow(vUv+vec2(0.,-.01*p)); g+=.55*textureLod(mA,vUv,6.5).rgb*vec3(1.05,.95,.85); float br=.75+.25*fbm(vec2(vUv.x*2.+p,vUv.y*5.)); c+=g*uGlow*br*vec3(1.06,.94,.78); }
      vec3 sp=texture(tS,vUv).rgb; c+=sp; 
      float k=ss(0.,.12,p)*(1.-ss(.86,.985,p)); vec3 soft=c/(1.+max(max(c.r,max(c.g,c.b))-.82,0.)); c=mix(c,min(soft,1.),k); c*=1.+n*.02*k; o=vec4(toSrgb(min(c,1.)),1.); }`,
        {
          tA: null,
          tB: null,
          mA: null,
          mB: null,
          hA: s.texture,
          hB: a.texture,
          tS: r.texture,
          p: 0,
          uAsp: 1,
          uRA: 0,
          uRB: 0,
          uWA: 1,
          uWB: 0,
          uGlow: 0,
          uExpA: 1,
        },
      );
      return {
        render({ A: m, B: g, p: b, out: y, time: S }) {
          if (b <= 0.002) return t.copy(m, y);
          if (b >= 0.998) return t.copy(g, y);
          let M = Br(we(b, 0.03, 0.5)),
            w = 1 - Br(we(b, 0.5, 0.985)),
            E = 0.085 * M,
            T = 0.07 * w,
            _ = 1 - ke(we(b, 0.24, 0.64)),
            R = ke(we(b, 0.4, 0.82));
          (b < 0.74 && e.update(m),
            R > 0 && n.update(g),
            _ > 0 && E > 0.001 && u(e.texture, E, 16 * M, 1.2 * M, -0.02 * M, s),
            R > 0 && T > 0.001 && u(n.texture, T, 22 * w, 5 * w, 0.012 * w, a),
            (f.tM.value = e.texture),
            (f.p.value = b),
            (f.uAsp.value = t.aspect),
            (f.uTime.value = S),
            t.draw(h, d, r, { color: 0, alpha: 0 }));
          let L = v.u;
          ((L.tA.value = m.texture),
            (L.tB.value = g.texture),
            (L.mA.value = e.texture),
            (L.mB.value = n.texture),
            (L.p.value = b),
            (L.uAsp.value = t.aspect),
            (L.uRA.value = E),
            (L.uRB.value = T),
            (L.uWA.value = _),
            (L.uWB.value = R),
            (L.uGlow.value = 0.95 * ke(we(b, 0.04, 0.34)) * (1 - ke(we(b, 0.34, 0.7)))),
            (L.uExpA.value = xn(1, 0.55, ke(we(b, 0.2, 0.6)))),
            v.render(y));
        },
      };
    },
  };

export { sw, sw as daybreak };
