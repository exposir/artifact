/**
 * [INPUT]: 依赖 MeshBuilder 的程序化面片能力、core/types 的 ShipClass 与 core/math 的 sat/smoothstep。
 * [OUTPUT]: 提供 buildMingShip，并返回船体、硬帆与自发光宫灯三组独立 BufferGeometry。
 * [POS]: world/ 明代船队几何单源，fleet 以旗舰高模与四类 InstancedMesh 组织 62 艘船。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */
import {
  BufferGeometry,
  Euler,
  Matrix4,
  Quaternion,
  Vector3,
} from "three/webgpu";
import type { ShipClass } from "../core/types";
import { sat, smoothstep } from "../core/math";
import { MeshBuilder } from "./meshBuilder";
import type { MeshColor, MeshPoint } from "./meshBuilder";

export interface MingShipGeometry {
  hullGeo: BufferGeometry;
  sailGeo: BufferGeometry;
  glowGeo: BufferGeometry;
}

export interface ShipSpec {
  length: number;
  beam: number;
  depth: number;
  mastCount: number;
  mastHeight: number;
  castleTiers: number;
  sailWidth: number;
  lanternScale: number;
}

const SPECS: Record<ShipClass, ShipSpec> = {
  treasure: {
    length: 64,
    beam: 17.5,
    depth: 5.2,
    mastCount: 9,
    mastHeight: 27,
    castleTiers: 3,
    sailWidth: 12.4,
    lanternScale: 1,
  },
  horse: {
    length: 46,
    beam: 12.2,
    depth: 4.1,
    mastCount: 6,
    mastHeight: 19.5,
    castleTiers: 2,
    sailWidth: 9.2,
    lanternScale: 0.82,
  },
  supply: {
    length: 42,
    beam: 13.3,
    depth: 4,
    mastCount: 5,
    mastHeight: 18,
    castleTiers: 1,
    sailWidth: 9.8,
    lanternScale: 0.78,
  },
  warship: {
    length: 38,
    beam: 10.5,
    depth: 3.5,
    mastCount: 4,
    mastHeight: 17,
    castleTiers: 1,
    sailWidth: 8,
    lanternScale: 0.7,
  },
};

const RED_LACQUER = 0x6f1d18;
const DEEP_RED = 0x451411;
const GOLD = 0xca9844;
const PALE_GOLD = 0xe1bd6a;
const SAIL_RED = 0xa53a23;
const SAIL_AMBER = 0xd18a3a;
const BATTEN = 0x6b421f;
const DARK_WOOD = 0x3d2419;
const ROPE = 0x8d744c;
const VERMILION = 0xc73720;
const LANTERN = 0xff9d3d;
const Y_AXIS = new Vector3(0, 1, 0);
const scratchMatrix = new Matrix4();
const scratchQuaternion = new Quaternion();
const scratchPosition = new Vector3();
const scratchScale = new Vector3();

function addRod(
  builder: MeshBuilder,
  a: MeshPoint,
  b: MeshPoint,
  radius: number,
  color: MeshColor,
  segments = 6,
): void {
  const start = a instanceof Vector3 ? a : new Vector3(a[0], a[1], a[2]);
  const end = b instanceof Vector3 ? b : new Vector3(b[0], b[1], b[2]);
  const direction = end.clone().sub(start);
  const length = direction.length();
  if (length < 1e-5) return;
  direction.normalize();
  scratchQuaternion.setFromUnitVectors(Y_AXIS, direction);
  scratchPosition.copy(start).add(end).multiplyScalar(0.5);
  scratchScale.set(1, 1, 1);
  scratchMatrix.compose(scratchPosition, scratchQuaternion, scratchScale);
  builder.withMatrix(scratchMatrix, () => {
    builder.cylinder(radius, radius, length, segments, { color });
  });
}

