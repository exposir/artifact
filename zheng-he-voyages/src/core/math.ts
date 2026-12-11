/**
 * [INPUT]: 无外部依赖；提供纯数学、缓动、随机数与 7 组大洋 Gerstner 波浪高度计算。
 * [OUTPUT]: 提供 clamp、lerp、sat、smoothstep、easeInOutQuint、damp、mulberry32、WAVES 与 waveHeight。
 * [POS]: core/ 公共数学与海浪物理单源，保证 GPU 海面着色器与 62 艘宝船浮力完全同步。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */

export const clamp = (x: number, a: number, b: number): number => (x < a ? a : x > b ? b : x);
export const sat = (x: number): number => clamp(x, 0, 1);
export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
export const smoothstep = (a: number, b: number, x: number): number => {
  const t = sat((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
export const easeInOutQuint = (t: number): number => {
  const x = sat(t);
  return x * x * x * (x * (x * 6 - 15) + 10);
};
export const damp = (lambda: number, dt: number): number => 1 - Math.exp(-lambda * dt);

export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** 7 directional wave trains: [dirX, dirZ, wavelength, amplitude, phaseOffset] */
export const WAVES: ReadonlyArray<readonly [number, number, number, number, number]> = [
  [0.94, 0.34, 210, 1.45, 0.0],
  [0.78, -0.62, 132, 0.82, 1.7],
  [0.52, 0.85, 76, 0.38, 3.1],
  [-0.36, 0.93, 44, 0.21, 4.9],
  [0.88, -0.47, 25, 0.11, 2.3],
  [-0.72, -0.69, 15, 0.06, 5.4],
  [0.21, -0.97, 9.5, 0.032, 1.1],
];

/** Exact CPU wave height matching the WebGPU ocean vertex displacement */
export function waveHeight(x: number, z: number, t: number, swell: number, chop: number): number {
  let h = 0;
  for (let i = 0; i < WAVES.length; i++) {
    const [dx, dz, len, amp, ph0] = WAVES[i];
    const k = (Math.PI * 2) / len;
    const speed = Math.sqrt(9.81 * k);
    const a = amp * (i < 2 ? swell : lerp(swell, chop, 0.65));
    h += a * Math.sin(k * (dx * x + dz * z) - speed * t + ph0);
  }
  return h;
}
