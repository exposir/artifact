/**
 * [INPUT]: 依赖 three 的 WebGLRenderer、RenderTarget、ShaderMaterial 与 GLSL 后处理链路。
 * [OUTPUT]: 提供 Bn、Fe、Sn、y3 着色器片段，b3 GFX 工厂与语义别名 createGfx。
 * [POS]: engine 的唯一渲染资源工厂。场景、转场、文字与 shared 绘制器通过它创建目标和通道。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */
import * as THREE from "three";
import type {
  DrawOptions,
  GfxContext,
  GfxPass,
  ManagedRenderTarget,
  PassOptions,
  PostOptions,
  RenderTargetOptions,
  UniformInput,
  UniformMap,
} from "./types";

var Bn: string = `
float hash11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
float hash12(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
float hash13(vec3 p3){p3=fract(p3*.1031);p3+=dot(p3,p3.zyx+31.32);return fract((p3.x+p3.y)*p3.z);}
vec2 hash21(float p){vec3 p3=fract(vec3(p)*vec3(.1031,.1030,.0973));p3+=dot(p3,p3.yzx+33.33);return fract((p3.xx+p3.yz)*p3.zy);}
vec2 hash22(vec2 p){vec3 p3=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));p3+=dot(p3,p3.yzx+33.33);return fract((p3.xx+p3.yz)*p3.zy);}
vec3 hash33(vec3 p3){p3=fract(p3*vec3(.1031,.1030,.0973));p3+=dot(p3,p3.yxz+33.33);return fract((p3.xxy+p3.yxx)*p3.zyx);}
`,
  Fe: string =
    Bn +
    `
float vnoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(hash12(i),hash12(i+vec2(1,0)),f.x),mix(hash12(i+vec2(0,1)),hash12(i+vec2(1,1)),f.x),f.y);}
float vnoise(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);
 return mix(mix(mix(hash13(i),hash13(i+vec3(1,0,0)),f.x),mix(hash13(i+vec3(0,1,0)),hash13(i+vec3(1,1,0)),f.x),f.y),mix(mix(hash13(i+vec3(0,0,1)),hash13(i+vec3(1,0,1)),f.x),mix(hash13(i+vec3(0,1,1)),hash13(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec2 p){float a=.5,s=0.;mat2 m=mat2(.8,.6,-.6,.8);for(int i=0;i<5;i++){s+=a*vnoise(p);p=m*p*2.03;a*=.5;}return s;}
float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vnoise(p);p=p*2.03+vec3(1.7,9.2,3.1);a*=.5;}return s;}
`,
  y3: string = `
float sdBox(vec3 p,vec3 b){vec3 q=abs(p)-b;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.);}
float sdBox2(vec2 p,vec2 b){vec2 q=abs(p)-b;return length(max(q,0.))+min(max(q.x,q.y),0.);}
float sdRound2(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
float sdCapsule(vec3 p,vec3 a,vec3 b,float r){vec3 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);return length(pa-ba*h)-r;}
float sdSeg2(vec2 p,vec2 a,vec2 b){vec2 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);return length(pa-ba*h);}
float sdTorus(vec3 p,vec2 t){vec2 q=vec2(length(p.xz)-t.x,p.y);return length(q)-t.y;}
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
mat2 rot2(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
`,
  Sn: string = `
vec3 toLin(vec3 c){return mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(.04045,c));}
vec3 toSrgb(vec3 c){c=max(c,0.);return mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));}
float luma(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
vec3 blackbody(float t){t/=100.;vec3 c;c.r=t<66.?1.:clamp(1.292936*pow(t-60.,-.1332047),0.,1.);c.g=t<66.?clamp(.3900816*log(t)-.6318414,0.,1.):clamp(1.129891*pow(t-60.,-.0755148),0.,1.);c.b=t>=66.?1.:t<=19.?0.:clamp(.5432068*log(t-10.)-1.196254,0.,1.);return c;}
`;
var GT = `#version 300 es
precision highp float; in vec3 position; out vec2 vUv; void main(){ vUv=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }`,
  qT = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D; precision highp sampler3D; in vec2 vUv; out vec4 o; uniform vec2 uRes; uniform float uTime;
