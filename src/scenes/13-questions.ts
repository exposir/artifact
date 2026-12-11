import { createCanvasLayer } from "../engine/view";
import { easeOutCubic, lerp, smoothstep } from "../engine/math";
import type { SceneDef } from "../engine/types";

/**
 * Scene 13 — Any questions?
 * Quiet, full-circle return to the plain white slide from Scene 01—with one final
 * live self-edit turning the subtitle into: "What do you want?"
 */
export const sceneQuestions: SceneDef = {
  id: "questions",
  title: "Any questions?",
  enterWith: "portal-out",
  hud: { font: "arial", color: "#7f7f7f", alpha: 0.9 },
  beats: [
    { dur: 1.0, hold: 3.5, page: "1" },
    { dur: 2.6, hold: 4.0, page: "1" },
    { dur: 3.0, hold: 8.0, page: "1" }
  ],
  notes: [
    "Any questions?",
    "Wait—one last edit to the subtitle box.",
    "What do you want? Because the answer we give in the next few years is the one that gets built."
  ],
  create({ gfx }) {
    const { ctx, tex } = createCanvasLayer(1920, 1080);
    const pass = gfx.pass("uniform sampler2D tA; void main() { o = texture(tA, vUv); }", { tA: tex });

    return {
      render(s, out) {
        const b1 = s.p[1];
        const b2 = s.p[2];

        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, 1920, 1080);

        // Return of the quiet blue PowerPoint bottom ribbon
        ctx.fillStyle = "#8aa7d6";
        ctx.fillRect(0, 1044, 1920, 6);
        ctx.fillStyle = "#4472c4";
        ctx.fillRect(0, 1052, 1920, 28);

        ctx.fillStyle = "#000000";
        ctx.font = '400 94px Arial, Helvetica, sans-serif';
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("Any questions?", 960, 448);

        // Subtitle box selected and rewritten to "What do you want?"
        const selAlpha = smoothstep(0.05, 0.4, b1);
        const prompt = "What do you want?";
        const chars = Math.round(prompt.length * smoothstep(0.15, 0.9, b1));
        const shown = prompt.slice(0, chars);

        if (selAlpha > 0.01) {
          const bw = 540;
          const bh = 96;
          const bx = 960 - bw / 2;
          const by = 548;

          ctx.save();
          ctx.globalAlpha = selAlpha * (1 - smoothstep(0.4, 0.9, b2) * 0.55);
          ctx.strokeStyle = "#2b5cff";
          ctx.lineWidth = 2.5;
          ctx.strokeRect(bx, by, bw, bh);
          const r = 5;
          ctx.fillStyle = "#ffffff";
          for (const [px, py] of [
            [bx, by], [bx + bw / 2, by], [bx + bw, by],
            [bx, by + bh / 2], [bx + bw, by + bh / 2],
            [bx, by + bh], [bx + bw / 2, by + bh], [bx + bw, by + bh]
          ]) {
            ctx.fillRect(px - r, py - r, r * 2, r * 2);
            ctx.strokeRect(px - r, py - r, r * 2, r * 2);
          }
          ctx.restore();
        }

        if (shown.length > 0) {
          ctx.fillStyle = "#14161c";
          ctx.font = '500 44px Arial, Helvetica, sans-serif';
          ctx.fillText(shown, 960, 596);
          // Blinking caret while typing
          if (b1 < 0.98 && Math.floor(s.t * 2.5) % 2 === 0) {
            const w = ctx.measureText(shown).width;
            ctx.fillStyle = "#2b5cff";
            ctx.fillRect(960 + w * 0.5 + 4, 570, 3, 52);
          }
        }

        // Subtle cursor sliding away at the end
        if (b1 > 0.02 && b2 < 0.95) {
          const k = easeOutCubic(b2);
          const cx = lerp(1245, 1620, k);
          const cy = lerp(635, 860, k);
          ctx.save();
          ctx.translate(cx, cy);
          ctx.fillStyle = "#111111";
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(0, 32);
          ctx.lineTo(8, 24);
          ctx.lineTo(15, 36);
          ctx.lineTo(20, 33);
          ctx.lineTo(14, 21);
          ctx.lineTo(24, 21);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }

        tex.needsUpdate = true;
        pass.render(out);
      },
      dispose() {
        tex.dispose();
        pass.dispose();
      }
    };
  }
};
