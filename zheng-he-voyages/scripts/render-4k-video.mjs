/**
 * Native 4K (3840x2160) Deterministic Offline Film Renderer for Zheng He's Seven Voyages
 *
 * Renders the complete 14-act WebGL2 + 5-level HDR Bloom + Retina Typography documentary
 * at 1920x1080 @ deviceScaleFactor=2 (native 3840x2160 physical pixels) using parallel
 * virtual-clock ego-browser workers piped directly into Apple Silicon VideoToolbox HEVC
 * hardware encoders, and muxes the soundtrack from /Users/expo/Downloads/video.mp4.
 *
 * Usage:
 *   node scripts/render-4k-video.mjs [--bgm /Users/expo/Downloads/video.mp4]
 *                                    [--out /Users/expo/Downloads/zheng-he-voyages-4k.mp4]
 *                                    [--fps 30] [--workers 6] [--en]
 */
import fs from "node:fs";
import path from "node:path";
import http from "node:http";
import { spawn, execFileSync } from "node:child_process";

const args = process.argv.slice(2);
const getArg = (flag, def) => {
  const i = args.indexOf(flag);
  return i >= 0 && args[i + 1] ? args[i + 1] : def;
};
const IS_EN = args.includes("--en");
const FPS = Number(getArg("--fps", "30"));
const WORKERS = Number(getArg("--workers", "6"));
const BGM_PATH = getArg("--bgm", "/Users/expo/Downloads/video.mp4");
const OUT_PATH = getArg("--out", IS_EN ? "/Users/expo/Downloads/zheng-he-voyages-en-4k.mp4" : "/Users/expo/Downloads/zheng-he-voyages-4k.mp4");
const TEST_FRAMES = Number(getArg("--test-frames", "0"));
const CUES_FILE = getArg("--cues", "");
const AUDIO_READY = getArg("--audio", "");

const DIST_DIR = path.resolve(process.cwd(), "dist");
const TMP_DIR = "/tmp/zhenghe-4k-render";
const FFMPEG_BIN = fs.existsSync("/opt/homebrew/bin/ffmpeg") ? "/opt/homebrew/bin/ffmpeg" : "ffmpeg";
const FFPROBE_BIN = fs.existsSync("/opt/homebrew/bin/ffprobe") ? "/opt/homebrew/bin/ffprobe" : "ffprobe";
fs.mkdirSync(TMP_DIR, { recursive: true });

// Load custom voice-driven cue sheet if provided, else probe BGM duration
let customSpec = null;
if (CUES_FILE && fs.existsSync(CUES_FILE)) {
  customSpec = JSON.parse(fs.readFileSync(CUES_FILE, "utf8"));
}
let durationSec = customSpec ? customSpec.totalDuration : 177.6;
const audioSrc = AUDIO_READY || BGM_PATH;
if (!customSpec && fs.existsSync(audioSrc)) {
  const probeOut = execFileSync(FFPROBE_BIN, [
    "-v", "error", "-show_entries", "format=duration",
    "-of", "default=noprint_wrappers=1:nokey=1", audioSrc
  ], { encoding: "utf8" }).trim();
  const parsed = parseFloat(probeOut);
  if (Number.isFinite(parsed) && parsed > 10) durationSec = parsed;
}
const TOTAL_FRAMES = TEST_FRAMES > 0 ? TEST_FRAMES : Math.round(durationSec * FPS);
const scaleT = customSpec ? 1.0 : (durationSec / 177.6);

