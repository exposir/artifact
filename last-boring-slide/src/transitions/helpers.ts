/**
 * [INPUT]: 依赖 three 的 Matrix3、Vector2、Vector3、Texture 与 RenderTarget；依赖 engine/gfx 的 Sn；依赖 engine/types 的场景与渲染目标契约。
 * [OUTPUT]: 提供数值缓动、转场缓存、mip 生成、模糊遮罩、投影矩阵、portal 合成器与默认 portal 形变工具。
 * [POS]: transitions 的共享合成底座，portal、fold、wash、flaps、daybreak、line 与 tear 复用此处的无状态数学和渲染辅助。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */
import * as THREE from "three";
import { Sn } from "../engine/gfx";
import type { ManagedRenderTarget, Point2, SceneContext } from "../engine/types";

export interface MipTexture {
  rt: ManagedRenderTarget;
  readonly texture: THREE.Texture;
  update(source: ManagedRenderTarget): THREE.Texture;
}

export interface BlurTextures {
  near: ManagedRenderTarget;
  far: ManagedRenderTarget;
  update(source: THREE.Texture, radius?: number): BlurTextures;
}

export interface PortalDrawShape {
  c: number[][];
  a: number;
  shade?: number | [number, number, number];
}

export interface PortalCompositor {
  warned?: number;
  draw(
    source: ManagedRenderTarget,
    top: ManagedRenderTarget,
    shape: PortalDrawShape | null,
    out: ManagedRenderTarget,
  ): void;
}

var na = (i: number): number => (i < 0 ? 0 : i > 1 ? 1 : i),
  we = (i: number, t: number, e: number): number => na((i - t) / (e - t)),
  ke = (i: number): number => i * i * (3 - 2 * i),
  Br = (i: number): number => i * i * i * (i * (i * 6 - 15) + 10),
  xn = (i: number, t: number, e: number): number => i + (t - i) * e,
  Wb = new WeakMap<object, Map<string, unknown>>(),
  f2 = <T>(i: SceneContext, t: string, e: () => T): T => {
    let n = Wb.get(i.gfx);
    return (n || Wb.set(i.gfx, (n = new Map())), n.has(t) || n.set(t, e()), n.get(t) as T);
  },
  Rc = (i: SceneContext): ManagedRenderTarget => f2(i, "ms", () => i.gfx.target({ samples: 4, depth: !0 })),
  ia = (i: SceneContext, t: number = 0): MipTexture => f2(i, "mips" + t, () => n6(i));
