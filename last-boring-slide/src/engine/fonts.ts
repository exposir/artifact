/**
 * [INPUT]: 依赖浏览器 FontFace、document.fonts 与 window.__FONTS 字体地址覆盖。
 * [OUTPUT]: 提供 Ln 字体串构造器、M3 异步字体加载器及语义别名 loadFonts。
 * [POS]: engine 的字体边界。text、shared 绘制器与 Deck 统一从此处取得字体族与加载状态。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */
export interface FontFaceSpec {
  family: string;
  weight: number;
  style?: string;
  raw?: boolean;
}

var WT: Record<string, FontFaceSpec> = {
    display: { family: "Unb", weight: 300 },
    displayBold: { family: "Unb", weight: 800 },
    text: { family: "Geist", weight: 400 },
    textMed: { family: "Geist", weight: 500 },
    textBold: { family: "Geist", weight: 650 },
    mono: { family: "GeistMono", weight: 400 },
    monoMed: { family: "GeistMono", weight: 500 },
    arial: { family: 'Arial, Arimo, "Liberation Sans", Helvetica', weight: 400, raw: !0 },
    arialBold: { family: 'Arial, Arimo, "Liberation Sans", Helvetica', weight: 700, raw: !0 },
    anton: { family: "Anton", weight: 400 },
    serif: { family: "Newsreader", weight: 400 },
    serifIt: { family: "Newsreader", weight: 400, style: "italic" },
    jb: { family: "JBMono", weight: 700 },
    pixel: { family: "Pixel", weight: 400 },
  },
  Ln = (i: string | FontFaceSpec, t: number): string => {
    let e = typeof i == "string" ? WT[i] : i;
    return `${e.style || "normal"} ${e.weight} ${t}px ${e.raw ? e.family : `"${e.family}", Arial, sans-serif`}`;
  };
async function M3(i: string = "fonts/"): Promise<void> {
  let t = window.__FONTS || {},
    e = (o: string): string => t[o] || i + o,
    n: Array<[string, string, FontFaceDescriptors]> = [
      ["Unb", "unb300.woff", { weight: "300" }],
      ["Unb", "unb800.woff", { weight: "800" }],
      ["Anton", "anton.woff", {}],
      ["JBMono", "jbmono700.woff", { weight: "700" }],
      ["Pixel", "pixel.woff", {}],
      ["Newsreader", "Newsreader-roman.woff2", { weight: "200 800" }],
      ["Newsreader", "Newsreader-italic.woff2", { weight: "200 800", style: "italic" }],
      ["Geist", "geist-latin.woff2", { weight: "100 900" }],
      ["GeistMono", "GeistMono-latin.woff2", { weight: "100 900" }],
    ];
  await Promise.all(
    n.map(async ([o, s, a]) => {
      try {
        let r = new FontFace(o, `url(${e(s)})`, a);
        (await r.load(), document.fonts.add(r));
      } catch (r) {
        console.warn("font", s, r.message);
      }
    }),
  );
}

export { Ln, Ln as fontString, M3, M3 as loadFonts };
