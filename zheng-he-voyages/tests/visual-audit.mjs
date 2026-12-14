/**
 * Deterministic 16-Checkpoint Visual & Bilingual Audit Suite for Zheng He's Seven Voyages
 *
 * Serves dist/ locally, drives both index.html (ZH) and en.html (EN) through the opening
 * parchment sea-chart curtain and all 14 acts (including interactive formation morph,
 * Palembang fire counterstrike, 12-finger Qianxingban Polaris sighting, watertight hold,
 * swinging-lantern cabin, and live-clock starlit epilogue), captures screenshots to
 * /tmp/zhenghe-visual-audit, and verifies zero WebGL/console errors & zero untranslated leaks.
 */
import fs from "node:fs";
import path from "node:path";
import http from "node:http";
import { spawn } from "node:child_process";

const DIST_DIR = path.resolve(process.cwd(), "dist");
const OUT_DIR = "/tmp/zhenghe-visual-audit";
fs.mkdirSync(OUT_DIR, { recursive: true });

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".jpg": "image/jpeg",
  ".png": "image/png",
  ".svg": "image/svg+xml"
};

function startDistServer() {
  const server = http.createServer((req, res) => {
    const clean = (req.url || "/").split("?")[0];
    const rel = clean === "/" ? "index.html" : clean.replace(/^\/+/, "");
    const fp = path.join(DIST_DIR, rel);
    if (!fs.existsSync(fp) || !fs.statSync(fp).isFile()) {
      res.writeHead(404);
      res.end("Not found");
      return;
    }
    res.writeHead(200, { "Content-Type": MIME[path.extname(fp)] || "application/octet-stream" });
    res.end(fs.readFileSync(fp));
  });
  return new Promise((resolve) => {
    server.listen(0, "127.0.0.1", () => {
      const { port } = server.address();
      resolve({ url: `http://127.0.0.1:${port}`, close: () => server.close() });
    });
  });
}

const CASES = [
  { name: "00-title-curtain", act: -1, frames: 90 },
  { name: "01-act0-map", act: 0, frames: 240, beat: 1 },
  { name: "02-act1-dawn", act: 1, frames: 320 },
  { name: "03-act2-chart", act: 2, frames: 260 },
  { name: "04a-act3-columbus", act: 3, frames: 210, slider: { id: "plan", value: "0" } },
  { name: "04b-act3-armada", act: 3, frames: 210, slider: { id: "plan", value: "1000" } },
  { name: "05-act4-fuchuan", act: 4, frames: 260 },
  { name: "06-act5-hold", act: 5, frames: 280 },
  { name: "07-act6-palembang", act: 6, frames: 280, beat: 1 },
  { name: "08-act7-qianxing", act: 7, frames: 240, slider: { id: "hoist", value: "10" } },
  { name: "09-act8-malacca", act: 8, frames: 280 },
  { name: "10-act9-calicut", act: 9, frames: 280 },
  { name: "11-act10-africa", act: 10, frames: 260 },
  { name: "12-act11-monsoon", act: 11, frames: 260 },
  { name: "13-act12-cabin", act: 12, frames: 300 },
  { name: "14-act13-epilogue", act: 13, frames: 1100, beat: 1 }
];

