/**
 * [INPUT]: 依赖 three/webgpu 的 BufferGeometry、Color、Matrix4、ShapeUtils 与向量数学。
 * [OUTPUT]: 提供 MeshBuilder 与程序化表面、多边形、曲面带的构建参数类型。
 * [POS]: world/ 网格几何底座，shipBuilder、mapChart 与 props 共用同一套顶点、法线、UV 与线性顶点色写入路径。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */
import {
  BufferAttribute,
  BufferGeometry,
  Color,
  Euler,
  Matrix3,
  Matrix4,
  Quaternion,
  ShapeUtils,
  SRGBColorSpace,
  Vector2,
  Vector3,
} from "three/webgpu";

export type MeshColor = string | number | Color;
export type MeshPoint = Vector3 | readonly [number, number, number];
export type MeshColorSource = MeshColor | ((u: number, v: number) => MeshColor);
export type SurfaceSampler = (u: number, v: number, out: Vector3) => void;

export interface MeshOptions {
  color?: MeshColorSource;
  uvScale?: readonly [number, number];
  uvOffset?: readonly [number, number];
}

export interface CylinderOptions extends MeshOptions {
  openEnded?: boolean;
  thetaStart?: number;
  thetaLength?: number;
}

export interface ParametricOptions extends MeshOptions {
  flipNormals?: boolean;
  flipWinding?: boolean;
}

export interface RibbonOptions extends MeshOptions {
  up?: Vector3;
  closed?: boolean;
}

export interface ExtrudeOptions extends MeshOptions {
  bevel?: number;
  centered?: boolean;
}

export interface QuadOptions extends MeshOptions {
  flipNormal?: boolean;
}

const GOLDEN = new Color(0xcf9b45);
const scratchNormalMatrix = new Matrix4();
const scratchColor = new Color();

function asVector(point: MeshPoint): Vector3 {
  return point instanceof Vector3 ? point : new Vector3(point[0], point[1], point[2]);
}

function polygonArea(points: Vector2[]): number {
  let area = 0;
  for (let i = 0; i < points.length; i++) {
    const p = points[i];
    const q = points[(i + 1) % points.length];
    area += p.x * q.y - q.x * p.y;
  }
  return area * 0.5;
}

function colorToLinear(source: MeshColor): Color {
  if (source instanceof Color) return scratchColor.copy(source);
  if (typeof source === "number") return scratchColor.setHex(source, SRGBColorSpace);
  return scratchColor.setStyle(source, SRGBColorSpace);
}

/**
 * 累积三角面片并在最后一次性冻结为 BufferGeometry。
 * 所有 primitive 都经过当前矩阵，顶点色统一从 sRGB 转为线性空间。
 */
export class MeshBuilder {
  readonly matrix = new Matrix4();
  private readonly positions: number[] = [];
  private readonly normals: number[] = [];
  private readonly uvs: number[] = [];
  private readonly colors: number[] = [];
  private readonly point = new Vector3();
  private readonly normal = new Vector3();
  private readonly normalMatrix = new Matrix3();

  setMatrix(matrix: Matrix4): this {
    this.matrix.copy(matrix);
    this.normalMatrix.getNormalMatrix(this.matrix);
    return this;
  }

  resetTransform(): this {
    this.matrix.identity();
    this.normalMatrix.identity();
    return this;
  }

  withMatrix(matrix: Matrix4, build: () => void): this {
    const previous = this.matrix.clone();
    const composed = matrix.clone();
    composed.premultiply(previous);
    this.setMatrix(composed);
    build();
    this.setMatrix(previous);
    return this;
  }

  withTransform(
    position: MeshPoint,
    rotation: readonly [number, number, number],
    scale: MeshPoint,
    build: () => void,
  ): this {
    const matrix = new Matrix4().compose(
      asVector(position),
      new Quaternion().setFromEuler(new Euler(rotation[0], rotation[1], rotation[2])),
      asVector(scale),
    );
    return this.withMatrix(matrix, build);
  }

