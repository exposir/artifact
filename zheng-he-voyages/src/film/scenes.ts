/**
 * [INPUT]: 依赖 core/*、world/*、audio/navalAudio、i18n、film/choreography 与 film/hud。
 * [OUTPUT]: 注册全部 14 幕经《明实录》《瀛涯胜览》《天妃灵应之记》与《武备志·过洋牵星图》校勘的纪录片剧本至 SCENES，导出 S_MAP..S13 与 IX。
 * [POS]: film/ 剧本定义层，编排从永乐三年奉诏、刘家港集结候风、宝船尺度考辨、水密隔舱、旧港之战、过洋牵星到宣德归航的完整史实叙事。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */
import { $, REDUCED, U, camera, clamp, ease, lerp, sat, setLamp, waveH } from "../core/runtime";
import { FX, P, Post, R1 } from "../core/environment";
import { A0, CHEN, NB, PIR_BURN, _q, shipPt, ships } from "../world/fleet";
import { FD, GY, MAP, OY, QD, STAR_CODES, ZHENG, fans, glyphs, orl, placeFans, sig, steleMesh, zhengG } from "../world/sets";
import { AU } from "../audio/navalAudio";
import { EN_STAR_PORTS, ZH_HOIST_CLAUSES, ZH_STAR_PORTS, isZh, tx, txEpilogue } from "../i18n";
import { ENV, FV, LAY, SCENES, ST, W1, W2, _t1, addShake, after, aspect, chartCam, cloneEnv, env, lay, lerpEnv, look, lookShip, mapCam, planState, red, snapFrom, vic, view } from "./choreography";
import { elClock, elSmall, setBeat, setClockLive, setHint, setLoc } from "./hud";

const S_MAP: Record<string, any> = {
  time: "05:30", year: "1405", loc: "From the Yangtze to East Africa", env: "chart", set: "sea", lay: "dawn", trans: 3.5, textAt: 2.0,
  mix: { wind: .11, drone: .07, high: .012, pluck: .45 },
  beats: [
    {
      h: "On 11 July 1405—eighty-seven years before Columbus—the Yongle Emperor ordered a vast Ming armada to the Western Ocean.",
      p: "Per the Ming Veritable Records, sixty-two great treasure ships formed the core of over two hundred vessels carrying 27,800 men. Built at Nanjing’s Treasure Shipyard, they assembled at Liujiagang and waited at Changle’s Wuhumen for the winter northeast monsoon."
    },
    {
      h: "Across twenty-eight years, seven imperial expeditions sailed clear across the Indian Ocean.",
      p: "Crossing the ‘Western Ocean’—Ming geography’s term for waters west of Sumatra—they visited over thirty polities from Champa, Java and Malacca to Ceylon, Calicut, Hormuz, Aden and the Swahili coast of East Africa."
    },
    {
      h: "As Zheng He’s own Changle inscription stated, their mission was ‘to proclaim virtue and treat distant peoples with kindness.’",
      p: "They established no settler colonies, instead binding Asia and East Africa into an unprecedented network of state diplomacy, navigation charts and regulated maritime trade."
    }
  ],
  enter() { glyphs.ghost = 0; glyphs.dim.fill(0); MAP.routeK = .15; },
  update(t: number) {
    const target = ST.beat === 0 ? .38 : ST.beat === 1 ? .88 : 1;
    MAP.routeK = lerp(MAP.routeK, Math.max(target, sat(t / 18)), .04);
  },
  cam: (t: number, P2: any) => mapCam(P2, t + (S_MAP.t0 || 0))
};
SCENES.push(S_MAP);

const S_DAWN: Record<string, any> = {
  time: "05:30", loc: "Aboard the Flagship, Liujiagang", env: "dawn", set: "sea", lay: "dawn", trans: 4.4, textAt: 4.2,
  mix: { wind: .12, sea: .20, drone: .06, creak: .65, pluck: .35 },
  beats: [
    {
      h: "At Liujiagang on the Yangtze estuary, crimson-and-ochre bamboo sails gathered for sacrifice to Tianfei, Goddess of the Sea.",
      p: "Viewed from the high stern pavilion of the flagship, dozens of multi-masted Fuchuan hulls rode the tide—coated below the waterline in white tung-oil lime putty against shipworms."
    },
    {
      h: "In command stood Grand Eunuch Zheng He—wearing the inner-court Sanshan cap and imperial woven-gold python robe.",
      p: "Born Ma He in 1371 to a Muslim family in Yunnan—whose father and grandfather had both made the pilgrimage to Mecca—he entered Prince Zhu Di’s household as a boy captive, distinguished himself in battle, and earned the surname Zheng in 1404."
    },
    {
      h: "Beside soldiers sailed navigators (Huozhang), shipwrights, physicians and Arabic interpreters.",
      p: "Riding the river tide out of Liujiagang, the fleet coasted south to Changle in Fujian—waiting for winter’s northeast gale to push them toward Champa."
    }
  ],
  enter() { zhengG.position.copy(ZHENG); after(4.6, () => AU.gong(.82)); },
  onBeat(b: number) { if (b === 2) after(1.2, () => AU.gong(.95)); },
  cam(t: number, P2: any) {
    const pr = aspect() < 1, sway = Math.sin(t * .06 - .5) * 3.5;
    lookShip(P2, vic, -26.2, QD + 3.1, 6.2, 55, QD + (pr ? 4.5 : 8.2), -4.5 + sway, FV(52, 40));
  }
};
SCENES.push(S_DAWN);

