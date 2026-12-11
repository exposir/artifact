/**
 * [INPUT]: 依赖 three/webgpu 的 WebGPU 渲染器、存储实例缓冲与节点材质；依赖 three/tsl 的 compute、storage 与实例节点；依赖 core/types 的 ParticleEmitter 与 EnvPreset。
 * [OUTPUT]: 提供 PARTICLE_COUNT 与 createParticleSystem，生成 3072 粒 GPU 海雾、宫灯火星、雨丝、星尘和浪花。
 * [POS]: core/ 的唯一 GPU 粒子发射器；runtime.ts 每帧派发 compute，world/ 与 film/ 只触发集中爆发。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */
import * as THREE from "three/webgpu";
type Node<_T = any> = any;
import {
  Fn,
  cameraPosition,
  cos,
  cross,
  float,
  fract,
  instanceIndex,
  length,
  max,
  normalize,
  positionLocal,
  select,
  sin,
  smoothstep,
  storage,
  uniform,
  uv,
  vec3,
  vec4,
} from "three/tsl";
import type { EnvPreset, ParticleEmitter } from "./types";

type FloatNode = Node<"float">;

export const PARTICLE_COUNT = 3072;

function random01(seed: FloatNode, salt: number): FloatNode {
  return fract(sin(seed.mul(12.9898).add(salt * 78.233)).mul(43758.5453123));
}

function createParticleGeometry(): THREE.InstancedBufferGeometry {
  const geometry = new THREE.InstancedBufferGeometry();
  const corners = new Float32Array([
    -0.5, -0.5, 0,
    0.5, -0.5, 0,
    0.5, 0.5, 0,
    -0.5, -0.5, 0,
    0.5, 0.5, 0,
    -0.5, 0.5, 0,
  ]);
  const uvs = new Float32Array([
    0, 0,
    1, 0,
    1, 1,
    0, 0,
    1, 1,
    0, 1,
  ]);
  geometry.setAttribute("position", new THREE.BufferAttribute(corners, 3));
  geometry.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
  geometry.instanceCount = PARTICLE_COUNT;
  return geometry;
}

