import { GLSL_COLOR } from "../engine/gfx";
import { easeInOutCubic, smoothstep } from "../engine/math";
import type { SceneDef } from "../engine/types";

/**
 * Scene 09 — Select all
 * Procedural ray-sphere 3D Earth wrapped in glowing meridian grid & volumetric light rays,
 * capturing the planetary scale of "Select all."
 */
export const sceneSelectAll: SceneDef = {
  id: "selectall",
  title: "Select all",
  enterWith: "daybreak",
  hud: { font: "monoMed", color: "#d4dce8" },
  beats: [
    { dur: 2.2, hold: 3.2, page: "⌘A" },
    { dur: 2.8, hold: 3.5, page: "ALL" },
    { dur: 2.8, hold: 3.5, page: "100%" }
  ],
  notes: [
    "Previously, new technologies touched one industry at a time.",
    "General intelligence is Ctrl+A / Cmd+A across every cognitive domain at once.",
    "Select all: science, code, law, logistics, medicine, design."
  ],
  create({ gfx, text }) {
    const pass = gfx.pass(
      GLSL_COLOR +
      `uniform float uT, uSelect, uPx, uPy;
      void main() {
        vec2 uv = vUv;
        vec2 p = (uv - vec2(0.56 + uPx * 0.02, 0.5 + uPy * 0.02)) * vec2(uRes.x / uRes.y, 1.0);
        float R = 0.38;
        float r = length(p);
        vec3 col = vec3(0.015, 0.017, 0.024);

        // Volumetric sun-like god rays bursting from behind the globe
        float ang = atan(p.y, p.x);
        float rays = pow(0.5 + 0.5 * sin(ang * 14.0 + uT * 0.25) * cos(ang * 7.0 - uT * 0.15), 2.0);
        float halo = exp(-max(0.0, r - R * 0.92) * 3.8);
        col += vec3(0.98, 0.90, 0.76) * halo * (0.35 + rays * 0.65) * (0.55 + uSelect * 0.7);

        if (r < R) {
          float z = sqrt(max(0.0, R * R - r * r));
          vec3 N = normalize(vec3(p, z));
          float lon = atan(N.x, N.z) + uT * 0.14;
          float lat = asin(clamp(N.y, -1.0, 1.0));

          // Procedural continents + city light networks
          vec2 sphereUv = vec2(lon * 1.4, lat * 2.2);
          float land = smoothstep(0.46, 0.56, fbm(sphereUv + vec2(1.4, 0.6)));
          float cities = smoothstep(0.55, 0.78, fbm(sphereUv * 5.2)) * land;

          vec3 lightDir = normalize(vec3(0.65, 0.35, 0.68));
          float diff = max(0.0, dot(N, lightDir));
          float fres = pow(1.0 - max(0.0, N.z), 3.0);

          vec3 ocean = vec3(0.04, 0.06, 0.11);
          vec3 continent = vec3(0.20, 0.18, 0.16);
          vec3 surf = mix(ocean, continent, land) * (0.18 + 1.15 * diff);
          surf += vec3(1.0, 0.84, 0.54) * cities * (0.65 + 0.9 * (1.0 - diff));
          // Glowing selection latitude/longitude wireframe
          float grid = max(
            smoothstep(0.96, 1.0, abs(sin(lon * 12.0))),
            smoothstep(0.96, 1.0, abs(sin(lat * 12.0)))
          );
          surf += vec3(0.55, 0.78, 1.0) * grid * uSelect * 0.55;
          surf += vec3(0.85, 0.92, 1.0) * fres * 0.65;
          col = surf;
        }

        // Crisp subtle diagonal light streak
        float streak = exp(-abs(p.y - p.x * 0.22) * 32.0) * exp(-r * 1.4) * (0.4 + 0.5 * uSelect);
        col += vec3(1.0, 0.96, 0.88) * streak;

        o = vec4(clamp(col, 0.0, 1.0), 1.0);
      }`,
      { uT: 0, uSelect: 0, uPx: 0, uPy: 0 }
    );

    const title = text.create("Select all.", {
      x: 112,
      y: 540,
      size: 112,
      font: "displayBold",
      color: "#ffffff",
      valign: "middle"
    });

    return {
      render(s, out) {
        pass.u.uT.value = s.t;
        pass.u.uSelect.value = easeInOutCubic(s.p[1]) * 0.6 + easeInOutCubic(s.p[2]) * 0.6;
        pass.u.uPx.value = s.pointer.x;
        pass.u.uPy.value = s.pointer.y;
        pass.render(out);

        title.alpha = smoothstep(0.05, 0.55, s.p[0]);
        text.renderLayer([title], out);
      },
      dispose() {
        pass.dispose();
        title.dispose();
      }
    };
  }
};
