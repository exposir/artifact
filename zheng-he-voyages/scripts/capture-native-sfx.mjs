/**
 * Offline WebAudio Native SFX Renderer for Zheng He's Seven Voyages
 *
 * Proxies window.AudioContext to a 48kHz stereo OfflineAudioContext synchronized to
 * the deterministic film frame clock, steps the exact scene/beat/hoist timeline so
 * navalAudio.ts schedules all gongs, cannons, drums, ocean surf, hull creaks, guzheng
 * star-plucks, bianzhong chimes, and monsoon thunder, and writes a 16-bit stereo WAV.
 */
import fs from "node:fs";
import path from "node:path";
import http from "node:http";
import { spawn } from "node:child_process";

const args = process.argv.slice(2);
const getArg = (flag, def) => { const i = args.indexOf(flag); return i >= 0 && args[i + 1] ? args[i + 1] : def; };
const FPS = Number(getArg("--fps", "30"));
const CUES_FILE = getArg("--cues", "");
const OUT_WAV = path.resolve(getArg("--out", "dist/native_sfx.wav"));

const BASE_CUES = [
  { t: 2.6, type: "launch" }, { t: 8.8, type: "beat", b: 1 }, { t: 13.4, type: "beat", b: 2 },
  { t: 17.8, type: "act", a: 1 }, { t: 20.2, type: "beat", b: 0 }, { t: 25.0, type: "beat", b: 1 }, { t: 30.2, type: "beat", b: 2 },
  { t: 35.4, type: "act", a: 2 }, { t: 43.8, type: "act", a: 3 }, { t: 49.6, type: "beat", b: 1 },
  { t: 55.6, type: "act", a: 4 }, { t: 61.4, type: "beat", b: 1 }, { t: 66.6, type: "act", a: 5 }, { t: 72.8, type: "beat", b: 1 },
  { t: 77.6, type: "act", a: 6 }, { t: 84.2, type: "beat", b: 1 }, { t: 90.6, type: "act", a: 7 },
  { t: 110.8, type: "act", a: 8 }, { t: 117.4, type: "beat", b: 1 }, { t: 122.0, type: "act", a: 9 }, { t: 127.6, type: "beat", b: 1 },
  { t: 132.2, type: "act", a: 10 }, { t: 138.2, type: "beat", b: 1 }, { t: 143.4, type: "act", a: 11 }, { t: 145.2, type: "beat", b: 0 },
  { t: 150.6, type: "act", a: 12 }, { t: 158.4, type: "beat", b: 1 }, { t: 164.2, type: "act", a: 13 }, { t: 171.2, type: "beat", b: 1 }
];

const spec = CUES_FILE && fs.existsSync(CUES_FILE) ? JSON.parse(fs.readFileSync(CUES_FILE, "utf8")) : { totalDuration: 177.58, cues: BASE_CUES };
const DURATION = Number(getArg("--duration", String(spec.totalDuration)));
const TOTAL_FRAMES = Math.round(DURATION * FPS);
const CUES = spec.cues.map((c) => ({ ...c, frame: Math.round(c.t * FPS) }));

const DIST_DIR = path.resolve("dist");
const MIME = { ".html": "text/html; charset=utf-8", ".js": "application/javascript", ".css": "text/css" };
const srv = http.createServer((req, res) => {
  const clean = (req.url || "/").split("?")[0];
  const fp = path.join(DIST_DIR, clean === "/" ? "index.html" : clean.slice(1));
  if (!fs.existsSync(fp) || !fs.statSync(fp).isFile()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { "Content-Type": MIME[path.extname(fp)] || "application/octet-stream" });
  res.end(fs.readFileSync(fp));
});
await new Promise((r) => srv.listen(0, "127.0.0.1", r));
const port = srv.address().port;

