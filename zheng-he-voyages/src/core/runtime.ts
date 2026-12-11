/**
 * [INPUT]: 依赖 three/webgpu 的 WebGPURenderer、PostProcessing 与灯光；依赖 three/tsl 的合成节点；依赖核心海天、粒子与类型契约。
 * [OUTPUT]: 提供 createRenderSystem，组装场景、相机、灯光、OceanSky、3072 粒 compute 粒子与电影后期。
 * [POS]: core/ 的渲染总装入口；main.ts 调用一次并在每帧把环境、时间、淡入淡出与闪光送入此系统。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */
import * as THREE from "three/webgpu";
import type { UniformNode } from "three/tsl";
import {
  float,
  hash,
  length,
  luminance,
  mix,
  pass,
  saturate,
  screenCoordinate,
  screenUV,
  smoothstep,
  uniform,
  vec3,
  vec4,
} from "three/tsl";
import { bloom } from "three/addons/tsl/display/BloomNode.js";
import { createOceanSky } from "./oceanSky";
import { createParticleSystem } from "./particles";
import type { EnvPreset, RenderSystem, Vec3Tuple } from "./types";

interface PostUniforms {
  uTime: UniformNode<"float">;
  uBloomStrength: UniformNode<"float">;
  uBloomThreshold: UniformNode<"float">;
  uVignette: UniformNode<"float">;
  uGrain: UniformNode<"float">;
  uFade: UniformNode<"float">;
  uFlash: UniformNode<"float">;
}

function setColor(target: THREE.Color, value: Vec3Tuple): void {
  target.setRGB(value[0], value[1], value[2]);
}

function normalizeDirection(value: Vec3Tuple, out: THREE.Vector3): THREE.Vector3 {
  out.set(value[0], value[1], value[2]);
  if (out.lengthSq() === 0) out.set(0.25, 0.4, -0.88);
  return out.normalize();
}

function createPostProcessing(
  renderer: THREE.WebGPURenderer,
  scene: THREE.Scene,
  camera: THREE.PerspectiveCamera,
): { post: THREE.PostProcessing; uniforms: PostUniforms } {
  const uniforms: PostUniforms = {
    uTime: uniform(0).setName("uPostTime"),
    uBloomStrength: uniform(0.72).setName("uBloomStrength"),
    uBloomThreshold: uniform(0.72).setName("uBloomThreshold"),
    uVignette: uniform(0.62).setName("uVignette"),
    uGrain: uniform(0.16).setName("uGrain"),
    uFade: uniform(0).setName("uFade"),
    uFlash: uniform(0).setName("uFlash"),
  };

  const post = new THREE.PostProcessing(renderer);
  const scenePass = pass(scene, camera);
  const sceneColor = scenePass.getTextureNode("output");
  const bloomPass = bloom(
    sceneColor,
    uniforms.uBloomStrength,
    0.68,
    uniforms.uBloomThreshold,
  );
  bloomPass.smoothWidth.value = 0.018;
  bloomPass.bloomTintColors[0].setRGB(1.0, 0.86, 0.68);
  bloomPass.bloomTintColors[1].setRGB(1.0, 0.78, 0.55);
  bloomPass.bloomTintColors[2].setRGB(0.96, 0.74, 0.56);
  bloomPass.bloomTintColors[3].setRGB(0.8, 0.73, 0.66);
  bloomPass.bloomTintColors[4].setRGB(0.66, 0.74, 0.8);

  const composite = sceneColor.add(bloomPass);
  const luma = saturate(luminance(composite.rgb));
  const warmGrade = composite.rgb.mul(vec3(1.035, 1.0, 0.925));
  const graded = mix(composite.rgb, warmGrade, luma.mul(0.32));
  const flashColor = mix(graded, vec3(0.92, 0.96, 1), saturate(uniforms.uFlash).mul(0.72));
  const vignetteDistance = length(screenUV.sub(0.5));
  const vignette = float(1).sub(
    smoothstep(0.24, 0.76, vignetteDistance).mul(uniforms.uVignette),
  );
  const grain = hash(
    screenCoordinate.x
      .add(screenCoordinate.y.mul(17.13))
      .add(uniforms.uTime.mul(7.73)),
  ).sub(0.5).mul(uniforms.uGrain.mul(0.085));
  const faded = flashColor.mul(float(1).sub(saturate(uniforms.uFade)));
  const finalColor = faded.add(grain).mul(vignette);

  post.outputNode = vec4(finalColor, 1);
  return { post, uniforms };
}

