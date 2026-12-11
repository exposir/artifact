import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const dist = path.join(root, "dist");
const assetsDir = path.join(dist, "assets");
const fontsDir = path.join(dist, "fonts");

const lang = process.argv.includes("--zh") ? "zh" : "en";
const outArgIdx = process.argv.indexOf("--out");
const outPath =
  outArgIdx >= 0 && process.argv[outArgIdx + 1]
    ? path.resolve(process.argv[outArgIdx + 1])
    : path.join(dist, lang === "zh" ? "last-boring-slide-zh.html" : "last-boring-slide.html");

const distAssets = fs.readdirSync(assetsDir);
const jsFile = distAssets.find((f) => f.endsWith(".js"));
const cssFile = distAssets.find((f) => f.endsWith(".css"));
if (!jsFile || !cssFile) {
  throw new Error("Missing built JS/CSS in dist/assets; run npm run build first.");
}

const jsCode = fs.readFileSync(path.join(assetsDir, jsFile), "utf8").replace(/<\/script>/gi, "<\\/script>");
const cssCode = fs.readFileSync(path.join(assetsDir, cssFile), "utf8");

const fontsMap = {};
for (const f of fs.readdirSync(fontsDir)) {
  const mime = f.endsWith(".woff2") ? "font/woff2" : "font/woff";
  fontsMap[f] = "data:" + mime + ";base64," + fs.readFileSync(path.join(fontsDir, f)).toString("base64");
}

const assetsMap = {};
for (const f of distAssets) {
  if (!f.endsWith(".jpg") && !f.endsWith(".jpeg") && !f.endsWith(".png")) continue;
  const mime = f.endsWith(".png") ? "image/png" : "image/jpeg";
  assetsMap[f] = "data:" + mime + ";base64," + fs.readFileSync(path.join(assetsDir, f)).toString("base64");
}

const isZh = lang === "zh";
const htmlAttr = isZh ? 'lang="zh-CN" data-lang="zh"' : 'lang="en"';
const title = isZh ? "最后一页无聊的幻灯片" : "The Last Boring Slide (Fork)";

const outHtml = `<!doctype html>
<html ${htmlAttr}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${title}</title>
<style>${cssCode}</style>
</head>
<body>
<canvas id="stage" tabindex="0" aria-label="The presentation"></canvas>
<div id="ui"></div>
<script>window.__FONTS=${JSON.stringify(fontsMap)};window.__ASSETS=${JSON.stringify(assetsMap)};</script>
<script type="module">${jsCode}</script>
</body>
</html>
`;

fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, outHtml, "utf8");
console.log(`Packed ${outPath} (${(outHtml.length / 1024).toFixed(1)} KB, lang=${lang})`);
