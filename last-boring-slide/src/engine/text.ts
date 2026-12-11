/**
 * [INPUT]: 依赖 three、math、fonts、i18n 的 tx/isZh，以及 GfxContext 的像素比例。
 * [OUTPUT]: 提供 S3 与语义别名 createTextEngine；导出 TextBlock、字符布局、栅格化和动画接口。
 * [POS]: engine 的文字渲染引擎。中文模式统一翻译并启用 CJK 折行，英文模式沿用原路径。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */
import * as THREE from "three";
import { Ct, Do, Ys, bt } from "./math";
import { Ln } from "./fonts";
import { isZh, tx } from "../i18n";
import type {
  GfxContext,
  GlyphAnimator,
  GlyphFrame,
  Rect,
  ShowOptions,
  TextBlock,
  TextEngine,
  TextGlyph,
  TextInput,
  TextLine,
  TextOptions,
} from "./types";

var XT = `precision highp float; in vec2 position; in vec4 iRect,iUv,iT,iF,iC; in vec4 iX; uniform mat4 projectionMatrix,modelViewMatrix; uniform float uFlip; out vec2 vUv; out vec4 vC; out vec4 vF; out vec2 vP; out vec4 vClip; flat out vec4 vCell;
void main(){ vec2 c=iRect.xy+iRect.zw*.5; vec2 q=position*iRect.zw*iX.xy*iT.z; q.x+=-q.y*iF.w; float s=sin(iT.w),k=cos(iT.w); q=vec2(q.x*k-q.y*s,q.x*s+q.y*k); vec2 p=c+q+iT.xy; vP=p; vUv=iUv.xy+(position+.5)*iUv.zw; vCell=vec4(iUv.xy,iUv.xy+iUv.zw); vC=iC; vF=iF; vClip=vec4(iX.zw,0.,0.); gl_Position=projectionMatrix*modelViewMatrix*vec4(p.x,uFlip>.5?-p.y:p.y,0.,1.); }`,
  YT = `precision highp float; in vec2 vUv; in vec4 vC,vF; in vec2 vP; in vec4 vClip; flat in vec4 vCell; out vec4 o; uniform sampler2D tA; uniform vec2 uPx; uniform float uAlpha,uLinear,uGain,uPpu;
float s(vec2 u){ return any(lessThan(u,vCell.xy))||any(greaterThan(u,vCell.zw))?0.:texture(tA,u).a; }
void main(){ if(vF.z>.5&&(vP.y<vClip.x||vP.y>vClip.y)) discard; float a; float b=vF.y*uPpu; if(b<.4) a=s(vUv); else { a=0.; float w=0.; for(int i=0;i<28;i++){ float f=(float(i)+.5)/28.; float r=sqrt(f)*b; float t=float(i)*2.399963; float g=exp(-2.2*f); a+=g*s(vUv+vec2(cos(t),sin(t))*r*uPx); w+=g; } a/=w; }
 a*=vF.x*uAlpha; vec3 c=vC.rgb; if(uLinear>.5) c=mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(.04045,c)); c*=uGain; o=vec4(c*a,a*vC.a); }`,
  w3 = (() => {
    let i = new THREE.BufferGeometry();
    return (
      i.setAttribute(
        "position",
        new THREE.BufferAttribute(new Float32Array([-0.5, -0.5, 0.5, -0.5, 0.5, 0.5, -0.5, 0.5]), 2),
      ),
      i.setIndex([0, 1, 2, 0, 2, 3]),
      i
    );
  })(),
  Qp = document.createElement("canvas").getContext("2d") as CanvasRenderingContext2D;

interface LayoutGlyph {
  ch: string;
  size: number;
  font: string;
  color: string;
  i: number;
  x?: number;
  w?: number;
}

type LayoutLine = LayoutGlyph[] & { _w?: number };

function txTextInput(input: TextInput): TextInput {
  if (!isZh()) return input;
  return typeof input === "string" ? tx(input) : input.map((run) => ({ ...run, t: tx(run.t) }));
}