export async function createRenderSystem(canvas: HTMLCanvasElement): Promise<RenderSystem> {
  const renderer = new THREE.WebGPURenderer({
    canvas,
    antialias: true,
    powerPreference: "high-performance",
  });
  await renderer.init();
  renderer.toneMapping = THREE.AgXToneMapping;
  renderer.toneMappingExposure = 1;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setClearColor(0x061016, 1);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x061016);
  const fog = new THREE.FogExp2(0x24383d, 0.00042);
  scene.fog = fog;

  const camera = new THREE.PerspectiveCamera(42, 16 / 9, 0.1, 7000);
  camera.position.set(0, 24, 72);
  camera.lookAt(0, 2, 0);

  const seaGroup = new THREE.Group();
  seaGroup.name = "Sea";
  scene.add(seaGroup);

  const sunLight = new THREE.DirectionalLight(0xffd6a0, 3.4);
  sunLight.name = "Sun";
  const sunTarget = new THREE.Object3D();
  sunTarget.name = "SunTarget";
  sunLight.target = sunTarget;
  scene.add(sunLight, sunTarget);

  const hemisphere = new THREE.HemisphereLight(0x8fb8ce, 0x0a2932, 1.35);
  hemisphere.name = "SeaAndSkyFill";
  scene.add(hemisphere);

  const shipLantern = new THREE.PointLight(0xff9a42, 18, 150, 2);
  shipLantern.name = "AmberShipLantern";
  shipLantern.position.set(0, 7, -30);
  seaGroup.add(shipLantern);

  const oceanSky = createOceanSky(scene, seaGroup);
  const particles = createParticleSystem(scene);
  const { post, uniforms: postUniforms } = createPostProcessing(renderer, scene, camera);

  const sunDirection = new THREE.Vector3();
  const sunColor = new THREE.Color();
  const skyColor = new THREE.Color();
  const groundColor = new THREE.Color();
  const fogColor = new THREE.Color();
  const lanternColor = new THREE.Color();
  const backend = renderer.backend as unknown as { isWebGPUBackend?: boolean };

  const applyEnv = (env: EnvPreset, time: number): void => {
    normalizeDirection(env.sunDir, sunDirection);
    setColor(sunColor, env.sunCol);
    setColor(skyColor, env.skyHorizon);
    setColor(groundColor, env.waterDeep);
    setColor(fogColor, env.fogCol);
    lanternColor.setRGB(1, 0.42, 0.1);

    const chartAttenuation = 1 - Math.min(Math.max(env.chartMode, 0), 1) * 0.52;
    sunLight.color.copy(sunColor);
    sunLight.intensity = (2.4 + env.sunGlow * 1.8) * chartAttenuation;
    sunLight.position.copy(sunDirection).multiplyScalar(620);
    sunTarget.position.set(0, 0, 0);

    hemisphere.color.copy(skyColor);
    hemisphere.groundColor.copy(groundColor);
    hemisphere.intensity = (0.9 + env.ambCol[0] * 0.4 + env.ambCol[1] * 0.35) * chartAttenuation;

    shipLantern.color.copy(lanternColor);
    shipLantern.intensity = env.lanternGlow * 42 * (1 - Math.min(env.chartMode, 1) * 0.28);

    fog.color.copy(fogColor);
    fog.density = env.fogDensity;

    renderer.toneMappingExposure = env.exposure;
    postUniforms.uTime.value = time;
    postUniforms.uBloomStrength.value = env.bloomStrength * (1 + env.lightning * 0.35);
    postUniforms.uBloomThreshold.value = env.bloomThreshold;
    postUniforms.uVignette.value = env.vignette;
    postUniforms.uGrain.value = env.grain;
    oceanSky.update(time, camera, env);
  };

  const resize = (w: number, h: number): void => {
    const width = Math.max(1, Math.floor(w));
    const height = Math.max(1, Math.floor(h));
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  };

  const initialWidth = canvas.clientWidth || canvas.width || 1280;
  const initialHeight = canvas.clientHeight || canvas.height || 720;
  resize(initialWidth, initialHeight);

  return {
    renderer,
    scene,
    camera,
    seaGroup,
    particles,
    isWebGPU: backend.isWebGPUBackend === true,
    applyEnv,
    resize,
    render(time: number, dt: number, env: EnvPreset, fade: number, flash: number): void {
      applyEnv(env, time);
      particles.mesh.position.x = camera.position.x;
      particles.mesh.position.z = camera.position.z;
      particles.update(renderer, time, Math.min(Math.max(dt, 0), 0.08), env);
      postUniforms.uFade.value = Math.min(Math.max(fade, 0), 1);
      postUniforms.uFlash.value = Math.min(Math.max(flash, 0), 1.5);
      post.render();
    },
  };
}
