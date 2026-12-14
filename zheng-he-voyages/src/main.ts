/**
 * [INPUT]: 依赖 styles.css、i18n、core/*、world/*、audio/navalAudio 与 film/* 全部子系统。
 * [OUTPUT]: 无导出；初始化 WebGL 渲染管线与四大航海舞台，启动自适应帧率循环、开场宣纸海图预览与调试钩子。
 * [POS]: zheng-he-voyages 应用唯一入口，由 index.html 与 en.html 加载。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */
import "./styles.css";
import { isZh, tx } from "./i18n";
import { $, GLOK, Q, REDUCED, T, U, camera, clamp, ease, lerp, renderer, scene, smooth, tickLights } from "./core/runtime";
import { P, Post, ocean } from "./core/environment";
import { initFleet, updateFleet } from "./world/fleet";
import { MAP, PRE, ZHENG, fans, glyphs, gunG, initDeck, initFans, initGlyphs, initGunDeck, initMap, initOrlop, initSignal, orlG, placeFans, redG, steleMesh, updateGlyphs, updateMap, updateSignal, vicG, zhengG } from "./world/sets";
import { AU } from "./audio/navalAudio";
import { ENV, LAY, SCENES, ST, applyEnv, applyLayout, aspect, cur, env, lay, lerpEnv, look, mapCam, pose, poseFrom, poseTo, red, updateLabels, vic, view } from "./film/choreography";
import { cueState, elCue, setBeat, tickClock, ticks } from "./film/hud";
import { IX, S5, S6, S9, S_MAP } from "./film/scenes";
import { beginScene, go, initLabels, next, prevScene } from "./film/controller";

const CINEMA = new URLSearchParams(location.search).has("cinema");
if (CINEMA) document.documentElement.classList.add("cinema");
let lastT = 0, ft = 0, fn = 0, good = 0, cool = 0, maxScale = Q.scale;
const _qo = new T.Quaternion(), _eo = new T.Euler();

function resize() {
  renderer.setSize(innerWidth, innerHeight, false);
  camera.aspect = aspect();
  Post.resize();
}

