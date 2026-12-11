/**
 * [INPUT]: 依赖 shipBuilder 的三组船几何、mapChart 的投影与航线、props 的港市/牵星板、core/math 的 waveHeight。
 * [OUTPUT]: 提供 createWorldSystem，管理 1 艘旗舰、61 艘 InstancedMesh 舰船、航路、港城、牵星板与破浪尾迹。
 * [POS]: world/ 世界总装层，把船队、海图与叙事器物接入 core/types 的 WorldSystem 契约。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  DoubleSide,
  DynamicDrawUsage,
  Euler,
  Group,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshStandardMaterial,
  Points,
  PointsMaterial,
  Quaternion,
  Scene,
  SRGBColorSpace,
  Vector3,
} from "three/webgpu";
import type { ShipClass, ShipState, WorldSystem } from "../core/types";
import { mulberry32, waveHeight } from "../core/math";
import { buildMingShip, shipDimensions } from "./shipBuilder";
import { createMapChart } from "./mapChart";
import type { MapChart } from "./mapChart";
import { createAstrolabeGroup, createHarborGroup } from "./props";
import type { AstrolabeSystem } from "./props";

type EscortClass = Exclude<ShipClass, "treasure">;
type ClassMeshes = [InstancedMesh, InstancedMesh, InstancedMesh];

const ESCORT_COUNTS: Record<EscortClass, number> = {
  horse: 18,
  supply: 18,
  warship: 25,
};

const FOAM_PER_SHIP = 8;
const scratchEuler = new Euler(0, 0, 0, "YXZ");
const scratchQuaternion = new Quaternion();
const scratchPosition = new Vector3();
const scratchScale = new Vector3();

function createShipMaterials(): [MeshStandardMaterial, MeshStandardMaterial, MeshStandardMaterial] {
  const hull = new MeshStandardMaterial({
    color: 0xffffff,
    vertexColors: true,
    emissive: 0x240b06,
    emissiveIntensity: 0.35,
    roughness: 0.36,
    metalness: 0.3,
    side: DoubleSide,
  });
  hull.name = "ming-lacquer-gold-pbr";
  const sail = new MeshStandardMaterial({
    color: 0xffffff,
    vertexColors: true,
    emissive: 0x7c2c12,
    emissiveIntensity: 0.52,
    roughness: 0.68,
    metalness: 0.02,
    side: DoubleSide,
  });
  sail.name = "junk-hard-sail-bamboo-pbr";
  const glow = new MeshStandardMaterial({
    color: 0xffb75e,
    emissive: 0xff741c,
    emissiveIntensity: 3.1,
    roughness: 0.3,
    metalness: 0.08,
    vertexColors: true,
    side: DoubleSide,
    transparent: false,
    toneMapped: false,
  });
  glow.name = "palace-lanterns-emissive";
  glow.userData.bloom = true;
  return [hull, sail, glow];
}

function escortFormation(cls: EscortClass, index: number): { x: number; z: number; heading: number } {
  if (cls === "warship") {
    const column = index % 5;
    const row = Math.floor(index / 5);
    return {
      x: (column - 2) * 18.5,
      z: 12 - row * 13.5,
      heading: 0.015 + column * 0.008,
    };
  }
  if (cls === "horse") {
    const side = index % 2 === 0 ? -1 : 1;
    const rank = Math.floor(index / 2);
    return {
      x: side * (34 + rank * 3.6),
      z: 20 - rank * 12.5 + side * 3.5,
      heading: side * 0.035,
    };
  }
  const column = index % 6;
  const row = Math.floor(index / 6);
  return {
    x: (column - 2.5) * 18.2,
    z: -48 - row * 16,
    heading: -0.012 + (column - 2.5) * 0.006,
  };
}

function createFoamTexture(): CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 64;
  const context = canvas.getContext("2d");
  if (context) {
    const gradient = context.createRadialGradient(32, 32, 2, 32, 32, 31);
    gradient.addColorStop(0, "rgba(255,255,255,0.95)");
    gradient.addColorStop(0.35, "rgba(236,248,255,0.62)");
    gradient.addColorStop(1, "rgba(210,235,245,0)");
    context.fillStyle = gradient;
    context.fillRect(0, 0, 64, 64);
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

export function createWorldSystem(scene: Scene, seaGroup: Group): WorldSystem {
  const random = mulberry32(1405);
  const ships: ShipState[] = [];
  const flagshipState: ShipState = {
    index: 0,
    cls: "treasure",
    scale: 0.47,
    x: 0,
    z: 47,
    heading: 0,
    y: 0,
    pitch: 0,
    roll: 0,
    sailFill: 1,
    lantern: 1,
    vis: 1,
    seed: 1,
    matrix: new Matrix4(),
  };
  ships.push(flagshipState);

  const escortStates: Record<EscortClass, ShipState[]> = {
    horse: [],
    supply: [],
    warship: [],
  };
  const escortSlots = new Map<ShipState, number>();
  let shipIndex = 1;
  for (const cls of ["horse", "supply", "warship"] as const) {
    for (let i = 0; i < ESCORT_COUNTS[cls]; i++) {
      const formation = escortFormation(cls, i);
      const state: ShipState = {
        index: shipIndex,
        cls,
        scale: cls === "warship" ? 0.285 : cls === "horse" ? 0.3 : 0.305,
        x: formation.x + (random() - 0.5) * 2.2,
        z: formation.z + (random() - 0.5) * 2.6,
        heading: formation.heading + (random() - 0.5) * 0.025,
        y: 0,
        pitch: 0,
        roll: 0,
        sailFill: 0.96 + random() * 0.04,
        lantern: 0.88 + random() * 0.12,
        vis: 1,
        seed: random(),
        matrix: new Matrix4(),
      };
      escortSlots.set(state, i);
      escortStates[cls].push(state);
      ships.push(state);
      shipIndex++;
    }
  }

  const [hullMaterial, sailMaterial, glowMaterial] = createShipMaterials();
  const shipRoot = new Group();
  shipRoot.name = "ming-treasure-fleet";
  seaGroup.add(shipRoot);

  const flagshipNode = new Group();
  flagshipNode.name = "flagship-nine-masted-treasure-ship";
  const flagshipGeo = buildMingShip("treasure", true);
  const flagshipHull = new Mesh(flagshipGeo.hullGeo, hullMaterial);
  const flagshipSail = new Mesh(flagshipGeo.sailGeo, sailMaterial);
  const flagshipGlow = new Mesh(flagshipGeo.glowGeo, glowMaterial);
  flagshipHull.name = "flagship-hull";
  flagshipSail.name = "flagship-sails";
  flagshipGlow.name = "flagship-lanterns";
  flagshipGlow.userData.bloom = true;
  flagshipGlow.renderOrder = 9;
  flagshipNode.add(flagshipHull, flagshipSail, flagshipGlow);
  shipRoot.add(flagshipNode);

  const classMeshes: Record<EscortClass, ClassMeshes> = {
    horse: [] as unknown as ClassMeshes,
    supply: [] as unknown as ClassMeshes,
    warship: [] as unknown as ClassMeshes,
  };
  for (const cls of ["horse", "supply", "warship"] as const) {
    const geometry = buildMingShip(cls, false);
    const count = escortStates[cls].length;
    const hull = new InstancedMesh(geometry.hullGeo, hullMaterial, count);
    const sail = new InstancedMesh(geometry.sailGeo, sailMaterial, count);
    const glow = new InstancedMesh(geometry.glowGeo, glowMaterial, count);
    for (const mesh of [hull, sail, glow]) {
      mesh.name = `${cls}-${mesh === hull ? "hull" : mesh === sail ? "sail" : "lanterns"}`;
      mesh.instanceMatrix.setUsage(DynamicDrawUsage);
      mesh.frustumCulled = false;
      mesh.renderOrder = mesh === glow ? 9 : 0;
      mesh.userData.shipClass = cls;
      shipRoot.add(mesh);
    }
    glow.userData.bloom = true;
    classMeshes[cls] = [hull, sail, glow];
  }

  const foamGeometry = new BufferGeometry();
  const foamPositions = new Float32Array(ships.length * FOAM_PER_SHIP * 3);
  const foamColors = new Float32Array(ships.length * FOAM_PER_SHIP * 3);
  for (let i = 0; i < ships.length * FOAM_PER_SHIP; i++) {
    const tint = 0.74 + (i % 3) * 0.09;
    foamColors[i * 3] = tint;
    foamColors[i * 3 + 1] = tint + 0.03;
    foamColors[i * 3 + 2] = 1;
  }
  const foamPositionAttribute = new BufferAttribute(foamPositions, 3);
  foamPositionAttribute.setUsage(DynamicDrawUsage);
  foamGeometry.setAttribute("position", foamPositionAttribute);
  foamGeometry.setAttribute("color", new BufferAttribute(foamColors, 3));
  const foamMaterial = new PointsMaterial({
    size: 2.05,
    map: createFoamTexture(),
    vertexColors: true,
    transparent: true,
    opacity: 0.62,
    alphaTest: 0.01,
    depthWrite: false,
    blending: AdditiveBlending,
    sizeAttenuation: true,
  });
  const foam = new Points(foamGeometry, foamMaterial);
  foam.name = "fleet-bow-spray-and-wakes";
  foam.frustumCulled = false;
  foam.renderOrder = 4;
  seaGroup.add(foam);

  const mapChart: MapChart = createMapChart(seaGroup);
  const harborGroup = createHarborGroup(seaGroup);
  const astrolabe: AstrolabeSystem = createAstrolabeGroup(scene);

  const shipPoint = (ship: ShipState, lx: number, ly: number, lz: number, out = new Vector3()): Vector3 => {
    return out.set(lx, ly, lz).applyMatrix4(ship.matrix);
  };

  const updateFleet = (time: number, swell: number, chop: number, chartMode: number): void => {
    for (const ship of ships) {
      const dimensions = shipDimensions(ship.cls);
      const forwardX = Math.sin(ship.heading);
      const forwardZ = Math.cos(ship.heading);
      const rightX = Math.cos(ship.heading);
      const rightZ = -Math.sin(ship.heading);
      const halfLength = dimensions.length * ship.scale * 0.5;
      const halfBeam = dimensions.beam * ship.scale * 0.5;
      const bowHeight = waveHeight(ship.x + forwardX * halfLength, ship.z + forwardZ * halfLength, time, swell, chop);
      const sternHeight = waveHeight(ship.x - forwardX * halfLength, ship.z - forwardZ * halfLength, time, swell, chop);
      const starboardHeight = waveHeight(ship.x + rightX * halfBeam, ship.z + rightZ * halfBeam, time, swell, chop);
      const portHeight = waveHeight(ship.x - rightX * halfBeam, ship.z - rightZ * halfBeam, time, swell, chop);
      const centerHeight = waveHeight(ship.x, ship.z, time, swell, chop);
      const pitch = -Math.atan2(bowHeight - sternHeight, dimensions.length * ship.scale) * 0.72;
      const roll = Math.atan2(starboardHeight - portHeight, dimensions.beam * ship.scale) * 0.58;
      const heave = centerHeight - ship.scale * (0.78 + (1 - chartMode) * 0.06);
      ship.y = heave;
      ship.pitch = pitch;
      ship.roll = roll;
      scratchEuler.set(pitch, ship.heading, roll);
      scratchQuaternion.setFromEuler(scratchEuler);
      scratchPosition.set(ship.x, heave, ship.z);
      scratchScale.setScalar(ship.scale * Math.max(0.001, ship.vis));
      ship.matrix.compose(scratchPosition, scratchQuaternion, scratchScale);

      if (ship === flagshipState) {
        flagshipNode.position.copy(scratchPosition);
        flagshipNode.quaternion.copy(scratchQuaternion);
        flagshipNode.scale.copy(scratchScale);
      } else {
        const cls = ship.cls as EscortClass;
        const localIndex = escortSlots.get(ship) ?? 0;
        const meshes = classMeshes[cls];
        for (const mesh of meshes) mesh.setMatrixAt(localIndex, ship.matrix);
      }
    }
    for (const cls of ["horse", "supply", "warship"] as const) {
      for (const mesh of classMeshes[cls]) mesh.instanceMatrix.needsUpdate = true;
    }

    let foamCursor = 0;
    const writeFoam = (point: Vector3, baseHeight: number): void => {
      const offset = foamCursor * 3;
      foamPositions[offset] = point.x;
      foamPositions[offset + 1] = baseHeight + 0.11 + (foamCursor % 3) * 0.018;
      foamPositions[offset + 2] = point.z;
      foamCursor++;
    };
    for (const ship of ships) {
      const dimensions = shipDimensions(ship.cls);
      for (let i = 0; i < FOAM_PER_SHIP; i++) {
        let point: Vector3;
        if (i < 3) {
          const side = i - 1;
          point = shipPoint(ship, side * dimensions.beam * 0.13, 0.35, dimensions.length * 0.49);
        } else {
          const wake = i - 3;
          const back = dimensions.length * (0.53 + wake * 0.12);
          const spread = Math.sin(ship.seed * 17 + wake * 2.1) * dimensions.beam * (0.12 + wake * 0.035);
          point = shipPoint(ship, spread, 0.06, -back);
        }
        const base = waveHeight(point.x, point.z, time, swell, chop);
        writeFoam(point, base);
      }
    }
    foamPositionAttribute.needsUpdate = true;
  };

  const updateMap = (time: number, chartMode: number, routeProgress: number): void => {
    mapChart.update(time, chartMode, routeProgress);
  };

  const updateHarbor = (time: number, visibility: number): void => {
    const vis = Math.max(0, Math.min(1, visibility));
    harborGroup.visible = vis > 0.003;
    const malaccaGlow = harborGroup.userData.malaccaGlow as MeshStandardMaterial;
    const calicutGlow = harborGroup.userData.calicutGlow as MeshStandardMaterial;
    if (malaccaGlow) malaccaGlow.emissiveIntensity = vis * (2.6 + Math.sin(time * 1.8) * 0.45);
    if (calicutGlow) calicutGlow.emissiveIntensity = vis * (2.35 + Math.sin(time * 2.1 + 1.2) * 0.4);
  };

  const updateAstrolabe = (time: number, visibility: number, fingerCount: number): void => {
    astrolabe.update(time, visibility, fingerCount);
  };

  updateFleet(0, 1, 1, 0);
  return {
    ships,
    flagship: flagshipState,
    mapGroup: mapChart.group,
    harborGroup,
    astrolabeGroup: astrolabe.group,
    shipPoint,
    mapPoint: mapChart.point,
    updateFleet,
    updateMap,
    updateHarbor,
    updateAstrolabe,
  };
}
