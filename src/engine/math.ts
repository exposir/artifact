import * as THREE from "three";
import type { Point2, PortalQuad } from "./types";

export const clamp = (x: number, a = 0, b = 1): number => (x < a ? a : x > b ? b : x);

export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

export const remap = (x: number, a: number, b: number): number => clamp((x - a) / (b - a), 0, 1);

export const smoothstep = (e0: number, e1: number, x: number): number => {
  const t = clamp((x - e0) / (e1 - e0), 0, 1);
  return t * t * (3 - 2 * t);
};

export const smootherstep = (e0: number, e1: number, x: number): number => {
  const t = clamp((x - e0) / (e1 - e0), 0, 1);
  return t * t * t * (t * (t * 6 - 15) + 10);
};

export const easeOutCubic = (t: number): number => 1 - Math.pow(1 - clamp(t), 3);
export const easeInOutCubic = (t: number): number => {
  const x = clamp(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};

export const damp = (lambda: number, dt: number): number => 1 - Math.exp(-lambda * dt);

export function mulberry32(seed: number): () => number {
  let t = seed >>> 0;
  return () => {
    t = (t + 0x6d2b79f5) >>> 0;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Project 4 world-space corners [TL, TR, BR, BL] into screen UV coordinates [0, 1]^2
 * where (0,0) is bottom-left and (1,1) is top-right (WebGL UV convention).
 */
export function projectQuadUV(
  corners: [THREE.Vector3, THREE.Vector3, THREE.Vector3, THREE.Vector3],
  camera: THREE.Camera
): PortalQuad {
  const v = new THREE.Vector3();
  const out = corners.map((c) => {
    v.copy(c).project(camera);
    return [v.x * 0.5 + 0.5, v.y * 0.5 + 0.5] as Point2;
  });
  return out as PortalQuad;
}

/**
 * Solve 3x3 homography mapping destination quad (in [0,1]^2 screen UV)
 * back to source texture UV [0,1]^2.
 * quad order: [TL, TR, BR, BL] corresponding to source UV: (0,1), (1,1), (1,0), (0,0).
 */
export function solveQuadToUnitUV(quad: PortalQuad): THREE.Matrix3 {
  const src: Point2[] = [
    [0, 1],
    [1, 1],
    [1, 0],
    [0, 0]
  ];
  // Build 8x9 augmented matrix for H * dst = src
  const A: number[][] = [];
  for (let i = 0; i < 4; i++) {
    const [x, y] = quad[i];
    const [u, v] = src[i];
    A.push([x, y, 1, 0, 0, 0, -u * x, -u * y, u]);
    A.push([0, 0, 0, x, y, 1, -v * x, -v * y, v]);
  }
  // Gaussian elimination with partial pivoting
  for (let col = 0; col < 8; col++) {
    let pivot = col;
    for (let row = col + 1; row < 8; row++) {
      if (Math.abs(A[row][col]) > Math.abs(A[pivot][col])) pivot = row;
    }
    const tmp = A[col];
    A[col] = A[pivot];
    A[pivot] = tmp;
    const div = A[col][col] || 1e-9;
    for (let k = col; k < 9; k++) A[col][k] /= div;
    for (let row = 0; row < 8; row++) {
      if (row === col) continue;
      const factor = A[row][col];
      for (let k = col; k < 9; k++) A[row][k] -= factor * A[col][k];
    }
  }
  const h = A.map((row) => row[8]);
  // THREE.Matrix3.set takes row-major arguments
  const m = new THREE.Matrix3();
  m.set(h[0], h[1], h[2], h[3], h[4], h[5], h[6], h[7], 1);
  return m;
}