function addBox(
  builder: MeshBuilder,
  x: number,
  y: number,
  z: number,
  width: number,
  height: number,
  depth: number,
  color: MeshColor,
  rotationY = 0,
): void {
  scratchPosition.set(x, y, z);
  scratchQuaternion.setFromEuler(new Euler(0, rotationY, 0));
  scratchScale.set(1, 1, 1);
  scratchMatrix.compose(scratchPosition, scratchQuaternion, scratchScale);
  builder.withMatrix(scratchMatrix, () => {
    builder.box(width, height, depth, { color });
  });
}

function addRailing(
  builder: MeshBuilder,
  z: number,
  width: number,
  depth: number,
  y: number,
  color: MeshColor,
  detailed: boolean,
): void {
  const countX = Math.max(2, Math.floor(width / 1.7));
  const countZ = Math.max(2, Math.floor(depth / 1.7));
  const x0 = -width * 0.5;
  const x1 = width * 0.5;
  const z0 = z - depth * 0.5;
  const z1 = z + depth * 0.5;
  for (let i = 0; i <= countX; i++) {
    const px = x0 + (width * i) / countX;
    addRod(builder, [px, y, z0], [px, y + 0.78, z0], 0.055, color, 5);
    addRod(builder, [px, y, z1], [px, y + 0.78, z1], 0.055, color, 5);
  }
  for (let i = 0; i <= countZ; i++) {
    const pz = z0 + (depth * i) / countZ;
    addRod(builder, [x0, y, pz], [x0, y + 0.78, pz], 0.055, color, 5);
    addRod(builder, [x1, y, pz], [x1, y + 0.78, pz], 0.055, color, 5);
  }
  addRod(builder, [x0, y + 0.76, z0], [x1, y + 0.76, z0], 0.065, color, 6);
  addRod(builder, [x0, y + 0.76, z1], [x1, y + 0.76, z1], 0.065, color, 6);
  addRod(builder, [x0, y + 0.76, z0], [x0, y + 0.76, z1], 0.065, color, 6);
  addRod(builder, [x1, y + 0.76, z0], [x1, y + 0.76, z1], 0.065, color, 6);
  if (!detailed) return;
  addRod(builder, [x0, y + 0.35, z0], [x1, y + 0.35, z0], 0.035, color, 5);
  addRod(builder, [x0, y + 0.35, z1], [x1, y + 0.35, z1], 0.035, color, 5);
}

function addLantern(
  glow: MeshBuilder,
  x: number,
  y: number,
  z: number,
  scale: number,
  detailed: boolean,
): void {
  scratchPosition.set(x, y, z);
  scratchQuaternion.identity();
  scratchScale.set(scale, scale * 1.22, scale);
  scratchMatrix.compose(scratchPosition, scratchQuaternion, scratchScale);
  glow.withMatrix(scratchMatrix, () => {
    glow.sphere(1, detailed ? 10 : 6, detailed ? 7 : 4, { color: LANTERN });
  });
}

function hullWidth(spec: ShipSpec, t: number): number {
  return spec.beam * (0.13 + 0.37 * Math.pow(Math.sin(Math.PI * sat(t)), 0.55));
}

function hullDeckY(spec: ShipSpec, t: number): number {
  const bow = smoothstep(0.72, 1, t);
  const stern = 1 - smoothstep(0, 0.22, t);
  return spec.depth * (1 + 0.1 * Math.sin(Math.PI * t) + 0.58 * bow + 0.34 * stern);
}

function hullColor(u: number): MeshColor {
  const across = Math.abs(u - 0.5) * 2;
  if (across > 0.91) return PALE_GOLD;
  if (across > 0.84) return GOLD;
  if (across > 0.62 && across < 0.67) return 0x8e2d1c;
  if (across < 0.12) return 0x32100d;
  return RED_LACQUER;
}

