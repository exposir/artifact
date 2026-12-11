import { GLSL_COLOR } from "../engine/gfx";
import { easeInOutCubic, smoothstep } from "../engine/math";
import type { SceneDef } from "../engine/types";

/**
 * Scene 11 — Two aims
 * Crisp split-screen shader contrasting two futures built with the exact same power:
 * cold brutalist monochrome compute monolith (left) vs sunlit verdant waterfront terrace (right).
 */
export const sceneFutures: SceneDef = {
  id: "futures",
  title: "Two aims",
  enterWith: "tear",
  hud: { font: "monoMed", color: "#ffffff" },
  beats: [
    { dur: 2.0, hold: 3.0, page: "A | B" },
    { dur: 2.6, hold: 3.5, page: "A | B" },
    { dur: 2.8, hold: 4.0, page: "A | B" }
  ],
  notes: [
    "The same intelligence, the same energy, the same compute.",
    "One aim turns the world into sterile server architecture and silence.",
    "Another aim cures disease, restores ecosystems, and builds cities made for human flourishing. Same power. Different aim."
  ],
  create({ gfx, text }) {
    const pass = gfx.pass(
      GLSL_COLOR +
      `uniform float uSplit, uT;
      void main() {
        vec2 uv = vUv;
        float seam = uSplit;
        vec3 col;
        if (uv.x < seam) {
          // Left: stark monochrome brutalist megastructure & repeating concrete blocks
          vec2 p = vec2(uv.x / max(0.01, seam), uv.y);
          float tiers = floor(p.y * 14.0);
          float blocks = hash12(vec2(floor(p.x * 22.0 + tiers * 0.5), tiers));
          float win = step(0.45, fract(p.x * 22.0)) * step(0.28, fract(p.y * 14.0));
          float sky = smoothstep(0.72, 0.96, p.y);
          float mono = mix(0.14 + 0.34 * blocks * win, 0.42, sky);
          // Central stark metallic tree-frame silhouette
          float frame = step(abs(p.x - 0.5), 0.24) * step(abs(p.y - 0.46), 0.20);
          float rim = frame * (1.0 - step(abs(p.x - 0.5), 0.22) * step(abs(p.y - 0.46), 0.18));
          mono = mix(mono, 0.85, rim);
          col = vec3(mono, mono * 1.01, mono * 1.04);
        } else {
          // Right: sunlit alpine waterfront city, azure water, white sails, terraced greenery
          vec2 p = vec2((uv.x - seam) / max(0.01, 1.0 - seam), uv.y);
          if (p.y > 0.55) {
            vec3 sky = mix(vec3(0.68, 0.83, 0.96), vec3(0.26, 0.50, 0.80), (p.y - 0.55) / 0.45);
            float cl = smoothstep(0.5, 0.8, fbm(vec2(p.x * 3.5 + uT * 0.02, p.y * 6.0)));
            col = mix(sky, vec3(0.98, 0.97, 0.95), cl * 0.65);
          } else if (p.y > 0.26) {
            // Sunlit green terraced hills + warm ivory architecture
            float hill = fbm(vec2(p.x * 5.0, p.y * 6.0));
            vec3 green = mix(vec3(0.18, 0.42, 0.26), vec3(0.42, 0.64, 0.36), hill);
            float villa = smoothstep(0.64, 0.72, fbm(vec2(p.x * 16.0, p.y * 12.0)));
            col = mix(green, vec3(0.95, 0.91, 0.84), villa * 0.75);
          } else {
            // Sparkling turquoise bay with sails
            float wave = fbm(vec2(p.x * 12.0 + uT * 0.3, p.y * 20.0));
            col = mix(vec3(0.09, 0.36, 0.48), vec3(0.24, 0.62, 0.72), wave);
            col += vec3(0.95, 0.98, 1.0) * pow(wave, 5.0) * 0.8;
          }
        }
        // Crisp bright blue divider line
        float div = 1.0 - smoothstep(0.0, 0.004, abs(uv.x - seam));
        col = mix(col, vec3(0.32, 0.62, 1.0), div);
        o = vec4(clamp(col, 0.0, 1.0), 1.0);
      }`,
      { uSplit: 0.58, uT: 0 }
    );

    const leftText = text.create("Same power.", {
      x: 112,
      y: 112,
      size: 64,
      font: "displayBold",
      color: "#ffffff"
    });
    const rightText = text.create("Different aim.", {
      x: 1808,
      y: 112,
      size: 64,
      font: "displayBold",
      color: "#ffffff",
      align: "right"
    });

    return {
      render(s, out) {
        const b1 = easeInOutCubic(s.p[1]);
        const b2 = easeInOutCubic(s.p[2]);
        const split = 0.68 - b1 * 0.16 - b2 * 0.14 + s.pointer.x * 0.08;
        pass.u.uSplit.value = Math.max(0.22, Math.min(0.78, split));
        pass.u.uT.value = s.t;
        pass.render(out);

        leftText.alpha = smoothstep(0.05, 0.55, s.p[0]);
        rightText.alpha = smoothstep(0.05, 0.55, s.p[1]);
        text.renderLayer([leftText, rightText], out);
      },
      dispose() {
        pass.dispose();
        leftText.dispose();
        rightText.dispose();
      }
    };
  }
};