const S_CHART: Record<string, any> = {
  time: "06:40", year: "1405", loc: "Above the Treasure Fleet", env: "chart", set: "sea", lay: "dawn", trans: 6.0, textAt: 4.0,
  mix: { wind: .18, sea: .05, drone: .09, high: .012, pluck: .4 },
  beats: [
    {
      h: "From above, the expedition was organized not as uniform warships, but as a specialized mixed armada.",
      p: "Large multi-masted treasure ships carried envoys, imperial edicts, silk and porcelain at the core, escorted by fast horse transports, grain carriers, freshwater ships and patrol warships."
    }
  ],
  enter() { planState.s = 1; glyphs.ghost = 0; glyphs.dim.fill(0); },
  cam: (t: number, P2: any) => chartCam(P2, t)
};
SCENES.push(S_CHART);

const S3: Record<string, any> = {
  time: "08:00", year: "1405", loc: "Scale and Formation", env: "chart", set: "sea", lay: "plan", trans: 3.0,
  mix: { wind: .16, sea: .04, drone: .1, hold: .03, drum: 2.8, drumVol: .28 }, slider: true, hint: "Drag to compare fleets",
  beats: [
    {
      h: "Even by conservative naval-engineering estimates, a Ming treasure ship dwarfed fifteenth-century European explorers.",
      p: "Columbus crossed the Atlantic in 1492 with three small vessels and 87 men; Santa María was roughly 26 metres long. While the History of Ming records 44-zhang (~130m) hulls, modern shipwright scholarship places main ocean treasure ships around 60 to 75 metres—still several times Santa María’s displacement."
    },
    {
      h: "Coordinated by flags, gongs and night lanterns, the fleet sustained 27,800 people across open oceans.",
      p: "Fast vanguard ships sounded reefs ahead while supply vessels ferried grain and fresh water—allowing main squadrons and detached sub-fleets (Fenzong) to link dozens of Indian Ocean ports."
    }
  ],
  enter() { planState.s = 0; this.tg = 0; this.drag = false; $("#plan").value = 0; glyphs.ghost = 1; glyphs.dim.fill(0); },
  onBeat(b: number) { this.tg = b; this.drag = false; },
  update(_t: number, dt: number) {
    if (!this.drag) {
      planState.s = clamp(planState.s + Math.sign(this.tg - planState.s) * dt / 3.2, Math.min(planState.s, this.tg), Math.max(planState.s, this.tg));
      $("#plan").value = Math.round(planState.s * 1000);
    } else {
      const b = planState.s > .5 ? 1 : 0;
      if (b !== ST.beat) setBeat(b, 0, true);
    }
    glyphs.ghost = lerp(glyphs.ghost, planState.s < .35 ? 1 : 0, .12);
    $("#ctlA").classList.toggle("hot", planState.s <= .5);
    $("#ctlB").classList.toggle("hot", planState.s > .5);
    for (let i = 1; i < NB; i++) glyphs.dim[i] = lerp(glyphs.dim[i], planState.s < .25 ? .7 : 0, .1);
  },
  cam: (t: number, P2: any) => chartCam(P2, t)
};
SCENES.push(S3);

