/**
 * [INPUT]: 依赖 three、math 的颜色解析与缓动，以及 GfxContext 和文字块边界。
 * [OUTPUT]: 提供 E3 视图、Gf 叠加层、t0 选择框、_3 投影矩形、q1 选择色、T3 静音音频及语义别名。
 * [POS]: engine 的视图与叠加层工具。Deck 创建视图，场景使用选择框、叠加层和投影矩形。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */
import * as THREE from "three";
import { Ct, Do, bt } from "./math";
import type {
  AudioEngine,
  ColorInput,
  GfxContext,
  ManagedRenderTarget,
  Overlay,
  OverlayChild,
  OverlayConstructor,
  Point2,
  Rect,
  SelectBoxOptions,
  TextBlock,
  ViewContext,
} from "./types";

function E3(): ViewContext {
  let i = new THREE.OrthographicCamera(0, 1920, 0, 1080, -10, 10),
    t: ViewContext = {
      x0: 0,
      y0: 0,
      w: 1920,
      h: 1080,
      x1: 1920,
      y1: 1080,
      scale: 1,
      cam: i,
      ppu: 1,
      resize(e: number, n: number): void {
        let o = Math.min(e / 1920, n / 1080);
        ((t.scale = o),
          (t.w = e / o),
          (t.h = n / o),
          (t.x0 = (1920 - t.w) / 2),
          (t.y0 = (1080 - t.h) / 2),
          (t.x1 = t.x0 + t.w),
          (t.y1 = t.y0 + t.h),
          (i.left = t.x0),
          (i.right = t.x1),
          (i.top = t.y0),
          (i.bottom = t.y1),
          i.updateProjectionMatrix());
      },
      toClip(e: number, n: number): Point2 {
        return [((e - t.x0) / t.w) * 2 - 1, 1 - ((n - t.y0) / t.h) * 2];
      },
      fromClip(e: number, n: number): Point2 {
        return [t.x0 + (e * 0.5 + 0.5) * t.w, t.y0 + (0.5 - n * 0.5) * t.h];
      },
    };
  return t;
}
var Gf: OverlayConstructor = class {
  declare gfx: GfxContext;
  declare view: ViewContext;
  declare scene: THREE.Scene;
  constructor(t: GfxContext, e: ViewContext) {
    ((this.gfx = t), (this.view = e), (this.scene = new THREE.Scene()));
  }
  add(...t: OverlayChild[]): OverlayChild {
    for (let e of t) this.scene.add(e.mesh || (e as THREE.Object3D));
    return t[0];
  }
  render(t: ManagedRenderTarget): void {
    let e = this.gfx.r;
    (e.setRenderTarget(t), e.render(this.scene, this.view.cam));
  }
};
var q1 = "#2b5cff",
  KT =
    "precision highp float; in vec3 position; uniform mat4 projectionMatrix; uniform vec4 uRect; uniform float uRot,uPad; out vec2 vP; void main(){ vec2 h=uRect.zw*.5+uPad; vec2 q=position.xy*2.*h; vP=q; float s=sin(uRot),k=cos(uRot); vec2 p=uRect.xy+uRect.zw*.5+vec2(q.x*k-q.y*s,q.x*s+q.y*k); gl_Position=projectionMatrix*vec4(p,0.,1.); }",
  jT = `precision highp float; in vec2 vP; out vec4 o; uniform vec4 uRect; uniform vec3 uC; uniform float uA,uS,uLine,uKnob,uFill,uPx,uGlow,uDash,uT;
float box(vec2 p,vec2 b){ vec2 q=abs(p)-b; return length(max(q,0.))+min(max(q.x,q.y),0.); }
void main(){ vec2 h=uRect.zw*.5; float px=uPx; float d=abs(box(vP,h)); float line=smoothstep(uLine*.5+px,uLine*.5-px*.2,d); if(uDash>.0){ vec2 q=abs(vP)-h; float s=abs(q.x)<abs(q.y)?vP.x:vP.y; line*=smoothstep(.45,.55,abs(fract((s+uT*30.)/uDash)-.5)*2.); }
 vec4 c=vec4(uC,1.)*line; float fill=box(vP,h)<0.?uFill:0.; c=max(c,vec4(uC*fill,fill));
 vec2 a=vP/h; float best=1e5; for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ if(x==0&&y==0)continue; best=min(best,length(vP-vec2(x,y)*h)); }
 float ky=-h.y-uS*3.4; float kd=length(vP-vec2(0.,ky)); float stem=abs(vP.x)<uLine*.5&&vP.y<-h.y&&vP.y>ky?uKnob:0.; c=mix(c,vec4(uC,1.),stem*.9); best=min(best,mix(1e5,kd,step(.5,uKnob)));
 float disc=smoothstep(uS+px,uS-px*.2,best), inner=smoothstep(uS-uLine*1.1+px,uS-uLine*1.1-px*.2,best); c=mix(c,vec4(uC,1.),disc); c=mix(c,vec4(1.),inner);
 float g=uGlow*exp(-min(d,best)*.06); c.rgb+=uC*g; c.a=max(c.a,g*.5); o=c*uA; }`,
  t0 = class {
    declare mat: THREE.RawShaderMaterial;
    declare mesh: THREE.Mesh;
    declare base: { handle: number; line: number };
    constructor({
      color: t = q1,
      handle: e = 9,
      line: n = 2.4,
      knob: o = !0,
      glow: s = 0,
      fill: a = 0,
    }: SelectBoxOptions = {}) {
      ((this.mat = new THREE.RawShaderMaterial({
        vertexShader: KT,
        fragmentShader: jT,
        glslVersion: THREE.GLSL3,
        transparent: !0,
        depthTest: !1,
        depthWrite: !1,
        side: THREE.DoubleSide,
        blending: THREE.CustomBlending,
        blendSrc: THREE.OneFactor,
        blendDst: THREE.OneMinusSrcAlphaFactor,
        uniforms: {
          uRect: { value: new THREE.Vector4() },
          uC: { value: new THREE.Vector3(...Do(t as string)) },
          uA: { value: 1 },
          uS: { value: e },
          uLine: { value: n },
          uKnob: { value: o ? 1 : 0 },
          uFill: { value: a },
          uPad: { value: 90 },
          uRot: { value: 0 },
          uPx: { value: 0.7 },
          uGlow: { value: s },
          uDash: { value: 0 },
          uT: { value: 0 },
        },
      })),
        (this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), this.mat)),
        (this.mesh.frustumCulled = !1),
        (this.mesh.renderOrder = 100),
        (this.base = { handle: e, line: n }),
        this.set(0, 0, 10, 10),
        this.alpha(0));
    }
    set(t: number, e: number, n: number, o: number, s: number = 0): this {
      let a = this.mat.uniforms;
      return (
        a.uRect.value.set(t, e, n, o),
        (a.uRot.value = s),
        (a.uPad.value = 60 + this.base.handle * 6),
        this
      );
    }
    alpha(t: number): this {
      return ((this.mat.uniforms.uA.value = t), (this.mesh.visible = t > 0.002), this);
    }
    size(t: number): this {
      return (
        (this.mat.uniforms.uS.value = this.base.handle * t),
        (this.mat.uniforms.uLine.value = this.base.line * Math.max(0.4, t)),
        this
      );
    }
    color(t: ColorInput): this {
      return (this.mat.uniforms.uC.value.set(...Do(t as string)), this);
    }
    glow(t: number): this {
      return ((this.mat.uniforms.uGlow.value = t), this);
    }
    fill(t: number): this {
      return ((this.mat.uniforms.uFill.value = t), this);
    }
    knob(t: boolean): this {
      return ((this.mat.uniforms.uKnob.value = t ? 1 : 0), this);
    }
    dash(t: number, e: number = 0): this {
      return ((this.mat.uniforms.uDash.value = t), (this.mat.uniforms.uT.value = e), this);
    }
    appear(t: number): this {
      let e = bt.outBack(t, 2.2);
      return (this.alpha(Ct(t * 3)), this.size(Math.max(0.01, e)), this);
    }
    around(t: TextBlock, e: number = 18): this {
      let n = t.box;
      return this.set(t.x + n.x - e, t.y + n.y - e * 0.6, n.w + e * 2, n.h + e * 1.2);
    }
  };
function _3(i: THREE.Vector3[], t: THREE.Camera, e: ViewContext): Rect {
  let n = 1e9,
    o = 1e9,
    s = -1e9,
    a = -1e9,
    r = new THREE.Vector3();
  for (let l of i) {
    r.copy(l).project(t);
    let c = e.x0 + (r.x * 0.5 + 0.5) * e.w,
      u = e.y0 + (-r.y * 0.5 + 0.5) * e.h;
    ((n = Math.min(n, c)), (o = Math.min(o, u)), (s = Math.max(s, c)), (a = Math.max(a, u)));
  }
  return { x: n, y: o, w: s - n, h: a - o };
}
function T3(): AudioEngine {
  return { quiet: false, unlock() {}, mute() {}, emit() {}, hit() {}, param() {}, update() {} } as unknown as AudioEngine;
}

export {
  E3,
  E3 as createView,
  Gf,
  Gf as OverlayLayer,
  T3,
  T3 as createSilentAudio,
  _3,
  _3 as rectOf,
  q1,
  q1 as SELECT_COLOR,
  t0,
  t0 as SelectBox,
};
