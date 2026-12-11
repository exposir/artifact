import * as THREE from "three";
import { createCanvasLayer } from "../engine/view";
import { easeInOutCubic, lerp, smoothstep } from "../engine/math";
import type { SceneDef } from "../engine/types";

/**
 * Scene 10 — Aim
 * Sunlit architectural gallery with a crisp white target board and a precision laser
 * beam deflecting by a single degree ("Miss by one degree. / 10 metres: 17 cm").
 */
export const sceneAim: SceneDef = {
  id: "aim",
  title: "Aim",
  enterWith: "line",
  hud: { font: "monoMed", color: "#3d352e" },
  beats: [
    { dur: 2.0, hold: 3.0, page: "1°" },
    { dur: 2.4, hold: 3.5, page: "17 cm" },
    { dur: 2.8, hold: 3.5, page: "17 km" },
    { dur: 2.8, hold: 3.5, page: "∞" }
  ],
  notes: [
    "Power without alignment is a lever pointed in the wrong direction.",
    "Miss by one degree over ten metres and you are off by 17 centimetres—barely noticeable.",
    "Extend that same one-degree error across a thousand kilometres and you miss the entire country.",
    "At superhuman leverage, aim is everything."
  ],
  create({ gfx, text }) {
    const rt = gfx.target({ scale: 1, depth: true, type: THREE.HalfFloatType });
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xb9aa96);

    const cam = new THREE.PerspectiveCamera(38, 16 / 9, 0.1, 120);
    cam.position.set(-2.6, 1.5, 9.2);
    cam.lookAt(0.7, 1.1, 0);

    const amb = new THREE.HemisphereLight(0xfef6ea, 0x8f7c66, 1.25);
    const sun = new THREE.DirectionalLight(0xfff1d6, 1.9);
    sun.position.set(-7, 9, 6);
    scene.add(amb, sun);

    // Architectural room floor & sunlit slatted wall
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(40, 40),
      new THREE.MeshStandardMaterial({ color: 0xa6947f, roughness: 0.85 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -1.6;
    scene.add(floor);

    const backWall = new THREE.Mesh(
      new THREE.PlaneGeometry(40, 20),
      new THREE.MeshStandardMaterial({ color: 0xbfb19e, roughness: 0.9 })
    );
    backWall.position.set(0, 4, -5);
    scene.add(backWall);

    // Target board canvas
    const targetLayer = createCanvasLayer(1600, 1000);
    let lastDistLabel = "";
    function paintTarget(deflect: number, label: string): void {
      if (label === lastDistLabel && Math.abs(deflect - 1) < 0.01) return;
      lastDistLabel = label;
      const c = targetLayer.ctx;
      c.fillStyle = "#f4f2ee";
      c.fillRect(0, 0, 1600, 1000);
      c.strokeStyle = "#cbc5bc";
      c.lineWidth = 6;
      c.strokeRect(4, 4, 1592, 992);

      const cx = 820;
      const cy = 500;
      // Concentric precision target rings
      c.strokeStyle = "rgba(35, 38, 46, 0.42)";
      c.lineWidth = 2.5;
      for (let r = 65; r <= 390; r += 65) {
        c.beginPath();
        c.arc(cx, cy, r, 0, Math.PI * 2);
        c.stroke();
      }
      // Crosshair axes
      c.strokeStyle = "rgba(35, 38, 46, 0.25)";
      c.beginPath();
      c.moveTo(cx - 430, cy);
      c.lineTo(cx + 430, cy);
      c.moveTo(cx, cy - 430);
      c.lineTo(cx, cy + 430);
      c.stroke();

      // Bullseye
      c.fillStyle = "#d99b26";
      c.beginPath();
      c.arc(cx, cy, 18, 0, Math.PI * 2);
      c.fill();

      // Deflected impact point
      const offX = deflect * 210;
      const offY = deflect * 55;
      c.strokeStyle = "#d94520";
      c.lineWidth = 5;
      c.beginPath();
      c.moveTo(cx, cy);
      c.lineTo(cx + offX, cy + offY);
      c.stroke();
      c.fillStyle = "#d94520";
      c.beginPath();
      c.arc(cx + offX, cy + offY, 12, 0, Math.PI * 2);
      c.fill();

      c.fillStyle = "#1d2028";
      c.font = '500 44px ui-monospace, "SF Mono", monospace';
      c.textAlign = "center";
      c.fillText(label, cx, cy + 120);
      targetLayer.tex.needsUpdate = true;
    }
    paintTarget(0.25, "10 metres: 17 cm");

    const board = new THREE.Mesh(
      new THREE.BoxGeometry(8.2, 5.1, 0.16),
      [
        new THREE.MeshStandardMaterial({ color: 0xe6e1d9 }),
        new THREE.MeshStandardMaterial({ color: 0xe6e1d9 }),
        new THREE.MeshStandardMaterial({ color: 0xe6e1d9 }),
        new THREE.MeshStandardMaterial({ color: 0xe6e1d9 }),
        new THREE.MeshStandardMaterial({ map: targetLayer.tex, roughness: 0.45 }),
        new THREE.MeshStandardMaterial({ color: 0xe6e1d9 })
      ]
    );
    board.position.set(1.2, 1.05, 0);
    board.rotation.y = -0.22;
    scene.add(board);

    // Glowing precision laser ray shooting from foreground emitter to target board
    const laserMat = new THREE.MeshBasicMaterial({ color: 0xffe49e });
    const laserGeo = new THREE.CylinderGeometry(0.025, 0.025, 11, 12);
    laserGeo.rotateX(Math.PI / 2);
    const laser = new THREE.Mesh(laserGeo, laserMat);
    laser.position.set(-0.2, 0.6, 5.2);
    scene.add(laser);

    const title = text.create("Miss by\none degree.", {
      x: 112,
      y: 108,
      size: 86,
      font: "displayBold",
      color: "#ffffff",
      leading: 1.08
    });

    return {
      render(s, out) {
        const b1 = easeInOutCubic(s.p[1]);
        const b2 = easeInOutCubic(s.p[2]);
        const b3 = easeInOutCubic(s.p[3]);

        const deflect = lerp(0.12, 1.55, b1 * 0.35 + b2 * 0.45 + b3 * 0.2);
        const label =
          b3 > 0.3 ? "1,000,000 km: 17,453 km" : b2 > 0.3 ? "1,000 km: 17.5 km" : "10 metres: 17 cm";
        paintTarget(deflect, label);

        cam.aspect = gfx.aspect;
        cam.updateProjectionMatrix();
        cam.position.set(lerp(-2.6, -1.5, b2) + s.pointer.x * 0.4, 1.5 + s.pointer.y * 0.25, lerp(9.2, 11.4, b2));
        cam.lookAt(0.9, 1.05, 0);

        laser.rotation.y = -0.18 - deflect * 0.09;
        laser.rotation.x = 0.05 + deflect * 0.02;

        gfx.draw(scene, cam, rt, { clear: true, color: 0xb9aa96 });
        gfx.grade(rt, out, { exposure: 1.02, bloom: 0.28, bloomThreshold: 0.88, toneMap: 0.65, vignette: 0.16 });

        title.alpha = smoothstep(0.05, 0.55, s.p[0]);
        text.renderLayer([title], out);
      },
      dispose() {
        rt.dispose();
        targetLayer.tex.dispose();
        title.dispose();
      }
    };
  }
};
