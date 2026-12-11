import { GLSL_COLOR } from "../engine/gfx";
import { createCanvasLayer } from "../engine/view";
import { easeInOutCubic, smoothstep } from "../engine/math";
import type { SceneDef } from "../engine/types";

/**
 * Scene 04 — The loop
 * Recursive self-similar feedback frames ("v1 .. v10") accelerating inward,
 * paired with a clean editorial white caption bar ("The next version builds the next version.").
 */
export const sceneLoop: SceneDef = {
  id: "loop",
  title: "The loop",
  enterWith: "wash",
  hud: { font: "monoMed", color: "#1c1f26" },
  beats: [
    { dur: 2.0, hold: 3.0, page: "v1" },
    { dur: 2.5, hold: 3.2, page: "v4" },
    { dur: 2.8, hold: 3.5, page: "v10" },
    { dur: 2.6, hold: 3.5, page: "v∞" }
  ],
  notes: [
    "In 2026, AI systems started writing the majority of the code merged inside frontier labs.",
    "Code is only the beginning. The same systems begin running experiments and designing training runs.",
    "The next version builds the next version. Each turn of the loop shortens the next.",
    "That is the intelligence explosion in one sentence."
  ],
  create({ gfx }) {
    const caption = createCanvasLayer(1920, 260);
    let lastVer = "";
    function drawCaption(ver: string, subAlpha: number): void {
      if (ver === lastVer && subAlpha > 0.99) return;
      lastVer = ver;
      const c = caption.ctx;
      c.fillStyle = "#faf6ef";
      c.fillRect(0, 0, 1920, 260);
      // Colorful spectrum ruler bar along top edge
      const colors = ["#2b5cff", "#d94520", "#f4a623", "#1d9a6c", "#7c3aed", "#111827"];
      const sw = 1920 / 24;
      for (let i = 0; i < 24; i++) {
        c.fillStyle = colors[i % colors.length];
        c.fillRect(i * sw, 0, sw - 2, 16);
      }
      c.fillStyle = "#16181e";
      c.font = '600 58px "SF Pro Display", -apple-system, BlinkMacSystemFont, sans-serif';
      c.textAlign = "left";
      c.textBaseline = "top";
      c.fillText("The next version builds", 96, 48);
      c.fillText("the next version.", 96, 118);

      c.fillStyle = "#6b7280";
      c.font = '600 32px ui-monospace, "SF Mono", monospace';
      c.textAlign = "right";
      c.fillText(ver, 1824, 150);
      caption.tex.needsUpdate = true;
    }
    drawCaption("v1", 1);

    const pass = gfx.pass(
      GLSL_COLOR +
      `uniform sampler2D tCap;
      uniform float uT, uSpeed, uZoom;
      void main() {
        float barH = 260.0 / 1080.0;
        if (vUv.y < barH) {
          o = texture(tCap, vec2(vUv.x, vUv.y / barH));
          return;
        }
        vec2 uv = vec2(vUv.x, (vUv.y - barH) / (1.0 - barH));
        vec2 p = (uv - 0.5) * vec2(uRes.x / uRes.y, 1.0);
        // Recursive nested tunnel with chromatic ring frames
        float r = max(abs(p.x * 0.88), abs(p.y * 1.12));
        float logR = log2(max(r, 0.002)) - uT * uSpeed - uZoom;
        float layer = fract(logR * 1.25);
        float id = floor(logR * 1.25);
        float ang = atan(p.y, p.x);

        // Procedural psychedelic recursive pattern reminiscent of nested feedback monitors
        float dots = sin(ang * 14.0 + id * 1.7) * sin(layer * 18.0);
        vec3 warm = vec3(0.96, 0.56, 0.14);
        vec3 crimson = vec3(0.84, 0.19, 0.15);
        vec3 cobalt = vec3(0.18, 0.34, 0.88);
        vec3 cream = vec3(0.98, 0.91, 0.72);

        vec3 col = mix(cobalt, warm, smoothstep(-0.4, 0.5, sin(id * 0.9 + layer * 4.2)));
        col = mix(col, crimson, smoothstep(0.2, 0.85, dots));
        // Crisp nested viewport frame borders
        float frame = 1.0 - smoothstep(0.0, 0.045, min(layer, 1.0 - layer));
        col = mix(col, cream, frame * 0.85);
        // Inner dark center depth
        col *= smoothstep(0.015, 0.14, r);
        o = vec4(clamp(col, 0.0, 1.0), 1.0);
      }`,
      { tCap: caption.tex, uT: 0, uSpeed: 0.45, uZoom: 0 }
    );

    return {
      render(s, out) {
        const speed = 0.35 + easeInOutCubic(s.p[1]) * 0.65 + easeInOutCubic(s.p[2]) * 1.25 + s.p[3] * 1.6;
        const verNum = Math.min(99, 1 + Math.floor(s.p[1] * 3 + s.p[2] * 6 + s.p[3] * 30));
        drawCaption(s.p[3] > 0.7 ? "v∞" : `v${verNum}`, smoothstep(0, 0.5, s.p[0]));
        pass.u.uT.value = s.t;
        pass.u.uSpeed.value = speed;
        pass.u.uZoom.value = s.p[2] * 2.0 + s.p[3] * 4.0;
        pass.render(out);
      },
      dispose() {
        caption.tex.dispose();
        pass.dispose();
      }
    };
  }
};
