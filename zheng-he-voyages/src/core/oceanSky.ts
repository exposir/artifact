/**
 * [INPUT]: 依赖 three/webgpu 的场景、网格与节点材质；依赖 three/tsl；依赖 core/math 的 WAVES 与 core/types 的 EnvPreset。
 * [OUTPUT]: 提供 createOceanSky、OceanSky、OceanSkyUniforms，渲染油画云海天空、碎金波光大洋与宣纸古海图。
 * [POS]: core/ 电影级海天视觉单源；runtime.ts 创建并逐帧驱动，与船队波浪完全同频。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */
import * as THREE from "three/webgpu";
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
import type { EnvPreset, Vec3Tuple } from "./types";

type NodeAny = any;
type UniformAny = any;

export interface OceanSkyUniforms {
  uTime: UniformAny;
  uSunDir: UniformAny;
  uSunCol: UniformAny;
  uSunGlow: UniformAny;
  uSkyZenith: UniformAny;
  uSkyHorizon: UniformAny;
  uAmbCol: UniformAny;
  uFogCol: UniformAny;
  uFogDensity: UniformAny;
  uWaterDeep: UniformAny;
  uWaterShallow: UniformAny;
  uWaterScatter: UniformAny;
  uSwell: UniformAny;
  uChop: UniformAny;
  uFoam: UniformAny;
  uCloud: UniformAny;
  uStars: UniformAny;
  uLightning: UniformAny;
  uLantern: UniformAny;
  uChartMode: UniformAny;
  uRain: UniformAny;
  uWind: UniformAny;
}

export interface OceanSky {
  uniforms: OceanSkyUniforms;
  update(time: number, camera: THREE.Camera, env: EnvPreset): void;
}

const PI = Math.PI;
const TAU = Math.PI * 2;
const OCEAN_RADIUS = 5200;
const OCEAN_RINGS = 160;
const OCEAN_SEGMENTS = 440;
const POLARIS_DIR = new THREE.Vector3(0.08, 0.34, -0.936).normalize();

// Big Dipper (北斗七星) direction vectors around Polaris in northern sky
const DIPPER_DIRS = [
  new THREE.Vector3(-0.22, 0.44, -0.87).normalize(),
  new THREE.Vector3(-0.14, 0.47, -0.87).normalize(),
  new THREE.Vector3(-0.07, 0.43, -0.90).normalize(),
  new THREE.Vector3(0.01, 0.40, -0.916).normalize(),
  new THREE.Vector3(0.09, 0.38, -0.92).normalize(),
  new THREE.Vector3(0.11, 0.45, -0.885).normalize(),
  new THREE.Vector3(0.02, 0.47, -0.882).normalize(),
];

function hash21(p: NodeAny): NodeAny {
  return fract(sin(dot(p, vec2(127.1, 311.7))).mul(43758.5453123));
}

function valueNoise(p: NodeAny): NodeAny {
  const cell = floor(p);
  const local = fract(p);
  const fade = local.mul(local).mul(vec2(3, 3).sub(local.mul(2)));
  const a = hash21(cell);
  const b = hash21(cell.add(vec2(1, 0)));
  const c = hash21(cell.add(vec2(0, 1)));
  const d = hash21(cell.add(vec2(1, 1)));
  return mix(mix(a, b, fade.x), mix(c, d, fade.x), fade.y);
}

function fbm(p: NodeAny): NodeAny {
  const p0 = p;
  const p1 = p.mul(2.03).add(vec2(17.1, -9.2));
  const p2 = p.mul(4.07).add(vec2(-5.7, 23.4));
  const p3 = p.mul(8.11).add(vec2(31.8, 11.1));
  return valueNoise(p0)
    .mul(0.5)
    .add(valueNoise(p1).mul(0.26))
    .add(valueNoise(p2).mul(0.15))
    .add(valueNoise(p3).mul(0.09));
}

