/**
 * [INPUT]: 依赖 engine/fonts 的 Ln、i18n 的 tx 与浏览器 Canvas 2D 上下文。
 * [OUTPUT]: 提供 METR 时间轴曲线、数据点、插值函数、颜色与可绘制图表面板。
 * [POS]: shared 的时间轴图表模块。中文模式翻译刻度、标题、副标题与模型标注。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */
import { Ln } from "../engine/fonts";
import { tx } from "../i18n";
import type { Point2 } from "../engine/types";

export interface ChartPoint {
  n: string;
  t: number;
  h: number;
  label?: string;
}

export interface ChartDrawOptions {
  curve?: boolean;
  labels?: boolean;
  upTo?: number;
  bg?: boolean;
}

export interface ChartFace {
  readonly drawFace: (
    context: CanvasRenderingContext2D,
    width: number,
    height: number,
    options?: ChartDrawOptions,
  ) => void;
}

var a0 = {} as ChartFace;
Object.defineProperty(a0, "drawFace", { get: () => $f, enumerable: true });
var Kf: number = 4.27578834847675,
  vA = 110 / 1920,
  xA = 1760 / 1920,
  K3 = 2019,
  gA = 2027.6,
  Er = (i: number): number => vA + ((i - K3) / (gA - K3)) * xA,
  ns = (i: number): number => 0.0645 + i / Kf,
  Wi = (i: number, t: number): number => i + (t - 0.5) / 12,
  Uo: ChartPoint[] = [
    { n: "GPT-2", t: Wi(2019, 2), h: 9e-4 },
    { n: "GPT-3", t: Wi(2020, 5), h: 0.0024 },
    { n: "GPT-3.5", t: Wi(2022, 3), h: 0.01 },
    { n: "GPT-4", t: Wi(2023, 3), h: 0.0665, label: "GPT-4, 4 minutes" },
    { n: "GPT-4o", t: Wi(2024, 5), h: 0.1165 },
    { n: "Claude 3.5 Sonnet", t: Wi(2024, 10), h: 0.342 },
    { n: "o1", t: Wi(2024, 12), h: 0.647 },
    { n: "Claude 3.7 Sonnet", t: Wi(2025, 2), h: 1 },
    { n: "o3", t: Wi(2025, 4), h: 2, label: "o3, 2 hours" },
    { n: "GPT-5", t: Wi(2025, 8), h: 3.38 },
    { n: "Opus 4.5", t: Wi(2025, 11), h: 4.88, label: "Opus 4.5, 4.9 hours" },
    { n: "GPT-5.2", t: Wi(2025, 12), h: 5.87 },
    { n: "Opus 4.6", t: Wi(2026, 2), h: 11.98, label: "Opus 4.6, 12 hours" },
    { n: "Mythos Preview", t: Wi(2026, 4), h: 17.4, label: "Mythos Preview, 17 hours" },
    { n: "GPT-6 Astra", t: Wi(2026, 9), h: 40, label: "GPT-6 Astra, 40 hours" },
  ],
  Yf: { t: number; h: number } = { t: Wi(2027, 7), h: 200 },
  ws: Record<string, ChartPoint> = Object.fromEntries(Uo.map((i) => [i.n, i] as [string, ChartPoint])),
  ui: Point2[] = [...Uo.map((i) => [i.t, Math.log(i.h)] as Point2)],
  Ks = ui.length,
  Xf = [];
{
  let i = [];
  for (let t = 0; t < Ks - 1; t++) i.push((ui[t + 1][1] - ui[t][1]) / (ui[t + 1][0] - ui[t][0]));
  ((Xf[0] = i[0]), (Xf[Ks - 1] = i[Ks - 2] * 0.6));
  for (let t = 1; t < Ks - 1; t++) {
    let e = ui[t][0] - ui[t - 1][0],
      n = ui[t + 1][0] - ui[t][0];
    Xf[t] = (3 * (e + n)) / ((2 * n + e) / i[t - 1] + (n + 2 * e) / i[t]);
  }
}
var yA: number = Math.log(Yf.h / Uo[Ks - 1].h) / (Yf.t - Uo[Ks - 1].t);
function jf(i: number): number {
  if (i <= ui[0][0]) return Math.exp(ui[0][1]);
  if (i >= ui[Ks - 1][0]) return Uo[Ks - 1].h * Math.exp(yA * (i - ui[Ks - 1][0]));
  let t = 0;
  for (; i > ui[t + 1][0];) t++;
  let e = ui[t + 1][0] - ui[t][0],
    n = (i - ui[t][0]) / e,
    o = n * n,
    s = o * n;
  return Math.exp(
    (2 * s - 3 * o + 1) * ui[t][1] +
      (s - 2 * o + n) * e * Xf[t] +
      (-2 * s + 3 * o) * ui[t + 1][1] +
      (s - o) * e * Xf[t + 1],
  );
}
function j3(i: number): number {
  let t = ui[0][0],
    e = Yf.t;
  for (let n = 0; n < 50; n++) {
    let o = (t + e) / 2;
    jf(o) < i ? (t = o) : (e = o);
  }
  return (t + e) / 2;
}
var s0 = "#15181d",
  uc: string = "#d4331a";
