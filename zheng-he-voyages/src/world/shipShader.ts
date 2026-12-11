/**
 * [INPUT]: 依赖 three/webgpu 的节点材质与 three/tsl 的顶点/片元节点，依赖 core/types 的 EnvPreset。
 * [OUTPUT]: 提供 createShipMaterials 与 ShipMaterialSet，实现漆木纹、湿润水线、暖光船窗与逆光透射红帆着色器。
 * [POS]: world/ 船体与风帆自定义着色层，替代默认 PBR，由 fleet.ts 装配并逐帧同步光照。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */
import * as THREE from "three/webgpu";
import {
  abs,
  cameraPosition,
  dot,
  float,
  floor,
  fract,
  max,
  mix,
  normalWorld,
  positionLocal,
  positionWorld,
  pow,
  saturate,
  sin,
  smoothstep,
  uniform,
  uv,
  vec2,
  vec3,
  vertexColor,
} from "three/tsl";
import type { EnvPreset } from "../core/types";

type UniformAny = any;

export interface ShipMaterialSet {
  hull: THREE.MeshStandardNodeMaterial;
  sail: THREE.MeshStandardNodeMaterial;
  glow: THREE.MeshStandardNodeMaterial;
  update(time: number, env: EnvPreset): void;
}

function hash21(p: any): any {
  return fract(sin(dot(p, vec2(127.1, 311.7))).mul(43758.5453));
}

function noise2(p: any): any {
  const i = floor(p);
  const f = fract(p);
  const u = f.mul(f).mul(vec2(3, 3).sub(f.mul(2)));
  return mix(
    mix(hash21(i), hash21(i.add(vec2(1, 0))), u.x),
    mix(hash21(i.add(vec2(0, 1))), hash21(i.add(vec2(1, 1))), u.x),
    u.y,
  );
}