const S_CATCH: Record<string, any> = {
  time: "09:00", loc: "Ahead of the Ming Armada", env: "noon", set: "sea", lay: "cruise", arg: 0, trans: 4.5, textAt: 2.5,
  mix: { wind: .22, sea: .28, drone: .08, hold: .04, creak: .7, pluck: .5 },
  beats: [
    {
      h: "Chinese ocean junks combined deep-V Fuchuan hulls with bamboo-battened lug sails.",
      p: "Stiffened by horizontal bamboo ribs and controlled by multi-strand sheet fans, balanced lug sails stayed taut across quartering winds, could be reefed section by section in squalls, and kept pulling even if torn."
    },
    {
      h: "At the stern hung a massive axial rudder that could be raised in shoals or lowered deep at sea.",
      p: "And inside the hull lay a structural invention Western shipbuilding would not adopt for centuries."
    }
  ],
  enter() { this.ns = 0; },
  update(_t: number, dt: number) {
    this.ns -= dt;
    if (this.ns < 0) {
      this.ns = .28;
      shipPt(vic, 36, 1, R1(-6, 6), W1);
      FX.splash(W1.x, W1.z, .85);
    }
  },
  cam(t: number, P2: any) {
    const a = aspect() < 1;
    lookShip(P2, vic, a ? 112 : 92, a ? 36 : 24, (a ? 88 : 74) + Math.min(t, 36) * .45, -6, 20, 0, FV(52, 36));
  }
};
SCENES.push(S_CATCH);

const S_HOLD: Record<string, any> = {
  time: "10:30", loc: "Below the Waterline · Bulkhead Hold", env: "hold", set: "gun", lay: "cruise", veil: true, trans: 3.8, textAt: 2.8,
  mix: { sea: .08, drone: .08, hold: .05, creak: .85 },
  beats: [
    {
      h: "Transverse nanmu bulkheads divided the lower hull into independent watertight compartments.",
      p: "Documented in Chinese wrecks from Quanzhou to Penglai and noted by Marco Polo, caulked bulkheads trapped flooding inside a single breached bay while acting as transverse ribs that stiffened the broad hull."
    },
    {
      h: "Stowed between the bulkheads rode imperial gifts and trade goods bound for thirty kingdoms.",
      p: "Blue-and-white Jingdezhen porcelain, Jiangnan silks, tea, ironware and copper coin strings ballasted the keel—to return laden with Malabar pepper, incense, sappanwood and imported cobalt pigment."
    }
  ],
  enter() {
    this.nm = 0;
    for (let i = 0; i < 28; i++) FX.puff(R1(-24, 22), GY + R1(.5, 3.2), R1(-4, 4), R1(2, 4.5), R1(16, 26), .62, R1(.07, .15), 0);
  },
  update(_t: number, dt: number) {
    this.nm -= dt;
    if (this.nm < 0) {
      this.nm = .35;
      FX.dust(R1(-22, 18), GY + 3.4, R1(-2.5, 2.5), 4);
    }
    setLamp(camera.position.x + 5, GY + 3.1, 1.4, .65, .36, .13, 4.8);
  },
  cam(t: number, P2: any) {
    const x = -27.5 + Math.min(t * .38, 12.5);
    look(P2, x, GY + 1.62 + Math.sin(t * .55) * .018, -.55, x + 26, GY + (aspect() < 1 ? 1.15 : 1.48), .35, FV(58, 44));
  }
};
SCENES.push(S_HOLD);

const S6: Record<string, any> = {
  time: "21:15", year: "1407", loc: "Palembang Strait, Sumatra", env: "strait", set: "sea", lay: "strait", arg: 0, veil: true, trans: 4.0, textAt: 2.6,
  mix: { wind: .15, sea: .18, drone: .12, tense: .14, roar: .08, drum: 1.8, drumVol: .46, creak: .55 },
  beats: [
    {
      h: "On the first voyage home in 1407, pirate chief Chen Zuyi plotted a night ambush at Palembang.",
      p: "Originally from Chaozhou in Guangdong, Chen had seized old Srivijaya’s strait and raided envoys. Warned secretly by local overseas-Chinese leader Shi Jinqing, Zheng He prepared his warships for a counterstrike."
    },
    {
      h: "Using windward fire attacks and bronze Wankouchong cannon, Zheng He burned ten pirate ships and captured seven.",
      p: "Chen Zuyi was brought back to Nanjing for execution, and the Ming court established the Old Port Pacification Commission under Shi Jinqing—securing the southern sea passage between the oceans."
    }
  ],
  enter() { this.nf = 1.6; this.burning = false; lay.arg = 0; fans.k.value = 0; },
  onBeat(b: number) {
    if (b === 1 && !this.burning) {
      this.burning = true;
      snapFrom(); lay.arg = 1; ST.k = .45;
      AU.gong(.85);
      after(.6, () => {
        const p = ships[CHEN];
        FX.splinters(p.x, 12, p.z, 36, 1.3);
        AU.cannon(.65, .25); AU.crash(.8); addShake(1.0);
        Post.u.uFlash.value = .28;
      });
    }
  },
  update(t: number, dt: number) {
    fans.mesh.visible = !this.burning || fans.k.value > .02;
    fans.k.value = this.burning ? Math.max(0, fans.k.value - dt * .9) : ease((t - 1.5) / 3.0);
    if (fans.mesh.visible) placeFans();

    if (this.burning) {
      const p1 = ships[CHEN], p2 = ships[PIR_BURN];
      FX.fire(p1.x, p1.y + 8, p1.z, 1.0);
      FX.fire(p2.x, p2.y + 7, p2.z, .85);
      const f = .8 + .2 * Math.sin(t * 9.5);
      setLamp(p1.x, 18, p1.z, 7.5 * f, 2.8 * f, .65 * f, 95);
    }
    this.nf -= dt;
    if (this.nf < 0 && ST.k > .55 && (this.burning || t > 4.5)) {
      this.nf = this.burning ? R1(.28, .7) : R1(.8, 1.5);
      const src = ships[(Math.random() * 5) | 0];
      const dst = ships[A0 + ((Math.random() * 14) | 0)];
      FX.shot(src.x + 18, 10, src.z + R1(-8, 8), 1, R1(-.15, .15), 1.35);
      AU.cannon(.32, .55);
      after(.75, () => {
        if (this.burning && Math.random() < .55) {
          FX.splinters(dst.x + R1(-12, 12), 11, dst.z + R1(-8, 8), 16, 1);
          FX.ember(dst.x, 12, dst.z, 1.4);
        } else FX.splash(lerp(src.x, dst.x, .78), lerp(src.z, dst.z, .78), 1.2);
      });
    }
  },
  cam(t: number, P2: any) {
    const a = aspect() < 1;
    lookShip(P2, vic, a ? -185 : -145, a ? 98 : 74, (a ? 72 : 98) + Math.min(t, 36) * .6, 280, 10, -10, FV(52, 36));
  }
};
SCENES.push(S6);