  box(width: number, height: number, depth: number, options: MeshOptions = {}): this {
    const x = width * 0.5;
    const y = height * 0.5;
    const z = depth * 0.5;
    const color = options.color ?? 0xffffff;
    const uvScale = options.uvScale ?? [1, 1];
    const uvOffset = options.uvOffset ?? [0, 0];
    const faces: ReadonlyArray<readonly [Vector3, Vector3, Vector3, Vector3, Vector3]> = [
      [new Vector3(-x, -y, z), new Vector3(x, -y, z), new Vector3(x, y, z), new Vector3(-x, y, z), new Vector3(0, 0, 1)],
      [new Vector3(x, -y, -z), new Vector3(-x, -y, -z), new Vector3(-x, y, -z), new Vector3(x, y, -z), new Vector3(0, 0, -1)],
      [new Vector3(x, -y, z), new Vector3(x, -y, -z), new Vector3(x, y, -z), new Vector3(x, y, z), new Vector3(1, 0, 0)],
      [new Vector3(-x, -y, -z), new Vector3(-x, -y, z), new Vector3(-x, y, z), new Vector3(-x, y, -z), new Vector3(-1, 0, 0)],
      [new Vector3(-x, y, z), new Vector3(x, y, z), new Vector3(x, y, -z), new Vector3(-x, y, -z), new Vector3(0, 1, 0)],
      [new Vector3(-x, -y, -z), new Vector3(x, -y, -z), new Vector3(x, -y, z), new Vector3(-x, -y, z), new Vector3(0, -1, 0)],
    ];
    const faceUv = [
      [0, 0], [1, 0], [1, 1],
      [0, 0], [1, 1], [0, 1],
    ];
    for (const [a, b, c, d, normal] of faces) {
      const n = this.transformNormal(normal);
      for (const index of [0, 1, 2, 0, 2, 3]) {
        const vertex = [a, b, c, d][index];
        const uv = faceUv[index];
        this.pushVertex(vertex, n, uv[0] * uvScale[0] + uvOffset[0], uv[1] * uvScale[1] + uvOffset[1], color);
      }
    }
    return this;
  }

  cylinder(
    radiusTop: number,
    radiusBottom: number,
    height: number,
    radialSegments: number,
    options: CylinderOptions = {},
  ): this {
    const segments = Math.max(3, Math.floor(radialSegments));
    const half = height * 0.5;
    const thetaStart = options.thetaStart ?? 0;
    const thetaLength = options.thetaLength ?? Math.PI * 2;
    const color = options.color ?? 0xffffff;
    const uvScale = options.uvScale ?? [1, 1];
    const uvOffset = options.uvOffset ?? [0, 0];
    const slope = (radiusBottom - radiusTop) / height;

    for (let i = 0; i < segments; i++) {
      const u0 = i / segments;
      const u1 = (i + 1) / segments;
      const a0 = thetaStart + u0 * thetaLength;
      const a1 = thetaStart + u1 * thetaLength;
      const bottom0 = new Vector3(Math.cos(a0) * radiusBottom, -half, Math.sin(a0) * radiusBottom);
      const bottom1 = new Vector3(Math.cos(a1) * radiusBottom, -half, Math.sin(a1) * radiusBottom);
      const top0 = new Vector3(Math.cos(a0) * radiusTop, half, Math.sin(a0) * radiusTop);
      const top1 = new Vector3(Math.cos(a1) * radiusTop, half, Math.sin(a1) * radiusTop);
      const n0 = new Vector3(Math.cos(a0), slope, Math.sin(a0)).normalize();
      const n1 = new Vector3(Math.cos(a1), slope, Math.sin(a1)).normalize();
      this.pushVertex(bottom0, this.transformNormal(n0), u0 * uvScale[0] + uvOffset[0], uvOffset[1], color);
      this.pushVertex(top0, this.transformNormal(n0), u0 * uvScale[0] + uvOffset[0], uvScale[1] + uvOffset[1], color);
      this.pushVertex(top1, this.transformNormal(n1), u1 * uvScale[0] + uvOffset[0], uvScale[1] + uvOffset[1], color);
      this.pushVertex(bottom0, this.transformNormal(n0), u0 * uvScale[0] + uvOffset[0], uvOffset[1], color);
      this.pushVertex(top1, this.transformNormal(n1), u1 * uvScale[0] + uvOffset[0], uvScale[1] + uvOffset[1], color);
      this.pushVertex(bottom1, this.transformNormal(n1), u1 * uvScale[0] + uvOffset[0], uvOffset[1], color);
    }

    if (options.openEnded) return this;
    const capTop = this.transformNormal(new Vector3(0, 1, 0));
    const capBottom = this.transformNormal(new Vector3(0, -1, 0));
    for (let i = 0; i < segments; i++) {
      const a0 = thetaStart + (i / segments) * thetaLength;
      const a1 = thetaStart + ((i + 1) / segments) * thetaLength;
      const top0 = new Vector3(Math.cos(a0) * radiusTop, half, Math.sin(a0) * radiusTop);
      const top1 = new Vector3(Math.cos(a1) * radiusTop, half, Math.sin(a1) * radiusTop);
      const bottom0 = new Vector3(Math.cos(a0) * radiusBottom, -half, Math.sin(a0) * radiusBottom);
      const bottom1 = new Vector3(Math.cos(a1) * radiusBottom, -half, Math.sin(a1) * radiusBottom);
      this.pushVertex(new Vector3(0, half, 0), capTop, 0.5, 0.5, color);
      this.pushVertex(top1, capTop, 0.5 + Math.cos(a1) * 0.5, 0.5 + Math.sin(a1) * 0.5, color);
      this.pushVertex(top0, capTop, 0.5 + Math.cos(a0) * 0.5, 0.5 + Math.sin(a0) * 0.5, color);
      this.pushVertex(new Vector3(0, -half, 0), capBottom, 0.5, 0.5, color);
      this.pushVertex(bottom0, capBottom, 0.5 + Math.cos(a0) * 0.5, 0.5 + Math.sin(a0) * 0.5, color);
      this.pushVertex(bottom1, capBottom, 0.5 + Math.cos(a1) * 0.5, 0.5 + Math.sin(a1) * 0.5, color);
    }
    return this;
  }

