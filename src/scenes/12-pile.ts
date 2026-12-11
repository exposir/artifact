import * as THREE from "three";
import { GLSL_COLOR } from "../engine/gfx";
import { easeInOutCubic, lerp, projectQuadUV, smoothstep } from "../engine/math";
import type { PortalQuad, SceneDef } from "../engine/types";

/**
 * Scene 12 — You are here
 * A towering stack of luminous slide portals rising into bright cumulus sky,
 * summarizing the entire trajectory ("This is the flat part.") with portal handoff to the finale.
 */
export const scenePile: SceneDef = {
  id: "pile",
  title: "You are here",
  enterWith: "portal-in",
  hud: { font: "monoMed", color: "#ffffff" },
  beats: [
    { dur: 2.4, hold: 3.5, page: "HERE" },
    { dur: 2.8, hold: 4.0, page: "NOW" }
  ],
  notes: [
    "Every scene we just walked through sits along a single continuous curve.",
    "Look down at the bottom of the stack: this—today—is still the flat part."
  ],
  create({ gfx, text, snapshots }) {
    const bgRt = gfx.target({ scale: 1, type: THREE.HalfFloatType });
    const fgRt = gfx.target({ scale: 1, depth: true, type: THREE.HalfFloatType });

    const skyPass = gfx.pass(
      GLSL_COLOR +
      `uniform float uT;
      void main() {
        vec2 uv = vUv;
        vec3 bot = vec3(0.84, 0.90, 0.97);
        vec3 top = vec3(0.32, 0.55, 0.86);
        vec3 col = mix(bot, top, smoothstep(0.0, 1.0, uv.y));
        float cl = smoothstep(0.42, 0.78, fbm(vec2(uv.x * 3.2 + uT * 0.015, uv.y * 4.5)));
        col = mix(col, vec3(0.99, 0.98, 0.97), cl * 0.72);
        o = vec4(col, 1.0);
      }`,
      { uT: 0 }
    );

    const scene = new THREE.Scene();
    const cam = new THREE.PerspectiveCamera(40, 16 / 9, 0.1, 120);
    scene.add(new THREE.AmbientLight(0xffffff, 1.3));

    const stackIds = ["swarm", "dominoes", "calendar", "lamp", "selectall", "aim", "futures"];
    const cardW = 3.2;
    const cardH = 1.8;
    const cards: THREE.Mesh[] = [];
    const fallbackColors = [0x1c2536, 0xd8dee9, 0xf2efe9, 0x455a80, 0x161c28, 0xb8a995, 0x2f6a86];

    stackIds.forEach((id, idx) => {
      const mat = new THREE.MeshBasicMaterial({ color: fallbackColors[idx % fallbackColors.length] });
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(cardW, cardH, 0.25), mat);
      mesh.position.set(1.3, (idx - 3) * 1.92, 0);
      mesh.rotation.y = -0.26;
      mesh.userData.sceneId = id;
      scene.add(mesh);
      cards.push(mesh);
    });

    // Topmost bright white portal card that expands into Scene 13 ("Any questions?")
    const topCard = new THREE.Mesh(
      new THREE.BoxGeometry(cardW, cardH, 0.25),
      new THREE.MeshBasicMaterial({ color: 0xffffff })
    );
    topCard.position.set(1.3, 4 * 1.92, 0);
    topCard.rotation.y = -0.26;
    scene.add(topCard);

    const composite = gfx.pass(
      `uniform sampler2D tBg, tFg;
      void main() {
        vec4 f = texture(tFg, vUv);
        vec3 b = texture(tBg, vUv).rgb;
        o = vec4(mix(b, f.rgb, f.a), 1.0);
      }`,
      { tBg: bgRt.texture, tFg: fgRt.texture }
    );

    const headline = text.create("This is\nthe flat part.", {
      x: 112,
      y: 220,
      size: 98,
      font: "displayBold",
      color: "#ffffff",
      leading: 1.08
    });

    const cardCorners = [
      new THREE.Vector3(-cardW * 0.5, cardH * 0.5, 0.13),
      new THREE.Vector3(cardW * 0.5, cardH * 0.5, 0.13),
      new THREE.Vector3(cardW * 0.5, -cardH * 0.5, 0.13),
      new THREE.Vector3(-cardW * 0.5, -cardH * 0.5, 0.13)
    ];

    function updateCam(s: { p: number[]; pointer: { x: number; y: number } }): void {
      const b1 = easeInOutCubic(s.p[1]);
      cam.aspect = gfx.aspect;
      cam.updateProjectionMatrix();
      cam.position.set(-1.6 + s.pointer.x * 0.5, lerp(-2.2, 6.2, b1) + s.pointer.y * 0.3, lerp(11.2, 7.6, b1));
      cam.lookAt(1.1, lerp(-1.2, 7.2, b1), 0);
      cam.updateMatrixWorld();
    }

    return {
      portal(s): PortalQuad {
        updateCam(s);
        topCard.updateMatrixWorld();
        const worldCorners = cardCorners.map((c) => c.clone().applyMatrix4(topCard.matrixWorld)) as [
          THREE.Vector3,
          THREE.Vector3,
          THREE.Vector3,
          THREE.Vector3
        ];
        return projectQuadUV(worldCorners, cam);
      },
      render(s, out) {
        // Bind live snapshots captured from visited scenes whenever available
        for (const m of cards) {
          const id = m.userData.sceneId as string;
          const snap = snapshots[id];
          const mat = m.material as THREE.MeshBasicMaterial;
          if (snap && mat.map !== snap.texture) {
            mat.map = snap.texture;
            mat.color.setHex(0xffffff);
            mat.needsUpdate = true;
          }
        }
        skyPass.u.uT.value = s.t;
        skyPass.render(bgRt);

        updateCam(s);
        gfx.draw(scene, cam, fgRt, { clear: true, color: 0x000000, alpha: 0 });
        composite.render(out);

        headline.alpha = smoothstep(0.05, 0.6, s.p[0]) * (1 - smoothstep(0.45, 0.95, s.p[1]));
        text.renderLayer([headline], out);
      },
      dispose() {
        bgRt.dispose();
        fgRt.dispose();
        skyPass.dispose();
        composite.dispose();
        headline.dispose();
      }
    };
  }
};