function buildHull(hull: MeshBuilder, spec: ShipSpec, segments: number): void {
  hull.parametricGrid((u, v, out) => {
    const t = v;
    const across = (u - 0.5) * 2;
    const side = Math.abs(across);
    const width = hullWidth(spec, t);
    const deck = hullDeckY(spec, t);
    const rocker = spec.depth * 0.18 * Math.pow((t - 0.5) * 2, 4);
    const y = rocker + spec.depth * Math.pow(side, 1.55) + (deck - spec.depth) * Math.pow(side, 5);
    out.set(across * width, y, (t - 0.5) * spec.length);
  }, segments, Math.max(12, segments), { color: (u) => hullColor(u), uvScale: [1, 1.4] });

  hull.parametricGrid((u, v, out) => {
    const t = u;
    const across = (v - 0.5) * 2;
    out.set(across * hullWidth(spec, t) * 0.93, hullDeckY(spec, t) - 0.05, (t - 0.5) * spec.length);
  }, Math.max(12, segments), 8, { color: 0x542319, uvScale: [2, 1] });

  const sides = [-1, 1];
  for (const sign of sides) {
    const points: Vector3[] = [];
    for (let i = 0; i <= 14; i++) {
      const t = 0.035 + (i / 14) * 0.93;
      points.push(new Vector3(sign * hullWidth(spec, t) * 0.985, hullDeckY(spec, t) - 0.08, (t - 0.5) * spec.length));
    }
    for (let i = 0; i < points.length - 1; i++) {
      addRod(hull, points[i], points[i + 1], 0.115, PALE_GOLD, 6);
    }
    const wale = points.map((point) => new Vector3(point.x * 1.01, point.y - 0.58, point.z));
    for (let i = 0; i < wale.length - 1; i++) {
      addRod(hull, wale[i], wale[i + 1], 0.07, GOLD, 5);
    }
  }

  addBox(hull, 0, spec.depth * 0.64, -spec.length * 0.492, spec.beam * 0.34, spec.depth * 1.02, 0.42, DEEP_RED);
  addBox(hull, 0, hullDeckY(spec, 0.09) + 0.16, -spec.length * 0.42, spec.beam * 0.55, 0.24, 3.1, DARK_WOOD);
  addBox(hull, 0, hullDeckY(spec, 0.86) + 0.2, spec.length * 0.39, spec.beam * 0.35, 0.28, 2.4, DARK_WOOD);
}

function buildBow(hull: MeshBuilder, sail: MeshBuilder, glow: MeshBuilder, spec: ShipSpec, detailed: boolean): void {
  const bowZ = spec.length * 0.43;
  const bowY = hullDeckY(spec, 0.9);
  const stemPoints = [
    new Vector3(0, spec.depth * 0.18, bowZ - 0.5),
    new Vector3(0, spec.depth * 0.62, bowZ + 0.4),
    new Vector3(0, bowY - 0.55, bowZ + 1.15),
    new Vector3(0, bowY + 0.45, bowZ + 2.15),
  ];
  for (let i = 0; i < stemPoints.length - 1; i++) {
    addRod(hull, stemPoints[i], stemPoints[i + 1], 0.22 - i * 0.025, RED_LACQUER, 8);
  }
  addRod(hull, stemPoints[3], new Vector3(0, bowY + 0.8, bowZ + 2.75), 0.1, GOLD, 7);

  for (const sign of [-1, 1]) {
    const x = sign * hullWidth(spec, 0.86) * 1.005;
    const y = hullDeckY(spec, 0.86) - 0.85;
    const z = spec.length * 0.34;
    scratchPosition.set(x, y, z);
    scratchQuaternion.setFromUnitVectors(Y_AXIS, new Vector3(sign, 0, 0));
    scratchScale.set(1, 1, 1);
    scratchMatrix.compose(scratchPosition, scratchQuaternion, scratchScale);
    hull.withMatrix(scratchMatrix, () => {
      hull.cylinder(0.64, 0.64, 0.15, 16, { color: 0xf1d18a });
      hull.cylinder(0.46, 0.46, 0.17, 16, { color: 0x172425 });
      hull.cylinder(0.25, 0.25, 0.19, 12, { color: PALE_GOLD });
    });
    const plume = [
      new Vector3(x, bowY - 0.2, bowZ - 1.4),
      new Vector3(x * 1.05, bowY + 0.2, bowZ - 0.2),
      new Vector3(x * 1.02, bowY + 0.78, bowZ + 1.3),
    ];
    sail.curvedRibbon(plume, 0.3, { color: VERMILION, up: new Vector3(0, 0, 1) });
  }

  if (!detailed) return;
  const bannerX = spec.beam * 0.25;
  for (const sign of [-1, 1]) {
    sail.parametricGrid((u, v, out) => {
      const width = 1.5 + v * 0.5;
      out.set(sign * (bannerX + u * width), bowY + 1.2 + v * 3.1, bowZ + 0.7 + Math.sin(u * Math.PI) * 0.28);
    }, 5, 8, { color: (u, v) => (v > 0.86 ? GOLD : VERMILION) });
  }
  addLantern(glow, 0, bowY + 1.05, bowZ + 1.8, 0.2 * spec.lanternScale, true);
}