  parametricGrid(
    sampler: SurfaceSampler,
    uSegments: number,
    vSegments: number,
    options: ParametricOptions = {},
  ): this {
    const uCount = Math.max(1, Math.floor(uSegments));
    const vCount = Math.max(1, Math.floor(vSegments));
    const uvScale = options.uvScale ?? [1, 1];
    const uvOffset = options.uvOffset ?? [0, 0];
    const color = options.color ?? 0xffffff;
    const flipWinding = Boolean(options.flipWinding);
    const flipNormals = Boolean(options.flipNormals);
    const p00 = new Vector3();
    const p10 = new Vector3();
    const p11 = new Vector3();
    const p01 = new Vector3();
    const n00 = new Vector3();
    const n10 = new Vector3();
    const n11 = new Vector3();
    const n01 = new Vector3();

    for (let vIndex = 0; vIndex < vCount; vIndex++) {
      const v0 = vIndex / vCount;
      const v1 = (vIndex + 1) / vCount;
      for (let uIndex = 0; uIndex < uCount; uIndex++) {
        const u0 = uIndex / uCount;
        const u1 = (uIndex + 1) / uCount;
        sampler(u0, v0, p00);
        sampler(u1, v0, p10);
        sampler(u1, v1, p11);
        sampler(u0, v1, p01);
        this.sampleNormal(sampler, u0, v0, n00, flipNormals);
        this.sampleNormal(sampler, u1, v0, n10, flipNormals);
        this.sampleNormal(sampler, u1, v1, n11, flipNormals);
        this.sampleNormal(sampler, u0, v1, n01, flipNormals);
        const tri0 = flipWinding ? [p00, p11, p10] : [p00, p10, p11];
        const tri1 = flipWinding ? [p00, p01, p11] : [p00, p11, p01];
        const uv0 = [u0 * uvScale[0] + uvOffset[0], v0 * uvScale[1] + uvOffset[1]];
        const uv1 = [u1 * uvScale[0] + uvOffset[0], v0 * uvScale[1] + uvOffset[1]];
        const uv2 = [u1 * uvScale[0] + uvOffset[0], v1 * uvScale[1] + uvOffset[1]];
        const uv3 = [u0 * uvScale[0] + uvOffset[0], v1 * uvScale[1] + uvOffset[1]];
        const normal0 = n00;
        const normal1 = n10;
        const normal2 = n11;
        const normal3 = n01;
        this.pushVertex(tri0[0], this.transformNormal(normal0), uv0[0], uv0[1], this.resolveColor(color, u0, v0));
        this.pushVertex(tri0[1], this.transformNormal(normal2), uv2[0], uv2[1], this.resolveColor(color, u1, v1));
        this.pushVertex(tri0[2], this.transformNormal(normal1), uv1[0], uv1[1], this.resolveColor(color, u1, v0));
        this.pushVertex(tri1[0], this.transformNormal(normal0), uv0[0], uv0[1], this.resolveColor(color, u0, v0));
        this.pushVertex(tri1[1], this.transformNormal(normal3), uv3[0], uv3[1], this.resolveColor(color, u0, v1));
        this.pushVertex(tri1[2], this.transformNormal(normal2), uv2[0], uv2[1], this.resolveColor(color, u1, v1));
      }
    }
    return this;
  }

