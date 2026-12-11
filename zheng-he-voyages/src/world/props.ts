/**
 * [INPUT]: 依赖 MeshBuilder、mapPoint、core/math 的 mulberry32 与 three/webgpu 的材质、Line、Sprite 与 CanvasTexture。
 * [OUTPUT]: 提供 createHarborGroup 港市剪影群与 createAstrolabeGroup 牵星板交互系统。
 * [POS]: world/ 近景叙事器物层，港灯承接海图航路，牵星板承接手指交互与北极星高度。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Group,
  Line,
  LineBasicMaterial,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Quaternion,
  Scene,
  Sprite,
  SpriteMaterial,
  SRGBColorSpace,
  Vector3,
} from "three/webgpu";
import { mulberry32 } from "../core/math";
import { MeshBuilder } from "./meshBuilder";
import { mapPoint } from "./mapChart";

export interface AstrolabeSystem {
  group: Group;
  update(time: number, visibility: number, fingerCount: number): void;
}

const HARBOR_LIGHT_COUNT = 54;
const WARM_LIGHT = 0xffa43e;
const GOLD = 0xc9953f;
const EBONY = 0x120e0b;
const IDENTITY = new Quaternion();

function place(
  builder: MeshBuilder,
  x: number,
  y: number,
  z: number,
  build: () => void,
  scale = 1,
): void {
  const matrix = new Matrix4().compose(
    new Vector3(x, y, z),
    IDENTITY,
    new Vector3(scale, scale, scale),
  );
  builder.withMatrix(matrix, build);
}

function addBoxAt(
  builder: MeshBuilder,
  x: number,
  y: number,
  z: number,
  width: number,
  height: number,
  depth: number,
  color: number,
): void {
  place(builder, x, y, z, () => builder.box(width, height, depth, { color }));
}

function addCylinderAt(
  builder: MeshBuilder,
  x: number,
  y: number,
  z: number,
  radiusTop: number,
  radiusBottom: number,
  height: number,
  color: number,
): void {
  place(builder, x, y, z, () => builder.cylinder(radiusTop, radiusBottom, height, 8, { color }));
}

function addSphereAt(
  builder: MeshBuilder,
  x: number,
  y: number,
  z: number,
  radius: number,
  color: number,
  widthSegments = 7,
  heightSegments = 5,
): void {
  place(builder, x, y, z, () => builder.sphere(radius, widthSegments, heightSegments, { color }));
}

function addPyramidRoof(
  builder: MeshBuilder,
  x: number,
  y: number,
  z: number,
  width: number,
  depth: number,
  height: number,
  color: number,
): void {
  const hx = width * 0.5;
  const hz = depth * 0.5;
  const apex = new Vector3(x, y + height, z);
  const corners = [
    new Vector3(x + hx, y, z - hz),
    new Vector3(x - hx, y, z - hz),
    new Vector3(x - hx, y, z + hz),
    new Vector3(x + hx, y, z + hz),
  ];
  for (let i = 0; i < 4; i++) {
    builder.quad(corners[i], corners[(i + 1) % 4], apex, apex, { color });
  }
  for (const corner of corners) {
    const dx = Math.sign(corner.x - x) * hx * 0.08;
    const dz = Math.sign(corner.z - z) * hz * 0.08;
    builder.curvedRibbon([
      new Vector3(corner.x - dx, corner.y, corner.z - dz),
      new Vector3(corner.x + dx, corner.y + 0.2, corner.z + dz),
    ], 0.055, { color: GOLD });
  }
}

function createGlowMaterial(): MeshStandardMaterial {
  return new MeshStandardMaterial({
    color: 0xffbf68,
    emissive: 0xff741c,
    emissiveIntensity: 2.8,
    roughness: 0.32,
    metalness: 0.08,
    transparent: true,
    opacity: 1,
  });
}

function addPagoda(stone: MeshBuilder, glow: MeshBuilder, x: number, z: number, scale: number): void {
  for (let tier = 0; tier < 4; tier++) {
    const y = 1.05 + tier * 1.48 * scale;
    const width = (5.8 - tier * 0.82) * scale;
    addBoxAt(stone, x, y + 0.48 * scale, z, width, 0.98 * scale, width * 0.76, tier % 2 ? 0x7d4631 : 0x9b6540);
    addBoxAt(stone, x, y + 1.02 * scale, z, width * 1.25, 0.12 * scale, width * 0.96, GOLD);
    addPyramidRoof(stone, x, y + 0.98 * scale, z, width * 1.42, width * 1.16, 0.5 * scale, 0x41201d);
    for (const side of [-1, 0, 1]) {
      addSphereAt(glow, x + side * width * 0.42, y + 0.45 * scale, z + width * 0.36, 0.075 * scale, WARM_LIGHT, 6, 4);
    }
  }
}

function createPort(
  lon: number,
  lat: number,
  scale: number,
  seed: number,
  mosque: boolean,
): { group: Group; glowMaterial: MeshStandardMaterial } {
  const group = new Group();
  group.position.copy(mapPoint(lon, lat));
  group.position.y += 0.15;
  group.scale.setScalar(scale);
  const random = mulberry32(seed);
  const stone = new MeshBuilder();
  const glow = new MeshBuilder();
  const rooftops = [0x4d211b, 0x5e2b20, 0x713923, 0x39201c, 0x8d5c34];

  addBoxAt(stone, 0, 0.28, 0, 31, 0.55, 10.5, 0x6e5940);
  addBoxAt(stone, 0, 0.66, 4.65, 30.5, 0.32, 1.8, 0x8c744e);

  for (let i = 0; i < 26; i++) {
    const row = i % 3;
    const x = (random() - 0.5) * 27;
    const z = -4.3 + row * 2.55 + (random() - 0.5) * 1.05;
    const width = 1.15 + random() * 2.05;
    const depth = 1.1 + random() * 1.55;
    const height = 1 + random() * 3.2;
    if (Math.abs(x) < 4.2 && row === 1) continue;
    addBoxAt(stone, x, 0.72 + height * 0.5, z, width, height, depth, row === 1 ? 0xb18c61 : 0x8e6a4d);
    addBoxAt(stone, x, 0.8 + height, z, width * 1.18, 0.18, depth * 1.18, 0xcfb784);
    addPyramidRoof(stone, x, 1.25 + height, z, width * 1.3, depth * 1.3, 0.38 + random() * 0.36, rooftops[(i + row) % rooftops.length]);
    if (i % 2 === 0) {
      addSphereAt(glow, x + (random() - 0.5) * width * 0.5, 1.45 + height * 0.55, z + depth * 0.52, 0.075 + random() * 0.035, WARM_LIGHT, 6, 4);
    }
  }

  for (let pier = -2; pier <= 2; pier++) {
    const x = pier * 5.4;
    addBoxAt(stone, x, 0.42, 4.8, 0.42, 0.3, 7.2, 0x4c3423);
    for (let post = 0; post < 4; post++) {
      addCylinderAt(stone, x - 0.18, 0.85, 2.2 + post * 1.65, 0.09, 0.12, 1.8, 0x39251a);
      if (post !== 3) addSphereAt(glow, x + 0.08, 1.35, 2.2 + post * 1.65, 0.07, WARM_LIGHT, 6, 4);
    }
  }

  if (mosque) {
    addBoxAt(stone, 0, 1.85, -2.2, 8.5, 2.6, 5.2, 0xb9a37c);
    stone.parametricGrid((u, v, out) => {
      const phi = v * Math.PI * 0.5;
      const theta = u * Math.PI * 2;
      out.set(3.2 * Math.cos(theta) * Math.sin(phi), 3.15 + 2.5 * Math.cos(phi), -2.2 + 2.4 * Math.sin(theta) * Math.sin(phi));
    }, 18, 7, { color: 0xd7c89d });
    for (const side of [-1, 1]) {
      addCylinderAt(stone, side * 4.7, 4.45, -2.2, 0.38, 0.48, 6.2, 0x9b7b53);
      stone.parametricGrid((u, v, out) => {
        const phi = v * Math.PI * 0.5;
        const theta = u * Math.PI * 2;
        out.set(side * 4.7 + 0.48 * Math.cos(theta) * Math.sin(phi), 7.55 + 0.55 * Math.cos(phi), -2.2 + 0.48 * Math.sin(theta) * Math.sin(phi));
      }, 10, 4, { color: GOLD });
      addSphereAt(glow, side * 4.7, 5.95, -2.2, 0.09, WARM_LIGHT, 6, 4);
    }
  } else {
    addBoxAt(stone, 0, 1.8, -2.2, 6.8, 2.15, 4.4, 0x8a4c33);
    addPyramidRoof(stone, 0, 2.88, -2.2, 8.7, 5.8, 1.55, 0x3b1b19);
    addPagoda(stone, glow, 7.2, -2.8, 0.72);
    for (const x of [-3.1, 3.1]) {
      for (const z of [-3.9, -0.5]) addSphereAt(glow, x, 2.2, z, 0.085, WARM_LIGHT, 6, 4);
    }
  }

  for (let i = 0; i < HARBOR_LIGHT_COUNT; i++) {
    const row = i % 3;
    const x = (random() - 0.5) * 28.5;
    const z = 4.15 + row * 0.8 + (random() - 0.5) * 1.1;
    const y = 0.65 + row * 0.68 + random() * 2.4;
    addSphereAt(glow, x, y, z, 0.07 + random() * 0.07, WARM_LIGHT, 6, 4);
  }

  const buildings = new Mesh(
    stone.toGeometry(),
    new MeshStandardMaterial({ vertexColors: true, roughness: 0.84, metalness: 0.04 }),
  );
  buildings.name = mosque ? "calicut-harbor" : "malacca-harbor";
  buildings.renderOrder = 5;
  const glowMaterial = createGlowMaterial();
  const lights = new Mesh(glow.toGeometry(), glowMaterial);
  lights.name = `${buildings.name}-lights`;
  lights.renderOrder = 9;
  lights.userData.bloom = true;
  group.add(buildings, lights);
  return { group, glowMaterial };
}

export function createHarborGroup(seaGroup: Group): Group {
  const group = new Group();
  group.name = "afro-asian-harbors";
  const malacca = createPort(102.25, 2.2, 0.88, 1405, false);
  malacca.group.position.set(-46, 0.16, 38);
  const calicut = createPort(75.78, 11.25, 0.82, 1433, true);
  calicut.group.position.set(-82, 0.16, -24);
  group.add(malacca.group, calicut.group);
  group.userData.malaccaGlow = malacca.glowMaterial;
  group.userData.calicutGlow = calicut.glowMaterial;
  seaGroup.add(group);
  return group;
}

function createAstrolabeLabel(): { sprite: Sprite; redraw: (altitude: number) => void } {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 128;
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  const material = new SpriteMaterial({
    map: texture,
    transparent: true,
    depthWrite: false,
    toneMapped: false,
  });
  const sprite = new Sprite(material);
  sprite.scale.set(4.5, 1.12, 1);
  sprite.position.set(0, 3.65, 0.35);
  const redraw = (altitude: number): void => {
    const context = canvas.getContext("2d");
    if (!context) return;
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.font = '600 36px "Songti SC", "Noto Serif CJK SC", serif';
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillStyle = "#f3cf83";
    context.fillText(`北辰高 ${altitude.toFixed(1)}°，第 ${Math.round((altitude - 18) / 4.5) + 1} 指`, 256, 64);
    texture.needsUpdate = true;
  };
  redraw(18);
  return { sprite, redraw };
}

export function createAstrolabeGroup(scene: Scene): AstrolabeSystem {
  const group = new Group();
  group.name = "ming-astrolabe";
  group.position.set(0.8, 13.5, -16.5);
  group.rotation.set(0.06, -0.18, 0.0);
  group.visible = false;

  const ebonyBoard = new MeshBuilder();
  ebonyBoard.extrudePolygon(
    [[-3.2, -3.2], [3.2, -3.2], [3.2, 3.2], [-3.2, 3.2]],
    0.26,
    { centered: true, color: EBONY, bevel: 0.06 },
  );
  const frame = new MeshBuilder();
  frame.extrudePolygon(
    [[-3.45, -3.45], [3.45, -3.45], [3.45, 3.45], [-3.45, 3.45]],
    0.12,
    { centered: true, color: GOLD, bevel: 0.08 },
  );
  const boardMesh = new Mesh(
    ebonyBoard.toGeometry(),
    new MeshStandardMaterial({ vertexColors: true, roughness: 0.34, metalness: 0.22, transparent: true }),
  );
  const frameMesh = new Mesh(
    frame.toGeometry(),
    new MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.28,
      metalness: 0.78,
      emissive: 0x5e370d,
      emissiveIntensity: 0.45,
      transparent: true,
    }),
  );
  frameMesh.position.z = -0.2;
  group.add(frameMesh, boardMesh);

  const inlay = new MeshBuilder();
  for (const radius of [0.85, 1.55, 2.25, 2.72]) {
    const points: Vector3[] = [];
    for (let i = 0; i <= 48; i++) {
      const angle = (i / 48) * Math.PI * 2;
      points.push(new Vector3(Math.cos(angle) * radius, Math.sin(angle) * radius, 0.17));
    }
    inlay.curvedRibbon(points, 0.026, { color: GOLD, up: new Vector3(0, 0, 1), closed: true });
  }
  for (let i = 0; i < 24; i++) {
    const angle = (i / 24) * Math.PI * 2;
    const inner = i % 3 === 0 ? 1.96 : 2.54;
    inlay.curvedRibbon([
      new Vector3(Math.cos(angle) * inner, Math.sin(angle) * inner, 0.18),
      new Vector3(Math.cos(angle) * 2.76, Math.sin(angle) * 2.76, 0.18),
    ], 0.018, { color: GOLD, up: new Vector3(0, 0, 1) });
  }
  const inlayMesh = new Mesh(
    inlay.toGeometry(),
    new MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.26,
      metalness: 0.82,
      emissive: 0x8d5b18,
      emissiveIntensity: 0.7,
      transparent: true,
    }),
  );
  inlayMesh.position.z = 0.08;
  group.add(inlayMesh);

  const stars = [
    [-1.8, 1.9], [-1.05, 1.28], [-0.32, 1.62], [0.28, 0.84], [0.92, 1.16],
    [1.68, 1.87], [1.32, 0.38], [0.52, -0.22], [-0.32, 0.28], [-1.22, -0.1],
  ];
  const starLines: number[] = [];
  for (let i = 0; i < stars.length - 1; i++) {
    starLines.push(stars[i][0], stars[i][1], 0.23, stars[i + 1][0], stars[i + 1][1], 0.23);
  }
  const lineGeometry = new BufferGeometry();
  lineGeometry.setAttribute("position", new BufferAttribute(new Float32Array(starLines), 3));
  const starLineMaterial = new LineBasicMaterial({
    color: 0xe3b75b,
    transparent: true,
    opacity: 0.8,
    blending: AdditiveBlending,
  });
  group.add(new Line(lineGeometry, starLineMaterial));

  const starPoints = new MeshBuilder();
  for (const [x, y] of stars) {
    addSphereAt(starPoints, x, y, 0.24, 0.075, 0xffd17d, 7, 5);
  }
  const starMesh = new Mesh(
    starPoints.toGeometry(),
    new MeshBasicMaterial({
      vertexColors: true,
      color: 0xffd17d,
      transparent: true,
      opacity: 0.94,
      blending: AdditiveBlending,
    }),
  );
  starMesh.renderOrder = 11;
  group.add(starMesh);

  const pointerPivot = new Group();
  const pointerBuilder = new MeshBuilder();
  pointerBuilder.cylinder(0.035, 0.055, 4.7, 8, { color: GOLD });
  addSphereAt(pointerBuilder, 0, 2.35, 0, 0.13, 0xffd072, 10, 7);
  const pointer = new Mesh(
    pointerBuilder.toGeometry(),
    new MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.2,
      metalness: 0.86,
      emissive: 0xcc7b20,
      emissiveIntensity: 1.15,
      transparent: true,
    }),
  );
  pointer.position.y = 2.35;
  pointerPivot.position.z = 0.32;
  const rayGeo = new BufferGeometry();
  rayGeo.setAttribute("position", new BufferAttribute(new Float32Array([0, 4.7, 0, 0, 26, -12]), 3));
  const rayMat = new LineBasicMaterial({ color: 0xffe296, transparent: true, opacity: 0.42, blending: AdditiveBlending });
  pointerPivot.add(new Line(rayGeo, rayMat));
  pointerPivot.add(pointer);
  group.add(pointerPivot);

  const label = createAstrolabeLabel();
  group.add(label.sprite);
  const transparencyTargets: Array<MeshStandardMaterial | MeshBasicMaterial | LineBasicMaterial | SpriteMaterial> = [
    boardMesh.material as MeshStandardMaterial,
    frameMesh.material as MeshStandardMaterial,
    inlayMesh.material as MeshStandardMaterial,
    pointer.material as MeshStandardMaterial,
    starMesh.material as MeshBasicMaterial,
    starLineMaterial,
    label.sprite.material,
  ];
  let lastFinger = 0;
  scene.add(group);

  const update = (time: number, visibility: number, fingerCount: number): void => {
    const vis = Math.max(0, Math.min(1, visibility));
    group.visible = vis > 0.003;
    if (!group.visible) return;
    const fingers = Math.max(1, Math.min(12, Math.round(fingerCount)));
    const altitude = 18 + (fingers - 1) * 4.5;
    const pulse = 1 + Math.sin(time * 1.7) * 0.018;
    group.scale.setScalar((0.72 + fingers * 0.022) * (0.9 + vis * 0.1) * pulse);
    pointerPivot.rotation.z = (altitude - 8) * (Math.PI / 180);
    for (const material of transparencyTargets) {
      material.transparent = true;
      material.opacity = vis * (material === label.sprite.material ? 0.88 : 0.96);
    }
    starLineMaterial.opacity = vis * (0.72 + Math.sin(time * 2.1) * 0.15);
    (pointer.material as MeshStandardMaterial).emissiveIntensity = 1.05 + Math.sin(time * 2.4) * 0.22;
    if (lastFinger !== fingers) {
      label.redraw(altitude);
      lastFinger = fingers;
    }
    group.userData.altitude = altitude;
    group.userData.fingerCount = fingers;
  };
  update(0, 0, 1);
  return { group, update };
}