function buildRoof(hull: MeshBuilder, glow: MeshBuilder, z: number, width: number, depth: number, y: number, detailed: boolean): void {
  const ridgeHeight = detailed ? 1.15 : 0.82;
  const eaveY = y + 0.08;
  const ridgeZ0 = z - depth * 0.28;
  const ridgeZ1 = z + depth * 0.28;
  const halfW = width * 0.57;
  const halfD = depth * 0.57;
  const ridge = y + ridgeHeight;
  for (const sign of [-1, 1]) {
    hull.quad(
      new Vector3(sign * halfW, eaveY, z - halfD),
      new Vector3(sign * halfW, eaveY, z + halfD),
      new Vector3(0, ridge, ridgeZ1),
      new Vector3(0, ridge, ridgeZ0),
      { color: GOLD, flipNormal: sign < 0 },
    );
  }
  hull.quad(
    new Vector3(-halfW, eaveY, z + halfD),
    new Vector3(halfW, eaveY, z + halfD),
    new Vector3(0, ridge, ridgeZ1),
    new Vector3(0, ridge, ridgeZ1),
    { color: PALE_GOLD },
  );
  hull.quad(
    new Vector3(halfW, eaveY, z - halfD),
    new Vector3(-halfW, eaveY, z - halfD),
    new Vector3(0, ridge, ridgeZ0),
    new Vector3(0, ridge, ridgeZ0),
    { color: GOLD },
  );
  addRod(hull, [0, ridge, ridgeZ0 - 0.1], [0, ridge, ridgeZ1 + 0.1], 0.075, PALE_GOLD, 7);
  const eaves = [
    [new Vector3(-halfW, eaveY, z - halfD), new Vector3(-halfW, eaveY + 0.25, z - halfD - 0.45)],
    [new Vector3(halfW, eaveY, z - halfD), new Vector3(halfW, eaveY + 0.25, z - halfD - 0.45)],
    [new Vector3(-halfW, eaveY, z + halfD), new Vector3(-halfW, eaveY + 0.25, z + halfD + 0.45)],
    [new Vector3(halfW, eaveY, z + halfD), new Vector3(halfW, eaveY + 0.25, z + halfD + 0.45)],
  ];
  for (const [corner, tip] of eaves) addRod(hull, corner, tip, 0.075, PALE_GOLD, 6);
  if (!detailed) return;
  addLantern(glow, -halfW * 0.92, eaveY - 0.32, z + halfD * 0.8, 0.15, true);
  addLantern(glow, halfW * 0.92, eaveY - 0.32, z + halfD * 0.8, 0.15, true);
}