// Master 14-Act Cue Sheet calibrated to 177.60s ("Across the Parting Sea")
const BASE_CUES = [
  { t: 2.6, type: "launch" },                        // Act 0 (S_MAP) Beat 0
  { t: 8.8, type: "beat", b: 1 },                    // Act 0 Beat 1
  { t: 13.4, type: "beat", b: 2 },                   // Act 0 Beat 2
  { t: 17.8, type: "act", a: 1 },                    // Act 1 (S_DAWN)
  { t: 20.2, type: "beat", b: 0 },                   // Act 1 Beat 0 early reveal
  { t: 25.0, type: "beat", b: 1 },                   // Act 1 Beat 1 (Sanshanmao & Mangyi)
  { t: 30.2, type: "beat", b: 2 },                   // Act 1 Beat 2 (Departure gong)
  { t: 35.4, type: "act", a: 2 },                    // Act 2 (S_CHART) Beat 0
  { t: 43.8, type: "act", a: 3 },                    // Act 3 (S3) Beat 0 (Columbus 1492)
  { t: 49.6, type: "beat", b: 1 },                   // Act 3 Beat 1 (Morph -> 62-ship Ming Armada)
  { t: 55.6, type: "act", a: 4 },                    // Act 4 (S_CATCH) Beat 0 (Fuchuan & lug sails)
  { t: 61.4, type: "beat", b: 1 },                   // Act 4 Beat 1 (Balanced stern rudder)
  { t: 66.6, type: "act", a: 5, veilBeat0: true },   // Act 5 (S_HOLD) Beat 0 (Watertight bulkheads)
  { t: 72.8, type: "beat", b: 1 },                   // Act 5 Beat 1 (Porcelain & silk gifts)
  { t: 77.6, type: "act", a: 6, veilBeat0: true },   // Act 6 (S6 Palembang) Beat 0
  { t: 84.2, type: "beat", b: 1 },                   // Act 6 Beat 1 (Windward fire & cannon volley)
  { t: 90.6, type: "act", a: 7 },                    // Act 7 (S5 Qianxingban 12 fingers + outro)
  { t: 110.8, type: "act", a: 8, veilBeat0: true },  // Act 8 (S8 Malacca Guanchang orbit) Beat 0
  { t: 117.4, type: "beat", b: 1 },                  // Act 8 Beat 1
  { t: 122.0, type: "act", a: 9 },                   // Act 9 (S9 Calicut 1407 Stele) Beat 0
  { t: 127.6, type: "beat", b: 1 },                  // Act 9 Beat 1 (Clapped-hand trade)
  { t: 132.2, type: "act", a: 10 },                  // Act 10 (S11 East Africa & Qilin) Beat 0
  { t: 138.2, type: "beat", b: 1 },                  // Act 10 Beat 1 (Mogadishu..Malindi)
  { t: 143.4, type: "act", a: 11 },                  // Act 11 (S12 Monsoon Gale)
  { t: 145.2, type: "beat", b: 0 },                  // Act 11 Beat 0 reveal
  { t: 150.6, type: "act", a: 12, veilBeat0: true }, // Act 12 (S10 1433 Admiral's Cabin) Beat 0
  { t: 158.4, type: "beat", b: 1 },                  // Act 12 Beat 1 (Chronicles & Wubei Zhi)
  { t: 164.2, type: "act", a: 13, veilBeat0: true }, // Act 13 (S13 Starlit Epilogue) Beat 0
  { t: 171.2, type: "beat", b: 1 }                   // Act 13 Beat 1 (621-year reflection)
];
const ACTIVE_CUES = (customSpec ? customSpec.cues : BASE_CUES).map((c) => ({ ...c, frame: Math.round(c.t * scaleT * FPS) }));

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
      res.writeHead(404); res.end("Not found"); return;
    }
    res.writeHead(200, { "Content-Type": MIME[path.extname(fp)] || "application/octet-stream" });
    res.end(fs.readFileSync(fp));
  });
  return new Promise((resolve) => {
    server.listen(0, "127.0.0.1", () => resolve({ port: server.address().port, close: () => server.close() }));
  });
}