const PRELUDE = `(() => {
  const FPS = ${FPS}, STEP_MS = 1000 / FPS, DURATION = ${DURATION}, CUES = ${JSON.stringify(CUES)};
  let seed = 0x14050711 >>> 0;
  Math.random = () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  let vNow = 0, filmT0 = 0, filmActive = false, nextId = 1, rafQueue = [], timers = [];
  Object.defineProperty(window.performance, "now", { configurable: true, value: () => vNow });
  window.requestAnimationFrame = (cb) => { const id = nextId++; rafQueue.push({ id, cb }); return id; };
  window.cancelAnimationFrame = (id) => { rafQueue = rafQueue.filter((x) => x.id !== id); };
  window.setTimeout = (fn, delay = 0, ...a) => { const id = nextId++; timers.push({ id, at: vNow + Math.max(0, Number(delay) || 0), cb: typeof fn === "function" ? () => fn(...a) : () => {} }); return id; };
  window.clearTimeout = (id) => { timers = timers.filter((t) => t.id !== id); };

  const realOffline = new OfflineAudioContext(2, Math.ceil((DURATION + 1.0) * 48000), 48000);
  window.__offlineCtx = realOffline;
  const ctxProxy = new Proxy(realOffline, {
    get(target, prop) {
      if (prop === "currentTime") return filmActive ? Math.max(0, (vNow - filmT0) / 1000) : 0;
      if (prop === "resume" || prop === "suspend") return () => Promise.resolve();
      const val = target[prop];
      if (typeof val === "function") {
        if (prop === "createGain") return () => {
          const g = target.createGain();
          const orig = g.gain.setTargetAtTime.bind(g.gain);
          g.gain.setTargetAtTime = (v, st, tc) => orig(v, Math.max(0, st), Math.max(0.001, tc));
          return g;
        };
        return val.bind(target);
      }
      return val;
    }
  });
  window.AudioContext = function() { return ctxProxy; };
  window.webkitAudioContext = window.AudioContext;

  let skipDraw = false;
  if (window.WebGL2RenderingContext) {
    const P = WebGL2RenderingContext.prototype;
    for (const m of ["drawArrays", "drawElements", "drawArraysInstanced", "drawElementsInstanced"]) {
      const orig = P[m]; if (typeof orig === "function") P[m] = function(...a) { if (!skipDraw) return orig.apply(this, a); };
    }
  }
  window.__tickRaw = () => {
    vNow += STEP_MS;
    for (let g = 0; g < 16; g++) {
      const due = timers.filter((t) => t.at <= vNow); if (!due.length) break;
      timers = timers.filter((t) => t.at > vNow);
      due.sort((a, b) => a.at - b.at || a.id - b.id);
      for (const t of due) t.cb();
    }
    const batch = rafQueue; rafQueue = [];
    for (const item of batch) item.cb(vNow);
  };
  window.__bootStep = async (n) => { for (let i = 0; i < n; i++) { window.__tickRaw(); await Promise.resolve(); await Promise.resolve(); } };
  let cueIdx = 0;
  window.__beginSchedule = () => { filmT0 = vNow; filmActive = true; skipDraw = true; cueIdx = 0; };
  window.__scheduleRange = (fStart, fEnd) => {
    const V = window.__voyage;
    for (let f = fStart; f < fEnd; f++) {
      while (cueIdx < CUES.length && CUES[cueIdx].frame <= f) {
        const c = CUES[cueIdx++];
        if (c.type === "launch") V.launch();
        else if (c.type === "act") V.cueAct(c.a);
        else if (c.type === "beat") V.setBeat(c.b, 100);
        else if (c.type === "hoistLock") V.setHoistLock(true);
        else if (c.type === "hoist") V.setHoist(c.n);
        else if (c.type === "hoistOutro") V.finishHoist();
      }
      window.__tickRaw();
      if (V && V.info().act >= 0) V.lockAuto();
    }
  };
  window.__kickRender = () => {
    window.__renderDone = false; window.__renderErr = "";
    realOffline.startRendering().then((b) => { window.__renderedBuf = b; window.__renderDone = true; }).catch((e) => { window.__renderErr = String(e); window.__renderDone = true; });
  };
})();`;

