import * as THREE from "three";
import type { Gfx } from "./gfx";
import type { View } from "./view";

export type FontRole =
  | "arial"
  | "display"
  | "displayBold"
  | "serif"
  | "serifItalic"
  | "mono"
  | "monoMed"
  | "text"
  | "textMed";

export function fontSpec(role: FontRole, size: number): string {
  switch (role) {
    case "arial":
      return `400 ${size}px Arial, Helvetica, sans-serif`;
    case "display":
      return `300 ${size}px "SF Pro Display", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
    case "displayBold":
      return `700 ${size}px "SF Pro Display", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
    case "serif":
      return `400 ${size}px Georgia, "Iowan Old Style", "Times New Roman", serif`;
    case "serifItalic":
      return `italic 400 ${size}px Georgia, "Iowan Old Style", "Times New Roman", serif`;
    case "mono":
      return `400 ${size}px ui-monospace, "SF Mono", Menlo, Consolas, monospace`;
    case "monoMed":
      return `600 ${size}px ui-monospace, "SF Mono", Menlo, Consolas, monospace`;
    case "textMed":
      return `500 ${size}px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
    case "text":
    default:
      return `400 ${size}px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
  }
}

export interface TextOptions {
  x?: number;
  y?: number;
  size?: number;
  font?: FontRole;
  color?: string;
  align?: "left" | "center" | "right";
  valign?: "top" | "middle" | "bottom";
  leading?: number;
  tracking?: number;
}

export interface GlyphTransform {
  dx?: number;
  dy?: number;
  scale?: number;
  rot?: number;
  alpha?: number;
  blur?: number;
}

const GLYPH_VERT = `precision highp float;
in vec2 position;
in vec4 iRect;
in vec4 iUv;
in vec4 iT;   // dx, dy, scale, rot
in vec4 iF;   // alpha, blur, unused, unused
in vec4 iC;   // rgba
uniform mat4 projectionMatrix;
uniform mat4 modelViewMatrix;
out vec2 vUv;
out vec4 vC;
out vec2 vF;
flat out vec4 vCell;
void main() {
  vec2 center = iRect.xy + iRect.zw * 0.5;
  vec2 q = position * iRect.zw * iT.z;
  float s = sin(iT.w), c = cos(iT.w);
  q = vec2(q.x * c - q.y * s, q.x * s + q.y * c);
  vec2 p = center + q + iT.xy;
  vUv = iUv.xy + (position + 0.5) * iUv.zw;
  vCell = vec4(iUv.xy, iUv.xy + iUv.zw);
  vC = iC;
  vF = iF.xy;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 0.0, 1.0);
}
`;

const GLYPH_FRAG = `precision highp float;
in vec2 vUv;
in vec4 vC;
in vec2 vF;
flat in vec4 vCell;
out vec4 o;
uniform sampler2D tA;
uniform vec2 uPx;
uniform float uAlpha;
uniform float uGain;
float sampleCell(vec2 u) {
  if (any(lessThan(u, vCell.xy)) || any(greaterThan(u, vCell.zw))) return 0.0;
  return texture(tA, u).a;
}
void main() {
  float a;
  float b = vF.y;
  if (b < 0.35) {
    a = sampleCell(vUv);
  } else {
    a = 0.0;
    float w = 0.0;
    for (int i = 0; i < 16; i++) {
      float f = (float(i) + 0.5) / 16.0;
      float r = sqrt(f) * b;
      float ang = float(i) * 2.399963;
      float g = exp(-2.0 * f);
      a += g * sampleCell(vUv + vec2(cos(ang), sin(ang)) * r * uPx);
      w += g;
    }
    a /= w;
  }
  a *= vF.x * uAlpha * vC.a;
  o = vec4(vC.rgb * uGain * a, a);
}
`;

const BASE_QUAD = (() => {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(new Float32Array([-0.5, -0.5, 0.5, -0.5, 0.5, 0.5, -0.5, 0.5]), 2));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  return g;
})();

const measureCtx = document.createElement("canvas").getContext("2d")!;

/**
 * GPU Instanced per-glyph text block rendered in virtual 1920x1080 space.
 */
export class GpuText {
  readonly mesh: THREE.Mesh;
  readonly material: THREE.RawShaderMaterial;
  readonly canvas = document.createElement("canvas");
  readonly tex: THREE.CanvasTexture;
  readonly opts: Required<TextOptions>;
  text = "";
  count = 0;

