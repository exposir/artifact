/**
 * 1:1 Visual Regression Test Suite
 *
 * Compares the modular Vite reconstruction (CANDIDATE_URL) pixel-by-pixel against
 * the reference single-file artifact (REF_URL) across all 13 scenes + key transitions
 * using the deterministic `window.__deck.test.seek()` and `window.__deck.test.trans()` APIs.
 *
 * Usage:
 *   npm run test:visual
 *   REF_URL=https://page.exposir.workers.dev/research/last-boring-slide/ npm run test:visual
 */
import fs from "node:fs";
import path from "node:path";
import http from "node:http";
import { spawn } from "node:child_process";
import { PNG } from "pngjs";

const CANDIDATE_URL = process.env.CANDIDATE_URL || "http://127.0.0.1:5173/";
const LOCAL_REF_HTML = path.resolve(
  process.cwd(),
  "../../cloudflare-page/artifact/last-boring-slide/index.html"
);
const OUT_DIR = "/tmp/last-boring-slide-visual-diff";
fs.mkdirSync(OUT_DIR, { recursive: true });

// 15 deterministic test cases covering all 13 scenes (with #tower-2 explicitly included) + 2 transitions
const CASES = [
  { name: "01-office-start", type: "seek", scene: "office", beat: 0, t: 0.5 },
  { name: "01-office-better", type: "seek", scene: "office", beat: 2, t: 3.0 },
  { name: "02-tower-2", type: "seek", scene: "tower", beat: 1, t: 3.0 },
  { name: "02-tower-climb", type: "seek", scene: "tower", beat: 3, t: 3.0 },
  { name: "03-boat", type: "seek", scene: "boat", beat: 1, t: 2.5 },
  { name: "04-loop", type: "seek", scene: "loop", beat: 2, t: 2.5 },
  { name: "05-swarm", type: "seek", scene: "swarm", beat: 2, t: 3.0 },
  { name: "06-dominoes", type: "seek", scene: "dominoes", beat: 2, t: 3.0 },
  { name: "07-calendar", type: "seek", scene: "calendar", beat: 2, t: 3.0 },
  { name: "08-lamp", type: "seek", scene: "lamp", beat: 1, t: 2.5 },
  { name: "09-selectall", type: "seek", scene: "selectall", beat: 1, t: 2.5 },
  { name: "10-aim", type: "seek", scene: "aim", beat: 2, t: 2.5 },
  { name: "11-futures", type: "seek", scene: "futures", beat: 1, t: 2.5 },
  { name: "12-pile", type: "seek", scene: "pile", beat: 1, t: 2.5 },
  { name: "13-questions", type: "seek", scene: "questions", beat: 2, t: 2.0 },
  { name: "trans-portal-in", type: "trans", scene: "tower", p: 0.45 },
  { name: "trans-tear", type: "trans", scene: "futures", p: 0.5 }
];

function startRefServer() {
  if (process.env.REF_URL) {
    return Promise.resolve({ url: process.env.REF_URL, close: () => {} });
  }
  if (!fs.existsSync(LOCAL_REF_HTML)) {
    return Promise.resolve({
      url: "https://page.exposir.workers.dev/research/last-boring-slide/",
      close: () => {}
    });
  }
  const html = fs.readFileSync(LOCAL_REF_HTML);
  const server = http.createServer((req, res) => {
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    res.end(html);
  });
  return new Promise((resolve) => {
    server.listen(0, "127.0.0.1", () => {
      const { port } = server.address();
      resolve({
        url: `http://127.0.0.1:${port}/`,
        close: () => server.close()
      });
    });
  });
}

function comparePng(pathA, pathB) {
  const a = PNG.sync.read(fs.readFileSync(pathA));
  const b = PNG.sync.read(fs.readFileSync(pathB));
  if (a.width !== b.width || a.height !== b.height) {
    return {
      ok: false,
      reason: `size mismatch ${a.width}x${a.height} vs ${b.width}x${b.height}`,
      matchPct: 0,
      mae: 255
    };
  }
  const totalPixels = a.width * a.height;
  let absSum = 0;
  let sqSum = 0;
  let matched = 0;
  const tol = 3; // allow <= 3/255 GPU dithering/rounding jitter
  for (let i = 0; i < a.data.length; i += 4) {
    const dr = Math.abs(a.data[i] - b.data[i]);
    const dg = Math.abs(a.data[i + 1] - b.data[i + 1]);
    const db = Math.abs(a.data[i + 2] - b.data[i + 2]);
    absSum += (dr + dg + db) / 3;
    sqSum += (dr * dr + dg * dg + db * db) / 3;
    if (dr <= tol && dg <= tol && db <= tol) matched++;
  }
  const mae = absSum / totalPixels;
  const mse = sqSum / totalPixels;
  const psnr = mse === 0 ? Infinity : 10 * Math.log10((255 * 255) / mse);
  const matchPct = (matched / totalPixels) * 100;
  return { ok: matchPct >= 99.0 && mae <= 1.0, matchPct, mae, psnr };
}