export function createParticleSystem(scene: THREE.Scene): ParticleEmitter {
  const stateBuffer = new THREE.StorageInstancedBufferAttribute(
    new Float32Array(PARTICLE_COUNT * 4),
    4,
  );
  const velocityBuffer = new THREE.StorageInstancedBufferAttribute(
    new Float32Array(PARTICLE_COUNT * 4),
    4,
  );
  const metaBuffer = new THREE.StorageInstancedBufferAttribute(
    new Float32Array(PARTICLE_COUNT * 4),
    4,
  );

  const stateWrite = storage(stateBuffer, "vec4", PARTICLE_COUNT);
  const velocityWrite = storage(velocityBuffer, "vec4", PARTICLE_COUNT);
  const metaWrite = storage(metaBuffer, "vec4", PARTICLE_COUNT);

  const uTime = uniform(0).setName("uParticleTime");
  const uDt = uniform(0).setName("uParticleDt");
  const uWind = uniform(new THREE.Vector3(1.2, 0.1, -0.6)).setName("uParticleWind");
  const uRain = uniform(0).setName("uParticleRain");
  const uCloud = uniform(0.5).setName("uParticleCloud");
  const uStars = uniform(0).setName("uParticleStars");
  const uLantern = uniform(0.4).setName("uParticleLantern");
  const uAnchor = uniform(new THREE.Vector3()).setName("uParticleWorldAnchor");
  const uBurstOrigin = uniform(new THREE.Vector3()).setName("uBurstOrigin");
  const uBurstKind = uniform(1).setName("uBurstKind");
  const uBurstCount = uniform(0).setName("uBurstCount");
  const uBurstReady = uniform(0).setName("uBurstReady");

  const computeUpdate = Fn(() => {
    const state = stateWrite.element(instanceIndex);
    const velocity = velocityWrite.element(instanceIndex);
    const meta = metaWrite.element(instanceIndex);

    const currentAge = velocity.w;
    const currentLife = meta.y;
    const seed = meta.z;
    const stream = instanceIndex.toFloat().mul(0.173)
      .add(seed.mul(9.17))
      .add(uTime.mul(0.413));
    const r0 = random01(stream, 1.1);
    const r1 = random01(stream, 2.7);
    const r2 = random01(stream, 4.3);
    const r3 = random01(stream, 7.9);
    const r4 = random01(stream, 11.6);
    const r5 = random01(stream, 17.2);
    const r6 = random01(stream, 23.8);
    const r7 = random01(stream, 31.4);

    const proposedKind = select(
      r0.lessThan(0.34),
      0,
      select(
        r0.lessThan(0.53),
        1,
        select(r0.lessThan(0.72), 2, select(r0.lessThan(0.88), 3, 4)),
      ),
    );
    const isBurst = uBurstReady.greaterThan(0.5)
      .and(instanceIndex.toFloat().lessThan(uBurstCount));
    const needsSpawn = currentLife.lessThanEqual(0)
      .or(currentAge.greaterThanEqual(currentLife));
    const shouldSpawn = isBurst.or(needsSpawn);
    const spawnKind = select(isBurst, uBurstKind, proposedKind);

    const mistPosition = vec3(
      r1.sub(0.5).mul(145),
      float(1).add(r2.mul(16)),
      r3.sub(0.5).mul(145),
    );
    const lanternPosition = vec3(
      r2.sub(0.5).mul(54),
      float(2.4).add(r3.mul(11)),
      r4.sub(0.5).mul(54),
    );
    const rainPosition = vec3(
      r3.sub(0.5).mul(92),
      float(7).add(r4.mul(34)),
      r5.sub(0.5).mul(92),
    );
    const starPosition = vec3(
      r4.sub(0.5).mul(310),
      float(11).add(r5.mul(105)),
      r6.sub(0.5).mul(310),
    );
    const sprayPosition = vec3(
      r5.sub(0.5).mul(28),
      float(0.6).add(r6.mul(2.4)),
      r7.sub(0.5).mul(28),
    );
    const ambientPosition = select(
      spawnKind.lessThan(0.5),
      mistPosition,
      select(
        spawnKind.lessThan(1.5),
        lanternPosition,
        select(
          spawnKind.lessThan(2.5),
          rainPosition,
          select(spawnKind.lessThan(3.5), starPosition, sprayPosition),
        ),
      ),
    );

    const burstLantern = uBurstOrigin.add(vec3(
      r1.sub(0.5).mul(5.5),
      r2.mul(3.2),
      r3.sub(0.5).mul(5.5),
    ));
    const burstSpray = uBurstOrigin.add(vec3(
      r4.sub(0.5).mul(7),
      r5.mul(1.2),
      r6.sub(0.5).mul(7),
    ));
    const burstPosition = select(spawnKind.lessThan(2.5), burstLantern, burstSpray);
    const spawnPosition = select(isBurst, burstPosition, ambientPosition);

    const mistVelocity = vec3(r2.sub(0.5).mul(0.24), float(0.12).add(r3.mul(0.18)), r4.sub(0.5).mul(0.24));
    const lanternVelocity = vec3(r3.sub(0.5).mul(0.34), float(0.42).add(r4.mul(0.55)), r5.sub(0.5).mul(0.34));
    const rainVelocity = vec3(uWind.x.mul(0.16), float(-13).sub(r5.mul(9)), uWind.z.mul(0.16));
    const starVelocity = vec3(r5.sub(0.5).mul(0.05), r6.mul(0.05), r7.sub(0.5).mul(0.05));
    const sprayVelocity = vec3(r6.sub(0.5).mul(3.4), float(2.2).add(r7.mul(3.6)), r1.sub(0.5).mul(3.4));
    const ambientVelocity = select(
      spawnKind.lessThan(0.5),
      mistVelocity,
      select(
        spawnKind.lessThan(1.5),
        lanternVelocity,
        select(
          spawnKind.lessThan(2.5),
          rainVelocity,
          select(spawnKind.lessThan(3.5), starVelocity, sprayVelocity),
        ),
      ),
    );
    const burstVelocity = select(
      spawnKind.lessThan(2.5),
      vec3(r2.sub(0.5).mul(1.5), float(1.5).add(r3.mul(2.9)), r4.sub(0.5).mul(1.5)),
      vec3(r5.sub(0.5).mul(6), float(3.8).add(r6.mul(4.8)), r7.sub(0.5).mul(6)),
    );
    const spawnVelocity = select(isBurst, burstVelocity, ambientVelocity);

    const ambientLife = select(
      spawnKind.lessThan(0.5),
      float(14).add(r7.mul(12)),
      select(
        spawnKind.lessThan(1.5),
        float(5).add(r7.mul(6)),
        select(
          spawnKind.lessThan(2.5),
          float(2).add(r7.mul(2.1)),
          select(spawnKind.lessThan(3.5), float(13).add(r7.mul(20)), float(1.4).add(r7.mul(1.9))),
        ),
      ),
    );
    const spawnLife = select(isBurst, float(5.5).add(r7.mul(3.5)), ambientLife);
    const spawnSize = select(
      spawnKind.lessThan(0.5),
      float(0.8).add(r6.mul(2.2)),
      select(
        spawnKind.lessThan(1.5),
        float(0.18).add(r5.mul(0.34)),
        select(
          spawnKind.lessThan(2.5),
          float(0.05).add(r4.mul(0.07)),
          select(spawnKind.lessThan(3.5), float(0.12).add(r3.mul(0.24)), float(0.08).add(r2.mul(0.16))),
        ),
      ),
    );

    const kind = meta.x;
    const drag = select(
      kind.lessThan(0.5),
      0.84,
      select(kind.lessThan(1.5), 0.52, select(kind.lessThan(2.5), 0.12, select(kind.lessThan(3.5), 0.22, 0.34))),
    );
    const gravity = select(
      kind.lessThan(0.5),
      0,
      select(kind.lessThan(1.5), 0.18, select(kind.lessThan(2.5), -17, select(kind.lessThan(3.5), 0, -8.5))),
    );
    const windScale = select(kind.lessThan(0.5), 0.35, select(kind.lessThan(1.5), 0.62, select(kind.lessThan(2.5), 1.5, 0.06)));
    const swirlScale = select(kind.lessThan(0.5), 1, select(kind.lessThan(3.5), 0.22, 0));
    const swirl = vec3(
      sin(uTime.mul(0.37).add(seed.mul(19.1))).mul(0.13),
      0,
      cos(uTime.mul(0.31).add(seed.mul(23.7))).mul(0.13),
    ).mul(swirlScale);
    const acceleration = vec3(
      uWind.x.mul(windScale).add(swirl.x),
      gravity,
      uWind.z.mul(windScale).add(swirl.z),
    );
    const currentVelocity = velocity.xyz.mul(drag).add(acceleration.mul(uDt));
    const currentPosition = state.xyz.add(currentVelocity.mul(uDt));

    const nextAge = select(shouldSpawn, float(0), currentAge.add(uDt));
    const nextLife = select(shouldSpawn, spawnLife, currentLife);
    const nextKind = select(shouldSpawn, spawnKind, kind);
    const ageRatio = nextAge.div(max(nextLife, 0.001));
    const fade = smoothstep(0, 0.12, ageRatio).mul(float(1).sub(smoothstep(0.72, 1, ageRatio)));
    const byKind = select(
      nextKind.lessThan(0.5),
      uCloud.mul(0.38),
      select(
        nextKind.lessThan(1.5),
        uLantern.mul(0.84),
        select(
          nextKind.lessThan(2.5),
          uRain.mul(0.52),
          select(nextKind.lessThan(3.5), uStars.mul(0.78), 0.62),
        ),
      ),
    );
    const nextAlpha = fade.mul(byKind);
    const nextPosition = select(shouldSpawn, spawnPosition, currentPosition);
    const nextVelocity = select(shouldSpawn, spawnVelocity, currentVelocity);
    const nextSize = select(shouldSpawn, spawnSize, state.w);

    state.assign(vec4(nextPosition, nextSize));
    velocity.assign(vec4(nextVelocity, nextAge));
    meta.assign(vec4(nextKind, nextLife, meta.z, nextAlpha));
  })().compute(PARTICLE_COUNT).setName("ZhengHeParticleCompute");

  const stateRead = storage(stateBuffer, "vec4", PARTICLE_COUNT).toReadOnly();
  const metaRead = storage(metaBuffer, "vec4", PARTICLE_COUNT).toReadOnly();
  const geometry = createParticleGeometry();

  const buildBillboardPosition = (): Node<"vec3"> => {
    const particle = stateRead.element(instanceIndex);
    const meta = metaRead.element(instanceIndex);
    const toCamera = normalize(cameraPosition.sub(particle.xyz.add(uAnchor)));
    const right = normalize(cross(vec3(0, 1, 0), toCamera));
    const up = cross(toCamera, right);
    const kind = meta.x;
    const aspectX = select(
      kind.lessThan(0.5),
      0.88,
      select(kind.lessThan(1.5), 0.82, select(kind.lessThan(2.5), 0.18, select(kind.lessThan(3.5), 0.78, 0.62))),
    );
    const aspectY = select(
      kind.lessThan(0.5),
      0.78,
      select(kind.lessThan(1.5), 0.92, select(kind.lessThan(2.5), 2.8, select(kind.lessThan(3.5), 0.82, 0.48))),
    );
    const sizeScale = select(kind.lessThan(0.5), 0.22, select(kind.lessThan(2.5), 0.32, 0.24));
    const offset = right.mul(positionLocal.x.mul(particle.w).mul(sizeScale).mul(aspectX))
      .add(up.mul(positionLocal.y.mul(particle.w).mul(sizeScale).mul(aspectY)));
    return particle.xyz.add(offset);
  };

  const buildParticleColor = (): Node<"vec3"> => {
    const meta = metaRead.element(instanceIndex);
    const kind = meta.x;
    return select(
      kind.lessThan(0.5),
      vec3(0.46, 0.63, 0.67),
      select(
        kind.lessThan(1.5),
        vec3(1, 0.38, 0.075),
        select(
          kind.lessThan(2.5),
          vec3(0.34, 0.55, 0.66),
          select(kind.lessThan(3.5), vec3(0.62, 0.8, 1), vec3(0.72, 0.95, 0.91)),
        ),
      ),
    );
  };

  const buildParticleAlpha = (): FloatNode => {
    const particle = stateRead.element(instanceIndex);
    const meta = metaRead.element(instanceIndex);
    const camDist = length(cameraPosition.sub(particle.xyz.add(uAnchor)));
    const nearFade = smoothstep(24, 68, camDist);
    const radial = float(1).sub(smoothstep(0.08, 0.48, length(uv().sub(0.5))));
    return meta.w.mul(radial).mul(nearFade).mul(0.36);
  };

  const additiveMask = (): FloatNode => {
    const kind = metaRead.element(instanceIndex).x;
    const lantern = kind.greaterThan(0.5).and(kind.lessThan(1.5));
    const star = kind.greaterThan(2.5).and(kind.lessThan(3.5));
    return select(lantern.or(star), 1, 0);
  };

  const additiveMaterial = new THREE.MeshBasicNodeMaterial();
  additiveMaterial.transparent = true;
  additiveMaterial.depthWrite = false;
  additiveMaterial.depthTest = true;
  additiveMaterial.blending = THREE.AdditiveBlending;
  additiveMaterial.fog = false;
  additiveMaterial.positionNode = buildBillboardPosition();
  additiveMaterial.colorNode = buildParticleColor();
  additiveMaterial.opacityNode = buildParticleAlpha().mul(additiveMask());

  const softMaterial = new THREE.MeshBasicNodeMaterial();
  softMaterial.transparent = true;
  softMaterial.depthWrite = false;
  softMaterial.depthTest = true;
  softMaterial.blending = THREE.NormalBlending;
  softMaterial.fog = false;
  softMaterial.positionNode = buildBillboardPosition();
  softMaterial.colorNode = buildParticleColor();
  softMaterial.opacityNode = buildParticleAlpha().mul(float(1).sub(additiveMask()));

  const additiveMesh = new THREE.Mesh(geometry, additiveMaterial);
  additiveMesh.name = "WarmAndStarParticles";
  additiveMesh.frustumCulled = false;
  additiveMesh.renderOrder = 20;

  const softMesh = new THREE.Mesh(geometry, softMaterial);
  softMesh.name = "MistRainSprayParticles";
  softMesh.frustumCulled = false;
  softMesh.renderOrder = 19;

  const group = new THREE.Group();
  group.name = "ZhengHeGpuParticles";
  group.add(softMesh, additiveMesh);
  scene.add(group);

  return {
    mesh: group,
    update(renderer: THREE.WebGPURenderer, time: number, dt: number, env: EnvPreset): void {
      uTime.value = time;
      uDt.value = Math.min(dt, 0.05);
      uWind.value.set(env.wind[0], env.wind[1], env.wind[2]);
      uRain.value = env.rain;
      uCloud.value = env.cloud;
      uStars.value = env.stars;
      uLantern.value = env.lanternGlow;
      uAnchor.value.copy(group.position);
      const hadBurst = uBurstReady.value > 0.5;
      renderer.compute(computeUpdate);
      if (hadBurst) uBurstReady.value = 0;
    },
    burstLanterns(x: number, y: number, z: number, count: number): void {
      uBurstOrigin.value.set(x, y, z).sub(group.position);
      uBurstKind.value = 1;
      uBurstCount.value = Math.min(Math.max(count, 0), PARTICLE_COUNT);
      uBurstReady.value = 1;
    },
    burstSpray(x: number, y: number, z: number, count: number): void {
      uBurstOrigin.value.set(x, y, z).sub(group.position);
      uBurstKind.value = 4;
      uBurstCount.value = Math.min(Math.max(count, 0), PARTICLE_COUNT);
      uBurstReady.value = 1;
    },
    setStarField(strength: number): void {
      uStars.value = Math.max(0, strength);
    },
  };
}
