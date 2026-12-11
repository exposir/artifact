/**
 * [INPUT]: 依赖 three、engine/gfx 的 Bn。
 * [OUTPUT]: 提供 Lb 二维噪声与三维体积噪声纹理构建器。
 * [POS]: 11-futures 的噪声资产层；为材质、植被和云层生成纹理。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */
import * as THREE from "three";
import { Bn } from "../../engine/gfx";

function Lb(i) {
  let t = i.target({ w: 256, h: 256, mips: !0, wrap: THREE.RepeatWrapping, type: THREE.HalfFloatType });
  i.pass(
    Bn +
      `
   float n(vec2 p,float per){ vec2 i=floor(p),f=fract(p); f=f*f*f*(f*(f*6.-15.)+10.); vec2 a=mod(i,per),b=mod(i+1.,per); return mix(mix(hash12(a),hash12(vec2(b.x,a.y)),f.x),mix(hash12(vec2(a.x,b.y)),hash12(b),f.x),f.y); }
   float F(vec2 u,float per,float s){ float a=.5,v=0.; for(int i=0;i<5;i++){ v+=a*n(u*per+s*17.,per); per*=2.; a*=.5; } return v/.97; }
   float W(vec2 u,float per){ vec2 p=u*per,i=floor(p); float m=9.; for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ vec2 c=i+vec2(x,y); vec2 q=c+hash22(mod(c,per))-p; m=min(m,dot(q,q)); } return sqrt(m); }
   void main(){ o=vec4(smoothstep(.12,.88,F(vUv,4.,0.)),smoothstep(.1,.9,F(vUv,8.,3.)),W(vUv,16.),hash12(gl_FragCoord.xy)); }`,
  ).render(t);
  let n = 64,
    o = new Uint8Array(n * n * n * 2),
    s = new Float32Array(1024 * 32 * 4);
  {
    let f = 12345,
      h = () => {
        f = (Math.imul(f ^ (f >>> 15), 1 | f) + 1831565813) | 0;
        let d = f;
        return ((d = Math.imul(d ^ (d >>> 14), 61 | d)), ((d ^ (d >>> 11)) >>> 0) / 4294967296);
      };
    for (let d = 0; d < s.length; d++) s[d] = h();
  }
  let a = (f, h, d, p) => ((((f % p) + p) % p) + (((h % p) + p) % p) * 32 + (((d % p) + p) % p) * 1024) * 4,
    r = (f, h, d, p) => {
      let x = Math.floor(f),
        v = Math.floor(h),
        m = Math.floor(d),
        g = 9;
      for (let b = -1; b <= 1; b++)
        for (let y = -1; y <= 1; y++)
          for (let S = -1; S <= 1; S++) {
            let M = a(x + S, v + y, m + b, p),
              w = x + S + s[M] - f,
              E = v + y + s[M + 1] - h,
              T = m + b + s[M + 2] - d,
              _ = w * w + E * E + T * T;
            _ < g && (g = _);
          }
      return Math.sqrt(g);
    },
    l = (f) => f * f * f * (f * (f * 6 - 15) + 10),
    c = (f, h, d, p) => {
      let x = Math.floor(f),
        v = Math.floor(h),
        m = Math.floor(d),
        g = l(f - x),
        b = l(h - v),
        y = l(d - m),
        S = (w, E, T) => s[a(x + w, v + E, m + T, p) + 3],
        M = (w, E, T) => w + (E - w) * T;
      return M(
        M(M(S(0, 0, 0), S(1, 0, 0), g), M(S(0, 1, 0), S(1, 1, 0), g), b),
        M(M(S(0, 0, 1), S(1, 0, 1), g), M(S(0, 1, 1), S(1, 1, 1), g), b),
        y,
      );
    };
  for (let f = 0, h = 0; f < n; f++)
    for (let d = 0; d < n; d++)
      for (let p = 0; p < n; p++, h += 2) {
        let x = p / n,
          v = d / n,
          m = f / n,
          g =
            (c(x * 4, v * 4, m * 4, 4) * 0.5 +
              c(x * 8, v * 8, m * 8, 8) * 0.28 +
              c(x * 16, v * 16, m * 16, 16) * 0.16) /
            0.94,
          b = 1 - r(x * 4, v * 4, m * 4, 4),
          y = 1 - r(x * 9, v * 9, m * 9, 9),
          S = b * 0.62 + y * 0.38;
        ((S = S * 0.55 + g * 0.6),
          (o[h] = Math.max(0, Math.min(255, ((S - 0.22) / 0.72) * 255))),
          (o[h + 1] = Math.max(0, Math.min(255, (y * 0.7 + g * 0.3) * 255))));
      }
  let u = new THREE.Data3DTexture(o, n, n, n);
  return (
    (u.format = THREE.RGFormat),
    (u.type = THREE.UnsignedByteType),
    (u.minFilter = u.magFilter = THREE.LinearFilter),
    (u.wrapS = u.wrapT = u.wrapR = THREE.RepeatWrapping),
    (u.unpackAlignment = 1),
    (u.needsUpdate = !0),
    { noise: t.texture, vol: u }
  );
}

export { Lb };