function buildPrelude(fps, cues, totalFrames) {
  return `(() => {
    const FPS = ${fps};
    const STEP_MS = 1000 / FPS;
    const TOTAL_FRAMES = ${totalFrames};
    const CUES = ${JSON.stringify(cues)};

    let seed = 0x14050711 >>> 0;
    Math.random = () => {
      seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };

    let vNow = 0, nextId = 1, rafQueue = [], timers = [];
    const nativeRaf = window.requestAnimationFrame.bind(window);
    const FIXED_EPOCH = Date.UTC(2026, 11, 14, 20, 31, 0);
    const OrigDate = Date;
    class FixedDate extends OrigDate {
      constructor(...a) { if (a.length === 0) super(FIXED_EPOCH + Math.floor(vNow)); else super(...a); }
      static now() { return FIXED_EPOCH + Math.floor(vNow); }
    }
    window.Date = FixedDate;
    Object.defineProperty(window.performance, "now", { configurable: true, value: () => vNow });
    window.requestAnimationFrame = (cb) => { const id = nextId++; rafQueue.push({ id, cb }); return id; };
    window.cancelAnimationFrame = (id) => { rafQueue = rafQueue.filter((x) => x.id !== id); };
    window.setTimeout = (fn, delay = 0, ...a) => {
      const id = nextId++;
      const cb = typeof fn === "function" ? () => fn(...a) : () => {};
      timers.push({ id, at: vNow + Math.max(0, Number(delay) || 0), cb });
      return id;
    };
    window.clearTimeout = (id) => { timers = timers.filter((t) => t.id !== id); };

    // Optional GPU draw-call bypass during fast-forward frames
    let skipDraw = false;
    if (window.WebGL2RenderingContext) {
      const P = WebGL2RenderingContext.prototype;
      for (const m of ["drawArrays", "drawElements", "drawArraysInstanced", "drawElementsInstanced"]) {
        const orig = P[m];
        if (typeof orig === "function") {
          P[m] = function(...a) { if (!skipDraw) return orig.apply(this, a); };
        }
      }
    }
    window.__setSkipDraw = (v) => { skipDraw = !!v; };

    const animStart = new WeakMap();
    function scrubAnimations() {
      void document.body?.offsetHeight;
      const anims = document.getAnimations ? document.getAnimations() : [];
      for (const a of anims) {
        if (!animStart.has(a)) {
          try { a.pause(); } catch {}
          animStart.set(a, vNow);
        }
        const elapsed = Math.max(0, vNow - animStart.get(a));
        let end = Infinity;
        try {
          const ct = a.effect && a.effect.getComputedTiming ? a.effect.getComputedTiming() : null;
          if (ct && typeof ct.endTime === "number") end = ct.endTime;
        } catch {}
        if (Number.isFinite(end) && elapsed >= end) {
          try { a.finish(); } catch {}
        } else {
          try { a.pause(); a.currentTime = elapsed; } catch {}
        }
      }
    }

    window.__tickRaw = () => {
      vNow += STEP_MS;
      for (let g = 0; g < 16; g++) {
        const due = timers.filter((t) => t.at <= vNow);
        if (!due.length) break;
        timers = timers.filter((t) => t.at > vNow);
        due.sort((a, b) => a.at - b.at || a.id - b.id);
        for (const t of due) t.cb();
      }
      const batch = rafQueue; rafQueue = [];
      for (const item of batch) item.cb(vNow);
    };

    window.__bootStep = async (n) => {
      for (let i = 0; i < n; i++) {
        window.__tickRaw();
        await Promise.resolve();
        await Promise.resolve();
      }
    };

    let cueIdx = 0;
    let pendingVeilAct = -1;
    let fadeEl = null;

    window.__initFilmOverlay = () => {
      fadeEl = document.createElement("div");
      fadeEl.id = "cinemaFade";
      fadeEl.style.cssText = "position:fixed;inset:0;background:#040507;opacity:0;pointer-events:none;z-index:99";
      document.body.appendChild(fadeEl);
      scrubAnimations();
    };

    window.__stepFilmFrame = async (f, flushCompositor) => {
      const V = window.__voyage;
      while (cueIdx < CUES.length && CUES[cueIdx].frame <= f) {
        const c = CUES[cueIdx++];
        if (c.type === "launch") V.launch();
        else if (c.type === "act") {
          V.cueAct(c.a);
          pendingVeilAct = c.veilBeat0 ? c.a : -1;
        } else if (c.type === "beat") {
          V.setBeat(c.b, 100);
        } else if (c.type === "hoistLock") {
          V.setHoistLock(true);
        } else if (c.type === "hoist") {
          V.setHoist(c.n);
        } else if (c.type === "hoistOutro") {
          V.finishHoist();
        }
      }
      window.__tickRaw();
      if (V) {
        const info = V.info();
        if (info.act >= 0) V.lockAuto();
        if (pendingVeilAct >= 0 && info.act === pendingVeilAct && info.swapped) {
          pendingVeilAct = -1;
          V.setBeat(0, 320);
        }
        if (info.act === 8 && info.swapped) {
          V.addOrbit(0.022 / FPS);
        }
      }
      // Smooth opening fade-in (first 0.6s) & ending fade-to-black (last 1.85s)
      if (fadeEl) {
        const inFrames = Math.round(0.6 * FPS);
        const outFrames = Math.round(1.85 * FPS);
        let op = 0;
        if (f < inFrames) op = 1 - (f / inFrames);
        else if (f >= TOTAL_FRAMES - outFrames) op = (f - (TOTAL_FRAMES - outFrames)) / Math.max(1, outFrames - 1);
        fadeEl.style.opacity = op > 0.002 ? Math.min(1, Math.max(0, op)).toFixed(4) : "0";
      }
      if (!skipDraw) scrubAnimations();
      if (flushCompositor) {
        await new Promise((r) => nativeRaf(r));
      }
    };
  })();`;
}