`;
function b3(i: HTMLCanvasElement, { headless: t = !1 }: { headless?: boolean } = {}): GfxContext {
  let e = new THREE.WebGLRenderer({
    canvas: i,
    antialias: !1,
    alpha: !1,
    stencil: !1,
    powerPreference: "high-performance",
    preserveDrawingBuffer: t,
  });
  ((e.autoClear = !1), (e.toneMapping = THREE.NoToneMapping), (e.debug.checkShaderErrors = !0));
  let n = e.getContext() as WebGL2RenderingContext;
  (n.getExtension("EXT_color_buffer_float"),
    n.getExtension("EXT_color_buffer_half_float"),
    n.getExtension("OES_texture_float_linear"));
  let o = new THREE.BufferGeometry();
  o.setAttribute("position", new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
  let s = new THREE.Camera(),
    a = new Set<ManagedRenderTarget>(),
    r = {
      THREE: THREE,
      r: e,
      gl: n,
      W: 2,
      H: 2,
      aspect: 1,
      q: 1,
      target({
        scale: v = 1,
        w: m = 0,
        h: g = 0,
        samples: b = 0,
        depth: y = !1,
        depthTexture: S = !1,
        type: M = THREE.HalfFloatType,
        filter: w = THREE.LinearFilter,
        wrap: E = THREE.ClampToEdgeWrapping,
        mips: T = !1,
        count: _ = 1,
      }: RenderTargetOptions = {}): ManagedRenderTarget {
        let R: ManagedRenderTarget = new THREE.WebGLRenderTarget(
          m || Math.max(1, Math.round(r.W * v)),
          g || Math.max(1, Math.round(r.H * v)),
          {
            samples: b,
            depthBuffer: y || S,
            type: M,
            minFilter: T ? THREE.LinearMipmapLinearFilter : w,
            magFilter: w as THREE.MagnificationTextureFilter,
            wrapS: E,
            wrapT: E,
            generateMipmaps: T,
            count: _,
          },
        );
        return (
          S && (R.depthTexture = new THREE.DepthTexture(R.width, R.height, THREE.UnsignedIntType)),
          (R._scale = v),
          (R._fixed = !!m),
          (R._owner = r.owner as string | null),
          (R._parked = !1),
          a.add(R),
          R
        );
      },
      free(v: ManagedRenderTarget): void {
        (a.delete(v), v.dispose());
      },
      owner: null,
      park(v: unknown, m: boolean): void {
        for (let g of a)
          g._owner === v &&
            !g._fixed &&
            g._parked !== m &&
            ((g._parked = m),
            m
              ? g.setSize(2, 2)
              : g.setSize(Math.max(1, Math.round(r.W * g._scale)), Math.max(1, Math.round(r.H * g._scale))));
      },
      resize(v: number, m: number, g: number = v, b: number = m): void {
        ((r.W = v), (r.H = m), (r.aspect = v / m), e.setSize(g, b, !1));
        for (let y of a)
          !y._fixed &&
            !y._parked &&
            y.setSize(Math.max(1, Math.round(v * y._scale)), Math.max(1, Math.round(m * y._scale)));
      },
      pass(
        v: string,
        m: UniformInput = {},
        { blending: g = THREE.NoBlending, defines: b = {}, transparent: y = !1 }: PassOptions = {},
      ): GfxPass {
        let S: UniformMap = { uRes: { value: new THREE.Vector2() }, uTime: { value: 0 } };
        for (let _ in m) S[_] = m[_] && typeof m[_] == "object" && "value" in m[_] ? m[_] : { value: m[_] };
        let M = Object.entries(b)
            .map(
              ([_, R]) => `#define ${_} ${R}
`,
            )
            .join(""),
          w = new THREE.RawShaderMaterial({
            vertexShader: GT.replace(
              `#version 300 es
`,
              "",
            ),
            fragmentShader:
              qT.replace(
                `#version 300 es