function $f(i: CanvasRenderingContext2D, t: number, e: number, n: ChartDrawOptions = {}): void {
  let { curve: o = !0, labels: s = !0, upTo: a = ws["GPT-4"].t, bg: r = !0 } = n,
    l = Math.max(t / 1920, e / 1080);
  (i.save(),
    r && ((i.fillStyle = "#ffffff"), i.fillRect(0, 0, t, e)),
    i.translate((t - 1920 * l) / 2, (e - 1080 * l) / 2),
    i.scale(l, l));
  let c = (f: number): number => Er(f) * 1920,
    u = (f: number): number => (1 - ns(f)) * 1080;
  ((i.textBaseline = "alphabetic"), (i.lineCap = "round"), (i.lineJoin = "round"));
  for (let f = 1; f <= 3; f++) {
    let h = u(f);
    ((i.fillStyle = "#dfe2e6"), i.fillRect(110, h - 0.75, 1760, 1.5));
  }
  ((i.fillStyle = "#b4bac2"),
    i.fillRect(110, u(0) - 1, 1760, 2),
    (i.font = Ln("text", 31)),
    (i.fillStyle = "#7d848e"),
    (i.textAlign = "left"));
  for (let f = 1; f <= 3; f++) i.fillText(tx(f === 1 ? "1 hour" : f + " hours"), 110, u(f) - 13);
  for (let f = 2019; f <= 2027; f++) {
    let h = c(f);
    ((i.fillStyle = "#b4bac2"),
      i.fillRect(h - 0.75, u(0), 1.5, 9),
      (i.fillStyle = "#7d848e"),
      (i.font = Ln("text", 28)),
      i.fillText(String(f), h, u(0) + 44));
  }
  if (
    ((i.fillStyle = s0),
    (i.font = Ln("display", 54)),
    "letterSpacing" in i && (i.letterSpacing = "-0.6px"),
    i.fillText(tx("How long a task AI can finish on its own"), 107, 116),
    "letterSpacing" in i && (i.letterSpacing = "0px"),
    (i.fillStyle = "#7d848e"),
    (i.font = Ln("text", 33)),
    i.fillText(tx("METR, 50% success, linear scale"), 110, 178),
    o)
  ) {
    i.beginPath();
    let f = Uo[0].t,
      h = Math.min(a, j3(4.2)),
      d = 700;
    for (let p = 0; p <= d; p++) {
      let x = f + ((h - f) * p) / d,
        v = c(x),
        m = u(jf(x));
      p ? i.lineTo(v, m) : i.moveTo(v, m);
    }
    ((i.strokeStyle = uc), (i.lineWidth = 9), i.stroke());
    for (let p of Uo)
      p.t <= a + 1e-4 &&
        p.h < 4.2 &&
        (i.beginPath(), i.arc(c(p.t), u(p.h), 9.5, 0, 7), (i.fillStyle = s0), i.fill());
  }
  if (s)
    for (let f of ["GPT-4", "o3"]) {
      let h = ws[f];
      h.t > a + 1e-4 ||
        ((i.font = Ln("textMed", 48)),
        (i.fillStyle = s0),
        (i.textAlign = "right"),
        i.fillText(tx(h.label), c(h.t) + (f === "GPT-4" ? 14 : -34), u(h.h) + (f === "GPT-4" ? -36 : 16)),
        (i.textAlign = "left"));
    }
  i.restore();
}

export {
  $f,
  $f as drawChart,
  Er,
  Er as yearToX,
  Kf,
  Kf as HOURS_PER_DECADE,
  Uo,
  Uo as chartPoints,
  Yf,
  Yf as targetPoint,
  a0,
  a0 as chartFace,
  jf,
  jf as hoursAt,
  ns,
  ns as hoursToY,
  uc,
  uc as curveColor,
  ws,
  ws as pointsByName,
};
