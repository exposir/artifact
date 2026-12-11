import * as THREE from "three";

export interface TargetOptions {
  scale?: number;
  w?: number;
  h?: number;
  samples?: number;
  depth?: boolean;
  type?: THREE.TextureDataType;
  filter?: THREE.MagnificationTextureFilter;
  wrap?: THREE.Wrapping;
}

export interface PassHandle {
  u: Record<string, THREE.IUniform>;
  material: THREE.RawShaderMaterial;
  render(out: THREE.WebGLRenderTarget | null, clear?: boolean): void;
  dispose(): void;
}

export interface GradeOptions {
  exposure?: number;
  bloom?: number;
  bloomThreshold?: number;
  contrast?: number;
  saturation?: number;
  vignette?: number;
  grain?: number;
  ca?: number;
  time?: number;
  toneMap?: number;
}

const FULLSCREEN_VERT = `precision highp float;
in vec3 position;
out vec2 vUv;
void main() {
  vUv = position.xy * 0.5 + 0.5;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

const FRAG_HEADER = `precision highp float;
in vec2 vUv;
out vec4 o;
uniform vec2 uRes;
uniform float uTime;
`;

export const GLSL_COLOR = `
vec3 toLin(vec3 c) {
  return mix(c / 12.92, pow((c + 0.055) / 1.055, vec3(2.4)), step(0.04045, c));
}
vec3 toSrgb(vec3 c) {
  c = max(c, 0.0);
  return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
}
float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash12(i), hash12(i + vec2(1.0, 0.0)), f.x),
    mix(hash12(i + vec2(0.0, 1.0)), hash12(i + vec2(1.0, 1.0)), f.x),
    f.y
  );
}
float fbm(vec2 p) {
  float s = 0.0, a = 0.5;
  mat2 m = mat2(0.80, 0.60, -0.60, 0.80);
  for (int i = 0; i < 5; i++) {
    s += a * vnoise(p);
    p = m * p * 2.02;
    a *= 0.5;
  }
  return s;
}
`;

interface ManagedTarget {
  rt: THREE.WebGLRenderTarget;
  scale: number;
  fixed: boolean;
  owner: string | null;
  parked: boolean;
}

export class Gfx {
  readonly renderer: THREE.WebGLRenderer;
  readonly gl: WebGL2RenderingContext;
  W = 1280;
  H = 720;
  aspect = 16 / 9;
  q = 1;
  owner: string | null = null;

  private readonly quadGeo: THREE.BufferGeometry;
  private readonly quadCam: THREE.OrthographicCamera;
  private readonly targets = new Set<ManagedTarget>();
  private readonly copyPass: PassHandle;
  private readonly bloomDown: THREE.WebGLRenderTarget[] = [];
  private readonly bloomUp: THREE.WebGLRenderTarget[] = [];
  private readonly downPass: PassHandle;
  private readonly upPass: PassHandle;
  private readonly gradePass: PassHandle;

  constructor(canvas: HTMLCanvasElement) {
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: false,
      alpha: false,
      stencil: false,
      powerPreference: "high-performance"
    });
    this.renderer.autoClear = false;
    this.renderer.toneMapping = THREE.NoToneMapping;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;

    this.gl = this.renderer.getContext() as WebGL2RenderingContext;
    this.gl.getExtension("EXT_color_buffer_float");
    this.gl.getExtension("EXT_color_buffer_half_float");
    this.gl.getExtension("OES_texture_float_linear");

    // Fullscreen triangle covering [-1, 1]^2 with zero diagonal seam
    this.quadGeo = new THREE.BufferGeometry();
    this.quadGeo.setAttribute(
      "position",
      new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)
    );
    this.quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    this.copyPass = this.pass(
      "uniform sampler2D tA; void main() { o = texture(tA, vUv); }",
      { tA: null }
    );

    // 6-level Kawase / dual-filter HDR Bloom pyramid
    for (let i = 0; i < 6; i++) {
      const sc = 1 / (2 << i);
      this.bloomDown.push(this.target({ scale: sc, type: THREE.HalfFloatType }));
      this.bloomUp.push(this.target({ scale: sc, type: THREE.HalfFloatType }));
    }

    this.downPass = this.pass(
      `uniform sampler2D tA;
      uniform vec2 uPx;
      uniform float uThr, uFirst;
      vec3 tap(vec2 d) {
        vec3 c = max(texture(tA, vUv + d * uPx).rgb, 0.0);
        c = min(c, vec3(64.0));
        if (uFirst > 0.5) {
          float l = max(c.r, max(c.g, c.b));
          float k = max(0.0, l - uThr) / max(l, 1e-4);
          c *= k;
        }
        return c;
      }
      void main() {
        vec3 c = tap(vec2(0.0)) * 0.25;
        c += (tap(vec2(-1.0, -1.0)) + tap(vec2(1.0, -1.0)) + tap(vec2(-1.0, 1.0)) + tap(vec2(1.0, 1.0))) * 0.125;
        c += (tap(vec2(-2.0, 0.0)) + tap(vec2(2.0, 0.0)) + tap(vec2(0.0, -2.0)) + tap(vec2(0.0, 2.0))) * 0.0625;
        o = vec4(c, 1.0);
      }`,
      { tA: null, uPx: new THREE.Vector2(), uThr: 1.0, uFirst: 0.0 }
    );

    this.upPass = this.pass(
      `uniform sampler2D tA, tB;
      uniform vec2 uPx;
      uniform float uR;
      void main() {
        vec3 c = vec3(0.0);
        for (int y = -1; y <= 1; y++) {
          for (int x = -1; x <= 1; x++) {
            float w = (x == 0 ? 2.0 : 1.0) * (y == 0 ? 2.0 : 1.0);
            c += w * texture(tA, vUv + vec2(float(x), float(y)) * uPx).rgb;
          }
        }
        o = vec4(texture(tB, vUv).rgb + (c / 16.0) * uR, 1.0);
      }`,
      { tA: null, tB: null, uPx: new THREE.Vector2(), uR: 1.0 }
    );

    // AgX Filmic Tone Mapping + Grade + Grain + Vignette
    this.gradePass = this.pass(
      GLSL_COLOR +
      `uniform sampler2D tA, tB;
      uniform float uExp, uBloom, uTone, uCon, uSat, uVig, uGrain, uCA;
      vec3 agx(vec3 val) {
        const mat3 agx_mat = mat3(
          0.842479062253094, 0.0423282422610123, 0.0423756549057051,
          0.0784335999999992, 0.878468636469772, 0.0784336,
          0.0792237451477643, 0.0791661274605434, 0.879142973793104
        );
        const mat3 agx_mat_inv = mat3(
          1.19687900512017, -0.0528968517574562, -0.0529716355144438,
          -0.0980208811401368, 1.15190312990417, -0.0980434501171241,
          -0.0990297440797205, -0.0989611768448433, 1.15107367264116
        );
        val = max(val, 1e-6);
        val = agx_mat * val;
        val = clamp((log2(val) + 12.47393) / (4.026069 + 12.47393), 0.0, 1.0);
        vec3 x2 = val * val;
        vec3 x4 = x2 * x2;
        val = 15.5 * x4 * x2 - 40.14 * x4 * val + 31.96 * x4 - 6.868 * x2 * val + 0.4298 * x2 + 0.1191 * val - 0.00232;
        return clamp(agx_mat_inv * val, 0.0, 1.0);
      }
      void main() {
        vec2 d = vUv - 0.5;
        vec3 c;
        if (uCA > 0.0001) {
          vec2 off = d * uCA;
          c = vec3(
            texture(tA, vUv + off).r,
            texture(tA, vUv).g,
            texture(tA, vUv - off).b
          );
        } else {
          c = texture(tA, vUv).rgb;
        }
        c += texture(tB, vUv).rgb * uBloom;
        c *= uExp;
        if (uTone > 0.5) {
          c = mix(toSrgb(c), agx(c), uTone);
        }
        float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
        c = mix(vec3(l), c, uSat);
        c = (c - 0.5) * uCon + 0.5;
        c *= 1.0 - dot(d, d) * uVig;
        if (uGrain > 0.0001) {
          c += (hash12(gl_FragCoord.xy + fract(uTime) * 197.3) - 0.5) * uGrain;
        }
        o = vec4(clamp(c, 0.0, 1.0), 1.0);
      }`,
      {
        tA: null,
        tB: null,
        uExp: 1.0,
        uBloom: 0.0,
        uTone: 0.0,
        uCon: 1.0,
        uSat: 1.0,
        uVig: 0.0,
        uGrain: 0.0,
        uCA: 0.0
      }
    );
  }

  target(opts: TargetOptions = {}): THREE.WebGLRenderTarget {
    const scale = opts.scale ?? 1;
    const fixed = Boolean(opts.w && opts.h);
    const w = opts.w ?? Math.max(2, Math.round(this.W * scale));
    const h = opts.h ?? Math.max(2, Math.round(this.H * scale));
    const rt = new THREE.WebGLRenderTarget(w, h, {
      samples: opts.samples ?? 0,
      depthBuffer: opts.depth ?? false,
      type: opts.type ?? THREE.HalfFloatType,
      minFilter: opts.filter ?? THREE.LinearFilter,
      magFilter: opts.filter ?? THREE.LinearFilter,
      wrapS: opts.wrap ?? THREE.ClampToEdgeWrapping,
      wrapT: opts.wrap ?? THREE.ClampToEdgeWrapping,
      generateMipmaps: false
    });
    this.targets.add({ rt, scale, fixed, owner: this.owner, parked: false });
    return rt;
  }

  free(rt: THREE.WebGLRenderTarget): void {
    for (const item of this.targets) {
      if (item.rt === rt) {
        this.targets.delete(item);
        break;
      }
    }
    rt.dispose();
  }

  /** Reclaim GPU VRAM for scenes far from the active slide by shrinking their FBOs to 2x2 */
  park(owner: string, parked: boolean): void {
    for (const item of this.targets) {
      if (item.owner !== owner || item.fixed || item.parked === parked) continue;
      item.parked = parked;
      if (parked) {
        item.rt.setSize(2, 2);
      } else {
        item.rt.setSize(
          Math.max(2, Math.round(this.W * item.scale)),
          Math.max(2, Math.round(this.H * item.scale))
        );
      }
    }
  }

  resize(w: number, h: number): void {
    this.W = Math.max(2, Math.round(w));
    this.H = Math.max(2, Math.round(h));
    this.aspect = this.W / this.H;
    this.renderer.setSize(this.W, this.H, false);
    for (const item of this.targets) {
      if (item.fixed || item.parked) continue;
      item.rt.setSize(
        Math.max(2, Math.round(this.W * item.scale)),
        Math.max(2, Math.round(this.H * item.scale))
      );
    }
  }

  pass(
    fragBody: string,
    uniforms: Record<string, unknown> = {},
    opts: { blending?: THREE.Blending; transparent?: boolean } = {}
  ): PassHandle {
    const u: Record<string, THREE.IUniform> = {
      uRes: { value: new THREE.Vector2(this.W, this.H) },
      uTime: { value: 0 }
    };
    for (const key of Object.keys(uniforms)) {
      const v = uniforms[key];
      u[key] =
        v && typeof v === "object" && "value" in (v as Record<string, unknown>)
          ? (v as THREE.IUniform)
          : { value: v };
    }
    const material = new THREE.RawShaderMaterial({
      vertexShader: FULLSCREEN_VERT,
      fragmentShader: FRAG_HEADER + fragBody,
      uniforms: u,
      glslVersion: THREE.GLSL3,
      depthTest: false,
      depthWrite: false,
      blending: opts.blending ?? THREE.NoBlending,
      transparent: opts.transparent ?? false
    });
    const mesh = new THREE.Mesh(this.quadGeo, material);
    mesh.frustumCulled = false;
    const scene = new THREE.Scene();
    scene.add(mesh);
    scene.matrixWorldAutoUpdate = false;

    return {
      u,
      material,
      render: (out: THREE.WebGLRenderTarget | null, clear = false) => {
        u.uRes.value.set(out ? out.width : this.W, out ? out.height : this.H);
        this.renderer.setRenderTarget(out);
        if (clear) this.renderer.clear();
        this.renderer.render(scene, this.quadCam);
      },
      dispose: () => material.dispose()
    };
  }

  draw(
    scene: THREE.Scene,
    camera: THREE.Camera,
    out: THREE.WebGLRenderTarget | null,
    opts: { clear?: boolean; color?: number | THREE.Color | null; alpha?: number } = {}
  ): void {
    this.renderer.setRenderTarget(out);
    if (opts.clear !== false) {
      if (opts.color !== undefined && opts.color !== null) {
        this.renderer.setClearColor(opts.color, opts.alpha ?? 1);
      } else {
        this.renderer.setClearColor(0x000000, opts.alpha ?? 1);
      }
      this.renderer.clear(true, true, false);
    }
    this.renderer.render(scene, camera);
  }

  copy(src: THREE.WebGLRenderTarget | THREE.Texture, out: THREE.WebGLRenderTarget | null): void {
    this.copyPass.u.tA.value = "texture" in src ? src.texture : src;
    this.copyPass.render(out);
  }

  /** Run 6-level Kawase HDR Bloom + AgX Tone Mapping + Film Grade */
  grade(
    src: THREE.WebGLRenderTarget,
    out: THREE.WebGLRenderTarget | null,
    opts: GradeOptions = {}
  ): void {
    const bloomAmt = opts.bloom ?? 0;
    if (bloomAmt > 0.001) {
      let prev: THREE.Texture = src.texture;
      let pw = src.width;
      let ph = src.height;
      for (let i = 0; i < this.bloomDown.length; i++) {
        this.downPass.u.tA.value = prev;
        this.downPass.u.uPx.value.set(1 / pw, 1 / ph);
        this.downPass.u.uFirst.value = i === 0 ? 1 : 0;
        this.downPass.u.uThr.value = opts.bloomThreshold ?? 0.9;
        this.downPass.render(this.bloomDown[i]);
        prev = this.bloomDown[i].texture;
        pw = this.bloomDown[i].width;
        ph = this.bloomDown[i].height;
      }
      let upPrev = this.bloomDown[this.bloomDown.length - 1];
      for (let i = this.bloomDown.length - 2; i >= 0; i--) {
        this.upPass.u.tA.value = upPrev.texture;
        this.upPass.u.tB.value = this.bloomDown[i].texture;
        this.upPass.u.uPx.value.set(1 / upPrev.width, 1 / upPrev.height);
        this.upPass.u.uR.value = 0.85;
        this.upPass.render(this.bloomUp[i]);
        upPrev = this.bloomUp[i];
      }
      this.gradePass.u.tB.value = this.bloomUp[0].texture;
    } else {
      this.gradePass.u.tB.value = this.bloomUp[0].texture;
    }

    this.gradePass.u.tA.value = src.texture;
    this.gradePass.u.uExp.value = opts.exposure ?? 1.0;
    this.gradePass.u.uBloom.value = bloomAmt;
    this.gradePass.u.uTone.value = opts.toneMap ?? 1.0;
    this.gradePass.u.uCon.value = opts.contrast ?? 1.0;
    this.gradePass.u.uSat.value = opts.saturation ?? 1.0;
    this.gradePass.u.uVig.value = opts.vignette ?? 0.0;
    this.gradePass.u.uGrain.value = opts.grain ?? 0.0;
    this.gradePass.u.uCA.value = opts.ca ?? 0.0;
    this.gradePass.u.uTime.value = opts.time ?? 0;
    this.gradePass.render(out);
  }
}