const S5: Record<string, any> = {
  time: "00:30", loc: "Foredeck Star Platform", env: "star", set: "sea", lay: "cruise", arg: 40, auto: 78, trans: 4.2, custom: true, hint: "Tap, or drag to sight Polaris",
  intro: "Crossing the open Indian Ocean west of Sumatra—what pilots called ‘Guoyang’—sailors steered by a 24-azimuth water compass and twelve graduated ebony squares: the Qianxingban. Held at arm’s length between sea horizon and Polaris, each ‘finger’ equalled roughly 1°36′ of stellar altitude, fixing latitude across open water.",
  outro: "The four surviving Star-Sighting Charts in the Wubei Zhi record exact altitudes: one finger off Pulau Weh, seven fingers departing India’s Deogarh, eleven fingers (17°36′) at Oman’s Ras ash-Shajar, and fourteen fingers entering Hormuz—pairing Polaris in the north with the Southern Cross (‘Lantern Star’) near the equator.",
  mix: { wind: .08, sea: .14, drone: .06, hold: .06, high: .022, creak: .4 },
  keys: [1, 4, 7, 9, 11, 12],
  clauses: [
    [0, "Ebony against Polaris: "],
    [1, "one finger Pulau Weh, "],
    [4, "four Quilon, "],
    [7, "seven Deogarh, "],
    [9, "nine Guardafui, "],
    [11, "eleven Oman, "],
    [12, "twelve toward Hormuz."]
  ],
  syncLine(n: number, done = false) {
    let activeAt = 0;
    const nodes = document.querySelectorAll<HTMLElement>("#line [data-at]");
    nodes.forEach((e) => {
      const at = +(e.dataset.at || 0);
      if (at > 0 && at <= n && at > activeAt) activeAt = at;
    });
    nodes.forEach((e) => {
      const at = +(e.dataset.at || 0);
      e.classList.toggle("on", at <= n);
      e.classList.toggle("cur", !done && n > 0 && at === activeAt);
    });
  },
  enter() {
    sig.cur = 0; sig.p = 0; sig.hot = 0;
    this.ph = "wait"; this.w = 1.55; this.n = 0; this.code = ""; this.fin = false; this.fast = false; this.drag = false;
    const L = $("#line"), Sm = $("#small");
    L.classList.remove("out"); Sm.classList.remove("on"); Sm.classList.add("out"); $("#hoist").value = 0;
    Sm.style.minHeight = "";
    Sm.textContent = tx(this.outro); const hOut = Sm.offsetHeight;
    Sm.textContent = tx(this.intro); const hIn = Sm.offsetHeight;
    Sm.style.minHeight = Math.max(hIn, hOut) + "px";
    const cls: ReadonlyArray<readonly [number, string]> = isZh() ? ZH_HOIST_CLAUSES : this.clauses;
    L.innerHTML = cls.map(([at, w]) => `<span class="w ghost${at === 0 ? " on" : ""}" data-at="${at}">${w}</span>`).join("");
    L.style.opacity = 0;
    after(1.05, () => { L.style.transition = "opacity 1.25s"; L.style.opacity = 1; Sm.classList.remove("out"); requestAnimationFrame(() => Sm.classList.add("on")); });
  },
  leave() { $("#line").style.opacity = ""; $("#line").style.transition = ""; $("#small").style.minHeight = ""; },
  setCount(n: number, user: boolean) {
    n = clamp(n | 0, 0, 12); if (n === this.n) return;
    const was = this.n; this.n = n; this.fast = !!user;
    this.syncLine(n, false);
    if (this.fin && n < 12) { this.fin = false; const Sm = $("#small"); Sm.textContent = tx(this.intro); Sm.classList.remove("out"); Sm.classList.add("on"); }
    if (n === 0) { sig.cur = 0; sig.p = .25; sig.hot = 0; this.code = ""; this.ph = "up"; return; }
    const h = n - 1;
    sig.cur = h;
    sig.p = user ? 1 : Math.max(sig.p, .82);
    sig.hot = 1;
    this.code = `<b>${STAR_CODES[h]}</b>${isZh() ? ZH_STAR_PORTS[h] : EN_STAR_PORTS[h]}`;
    const isKey = (this.keys as number[]).includes(n);
    this.ph = "read";
    this.w = user ? 3.5 : (isKey ? 1.18 : .46);
    if (n > was) AU.blip(h);
  },
  advance() { if (this.n < 12) { this.setCount(this.n + 1, true); return true; } return false; },
  update(t: number, dt: number) {
    sig.hot = Math.max(0, sig.hot - dt * .95);
    shipPt(vic, 34, FD + 2.2, 0, W1);
    setLamp(W1.x, W1.y, W1.z, .32, .20, .09, 5.5);
    if (this.ph === "wait") {
      this.w -= dt;
      if (this.w <= 0) this.ph = "up";
    } else if (this.ph === "up") {
      const nextKey = (this.keys as number[]).includes(this.n + 1);
      sig.p = Math.min(1, sig.p + dt / (this.fast ? .16 : (nextKey ? .38 : .22)));
      if (sig.p >= 1) {
        this.fast = false;
        if (this.n < 12) this.setCount(this.n + 1, false);
        else this.ph = "done";
      }
    } else if (this.ph === "read") {
      sig.p = Math.min(1, sig.p + dt / .16);
      this.w -= dt;
      if (this.w <= 0 && !this.drag) {
        if (this.n >= 12) {
          sig.p = 1; this.ph = "done"; this.fin = true;
          this.syncLine(12, true);
          const Sm = $("#small"); Sm.classList.remove("on");
          after(.55, () => { if (this.fin) { Sm.textContent = tx(this.outro); Sm.classList.remove("out"); requestAnimationFrame(() => Sm.classList.add("on")); } });
          ST.autoAt = ST.t + 11;
          this.code = tx("<b>19°12′</b>12 fingers · North Arabian Sea (14 at Hormuz)");
        } else {
          this.ph = "swap";
        }
      }
    } else if (this.ph === "swap") {
      const nextKey = (this.keys as number[]).includes(this.n + 1);
      const floorP = nextKey ? .22 : .64;
      sig.p -= dt / (this.fast ? .12 : (nextKey ? .26 : .14));
      if (sig.p <= floorP) {
        sig.p = floorP;
        sig.cur = Math.min(11, this.n);
        this.ph = "up";
      }
    }
    const el = $("#hoist"); if (!this.drag && +el.value !== this.n) el.value = this.n;
    const lb = `${this.n} / 12`, ln = $("#hoistN"); if (ln.textContent !== lb) ln.textContent = lb;
    setHint(this.n ? "" : this.hint);
    void t;
  },
  cam(t: number, P2: any) {
    lookShip(P2, vic, 27.2, FD + 1.65 + Math.sin(t * .25) * .03, 2.55, 42.0, FD + 4.35, -3.4, FV(46, 34));
  }
};
SCENES.push(S5);