function buildEgoScript(refUrl, candUrl) {
  return `
const CASES = ${JSON.stringify(CASES)};
const OUT_DIR = ${JSON.stringify(OUT_DIR)};
const REF_URL = ${JSON.stringify(refUrl + "?headless=1")};
const CAND_URL = ${JSON.stringify(candUrl + "?headless=1")};

const task = await taskSpace("visual-diff-1to1");
const page = task.page("p1");

await page.cdp("Page.addScriptToEvaluateOnNewDocument", {
  source: 'window.__errs=[]; window.addEventListener("error", e => window.__errs.push(e.message || String(e))); window.addEventListener("unhandledrejection", e => window.__errs.push(String(e.reason))); const origErr = console.error; console.error = (...a) => { window.__errs.push(a.map(String).join(" ")); origErr.apply(console, a); };'
});

async function captureAll(url, prefix) {
  await page.goto(url, { waitUntil: "load" });
  const t0 = Date.now();
  while (Date.now() - t0 < 20000) {
    const ready = await page.evaluate(() => Boolean(window.ready && window.__deck && window.__deck.test));
    if (ready) break;
    await page.waitForTimeout(200);
  }
  const ok = await page.evaluate(() => Boolean(window.ready && window.__deck && window.__deck.test));
  if (!ok) throw new Error("Deck failed to initialize at " + url);

  for (const c of CASES) {
    await page.evaluate(async (spec) => {
      window.__deck.test.resize();
      if (spec.type === "seek") {
        await window.__deck.test.seek(spec.scene, spec.beat, spec.t);
      } else {
        await window.__deck.test.trans(spec.scene, spec.p);
      }
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    }, c);
    await page.screenshot({ path: OUT_DIR + "/" + prefix + "-" + c.name + ".png" });
  }
  const errs = await page.evaluate(() => window.__errs || []);
  return errs;
}

const refErrs = await captureAll(REF_URL, "ref");
const candErrs = await captureAll(CAND_URL, "cand");
console.log("RESULT_JSON:" + JSON.stringify({ refErrs, candErrs }));
await task.finish({ keep: [] });
`;
}

function runEgo(script) {
  return new Promise((resolve, reject) => {
    const child = spawn("ego-browser", ["nodejs"], { stdio: ["pipe", "pipe", "pipe"] });
    let stdout = "";
    let stderr = "";
    child.stdout.on("data", (d) => (stdout += d.toString()));
    child.stderr.on("data", (d) => (stderr += d.toString()));
    child.on("error", reject);
    child.on("close", (status) => resolve({ status, stdout, stderr }));
    child.stdin.write(script);
    child.stdin.end();
  });
}

const refSrv = await startRefServer();
try {
  console.log(`Reference: ${refSrv.url}`);
  console.log(`Candidate: ${CANDIDATE_URL}`);
  const egoScript = buildEgoScript(refSrv.url, CANDIDATE_URL);
  const res = await runEgo(egoScript);
  if (res.status !== 0) {
    console.error(res.stdout);
    console.error(res.stderr);
    process.exit(1);
  }
  const combined = `${res.stdout}\n${res.stderr}`;
  const jsonLine = combined.split("\n").find((l) => l.startsWith("RESULT_JSON:"));
  if (!jsonLine) {
    console.error("Missing RESULT_JSON from ego-browser.\nSTDOUT:\n", res.stdout, "\nSTDERR:\n", res.stderr);
    process.exit(1);
  }
  const { refErrs, candErrs } = JSON.parse(jsonLine.slice("RESULT_JSON:".length));

  console.log("\n=== 1:1 VISUAL DIFF RESULTS (17 CHECKS) ===");
  console.log("Case                 | Match %  | MAE (0-255) | PSNR     | Status");
  console.log("---------------------+----------+-------------+----------+-------");
  let allPass = candErrs.length === 0;
  for (const c of CASES) {
    const r = comparePng(
      path.join(OUT_DIR, `ref-${c.name}.png`),
      path.join(OUT_DIR, `cand-${c.name}.png`)
    );
    const psnrStr = r.psnr === Infinity ? "  ∞ dB" : `${r.psnr.toFixed(1).padStart(5)} dB`;
    const status = r.ok ? "PASS" : "FAIL";
    if (!r.ok) allPass = false;
    console.log(
      `${c.name.padEnd(20)} | ${r.matchPct.toFixed(2).padStart(7)}% | ${r.mae.toFixed(4).padStart(11)} | ${psnrStr} | ${status}`
    );
  }
  console.log(`\nReference console errors: ${refErrs.length}`);
  console.log(`Candidate console errors: ${candErrs.length}`);
  if (candErrs.length) {
    console.error("Candidate errors:", candErrs);
  }
  if (!allPass) {
    console.error("\n1:1 visual regression check FAILED.");
    process.exit(1);
  }
  console.log("\nALL 17 VISUAL CHECKS PASSED (1:1 MATCH, 0 ERRORS).");
} finally {
  refSrv.close();
}