function buildSternCastle(
  hull: MeshBuilder,
  glow: MeshBuilder,
  spec: ShipSpec,
  detailed: boolean,
): void {
  let baseY = hullDeckY(spec, 0.17) - 0.08;
  const tiers = Math.max(1, spec.castleTiers);
  for (let tier = 0; tier < tiers; tier++) {
    const width = spec.beam * (0.72 - tier * 0.13);
    const depth = spec.length * (0.19 - tier * 0.028);
    const height = spec.depth * (0.32 - tier * 0.025);
    const z = -spec.length * (0.315 + tier * 0.018);
    addBox(hull, 0, baseY + height * 0.5, z, width, height, depth, tier % 2 === 0 ? RED_LACQUER : DEEP_RED);
    addBox(hull, 0, baseY + height + 0.08, z, width * 1.08, 0.14, depth * 1.07, GOLD);
    addRailing(hull, z, width * 0.91, depth * 0.86, baseY + height + 0.16, PALE_GOLD, detailed);
    const lanternY = baseY + height + 0.64;
    const lanternStep = Math.max(2, Math.floor(width / 2.3));
    for (let i = 0; i <= lanternStep; i++) {
      const x = -width * 0.43 + (width * 0.86 * i) / lanternStep;
      addLantern(glow, x, lanternY, z + depth * 0.5, 0.15 * spec.lanternScale, detailed);
    }
    if (tier === tiers - 1 || detailed) buildRoof(hull, glow, z, width, depth, baseY + height + 0.2, detailed);
    if (detailed && tier < 2) {
      for (let i = -1; i <= 1; i++) {
        addBox(hull, i * width * 0.27, baseY + height * 0.55, z + depth * 0.505, width * 0.14, height * 0.52, 0.08, 0x8e6a35);
      }
    }
    baseY += height + 0.22;
  }

  if (detailed) {
    // Admiral Zheng He in Ming crimson court robe & quarterdeck officers/sailors for heroic human scale
    const deckY = hullDeckY(spec, 0.36);
    const crewSpecs: Array<[number, number, number, number]> = [
      [0, deckY + 1.1, -spec.length * 0.14, 0xb82e1c],
      [-1.8, deckY + 1.05, -spec.length * 0.16, 0x26384d],
      [1.9, deckY + 1.05, -spec.length * 0.16, 0x26384d],
      [-3.2, hullDeckY(spec, 0.56) + 0.9, spec.length * 0.08, 0x2a333f],
      [3.1, hullDeckY(spec, 0.62) + 0.9, spec.length * 0.16, 0x2a333f],
      [-2.1, hullDeckY(spec, 0.72) + 0.9, spec.length * 0.28, 0x2a333f],
      [1.6, hullDeckY(spec, 0.78) + 0.9, spec.length * 0.34, 0x2a333f],
    ];
    for (const [cx, cy, cz, robeCol] of crewSpecs) {
      addBox(hull, cx, cy, cz, 0.65, 1.65, 0.52, robeCol);
      addBox(hull, cx, cy + 1.05, cz, 0.44, 0.44, 0.44, 0xd8b896);
    }
    const sternZ = -spec.length * 0.495;
    const sternY = hullDeckY(spec, 0.08);
    for (const sign of [-1, 1]) {
      addRod(hull, [sign * spec.beam * 0.28, sternY - 1.1, sternZ], [sign * spec.beam * 0.34, sternY + 1.2, sternZ - 0.6], 0.08, PALE_GOLD, 6);
      addLantern(glow, sign * spec.beam * 0.35, sternY + 0.46, sternZ - 0.5, 0.18, true);
    }
  }
}