function S3(i: GfxContext, t: () => number): TextEngine {
  let e = new Set<TextBlock>();
  class n implements TextBlock {
    declare o: TextBlock["o"];
    declare alpha: number;
    declare x: number;
    declare y: number;
    declare scale: number;
    declare rotation: number;
    declare max: number;
    declare _ppu: number;
    declare text: TextInput | null;
    declare height: number;
    declare width: number;
    declare n: number;
    declare words: number;
    declare glyphs: TextGlyph[];
    declare lines: TextLine[];
    declare box: Rect;
    declare buf: THREE.InstancedInterleavedBuffer;
    declare mat: THREE.RawShaderMaterial;
    declare canvas: HTMLCanvasElement;
    declare tex: THREE.CanvasTexture;
    declare mesh: THREE.Mesh;
    declare _fn?: GlyphAnimator;
    declare _dirty?: boolean;

    constructor(s: TextInput, a: TextOptions = {}) {
      ((this.o = {
        x: 0,
        y: 0,
        size: 48,
        font: "display",
        color: "#ffffff",
        align: "left",
        valign: "top",
        leading: 1.12,
        tracking: 0,
        maxWidth: 0,
        raster: 1,
        ...a,
      }),
        (this.alpha = 1),
        (this.x = this.o.x),
        (this.y = this.o.y),
        (this.scale = 1),
        (this.rotation = 0),
        (this.max = 0),
        (this._ppu = 0),
        (this.mat = new THREE.RawShaderMaterial({
          vertexShader: XT,
          fragmentShader: YT,
          glslVersion: THREE.GLSL3,
          transparent: !0,
          depthTest: !1,
          depthWrite: !1,
          side: THREE.DoubleSide,
          blending: THREE.CustomBlending,
          blendSrc: THREE.OneFactor,
          blendDst: THREE.OneMinusSrcAlphaFactor,
          blendSrcAlpha: THREE.OneFactor,
          blendDstAlpha: THREE.OneMinusSrcAlphaFactor,
          uniforms: {
            tA: { value: null },
            uPx: { value: new THREE.Vector2() },
            uAlpha: { value: 1 },
            uLinear: { value: 0 },
            uGain: { value: 1 },
            uFlip: { value: 0 },
            uPpu: { value: 1 },
          },
        })),
        (this.canvas = document.createElement("canvas")),
        (this.tex = new THREE.CanvasTexture(this.canvas)),
        (this.tex.colorSpace = THREE.NoColorSpace),
        (this.tex.generateMipmaps = !1),
        (this.tex.minFilter = this.tex.magFilter = THREE.LinearFilter),
        (this.tex.premultiplyAlpha = !1),
        (this.tex.flipY = !1),
        (this.mat.uniforms.tA.value = this.tex),
        (this.mesh = new THREE.Mesh(
          Object.assign(new THREE.InstancedBufferGeometry(), {
            boundingSphere: new THREE.Sphere(new THREE.Vector3(), 1e6),
          }),
          this.mat,
        )),
        (this.mesh.frustumCulled = !1),
        (this.mesh.renderOrder = 10),
        (this.mesh.onBeforeRender = () => {
          this._sync();
        }),
        e.add(this),
        this.set(s));
    }
    set(s: TextInput): this {
      let input = txTextInput(s);
      return input === this.text
        ? this
        : ((this.text = input),
          this._layout(),
          (this._ppu = 0),
          this._raster(),
          this._fn && this.animate(this._fn),
          this);
    }
    style(s: TextOptions): this {
      if (
        (Object.assign(this.o, s),
        "x" in s && (this.x = s.x),
        "y" in s && (this.y = s.y),
        s.size || s.font || s.align || s.tracking || s.leading || s.maxWidth || s.color)
      ) {
        let a = this.text;
        ((this.text = null), this.set(a));
      }
      return this;
    }
    _layout(): void {
      let s = this.o,
        a = typeof this.text == "string" ? [{ t: this.text }] : this.text,
        r: LayoutGlyph[] = [],
        l = 0;
      for (let v of a)
        for (let m of v.t)
          r.push({
            ch: m,
            size: v.size || s.size,
            font: v.font || s.font,
            color: v.color || s.color,
            i: l++,
          });
      let c = [[]] as LayoutLine[];
      for (let v of r)
        v.ch ===
        `
`
          ? c.push([])
          : c[c.length - 1].push(v);
      let u = (v: LayoutGlyph[]): number => {
        let m = 0,
          g = 0;
        for (; g < v.length;) {
          let b = g;
          for (; b < v.length && v[b].font === v[g].font && v[b].size === v[g].size;) b++;
          Qp.font = Ln(v[g].font, v[g].size);
          let y = "";
          for (let S = g; S < b; S++) {
            y += v[S].ch;
            let M = Qp.measureText(y).width,
              w = Qp.measureText(v[S].ch).width;
            ((v[S].x = m + M - w + S * 0 + (S - g) * s.tracking * v[S].size), (v[S].w = w));
          }
          ((m += Qp.measureText(y).width + (b - g) * s.tracking * v[g].size), (g = b));
        }
        return m - (v.length ? s.tracking * v[v.length - 1].size : 0);
      };
      if (s.maxWidth) {
        let v: LayoutLine[] = [];
        if (isZh()) {
          let isCjk = (ch: string): boolean => /[\u3400-\u9fff\uf900-\ufaff\u3000-\u303f\uff00-\uffef]/.test(ch);
          let noStart = "，。！？；：、）》」』】…%";
          let noEnd = "（《「『【";
          for (let m of c) {
            let line: LayoutGlyph[] = [];
            for (let glyph of m) {
              if (line.length && u(line.concat(glyph)) > s.maxWidth) {
                let cut = line.length;
                for (let at = line.length - 1; at > 0; at--) {
                  let prev = line[at - 1];
                  let cur = line[at];
                  if (cur.ch === " " || isCjk(prev.ch) || isCjk(cur.ch)) {
                    cut = at;
                    break;
                  }
                }
                if (noStart.includes(line[cut]?.ch) && cut > 1) cut--;
                if (noEnd.includes(line[cut - 1]?.ch) && cut < line.length - 1) cut++;
                let head = line.slice(0, cut);
                let tail = line.slice(cut);
                while (head[head.length - 1]?.ch === " ") head.pop();
                while (tail[0]?.ch === " ") tail.shift();
                if (head.length) v.push(head as LayoutLine);
                line = tail;
              }
              line.push(glyph);
            }
            if (line.length || m.length === 0) v.push(line as LayoutLine);
          }
        } else {
          for (let m of c) {
            let g: LayoutGlyph[] = [],
              b: LayoutGlyph[] = [],
              y = () => {
                if (!b.length) return;
                let S = g.concat(b);
                if (g.length && u(S) > s.maxWidth) {
                  for (; g.length && g[g.length - 1].ch === " ";) g.pop();
                  for (v.push(g); b.length && b[0].ch === " ";) b.shift();
                  g = b;
                } else g = S;
                b = [];
              };
            for (let S of m) S.ch === " " ? (y(), (b = [S]), y()) : b.push(S);
            (y(), v.push(g));
          }
        }
        c = v;
      }
      let f = c.map((v) => Math.max(s.size * (v.length ? 0 : 1), ...v.map((m) => m.size), 0) * s.leading);
      ((this.height = f.reduce((v, m) => v + m, 0)), (this.width = 0), (this.glyphs = []), (this.lines = []));
      let h = 0,
        d = 0,
        p = 0;
      c.forEach((v, m) => {
        let g = u(v);
        ((this.width = Math.max(this.width, g)), (v._w = g));
      });
      let x =
        s.valign === "middle"
          ? -this.height / 2
          : s.valign === "bottom"
            ? -this.height
            : s.valign === "base"
              ? -f[0] * 0.5 - s.size * 0.35
              : 0;
      if (
        (c.forEach((v, m) => {
          let g = s.align === "center" ? -v._w / 2 : s.align === "right" ? -v._w : 0,
            b = f[m],
            y = x + h + b * 0.5 + Math.max(s.size * 0, ...v.map((M) => M.size), 0) * 0.35;
          this.lines.push({ x: g, y: x + h, w: v._w, h: b, base: y });
          let S = !1;
          (v.forEach((M, w) => {
            if (M.ch === " ") {
              S = !1;
              return;
            }
            (S || (d++, (S = !0)),
              this.glyphs.push({
                ch: M.ch,
                n: p++,
                ci: M.i,
                line: m,
                j: w,
                word: d - 1,
                x: g + M.x,
                y,
                w: M.w,
                size: M.size,
                font: M.font,
                color: Do(M.color),
                alphaC: 1,
                top: x + h,
                bot: x + h + b,
                cx: g + M.x + M.w / 2,
                cy: x + h + b / 2,
              }));
          }),
            (h += b));
        }),
        (this.n = p),
        (this.words = d),
        (this.box = { x: Math.min(0, ...this.lines.map((v) => v.x)), y: x, w: this.width, h: this.height }),
        s.align === "center"
          ? (this.box.x = -this.width / 2)
          : s.align === "right"
            ? (this.box.x = -this.width)
            : (this.box.x = 0),
        p > this.max || !this.buf)
      ) {
        this.max = Math.max(24, p);
        let v = new THREE.InstancedBufferGeometry();
        ((v.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e6)),
          v.setIndex(w3.index.clone()),
          v.setAttribute("position", w3.getAttribute("position").clone()),
          (this.buf = new THREE.InstancedInterleavedBuffer(new Float32Array(this.max * 24), 24, 1)),
          this.buf.setUsage(THREE.DynamicDrawUsage),
          ["iRect", "iUv", "iT", "iF", "iC", "iX"].forEach((m, g) =>
            v.setAttribute(m, new THREE.InterleavedBufferAttribute(this.buf, 4, g * 4)),
          ),
          this.mesh.geometry.dispose(),
          (this.mesh.geometry = v));
      }
      (this.mesh.geometry as THREE.InstancedBufferGeometry).instanceCount = p;
    }
    _raster(): void {
      let s = Math.min(t() * this.o.raster, 6);
      if (Math.abs(s - this._ppu) < 0.001) return;
      this._ppu = s;
      let a = (x) => x.size * 0.3 + 3,
        r = 1,
        l = 1,
        c = 0,
        u = [],
        f = this.glyphs.reduce((x, v) => x + (v.w + 2 * a(v)) * (v.size * 1.5 + 2 * a(v)), 0) * s * s,
        h = Math.min(8192, Math.max(64, Math.ceil(Math.sqrt(f) * 1.15 + 64)));
      for (let x of this.glyphs) {
        let v = Math.ceil((x.w + 2 * a(x)) * s),
          m = Math.ceil((x.size * 1.25 + 2 * a(x)) * s);
        (r + v + 1 > h && ((r = 1), (l += c + 1), (c = 0)),
          u.push([r, l, v, m]),
          (r += v + 1),
          (c = Math.max(c, m)));
      }
      let d = Math.max(4, l + c + 1);
      (this.canvas.width !== h || this.canvas.height !== d) &&
        ((this.canvas.width = h), (this.canvas.height = d), this.tex.dispose());
      let p = this.canvas.getContext("2d");
      (p.clearRect(0, 0, h, d),
        (p.fillStyle = "#fff"),
        (p.textBaseline = "alphabetic"),
        this.glyphs.forEach((x, v) => {
          let [m, g, b, y] = u[v];
          p.font = Ln(x.font, x.size * s);
          let S = a(x);
          (p.fillText(x.ch, m + S * s, g + (S + x.size * 0.95) * s),
            (x.rect = [x.x - S, x.y - S - x.size * 0.95, b / s, y / s]),
            (x.uv = [m / h, g / d, b / h, y / d]));
        }),
        (this.tex.needsUpdate = !0),
        this.mat.uniforms.uPx.value.set(1 / h, 1 / d),
        (this.mat.uniforms.uPpu.value = s),
        (this._dirty = !0));
    }
    _sync(): void {
      this.mat.uniforms.uAlpha.value = this.alpha;
    }
    animate(s?: GlyphAnimator): this {
      (this._raster(), (this._fn = s));
      let a = this.buf.array,
        r: GlyphFrame = {} as GlyphFrame;
      return (
        this.glyphs.forEach((l, c) => {
          ((r.dx = r.dy = r.rot = r.blur = r.clip = r.skew = 0),
            (r.scale = r.sx = r.sy = r.alpha = 1),
            (r.r = l.color[0]),
            (r.g = l.color[1]),
            (r.b = l.color[2]),
            s && s(l, r, this));
          let u = c * 24;
          (a.set(l.rect, u),
            a.set(l.uv, u + 4),
            (a[u + 8] = r.dx),
            (a[u + 9] = r.dy),
            (a[u + 10] = r.scale),
            (a[u + 11] = r.rot),
            (a[u + 12] = r.alpha),
            (a[u + 13] = r.blur),
            (a[u + 14] = r.clip),
            (a[u + 15] = r.skew),
            (a[u + 16] = r.r),
            (a[u + 17] = r.g),
            (a[u + 18] = r.b),
            (a[u + 19] = 1),
            (a[u + 20] = r.sx),
            (a[u + 21] = r.sy),
            (a[u + 22] = l.top),
            (a[u + 23] = l.bot));
        }),
        (this.buf.needsUpdate = !0),
        this.mesh.position.set(this.x, this.y, 0),
        this.mesh.scale.setScalar(this.scale),
        (this.mesh.rotation.z = this.rotation),
        (this.mesh.visible = this.alpha > 0.001),
        this
      );
    }
    show(s: number, { style: a = "rise", q: r = 0, stagger: l = 0.5, by: c = "glyph", seed: u = 1 }: ShowOptions = {}): this {
      let f = c === "word" ? this.words : c === "line" ? this.lines.length : this.n;
      return s <= 0 || r >= 1
        ? ((this.mesh.visible = !1), this)
        : (this.animate((h, d) => {
            let p = c === "word" ? h.word : c === "line" ? h.line : h.n,
              x = f > 1 ? (p / (f - 1)) * l : 0,
              v = Ct((s - x) / (1 - l)),
              m = Ct((r - x) / (1 - l)),
              g = bt.out4(v),
              b = bt.in3(m);
            if (a === "rise")
              ((d.dy = (1 - g) * h.size * 1.15 - b * h.size * 1.15), (d.clip = 1), (d.alpha = v > 0 ? 1 : 0));
            else if (a === "blur")
              ((d.alpha = bt.out2(v) * (1 - b)),
                (d.blur = (1 - g + b) * h.size * 0.28),
                (d.dx = (1 - g) * h.size * 0.12),
                (d.scale = 1 + (1 - g) * 0.06));
            else if (a === "type") d.alpha = v > 0 && m < 1 ? 1 : 0;
            else if (a === "fade") d.alpha = bt.out2(v) * (1 - b);
            else if (a === "scatter") {
              let y = Ys(h.n + u * 17) * 6.283,
                S = (1 - g) * (200 + 500 * Ys(h.n * 3 + u)) + b * 600;
              ((d.dx = Math.cos(y) * S),
                (d.dy = Math.sin(y) * S),
                (d.rot = (1 - g + b) * (Ys(h.n + 5) - 0.5) * 5),
                (d.alpha = bt.out2(v * 2) * (1 - b)));
            } else if (a === "track")
              ((d.dx = (h.cx - this.box.x - this.box.w / 2) * ((1 - g) * 0.35 + b * 0.5)),
                (d.alpha = bt.out2(v) * (1 - b)),
                (d.blur = (1 - g + b) * 6));
            else if (a === "drop") {
              let y = bt.outBack(v, 1.9);
              ((d.dy = (1 - y) * -h.size * 0.9 + b * h.size),
                (d.rot = (1 - y) * (Ys(h.n + u) - 0.5) * 0.8),
                (d.alpha = bt.out2(v * 2) * (1 - b)));
            }
          }),
          this);
    }
    in3D(
      s: number = 0.01,
      { gain: a = 1, depthTest: r = !0 }: { gain?: number; depthTest?: boolean } = {},
    ): THREE.Group {
      ((this.mat.uniforms.uLinear.value = 1),
        (this.mat.uniforms.uGain.value = a),
        (this.mat.uniforms.uFlip.value = 1),
        (this.mat.depthTest = r));
      let l = new THREE.Group();
      return (l.scale.setScalar(s), l.add(this.mesh), (this.x = this.y = 0), l);
    }
    dispose(): void {
      (e.delete(this), this.tex.dispose(), this.mat.dispose(), this.mesh.geometry.dispose());
    }
  }
  return {
    TextBlock: n,
    block: (o, s) => new n(o, s),
    blocks: e,
    refresh() {
      for (let o of e as Set<n>) ((o._ppu = 0), o._raster(), (o._fn || o.buf) && o.animate(o._fn));
    },
  };
}

export { S3, S3 as createTextEngine };