  curvedRibbon(points: readonly MeshPoint[], width: number, options: RibbonOptions = {}): this {
    if (points.length < 2) return this;
    const up = options.up ?? new Vector3(0, 1, 0);
    const color = options.color ?? GOLDEN;
    const uvScale = options.uvScale ?? [1, 1];
    const source = points.map(asVector);
    const path = options.closed ? [...source, source[0]] : source;
    const half = width * 0.5;

    for (let i = 0; i < path.length - 1; i++) {
      const previous = path[Math.max(0, i - 1)];
      const current = path[i];
      const next = path[i + 1];
      const tangent = next.clone().sub(previous).normalize();
      let side = new Vector3().crossVectors(tangent, up);
      if (side.lengthSq() < 1e-6) side.crossVectors(new Vector3(1, 0, 0), tangent);
      side.normalize();
      const normal = new Vector3().crossVectors(side, tangent).normalize();
      const p0 = current.clone().addScaledVector(side, -half);
      const p1 = current.clone().addScaledVector(side, half);
      const p2 = next.clone().addScaledVector(side, half);
      const p3 = next.clone().addScaledVector(side, -half);
      this.quad(p0, p1, p2, p3, { color, uvScale, flipNormal: normal.y < 0 });
    }
    return this;
  }

  extrudePolygon(points: readonly (Vector2 | readonly [number, number])[], depth: number, options: ExtrudeOptions = {}): this {
    if (points.length < 3) return this;
    let contour = points.map((point) => point instanceof Vector2 ? point.clone() : new Vector2(point[0], point[1]));
    if (polygonArea(contour) < 0) contour = contour.reverse();
    const bevel = options.bevel ?? 0;
    const z0 = options.centered ? -depth * 0.5 : 0;
    const z1 = z0 + depth;
    const color = options.color ?? 0xffffff;
    const uvScale = options.uvScale ?? [1, 1];
    const triangles = ShapeUtils.triangulateShape(contour, []);

    for (const triangle of triangles) {
      const front = [contour[triangle[0]], contour[triangle[1]], contour[triangle[2]]];
      for (const point of front) this.pushVertex(new Vector3(point.x, point.y, z1), this.transformNormal(new Vector3(0, 0, 1)), point.x * uvScale[0], point.y * uvScale[1], color);
      const back = [contour[triangle[2]], contour[triangle[1]], contour[triangle[0]]];
      for (const point of back) this.pushVertex(new Vector3(point.x, point.y, z0), this.transformNormal(new Vector3(0, 0, -1)), point.x * uvScale[0], point.y * uvScale[1], color);
    }

    for (let i = 0; i < contour.length; i++) {
      const p0 = contour[i];
      const p1 = contour[(i + 1) % contour.length];
      const edge = p1.clone().sub(p0).normalize();
      const normal = new Vector3(edge.y, -edge.x, 0).normalize();
      const inset = normal.clone().multiplyScalar(bevel);
      const a = new Vector3(p0.x + inset.x, p0.y + inset.y, z0);
      const b = new Vector3(p1.x + inset.x, p1.y + inset.y, z0);
      const c = new Vector3(p1.x + inset.x, p1.y + inset.y, z1);
      const d = new Vector3(p0.x + inset.x, p0.y + inset.y, z1);
      this.quad(a, b, c, d, { color, uvScale });
    }
    return this;
  }

