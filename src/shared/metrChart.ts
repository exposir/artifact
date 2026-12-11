export interface MetrPoint {
  name: string;
  year: number;
  hours: number;
  label?: string;
}

/**
 * METR 50% autonomous task-horizon dataset (linear hours, 2019 -> 2027).
 * Doubling roughly every ~3.6-7 months across frontier models.
 */
export const METR_POINTS: MetrPoint[] = [
  { name: "GPT-2", year: 2019.1, hours: 0.001 },
  { name: "GPT-3", year: 2020.4, hours: 0.004 },
  { name: "GPT-3.5", year: 2022.2, hours: 0.025 },
  { name: "GPT-4", year: 2023.2, hours: 0.067, label: "GPT-4, 4 minutes" },
  { name: "GPT-4o", year: 2024.35, hours: 0.12 },
  { name: "Claude 3.5", year: 2024.75, hours: 0.34 },
  { name: "o1", year: 2024.92, hours: 0.65 },
  { name: "Claude 3.7", year: 2025.05, hours: 1.0 },
  { name: "o3", year: 2025.15, hours: 1.55 }
];

/**
 * Render the iconic crisp white METR slide face onto a Canvas2D context.
 * Used as the face texture of the towering monolith in scene 02-tower.
 */
export function drawMetrSlide(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  opts: { reveal?: number; showFullCurve?: number; showTowerLabel?: number } = {}
): void {
  const reveal = opts.reveal ?? 1;
  const full = opts.showFullCurve ?? 0;

  // Warm paper off-white background
  ctx.fillStyle = "#f5f1ea";
  ctx.fillRect(0, 0, W, H);

  // Subtle paper grain border
  ctx.strokeStyle = "rgba(40, 34, 28, 0.06)";
  ctx.lineWidth = Math.max(2, W * 0.002);
  ctx.strokeRect(0, 0, W, H);

  const padL = W * 0.085;
  const padR = W * 0.08;
  const padT = H * 0.1;
  const padB = H * 0.14;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const baseY = H - padB;

  // Title & subtitle
  ctx.fillStyle = "#191714";
  ctx.font = `600 ${Math.round(W * 0.036)}px -apple-system, BlinkMacSystemFont, "SF Pro Display", sans-serif`;
  ctx.textBaseline = "top";
  ctx.textAlign = "left";
  ctx.fillText("How long a task AI can finish on its own", padL, padT * 0.52);

  ctx.fillStyle = "#7a7369";
  ctx.font = `400 ${Math.round(W * 0.018)}px -apple-system, BlinkMacSystemFont, sans-serif`;
  ctx.fillText("METR, 50% success, linear scale", padL, padT * 0.52 + W * 0.048);

  // Horizontal grid lines (1 hour, 2 hours, 3 hours)
  const maxHours = 3.2;
  ctx.font = `400 ${Math.round(W * 0.017)}px -apple-system, BlinkMacSystemFont, sans-serif`;
  for (let hr = 1; hr <= 3; hr++) {
    const y = baseY - (hr / maxHours) * plotH * 0.84;
    ctx.strokeStyle = "rgba(25, 23, 20, 0.09)";
    ctx.lineWidth = Math.max(1.5, W * 0.0012);
    ctx.beginPath();
    ctx.moveTo(padL, y);
    ctx.lineTo(W - padR, y);
    ctx.stroke();

    ctx.fillStyle = "#7a7369";
    ctx.textAlign = "left";
    ctx.fillText(hr === 1 ? "1 hour" : `${hr} hours`, padL, y - W * 0.025);
  }

  // X-axis baseline & years 2019..2027
  ctx.strokeStyle = "rgba(25, 23, 20, 0.22)";
  ctx.lineWidth = Math.max(2, W * 0.0018);
  ctx.beginPath();
  ctx.moveTo(padL, baseY);
  ctx.lineTo(W - padR, baseY);
  ctx.stroke();

  const yearMin = 2019;
  const yearMax = 2027.2;
  const xOf = (yr: number) => padL + ((yr - yearMin) / (yearMax - yearMin)) * plotW;
  const yOf = (hrs: number) => baseY - (hrs / maxHours) * plotH * 0.84;

  ctx.fillStyle = "#8a8278";
  ctx.font = `400 ${Math.round(W * 0.0165)}px -apple-system, BlinkMacSystemFont, sans-serif`;
  ctx.textAlign = "center";
  for (let yr = 2019; yr <= 2027; yr++) {
    ctx.fillText(String(yr), xOf(yr), baseY + W * 0.016);
  }

  // Build curve sample points
  const pts = METR_POINTS.map((p) => ({ ...p, x: xOf(p.year), y: yOf(p.hours) }));
  // Extend rocket vertical surge if full > 0
  if (full > 0.01) {
    const extraSteps = 12;
    for (let i = 1; i <= extraSteps; i++) {
      const f = (i / extraSteps) * full;
      const yr = 2025.15 + f * 0.75;
      const hrs = 1.55 * Math.pow(2, f * 3.1);
      pts.push({ name: "", year: yr, hours: hrs, x: xOf(yr), y: yOf(hrs) });
    }
  }

  const maxIdx = Math.max(1, Math.floor((pts.length - 1) * reveal));
  // Smooth orange-vermilion exponential curve
  ctx.strokeStyle = "#d94520";
  ctx.lineWidth = Math.max(5, W * 0.0055);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  for (let i = 0; i <= maxIdx; i++) {
    const p = pts[i];
    if (i === 0) {
      ctx.moveTo(p.x, p.y);
    } else {
      const prev = pts[i - 1];
      const mx = (prev.x + p.x) * 0.5;
      const my = (prev.y + p.y) * 0.5;
      ctx.quadraticCurveTo(prev.x, prev.y, mx, my);
    }
  }
  const last = pts[maxIdx];
  ctx.lineTo(last.x, last.y);
  ctx.stroke();

  // Data point dots
  const dotR = Math.max(5, W * 0.0052);
  for (let i = 0; i <= Math.min(maxIdx, METR_POINTS.length - 1); i++) {
    const p = pts[i];
    ctx.fillStyle = i === Math.min(maxIdx, METR_POINTS.length - 1) ? "#d94520" : "#4a4038";
    ctx.beginPath();
    ctx.arc(p.x, p.y, dotR, 0, Math.PI * 2);
    ctx.fill();
  }

  // Callout label: "GPT-4, 4 minutes"
  if (reveal > 0.35) {
    const g4 = pts[3];
    ctx.fillStyle = "#2b2520";
    ctx.font = `500 ${Math.round(W * 0.025)}px -apple-system, BlinkMacSystemFont, sans-serif`;
    ctx.textAlign = "center";
    ctx.fillText("GPT-4, 4 minutes", g4.x, g4.y - W * 0.055);
  }
}