function n6(i: SceneContext, { scale: t = 1 }: { scale?: number } = {}): MipTexture {
  let e = i.gfx.target({ mips: !0, scale: t });
  e.texture.anisotropy = 8;
  let n = i.gfx.pass(
    Sn + "uniform sampler2D tA; void main(){ o=vec4(toLin(clamp(texture(tA,vUv).rgb,0.,1.)),1.); }",
    { tA: null },
  );
  return {
    rt: e,
    get texture() {
      return e.texture;
    },
    update(o: ManagedRenderTarget): THREE.Texture {
      return ((n.u.tA.value = o.texture), n.render(e), e.texture);
    },
  };
}
var G0 = (i: SceneContext): BlurTextures => f2(i, "mask", () => i6(i));
function i6(i: SceneContext, t: number = 0.25): BlurTextures {
  let e = i.gfx,
    n = e.target({ scale: t }),
    o = e.target({ scale: t }),
    s = e.target({ scale: t * 0.5 }),
    a = e.target({ scale: t * 0.5 }),
    r = e.pass(
      "uniform sampler2D tA; uniform vec2 uD; uniform float uCh; void main(){ float s=0.,w=0.; for(int i=-7;i<=7;i++){ float k=exp(-float(i*i)/22.); vec4 t=texture(tA,vUv+uD*float(i)); s+=k*(uCh>.5?t.a:t.r); w+=k; } o=vec4(s/w,0.,0.,1.); }",
      { tA: null, uD: new THREE.Vector2(), uCh: 1 },
    ),
    l = (c: THREE.Texture, u: ManagedRenderTarget, f: number, h: number, d: number): void => {
      ((r.u.tA.value = c), r.u.uD.value.set(f, h), (r.u.uCh.value = d), r.render(u));
    };
  return {
    near: o,
    far: a,
    update(c: THREE.Texture, u: number = 0.004): BlurTextures {
      let f = e.aspect;
      return (
        l(c, n, (u / f) * 0.35, 0, 1),
        l(n.texture, o, 0, u * 0.35, 0),
        l(o.texture, s, (u / f) * 1.1, 0, 0),
        l(s.texture, a, 0, u * 1.1, 0),
        this
      );
    },
  };
}
function h2(i: number[][], t: THREE.Matrix3 = new THREE.Matrix3()): THREE.Matrix3 | null {
  let [e, n, o, s] = i,
    a = s[0],
    r = s[1],
    l = o[0],
    c = o[1],
    u = n[0],
    f = n[1],
    h = e[0],
    d = e[1],
    p = l - u,
    x = h - u,
    v = a - l + u - h,
    m = c - f,
    g = d - f,
    b = r - c + f - d,
    y = p * g - x * m;
  if (!(Math.abs(y) > 1e-12)) return null;
  let S = (v * g - x * b) / y,
    M = (p * b - v * m) / y;
  if (
    (t.set(l - a + S * l, h - a + M * h, a, c - r + S * c, d - r + M * d, r, S, M, 1),
    Math.abs(t.determinant()) < 1e-14)
  )
    return null;
  t.invert();
  let w = (a + l + u + h) / 4,
    E = (r + c + f + d) / 4,
    T = t.elements;
  return (T[2] * w + T[5] * E + T[8] < 0 && t.multiplyScalar(-1), t);
}
function q0(i: SceneContext): PortalCompositor {
  let t = ia(i),
    e = new THREE.Matrix3(),
    n = new THREE.Vector3(1, 1, 1),
    o = i.gfx.pass(
      Sn +
        `uniform sampler2D tTop,tBase,tMip; uniform mat3 uH; uniform float uA; uniform vec3 uShade;
    void main(){ vec4 base=texture(tBase,vUv); vec3 q=uH*vec3(vUv*2.-1.,1.); vec2 uv=q.xy/q.z; vec2 gx=dFdx(uv),gy=dFdy(uv);
      vec2 g=vec2(length(vec2(gx.x,gy.x)),length(vec2(gx.y,gy.y)))+1e-9; vec2 e0=uv/g+.5, e1=(1.-uv)/g+.5; vec4 e=clamp(vec4(e0,e1)+1e-3,0.,1.); float cov=q.z>1e-7?e.x*e.y*e.z*e.w:0.; float k=cov*uA;
      if(k<=0.){ o=base; return; }
      vec2 rs=vec2(textureSize(tTop,0)); float m=max(length(gx*rs),length(gy*rs)); vec2 cu=clamp(uv,0.,1.);
      vec3 sharp=texture(tTop,cu).rgb; float f=smoothstep(1.015,1.4,m); vec3 lt=toLin(clamp(sharp,0.,1.)); if(f>0.) lt=mix(lt,textureGrad(tMip,cu,gx*.8,gy*.8).rgb,f); lt*=uShade;
      vec3 lb=toLin(clamp(base.rgb,0.,1.)); bool id=k>.9995&&f<=0.&&all(lessThan(abs(uShade-1.),vec3(1e-4))); o=vec4(id?sharp:toSrgb(mix(lb,lt,k)),1.); }`,
      { tTop: null, tBase: null, tMip: null, uH: e, uA: 1, uShade: n },
    );
  return {
    draw(s: ManagedRenderTarget, a: ManagedRenderTarget, r: PortalDrawShape | null, l: ManagedRenderTarget): void {
      let c = r && r.c ? (r.a ?? 1) : 0;
      if (!(c > 0) || !h2(r.c, e)) {
        i.gfx.copy(s, l);
        return;
      }
      ((o.u.tMip.value = t.update(a)),
        (o.u.tTop.value = a.texture),
        (o.u.tBase.value = s.texture),
        (o.u.uA.value = Math.min(1, c)));
      let u = r.shade ?? 1;
      (Array.isArray(u) ? n.set(u[0], u[1], u[2]) : n.set(u, u, u), o.render(l));
    },
  };
}

function W0(i: number, t: number): Point2[] {
  let e = -0.62 * ke(na(t * 1.1)),
    n = 0.16 * ke(t),
    o = -9 * t * t * (1.6 - 0.6 * t),
    s = 2.6,
    a = 0.9 * t * t,
    r = 0.35 * t * t,
    l = Math.cos(e),
    c = Math.sin(e),
    u = Math.cos(n),
    f = Math.sin(n);
  return [
    [-1, 1],
    [1, 1],
    [1, -1],
    [-1, -1],
  ].map(([h, d]): Point2 => {
    let p = h * i,
      x = d,
      v = 0;
    (([x, v] = [x * u, x * f]), ([p, v] = [p * l + v * c, -p * c + v * l]));
    let m = s / (s - (v + o));
    return [((p + a * 3) * m) / i, (x + r * 2) * m];
  });
}

export { na, we, ke, Br, xn, Rc, ia, G0, h2, q0, W0 };