  quad(p0: MeshPoint, p1: MeshPoint, p2: MeshPoint, p3: MeshPoint, options: QuadOptions = {}): this {
    const a = asVector(p0);
    const b = asVector(p1);
    const c = asVector(p2);
    const d = asVector(p3);
    const normal = new Vector3().crossVectors(b.clone().sub(a), c.clone().sub(a)).normalize();
    if (options.flipNormal) normal.negate();
    const n = this.transformNormal(normal);
    const color = options.color ?? 0xffffff;
    const uvScale = options.uvScale ?? [1, 1];
    const uvOffset = options.uvOffset ?? [0, 0];
    const vertices = [a, b, c, a, c, d];
    const uvs = [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]];
    for (let i = 0; i < vertices.length; i++) {
      this.pushVertex(vertices[i], n, uvs[i][0] * uvScale[0] + uvOffset[0], uvs[i][1] * uvScale[1] + uvOffset[1], color);
    }
    return this;
  }

  sphere(radius: number, widthSegments: number, heightSegments: number, options: ParametricOptions = {}): this {
    return this.parametricGrid((u, v, out) => {
      const phi = v * Math.PI;
      const theta = u * Math.PI * 2;
      out.set(
        radius * Math.cos(theta) * Math.sin(phi),
        radius * Math.cos(phi),
        radius * Math.sin(theta) * Math.sin(phi),
      );
    }, widthSegments, heightSegments, options);
  }

  toGeometry(): BufferGeometry {
    const geometry = new BufferGeometry();
    geometry.setAttribute("position", new BufferAttribute(new Float32Array(this.positions), 3));
    geometry.setAttribute("normal", new BufferAttribute(new Float32Array(this.normals), 3));
    geometry.setAttribute("uv", new BufferAttribute(new Float32Array(this.uvs), 2));
    geometry.setAttribute("color", new BufferAttribute(new Float32Array(this.colors), 3));
    geometry.computeBoundingBox();
    geometry.computeBoundingSphere();
    return geometry;
  }

  build(): BufferGeometry {
    return this.toGeometry();
  }

  private sampleNormal(
    sampler: SurfaceSampler,
    u: number,
    v: number,
    out: Vector3,
    flip: boolean,
  ): void {
    const epsilon = 0.002;
    const u0 = Math.max(0, u - epsilon);
    const u1 = Math.min(1, u + epsilon);
    const v0 = Math.max(0, v - epsilon);
    const v1 = Math.min(1, v + epsilon);
    const pU0 = new Vector3();
    const pU1 = new Vector3();
    const pV0 = new Vector3();
    const pV1 = new Vector3();
    sampler(u0, v, pU0);
    sampler(u1, v, pU1);
    sampler(u, v0, pV0);
    sampler(u, v1, pV1);
    out.crossVectors(pU1.sub(pU0), pV1.sub(pV0)).normalize();
    if (flip) out.negate();
  }

  private resolveColor(source: MeshColorSource, u: number, v: number): MeshColor {
    return typeof source === "function" ? source(u, v) : source;
  }

  private transformNormal(normal: Vector3): Vector3 {
    return this.normal.copy(normal).applyMatrix3(this.normalMatrix).normalize();
  }

  private pushVertex(
    position: Vector3,
    normal: Vector3,
    u: number,
    v: number,
    colorSource: MeshColorSource,
  ): void {
    this.point.copy(position).applyMatrix4(this.matrix);
    this.positions.push(this.point.x, this.point.y, this.point.z);
    this.normals.push(normal.x, normal.y, normal.z);
    this.uvs.push(u, v);
    const color = colorToLinear(this.resolveColor(colorSource, u, v));
    this.colors.push(color.r, color.g, color.b);
  }
}