const S8: Record<string, any> = {
  time: "17:45", year: "1409", loc: "Malacca Depot Anchorage", env: "malacca", set: "sea", lay: "anchor", trans: 4.2, veil: true, textAt: 2.8, orbit: true, hint: "Drag to orbit",
  mix: { wind: .10, sea: .14, drone: .08, hold: .045, creak: .35, pluck: .55 },
  beats: [
    {
      h: "At Malacca’s narrow strait, Zheng He erected a palisaded timber depot—the Guanchang.",
      p: "Because Indian Ocean voyages were governed by semi-annual monsoon reversals, Malacca served as the fleet’s central storehouse for grain, treasure and ship repairs—and Ming recognition elevated Malacca into Southeast Asia’s premier sultanate port."
    },
    {
      h: "In one lantern-lit roadstead anchored Chinese treasure junks, Javanese coasters and Indian Ocean dhows.",
      p: "Sub-fleets returning from Siam or Bengal reassembled here before riding the northeast monsoon west toward Ceylon and India."
    }
  ],
  enter() {
    this.ne = 0; view.orbit = .28;
    for (let i = 0; i < 40; i++) FX.puff(R1(-500, 500), R1(6, 26), R1(-420, 420), R1(55, 130), R1(12, 22), .55, R1(.08, .16), R1(.2, .8));
  },
  update(t: number, dt: number) {
    setLamp(vic.x - 30, 18, vic.z, 3.2, 1.5, .45, 85);
    this.ne -= dt;
    if (this.ne < 0) {
      this.ne = .45;
      const s = ships[(Math.random() * 18) | 0];
      FX.ember(s.x + R1(-20, 20), 16, s.z + R1(-12, 12), .8);
    }
    void t;
  },
  cam(_t: number, P2: any) {
    const f = view.orbit, R = FV(1150, 780), h = FV(360, 240);
    look(P2, Math.sin(f) * R, h, Math.cos(f) * R, -Math.sin(f) * 140, 12, -Math.cos(f) * 140, FV(50, 36));
  }
};
SCENES.push(S8);