function buildSail(
  sail: MeshBuilder,
  mastX: number,
  mastZ: number,
  width: number,
  bottom: number,
  top: number,
  detailed: boolean,
): void {
  const columns = detailed ? 12 : 6;
  const rows = detailed ? 8 : 4;
  const cloth = (u: number, v: number, out: Vector3): void => {
    const taper = 1 - 0.09 * Math.abs(v - 0.5) * 2;
    const billow = Math.sin(Math.PI * u) * Math.sin(Math.PI * v) * width * 0.12;
    out.set(
      mastX + (u - 0.5) * width * taper,
      bottom + (top - bottom) * v,
      mastZ + billow - 0.16 - v * 0.8,
    );
  };
  sail.parametricGrid(cloth, columns, rows, {
    color: (_u, v) => {
      const k = 0.18 + 0.52 * Math.sin(Math.PI * v);
      const r = Math.round(0x8c + (0xd8 - 0x8c) * k);
      const g = Math.round(0x26 + (0x7e - 0x26) * k);
      const b = Math.round(0x16 + (0x36 - 0x16) * k);
      return (r << 16) | (g << 8) | b;
    },
    uvScale: [2, 3],
  });
  const battens = detailed ? 7 : 4;
  for (let row = 0; row <= battens; row++) {
    const v = 0.07 + (row / battens) * 0.86;
    const points: Vector3[] = [];
    for (let i = 0; i <= 4; i++) {
      const point = new Vector3();
      cloth(i / 4, v, point);
      points.push(point);
    }
    for (let i = 0; i < points.length - 1; i++) {
      addRod(sail, points[i], points[i + 1], detailed ? 0.065 : 0.075, row % 2 === 0 ? BATTEN : SAIL_AMBER, 5);
    }
  }
  addRod(sail, [mastX - width * 0.55, top, mastZ - 0.6], [mastX + width * 0.55, top, mastZ - 0.6], 0.08, BATTEN, 6);
  addRod(sail, [mastX - width * 0.52, bottom, mastZ - 0.8], [mastX + width * 0.52, bottom, mastZ - 0.8], 0.07, BATTEN, 6);
}

function buildBanner(
  sail: MeshBuilder,
  hull: MeshBuilder,
  x: number,
  y: number,
  z: number,
  length: number,
  detailed: boolean,
): void {
  const penLen = Math.min(length * 0.48, 4.8);
  const penH = Math.min(penLen * 0.28, 1.25);
  addRod(hull, [x, y - 0.8, z], [x, y + 1.6, z], 0.045, DARK_WOOD, 5);
  sail.parametricGrid((u, v, out) => {
    const taper = 1 - u * 0.82;
    const flutter = Math.sin(u * Math.PI * 2.1) * 0.38 * u;
    out.set(
      x + flutter,
      y + 1.5 - v * penH * taper - u * 0.35,
      z - u * penLen,
    );
  }, detailed ? 8 : 4, 2, {
    color: () => VERMILION,
  });
}

