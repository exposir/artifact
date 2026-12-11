var WT = {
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
  Ln = (i, t) => {
    let e = typeof i == "string" ? WT[i] : i;
    return `${e.style || "normal"} ${e.weight} ${t}px ${e.raw ? e.family : `"${e.family}", Arial, sans-serif`}`;
  };
async function M3(i = "fonts/") {
  let t = window.__FONTS || {},
    e = (o) => t[o] || i + o,
    n = [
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

export { Ln, M3 };
