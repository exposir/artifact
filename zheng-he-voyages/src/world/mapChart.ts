/**
 * [INPUT]: 依赖 three/webgpu 的多边形、线框、管线与材质；依赖 core/math 的 sat。
 * [OUTPUT]: 提供 mapPoint 经纬度投影、createMapChart 与 MapChart 七段泥金航线播放接口。
 * [POS]: world/ 古海图空间基准，fleet 与 props 共用同一亚非投影，航路与港市保持地理一致。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  CatmullRomCurve3,
  DoubleSide,
  Group,
  Line,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  RingGeometry,
  Shape,
  ShapeGeometry,
  TubeGeometry,
  Vector3,
} from "three/webgpu";
import { sat } from "../core/math";

export interface MapChart {
  group: Group;
  routeNodes: readonly Vector3[];
  point(lon: number, lat: number, out?: Vector3): Vector3;
  update(time: number, chartMode: number, routeProgress: number): void;
}

interface RouteSegment {
  geometry: TubeGeometry;
  material: MeshStandardMaterial;
  start: number;
  end: number;
}

const LON_MIN = 38;
const LON_MAX = 126;
const LAT_MIN = -10;
const LAT_MAX = 36;
const MAP_WIDTH = 420;
const MAP_HEIGHT = 240;
const LON_SPAN = LON_MAX - LON_MIN;
const LAT_SPAN = LAT_MAX - LAT_MIN;
const MAP_Y = 0.16;

export function mapPoint(lon: number, lat: number, out = new Vector3()): Vector3 {
  const x = ((lon - LON_MIN) / LON_SPAN - 0.5) * MAP_WIDTH;
  const z = (0.5 - (lat - LAT_MIN) / LAT_SPAN) * MAP_HEIGHT;
  return out.set(x, MAP_Y, z);
}

type LonLat = readonly [number, number];

const LANDS: ReadonlyArray<readonly [string, readonly LonLat[]]> = [
  // Unified seamless East Asia + Indochina + Malay Peninsula + India + Persia coastline (ZERO internal polygon seams!)
  ["欧亚大陆南缘", [
    [38.0, 36.0], [122.0, 36.0], [121.6, 34.4], [120.4, 33.2], [121.9, 31.3],
    [121.2, 30.2], [122.1, 29.0], [120.7, 27.4], [119.6, 25.8], [118.2, 24.4],
    [116.7, 23.3], [114.2, 22.2], [111.5, 21.4], [110.2, 20.3], [108.3, 21.5],
    [106.7, 20.7], [105.8, 18.8], [107.6, 16.5], [109.2, 13.8], [109.1, 11.6],
    [106.8, 10.2], [105.0, 8.6], [104.5, 10.4], [102.6, 12.3], [100.6, 13.4],
    [99.9, 10.6], [101.3, 6.8], [103.5, 3.8], [104.1, 1.3], [102.4, 2.0],
    [100.4, 4.8], [98.4, 8.2], [98.5, 12.8], [96.6, 16.5], [94.3, 16.2],
    [93.6, 19.6], [91.8, 22.2], [88.6, 21.7], [86.8, 20.4], [83.3, 17.7],
    [80.3, 13.1], [79.8, 10.3], [77.6, 8.1], [76.2, 9.9], [74.9, 12.8],
    [73.3, 16.8], [72.8, 19.2], [72.4, 21.8], [70.2, 20.9], [68.8, 23.4],
    [66.8, 25.0], [61.6, 25.2], [57.2, 25.8], [56.2, 27.1], [52.4, 27.5],
    [49.8, 30.0], [48.2, 29.3], [50.4, 26.8], [51.6, 25.0], [56.2, 26.2],
    [59.6, 22.5], [58.4, 20.2], [54.4, 17.0], [49.2, 14.5], [45.0, 12.8],
    [43.4, 12.6], [42.6, 15.8], [40.8, 20.4], [38.2, 24.8], [38.0, 36.0],
  ]],
  ["台湾", [[120.2, 25.2], [121.9, 25.1], [121.6, 23.2], [120.9, 21.9], [120.1, 22.9], [120.0, 24.2]]],
  ["海南", [[108.8, 19.9], [110.9, 20.0], [111.0, 19.0], [109.6, 18.2], [108.6, 18.7]]],
  ["苏门答腊", [
    [95.3, 5.5], [97.8, 4.9], [99.6, 3.4], [102.2, 1.3], [104.3, -1.6],
    [105.8, -5.8], [104.2, -5.9], [102.1, -3.5], [99.8, -0.8], [97.4, 1.8], [95.2, 4.2],
  ]],
  ["爪哇", [
    [105.4, -6.1], [108.4, -6.4], [111.4, -6.7], [114.4, -7.8],
    [114.2, -8.7], [110.8, -8.1], [107.2, -7.5], [105.3, -6.9],
  ]],
  ["婆罗洲", [
    [109.2, 1.8], [111.8, 2.8], [115.4, 5.2], [117.4, 6.8], [118.8, 4.2],
    [118.2, 0.8], [116.2, -3.6], [113.2, -3.2], [110.3, -2.9], [108.9, 0.2],
  ]],
  ["苏拉威西", [[119.3, 0.9], [124.8, 1.4], [125.2, -0.4], [122.8, -4.8], [120.2, -5.2], [119.2, -2.2]]],
  ["斯里兰卡", [[80.1, 9.8], [81.6, 8.6], [81.8, 6.9], [80.6, 5.9], [79.8, 6.9], [79.8, 8.6]]],
  ["索科特拉", [[53.3, 12.7], [54.5, 12.6], [54.4, 12.3], [53.4, 12.3]]],
  // Unified seamless Horn of Africa + Swahili East Africa coast!
  ["东非海岸", [
    [38.0, 15.0], [40.8, 14.6], [43.2, 11.7], [46.5, 11.1], [51.3, 11.8],
    [50.6, 9.2], [48.2, 5.2], [45.3, 2.0], [42.6, -0.4], [40.9, -2.3],
    [39.8, -4.2], [39.1, -6.8], [38.0, -7.5], [38.0, 15.0],
  ]],
];

const ROUTE_NODES: ReadonlyArray<readonly [string, number, number]> = [
  ["南京", 118.78, 32.06],
  ["太仓", 121.13, 31.45],
  ["长乐", 119.8, 25.4],
  ["占城", 109.5, 13.2],
  ["满剌加", 102.25, 1.8],
  ["苏门答腊", 95.8, 6.2],
  ["锡兰山", 80.3, 5.4],
  ["古里", 75.4, 11.25],
  ["忽鲁谟斯", 56.45, 25.8],
  ["阿曼外海", 60.2, 21.6],
  ["祖法儿", 54.4, 16.4],
  ["阿丹", 45.2, 12.2],
  ["木骨都束", 46.2, 2.04],
  ["麻林地", 40.5, -3.22],
];

function createLandMesh(points: readonly LonLat[], material: MeshStandardMaterial): Mesh {
  const shape = new Shape();
  points.forEach(([lon, lat], index) => {
    const point = mapPoint(lon, lat);
    if (index === 0) shape.moveTo(point.x, -point.z);
    else shape.lineTo(point.x, -point.z);
  });
  shape.closePath();
  const geometry = new ShapeGeometry(shape, 5);
  const mesh = new Mesh(geometry, material);
  mesh.rotation.x = -Math.PI * 0.5;
  mesh.position.y = MAP_Y;
  mesh.renderOrder = 2;
  return mesh;
}

function createCoastLine(points: readonly LonLat[], material: LineBasicMaterial): Line {
  const vertices: number[] = [];
  for (const [lon, lat] of points) {
    const point = mapPoint(lon, lat);
    vertices.push(point.x, MAP_Y + 0.05, point.z);
  }
  if (points.length > 0) {
    const first = mapPoint(points[0][0], points[0][1]);
    vertices.push(first.x, MAP_Y + 0.05, first.z);
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(new Float32Array(vertices), 3));
  const line = new Line(geometry, material);
  line.renderOrder = 4;
  return line;
}

function createGrid(material: LineBasicMaterial): Line {
  const vertices: number[] = [];
  for (let lon = 40; lon <= 120; lon += 10) {
    const a = mapPoint(lon, LAT_MIN);
    const b = mapPoint(lon, LAT_MAX);
    vertices.push(a.x, a.y + 0.015, a.z, b.x, b.y + 0.015, b.z);
  }
  for (let lat = -10; lat <= 30; lat += 10) {
    const a = mapPoint(LON_MIN, lat);
    const b = mapPoint(LON_MAX, lat);
    vertices.push(a.x, a.y + 0.015, a.z, b.x, b.y + 0.015, b.z);
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(new Float32Array(vertices), 3));
  const lines = new LineSegments(geometry, material);
  lines.renderOrder = 1;
  return lines;
}

function createCompassRose(
  lon: number,
  lat: number,
  radius: number,
  lineMaterial: LineBasicMaterial,
  ringMaterial: MeshBasicMaterial,
): Group {
  const group = new Group();
  group.position.copy(mapPoint(lon, lat));
  group.position.y += 0.08;
  const vertices: number[] = [];
  for (let i = 0; i < 16; i++) {
    const angle = (i / 16) * Math.PI * 2;
    const length = i % 4 === 0 ? radius : i % 2 === 0 ? radius * 0.72 : radius * 0.48;
    vertices.push(0, 0, 0, Math.cos(angle) * length, 0, Math.sin(angle) * length);
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(new Float32Array(vertices), 3));
  group.add(new LineSegments(geometry, lineMaterial));

  for (const scale of [0.32, 0.68, 1]) {
    const ring = new Mesh(new RingGeometry(radius * scale - 0.12, radius * scale, 32), ringMaterial);
    ring.rotation.x = -Math.PI * 0.5;
    ring.position.y = 0.012;
    group.add(ring);
  }
  return group;
}

function createMountainRidge(
  path: readonly LonLat[],
  material: LineBasicMaterial,
): Line {
  const vertices: number[] = [];
  for (let i = 0; i < path.length - 1; i++) {
    const a = mapPoint(path[i][0], path[i][1]);
    const b = mapPoint(path[i + 1][0], path[i + 1][1]);
    const mid = a.clone().lerp(b, 0.5);
    vertices.push(a.x, MAP_Y + 0.08, a.z);
    vertices.push(mid.x, MAP_Y + 0.43, mid.z);
    vertices.push(mid.x, MAP_Y + 0.43, mid.z);
    vertices.push(b.x, MAP_Y + 0.08, b.z);
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(new Float32Array(vertices), 3));
  return new Line(geometry, material);
}

function createRouteSegment(
  from: Vector3,
  to: Vector3,
  index: number,
  material: MeshStandardMaterial,
): { mesh: Mesh; segment: RouteSegment } {
  const mid = from.clone().lerp(to, 0.5);
  const direction = to.clone().sub(from);
  const bend = new Vector3(-direction.z, 0, direction.x).normalize().multiplyScalar((index % 2 === 0 ? 1 : -1) * direction.length() * 0.055);
  mid.add(bend);
  mid.y = 1.25 + (index % 3) * 0.06;
  const curve = new CatmullRomCurve3([
    from.clone().setY(1.1),
    mid,
    to.clone().setY(1.1),
  ], false, "centripetal");
  const geometry = new TubeGeometry(curve, 44, 1.45, 8, false);
  const mesh = new Mesh(geometry, material);
  mesh.renderOrder = 12;
  mesh.visible = false;
  mesh.userData.bloom = true;
  return { mesh, segment: { geometry, material, start: 0, end: 0 } };
}

export function createMapChart(seaGroup: Group): MapChart {
  const group = new Group();
  group.name = "seven-voyages-chart";
  group.visible = false;
  seaGroup.add(group);

  const landMaterial = new MeshStandardMaterial({
    color: 0xd9c8a4,
    roughness: 0.9,
    metalness: 0.02,
    transparent: true,
    opacity: 1,
    side: DoubleSide,
  });
  const coastMaterial = new LineBasicMaterial({ color: 0x39261b, transparent: true, opacity: 0.92 });
  const gridMaterial = new LineBasicMaterial({ color: 0x8e7249, transparent: true, opacity: 0.16 });
  const ridgeMaterial = new LineBasicMaterial({ color: 0x70563b, transparent: true, opacity: 0.42 });
  const compassLineMaterial = new LineBasicMaterial({ color: 0x6b4a25, transparent: true, opacity: 0.55 });
  const compassRingMaterial = new MeshBasicMaterial({
    color: 0xb88745,
    transparent: true,
    opacity: 0.24,
    side: DoubleSide,
    depthWrite: false,
  });

  group.add(createGrid(gridMaterial));
  for (const [, polygon] of LANDS) {
    group.add(createLandMesh(polygon, landMaterial));
    group.add(createCoastLine(polygon, coastMaterial));
  }

  group.add(createMountainRidge([[73, 34], [79, 32], [86, 30], [93, 28], [99, 27]], ridgeMaterial));
  group.add(createMountainRidge([[73, 20], [77, 17], [79, 13]], ridgeMaterial));
  group.add(createMountainRidge([[41, 26], [45, 24], [49, 22]], ridgeMaterial));
  group.add(createMountainRidge([[38, 8], [40, 5], [42, 2]], ridgeMaterial));
  group.add(createCompassRose(82, 8, 17, compassLineMaterial, compassRingMaterial));
  group.add(createCompassRose(56, 11, 11, compassLineMaterial, compassRingMaterial));
  group.add(createCompassRose(118, 16, 9, compassLineMaterial, compassRingMaterial));

  const nodePositions = ROUTE_NODES.map(([, lon, lat]) => mapPoint(lon, lat));
  const routeSegments: RouteSegment[] = [];
  const routeMeshes: Mesh[] = [];
  const beacons: Mesh[] = [];
  const routeTotal = nodePositions.length - 1;

  for (let i = 0; i < routeTotal; i++) {
    const material = new MeshStandardMaterial({
      color: 0xffe49a,
      emissive: 0xf0a630,
      emissiveIntensity: 1.9,
      roughness: 0.25,
      metalness: 0.2,
      transparent: true,
      opacity: 0.96,
      depthTest: false,
      depthWrite: false,
    });
    const { mesh } = createRouteSegment(nodePositions[i], nodePositions[i + 1], i, material);
    const segment = { geometry: mesh.geometry as TubeGeometry, material, start: i / routeTotal, end: (i + 1) / routeTotal };
    routeSegments.push(segment);
    routeMeshes.push(mesh);
    group.add(mesh);
  }

  for (const node of nodePositions) {
    const beacon = new Mesh(
      new RingGeometry(1.5, 3.0, 28),
      new MeshBasicMaterial({
        color: 0xffe28a,
        transparent: true,
        opacity: 0.96,
        depthTest: false,
        depthWrite: false,
        side: DoubleSide,
      }),
    );
    beacon.rotation.x = -Math.PI * 0.5;
    beacon.position.copy(node);
    beacon.position.y = 1.65;
    beacon.renderOrder = 14;
    beacon.visible = false;
    beacon.userData.bloom = true;
    beacons.push(beacon);
    group.add(beacon);
  }

  const update = (time: number, chartMode: number, routeProgress: number): void => {
    const mode = sat(chartMode);
    group.visible = mode > 0.003;
    if (!group.visible) return;
    landMaterial.opacity = mode * 0.96;
    coastMaterial.opacity = mode * 0.92;
    gridMaterial.opacity = mode * 0.16;
    ridgeMaterial.opacity = mode * 0.42;
    compassLineMaterial.opacity = mode * 0.55;
    compassRingMaterial.opacity = mode * (0.2 + Math.sin(time * 0.45) * 0.035);
    const progress = sat(routeProgress);
    routeSegments.forEach((segment, index) => {
      const mesh = routeMeshes[index];
      const local = sat((progress - segment.start) / (segment.end - segment.start));
      const indexCount = segment.geometry.index?.count ?? 0;
      segment.geometry.setDrawRange(0, Math.floor(indexCount * local));
      mesh.visible = local > 0.001;
      segment.material.opacity = mode * 0.92;
      segment.material.emissiveIntensity = 1.35 + Math.sin(time * 1.8 + index * 0.7) * 0.35;
    });
    beacons.forEach((beacon, index) => {
      const threshold = index / Math.max(1, beacons.length - 1);
      beacon.visible = progress >= threshold - 0.005;
      const pulse = 0.84 + Math.sin(time * 2.2 + index) * 0.16;
      beacon.scale.setScalar(pulse);
      const material = beacon.material as MeshBasicMaterial;
      material.opacity = mode * 0.74;
    });
  };

  update(0, 0, 0);
  return { group, routeNodes: nodePositions, point: mapPoint, update };
}