function buildMasts(
  hull: MeshBuilder,
  sail: MeshBuilder,
  glow: MeshBuilder,
  spec: ShipSpec,
  detailed: boolean,
): void {
  const count = spec.mastCount;
  const points: Vector3[] = [];
  for (let i = 0; i < count; i++) {
    const t = 0.08 + (i / (count - 1)) * 0.77;
    const bell = Math.pow(Math.sin(Math.PI * sat((t + 0.04) / 0.9)), 0.65);
    const mastX = (i % 2 === 0 ? 1 : -1) * spec.beam * (i === 0 ? 0.03 : 0.055);
    const z = (t - 0.5) * spec.length + (i === count - 1 ? 0.8 : 0);
    const base = hullDeckY(spec, t) - 0.1;
    const height = spec.mastHeight * (0.58 + 0.42 * bell);
    const top = new Vector3(mastX, base + height, z);
    addRod(hull, [mastX, base, z], top, 0.16 + bell * 0.1, DARK_WOOD, detailed ? 8 : 5);
    points.push(top);

    const sailBottom = base + spec.depth * 0.52;
    const sailTop = base + height * 0.86;
    const width = spec.sailWidth * (0.58 + 0.42 * bell);
    buildSail(sail, mastX, z, width, sailBottom, sailTop, detailed);
    if (detailed || i === count - 1) {
      addRod(hull, [mastX - width * 0.55, sailTop + 0.35, z - 0.2], [mastX + width * 0.55, sailTop + 0.35, z - 0.2], 0.055, DARK_WOOD, 6);
    }
    if (detailed) {
      addLantern(glow, mastX, top.y - 0.12, z, 0.12, true);
      addLantern(glow, mastX, sailBottom + 0.4, z - 0.8, 0.1, true);
    }
  }

  for (let i = 0; i < points.length - 1; i++) {
    addRod(hull, points[i], points[i + 1], 0.022, ROPE, 4);
    addRod(hull, points[i], [points[i].x - spec.beam * 0.36, hullDeckY(spec, 0.2 + i * 0.06) + 0.4, points[i].z - spec.length * 0.1], 0.018, ROPE, 4);
    addRod(hull, points[i], [points[i].x + spec.beam * 0.36, hullDeckY(spec, 0.2 + i * 0.06) + 0.4, points[i].z - spec.length * 0.1], 0.018, ROPE, 4);
  }
  addRod(hull, points[points.length - 1], [0, hullDeckY(spec, 0.92) + 0.35, spec.length * 0.44], 0.026, ROPE, 4);
  addRod(hull, points[0], [0, hullDeckY(spec, 0.08) + 0.45, -spec.length * 0.43], 0.026, ROPE, 4);

  const tallest = points.reduce((best, point) => (point.y > best.y ? point : best), points[0]);
  buildBanner(sail, hull, tallest.x, tallest.y - 0.2, tallest.z, spec.length * 0.27, detailed);
  if (detailed) buildBanner(sail, hull, 0, hullDeckY(spec, 0.08) + 3.2, -spec.length * 0.44, spec.length * 0.24, true);
}

function buildDeckDetails(hull: MeshBuilder, spec: ShipSpec, detailed: boolean): void {
  if (!detailed) return;
  for (let i = -2; i <= 2; i++) {
    addBox(hull, i * spec.beam * 0.11, hullDeckY(spec, 0.52) + 0.16, spec.length * 0.06, 0.75, 0.35, 2.4, DARK_WOOD);
  }
  for (let i = 0; i < 5; i++) {
    addBox(hull, (i - 2) * 1.1, hullDeckY(spec, 0.28) + 0.52, -spec.length * 0.1 + (i % 2) * 1.2, 0.78, 0.62, 0.82, 0x7f5c30);
  }
  addRod(hull, [-spec.beam * 0.2, hullDeckY(spec, 0.48) + 0.2, -spec.length * 0.02], [spec.beam * 0.2, hullDeckY(spec, 0.48) + 0.2, -spec.length * 0.02], 0.09, PALE_GOLD, 6);
}

/**
 * 构建明代福船几何。三类材质边界由三张独立 geometry 冻结，
 * fleet 可分别赋予漆木、硬帆与自发光材质。
 */
export function buildMingShip(cls: ShipClass, highDetail: boolean): MingShipGeometry {
  const spec = SPECS[cls];
  const hull = new MeshBuilder();
  const sail = new MeshBuilder();
  const glow = new MeshBuilder();
  const segments = highDetail ? 40 : 18;

  buildHull(hull, spec, segments);
  buildBow(hull, sail, glow, spec, highDetail);
  buildSternCastle(hull, glow, spec, highDetail);
  buildMasts(hull, sail, glow, spec, highDetail);
  buildDeckDetails(hull, spec, highDetail);

  const hullGeo = hull.toGeometry();
  const sailGeo = sail.toGeometry();
  const glowGeo = glow.toGeometry();
  hullGeo.name = `${cls}-hull`;
  sailGeo.name = `${cls}-sails`;
  glowGeo.name = `${cls}-lanterns`;
  hullGeo.userData.part = "hull";
  sailGeo.userData.part = "sail";
  glowGeo.userData.part = "glow";
  return { hullGeo, sailGeo, glowGeo };
}

export function shipDimensions(cls: ShipClass): Readonly<ShipSpec> {
  return SPECS[cls];
}