function waveField(
  x: NodeAny,
  z: NodeAny,
  timeNode: UniformAny,
  swellNode: UniformAny,
  chopNode: UniformAny,
): { height: NodeAny; slopeX: NodeAny; slopeZ: NodeAny } {
  let height: NodeAny = float(0);
  let slopeX: NodeAny = float(0);
  let slopeZ: NodeAny = float(0);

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
    const radius = OCEAN_RADIUS * Math.pow(ring / OCEAN_RINGS, 1.75);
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
      indices.push(a, b, c, b, d, c);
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

    // Rich 3-band painterly maritime sky gradient
    const skyMid = mix(uniforms.uSkyHorizon, uniforms.uSkyZenith, 0.42);
    const bandLow = mix(uniforms.uSkyHorizon, skyMid, smoothstep(0.0, 0.24, up));
    const atmosphere = mix(bandLow, uniforms.uSkyZenith, smoothstep(0.18, 0.85, up));

    // Smooth radial atmospheric Rayleigh/Mie sun scatter + crisp solar disk
    const horizonSun = pow(max(cosTheta, 0), 4.0).mul(exp(up.mul(-3.8))).mul(0.62);
    const mieHalo = pow(max(cosTheta, 0), 22.0).mul(0.42).add(pow(max(cosTheta, 0), 180.0).mul(1.35));
    const sunDisc = smoothstep(0.99925, 0.99982, cosTheta).mul(4.8);
    const sunContrib = uniforms.uSunCol
      .mul(horizonSun.add(mieHalo).add(sunDisc))
      .mul(uniforms.uSunGlow);

    // Smooth spherical-projected painterly cumulus clouds (ZERO horizon cone seam!)
    const elev = max(direction.y, 0.0);
    const domeFactor = float(1.0).div(elev.mul(1.45).add(0.28));
    const cloudPlane = direction.xz.mul(domeFactor);
    const drift1 = vec2(uniforms.uTime.mul(0.0035), uniforms.uTime.mul(-0.0018));
    const drift2 = vec2(uniforms.uTime.mul(-0.0022), uniforms.uTime.mul(0.0028));
    const c1 = fbm(cloudPlane.mul(0.55).add(drift1));
    const c2 = fbm(cloudPlane.mul(1.35).add(drift2).add(vec2(c1.mul(0.75), c1.mul(-0.55))));
    const cloudDensity = c1.mul(0.58).add(c2.mul(0.42));
    const cloudThresh = float(0.64).sub(uniforms.uCloud.mul(0.30));
    const cloudMask = smoothstep(cloudThresh, cloudThresh.add(0.26), cloudDensity)
      .mul(smoothstep(0.02, 0.28, elev))
      .mul(float(1).sub(uniforms.uChartMode));

    const sunEdge = pow(max(cosTheta, 0), 4.0).mul(0.7).add(0.3);
    const cloudDark = mix(uniforms.uSkyZenith.mul(0.58), uniforms.uAmbCol.mul(0.38), 0.5);
    const cloudRim = mix(uniforms.uSkyHorizon.mul(0.95), uniforms.uSunCol.mul(1.22), sunEdge);
    const cloudLit = mix(cloudDark, cloudRim, smoothstep(cloudThresh, cloudThresh.add(0.34), c2.mul(0.72).add(c1.mul(0.28))));

    const lightningFlicker = uniforms.uLightning.mul(
      pow(saturate(sin(uniforms.uTime.mul(14.3)).mul(sin(uniforms.uTime.mul(5.7)))), 5),
    );
    const cloudFinal = cloudLit.add(vec3(0.65, 0.8, 1.0).mul(lightningFlicker.mul(2.4)));

    // Crisp multi-layer starfield + Milky Way band + Polaris & Big Dipper
    const skyUv = vec2(
      atan(direction.z, direction.x).div(TAU).add(0.5),
      asin(clamp(direction.y, -1, 1)).div(PI).add(0.5),
    );
    const starGrid1 = skyUv.mul(vec2(520, 260));
    const cell1 = floor(starGrid1);
    const frac1 = fract(starGrid1).sub(0.5);
    const r1 = hash21(cell1.add(3.17));
    const s1 = float(1).sub(smoothstep(0.015, 0.16, length(frac1))).mul(step(0.962, r1));
    const tw1 = float(0.55).add(sin(uniforms.uTime.mul(r1.mul(3.8).add(0.7)).add(r1.mul(52))).mul(0.45));

    const starGrid2 = skyUv.mul(vec2(220, 110));
    const cell2 = floor(starGrid2);
    const frac2 = fract(starGrid2).sub(0.5);
    const r2 = hash21(cell2.add(19.4));
    const s2 = float(1).sub(smoothstep(0.012, 0.14, length(frac2))).mul(step(0.985, r2));

    const mwCoord = direction.y.sub(0.34).add(direction.x.mul(0.52));
    const mwNoise = fbm(skyUv.mul(vec2(24, 12)).add(vec2(1.4, -0.7)));
    const milkyBand = exp(mwCoord.mul(mwCoord).mul(-18)).mul(smoothstep(0.28, 0.85, mwNoise));

    // Polaris & Big Dipper navigational stars
    let navStars: NodeAny = pow(max(dot(direction, polaris), 0), 1600).mul(5.5)
      .add(pow(max(dot(direction, polaris), 0), 90).mul(0.32));
    for (const d of DIPPER_DIRS) {
      const dv = vec3(d.x, d.y, d.z);
      navStars = navStars.add(pow(max(dot(direction, dv), 0), 2200).mul(3.4));
    }

    const starVis = uniforms.uStars.mul(smoothstep(0.0, 0.12, direction.y)).mul(float(1).sub(uniforms.uChartMode));
    const starsColor = vec3(0.86, 0.92, 1.0)
      .mul(s1.mul(tw1).mul(2.8).add(s2.mul(4.2)))
      .add(vec3(0.28, 0.42, 0.68).mul(milkyBand).mul(0.68))
      .add(vec3(1.0, 0.92, 0.72).mul(navStars))
      .mul(starVis);

    // Antique silk sky backdrop during map chart mode
    const chartSky = vec3(0.075, 0.056, 0.038);

    let color: NodeAny = atmosphere.add(sunContrib);
    color = mix(color, cloudFinal, cloudMask.mul(0.88));
    color = color.add(starsColor);
    color = color.add(vec3(0.65, 0.82, 1.0).mul(lightningFlicker.mul(0.28)));
    return mix(color, chartSky, saturate(uniforms.uChartMode));
  })();

  return material;
}