const PRELUDE = `(() => {
  window.__errs = [];
  window.addEventListener("error", (e) => window.__errs.push(e.message || String(e)));
  window.addEventListener("unhandledrejection", (e) => window.__errs.push(String(e.reason)));
  const origErr = console.error;
  console.error = (...a) => { window.__errs.push(a.map(String).join(" ")); origErr.apply(console, a); };
  const origWarn = console.warn;
  console.warn = (...a) => {
    const s = a.map(String).join(" ");
    if (/THREE\\.WebGLProgram|GL_INVALID|Shader Error/i.test(s)) window.__errs.push(s);
    origWarn.apply(console, a);
  };

  let seed = 0x14050711 >>> 0;
  Math.random = () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  const STEP_MS = 1000 / 60;
  let vNow = 0, nextId = 1, rafQueue = [], timers = [];
  const nativeRaf = window.requestAnimationFrame.bind(window);
  const nativeSetTimeout = window.setTimeout.bind(window);
  const FIXED_EPOCH = Date.UTC(2026, 11, 14, 12, 30, 0);
  const OrigDate = Date;
  class FixedDate extends OrigDate {
    constructor(...args) { if (args.length === 0) super(FIXED_EPOCH + Math.floor(vNow)); else super(...args); }
    static now() { return FIXED_EPOCH + Math.floor(vNow); }
  }
  window.Date = FixedDate;
  Object.defineProperty(window.performance, "now", { configurable: true, value: () => vNow });
  window.requestAnimationFrame = (cb) => { const id = nextId++; rafQueue.push({ id, cb }); return id; };
  window.cancelAnimationFrame = (id) => { rafQueue = rafQueue.filter((item) => item.id !== id); };
  window.setTimeout = (fn, delay = 0, ...args) => {
    const id = nextId++;
    const cb = typeof fn === "function" ? () => fn(...args) : () => {};
    timers.push({ id, at: vNow + Math.max(0, Number(delay) || 0), cb });
    return id;
  };
  window.clearTimeout = (id) => { timers = timers.filter((t) => t.id !== id); };
  window.__tickOne = () => {
    vNow += STEP_MS;
    for (let guard = 0; guard < 16; guard++) {
      const due = timers.filter((t) => t.at <= vNow);
      if (!due.length) break;
      timers = timers.filter((t) => t.at > vNow);
      due.sort((a, b) => a.at - b.at || a.id - b.id);
      for (const t of due) t.cb();
    }
    const batch = rafQueue; rafQueue = [];
    for (const item of batch) item.cb(vNow);
  };
  window.__stepFrames = async (count) => {
    for (let i = 0; i < count; i++) {
      window.__tickOne();
      await Promise.resolve();
      await Promise.resolve();
    }
    await new Promise((r) => nativeRaf(() => nativeRaf(r)));
  };
})();`;

function buildEgoScript(baseUrl) {
  return `
const CASES = ${JSON.stringify(CASES)};
const OUT_DIR = ${JSON.stringify(OUT_DIR)};
const ZH_URL = ${JSON.stringify(baseUrl + "/")};
const EN_URL = ${JSON.stringify(baseUrl + "/en.html")};
const PRELUDE = ${JSON.stringify(PRELUDE)};

const task = await taskSpace("zhenghe-visual-audit");
const page = task.page("p1");
await page.cdp("Page.addScriptToEvaluateOnNewDocument", { source: PRELUDE });

async function runEdition(url, prefix, capturePng) {
  await page.goto(url, { waitUntil: "load" });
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

  const acts = [];
  let launched = false;
  for (const c of CASES) {
    const snap = await page.evaluate(async (spec) => {
      if (spec.act >= 0) {
        const loader = document.getElementById("loader");
        if (loader && !loader.classList.contains("gone")) {
          document.getElementById("begin").click(); loader.style.transition = "none";
        }
        const btns = document.querySelectorAll("#ticks button");
        if (btns[spec.act] && !btns[spec.act].classList.contains("cur")) btns[spec.act].click();
      }
      const half = spec.act === 13 ? 180 : Math.floor(spec.frames / 2);
      await window.__stepFrames(half);
      if (spec.beat != null && window.__voyage) {
        window.__voyage.setBeat(spec.beat);
      }
      if (spec.slider) {
        const el = document.getElementById(spec.slider.id);
        if (el) { el.value = spec.slider.value; el.dispatchEvent(new Event("input", { bubbles: true })); }
      }
      await window.__stepFrames(spec.frames - half);

      // Shackles gate: assert #line vertical position shifts by 0px between #line reveal and #small fade-in
      let shiftPx = 0;
      if (spec.act === 5) {
        window.__voyage.setBeat(1);
        await window.__stepFrames(35); // t ~ 583ms: #line revealing, #small still opacity:0
        const topBefore = document.getElementById("line").getBoundingClientRect().top;
        await window.__stepFrames(120); // t ~ 2583ms: #small fully shown (.on)
        const topAfter = document.getElementById("line").getBoundingClientRect().top;
        shiftPx = Math.abs(topAfter - topBefore);
      }

      let hoistLit = [], hoistDim = [];
      if (spec.act === 7) {
        hoistLit = [...document.querySelectorAll("#line [data-at].on")].map((e) => Number(e.dataset.at));
        hoistDim = [...document.querySelectorAll("#line [data-at]:not(.on)")].map((e) => Number(e.dataset.at));
      }
      return {
        name: spec.name,
        hoistLit,
        hoistDim,
        clock: (document.getElementById("hh")?.textContent || "") + ":" + (document.getElementById("mm")?.textContent || ""),
        yearMode: document.getElementById("clock")?.classList.contains("year") || false,
        liveMode: document.getElementById("clock")?.classList.contains("live") || false,
        shiftPx,
        loc: document.getElementById("loc")?.textContent?.trim() || "",
        line: document.getElementById("line")?.textContent?.trim() || "",
        small: document.getElementById("small")?.textContent?.trim() || "",
        visibleLabels: [...document.querySelectorAll("#labels .wl")].filter((e) => parseFloat(e.style.opacity || "0") > 0.5).map((e) => e.textContent?.trim())
      };
    }, c);
    acts.push(snap);
    if (capturePng) {
      await page.screenshot({ path: OUT_DIR + "/" + prefix + "-" + c.name + ".png" });
    }
    launched = launched || c.act >= 0;
  }
  const errs = await page.evaluate(() => window.__errs || []);
  return { acts, errs };
}

const zh = await runEdition(ZH_URL, "zh", true);
const en = await runEdition(EN_URL, "en", false);
console.log("RESULT_JSON:" + JSON.stringify({ zh, en }));
await task.finish({ keep: [] });
`;
}

