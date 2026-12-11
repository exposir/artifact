/**
 * [INPUT]: 依赖 three/webgpu 的场景、网格与节点材质；依赖 three/tsl 的大气、噪声、波浪节点；依赖 core/math 的 WAVES 与 core/types 的 EnvPreset。
 * [OUTPUT]: 提供 createOceanSky、OceanSky、OceanSkyUniforms，生成大气天空球、极坐标大洋与海图过渡。
 * [POS]: core/ 的电影海天单源；runtime.ts 创建并逐帧更新，world/ 船只在水面之上航行。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */
import * as THREE from "three/webgpu";
type Node<_T = any> = any;
type UniformNode<_T = any> = any;
import {
  abs,
  asin,
  atan,
  cameraPosition,
  clamp,
  cos,
  dot,
  exp,
  float,
  floor,
  fract,
  length,
  max,
  mix,
  normalize,
  positionLocal,
  positionWorld,
  pow,
  reflect,
  saturate,
  sin,
  smoothstep,
  step,
  uniform,
  vec2,
  vec3,
} from "three/tsl";
import { WAVES } from "./math";
import type { EnvPreset } from "./types";

type FloatNode = Node<"float">;
type Vec2Node = Node<"vec2">;
type Vec3Node = Node<"vec3">;

export interface OceanSkyUniforms {
  uTime: UniformNode<"float">;
  uSunDir: UniformNode<"vec3">;
  uSunCol: UniformNode<"vec3">;
  uSunGlow: UniformNode<"float">;
  uSkyZenith: UniformNode<"vec3">;
  uSkyHorizon: UniformNode<"vec3">;
  uAmbCol: UniformNode<"vec3">;
  uFogCol: UniformNode<"vec3">;
  uFogDensity: UniformNode<"float">;
  uWaterDeep: UniformNode<"vec3">;
  uWaterShallow: UniformNode<"vec3">;
  uWaterScatter: UniformNode<"vec3">;
  uSwell: UniformNode<"float">;
  uChop: UniformNode<"float">;
  uFoam: UniformNode<"float">;
  uCloud: UniformNode<"float">;
  uStars: UniformNode<"float">;
  uLightning: UniformNode<"float">;
  uLantern: UniformNode<"float">;
  uChartMode: UniformNode<"float">;
  uRain: UniformNode<"float">;
  uWind: UniformNode<"vec3">;
}

export interface OceanSky {
  uniforms: OceanSkyUniforms;
  update(time: number, camera: THREE.Camera, env: EnvPreset): void;
}

const PI = Math.PI;
const TAU = Math.PI * 2;
const OCEAN_RADIUS = 4600;
const OCEAN_RINGS = 144;
const OCEAN_SEGMENTS = 432;
const POLARIS_DIR = new THREE.Vector3(0.18, 0.82, -0.54).normalize();

function hash21(p: Vec2Node): FloatNode {
  return fract(sin(dot(p, vec2(127.1, 311.7))).mul(43758.5453123));
}

function valueNoise(p: Vec2Node): FloatNode {
  const cell = floor(p);
  const local = fract(p);
  const fade = local.mul(local).mul(vec2(3, 3).sub(local.mul(2)));
  const a = hash21(cell);
  const b = hash21(cell.add(vec2(1, 0)));
  const c = hash21(cell.add(vec2(0, 1)));
  const d = hash21(cell.add(vec2(1, 1)));
  return mix(mix(a, b, fade.x), mix(c, d, fade.x), fade.y);
}

function fbm(p: Vec2Node): FloatNode {
  const p0 = p;
  const p1 = p.mul(2.03).add(vec2(17.1, -9.2));
  const p2 = p.mul(4.01).add(vec2(-5.7, 23.4));
  const p3 = p.mul(8.07).add(vec2(31.8, 11.1));
  return valueNoise(p0)
    .mul(0.52)
    .add(valueNoise(p1).mul(0.27))
    .add(valueNoise(p2).mul(0.14))
    .add(valueNoise(p3).mul(0.07));
}

