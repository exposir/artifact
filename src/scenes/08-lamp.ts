import { GLSL_COLOR } from "../engine/gfx";
import { easeInOutCubic, smoothstep } from "../engine/math";
import type { SceneDef } from "../engine/types";

/**
 * Scene 08 — How far you can see
 * Layered volumetric stone arches receding into golden dawn mist and clouds,
 * illustrating the epistemic horizon of Superintelligence.
 */
export const sceneLamp: SceneDef = {
  id: "lamp",
  title: "How far you can see",
  enterWith: "portal-out",
  hud: { font: "monoMed", color: "#ffffff" },
  beats: [
    { dur: 2.5, hold: 3.5, page: "1.6 × 10^19" },
    { dur: 3.0, hold: 4.0, page: "4.1 × 10^26" },
    { dur: 3.5, hold: 4.0, page: "10^30" }
  ],
  notes: [
    "Every order of magnitude opens a new arch of capability.",
    "Beyond a certain distance in intelligence space, our headlights stop illuminating the road.",
    "Superintelligence is not just a faster tool—it is a horizon beyond which prediction dissolves into mist."
  ],
  create({ gfx, text }) {
    const pass = gfx.pass(
      GLSL_COLOR +
      `uniform float uT, uDepth, uPx, uPy;
      float archMask(vec2 p, float scale, float seed) {
        vec2 q = p / scale;
        float rOuter = 0.62 + 0.05 * fbm(q * 4.0 + seed);
        float rInner = 0.38 + 0.04 * fbm(q * 5.0 - seed);
        float d = length(vec2(q.x, max(0.0, q.y)));
        float pillars = step(abs(q.x), rOuter) * step(rInner, abs(q.x)) * step(q.y, 0.0);
        float crown = step(d, rOuter) * step(rInner, d) * step(0.0, q.y);
        float rock = clamp(pillars + crown, 0.0, 1.0);
        return rock;
      }
      void main() {
        vec2 uv = vUv;
        vec2 p = (uv - vec2(0.5 + uPx * 0.04, 0.42 + uPy * 0.03)) * vec2(uRes.x / uRes.y, 1.0);

        // Warm golden dawn core fading to deep twilight blue
        vec3 deepBlue = vec3(0.18, 0.28, 0.48);
        vec3 roseMist = vec3(0.74, 0.62, 0.58);
        vec3 sunCore = vec3(1.0, 0.90, 0.72);

        float radial = length(p * vec2(0.9, 1.15));
        vec3 col = mix(sunCore, roseMist, smoothstep(0.05, 0.48, radial));
        col = mix(col, deepBlue, smoothstep(0.32, 0.95, radial));

        // Swirling volumetric clouds
        float mist = fbm(vec2(p.x * 2.5 + uT * 0.03, p.y * 3.0 - uDepth * 0.25));
        col += vec3(0.96, 0.88, 0.78) * mist * 0.22 * exp(-radial * 1.4);

        // 5 receding monumental stone arches from far to near
        for (int i = 4; i >= 0; i--) {
          float fi = float(i);
          float z = fi * 0.42 + fract(-uDepth * 0.22) * 0.42 + 0.35;
          float sc = 1.45 / z;
          float mask = archMask(p + vec2(0.0, -0.06 * fi), sc, fi * 7.3);
          if (mask > 0.5) {
            float rockTex = fbm(p * sc * 6.0 + fi * 3.1);
            vec3 stone = mix(vec3(0.28, 0.23, 0.24), vec3(0.68, 0.52, 0.42), rockTex);
            // Rim light from golden center
            float rim = exp(-abs(length(p / sc) - 0.39) * 14.0);
            stone += sunCore * rim * 0.45;
            float fogAmt = clamp(1.0 - exp(-z * 0.62), 0.0, 0.88);
            col = mix(stone, mix(roseMist, sunCore, 0.45), fogAmt);
          }
        }

        // Foreground sea of clouds along lower edge
        float lowCloud = smoothstep(0.38, 0.0, uv.y) * (0.55 + 0.45 * fbm(vec2(uv.x * 4.5 + uT * 0.04, uv.y * 6.0)));
        col = mix(col, vec3(0.22, 0.32, 0.54), lowCloud * 0.68);

        o = vec4(clamp(col, 0.0, 1.0), 1.0);
      }`,
      { uT: 0, uDepth: 0, uPx: 0, uPy: 0 }
    );

    const title = text.create("Superintelligence", {
      x: 112,
      y: 900,
      size: 92,
      font: "displayBold",
      color: "#ffffff"
    });

    return {
      render(s, out) {
        const b1 = easeInOutCubic(s.p[1]);
        const b2 = easeInOutCubic(s.p[2]);
        pass.u.uT.value = s.t;
        pass.u.uDepth.value = s.t * 0.12 + b1 * 0.8 + b2 * 1.4;
        pass.u.uPx.value = s.pointer.x;
        pass.u.uPy.value = s.pointer.y;
        pass.render(out);

        title.alpha = smoothstep(0.1, 0.7, s.p[0]);
        text.renderLayer([title], out);
      },
      dispose() {
        pass.dispose();
        title.dispose();
      }
    };
  }
};