function runEgo(script) {
  return new Promise((resolve, reject) => {
    const child = spawn("ego-browser", ["nodejs"], { stdio: ["pipe", "pipe", "pipe"] });
    let stdout = "", stderr = "";
    child.stdout.on("data", (d) => (stdout += d.toString()));
    child.stderr.on("data", (d) => (stderr += d.toString()));
    child.on("error", reject);
    child.on("close", (status) => resolve({ status, stdout, stderr }));
    child.stdin.write(script);
    child.stdin.end();
  });
}

const srv = await startDistServer();
try {
  const res = await runEgo(buildEgoScript(srv.url));
  if (res.status !== 0) {
    console.error(res.stdout, res.stderr);
    process.exit(1);
  }
  const line = `${res.stdout}\n${res.stderr}`.split("\n").find((l) => l.startsWith("RESULT_JSON:"));
  if (!line) {
    console.error("Missing RESULT_JSON:", res.stdout, res.stderr);
    process.exit(1);
  }
  const { zh, en } = JSON.parse(line.slice("RESULT_JSON:".length));
  console.log("=== ZH EDITION (16 CHECKPOINTS) ===");
  for (const a of zh.acts) {
    console.log(`${a.name.padEnd(20)} | ${a.clock} (yr=${a.yearMode},live=${a.liveMode}) | ${a.loc} | ${a.line.slice(0, 32)} | labels=${a.visibleLabels.length}`);
  }
  const zhMissing = zh.acts.filter((a) => a.name !== "00-title-curtain" && (!a.line || !/[\u4e00-\u9fff]/.test(a.line)));
  const enCjkLeak = en.acts.filter((a) => /[\u4e00-\u9fff\u0900-\u097f]/.test(a.line + a.small + a.loc + a.visibleLabels.join("")));
  console.log(`\nZH console/shader errors: ${zh.errs.length} | Missing/untranslated ZH lines: ${zhMissing.length}`);
  console.log(`EN console/shader errors: ${en.errs.length} | Stray CJK leaks in EN: ${enCjkLeak.length}`);
  if (zh.errs.length) console.error("ZH Errors:", zh.errs);
  if (en.errs.length) console.error("EN Errors:", en.errs);
  if (zhMissing.length) console.error("ZH Missing:", zhMissing);
  if (enCjkLeak.length) console.error("EN CJK Leaks:", enCjkLeak);
  const shifted = [...zh.acts, ...en.acts].filter((a) => (a.shiftPx || 0) > 0.01);
  console.log(`Caption layout shift max: ${Math.max(0, ...[...zh.acts, ...en.acts].map((a) => a.shiftPx || 0)).toFixed(3)}px`);
  if (shifted.length) { console.error('Layout shift detected:', shifted); process.exit(1); }
  for (const ed of [zh, en]) {
    const q = ed.acts.find((a) => a.name === "08-act7-qianxing");
    if (!q || JSON.stringify(q.hoistLit) !== "[0,1,4,7,9]" || JSON.stringify(q.hoistDim) !== "[11,12]" || q.visibleLabels.length !== 1) {
      console.error("Hoist text/finger desync:", q);
      process.exit(1);
    }
  }
  console.log("Qianxing hoist=10 sync verified: lit=[0,1,4,7,9], dim=[11,12]");
  if (zh.errs.length || en.errs.length || zhMissing.length || enCjkLeak.length) process.exit(1);
  console.log("\nALL 16 VISUAL CHECKPOINTS + BILINGUAL ZH/EN AUDITS PASSED WITH 0 ERRORS.");
} finally {
  srv.close();
}