function renderSegment(workerId, startFrame, endFrame, port, prelude) {
  return new Promise((resolve, reject) => {
    const segMp4 = path.join(TMP_DIR, `seg-${String(workerId).padStart(2, "0")}.mp4`);
    if (fs.existsSync(segMp4)) fs.unlinkSync(segMp4);

    const pageUrl = `http://127.0.0.1:${port}/${IS_EN ? "en.html" : ""}?cinema=1`;
    const warmupStart = Math.max(0, startFrame - Math.round(FPS * 3.0));

    const egoScript = `
      import { spawn } from "node:child_process";
      const PRELUDE = ${JSON.stringify(prelude)};
      const URL = ${JSON.stringify(pageUrl)};
      const SEG = ${JSON.stringify(segMp4)};
      const START = ${startFrame}, END = ${endFrame}, WARM = ${warmupStart}, WID = ${workerId}, FPS = ${FPS};

      const ff = spawn(${JSON.stringify(FFMPEG_BIN)}, [
        "-y", "-hide_banner", "-loglevel", "error",
        "-f", "image2pipe", "-framerate", String(FPS), "-c:v", "mjpeg", "-i", "-",
        "-c:v", "hevc_videotoolbox", "-tag:v", "hvc1", "-b:v", "48M", "-maxrate", "65M",
        "-pix_fmt", "yuv420p", SEG
      ], { stdio: ["pipe", "inherit", "inherit"] });
      const ffDone = new Promise((res, rej) => {
        ff.on("error", rej);
        ff.on("close", (c) => c === 0 ? res() : rej(new Error("ffmpeg exit " + c)));
      });

      const task = await taskSpace("zh4k-w" + WID + "-" + Date.now());
      const page = task.page("p1");
      await page.cdp("Emulation.setDeviceMetricsOverride", { width: 1920, height: 1080, deviceScaleFactor: 2, mobile: false });
      await page.cdp("Page.addScriptToEvaluateOnNewDocument", { source: PRELUDE });
      await page.goto(URL, { waitUntil: "load" });

      for (let i = 0; i < 80; i++) {
        const ready = await page.evaluate(async () => {
          await window.__bootStep(5);
          const b = document.getElementById("begin");
          return Boolean(b && !b.disabled);
        });
        if (ready) break;
      }
      await page.evaluate(() => window.__initFilmOverlay());

      if (WARM > 0) {
        await page.evaluate(async (target) => {
          window.__setSkipDraw(true);
          for (let f = 0; f < target; f++) await window.__stepFilmFrame(f, false);
          window.__setSkipDraw(false);
        }, WARM);
      }

      if (START > WARM) {
        await page.evaluate(async ({ w, s }) => {
          for (let f = w; f < s; f++) await window.__stepFilmFrame(f, false);
        }, { w: WARM, s: START });
      }

      for (let f = START; f < END; f++) {
        await page.evaluate((frameIdx) => window.__stepFilmFrame(frameIdx, true), f);
        const shot = await page.cdp("Page.captureScreenshot", { format: "jpeg", quality: 92, optimizeForSpeed: true });
        const buf = Buffer.from(shot.data, "base64");
        if (!ff.stdin.write(buf)) {
          await new Promise((r) => ff.stdin.once("drain", r));
        }
        if ((f - START) % 90 === 0) {
          console.log("[W" + WID + "] frame " + f + "/" + END);
        }
      }
      ff.stdin.end();
      await ffDone;
      await task.finish({ keep: [] });
    `;

    const ego = spawn("ego-browser", ["nodejs"], { stdio: ["pipe", "pipe", "pipe"] });
    let errLog = "";
    ego.stdout.on("data", (d) => {
      const s = d.toString();
      if (s.includes("[W")) process.stdout.write(s);
    });
    ego.stderr.on("data", (d) => { const s = d.toString(); errLog += s; if (s.includes("[W")) process.stdout.write(s); });
    ego.on("error", reject);
    ego.on("close", (code) => {
      if (code !== 0) reject(new Error(`Worker ${workerId} exited ${code}: ${errLog}`));
      else resolve({ workerId, segMp4, framesWritten: endFrame - startFrame });
    });
    ego.stdin.write(egoScript);
    ego.stdin.end();
  });
}