function buildOceanMaterial(uniforms: OceanSkyUniforms): THREE.MeshBasicNodeMaterial {
  const material = new THREE.MeshBasicNodeMaterial();
  // Custom atmospheric perspective inside fragment prevents uniform fog washout!
  material.fog = false;
  material.side = THREE.DoubleSide;

  const wave = waveField(
    positionWorld.x,
    positionWorld.z,
    uniforms.uTime,
    uniforms.uSwell,
    uniforms.uChop,
  );
  material.positionNode = vec3(
    positionLocal.x,
    positionLocal.y.add(wave.height.mul(float(1).sub(uniforms.uChartMode.mul(0.95)))),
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

    const viewVec = cameraPosition.sub(positionWorld);
    const dist = length(viewVec);
    const viewDir = normalize(viewVec);
    // Distance attenuation keeps crisp glitter close up & prevents distant aliasing
    const detailFade = float(1).sub(smoothstep(260, 2200, dist));

    // True spatial-derivative choppy wave heightfield (sharp crests, deep shadowed troughs from ANY angle!)
    const chopHeight = (p: NodeAny): NodeAny => {
      const w1 = sin(dot(p, vec2(0.18, 0.09)).sub(uniforms.uTime.mul(1.45))).mul(0.36);
      const w2 = sin(dot(p, vec2(-0.14, 0.24)).sub(uniforms.uTime.mul(1.85))).mul(0.24);
      const w3 = sin(dot(p, vec2(0.42, -0.29)).sub(uniforms.uTime.mul(2.35))).mul(0.12);
      const n1 = fbm(p.mul(0.085).add(vec2(uniforms.uTime.mul(0.16), uniforms.uTime.mul(-0.11))));
      const n2 = fbm(p.mul(0.24).add(vec2(uniforms.uTime.mul(-0.22), uniforms.uTime.mul(0.19))));
      const ridge1 = float(1).sub(abs(n1.mul(2).sub(1)));
      const ridge2 = float(1).sub(abs(n2.mul(2).sub(1)));
      return w1.add(w2).add(w3).add(ridge1.mul(ridge1).mul(0.95)).add(ridge2.mul(ridge2).mul(0.45));
    };

    const eps = float(0.45);
    const hC = chopHeight(positionWorld.xz);
    const hX = chopHeight(positionWorld.xz.add(vec2(eps, 0)));
    const hZ = chopHeight(positionWorld.xz.add(vec2(0, eps)));
    const chopAmp = uniforms.uChop.mul(0.75).add(0.45).mul(detailFade);
    const dHx = hX.sub(hC).div(eps).mul(chopAmp);
    const dHz = hZ.sub(hC).div(eps).mul(chopAmp);

    const normal = normalize(vec3(
      waveNow.slopeX.mul(1.65).add(dHx).negate(),
      1.0,
      waveNow.slopeZ.mul(1.65).add(dHz).negate(),
    ));

    // Physical Schlick Fresnel
    const ndotv = max(dot(normal, viewDir), 0.001);
    const fresnel = float(0.03).add(float(0.97).mul(pow(float(1).sub(ndotv), 4.2)));

    // Crisp sky + warm sun reflection
    const reflected = reflect(viewDir.negate(), normal);
    const reflSky = mix(
      uniforms.uSkyHorizon.mul(0.82),
      uniforms.uSkyZenith.mul(0.9),
      smoothstep(-0.05, 0.65, max(reflected.y, 0)),
    );

    // Rich sunlit-vs-shadowed wave slope shading (gives immediate 3D liquid depth everywhere!)
    const sunFace = saturate(dot(normal, uniforms.uSunDir).mul(0.65).add(0.35));
    const troughToCrest = smoothstep(-0.6, 1.85, waveNow.height.add(hC.mul(0.85)));
    const deepTrough = uniforms.uWaterDeep.mul(0.32);
    const litWater = uniforms.uWaterShallow.mul(float(0.45).add(sunFace.mul(0.95)));
    const waterBody = mix(deepTrough, litWater, troughToCrest.mul(0.72).add(sunFace.mul(0.28)));

    // Emerald subsurface glow when light cuts through raised wave crests
    const sunBack = pow(max(dot(viewDir, uniforms.uSunDir.negate()), 0), 2.0);
    const sss = uniforms.uWaterScatter
      .mul(smoothstep(0.35, 1.75, waveNow.height.add(hC.mul(0.6))))
      .mul(sunBack.mul(1.35).add(sunFace.mul(0.42)))
      .mul(uniforms.uSunGlow.mul(0.55).add(0.35));

    // Iconic glittering golden sunpath across rippling ocean waves!
    const specAlign = max(dot(reflected, uniforms.uSunDir), 0);
    const glitterPin = pow(specAlign, 320).mul(16.0);
    const glitterMed = pow(specAlign, 48).mul(2.4);
    const glitterWide = pow(specAlign, 10).mul(0.28);
    const sunGlitter = uniforms.uSunCol
      .mul(glitterPin.add(glitterMed).add(glitterWide))
      .mul(uniforms.uSunGlow);

    // Crisp wind-driven whitecap foam on steep wave ridges
    const foamNoise = fbm(positionWorld.xz.mul(0.28).add(vec2(uniforms.uTime.mul(0.14), uniforms.uTime.mul(-0.09))));
    const steepness = length(vec2(dHx, dHz));
    const foamMask = smoothstep(0.72, 0.98, troughToCrest.mul(0.38).add(steepness.mul(0.48)).add(foamNoise.mul(0.34)))
      .mul(uniforms.uFoam)
      .mul(detailFade);
    const foamCol = mix(uniforms.uAmbCol.mul(1.05), vec3(0.94, 0.94, 0.9), 0.74).mul(foamMask.mul(0.62));

    // Combine deep body + SSS + Fresnel reflection + glitter + foam
    let oceanColor = mix(waterBody.add(sss), reflSky, fresnel.mul(0.68))
      .add(sunGlitter)
      .add(foamCol);

    // Gentle distance-only atmospheric horizon blend (never washes out foreground contrast!)
    const fogFactor = float(1).sub(exp(dist.mul(uniforms.uFogDensity).mul(-0.55)));
    const horizonCol = mix(uniforms.uFogCol, uniforms.uSkyHorizon, 0.55);
    oceanColor = mix(oceanColor, horizonCol, saturate(fogFactor));

    // Antique Ming Silk Sea Chart (坤舆宣纸古海图) with fine compass grid & warm candlelit vignette
    const pUv = positionWorld.xz;
    const paperFine = fbm(pUv.mul(0.0085).add(vec2(3.4, -2.1)));
    const paperBroad = valueNoise(pUv.mul(0.0018).add(vec2(-7.2, 5.1)));
    const silkBase = mix(
      vec3(0.24, 0.185, 0.118),
      vec3(0.38, 0.305, 0.205),
      saturate(paperFine.mul(0.55).add(paperBroad.mul(0.45))),
    );
    // Delicate Ming compass rhumb lines (hairline, subtle!)
    const gridCell = abs(fract(pUv.mul(0.0045)).sub(0.5));
    const hairline = smoothstep(0.488, 0.498, max(gridCell.x, gridCell.y));
    const candleDist = length(pUv.sub(cameraPosition.xz)).div(1850);
    const candleFalloff = exp(candleDist.mul(candleDist).mul(-1.25));
    const chartColor = silkBase
      .mul(float(0.32).add(candleFalloff.mul(0.82)))
      .add(vec3(0.68, 0.52, 0.28).mul(hairline).mul(0.13).mul(candleFalloff));

    return mix(oceanColor, chartColor, saturate(uniforms.uChartMode));
  })();

  return material;
}

