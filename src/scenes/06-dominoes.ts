import * as THREE from "three";
import { createCanvasLayer } from "../engine/view";
import { easeInOutCubic, lerp, mulberry32, smoothstep } from "../engine/math";
import type { SceneDef } from "../engine/types";

/**
 * Scene 06 — Thirty steps
 * Exponentially doubling white monolithic blocks towering over a sunlit metropolis:
 * step 30 reaches 1.3 km into the haze.
 */
export const sceneDominoes: SceneDef = {
  id: "dominoes",
  title: "Thirty steps",
  enterWith: "flaps",
  hud: { font: "monoMed", color: "#2d3540" },
  beats: [
    { dur: 2.2, hold: 3.0, page: "10" },
    { dur: 2.8, hold: 3.5, page: "20" },
    { dur: 3.2, hold: 4.0, page: "30" }
  ],
  notes: [
    "Thirty linear steps take you thirty metres across a room.",
    "Thirty doublings take you from a sheet of paper to a structure over a kilometre tall.",
    "Step 30: 1.3 km towering above the city skyline."
  ],
  create({ gfx, text }) {
    const rt = gfx.target({ scale: 1, depth: true, type: THREE.HalfFloatType });
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xdbe3ec);
    scene.fog = new THREE.FogExp2(0xdce2e8, 0.011);

    const cam = new THREE.PerspectiveCamera(42, 16 / 9, 0.2, 300);

    const amb = new THREE.HemisphereLight(0xc8dcf4, 0xc9b8a2, 1.15);
    const sun = new THREE.DirectionalLight(0xfff1dc, 2.0);
    sun.position.set(28, 42, 18);
    scene.add(amb, sun);

    // Ground plane
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(360, 360),
      new THREE.MeshStandardMaterial({ color: 0xc9c2b8, roughness: 0.95 })
    );
    ground.rotation.x = -Math.PI / 2;
    scene.add(ground);

    // Instanced surrounding city buildings for scale
    const cityCount = 520;
    const bGeo = new THREE.BoxGeometry(1, 1, 1);
    const bMat = new THREE.MeshStandardMaterial({ color: 0xb7bec8, roughness: 0.85 });
    const city = new THREE.InstancedMesh(bGeo, bMat, cityCount);
    const rand = mulberry32(3030);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < cityCount; i++) {
      let x = (rand() - 0.5) * 140;
      let z = (rand() - 0.5) * 140;
      if (Math.abs(x) < 9 && Math.abs(z) < 28) x += x >= 0 ? 12 : -12;
      const w = 1.2 + rand() * 3.0;
      const d = 1.2 + rand() * 3.0;
      const h = 0.8 + Math.pow(rand(), 2.2) * 8.5;
      dummy.position.set(x, h * 0.5, z);
      dummy.scale.set(w, h, d);
      dummy.updateMatrix();
      city.setMatrixAt(i, dummy.matrix);
    }
    city.instanceMatrix.needsUpdate = true;
    scene.add(city);

    // Exponential doubling monolith sequence culminating in towering slab #30
    const slabMat = new THREE.MeshStandardMaterial({ color: 0xf7f5f0, roughness: 0.45 });
    const slabs: THREE.Mesh[] = [];
    for (let i = 0; i < 10; i++) {
      const h = Math.pow(1.48, i) * 0.72;
      const w = 1.6 + i * 0.42;
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.9 + i * 0.2), slabMat);
      m.position.set(-14 + i * 2.1, h * 0.5, 16 - i * 2.4);
      scene.add(m);
      slabs.push(m);
    }

    // Label "30" painted directly onto the tallest monolith's front face
    const label30 = createCanvasLayer(512, 1024);
    {
      const c = label30.ctx;
      c.fillStyle = "#faf8f4";
      c.fillRect(0, 0, 512, 1024);
      c.fillStyle = "#3a404a";
      c.font = '600 130px "SF Pro Display", -apple-system, sans-serif';
      c.textAlign = "center";
      c.fillText("30", 256, 300);
      label30.tex.needsUpdate = true;
    }
    const heroH = 29;
    const hero = new THREE.Mesh(
      new THREE.BoxGeometry(6.8, heroH, 3.2),
      [slabMat, slabMat, slabMat, slabMat, new THREE.MeshStandardMaterial({ map: label30.tex, roughness: 0.4 }), slabMat]
    );
    hero.position.set(7.5, heroH * 0.5, -10);
    hero.rotation.y = -0.35;
    scene.add(hero);

    const numText = text.create("30", { x: 112, y: 92, size: 138, font: "displayBold", color: "#2b323c" });
    const kmText = text.create("1.3 km", { x: 118, y: 248, size: 44, font: "textMed", color: "#4e5866" });

    return {
      render(s, out) {
        const b1 = easeInOutCubic(s.p[1]);
        const b2 = easeInOutCubic(s.p[2]);

        cam.aspect = gfx.aspect;
        cam.updateProjectionMatrix();
        cam.position.set(
          lerp(-22, -16, b2) + s.pointer.x * 1.4,
          lerp(9, 19, b1 * 0.5 + b2 * 0.5) + s.pointer.y * 0.8,
          lerp(34, 30, b2)
        );
        cam.lookAt(lerp(0, 4.5, b2), lerp(4, 12.5, b2), -5);

        // Animate monoliths rising sequentially
        slabs.forEach((m, idx) => {
          const grow = smoothstep(idx * 0.06, idx * 0.06 + 0.35, s.p[0] * 0.5 + b1 * 0.5);
          m.scale.y = Math.max(0.01, grow);
          m.position.y = (m.geometry as THREE.BoxGeometry).parameters.height * m.scale.y * 0.5;
        });
        const heroGrow = smoothstep(0.05, 0.9, b2);
        hero.scale.y = Math.max(0.02, 0.25 + heroGrow * 0.75);
        hero.position.y = heroH * hero.scale.y * 0.5;

        gfx.draw(scene, cam, rt, { clear: true, color: 0xdbe3ec });
        gfx.grade(rt, out, { exposure: 1.05, bloom: 0.18, bloomThreshold: 0.95, toneMap: 0.7, vignette: 0.14 });

        const stepNum = Math.round(lerp(10, 30, b1 * 0.5 + b2 * 0.5));
        numText.set(String(stepNum));
        kmText.set(stepNum < 20 ? `${Math.round(Math.pow(2, stepNum) / 1000)} m` : "1.3 km");
        numText.alpha = smoothstep(0.05, 0.5, s.p[0]);
        kmText.alpha = smoothstep(0.1, 0.6, s.p[0]);
        text.renderLayer([numText, kmText], out);
      },
      dispose() {
        rt.dispose();
        label30.tex.dispose();
        numText.dispose();
        kmText.dispose();
      }
    };
  }
};