  private iT!: THREE.InstancedBufferAttribute;
  private iF!: THREE.InstancedBufferAttribute;
  private iC!: THREE.InstancedBufferAttribute;
  private baseColor = new THREE.Color("#ffffff");

  constructor(text: string, opts: TextOptions = {}) {
    this.opts = {
      x: opts.x ?? 0,
      y: opts.y ?? 0,
      size: opts.size ?? 48,
      font: opts.font ?? "display",
      color: opts.color ?? "#ffffff",
      align: opts.align ?? "left",
      valign: opts.valign ?? "top",
      leading: opts.leading ?? 1.15,
      tracking: opts.tracking ?? 0
    };
    this.baseColor.set(this.opts.color);

    this.tex = new THREE.CanvasTexture(this.canvas);
    this.tex.colorSpace = THREE.SRGBColorSpace;
    this.tex.generateMipmaps = false;
    this.tex.minFilter = THREE.LinearFilter;
    this.tex.magFilter = THREE.LinearFilter;
    this.tex.flipY = false;

    this.material = new THREE.RawShaderMaterial({
      vertexShader: GLYPH_VERT,
      fragmentShader: GLYPH_FRAG,
      glslVersion: THREE.GLSL3,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.CustomBlending,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneMinusSrcAlphaFactor,
      blendSrcAlpha: THREE.OneFactor,
      blendDstAlpha: THREE.OneMinusSrcAlphaFactor,
      uniforms: {
        tA: { value: this.tex },
        uPx: { value: new THREE.Vector2(1 / 256, 1 / 256) },
        uAlpha: { value: 1 },
        uGain: { value: 1 }
      }
    });

    const geo = new THREE.InstancedBufferGeometry();
    geo.index = BASE_QUAD.index;
    geo.setAttribute("position", BASE_QUAD.getAttribute("position"));
    geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e6);

