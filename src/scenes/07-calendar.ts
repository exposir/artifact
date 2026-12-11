import { GLSL_COLOR } from "../engine/gfx";
import { createCanvasLayer } from "../engine/view";
import { easeInOutCubic, smoothstep } from "../engine/math";
import type { SceneDef } from "../engine/types";

/**
 * Scene 07 — 2027
 * A printed 2027 calendar whose grid warps non-linearly: each day dilates in area
 * proportional to how much happens in it ("1 July: superintelligence").
 */
export const sceneCalendar: SceneDef = {
  id: "calendar",
  title: "2027",
  enterWith: "slam",
  hud: { font: "monoMed", color: "#22262e" },
  beats: [
    { dur: 2.0, hold: 3.0, page: "JAN" },
    { dur: 2.6, hold: 3.5, page: "APR" },
    { dur: 3.0, hold: 4.0, page: "JUL" },
    { dur: 2.8, hold: 4.0, page: "DEC" }
  ],
  notes: [
    "Take a normal wall calendar for 2027. Every day gets the same rectangle.",
    "Now resize each day by how much cognitive work and discovery happens inside it.",
    "Spring compresses to hairline slivers; July swells into an entire world.",
    "Calendar time stays steady while subjective progress bends the page."
  ],
  create({ gfx }) {
    // High-res base calendar texture
    const cal = createCanvasLayer(2048, 1280);
    {
      const c = cal.ctx;
      c.fillStyle = "#f4f2ee";
      c.fillRect(0, 0, 2048, 1280);

      // Header band
      c.fillStyle = "#16181e";
      c.font = '800 132px "SF Pro Display", -apple-system, sans-serif';
      c.textAlign = "left";
      c.textBaseline = "top";
      c.fillText("2027", 72, 42);

      c.font = '500 44px "SF Pro Display", -apple-system, sans-serif';
      c.fillStyle = "#2b303a";
      c.fillText("Now size each day", 640, 56);
      c.fillText("by how much happens in it.", 640, 112);

      // Draw crisp calendar grid cells
      const cols = 10;
      const rows = 5;
      const gx = 72;
      const gy = 210;
      const gw = 1904;
      const gh = 960;
      const cw = gw / cols;
      const ch = gh / rows;

      c.strokeStyle = "#353942";
      c.lineWidth = 2.5;
      let day = 1;
      for (let r = 0; r < rows; r++) {
        for (let col = 0; col < cols; col++) {
          const x = gx + col * cw;
          const y = gy + r * ch;
          c.strokeRect(x, y, cw, ch);
          c.fillStyle = "#22252c";
          c.font = '500 34px "SF Pro Display", -apple-system, sans-serif';
          c.fillText(String(((day - 1) % 31) + 1), x + 16, y + 14);
          day++;
        }
      }

      // Highlighted blue-bordered July 1 cell
      const jx = gx + 6 * cw;
      const jy = gy + 2 * ch;
      c.strokeStyle = "#2b5cff";
      c.lineWidth = 7;
      c.strokeRect(jx, jy, cw * 1.4, ch * 1.15);
      c.fillStyle = "#ffffff";
      c.fillRect(jx - 40, jy + ch * 1.15 + 14, 520, 62);
      c.strokeStyle = "#1f232b";
      c.lineWidth = 2.5;
      c.strokeRect(jx - 40, jy + ch * 1.15 + 14, 520, 62);
      c.fillStyle = "#14161c";
      c.font = '600 34px "SF Pro Display", -apple-system, sans-serif';
      c.fillText("1 July: superintelligence", jx - 16, jy + ch * 1.15 + 26);

      // April callout box
      c.fillStyle = "#ffffff";
      c.fillRect(420, 995, 690, 56);
      c.strokeRect(420, 995, 690, 56);
      c.font = '500 28px "SF Pro Display", -apple-system, sans-serif';
      c.fillText("12 April: AI that beats the best human researchers", 442, 1009);

      cal.tex.needsUpdate = true;
    }

    const pass = gfx.pass(
      GLSL_COLOR +
      `uniform sampler2D tCal;
      uniform float uWarp, uT;
      void main() {
        vec2 uv = vUv;
        // Keep top header band mostly flat; warp calendar body exponentially toward the right
        float bodyMask = smoothstep(0.86, 0.78, uv.y);
        float w = uWarp * bodyMask;
        // Non-linear exponential compression on the left + radial dilation around July 1
        vec2 warped = uv;
        warped.x = mix(uv.x, pow(clamp(uv.x, 0.0, 1.0), 1.0 - 0.58 * w), bodyMask);
        vec2 focus = vec2(0.72, 0.44);
        vec2 d = warped - focus;
        float dist = length(d * vec2(1.4, 1.0));
        warped -= d * exp(-dist * 3.4) * 0.24 * w;
        // Subtle cylindrical page curvature
        warped.y += sin(uv.x * 3.14159) * 0.035 * w;

        vec3 col = texture(tCal, clamp(warped, 0.0, 1.0)).rgb;
        // Red ink glow on compressed early months
        float leftCompress = smoothstep(0.32, 0.02, uv.x) * w;
        col = mix(col, vec3(0.86, 0.28, 0.16), leftCompress * 0.35);
        // Subtle vignette shading from page curvature
        col *= 1.0 - 0.14 * leftCompress;
        o = vec4(clamp(col, 0.0, 1.0), 1.0);
      }`,
      { tCal: cal.tex, uWarp: 0, uT: 0 }
    );

    return {
      render(s, out) {
        const warp = easeInOutCubic(s.p[1]) * 0.65 + easeInOutCubic(s.p[2]) * 0.55;
        pass.u.uWarp.value = Math.min(1.2, warp);
        pass.u.uT.value = s.t;
        pass.render(out);
      },
      dispose() {
        cal.tex.dispose();
        pass.dispose();
      }
    };
  }
};