`,
                "",
              ) +
              M +
              v,
            uniforms: S,
            glslVersion: THREE.GLSL3,
            depthTest: !1,
            depthWrite: !1,
            blending: g,
            transparent: y,
          }),
          E = new THREE.Mesh(o, w);
        E.frustumCulled = !1;
        let T = new THREE.Scene();
        return (
          T.add(E),
          (T.matrixWorldAutoUpdate = !1),
          {
            u: S,
            material: w,
            render(_, R = !1) {
              (S.uRes.value.set(_ ? _.width : r.W, _ ? _.height : r.H),
                e.setRenderTarget(_),
                R && e.clear(),
                e.render(T, s));
            },
            dispose() {
              w.dispose();
            },
          }
        );
      },
      draw(
        v: THREE.Scene,
        m: THREE.Camera,
        g: ManagedRenderTarget | null,
        { clear: b = !0, color: y = null, alpha: S = 1 }: DrawOptions = {},
      ): void {
        (e.setRenderTarget(g),
          b && (y !== null ? e.setClearColor(y, S) : e.setClearColor(0, 1), e.clear(!0, !0, !1)),
          e.render(v, m));
      },
      copy(v: ManagedRenderTarget | THREE.Texture, m: ManagedRenderTarget): void {
        ((l.u.tA.value = (v as ManagedRenderTarget).texture || v), l.render(m));
      },
      time(v: () => void, m: number = 12): number {
        let g = new Uint8Array(4),
          b = () => {
            (e.setRenderTarget(null), n.readPixels(0, 0, 1, 1, n.RGBA, n.UNSIGNED_BYTE, g));
          };
        (v(), b());
        let y = performance.now();
        for (let S = 0; S < m; S++) v();
        return (b(), (performance.now() - y) / m);
      },
    } as GfxContext,
    l = r.pass("uniform sampler2D tA; void main(){ o=texture(tA,vUv); }", { tA: null }),
    c = 6,
    u = [],
    f = [];
  for (let v = 0; v < c; v++) {
    let m = 1 / (2 << v);
    (u.push(r.target({ scale: m })), f.push(r.target({ scale: m })));
  }
  let h = r.pass(
      `uniform sampler2D tA; uniform vec2 uPx; uniform float uThr,uFirst;
    vec3 s(vec2 d){ vec3 c=texture(tA,vUv+d*uPx).rgb; c=min(max(c,0.),vec3(400.)); if(uFirst>.5){ float l=max(c.r,max(c.g,c.b)); float k=max(0.,l-uThr)/max(l,1e-4); c*=k; c/=1.+dot(c,vec3(.2126,.7152,.0722))*.12; } return c; }
    void main(){ vec3 c=s(vec2(0))*.125; c+=(s(vec2(-1,-1))+s(vec2(1,-1))+s(vec2(-1,1))+s(vec2(1,1)))*.125; c+=(s(vec2(-2,0))+s(vec2(2,0))+s(vec2(0,-2))+s(vec2(0,2)))*.0625; c+=(s(vec2(-2,-2))+s(vec2(2,-2))+s(vec2(-2,2))+s(vec2(2,2)))*.03125; o=vec4(c,1.); }`,
      { tA: null, uPx: new THREE.Vector2(), uThr: 1, uFirst: 0 },
    ),
    d = r.pass(
      `uniform sampler2D tA,tB; uniform vec2 uPx; uniform float uR;
    void main(){ vec3 c=vec3(0); for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ float w=(x==0?2.:1.)*(y==0?2.:1.); c+=w*texture(tA,vUv+vec2(x,y)*uPx).rgb; } o=vec4(texture(tB,vUv).rgb+c/16.*uR,1.); }`,
      { tA: null, tB: null, uPx: new THREE.Vector2(), uR: 1 },
    ),
    p = r.pass(
      Sn +
        Bn +
        `
    uniform sampler2D tA,tB; uniform float uExp,uBloom,uTone,uCon,uSat,uVig,uGrain,uCA,uHal,uFade; uniform vec3 uLift,uGain,uFadeC;
    vec3 agx(vec3 v){ const mat3 M=mat3(.842479062253094,.0423282422610123,.0423756549057051,.0784335999999992,.878468636469772,.0784336,.0792237451477643,.0791661274605434,.879142973793104);
      v=M*v; v=clamp(log2(max(v,1e-10)),-12.47393,4.026069); v=(v+12.47393)/(4.026069+12.47393);
      vec3 x2=v*v,x4=x2*x2; v=15.5*x4*x2-40.14*x4*v+31.96*x4-6.868*x2*v+.4298*x2+.1191*v-.00232;
      const mat3 I=mat3(1.19687900512017,-.0528968517574562,-.0529716355144438,-.0980208811401368,1.15190312990417,-.0980434501171241,-.0990297440797205,-.0989611768448433,1.15107367264116);
      return pow(max(I*v,0.),vec3(2.2)); }
    vec3 aces(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
    void main(){ vec2 d=vUv-.5; vec3 c;
      if(uCA>0.){ vec2 k=d*dot(d,d)*uCA; c=vec3(texture(tA,vUv-k).r,texture(tA,vUv).g,texture(tA,vUv+k).b); } else c=texture(tA,vUv).rgb;
      c=max(c,0.); vec3 b=texture(tB,vUv).rgb; c+=b*uBloom*vec3(1.+uHal*.35,1.,1.-uHal*.35); c*=uExp;
      if(uTone>1.5) c=aces(c); else if(uTone>.5) c=agx(c);
      c=toSrgb(c); c=(c-.5)*uCon+.5; c=mix(vec3(luma(c)),c,uSat); c=c*uGain+uLift*(1.-c);
      c*=1.-uVig*smoothstep(.25,1.05,length(d*vec2(uRes.x/uRes.y,1.)*1.1)); c=mix(c,uFadeC,uFade);
      if(uGrain>0.){ float n=hash13(vec3(gl_FragCoord.xy,fract(uTime*7.3)*97.)); c+=(n-.5)*uGrain*(1.-abs(luma(c)-.5)); }
      o=vec4(clamp(c,0.,1.),1.); }`,
      {
        tA: null,
        tB: null,
        uExp: 1,
        uBloom: 0,
        uTone: 1,
        uCon: 1,
        uSat: 1,
        uVig: 0,
        uGrain: 0,
        uCA: 0,
        uHal: 0,
        uFade: 0,
        uLift: new THREE.Vector3(),
        uGain: new THREE.Vector3(1, 1, 1),
        uFadeC: new THREE.Vector3(),
      },
    );
  r.post = (v: ManagedRenderTarget, m: ManagedRenderTarget, g: PostOptions = {}): void => {
    let {
      exposure: b = 1,
      bloom: y = 0,
      threshold: S = 1,
      radius: M = 0.85,
      tone: w = "agx",
      contrast: E = 1,
      saturation: T = 1,
      vignette: _ = 0,
      grain: R = 0,
      ca: L = 0,
      halation: k = 0,
      lift: P = [0, 0, 0],
      gain: C = [1, 1, 1],
      fade: A = 0,
      fadeColor: N = [0, 0, 0],
      time: G = 0,
    } = g;
    if (y > 0) {
      let ot = v;
      for (let lt = 0; lt < c; lt++)
        ((h.u.tA.value = ot.texture),
          h.u.uPx.value.set(1 / ot.width, 1 / ot.height),
          (h.u.uFirst.value = lt ? 0 : 1),
          (h.u.uThr.value = S),
          h.render(u[lt]),
          (ot = u[lt]));
      let ut = u[c - 1];
      for (let lt = c - 2; lt >= 0; lt--)
        ((d.u.tA.value = ut.texture),
          (d.u.tB.value = u[lt].texture),
          d.u.uPx.value.set(1 / ut.width, 1 / ut.height),
          (d.u.uR.value = M),
          d.render(f[lt]),
          (ut = f[lt]));
    }
    let B = p.u;
    ((B.tA.value = v.texture),
      (B.tB.value = f[0].texture),
      (B.uExp.value = b),
      (B.uBloom.value = (y / c) * 1.6),
      (B.uTone.value = w === "aces" ? 2 : w === "agx" ? 1 : 0),
      (B.uCon.value = E),
      (B.uSat.value = T),
      (B.uVig.value = _),
      (B.uGrain.value = R),
      (B.uCA.value = L),
      (B.uHal.value = k),
      B.uLift.value.set(...P),
      B.uGain.value.set(...C),
      (B.uFade.value = A),
      B.uFadeC.value.set(...N),
      (B.uTime.value = G),
      p.render(m));
  };
  let x = r.pass(
    Bn +
      "uniform sampler2D tA; uniform float uBlack; void main(){ vec3 c=texture(tA,vUv).rgb*(1.-uBlack); float n=hash13(vec3(gl_FragCoord.xy,fract(uTime)*61.))+hash13(vec3(gl_FragCoord.xy,fract(uTime)*61.+7.))-1.; vec3 d=c+n/255.; o=vec4(all(greaterThan(c,vec3(.9985)))?vec3(1.):d,1.); }",
    { tA: null, uBlack: 0 },
  );
  return (
    (r.present = (v: ManagedRenderTarget, m: number = 0, g: number = 0): void => {
      ((x.u.tA.value = v.texture), (x.u.uTime.value = m), (x.u.uBlack.value = g), x.render(null));
    }),
    r
  );
}

export { Bn, Bn as noiseGlsl, Fe, Fe as textureNoiseGlsl, Sn, Sn as colorGlsl, b3, b3 as createGfx, y3, y3 as sdfGlsl };