    this.mesh = new THREE.Mesh(geo, this.material);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 10;
    this.set(text);
  }

  set alpha(v: number) {
    this.material.uniforms.uAlpha.value = v;
  }

  get alpha(): number {
    return this.material.uniforms.uAlpha.value;
  }

  set gain(v: number) {
    this.material.uniforms.uGain.value = v;
  }

  setColor(hex: string): this {
    this.baseColor.set(hex);
    if (this.iC) {
      const arr = this.iC.array as Float32Array;
      for (let i = 0; i < this.count; i++) {
        arr[i * 4] = this.baseColor.r;
        arr[i * 4 + 1] = this.baseColor.g;
        arr[i * 4 + 2] = this.baseColor.b;
      }
      this.iC.needsUpdate = true;
    }
    return this;
  }

  set(text: string): this {
    if (text === this.text) return this;
    this.text = text;
    const { size, font, align, valign, leading, tracking, x, y } = this.opts;
    const dpr = 1.5;
    const pad = Math.ceil(size * 0.25);
    const cellH = Math.ceil((size * 1.4 + pad * 2) * dpr);
    const lines = text.split("\n");

    measureCtx.font = fontSpec(font, size);

    interface GlyphRec {
      ch: string;
      gx: number;
      gy: number;
      gw: number;
      gh: number;
    }
    const glyphs: GlyphRec[] = [];
    const lineH = size * leading;
    const totalH = lines.length * lineH;
    const startY = valign === "middle" ? y - totalH * 0.5 : valign === "bottom" ? y - totalH : y;

    lines.forEach((line, li) => {
      const chars = Array.from(line);
      const widths = chars.map((ch) => measureCtx.measureText(ch).width + size * tracking);
      const lineW = widths.reduce((a, b) => a + b, 0);
      let cx = align === "center" ? x - lineW * 0.5 : align === "right" ? x - lineW : x;
      const cy = startY + li * lineH;
      chars.forEach((ch, ci) => {
        const w = widths[ci];
        if (ch.trim().length > 0) {
          glyphs.push({ ch, gx: cx - pad, gy: cy - pad * 0.5, gw: w + pad * 2, gh: size * 1.4 + pad });
        }
        cx += w;
      });
    });

    this.count = glyphs.length;
    const geo = this.mesh.geometry as THREE.InstancedBufferGeometry;
    geo.instanceCount = this.count;
    if (this.count === 0) return this;

    // Pack glyph cells into a 2D atlas canvas
    const maxW = 2048;
    let ax = 0;
    let ay = 0;
    const positions: Array<{ u0: number; v0: number; cw: number; ch: number }> = [];
    for (const g of glyphs) {
      const cw = Math.max(4, Math.ceil(g.gw * dpr));
      if (ax + cw > maxW) {
        ax = 0;
        ay += cellH + 6;
      }
      positions.push({ u0: ax, v0: ay, cw, ch: cellH });
      ax += cw + 8;
    }
    const atlasW = Math.min(maxW, Math.max(64, ay > 0 ? maxW : ax + 8));
    const atlasH = Math.max(64, ay + cellH + 8);
    if (this.canvas.width !== atlasW || this.canvas.height !== atlasH) {
      this.canvas.width = atlasW;
      this.canvas.height = atlasH;
      this.tex.dispose();
    }

    const ctx = this.canvas.getContext("2d")!;
    ctx.clearRect(0, 0, atlasW, atlasH);
    ctx.fillStyle = "#ffffff";
    ctx.font = fontSpec(font, size * dpr);
    ctx.textBaseline = "top";
    glyphs.forEach((g, i) => {
      const p = positions[i];
      ctx.fillText(g.ch, p.u0 + pad * dpr, p.v0 + pad * 0.5 * dpr);
    });
    this.tex.needsUpdate = true;
    this.material.uniforms.uPx.value.set(1 / atlasW, 1 / atlasH);

    const rectArr = new Float32Array(this.count * 4);
    const uvArr = new Float32Array(this.count * 4);
    const tArr = new Float32Array(this.count * 4);
    const fArr = new Float32Array(this.count * 4);
    const cArr = new Float32Array(this.count * 4);

    glyphs.forEach((g, i) => {
      const p = positions[i];
      rectArr.set([g.gx, g.gy, g.gw, g.gh], i * 4);
      uvArr.set([p.u0 / atlasW, p.v0 / atlasH, p.cw / atlasW, p.ch / atlasH], i * 4);
      tArr.set([0, 0, 1, 0], i * 4);
      fArr.set([1, 0, 0, 0], i * 4);
      cArr.set([this.baseColor.r, this.baseColor.g, this.baseColor.b, 1], i * 4);
    });

    geo.setAttribute("iRect", new THREE.InstancedBufferAttribute(rectArr, 4));
    geo.setAttribute("iUv", new THREE.InstancedBufferAttribute(uvArr, 4));
    this.iT = new THREE.InstancedBufferAttribute(tArr, 4);
    this.iF = new THREE.InstancedBufferAttribute(fArr, 4);
    this.iC = new THREE.InstancedBufferAttribute(cArr, 4);
    geo.setAttribute("iT", this.iT);
    geo.setAttribute("iF", this.iF);
    geo.setAttribute("iC", this.iC);
    return this;
  }

  animate(fn: (i: number, count: number) => GlyphTransform): this {
    if (this.count === 0) return this;
    const tArr = this.iT.array as Float32Array;
    const fArr = this.iF.array as Float32Array;
    for (let i = 0; i < this.count; i++) {
      const r = fn(i, this.count);
      tArr[i * 4] = r.dx ?? 0;
      tArr[i * 4 + 1] = r.dy ?? 0;
      tArr[i * 4 + 2] = r.scale ?? 1;
      tArr[i * 4 + 3] = r.rot ?? 0;
      fArr[i * 4] = r.alpha ?? 1;
      fArr[i * 4 + 1] = r.blur ?? 0;
    }
    this.iT.needsUpdate = true;
    this.iF.needsUpdate = true;
    return this;
  }

  dispose(): void {
    this.mesh.geometry.dispose();
    this.material.dispose();
    this.tex.dispose();
  }
}

export class TextFactory {
  constructor(
    readonly gfx: Gfx,
    readonly view: View
  ) {}

  create(text: string, opts?: TextOptions): GpuText {
    return new GpuText(text, opts);
  }

  /** Helper to composite a list of GpuText blocks onto an existing render target */
  renderLayer(items: GpuText[], out: THREE.WebGLRenderTarget | null): void {
    const scene = new THREE.Scene();
    for (const item of items) {
      if (item.alpha > 0.001) scene.add(item.mesh);
    }
    if (scene.children.length === 0) return;
    this.gfx.draw(scene, this.view.cam, out, { clear: false });
  }
}
