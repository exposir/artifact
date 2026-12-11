import * as THREE from "three";
import { GLSL_COLOR } from "../engine/gfx";
import { createCanvasLayer } from "../engine/view";
import { drawMetrSlide } from "../shared/metrChart";
import { easeInOutCubic, easeOutCubic, lerp, mulberry32, projectQuadUV, smoothstep } from "../engine/math";
import type { PortalQuad, SceneDef } from "../engine/types";

/**
 * Scene 02 — The real chart (#tower-2)
 * Salt flat mirror reflection, volumetric warm dusk sky, soaring instanced bird flock,
 * solitary human figure on the horizon, and the towering white monolith carrying
 * the METR exponential autonomy curve rising into the clouds.
 */
export const sceneTower: SceneDef = {
  id: "tower",
  title: "The real chart",
  enterWith: "portal-in",
  hud: { font: "monoMed", color: (s) => (s.p[3] > 0.2 ? "#ffffff" : "#2e353d") },
  beats: [
    { dur: 2.2, hold: 3.5, page: "21" },
    { dur: 2.8, hold: 4.0, page: "34" },
    { dur: 3.8, hold: 4.0, page: "55" },
    { dur: 3.5, hold: 4.0, page: "89" }
  ],
  notes: [
    "Put the boring chart in the real world. Horizontal axis: years 2019 to 2027. Vertical axis: how long a software task an AI can finish on its own.",
    "At GPT-4 in 2023, it was 4 minutes. Then 2024 and 2025 turn straight up.",
    "Look up. The task horizon has been doubling roughly every 3.6 to 7 months—not a gentle slope, a cliff.",
    "From ground level it looks like a neat slide. Step back and the slide is a skyscraper disappearing into the clouds."
  ],
  create({ gfx, text }) {
    const hdrRt = gfx.target({ scale: 1, depth: true, type: THREE.HalfFloatType });
    const skyRt = gfx.target({ scale: 1, type: THREE.HalfFloatType });

    // 1. Procedural dusk sky + distant salt-flat mountain haze + drifting clouds
    const skyPass = gfx.pass(
      GLSL_COLOR +
      `uniform float uPitch, uElev, uTime2;
      void main() {
        vec2 uv = vUv;
        float h = uv.y + uPitch * 0.42;
        vec3 zenith = vec3(0.24, 0.37, 0.56);
        vec3 mid = vec3(0.55, 0.62, 0.72);
        vec3 horizon = vec3(0.93, 0.84, 0.73);
        vec3 warmGlow = vec3(0.98, 0.86, 0.70);

        vec3 col = mix(horizon, mid, smoothstep(0.14, 0.52, h));
        col = mix(col, zenith, smoothstep(0.45, 0.98, h));

        // Warm sun haze on the right horizon
        vec2 sunPos = vec2(0.86, 0.24 - uPitch * 0.42);
        float sunD = length((uv - sunPos) * vec2(uRes.x / uRes.y, 1.0));
        col += warmGlow * exp(-sunD * 2.1) * 0.28;

        // Soft drifting clouds
        vec2 cUv = vec2(uv.x * 2.4 + uTime2 * 0.008, (uv.y - 0.2) * 5.2 + uElev * 0.6);
        float cloud = smoothstep(0.47, 0.76, fbm(cUv));
        float cloudBand = smoothstep(0.18, 0.38, h) * (1.0 - smoothstep(0.75, 1.05, h));
        col = mix(col, vec3(0.96, 0.93, 0.90), cloud * cloudBand * 0.52);

        // Distant mountain ridge silhouette along the horizon
        float ridgeY = 0.23 - uPitch * 0.42 + 0.012 * fbm(vec2(uv.x * 7.0, 1.3));
        float ridge = 1.0 - smoothstep(ridgeY - 0.004, ridgeY + 0.012, uv.y);
        vec3 ridgeCol = vec3(0.79, 0.74, 0.70);
        col = mix(col, ridgeCol, ridge * 0.45 * smoothstep(0.0, 0.22, uv.y));

        o = vec4(col, 1.0);
      }`,
      { uPitch: 0, uElev: 0, uTime2: 0 }
    );

    // 2. Three.js 3D scene: towering METR monolith, mirrored reflection, salt-flat crust, birds, silhouette person
    const scene = new THREE.Scene();
    const cam = new THREE.PerspectiveCamera(40, 16 / 9, 0.1, 400);

    // High-res METR chart texture on monolith front face
    const chartLayer = createCanvasLayer(2048, 1280);
    let lastRevealKey = "";
    function updateChart(reveal: number, full: number): void {
      const key = `${reveal.toFixed(2)}:${full.toFixed(2)}`;
      if (key === lastRevealKey) return;
      lastRevealKey = key;
      drawMetrSlide(chartLayer.ctx, 2048, 1280, { reveal, showFullCurve: full });
      chartLayer.tex.needsUpdate = true;
    }
    updateChart(1, 0);

    // Monolith slab (slightly tilted like a monumental sculpture emerging from the salt flat)
    const monolithW = 9.2;
    const monolithH = 5.75;
    const monolithGeo = new THREE.BoxGeometry(monolithW, monolithH, 0.42);
    const sideMat = new THREE.MeshBasicMaterial({ color: 0xe6dfd6 });
    const faceMat = new THREE.MeshBasicMaterial({ map: chartLayer.tex });
    const monolith = new THREE.Mesh(monolithGeo, [sideMat, sideMat, sideMat, sideMat, faceMat, sideMat]);
    monolith.position.set(0.7, monolithH * 0.5 - 0.2, 0);
    monolith.rotation.y = -0.09;
    scene.add(monolith);

    // Upper tower extension rising into the sky on beats 2-3
    const extLayer = createCanvasLayer(1024, 2048);
    {
      const c = extLayer.ctx;
      c.fillStyle = "#f2eee8";
      c.fillRect(0, 0, 1024, 2048);
      c.strokeStyle = "rgba(30,28,26,0.12)";
      c.lineWidth = 3;
      for (let i = 1; i <= 14; i++) {
        const y = 2048 - i * 140;
        c.beginPath();
        c.moveTo(70, y);
        c.lineTo(954, y);
        c.stroke();
      }
      // Vertical vermilion rocket line shooting upward
      c.strokeStyle = "#d94520";
      c.lineWidth = 10;
      c.beginPath();
      c.moveTo(748, 2048);
      c.quadraticCurveTo(762, 1100, 774, 0);
      c.stroke();
      extLayer.tex.needsUpdate = true;
    }
    const extGeo = new THREE.BoxGeometry(monolithW, 24, 0.42);
    const extFaceMat = new THREE.MeshBasicMaterial({ map: extLayer.tex });
    const extTower = new THREE.Mesh(extGeo, [sideMat, sideMat, sideMat, sideMat, extFaceMat, sideMat]);
    extTower.position.set(0.7, monolithH + 12 - 0.21, 0);
    extTower.rotation.y = -0.09;
    extTower.visible = false;
    scene.add(extTower);

    // Planar mirrored reflection of the monolith beneath y = 0
    const reflFaceMat = new THREE.MeshBasicMaterial({
      map: chartLayer.tex,
      transparent: true,
      opacity: 0.34
    });
    const reflMonolith = new THREE.Mesh(new THREE.PlaneGeometry(monolithW, monolithH), reflFaceMat);
    reflMonolith.position.set(0.7, -monolithH * 0.5 + 0.12, 0.22);
    reflMonolith.rotation.y = -0.09;
    reflMonolith.scale.y = -1;
    scene.add(reflMonolith);

    // Salt flat water & polygonal crust ground plane
    const floorMat = new THREE.RawShaderMaterial({
      glslVersion: THREE.GLSL3,
      transparent: true,
      depthWrite: false,
      uniforms: {
        uTime: { value: 0 }
      },
      vertexShader: `precision highp float;
        in vec3 position;
        in vec2 uv;
        uniform mat4 projectionMatrix, modelViewMatrix, modelMatrix;
        out vec3 vWorld;
        void main() {
          vWorld = (modelMatrix * vec4(position, 1.0)).xyz;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }`,
      fragmentShader:
        "precision highp float;\n" +
        GLSL_COLOR +
        `
        in vec3 vWorld;
        out vec4 o;
        uniform float uTime;
        // Voronoi edge distance for authentic Salar de Uyuni hexagonal salt ridges
        float voronoiEdge(vec2 x) {
          vec2 n = floor(x);
          vec2 f = fract(x);
          vec2 mg, mr;
          float md = 8.0;
          for (int j = -1; j <= 1; j++) {
            for (int i = -1; i <= 1; i++) {
              vec2 g = vec2(float(i), float(j));
              vec2 o2 = vec2(hash12(n + g), hash12(n + g + 17.3));
              vec2 r = g + o2 - f;
              float d = dot(r, r);
              if (d < md) { md = d; mr = r; mg = g; }
            }
          }
          md = 8.0;
          for (int j = -1; j <= 1; j++) {
            for (int i = -1; i <= 1; i++) {
              vec2 g = mg + vec2(float(i), float(j));
              vec2 o2 = vec2(hash12(n + g), hash12(n + g + 17.3));
              vec2 r = g + o2 - f;
              if (dot(mr - r, mr - r) > 0.0001) {
                md = min(md, dot(0.5 * (mr + r), normalize(r - mr)));
              }
            }
          }
          return md;
        }
        void main() {
          float dist = length(vWorld.xz);
          float fade = exp(-dist * 0.042);
          float ridge = 1.0 - smoothstep(0.015, 0.075, voronoiEdge(vWorld.xz * 0.62));
          float ripple = sin(vWorld.x * 1.4 + uTime * 0.5) * 0.03;
          vec3 water = mix(vec3(0.84, 0.79, 0.76), vec3(0.66, 0.71, 0.77), clamp(vWorld.x * 0.05 + 0.5 + ripple, 0.0, 1.0));
          vec3 crust = vec3(0.95, 0.91, 0.87);
          vec3 col = mix(water, crust, ridge * 0.65);
          o = vec4(col, clamp(0.48 + ridge * 0.35, 0.0, 0.88) * fade);
        }`
    });
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(140, 140), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = 0;
    scene.add(floor);

    // Lone human figure + reflection on left salt flat for monumental scale
    const personLayer = createCanvasLayer(128, 256);
    {
      const c = personLayer.ctx;
      c.fillStyle = "rgba(86, 68, 56, 0.65)";
      c.beginPath();
      c.arc(64, 40, 12, 0, Math.PI * 2);
      c.fill();
      c.beginPath();
      c.moveTo(46, 60);
      c.lineTo(82, 60);
      c.lineTo(76, 155);
      c.lineTo(74, 245);
      c.lineTo(66, 245);
      c.lineTo(64, 165);
      c.lineTo(62, 245);
      c.lineTo(54, 245);
      c.lineTo(52, 155);
      c.closePath();
      c.fill();
      personLayer.tex.needsUpdate = true;
    }
    const personMat = new THREE.MeshBasicMaterial({ map: personLayer.tex, transparent: true, depthWrite: false });
    const person = new THREE.Mesh(new THREE.PlaneGeometry(0.45, 0.9), personMat);
    person.position.set(-4.3, 0.43, 1.4);
    scene.add(person);
    const personRefl = new THREE.Mesh(
      new THREE.PlaneGeometry(0.45, 0.9),
      new THREE.MeshBasicMaterial({ map: personLayer.tex, transparent: true, opacity: 0.42, depthWrite: false })
    );
    personRefl.position.set(-4.3, -0.42, 1.4);
    personRefl.scale.y = -1;
    scene.add(personRefl);

    // Instanced soaring bird flock on the left sky
    const birdCount = 26;
    const birdGeo = new THREE.BufferGeometry();
    birdGeo.setAttribute(
      "position",
      new THREE.BufferAttribute(new Float32Array([-0.14, 0, 0, 0, 0.05, 0, 0.14, 0, 0]), 3)
    );
    const birdMat = new THREE.MeshBasicMaterial({ color: 0x262425, side: THREE.DoubleSide });
    const birds = new THREE.InstancedMesh(birdGeo, birdMat, birdCount);
    const rand = mulberry32(8023);
    const birdSeeds = Array.from({ length: birdCount }, () => ({
      x: -7.5 + rand() * 4.5,
      y: 2.2 + rand() * 1.9,
      z: -3.5 + rand() * 2.5,
      sp: 0.25 + rand() * 0.35,
      ph: rand() * Math.PI * 2,
      sc: 0.55 + rand() * 0.7
    }));
    scene.add(birds);
    const dummy = new THREE.Object3D();

    // Overlay callout text for beat 2/3 ("Doubling every 3.6 months.")
    const headline = text.create("Doubling every\n3.6 months.", {
      x: 132,
      y: 130,
      size: 74,
      font: "displayBold",
      color: "#ffffff",
      leading: 1.08
    });
    const subline = text.create("METR, 50% autonomous horizon", {
      x: 134,
      y: 318,
      size: 28,
      font: "textMed",
      color: "#e6ecf5"
    });

    const composite = gfx.pass(
      `uniform sampler2D tSky, tScene;
      void main() {
        vec4 sc = texture(tScene, vUv);
        vec3 sk = texture(tSky, vUv).rgb;
        o = vec4(mix(sk, sc.rgb, sc.a), 1.0);
      }`,
      { tSky: skyRt.texture, tScene: hdrRt.texture }
    );

    const monolithCorners = [
      new THREE.Vector3(-monolithW * 0.5, monolithH * 0.5, 0.22),
      new THREE.Vector3(monolithW * 0.5, monolithH * 0.5, 0.22),
      new THREE.Vector3(monolithW * 0.5, -monolithH * 0.5, 0.22),
      new THREE.Vector3(-monolithW * 0.5, -monolithH * 0.5, 0.22)
    ];

    function updateCamera(s: { t: number; p: number[]; pointer: { x: number; y: number } }): void {
      const b1 = easeInOutCubic(s.p[1]);
      const b2 = easeInOutCubic(s.p[2]);
      const b3 = easeInOutCubic(s.p[3]);

      cam.aspect = gfx.aspect;
      cam.fov = lerp(38, 44, b2);
      cam.updateProjectionMatrix();

      // Beat 0 -> Beat 1 (#tower-2): eye-level monumental view of the chart on the salt flat
      // Beat 2 -> Beat 3: camera tilts & climbs vertically alongside the towering exponential monolith
      const camX = lerp(0.5, -1.8, b2) + s.pointer.x * 0.35;
      const camY = lerp(2.15, 2.35, b1) + b2 * 10.5 + b3 * 7.5 + s.pointer.y * 0.22;
      const camZ = lerp(12.2, 13.8, b1) + b2 * 5.0;
      cam.position.set(camX, camY, camZ);

      const lookY = lerp(2.65, 2.75, b1) + b2 * 12.2 + b3 * 8.5;
      cam.lookAt(lerp(0.25, 0.9, b2), lookY, 0);
      cam.updateMatrixWorld();
    }

    return {
      portal(s): PortalQuad {
        updateCamera(s);
        monolith.updateMatrixWorld();
        const worldCorners = monolithCorners.map((c) => c.clone().applyMatrix4(monolith.matrixWorld)) as [
          THREE.Vector3,
          THREE.Vector3,
          THREE.Vector3,
          THREE.Vector3
        ];
        return projectQuadUV(worldCorners, cam);
      },
      render(s, out) {
        const b0 = easeOutCubic(s.p[0]);
        const b1 = easeInOutCubic(s.p[1]);
        const b2 = easeInOutCubic(s.p[2]);
        const b3 = easeInOutCubic(s.p[3]);

        // Animate curve reveal cleanly: beat 0 shows up to GPT-4, beat 1 (#tower-2) rockets up 2024-2025!
        const reveal = lerp(0.42, 1.0, Math.max(b0 * 0.65, b1));
        updateChart(reveal, b2);
        extTower.visible = b2 > 0.02;

        updateCamera(s);
        floorMat.uniforms.uTime.value = s.t;

        // Animate instanced birds
        for (let i = 0; i < birdCount; i++) {
          const b = birdSeeds[i];
          const x = b.x + Math.sin(s.t * b.sp + b.ph) * 0.9 + ((s.t * 0.14) % 4) - 2;
          const y = b.y + Math.sin(s.t * 2.4 + b.ph) * 0.16;
          dummy.position.set(x, y, b.z);
          dummy.rotation.set(0, 0, Math.sin(s.t * 7.5 + b.ph) * 0.35);
          dummy.scale.setScalar(b.sc);
          dummy.updateMatrix();
          birds.setMatrixAt(i, dummy.matrix);
        }
        birds.instanceMatrix.needsUpdate = true;

        // Render procedural sky
        skyPass.u.uPitch.value = b2 * 0.55 + b3 * 0.45;
        skyPass.u.uElev.value = b2 + b3;
        skyPass.u.uTime2.value = s.t;
        skyPass.render(skyRt);

        // Render 3D scene over transparent alpha
        gfx.draw(scene, cam, hdrRt, { clear: true, color: 0x000000, alpha: 0 });
        composite.render(out);

        // Overlay headline when soaring up the tower (beats 2-3)
        const hAlpha = smoothstep(0.25, 0.75, b2);
        headline.alpha = hAlpha;
        subline.alpha = hAlpha * 0.85;
        text.renderLayer([headline, subline], out);
      },
      dispose() {
        hdrRt.dispose();
        skyRt.dispose();
        skyPass.dispose();
        composite.dispose();
        chartLayer.tex.dispose();
        extLayer.tex.dispose();
        personLayer.tex.dispose();
        headline.dispose();
        subline.dispose();
      }
    };
  }
};
