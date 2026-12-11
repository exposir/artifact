import * as THREE from "three";

/**
 * Virtual 1920x1080 orthographic coordinate system (Y-down: (0,0) top-left, (1920,1080) bottom-right)
 * fitted cleanly inside any viewport aspect ratio without distortion.
 */
export class View {
  readonly cam = new THREE.OrthographicCamera(0, 1920, 0, 1080, -10, 10);
  x0 = 0;
  y0 = 0;
  w = 1920;
  h = 1080;
  ppu = 1;

  resize(pxW: number, pxH: number): void {
    const aspect = pxW / Math.max(1, pxH);
    const refAspect = 1920 / 1080;
    if (aspect >= refAspect) {
      this.h = 1080;
      this.w = 1080 * aspect;
      this.x0 = (1920 - this.w) * 0.5;
      this.y0 = 0;
    } else {
      this.w = 1920;
      this.h = 1920 / aspect;
      this.x0 = 0;
      this.y0 = (1080 - this.h) * 0.5;
    }
    this.ppu = pxW / this.w;
    this.cam.left = this.x0;
    this.cam.right = this.x0 + this.w;
    this.cam.top = this.y0;
    this.cam.bottom = this.y0 + this.h;
    this.cam.updateProjectionMatrix();
  }
}

export function createCanvasLayer(w: number, h: number): {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  tex: THREE.CanvasTexture;
} {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.NoColorSpace;
  tex.generateMipmaps = false;
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  return { canvas, ctx, tex };
}