function frame(now: number) {
  requestAnimationFrame(frame);
  const raw = (now - lastT) / 1000; lastT = now;
  const dt = Math.min(raw, .05);
  if (document.hidden) return;
  if (!ST.live) { if (PRE.on) preFrame(dt); return; }

  U.uTime.value += dt; ST.t += dt;
  if (!view.down) ST.idle += dt;
  const sc = cur();
  if (ST.k < 1) {
    ST.k = Math.min(1, ST.k + dt / ST.trans);
    if (ST.veil && !ST.swapped && ST.k >= .5) { ST.swapped = true; beginScene(sc, true); }
  }

  // Light and monsoon weather
  if (!sc.envOwn) {
    const tg = ENV[sc.env];
    if (ST.veil) {
      if (!ST.swapped) { lerpEnv(ST.envFrom, ST.envFrom, 0, env); env.fade = lerp(ST.envFrom.fade, 1, smooth(0, .46, ST.k)); }
      else { lerpEnv(tg, tg, 0, env); env.fade = Math.max(tg.fade, 1 - smooth(.54, 1, ST.k)); }
    } else lerpEnv(ST.envFrom, tg, ease(ST.k), env);
  }
  applyEnv(env); Post.u.uFade.value = env.fade;

  // Ships & Flagship deck mounts
  if (ST.veil && !ST.swapped) { ST.prevT += dt; applyLayout(ST.prevT, 1); }
  else applyLayout(ST.t, ST.veil ? 1 : ease(ST.k));
  updateFleet(U.uTime.value);
  vicG.matrix.copy(vic.M); redG.matrix.copy(red.M);
  vicG.matrixWorldNeedsUpdate = redG.matrixWorldNeedsUpdate = true;
  vicG.visible = vic.vis > 0;
  redG.visible = red.vis > 0 && (ST.i === IX(S6) || ST.i === IX(S9));

  // Scene logic & staged cues
  if (ST.swapped) {
    for (let j = ST.q.length - 1; j >= 0; j--) {
      if (ST.t >= ST.q[j].t) { const f = ST.q[j].fn; ST.q.splice(j, 1); f(); }
    }
    if (sc.update) sc.update(ST.t, dt);
  }
  if (sc !== S6) { fans.k.value = Math.max(0, fans.k.value - dt * 1.2); fans.mesh.visible = fans.k.value > .01; }
  updateSignal(sc === S5 && ST.swapped);
  steleMesh.visible = sc === S9 && ST.swapped;
  zhengG.position.set(ZHENG.x + Math.sin(U.uTime.value * .22) * .45, ZHENG.y, ZHENG.z);

  // Camera: one continuous cinematic move
  if (ST.swapped) sc.cam(ST.t, poseTo);
  if (ST.veil) {
    if (!ST.swapped) { if (ST.prevScene) ST.prevScene.cam(ST.prevT, pose); }
    else { pose.p.copy(poseTo.p); pose.q.copy(poseTo.q); pose.fov = poseTo.fov; }
  } else {
    const k = ease(ST.k);
    pose.p.lerpVectors(poseFrom.p, poseTo.p, k);
    pose.q.copy(poseFrom.q).slerp(poseTo.q, k);
    pose.fov = lerp(poseFrom.fov, poseTo.fov, k);
  }
  camera.position.copy(pose.p); camera.quaternion.copy(pose.q);
  view.yaw = lerp(view.yaw, view.yawT || 0, 1 - Math.exp(-dt * 5));
  view.pitch = lerp(view.pitch, view.pitchT || 0, 1 - Math.exp(-dt * 5));
  if (sc.orbit && !view.down) view.orbit += dt * .014;
  view.shake = Math.max(0, view.shake - dt * 2.4);
  const sh = view.shake * view.shake * .018, tt = U.uTime.value;
  _eo.set(view.pitch + Math.sin(tt * 71) * sh, view.yaw + Math.sin(tt * 53 + 1) * sh, Math.sin(tt * 61 + 2) * sh * .7, "YXZ");
  camera.quaternion.multiply(_qo.setFromEuler(_eo));
  camera.fov = pose.fov;
  camera.near = ST.set === "sea" ? (camera.position.y > 900 ? 40 : .35) : .06;
  camera.far = ST.set === "sea" ? 60000 : 400;
  camera.updateProjectionMatrix(); camera.updateMatrixWorld();

  ocean.material.uniforms.uCenter.value.set(camera.position.x, camera.position.z);
  updateMap(cur() === S_MAP); updateGlyphs();
  if (MAP.a > .35) glyphs.mesh.visible = false;
  {
    const c = sc === S_MAP && !ST.cueDone && ST.swapped && ST.t > 5.2;
    if (c !== cueState.on) { cueState.on = c; elCue.classList.toggle("on", c); }
  }
  tickLights(dt); updateLabels(); P.flush(); AU.tick(); tickClock(dt);
  Post.u.uFlash.value *= Math.exp(-dt * (REDUCED ? 12 : 4.2));
  if (Post.u.uFlash.value < .003) Post.u.uFlash.value = 0;
  Post.render();

  // Idle auto-advance
  if (ST.swapped && ST.k >= .8 && ST.t >= ST.autoAt && ST.idle >= 6 && !view.down && !(sc.last && (!sc.beats || ST.beat >= sc.beats.length - 1))) next();

  // Adaptive resolution governor
  ft += raw; fn++; cool -= raw;
  if (!CINEMA && fn >= 40) {
    const avg = (ft / fn) * 1000; ft = 0; fn = 0;
    if (avg > 23 && Post.scale > .5 && cool <= 0) { maxScale = Math.max(.5, Post.scale * .86); Post.scale = maxScale; good = 0; cool = 2; }
    else if (avg < 17.6 && Post.scale < Q.scale) { if (++good >= 8 && cool <= -14) { Post.scale = Math.min(Q.scale, Post.scale * 1.12); good = 0; cool = 2; } }
    else good = 0;
  }
}

function startPre() {
  PRE.on = true; PRE.t = 0; U.uTime.value = 0; MAP.routeK = .72;
  U.uChart.value = 1; lay.fn = LAY.dawn; applyLayout(0, 1); updateFleet(0);
  vicG.visible = redG.visible = false; glyphs.mesh.visible = false; fans.mesh.visible = false;
}

function preFrame(dt: number) {
  U.uTime.value += dt; PRE.t += dt;
  lerpEnv(ENV.chart, ENV.chart, 0, env); env.fade = 1 - smooth(.54, 1, .5 + PRE.t / 7);
  mapCam(pose, PRE.t);
  camera.position.copy(pose.p); camera.quaternion.copy(pose.q); camera.fov = pose.fov;
  camera.near = 40; camera.far = 60000; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  applyEnv(env); Post.u.uFade.value = env.fade;
  ocean.material.uniforms.uCenter.value.set(camera.position.x, camera.position.z);
  updateMap(true); Post.render();
}

const nextFrame = () => new Promise<void>((r) => requestAnimationFrame(() => r()));

