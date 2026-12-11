import * as THREE from "three";
import { createCanvasLayer } from "../engine/view";
import { easeOutCubic, lerp, smoothstep } from "../engine/math";
import type { SceneDef } from "../engine/types";

/**
 * Scene 01 — The Future of AI
 * Opens as a dull default white slide ("The Future of AI / An Overview"),
 * then a live selection marquee and cursor rewrite the slide into bold typography: "Better."
 */
export const sceneOffice: SceneDef = {
  id: "office",
  title: "The Future of AI",
  enterWith: "fade",
  hud: { font: "arial", color: "#808080", alpha: 0.9 },
  beats: [
    { dur: 1.0, hold: 3.5, page: "1" },
    { dur: 2.6, hold: 3.0, page: "1" },
    { dur: 2.4, hold: 3.5, page: "1" }
  ],
  notes: [
    "Every talk about AI starts with a slide like this. White background, Arial, a thin blue bar at the bottom.",
    "Wait—something is selecting the title box. The slide is editing itself.",
    "One word, bold, and a red circle: Better. Let's throw away the template and look at the real chart."
  ],
  create({ gfx }) {
    const { canvas, ctx, tex } = createCanvasLayer(1920, 1080);
    const pass = gfx.pass("uniform sampler2D tA; void main() { o = texture(tA, vUv); }", { tA: tex });

    function drawCursor(x: number, y: number): void {
      ctx.save();
      ctx.translate(x, y);
      ctx.fillStyle = "#111111";
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, 34);
      ctx.lineTo(9, 25);
      ctx.lineTo(16, 38);
      ctx.lineTo(22, 35);
      ctx.lineTo(15, 22);
      ctx.lineTo(26, 22);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    function drawSelectionBox(x: number, y: number, w: number, h: number, alpha: number): void {
      if (alpha <= 0.01) return;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = "#2b5cff";
      ctx.lineWidth = 3;
      ctx.strokeRect(x, y, w, h);
      const r = 6;
      const pts = [
        [x, y], [x + w / 2, y], [x + w, y],
        [x, y + h / 2], [x + w, y + h / 2],
        [x, y + h], [x + w / 2, y + h], [x + w, y + h]
      ];
      ctx.fillStyle = "#ffffff";
      for (const [px, py] of pts) {
        ctx.fillRect(px - r, py - r, r * 2, r * 2);
        ctx.strokeRect(px - r, py - r, r * 2, r * 2);
      }
      // Rotation handle
      ctx.beginPath();
      ctx.moveTo(x + w / 2, y);
      ctx.lineTo(x + w / 2, y - 34);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x + w / 2, y - 38, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    return {
      render(s, out) {
        const b1 = s.p[1];
        const b2 = s.p[2];

        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, 1920, 1080);

        // Classic boring PowerPoint bottom blue stripe fades out on beat 2
        const barAlpha = 1 - smoothstep(0.15, 0.7, b2);
        if (barAlpha > 0.01) {
          ctx.save();
          ctx.globalAlpha = barAlpha;
          ctx.fillStyle = "#8aa7d6";
          ctx.fillRect(0, 1044, 1920, 6);
          ctx.fillStyle = "#4472c4";
          ctx.fillRect(0, 1052, 1920, 28);
          ctx.restore();
        }

        if (b2 < 0.05) {
          // Beat 0 & Beat 1: dull slide being selected & dragged
          const selAlpha = smoothstep(0.05, 0.35, b1);
          const drag = easeOutCubic(smoothstep(0.4, 0.95, b1));
          const titleY = lerp(455, 420, drag);

          ctx.fillStyle = "#000000";
          ctx.font = '400 104px Arial, Helvetica, sans-serif';
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText("The Future of AI", 960, titleY);

          const subAlpha = 1 - smoothstep(0.45, 0.85, b1);
          if (subAlpha > 0.01) {
            ctx.save();
            ctx.globalAlpha = subAlpha;
            ctx.fillStyle = "#767676";
            ctx.font = '400 44px Arial, Helvetica, sans-serif';
            ctx.fillText("An Overview", 960, 590);
            ctx.restore();
          }

          drawSelectionBox(540, titleY - 72, 840, 144, selAlpha);
          if (b1 > 0.01) {
            const cx = lerp(1460, 990, easeOutCubic(Math.min(1, b1 * 1.4)));
            const cy = lerp(740, titleY + 18, easeOutCubic(Math.min(1, b1 * 1.4)));
            drawCursor(cx, cy);
          }
        } else {
          // Beat 2: Swiss editorial takeover — red circle + bold "Better." in blue selection frame
          const k = easeOutCubic(smoothstep(0.05, 0.85, b2));
          const circleR = lerp(0, 235, easeOutCubic(smoothstep(0.15, 0.8, b2)));
          if (circleR > 1) {
            ctx.fillStyle = "#cf3b28";
            ctx.beginPath();
            ctx.arc(1355, 360, circleR, 0, Math.PI * 2);
            ctx.fill();
          }

          const word = "Better.";
          const chars = Math.max(1, Math.round(word.length * smoothstep(0.05, 0.55, b2)));
          const shown = word.slice(0, chars);

          ctx.fillStyle = "#0d0f14";
          ctx.font = '800 310px "SF Pro Display", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
          ctx.textAlign = "left";
          ctx.textBaseline = "middle";
          const wx = 148;
          const wy = 695;
          ctx.fillText(shown, wx, wy);

          const boxW = lerp(420, 1085, k);
          drawSelectionBox(wx - 22, wy - 165, boxW, 310, 1);

          const curX = lerp(990, wx + boxW + 24, k);
          const curY = lerp(440, wy + 120, k);
          drawCursor(curX, curY);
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