const tStart = Date.now();
console.log(`Rendering 4K (3840x2160 @ ${FPS}fps) | frames=${TOTAL_FRAMES} (${(TOTAL_FRAMES / FPS).toFixed(2)}s) | workers=${WORKERS} | lang=${IS_EN ? "en" : "zh"}`);
const srv = await startDistServer();
const prelude = buildPrelude(FPS, ACTIVE_CUES, TOTAL_FRAMES);

try {
  const actualWorkers = Math.min(WORKERS, TOTAL_FRAMES);
  const perWorker = Math.ceil(TOTAL_FRAMES / actualWorkers);
  const jobs = [];
  for (let w = 0; w < actualWorkers; w++) {
    const s = w * perWorker;
    const e = Math.min(TOTAL_FRAMES, s + perWorker);
    if (s < e) jobs.push(renderSegment(w, s, e, srv.port, prelude));
  }
  const results = await Promise.all(jobs);
  results.sort((a, b) => a.workerId - b.workerId);

  const concatTxt = path.join(TMP_DIR, "concat.txt");
  fs.writeFileSync(concatTxt, results.map((r) => `file '${r.segMp4}'`).join("\n") + "\n");

  const muxArgs = ["-y", "-hide_banner", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", concatTxt];
  if (fs.existsSync(audioSrc)) {
    muxArgs.push("-i", audioSrc, "-map", "0:v:0", "-map", "1:a:0", "-c:v", "copy", "-c:a", "aac", "-b:a", "256k", "-shortest");
  } else {
    muxArgs.push("-c:v", "copy");
  }
  muxArgs.push("-movflags", "+faststart", OUT_PATH);
  execFileSync(FFMPEG_BIN, muxArgs, { stdio: "inherit" });

  const elapsedSec = ((Date.now() - tStart) / 1000).toFixed(1);
  const sizeMB = (fs.statSync(OUT_PATH).size / (1024 * 1024)).toFixed(1);
  console.log(`DONE! Saved ${OUT_PATH} (${sizeMB} MB) in ${elapsedSec}s.`);
} finally {
  srv.close();
}