async function boot() {
  const bar = $("#bar"), name = $("#stepName"), pct = $("#stepPct"), begin = $("#begin");
  if (isZh()) document.title = "郑和下西洋";
  const fail = (msg: string) => {
    name.textContent = tx(msg); pct.textContent = "";
    $("#note").textContent = tx("This film needs WebGL. Try a current version of Chrome, Safari or Firefox.");
  };
  if (!GLOK) return fail("This browser could not start 3D graphics");

  const steps: Array<[string, () => any]> = [
    ["Laying keels at Nanjing Treasure Shipyard", () => initFleet()],
    ["Stepping masts & bamboo lug sails", () => { initDeck(); initSignal(); }],
    ["Sealing watertight bulkheads", () => initGunDeck()],
    ["Lighting the Admiral’s chart cabin", () => initOrlop()],
    ["Drawing the Mao Kun sea chart", () => {
      initMap(); initGlyphs(); initFans(); initLabels();
      for (let i = 0; i < SCENES.length; i++) {
        const b = document.createElement("button");
        b.type = "button"; b.setAttribute("aria-label", "Scene " + (i + 1));
        b.addEventListener("click", () => go(i));
        ticks.appendChild(b);
      }
    }],
    ["Raising the monsoon swell", () => {
      resize(); applyEnv(env); lay.fn = LAY.dawn; applyLayout(0, 1); updateFleet(0);
      placeFans(); updateGlyphs(); updateSignal(true);
    }],
    ["Warming the shaders", () => {
      gunG.visible = orlG.visible = true; fans.mesh.visible = glyphs.mesh.visible = true;
      for (const m of MAP.parts) m.visible = true;
      look(pose, -500, 35, -400, 0, 0, 0, 45);
      camera.position.copy(pose.p); camera.quaternion.copy(pose.q); camera.updateProjectionMatrix();
      renderer.compile(scene, camera); Post.u.uFade.value = 1; Post.render();
      gunG.visible = orlG.visible = false; fans.mesh.visible = false;
    }],
    ["Tuning bronze bells & pentatonic strings", () => Promise.race([document.fonts ? document.fonts.ready : 0, new Promise((r) => setTimeout(r, 2200))])]
  ];

  try {
    for (let i = 0; i < steps.length; i++) {
      name.textContent = tx(steps[i][0]); await nextFrame(); await nextFrame();
      await steps[i][1]();
      const p = Math.round(((i + 1) / steps.length) * 100);
      bar.style.width = p + "%"; pct.textContent = p + "%";
    }
  } catch (err) {
    console.error(err);
    return fail("Something failed while building the scene");
  }
  const gl = renderer.getContext();
  if (gl.isContextLost()) return fail("The graphics context was lost");
  name.textContent = tx("Ready. Best with sound on.");
  begin.disabled = false;
  startPre();

  const launch = (actIndex = 0) => {
    if (ST.live) return;
    AU.init();
    if (actIndex === 0) AU.gong(.72);
    $("#loader").classList.add("gone");
    $("#hud").classList.add("on");
    ST.live = true; lastT = performance.now();
    S_MAP.t0 = PRE.t; mapCam(pose, PRE.t);
    go(clamp(actIndex, 0, SCENES.length - 1));
    PRE.on = false;
    setTimeout(() => { $("#loader").hidden = true; }, 2600);
  };

  begin.addEventListener("click", () => launch(0));

  // Expose lightweight debug & URL jump hook (?act=N)
  (window as any).__voyage = {
    launch: () => launch(0),
    cueAct: (i: number) => { if (!ST.live) launch(i); else go(i); },
    go: (i: number) => { if (!ST.live) launch(i); else { go(i); ST.k = 1; if (ST.veil && !ST.swapped) { ST.swapped = true; beginScene(cur(), true); } } },
    setBeat: (b: number, delay = 0) => setBeat(b, delay),
    lockAuto: () => { ST.idle = 0; ST.autoAt = 1e9; },
    addOrbit: (d: number) => { view.orbit += d; },
    setHoistLock: (v: boolean) => { S5.drag = v; },
    setHoist: (n: number) => { S5.setCount(n, true); },
    finishHoist: () => {
      S5.fin = true; S5.ph = "done"; S5.syncLine(12, true);
      const Sm = $("#small"); Sm.classList.remove("on");
      setTimeout(() => { Sm.textContent = tx(S5.outro); Sm.classList.remove("out"); requestAnimationFrame(() => Sm.classList.add("on")); }, 200);
      S5.code = tx("<b>19°12′</b>12 fingers · North Arabian Sea (14 at Hormuz)");
    },
    next,
    prev: prevScene,
    info: () => ({ act: ST.i, total: SCENES.length, beat: ST.beat, swapped: ST.swapped, veil: ST.veil, k: ST.k, loc: cur()?.loc, time: ST.t })
  };

  const actParam = new URLSearchParams(location.search).get("act");
  if (actParam !== null) {
    $("#loader").hidden = true;
    launch(Number(actParam) || 0);
    ST.k = 1;
    if (ST.veil && !ST.swapped) { ST.swapped = true; beginScene(cur(), true); }
  }

  addEventListener("resize", resize);
  requestAnimationFrame(frame);
}

void boot();