const egoScript = `
  import fs from "node:fs";
  const task = await taskSpace("capture-sfx-" + Date.now());
  const page = task.page("p1");
  await page.cdp("Page.addScriptToEvaluateOnNewDocument", { source: ${JSON.stringify(PRELUDE)} });
  await page.goto("http://127.0.0.1:${port}/?cinema=1", { waitUntil: "load" });
  for (let i = 0; i < 80; i++) {
    const ok = await page.evaluate(async () => { await window.__bootStep(5); const b = document.getElementById("begin"); return Boolean(b && !b.disabled); });
    if (ok) break;
  }
  await page.evaluate(() => window.__beginSchedule());
  for (let f = 0; f < ${TOTAL_FRAMES}; f += 1500) {
    await page.evaluate(({ a, b }) => window.__scheduleRange(a, b), { a: f, b: Math.min(${TOTAL_FRAMES}, f + 1500) });
  }
  await page.evaluate(() => window.__kickRender());
  for (let w = 0; w < 120; w++) {
    await new Promise((r) => setTimeout(r, 500));
    const st = await page.evaluate(() => ({ done: window.__renderDone, err: window.__renderErr }));
    if (st.done) { if (st.err) throw new Error(st.err); break; }
  }
  const sr = await page.evaluate(() => window.__renderedBuf.sampleRate);
  const numSamples = Math.round(${DURATION} * sr);
  const dataBytes = numSamples * 4;
  const header = Buffer.alloc(44);
  header.write("RIFF", 0); header.writeUInt32LE(36 + dataBytes, 4); header.write("WAVE", 8);
  header.write("fmt ", 12); header.writeUInt32LE(16, 16); header.writeUInt16LE(1, 20); header.writeUInt16LE(2, 22);
  header.writeUInt32LE(sr, 24); header.writeUInt32LE(sr * 4, 28); header.writeUInt16LE(4, 32); header.writeUInt16LE(16, 34);
  header.write("data", 36); header.writeUInt32LE(dataBytes, 40);
  const fd = fs.openSync(${JSON.stringify(OUT_WAV)}, "w");
  fs.writeSync(fd, header);
  const CHUNK = sr * 10;
  for (let off = 0; off < numSamples; off += CHUNK) {
    const len = Math.min(CHUNK, numSamples - off);
    const b64 = await page.evaluate(({ o, n }) => {
      const b = window.__renderedBuf, L = b.getChannelData(0), R = b.getChannelData(1), pcm = new Int16Array(n * 2);
      for (let i = 0; i < n; i++) {
        const sl = Math.max(-1, Math.min(1, L[o + i])), sr2 = Math.max(-1, Math.min(1, R[o + i]));
        pcm[i * 2] = sl < 0 ? sl * 32768 : sl * 32767; pcm[i * 2 + 1] = sr2 < 0 ? sr2 * 32768 : sr2 * 32767;
      }
      const u8 = new Uint8Array(pcm.buffer); let bin = "";
      for (let j = 0; j < u8.length; j += 0x8000) bin += String.fromCharCode.apply(null, u8.subarray(j, j + 0x8000));
      return btoa(bin);
    }, { o: off, n: len });
    fs.writeSync(fd, Buffer.from(b64, "base64"));
  }
  fs.closeSync(fd);
  await task.finish({ keep: [] });
`;

const child = spawn("ego-browser", ["nodejs"], { stdio: ["pipe", "pipe", "pipe"] });
child.stdin.write(egoScript); child.stdin.end();
const code = await new Promise((r) => child.on("close", r));
srv.close();
if (code !== 0) process.exit(code);
console.log("Captured native WebAudio SFX:", OUT_WAV);
