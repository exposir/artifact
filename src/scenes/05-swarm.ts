import { GLSL_COLOR } from "../engine/gfx";
import { easeInOutCubic, smoothstep } from "../engine/math";
import type { SceneDef } from "../engine/types";

/**
 * Scene 05 — A country of them
 * Orbital view of a dark horizon aglow with golden city-scale neural clusters
 * and a live counter showing subjective years of thought accumulating in real time.
 */
export const sceneSwarm: SceneDef = {
  id: "swarm",
  title: "A country of them",
  enterWith: "portal-in",
  hud: { font: "monoMed", color: "#d8dee9" },
  beats: [
    { dur: 2.2, hold: 3.5, page: "10^4" },
    { dur: 2.8, hold: 3.5, page: "10^6" },
    { dur: 3.2, hold: 4.0, page: "50×" },
    { dur: 3.0, hold: 4.0, page: "10^8" }
  ],
  notes: [
    "Once a model works, you do not have one researcher—you have a million copies running in parallel.",
    "And they run fifty times faster than human reading and thinking speed.",
    "Since this slide opened, a country of minds has already thought through years of subjective research.",
    "What used to take a decade of human science compresses into a season."
  ],
  create({ gfx, text }) {
    const pass = gfx.pass(
      GLSL_COLOR +
      `uniform float uT, uDensity, uTilt;
      void main() {
        vec2 uv = vUv;
        // Curved planetary horizon
        vec2 center = vec2(0.5, -1.55 + uTilt * 0.15);
        vec2 d = (uv - center) * vec2(uRes.x / uRes.y * 0.62, 1.0);
        float R = length(d);
        float planetR = 2.22;

        vec3 space = vec3(0.025, 0.032, 0.048);
        // Starfield
        float st = pow(hash12(floor(gl_FragCoord.xy * 0.5)), 24.0) * 0.9;
        vec3 col = space + vec3(0.85, 0.90, 1.0) * st;

        // Atmospheric rim glow
        float rim = exp(-abs(R - planetR) * 34.0);
        col += vec3(0.45, 0.62, 0.92) * rim * 0.85;
        col += vec3(1.0, 0.85, 0.62) * exp(-abs(R - planetR) * 85.0) * 0.5;

        if (R < planetR) {
          float ang = atan(d.y, d.x);
          float depth = planetR - R;
          vec2 surf = vec2(ang * 11.0 + uT * 0.025, log(depth + 0.02) * 3.2);
          float n1 = fbm(surf * 2.2);
          float n2 = fbm(surf * 6.5 + vec2(3.1, -1.7));
          float clusters = smoothstep(0.52 - uDensity * 0.16, 0.76, n1) * smoothstep(0.38, 0.78, n2);
          float sparks = pow(hash12(floor(surf * 52.0)), 6.0) * clusters * 2.2;
          vec3 ground = vec3(0.03, 0.035, 0.045);
          vec3 gold = vec3(1.0, 0.78, 0.36);
          vec3 hot = vec3(1.0, 0.96, 0.84);
          col = ground + gold * clusters * (1.2 + uDensity * 1.1) + hot * sparks;
          // Limb atmospheric scatter
          col += vec3(0.35, 0.52, 0.82) * exp(-depth * 24.0) * 0.65;
        }
        o = vec4(clamp(col, 0.0, 1.0), 1.0);
      }`,
      { uT: 0, uDensity: 0.4, uTilt: 0 }
    );

    const headline = text.create("Now a million of them,\nfifty times your speed.", {
      x: 112,
      y: 112,
      size: 62,
      font: "displayBold",
      color: "#f8fafc",
      leading: 1.16
    });
    const sub = text.create("Since this slide opened they have thought for", {
      x: 114,
      y: 660,
      size: 26,
      font: "text",
      color: "#cbd5e1"
    });
    const counter = text.create("0.0 years.", {
      x: 110,
      y: 716,
      size: 132,
      font: "display",
      color: "#ffffff"
    });

    return {
      render(s, out) {
        const b1 = easeInOutCubic(s.p[1]);
        const b2 = easeInOutCubic(s.p[2]);
        pass.u.uT.value = s.t;
        pass.u.uDensity.value = 0.25 + b1 * 0.55 + b2 * 0.45;
        pass.u.uTilt.value = s.pointer.y * 0.12 + b2 * 0.12;
        pass.render(out);

        // Live subjective years ticking up cleanly
        const yrs = Math.max(0, s.t * (0.4 + b1 * 1.8 + b2 * 3.2));
        counter.set(`${yrs.toFixed(1)} years.`);
        headline.alpha = smoothstep(0.05, 0.6, s.p[0]);
        const cAlpha = smoothstep(0.15, 0.75, s.p[1]);
        sub.alpha = cAlpha;
        counter.alpha = cAlpha;
        text.renderLayer([headline, sub, counter], out);
      },
      dispose() {
        pass.dispose();
        headline.dispose();
        sub.dispose();
        counter.dispose();
      }
    };
  }
};