const S9: Record<string, any> = {
  time: "12:00", year: "1407", loc: "Off Calicut, Malabar Coast", env: "calicut", set: "sea", lay: "calicut", trans: 4.2, textAt: 2.4,
  mix: { wind: .11, sea: .16, drone: .07, hold: .04, creak: .4, pluck: .6 },
  beats: [
    {
      h: "At Calicut on India’s Malabar Coast—terminus of the first three voyages’ main trunk—Zheng He erected a commemorative pavilion stele in 1407.",
      p: "Recorded by interpreter Ma Huan in Yingyai Shenglan, its inscription read: ‘More than a hundred thousand li from China, people and things flourish alike in shared peaceful harmony (Xi-Hao-Tong-Feng), carved in stone forever.’"
    },
    {
      h: "Wholesale trade at Calicut was sealed not by coercion, but by a public clasp of hands.",
      p: "Two local Chetty brokers boarded to appraise every silk bolt and porcelain crate with Ming officials, reckoned pepper and gem prices on fingers and abacus before witnesses, clapped hands once, and never altered the bargain regardless of market swings."
    }
  ],
  enter() { steleMesh.visible = true; after(3.2, () => AU.bell(2)); },
  leave() { steleMesh.visible = false; },
  cam(t: number, P2: any) {
    const s = ease(clamp(t / 14, 0, 1));
    shipPt(vic, 68, 17, 88, W1);
    shipPt(vic, 42, 13, 64, W2);
    const px = lerp(W1.x, W2.x, s), py = lerp(W1.y, W2.y, s), pz = lerp(W1.z, W2.z, s);
    shipPt(vic, -4, 18, 8, _t1);
    look(P2, px, py, pz, _t1.x, _t1.y, _t1.z, lerp(FV(48, 36), FV(44, 33), s));
    void red;
  }
};
SCENES.push(S9);

const S11: Record<string, any> = {
  time: "17:50", year: "1418", loc: "Off Malindi, East Africa", env: "africa", set: "sea", lay: "cruise", trans: 4.8, textAt: 2.8,
  mix: { wind: .16, sea: .22, drone: .09, hold: .05, high: .015, creak: .4, pluck: .45 },
  beats: [
    {
      h: "In 1414 Bengal re-gifted an African giraffe to Nanjing; in 1415 envoys from Malindi brought another directly from East Africa.",
      p: "Known in Arabic as zarāfah and in Somali as giri—sounding close to Qilin—these embassies prompted Zheng He’s fifth (1417–1419) and sixth (1421–1422) voyages to escort envoys all the way to the Swahili coast."
    },
    {
      h: "Ming squadrons anchored off Mogadishu, Barawa, Malindi and Mombasa, more than six thousand nautical miles from Nanjing.",
      p: "Ambassadors from over thirty kingdoms took voluntary passage aboard the treasure ships to China, while Ming celadon and blue-and-white shards entered East African pillar tombs and museum collections."
    }
  ],
  cam(t: number, P2: any) {
    const q = 35 * (1 - Math.exp(-t / 35));
    lookShip(P2, vic, 75 + q * 1.6, 18 + q * .9, 105 + q * 1.8, -18, 22, -12, FV(50, 35));
  }
};
SCENES.push(S11);

