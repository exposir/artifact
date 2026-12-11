/**
 * 1:1 Visual Regression Test Suite for The Battle of Trafalgar
 *
 * Uses an injected deterministic virtual 60fps clock + seeded PRNG (zero production
 * code hooks) to drive BOTH the untouched single-file original Artifact and our
 * modular TypeScript Vite build through all 14 acts + title screen, comparing every
 * frame pixel-by-pixel via pngjs (Match %, MAE 0-255, PSNR dB), plus an automated
 * 14-act Chinese edition smoke & untranslated-English audit.
 */
import fs from "node:fs";
import path from "node:path";
import http from "node:http";
import { spawn } from "node:child_process";
import { PNG } from "pngjs";

const CANDIDATE_URL = process.env.CANDIDATE_URL || "http://127.0.0.1:5174/";
const REF_HTML_PATH = process.env.REF_HTML || "/tmp/trafalgar-ref.html";
const THREE_MIN_PATH = path.resolve(process.cwd(), "node_modules/three/build/three.min.js");
const OUT_DIR = "/tmp/trafalgar-visual-diff";
fs.mkdirSync(OUT_DIR, { recursive: true });

// 15 deterministic checkpoints: opening title map + all 14 acts
const CASES = [
  { name: "00-title-map", act: -1, frames: 30 },
  { name: "01-act0-map", act: 0, frames: 180 },
  { name: "02-act1-dawn", act: 1, frames: 240 },
  { name: "03-act2-chart", act: 2, frames: 240 },
  { name: "04-act3-plan", act: 3, frames: 210, slider: { id: "plan", value: "1000" } },
  { name: "05-act4-catch", act: 4, frames: 210 },
  { name: "06-act5-signal", act: 5, frames: 210, slider: { id: "hoist", value: "12" } },
  { name: "07-act6-fire", act: 6, frames: 240 },
  { name: "08-act7-gundeck", act: 7, frames: 240 },
  { name: "09-act8-melee", act: 8, frames: 240 },
  { name: "10-act9-redoutable", act: 9, frames: 240 },
  { name: "11-act10-orlop", act: 10, frames: 240 },
  { name: "12-act11-dusk", act: 11, frames: 240 },
  { name: "13-act12-storm", act: 12, frames: 240 },
  { name: "14-act13-epilogue", act: 13, frames: 240 }
];

async function ensureRefHtml() {
  if (fs.existsSync(REF_HTML_PATH)) return fs.readFileSync(REF_HTML_PATH, "utf8");
  const url =
    "https://30ab06aa-b82d-41af-b94d-56de2927091c.frame.claudeusercontent.com/_f/1796769054-a116/index.html";
  const res = await fetch(url, { headers: { Referer: "https://claude.ai/" } });
  if (!res.ok) throw new Error(`Failed to fetch reference HTML: ${res.status}`);
  let s = await res.text();
  const m1 = "<!-- frame-runtime -->";
  const m2 = "<!-- /frame-runtime -->";
  if (s.includes(m1) && s.includes(m2)) {
    s = s.slice(0, s.indexOf(m1)) + s.slice(s.indexOf(m2) + m2.length);
  }
  s = s.replace("https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js", "/three.min.js");
  fs.writeFileSync(REF_HTML_PATH, s, "utf8");
  return s;
}

function startRefServer(refHtml) {
  const threeJs = fs.readFileSync(THREE_MIN_PATH);
  const server = http.createServer((req, res) => {
    if (req.url === "/three.min.js") {
      res.writeHead(200, { "Content-Type": "application/javascript; charset=utf-8" });
      res.end(threeJs);
      return;
    }
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    res.end(refHtml);
  });
  return new Promise((resolve) => {
    server.listen(0, "127.0.0.1", () => {
      const { port } = server.address();
      resolve({ url: `http://127.0.0.1:${port}/`, close: () => server.close() });
    });
  });
}