function setVec3(target: THREE.Vector3, value: Vec3Tuple): void {
  target.set(value[0], value[1], value[2]);
}

function createUniforms(): OceanSkyUniforms {
  return {
    uTime: uniform(0).setName("uTime"),
    uSunDir: uniform(new THREE.Vector3(0.55, 0.18, -0.82).normalize()).setName("uSunDir"),
    uSunCol: uniform(new THREE.Vector3(1, 0.65, 0.3)).setName("uSunCol"),
    uSunGlow: uniform(1).setName("uSunGlow"),
    uSkyZenith: uniform(new THREE.Vector3(0.06, 0.12, 0.24)).setName("uSkyZenith"),
    uSkyHorizon: uniform(new THREE.Vector3(0.85, 0.48, 0.22)).setName("uSkyHorizon"),
    uAmbCol: uniform(new THREE.Vector3(0.32, 0.28, 0.24)).setName("uAmbCol"),
    uFogCol: uniform(new THREE.Vector3(0.55, 0.38, 0.24)).setName("uFogCol"),
    uFogDensity: uniform(0.0005).setName("uFogDensity"),
    uWaterDeep: uniform(new THREE.Vector3(0.008, 0.045, 0.068)).setName("uWaterDeep"),
    uWaterShallow: uniform(new THREE.Vector3(0.025, 0.16, 0.17)).setName("uWaterShallow"),
    uWaterScatter: uniform(new THREE.Vector3(0.05, 0.38, 0.34)).setName("uWaterScatter"),
    uSwell: uniform(0.85).setName("uSwell"),
    uChop: uniform(0.45).setName("uChop"),
    uFoam: uniform(0.35).setName("uFoam"),
    uCloud: uniform(0.42).setName("uCloud"),
    uStars: uniform(0).setName("uStars"),
    uLightning: uniform(0).setName("uLightning"),
    uLantern: uniform(0.5).setName("uLantern"),
    uChartMode: uniform(0).setName("uChartMode"),
    uRain: uniform(0).setName("uRain"),
    uWind: uniform(new THREE.Vector3(0.8, 0, -0.5)).setName("uWind"),
  };
}