function stormCam(P2: any, t: number) {
  const x = vic.x + 76 - t * .45, z = vic.z + 68, y = waveH(x, z, U.uTime.value) * .85 + 10.5;
  look(P2, x, y, z, vic.x - 4, 21, vic.z, FV(58, 40));
  _q.setFromAxisAngle(_t1.set(0, 0, 1), Math.sin(U.uTime.value * .39) * .075 * (REDUCED ? .2 : 1));
  P2.q.multiply(_q);
}

const S12: Record<string, any> = {
  time: "19:40", loc: "Night Gale, Indian Ocean", env: "storm", set: "sea", lay: "storm", trans: 5.2, textAt: 2.6,
  mix: { wind: .52, howl: .07, sea: .44, rain: .10, drone: .08, tense: .09, creak: 1.25 },
  beats: [
    {
      h: "Across twenty-eight years, open-ocean monsoons and tropical disease took a heavy toll on the crews.",
      p: "Caught in seasonal cyclones between Ceylon and Arabia, giant waves battered hulls and lightning split the dark; thousands of Ming sailors died on duty and were buried in overseas ports from Champa and Malacca to Calicut."
    }
  ],
  enter() { this.nl = 2.8; this.lt = 0; this.ns = 0; },
  update(t: number, dt: number) {
    this.nl -= dt;
    if (this.nl < 0 && ST.k > .45) { this.nl = R1(2.4, 5.2); this.lt = 1; after(R1(.25, .85), () => AU.thunder(.58)); }
    this.lt = Math.max(0, this.lt - dt * 2.2);
    const fl = REDUCED ? this.lt * .3 : this.lt * (.55 + .45 * Math.sin(t * 47));
    U.uLightning.value = fl;
    if (fl > 0) {
      U.uAmb.value.x += fl * .22; U.uAmb.value.y += fl * .27; U.uAmb.value.z += fl * .36;
      U.uSunDir.value.set(-.25, .8, .5).normalize();
      U.uSunCol.value.set(.9 * fl, 1.05 * fl, 1.4 * fl);
    }
    this.ns -= dt;
    if (this.ns < 0) {
      this.ns = .085; const c = camera.position;
      P.spawn(c.x - R1(10, 60), c.y + R1(-6, 6), c.z + R1(-40, 20), 26, R1(0, 5), 9, R1(.8, 1.6), 1.5, R1(6, 12), .72, .78, .85, 3, 4, .2, .28);
    }
  },
  leave() { U.uLightning.value = 0; },
  cam(t: number, P2: any) { stormCam(P2, Math.min(t, 30)); }
};
SCENES.push(S12);

const S10: Record<string, any> = {
  time: "22:30", year: "1433", loc: "The Admiral’s Cabin, 1433", env: "orlop", set: "orl", lay: "anchor", veil: true, trans: 4.8, textAt: 3.2,
  mix: { hold: .075, drone: .045, sea: .04, creak: .38, pluck: .28 },
  beats: [
    {
      h: "After the Ming capital moved north to Beijing in 1421, court policy shifted toward northern frontier defense.",
      p: "The Hongxi Emperor suspended expeditions in 1424. Six years later, the Xuande Emperor commissioned sixty-year-old Zheng He for one final seventh voyage (1430–1433)—and in early 1433, returning from Calicut, Zheng He died at sea at age sixty-two."
    },
    {
      h: "No eighth treasure armada ever sailed; later in the Chenghua era, officials hid the court’s voyage dossiers.",
      p: "Yet the knowledge survived: Ma Huan, Fei Xin and Gong Zhen published eyewitness chronicles, and Mao Yuanyi preserved the twenty-foot ‘Zheng He Sea Chart’ and four Star-Sighting diagrams in his 1621 Wubei Zhi."
    }
  ],
  swells: [3.2, 6.8, 10.5, 15.2, 20.5],
  enter() {
    this.ti = 0; orl.ang = .08; orl.vel = 0; this.nm = 0;
    for (let i = 0; i < 28; i++) P.spawn(R1(-3.2, 3.2), OY + R1(.3, 2.1), R1(-3.5, 2), R1(-.02, .02), R1(-.02, .01), R1(-.02, .02), R1(8, 18), .03, .06, .92, .72, .45, 0, 0, 0, .48);
  },
  onBeat(b: number) { if (b === 1) after(6.5, () => elClock.classList.add("stopped")); },
  update(t: number, dt: number) {
    while (this.ti < this.swells.length && t >= this.swells[this.ti]) {
      const v = 1 - this.ti / this.swells.length;
      AU.thump(.14 + .22 * v);
      orl.vel += (Math.random() < .5 ? -1 : 1) * (.25 + .35 * v);
      this.ti++;
    }
    orl.vel += (-8.2 * orl.ang - .44 * orl.vel) * dt;
    orl.ang += orl.vel * dt;
    orl.lantern.rotation.z = orl.ang;
    const f = .88 + .09 * Math.sin(t * 12.3) * Math.sin(t * 6.7) + .03 * Math.sin(t * 29);
    setLamp(orl.pos.x + Math.sin(orl.ang) * .46, orl.pos.y - Math.cos(orl.ang) * .46, orl.pos.z, 2.7 * f, 1.28 * f, .38 * f, 2.4);
    this.nm -= dt;
    if (this.nm < 0) {
      this.nm = .38;
      P.spawn(R1(-3, 3), OY + R1(.4, 2.0), R1(-3.4, 1.6), R1(-.02, .02), R1(-.03, 0), R1(-.02, .02), R1(8, 15), .03, .055, .92, .72, .45, 0, 0, 0, .45);
    }
  },
  cam(t: number, P2: any) {
    const x = 3.6 - Math.min(t * .035, .85);
    look(P2, x, OY + 1.42 + Math.sin(t * .38) * .012, 2.55 - Math.min(t * .02, .45), -.35, OY + .92, -2.15, FV(52, 36));
  }
};
SCENES.push(S10);

