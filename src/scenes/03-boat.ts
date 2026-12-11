import * as THREE from "three";
import { GLSL_COLOR } from "../engine/gfx";
import { easeInOutCubic, smoothstep } from "../engine/math";
import type { SceneDef } from "../engine/types";

/**
 * Scene 03 — Anchor
 * Sunlit golden ocean wave shader with sparkling specular glitter and a 3D origami paper boat.
 */
export const sceneBoat: SceneDef = {
  id: "boat",
  title: "Anchor",
  enterWith: "fold",
  hud: { font: "monoMed", color: "#ffffff" },
  beats: [
    { dur: 2.2, hold: 3.5, page: "144" },
    { dur: 2.8, hold: 3.5, page: "233" },
    { dur: 2.8, hold: 3.5, page: "377" }
  ],
  notes: [
    "Our intuition is anchored to linear years. When an exponential bends upward, the anchor slips.",
    "Fold the slide into a paper boat and set it on open water.",
    "Let go of the assumption that next year looks like last year."
  ],
  create({ gfx, text }) {
    const bgRt = gfx.target({ scale: 1, type: THREE.HalfFloatType });
    const fgRt = gfx.target({ scale: 1, depth: true, type: THREE.HalfFloatType });

    const oceanPass = gfx.pass(
      GLSL_COLOR +
      `uniform float uT, uBright;
      void main() {
        vec2 uv = vUv;
        float horiz = 0.56;
        vec2 sunPos = vec2(0.54, horiz + 0.03);
        if (uv.y >= horiz) {
          float h = (uv.y - horiz) / (1.0 - horiz);
          vec3 skyTop = vec3(0.14, 0.17, 0.24);
          vec3 skyLow = vec3(0.62, 0.50, 0.36);
          vec3 col = mix(skyLow, skyTop, pow(h, 0.65));
          float cl = smoothstep(0.42, 0.78, fbm(vec2(uv.x * 3.5 + uT * 0.015, h * 4.0)));
          col = mix(col, vec3(0.34, 0.29, 0.27), cl * (1.0 - h * 0.6) * 0.55);
          float sd = length((uv - sunPos) * vec2(uRes.x / uRes.y, 1.0));
          col += vec3(1.0, 0.88, 0.62) * (exp(-sd * 7.5) * 1.15 + exp(-sd * 2.2) * 0.45);
          o = vec4(clamp(col, 0.0, 1.0), 1.0);
        } else {
          float depth = max(0.015, horiz - uv.y);
          float z = 0.28 / depth;
          vec2 p = vec2((uv.x - 0.54) * z * 1.4, z * 1.8 - uT * 0.85);
          float w1 = fbm(p * 1.5);
          float w2 = fbm(p * 3.8 + vec2(uT * 0.4, -uT * 0.3));
          float nx = (w1 - 0.5) * 0.55 + (w2 - 0.5) * 0.45;
          vec3 deep = vec3(0.08, 0.12, 0.16);
          vec3 warm = vec3(0.32, 0.28, 0.22);
          vec3 col = mix(warm, deep, smoothstep(0.0, 0.55, depth));
          float track = exp(-abs(uv.x - 0.54 + nx * 0.18) * (7.0 + depth * 12.0));
          float sparkle = pow(max(0.0, w2 * 1.35 - 0.35), 4.0) * track * (2.6 + uBright);
          col += vec3(1.0, 0.90, 0.66) * (track * 0.55 + sparkle * 1.3);
          o = vec4(clamp(col, 0.0, 1.0), 1.0);
        }
      }`,
      { uT: 0, uBright: 0 }
    );

    // 3D Origami paper boat built from clean geometric facets
    const scene = new THREE.Scene();
    const cam = new THREE.PerspectiveCamera(36, 16 / 9, 0.1, 100);
    cam.position.set(0, 1.55, 6.2);
    cam.lookAt(0.4, 0.15, 0);

    const amb = new THREE.AmbientLight(0xd8cfc2, 0.9);
    const sun = new THREE.DirectionalLight(0xffe0a8, 2.2);
    sun.position.set(3, 5, -4);
    const fill = new THREE.DirectionalLight(0x88a2c8, 0.7);
    fill.position.set(-4, 2, 4);
    scene.add(amb, sun, fill);

    const boat = new THREE.Group();
    const paperMat = new THREE.MeshStandardMaterial({
      color: 0xf4efe7,
      roughness: 0.78,
      metalness: 0.02,
      side: THREE.DoubleSide
    });

    // Hull & central origami sail pyramid
    const hullGeo = new THREE.BufferGeometry();
    const hullVerts = new Float32Array([
      // Left hull side
      -1.35, 0.35, 0,   -0.8, -0.25, 0.38,   0.85, -0.25, 0.38,
      -1.35, 0.35, 0,    0.85, -0.25, 0.38,  1.4, 0.38, 0,
      // Right hull side
      -1.35, 0.35, 0,    0.85, -0.25, -0.38, -0.8, -0.25, -0.38,
      -1.35, 0.35, 0,    1.4, 0.38, 0,       0.85, -0.25, -0.38,
      // Center folded sail front & back
      -0.62, 0.08, 0.25,  0.65, 0.08, 0.25,  0.02, 1.18, 0,
      -0.62, 0.08, -0.25, 0.02, 1.18, 0,     0.65, 0.08, -0.25,
      -0.62, 0.08, 0.25,  0.02, 1.18, 0,    -0.62, 0.08, -0.25,
       0.65, 0.08, 0.25,  0.65, 0.08, -0.25, 0.02, 1.18, 0
    ]);
    hullGeo.setAttribute("position", new THREE.BufferAttribute(hullVerts, 3));
    hullGeo.computeVertexNormals();
    boat.add(new THREE.Mesh(hullGeo, paperMat));
    boat.position.set(1.25, -0.58, 0.8);
    boat.rotation.y = -0.58;
    scene.add(boat);

    const composite = gfx.pass(
      `uniform sampler2D tBg, tFg;
      void main() {
        vec4 f = texture(tFg, vUv);
        vec3 b = texture(tBg, vUv).rgb;
        o = vec4(mix(b, f.rgb, f.a), 1.0);
      }`,
      { tBg: bgRt.texture, tFg: fgRt.texture }
    );

    const title = text.create("Let go.", {
      x: 118,
      y: 120,
      size: 108,
      font: "displayBold",
      color: "#ffffff"
    });

    return {
      render(s, out) {
        const b1 = easeInOutCubic(s.p[1]);
        const b2 = easeInOutCubic(s.p[2]);
        oceanPass.u.uT.value = s.t;
        oceanPass.u.uBright.value = b2 * 1.1;
        oceanPass.render(bgRt);

        cam.aspect = gfx.aspect;
        cam.updateProjectionMatrix();
        boat.position.y = -0.58 + Math.sin(s.t * 1.9) * 0.07;
        boat.position.x = 1.25 - b2 * 0.45 + s.pointer.x * 0.25;
        boat.rotation.z = Math.sin(s.t * 1.45) * 0.09;
        boat.rotation.x = Math.cos(s.t * 1.2) * 0.06;
        boat.rotation.y = -0.58 + b1 * 0.22;

        gfx.draw(scene, cam, fgRt, { clear: true, color: 0x000000, alpha: 0 });
        composite.render(out);

        title.alpha = smoothstep(0.05, 0.65, s.p[0]);
        text.renderLayer([title], out);
      },
      dispose() {
        bgRt.dispose();
        fgRt.dispose();
        oceanPass.dispose();
        composite.dispose();
        title.dispose();
      }
    };
  }
};
