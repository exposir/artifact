import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const dist = path.join(root, "dist");
const assetsDir = path.join(dist, "assets");

const isZh = process.argv.includes("--zh");
const outIdx = process.argv.indexOf("--out");
const outPath =
  outIdx >= 0 && process.argv[outIdx + 1]
    ? path.resolve(process.argv[outIdx + 1])
    : path.join(dist, isZh ? "battle-of-trafalgar-zh.html" : "battle-of-trafalgar.html");

const srcHtml = fs.readFileSync(path.join(root, isZh ? "zh.html" : "index.html"), "utf8");
const files = fs.readdirSync(assetsDir);
const jsFile = files.find((f) => f.endsWith(".js"));
const cssFile = files.find((f) => f.endsWith(".css"));
if (!jsFile || !cssFile) throw new Error("Missing built JS/CSS in dist/assets; run npm run build first.");

const jsCode = fs.readFileSync(path.join(assetsDir, jsFile), "utf8").replace(/<\/script>/gi, "<\\/script>");
const cssCode = fs.readFileSync(path.join(assetsDir, cssFile), "utf8");

const packed = srcHtml
  .replace("</head>", () => `<style>${cssCode}</style></head>`)
  .replace(/<script type="module" src="\/src\/main\.ts"><\/script>/, () => `<script type="module">${jsCode}</script>`);

fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, packed, "utf8");
console.log(`Packed ${outPath} (${(packed.length / 1024).toFixed(1)} KB, lang=${isZh ? "zh" : "en"})`);