const S13: Record<string, any> = {
  time: "22:30", year: "1433", loc: "", env: "black", set: "sea", lay: "end", veil: true, trans: 4.8, textAt: 3.6, last: true,
  mix: { drone: .03, hold: .02 },
  beats: [
    {
      h: "Sixty-five years after the seventh fleet returned, Vasco da Gama’s three Portuguese ships rounded Africa into Calicut.",
      p: "Guided across the Arabian Sea by local Indian Ocean pilots along monsoon lanes Ming navigators had charted decades earlier, European powers came with permanent forts and naval monopoly—opening an age of global maritime empires."
    },
    {
      h: "History turned on a strategic choice: fifteenth-century China possessed the ships and astronomy to span every ocean, and chose instead to guard its continental frontier.",
      p: ""
    }
  ],
  epilogueYears() {
    const d = new Date();
    return d.getFullYear() - 1405 - ((d.getMonth() < 6 || (d.getMonth() === 6 && d.getDate() < 11)) ? 1 : 0);
  },
  enter() { this.stage = 0; this.envOwn = false; this.orbit = false; },
  onBeat(b: number) {
    if (b === 1) {
      const txt = txEpilogue(this.epilogueYears());
      setTimeout(() => {
        if (ST.i === SCENES.indexOf(S13) && ST.beat === 1 && !elSmall.classList.contains("on")) {
          elSmall.textContent = txt;
        }
      }, 530);
    }
  },
  leave() { this.envOwn = false; this.orbit = false; setClockLive(false); },
  update(t: number) {
    if (this.stage === 0 && ST.beat === 1 && t - ST.beatT > 5.2) {
      this.stage = 2; this.t2 = t; this.envOwn = true; this.orbit = true; view.orbit = 0; this.e0 = cloneEnv(env);
      snapFrom(); lay.fn = LAY.end; P.clear(); setLamp(0, -9999, 0, 0, 0, 0, 1);
      AU.mix({ sea: .13, wind: .05, hold: .03, high: .018, creak: .3, pluck: .4 }, 3);
      const n = this.epilogueYears();
      after(3.2, () => { setClockLive(true); setLoc("Now"); AU.bell(4); });
      after(6.8, () => {
        if (!elSmall.textContent) elSmall.textContent = txEpilogue(n);
        elSmall.classList.remove("out");
        requestAnimationFrame(() => elSmall.classList.add("on"));
      });
    }
    if (this.stage === 2) lerpEnv(this.e0, ENV.night, ease((t - this.t2) / 7.5), env);
  },
  cam(t: number, P2: any) {
    if (this.stage < 2) { look(P2, 85, 14, 85, 0, 22, 0, FV(52, 36)); return; }
    const a = 2.45 + (t - this.t2) * .013 + view.orbit, R = FV(136, 112);
    look(P2, Math.cos(a) * R, 13 + Math.sin(t * .1) * 1.5, Math.sin(a) * R, -2, FV(26, 21), 0, FV(52, 36));
  }
};
SCENES.push(S13);

const IX = (sc: any) => SCENES.indexOf(sc);

export { IX, S10, S11, S12, S13, S3, S5, S6, S8, S9, SCENES, S_CATCH, S_CHART, S_DAWN, S_HOLD, S_MAP };