function comparePng(pathA, pathB) {
  const a = PNG.sync.read(fs.readFileSync(pathA));
  const b = PNG.sync.read(fs.readFileSync(pathB));
  if (a.width !== b.width || a.height !== b.height) {
    return {
      ok: false,
      matchPct: 0,
      mae: 255,
      psnr: 0,
      reason: `size mismatch ${a.width}x${a.height} vs ${b.width}x${b.height}`
    };
  }
  const totalPixels = a.width * a.height;
  let absSum = 0;
  let sqSum = 0;
  let matched = 0;
  const tol = 3;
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

/**
 * Injected into BOTH Reference and Candidate pages before any script runs:
 * - Deterministic Math.random (Mulberry32)
 * - Deterministic virtual 60fps clock for performance.now(), requestAnimationFrame(), setTimeout()
 * - Deterministic Date (2026-12-11 12:00:00)
 * - Error capture into window.__errs
 */
const DETERMINISTIC_PRELUDE = `(() => {
  window.__errs = [];
  window.addEventListener("error", (e) => window.__errs.push(e.message || String(e)));
  window.addEventListener("unhandledrejection", (e) => window.__errs.push(String(e.reason)));
  const origConsoleErr = console.error;
  console.error = (...a) => {
    window.__errs.push(a.map(String).join(" "));
    origConsoleErr.apply(console, a);
  };

  // Seeded Math.random
  let seed = 0x18051021 >>> 0;
  Math.random = () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  // Virtual deterministic clock (16.6667ms per frame)
  const STEP_MS = 1000 / 60;
  let vNow = 0;
  let nextId = 1;
  let rafQueue = [];
  let timers = [];
  const nativeRaf = window.requestAnimationFrame.bind(window);
  const nativeSetTimeout = window.setTimeout.bind(window);

  // Freeze Date cleanly
  const FIXED_EPOCH = Date.UTC(2026, 11, 11, 12, 0, 0);
  const OrigDate = Date;
  class FixedDate extends OrigDate {
    constructor(...args) {
      if (args.length === 0) super(FIXED_EPOCH + Math.floor(vNow));
      else super(...args);
    }
    static now() { return FIXED_EPOCH + Math.floor(vNow); }
  }
  window.Date = FixedDate;

  Object.defineProperty(window.performance, "now", {
    configurable: true,
    value: () => vNow
  });

  window.requestAnimationFrame = (cb) => {
    const id = nextId++;
    rafQueue.push({ id, cb });
    return id;
  };
  window.cancelAnimationFrame = (id) => {
    rafQueue = rafQueue.filter((item) => item.id !== id);
  };

  window.setTimeout = (fn, delay = 0, ...args) => {
    const id = nextId++;
    const cb = typeof fn === "function" ? () => fn(...args) : () => {};
    timers.push({ id, at: vNow + Math.max(0, Number(delay) || 0), cb });
    return id;
  };
  window.clearTimeout = (id) => {
    timers = timers.filter((t) => t.id !== id);
  };

  window.__tickOne = () => {
    vNow += STEP_MS;
    // Flush due timers in deterministic order
    for (let guard = 0; guard < 16; guard++) {
      const due = timers.filter((t) => t.at <= vNow);
      if (!due.length) break;
      timers = timers.filter((t) => t.at > vNow);
      due.sort((a, b) => a.at - b.at || a.id - b.id);
      for (const t of due) t.cb();
    }
    const batch = rafQueue;
    rafQueue = [];
    for (const item of batch) item.cb(vNow);
  };

  window.__stepFrames = async (count) => {
    for (let i = 0; i < count; i++) {
      window.__tickOne();
      // Yield microtasks so async boot steps resolve identically
      await Promise.resolve();
      await Promise.resolve();
    }
    await new Promise((r) => nativeRaf(() => nativeRaf(r)));
  };

  window.__nativeWait = (ms) => new Promise((r) => nativeSetTimeout(r, ms));
})();`;

function buildEgoScript(refUrl, candUrl) {
  return `
const CASES = ${JSON.stringify(CASES)};
const OUT_DIR = ${JSON.stringify(OUT_DIR)};
const REF_URL = ${JSON.stringify(refUrl)};
const CAND_URL = ${JSON.stringify(candUrl)};
const ZH_URL = ${JSON.stringify(candUrl.replace(/\/?$/, "/zh.html"))};
const PRELUDE = ${JSON.stringify(DETERMINISTIC_PRELUDE)};

const task = await taskSpace("trafalgar-visual-diff");
const page = task.page("p1");
await page.cdp("Page.addScriptToEvaluateOnNewDocument", { source: PRELUDE });

async function captureRun(url, prefix) {
  await page.goto(url, { waitUntil: "load" });
  // Step virtual frames until boot() completes (#begin becomes enabled)
  for (let i = 0; i < 60; i++) {
    const ready = await page.evaluate(async () => {
      await window.__stepFrames(5);
      const b = document.getElementById("begin");
      return Boolean(b && !b.disabled);
    });
    if (ready) break;
  }
  const ok = await page.evaluate(() => Boolean(document.getElementById("begin") && !document.getElementById("begin").disabled));
  if (!ok) throw new Error("Boot did not finish at " + url);

  for (const c of CASES) {
    await page.evaluate(async (spec) => {
      if (spec.act === 0) {
        document.getElementById("begin").click();
        await window.__nativeWait(2700);
      } else if (spec.act > 0) {
        const btns = document.querySelectorAll("#ticks button");
        if (btns[spec.act]) btns[spec.act].click();
      }
      if (spec.slider) {
        // Step halfway first so transition settles, then apply slider
        await window.__stepFrames(Math.floor(spec.frames / 2));
        const el = document.getElementById(spec.slider.id);
        if (el) {
          el.value = spec.slider.value;
          el.dispatchEvent(new Event("input", { bubbles: true }));
        }
        await window.__stepFrames(spec.frames - Math.floor(spec.frames / 2));
      } else {
        await window.__stepFrames(spec.frames);
      }
    }, c);
    await page.screenshot({ path: OUT_DIR + "/" + prefix + "-" + c.name + ".png" });
  }
  return await page.evaluate(() => window.__errs || []);
}

async function auditZh(url) {
  await page.goto(url, { waitUntil: "load" });
  for (let i = 0; i < 60; i++) {
    const ready = await page.evaluate(async () => {
      await window.__stepFrames(5);
      const b = document.getElementById("begin");
      return Boolean(b && !b.disabled);
    });
    if (ready) break;
  }
  const acts = [];
  for (const c of CASES) {
    const snap = await page.evaluate(async (spec) => {
      if (spec.act === 0) document.getElementById("begin").click();
      else if (spec.act > 0) {
        const btns = document.querySelectorAll("#ticks button");
        if (btns[spec.act]) btns[spec.act].click();
      }
      await window.__stepFrames(spec.frames);
      return {
        name: spec.name,
        line: document.getElementById("line")?.textContent?.trim() || "",
        loc: document.getElementById("loc")?.textContent?.trim() || ""
      };
    }, c);
    acts.push(snap);
  }
  const errs = await page.evaluate(() => window.__errs || []);
  return { acts, errs };
}

const refErrs = await captureRun(REF_URL, "ref");
const candErrs = await captureRun(CAND_URL, "cand");
const zhAudit = await auditZh(ZH_URL);
console.log("RESULT_JSON:" + JSON.stringify({ refErrs, candErrs, zhAudit }));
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

const refHtml = await ensureRefHtml();
const refSrv = await startRefServer(refHtml);
try {
  console.log(`Reference: ${refSrv.url}`);
  console.log(`Candidate: ${CANDIDATE_URL}`);
  const res = await runEgo(buildEgoScript(refSrv.url, CANDIDATE_URL));
  if (res.status !== 0) {
    console.error(res.stdout);
    console.error(res.stderr);
    process.exit(1);
  }
  const combined = `${res.stdout}\n${res.stderr}`;
  const jsonLine = combined.split("\n").find((l) => l.startsWith("RESULT_JSON:"));
  if (!jsonLine) {
    console.error("Missing RESULT_JSON.\nSTDOUT:\n", res.stdout, "\nSTDERR:\n", res.stderr);
    process.exit(1);
  }
  const { refErrs, candErrs, zhAudit } = JSON.parse(jsonLine.slice("RESULT_JSON:".length));

  console.log("\n=== 1:1 VISUAL DIFF RESULTS (15 CHECKS: TITLE + ALL 14 ACTS) ===");
  console.log("Case                 | Match %  | MAE (0-255) | PSNR     | Status");
  console.log("---------------------+----------+-------------+----------+-------");
  let allPass = candErrs.length === 0 && zhAudit.errs.length === 0;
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

  // Check Chinese edition has CJK captions on every act with dialogue & 0 console errors
  const zhBad = zhAudit.acts.filter(
    (a) => a.name !== "00-title-map" && a.line && !/[\u4e00-\u9fff]/.test(a.line)
  );
  console.log(`\nReference console errors: ${refErrs.length}`);
  console.log(`Candidate console errors: ${candErrs.length}`);
  console.log(`Chinese edition console errors: ${zhAudit.errs.length} | Untranslated acts: ${zhBad.length}`);
  if (candErrs.length) console.error("Candidate errors:", candErrs);
  if (zhAudit.errs.length) console.error("ZH errors:", zhAudit.errs);
  if (zhBad.length) {
    console.error("Untranslated ZH lines:", zhBad);
    allPass = false;
  }
  if (!allPass) {
    console.error("\n1:1 visual regression check FAILED.");
    process.exit(1);
  }
  console.log("\nALL 15 VISUAL CHECKS + 14-ACT ZH AUDIT PASSED (1:1 MATCH, 0 ERRORS).");
} finally {
  refSrv.close();
}