export function createOceanSky(scene: THREE.Scene, seaGroup: THREE.Group): OceanSky {
  const uniforms = createUniforms();
  const sky = new THREE.Mesh(new THREE.SphereGeometry(5600, 48, 24), buildSkyMaterial(uniforms));
  sky.name = "AtmosphericSky";
  sky.frustumCulled = false;
  sky.renderOrder = -100;
  scene.add(sky);

  const ocean = new THREE.Mesh(createOceanGeometry(), buildOceanMaterial(uniforms));
  ocean.name = "MingOcean";
  ocean.frustumCulled = false;
  ocean.renderOrder = -20;
  seaGroup.add(ocean);

  const sunDirection = new THREE.Vector3();

  return {
    uniforms,
    update(time: number, camera: THREE.Camera, env: EnvPreset): void {
      uniforms.uTime.value = time;
      sunDirection.set(env.sunDir[0], env.sunDir[1], env.sunDir[2]);
      if (sunDirection.lengthSq() === 0) sunDirection.set(0.5, 0.25, -0.8);
      sunDirection.normalize();
      (uniforms.uSunDir.value as THREE.Vector3).copy(sunDirection);
      setVec3(uniforms.uSunCol.value as THREE.Vector3, env.sunCol);
      uniforms.uSunGlow.value = env.sunGlow;
      setVec3(uniforms.uSkyZenith.value as THREE.Vector3, env.skyZenith);
      setVec3(uniforms.uSkyHorizon.value as THREE.Vector3, env.skyHorizon);
      setVec3(uniforms.uAmbCol.value as THREE.Vector3, env.ambCol);
      setVec3(uniforms.uFogCol.value as THREE.Vector3, env.fogCol);
      uniforms.uFogDensity.value = env.fogDensity;
      setVec3(uniforms.uWaterDeep.value as THREE.Vector3, env.waterDeep);
      setVec3(uniforms.uWaterShallow.value as THREE.Vector3, env.waterShallow);
      setVec3(uniforms.uWaterScatter.value as THREE.Vector3, env.waterScatter);
      uniforms.uSwell.value = env.swell;
      uniforms.uChop.value = env.chop;
      uniforms.uFoam.value = env.foam;
      uniforms.uCloud.value = env.cloud;
      uniforms.uStars.value = env.stars;
      uniforms.uLightning.value = env.lightning;
      uniforms.uLantern.value = env.lanternGlow;
      uniforms.uChartMode.value = env.chartMode;
      uniforms.uRain.value = env.rain;
      setVec3(uniforms.uWind.value as THREE.Vector3, env.wind);

      sky.position.copy(camera.position);
      ocean.position.set(camera.position.x, 0, camera.position.z);
    },
  };
}