export function createShipMaterials(): ShipMaterialSet {
  const uTime: UniformAny = uniform(0);
  const uSunDir: UniformAny = uniform(new THREE.Vector3(0.6, 0.25, -0.75).normalize());
  const uSunCol: UniformAny = uniform(new THREE.Vector3(1.0, 0.72, 0.38));
  const uSunGlow: UniformAny = uniform(1.0);
  const uLantern: UniformAny = uniform(0.6);
  const uWindAmp: UniformAny = uniform(0.8);

  // 1. Ming Red-Lacquer & Gilded Timber Hull Material
  const hull = new THREE.MeshStandardNodeMaterial();
  hull.name = "ming-lacquer-hull-tsl";
  hull.side = THREE.DoubleSide;
  hull.roughness = 0.42;
  hull.metalness = 0.22;

  const vColHull = vertexColor();
  const plankUv = uv();
  const plankSeam = smoothstep(0.42, 0.49, abs(fract(plankUv.y.mul(18)).sub(0.5)));
  const woodGrain = noise2(vec2(plankUv.x.mul(14), plankUv.y.mul(48)));
  const wetness = float(1).sub(smoothstep(0.2, 3.2, positionWorld.y));
  const wetDarken = mix(float(1), float(0.45), wetness);
  const hullBase = vColHull.rgb
    .mul(float(0.84).add(woodGrain.mul(0.26)))
    .mul(float(1).sub(plankSeam.mul(0.22)))
    .mul(wetDarken);

  // Warm carved cabin window glow bands along upper hull / stern flanks
  const winGridX = abs(fract(positionLocal.z.mul(0.32)).sub(0.5));
  const winGridY = abs(fract(positionLocal.y.mul(0.45)).sub(0.5));
  const inWindow = smoothstep(0.18, 0.11, winGridX)
    .mul(smoothstep(0.18, 0.11, winGridY))
    .mul(smoothstep(5.0, 7.5, positionLocal.y))
    .mul(float(1).sub(smoothstep(16.0, 19.0, positionLocal.y)))
    .mul(smoothstep(0.65, 0.85, abs(normalWorld.x)));
  const flicker = float(0.88).add(sin(uTime.mul(4.3).add(positionWorld.z.mul(0.7))).mul(0.12));
  const windowGlow = vec3(1.0, 0.56, 0.18).mul(inWindow).mul(uLantern).mul(flicker).mul(1.65);

  hull.colorNode = hullBase;
  hull.roughnessNode = mix(float(0.46), float(0.11), wetness);
  hull.emissiveNode = windowGlow.add(vColHull.rgb.mul(0.06));

  // 2. Chinese Battened Junk Sail Material — Backlit Golden-Vermilion Subsurface Translucency + Wind Breathing
  const sail = new THREE.MeshStandardNodeMaterial();
  sail.name = "ming-junk-sail-tsl";
  sail.side = THREE.DoubleSide;
  sail.roughness = 0.78;
  sail.metalness = 0.02;

  // Subtle living wind breath on sail vertices
  const windWave = sin(uTime.mul(1.9).add(positionLocal.y.mul(0.16)).add(positionLocal.x.mul(0.12)))
    .mul(0.18)
    .mul(uWindAmp)
    .mul(smoothstep(6.0, 18.0, positionLocal.y));
  sail.positionNode = positionLocal.add(vec3(0, 0, windWave as any));

  const vColSail = vertexColor();
  const sUv = uv();
  // Woven hemp canvas micro-texture + horizontal bamboo batten ribs
  const weaveA = noise2(vec2(sUv.x.mul(38), sUv.y.mul(24)));
  const weaveB = noise2(vec2(sUv.x.mul(110), sUv.y.mul(85)));
  const battenRib = smoothstep(0.43, 0.495, abs(fract(sUv.y.mul(7.0)).sub(0.5)));
  // Rich vertical sail camber shading + horizontal bamboo batten ribs + woven hemp grain
  const ribShadow = smoothstep(0.38, 0.495, abs(fract(sUv.y.mul(7.0)).sub(0.5)));
  const verticalGrad = smoothstep(0.0, 0.35, fract(sUv.y.mul(1.0))).mul(0.28).add(0.72);
  const clothMod = float(0.68).add(weaveA.mul(0.26)).add(weaveB.mul(0.1)).mul(float(1).sub(ribShadow.mul(0.48))).mul(verticalGrad);
  const sailAlbedo = vColSail.rgb.mul(vec3(0.82, 0.36, 0.22)).mul(clothMod);

  // True directional backlit golden-cinnabar subsurface glow (dramatic contrast between lit & shadowed sails!)
  const viewDir = normalizeSafe(cameraPosition.sub(positionWorld));
  const backDot = pow(max(dot(viewDir.negate(), uSunDir), 0), 3.8);
  const frontDiff = max(dot(normalWorld, uSunDir), 0);
  const transMask = float(1).sub(ribShadow.mul(0.85));
  const backlit = sailAlbedo
    .mul(vec3(1.55, 0.58, 0.16))
    .mul(uSunCol)
    .mul(backDot.mul(1.55).add(frontDiff.mul(0.12)))
    .mul(uSunGlow.mul(0.78).add(0.08))
    .mul(transMask);
  // UV-normalized warm amber lantern glow bathing ONLY the lower hem of every sail
  const deckBounce = vec3(0.82, 0.3, 0.07)
    .mul(float(1).sub(smoothstep(0.0, 0.48, fract(sUv.y.mul(0.33)))))
    .mul(uLantern.mul(0.18))
    .mul(transMask);

  sail.colorNode = sailAlbedo;
  sail.emissiveNode = backlit.add(deckBounce);

  // 3. Controlled Warm Amber Palace Lanterns (rich gold halo without whiteout blowup)
  const glow = new THREE.MeshStandardNodeMaterial();
  glow.name = "ming-palace-lantern-tsl";
  glow.side = THREE.DoubleSide;
  glow.roughness = 0.28;
  glow.metalness = 0.05;
  const glowFlicker = float(0.9).add(sin(uTime.mul(6.2).add(positionWorld.x.mul(1.7))).mul(0.1));
  glow.colorNode = vec3(1.0, 0.82, 0.45);
  glow.emissiveNode = vec3(1.0, 0.56, 0.16).mul(uLantern.mul(1.55).add(0.45)).mul(glowFlicker);

  const sunVec = new THREE.Vector3();
  const update = (time: number, env: EnvPreset): void => {
    uTime.value = time;
    sunVec.set(env.sunDir[0], env.sunDir[1], env.sunDir[2]);
    if (sunVec.lengthSq() < 1e-4) sunVec.set(0.5, 0.3, -0.8);
    sunVec.normalize();
    (uSunDir.value as THREE.Vector3).copy(sunVec);
    (uSunCol.value as THREE.Vector3).set(env.sunCol[0], env.sunCol[1], env.sunCol[2]);
    uSunGlow.value = env.sunGlow;
    uLantern.value = env.lanternGlow;
    uWindAmp.value = Math.min(2.2, Math.max(0.25, Math.hypot(env.wind[0], env.wind[2]) * 0.9 + 0.35));
  };

  return { hull, sail, glow, update };
}

function normalizeSafe(v: any): any {
  return v.normalize();
}