function waveField(
  x: FloatNode,
  z: FloatNode,
  timeNode: UniformNode<"float">,
  swellNode: UniformNode<"float">,
  chopNode: UniformNode<"float">,
): { height: FloatNode; slopeX: FloatNode; slopeZ: FloatNode } {
  let height: FloatNode = float(0);
  let slopeX: FloatNode = float(0);
  let slopeZ: FloatNode = float(0);

  for (let i = 0; i < WAVES.length; i++) {
    const [dx, dz, wavelength, amplitude, phase] = WAVES[i];
    const k = TAU / wavelength;
    const speed = Math.sqrt(9.81 * k);
    const scale = i < 2 ? swellNode : mix(swellNode, chopNode, 0.65);
    const amp = float(amplitude).mul(scale);
    const theta = float(k * dx).mul(x)
      .add(float(k * dz).mul(z))
      .sub(float(speed).mul(timeNode))
      .add(phase);
    const cosine = cos(theta);

    height = height.add(amp.mul(sin(theta)));
    slopeX = slopeX.add(amp.mul(k * dx).mul(cosine));
    slopeZ = slopeZ.add(amp.mul(k * dz).mul(cosine));
  }

  return { height, slopeX, slopeZ };
}

function createOceanGeometry(): THREE.BufferGeometry {
  const vertexCount = (OCEAN_RINGS + 1) * OCEAN_SEGMENTS;
  const positions = new Float32Array(vertexCount * 3);
  let cursor = 0;

  for (let ring = 0; ring <= OCEAN_RINGS; ring++) {
    const radius = OCEAN_RADIUS * Math.pow(ring / OCEAN_RINGS, 1.62);
    for (let segment = 0; segment < OCEAN_SEGMENTS; segment++) {
      const angle = (segment / OCEAN_SEGMENTS) * TAU;
      positions[cursor++] = Math.cos(angle) * radius;
      positions[cursor++] = 0;
      positions[cursor++] = Math.sin(angle) * radius;
    }
  }

  const indices: number[] = [];
  for (let ring = 0; ring < OCEAN_RINGS; ring++) {
    for (let segment = 0; segment < OCEAN_SEGMENTS; segment++) {
      const next = (segment + 1) % OCEAN_SEGMENTS;
      const a = ring * OCEAN_SEGMENTS + segment;
      const b = ring * OCEAN_SEGMENTS + next;
      const c = (ring + 1) * OCEAN_SEGMENTS + segment;
      const d = (ring + 1) * OCEAN_SEGMENTS + next;
      indices.push(a, c, b, b, c, d);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setIndex(new THREE.Uint32BufferAttribute(indices, 1));
  geometry.computeBoundingSphere();
  return geometry;
}

function buildSkyMaterial(uniforms: OceanSkyUniforms): THREE.MeshBasicNodeMaterial {
  const material = new THREE.MeshBasicNodeMaterial();
  const polaris = vec3(POLARIS_DIR.x, POLARIS_DIR.y, POLARIS_DIR.z);

  material.side = THREE.BackSide;
  material.depthWrite = false;
  material.depthTest = false;
  material.fog = false;

  material.colorNode = (() => {
    const direction = normalize(positionWorld.sub(cameraPosition));
    const up = saturate(direction.y);
    const cosTheta = dot(direction, uniforms.uSunDir);
    const rayleighPhase = float(0.75).mul(float(1).add(cosTheta.mul(cosTheta)));
    const mieG = float(0.76);
    const mieDenom = float(1).add(mieG.mul(mieG)).sub(mieG.mul(2).mul(cosTheta));
    const miePhase = float(0.079577).mul(float(1).sub(mieG.mul(mieG))).div(pow(mieDenom, 1.5));

    const atmosphereBase = mix(
      uniforms.uSkyHorizon,
      uniforms.uSkyZenith,
      pow(up, 0.52),
    );
    const horizonHaze = float(1).sub(smoothstep(0, 0.28, direction.y))
      .mul(saturate(uniforms.uFogDensity.mul(900)))
      .mul(0.42);
    const atmosphere = mix(atmosphereBase, uniforms.uFogCol, horizonHaze)
      .add(uniforms.uAmbCol.mul(0.08));
    const rayleigh = vec3(0.15, 0.38, 0.86)
      .mul(rayleighPhase)
      .mul(float(0.19).add(float(1).sub(up).mul(0.33)));
    const horizonSun = pow(max(cosTheta, 0), 7).mul(float(1).sub(up));
    const mie = uniforms.uSunCol.mul(miePhase).mul(0.5);
    const warmHaze = uniforms.uSunCol.mul(horizonSun).mul(0.46);
    const sunDisc = smoothstep(0.99925, 0.99982, cosTheta)
      .mul(uniforms.uSunGlow)
      .mul(5.4);

    const skyUv = vec2(
      atan(direction.z, direction.x).div(TAU).add(0.5),
      asin(clamp(direction.y, -1, 1)).div(PI).add(0.5),
    );
    const cloudPlane = direction.xz.div(max(direction.y, 0.075));
    const cloudDrift = vec2(
      uniforms.uTime.mul(0.0045).add(uniforms.uWind.x.mul(0.0012)),
      uniforms.uTime.mul(-0.0018).add(uniforms.uWind.z.mul(0.0012)),
    );
    const cloudNoise = fbm(cloudPlane.mul(1.35).add(cloudDrift));
    const cloudRegion = valueNoise(cloudPlane.mul(0.31).add(vec2(9.2, -3.7)));
    const cloudThreshold = float(0.96).sub(uniforms.uCloud.mul(0.55)).add(cloudRegion.mul(0.17));
    const cloudMask = smoothstep(cloudThreshold, cloudThreshold.add(0.22), cloudNoise)
      .mul(smoothstep(0.015, 0.19, direction.y))
      .mul(float(1).sub(uniforms.uChartMode));
    const cloudShadow = mix(vec3(0.05, 0.09, 0.13), uniforms.uSunCol.mul(0.72), cloudNoise);
    const lightningFlicker = uniforms.uLightning.mul(
      pow(saturate(sin(uniforms.uTime.mul(13.7)).mul(sin(uniforms.uTime.mul(5.3)))), 6),
    );
    const cloudLit = cloudShadow.add(vec3(0.62, 0.76, 1).mul(lightningFlicker.mul(2.2)));

    const starGrid = skyUv.mul(vec2(260, 132));
    const starCell = floor(starGrid);
    const starLocal = fract(starGrid).sub(0.5);
    const starRandom = hash21(starCell.add(7.31));
    const starCore = float(1).sub(smoothstep(0.015, 0.15, length(starLocal)));
    const starGate = step(0.9915, starRandom);
    const twinkle = float(0.58).add(sin(uniforms.uTime.mul(starRandom.mul(2.8).add(0.7))).mul(0.42));
    const night = max(float(1).sub(smoothstep(-0.22, 0.13, uniforms.uSunDir.y)), uniforms.uStars);
    const milkyBand = exp(
      abs(direction.y.sub(0.18).sub(sin(direction.x.mul(3.1)).mul(0.06))).mul(-18),
    );
    const milkyNoise = valueNoise(skyUv.mul(vec2(42, 18)));
    const stars = vec3(0.62, 0.78, 1)
      .mul(starCore.mul(starGate).mul(twinkle).mul(6.2))
      .add(vec3(0.12, 0.2, 0.32).mul(milkyBand).mul(milkyNoise))
      .mul(uniforms.uStars)
      .mul(night)
      .mul(float(1).sub(uniforms.uChartMode.mul(0.45)));
    const polarisGlow = pow(max(dot(direction, polaris), 0), 780)
      .add(pow(max(dot(direction, polaris), 0), 38).mul(0.08))
      .mul(uniforms.uStars)
      .mul(night);

    const chartNoise = fbm(skyUv.mul(vec2(18, 9)).add(vec2(3.1, 7.4)));
    const chartBase = mix(
      vec3(0.15, 0.061, 0.024),
      vec3(0.48, 0.25, 0.09),
      saturate(up.mul(1.4).add(chartNoise.mul(0.28))),
    );
    const chartCell = abs(fract(skyUv.mul(vec2(24, 12))).sub(0.5));
    const chartGrid = smoothstep(0.475, 0.495, max(chartCell.x, chartCell.y));
    const chartGlow = exp(length(skyUv.sub(0.5)).mul(-3.2))
      .mul(float(0.74).add(sin(uniforms.uTime.mul(1.7)).mul(0.12)));
    const chartSky = chartBase
      .add(vec3(0.92, 0.48, 0.13).mul(chartGlow.mul(0.28)))
      .add(vec3(0.44, 0.28, 0.12).mul(chartGrid.mul(0.22)));

    let color = atmosphere
      .add(rayleigh.mul(0.27))
      .add(mie)
      .add(warmHaze)
      .add(uniforms.uSunCol.mul(sunDisc));
    color = mix(color, cloudLit, cloudMask);
    color = color.add(stars).add(vec3(0.74, 0.86, 1).mul(polarisGlow.mul(3.5)));
    color = color.add(vec3(0.68, 0.82, 1).mul(lightningFlicker.mul(uniforms.uLightning).mul(0.32)));
    return mix(color, chartSky, saturate(uniforms.uChartMode));
  })();

  return material;
}

function buildOceanMaterial(uniforms: OceanSkyUniforms): THREE.MeshBasicNodeMaterial {
  const material = new THREE.MeshBasicNodeMaterial();
  material.fog = true;
  material.side = THREE.FrontSide;

  const wave = waveField(
    positionWorld.x,
    positionWorld.z,
    uniforms.uTime,
    uniforms.uSwell,
    uniforms.uChop,
  );
  material.positionNode = vec3(
    positionLocal.x,
    positionLocal.y.add(wave.height),
    positionLocal.z,
  );

  material.colorNode = (() => {
    const waveNow = waveField(
      positionWorld.x,
      positionWorld.z,
      uniforms.uTime,
      uniforms.uSwell,
      uniforms.uChop,
    );
    const microA = fbm(positionWorld.xz.mul(0.19).add(vec2(uniforms.uTime.mul(0.24), uniforms.uTime.mul(-0.18))));
    const microB = fbm(positionWorld.xz.mul(0.46).add(vec2(uniforms.uTime.mul(-0.31), uniforms.uTime.mul(0.29))));
    const rippleX = sin(positionWorld.x.mul(0.61).add(positionWorld.z.mul(0.13)).add(uniforms.uTime.mul(1.9)))
      .mul(0.065)
      .add(microA.sub(0.5).mul(0.26))
      .add(microB.sub(0.5).mul(0.14));
    const rippleZ = cos(positionWorld.z.mul(0.53).sub(positionWorld.x.mul(0.09)).sub(uniforms.uTime.mul(1.4)))
      .mul(0.065)
      .add(microB.sub(0.5).mul(0.26))
      .sub(microA.sub(0.5).mul(0.14));
    const normal = normalize(vec3(
      waveNow.slopeX.mul(1.9).add(rippleX).negate(),
      1,
      waveNow.slopeZ.mul(1.9).add(rippleZ).negate(),
    ));
    const viewDir = normalize(cameraPosition.sub(positionWorld));
    const fresnel = pow(float(1).sub(max(dot(normal, viewDir), 0)), 5)
      .mul(0.98)
      .add(0.02);
    const reflected = reflect(viewDir.negate(), normal);
    const skyReflection = mix(
      uniforms.uSkyHorizon,
      uniforms.uSkyZenith,
      smoothstep(-0.22, 0.86, reflected.y),
    ).add(uniforms.uSunCol.mul(pow(max(dot(reflected, uniforms.uSunDir), 0), 24).mul(0.32)));

    const facing = saturate(normal.y.mul(0.62).add(0.3));
    const body = mix(uniforms.uWaterDeep, uniforms.uWaterShallow, facing);
    const base = mix(body, skyReflection, fresnel.mul(0.76));
    const sunSpec = pow(max(dot(reflected, uniforms.uSunDir), 0), 120)
      .mul(uniforms.uSunCol)
      .mul(uniforms.uSunGlow.mul(3.6))
      .add(pow(max(dot(reflected, uniforms.uSunDir), 0), 22).mul(uniforms.uSunCol).mul(uniforms.uSunGlow.mul(0.65)));

    const crest = smoothstep(0.12, 1.85, waveNow.height);
    const sunBehind = pow(max(dot(viewDir, uniforms.uSunDir.negate()), 0), 2.4);
    const crestLight = pow(max(dot(normal, uniforms.uSunDir), 0), 1.6);
    const sss = uniforms.uWaterScatter
      .mul(crest.mul(sunBehind.add(crestLight.mul(0.38))).mul(1.85));

    const foamNoise = valueNoise(positionWorld.xz.mul(0.38).add(vec2(uniforms.uTime.mul(0.09), uniforms.uTime.mul(-0.045))));
    const foamShape = smoothstep(
      0.48,
      0.84,
      crest.mul(0.72).add(foamNoise.mul(0.38)).add(length(vec2(waveNow.slopeX, waveNow.slopeZ)).mul(0.12)),
    );
    const rainRipple = valueNoise(positionWorld.xz.mul(2.7).add(uniforms.uTime.mul(0.75)))
      .mul(uniforms.uRain.mul(0.08));
    const foam = mix(vec3(0.56, 0.73, 0.75), vec3(0.96, 0.97, 0.9), foamNoise)
      .mul(foamShape.mul(uniforms.uFoam).mul(0.72).add(rainRipple));

    const paperNoise = fbm(positionWorld.xz.mul(vec2(0.19, 0.27)).add(vec2(4.1, -2.7)));
    const fibers = sin(positionWorld.x.mul(7.3).add(positionWorld.z.mul(2.1)))
      .mul(sin(positionWorld.z.mul(5.9).sub(positionWorld.x.mul(1.7))))
      .mul(0.5)
      .add(0.5)
      .mul(valueNoise(positionWorld.xz.mul(1.9)));
    const paper = mix(vec3(0.33, 0.18, 0.075), vec3(0.72, 0.51, 0.25), paperNoise);
    const gridCell = abs(fract(positionWorld.xz.mul(0.035)).sub(0.5));
    const chartGrid = smoothstep(0.476, 0.497, max(gridCell.x, gridCell.y));
    const fineGridCell = abs(fract(positionWorld.xz.mul(0.13)).sub(0.5));
    const fineGrid = smoothstep(0.487, 0.499, max(fineGridCell.x, fineGridCell.y));
    const candleGlow = exp(length(positionWorld.xz.sub(cameraPosition.xz)).mul(-0.0038))
      .mul(float(0.78).add(sin(uniforms.uTime.mul(2.2)).mul(0.12)));
    const charted = paper
      .add(vec3(0.35, 0.24, 0.12).mul(fibers.mul(0.16)))
      .add(vec3(0.42, 0.26, 0.09).mul(chartGrid.mul(0.26)))
      .add(vec3(0.36, 0.22, 0.08).mul(fineGrid.mul(0.12)))
      .add(vec3(1, 0.46, 0.12).mul(candleGlow.mul(0.16)));

    const litWater = base
      .add(sss)
      .add(foam)
      .add(sunSpec)
      .add(uniforms.uSunCol.mul(uniforms.uLantern.mul(0.025)));
    return mix(litWater, charted, saturate(uniforms.uChartMode.mul(1.12)));
  })();

  return material;
}

export function createOceanSky(scene: THREE.Scene, seaGroup: THREE.Group): OceanSky {
  const uniforms: OceanSkyUniforms = {
    uTime: uniform(0).setName("uTime"),
    uSunDir: uniform(new THREE.Vector3(0.35, 0.42, -0.84).normalize()).setName("uSunDir"),
    uSunCol: uniform(new THREE.Vector3(1, 0.74, 0.44)).setName("uSunCol"),
    uSunGlow: uniform(1).setName("uSunGlow"),
    uSkyZenith: uniform(new THREE.Vector3(0.035, 0.12, 0.28)).setName("uSkyZenith"),
    uSkyHorizon: uniform(new THREE.Vector3(0.42, 0.56, 0.62)).setName("uSkyHorizon"),
    uAmbCol: uniform(new THREE.Vector3(0.24, 0.34, 0.38)).setName("uAmbCol"),
    uFogCol: uniform(new THREE.Vector3(0.22, 0.31, 0.34)).setName("uFogCol"),
    uFogDensity: uniform(0.00042).setName("uFogDensity"),
    uWaterDeep: uniform(new THREE.Vector3(0.008, 0.058, 0.09)).setName("uWaterDeep"),
    uWaterShallow: uniform(new THREE.Vector3(0.018, 0.19, 0.23)).setName("uWaterShallow"),
    uWaterScatter: uniform(new THREE.Vector3(0.07, 0.74, 0.49)).setName("uWaterScatter"),
    uSwell: uniform(1).setName("uSwell"),
    uChop: uniform(0.8).setName("uChop"),
    uFoam: uniform(0.7).setName("uFoam"),
    uCloud: uniform(0.55).setName("uCloud"),
    uStars: uniform(0).setName("uStars"),
    uLightning: uniform(0).setName("uLightning"),
    uLantern: uniform(0.4).setName("uLantern"),
    uChartMode: uniform(0).setName("uChartMode"),
    uRain: uniform(0).setName("uRain"),
    uWind: uniform(new THREE.Vector3(1.6, 0.2, -0.8)).setName("uWind"),
  };

  const sky = new THREE.Mesh(new THREE.SphereGeometry(5200, 72, 40), buildSkyMaterial(uniforms));
  sky.name = "AtmosphericSky";
  sky.frustumCulled = false;
  sky.renderOrder = -1000;
  scene.add(sky);

  const ocean = new THREE.Mesh(createOceanGeometry(), buildOceanMaterial(uniforms));
  ocean.name = "JadeIndigoOcean";
  ocean.frustumCulled = false;
  ocean.renderOrder = -500;
  seaGroup.add(ocean);

  const sun = new THREE.Vector3();
  const wind = new THREE.Vector3();

  return {
    uniforms,
    update(time: number, camera: THREE.Camera, env: EnvPreset): void {
      uniforms.uTime.value = time;
      sun.set(env.sunDir[0], env.sunDir[1], env.sunDir[2]);
      if (sun.lengthSq() === 0) sun.set(0.25, 0.4, -0.88);
      sun.normalize();
      wind.set(env.wind[0], env.wind[1], env.wind[2]);

      uniforms.uSunDir.value.copy(sun);
      uniforms.uSunCol.value.set(env.sunCol[0], env.sunCol[1], env.sunCol[2]);
      uniforms.uSunGlow.value = env.sunGlow;
      uniforms.uSkyZenith.value.set(env.skyZenith[0], env.skyZenith[1], env.skyZenith[2]);
      uniforms.uSkyHorizon.value.set(env.skyHorizon[0], env.skyHorizon[1], env.skyHorizon[2]);
      uniforms.uAmbCol.value.set(env.ambCol[0], env.ambCol[1], env.ambCol[2]);
      uniforms.uFogCol.value.set(env.fogCol[0], env.fogCol[1], env.fogCol[2]);
      uniforms.uFogDensity.value = env.fogDensity;
      uniforms.uWaterDeep.value.set(env.waterDeep[0], env.waterDeep[1], env.waterDeep[2]);
      uniforms.uWaterShallow.value.set(env.waterShallow[0], env.waterShallow[1], env.waterShallow[2]);
      uniforms.uWaterScatter.value.set(env.waterScatter[0], env.waterScatter[1], env.waterScatter[2]);
      uniforms.uSwell.value = env.swell;
      uniforms.uChop.value = env.chop;
      uniforms.uFoam.value = env.foam;
      uniforms.uCloud.value = env.cloud;
      uniforms.uStars.value = env.stars;
      uniforms.uLightning.value = env.lightning;
      uniforms.uLantern.value = env.lanternGlow;
      uniforms.uChartMode.value = env.chartMode;
      uniforms.uRain.value = env.rain;
      uniforms.uWind.value.copy(wind);

      sky.position.copy(camera.position);
      ocean.position.x = camera.position.x;
      ocean.position.z = camera.position.z;
    },
  };
}
