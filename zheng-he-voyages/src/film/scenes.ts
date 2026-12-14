/**
 * [INPUT]: 依赖 core/*、world/*、audio/navalAudio、i18n、film/choreography 与 film/hud。
 * [OUTPUT]: 注册全部 14 幕《郑和下西洋》纪录片互动剧本至 SCENES，导出 S_MAP..S13、stormCam 与场景索引函数 IX。
 * [POS]: film/ 剧本定义层，编排从永乐海图、刘家港启航、五军阵法、水密隔舱、旧港火攻、过洋牵星到宣德归航的完整叙事。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */
import { $, REDUCED, U, camera, clamp, ease, flash, lerp, sat, setLamp, smooth, waveH } from "../core/runtime";
import { FX, P, Post, R1 } from "../core/environment";
import { A0, CHEN, NB, PIR_BURN, _q, shipPt, ships } from "../world/fleet";
import { FD, GY, MAP, OY, QD, STAR_CODES, ZHENG, fans, glyphs, orl, placeFans, sig, steleMesh, zhengG } from "../world/sets";
import { AU } from "../audio/navalAudio";
import { EN_STAR_PORTS, ZH_HOIST_WORDS, ZH_STAR_PORTS, isZh, tx, txEpilogue } from "../i18n";
import { ENV, FV, LAY, LX, SCENES, ST, W1, W2, _t1, addShake, after, aspect, chartCam, cloneEnv, env, lay, lerpEnv, look, lookShip, mapCam, planState, red, snapFrom, vic, view } from "./choreography";
import { elClock, elSmall, setBeat, setClockLive, setHint, setLoc } from "./hud";

const S_MAP: Record<string, any> = {
  time: "05:30", year: "1405", loc: "From the Yangtze to East Africa", env: "chart", set: "sea", lay: "dawn", trans: 3.5, textAt: 2.0,
  mix: { wind: .11, drone: .07, high: .012, pluck: .45 },
  beats: [
    {
      h: "In July 1405, eighty-seven years before Columbus crossed the Atlantic, a fleet of unprecedented scale left the Yangtze River.",
      p: "Ordered by the Yongle Emperor of Ming China, more than two hundred ocean ships—led by sixty-two giant ‘treasure ships’—carried 27,800 men out into the South China Sea."
    },
    {
      h: "For twenty-eight years, seven Ming armadas sailed clear across the Indian Ocean.",
      p: "They called at Champa, Java and Malacca, crossed the Bay of Bengal to Ceylon and Calicut in India, reached Hormuz in the Persian Gulf and Aden on the Red Sea, and sailed down the Swahili coast of East Africa."
    },
    {
      h: "They were not looking for colonies. They came to proclaim a dynasty and bind an ocean in trade.",
      p: "Three years of shipbuilding at Nanjing’s Longjiang yards had turned timeless Chinese river and coastal craft into a self-sustaining city on water."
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
      h: "At dawn at Liujiagang, red bamboo sails rose like a wall along the estuary.",
      p: "This is the view from the high stern pavilion of the flagship. Ahead stretched dozens of multi-masted hulls painted in vermilion lacquer and white lime putty below the waterline."
    },
    {
      h: "In command stood Zheng He, a thirty-four-year-old court eunuch from landlocked Yunnan.",
      p: "Born Ma He to a Muslim family in the southwest mountains, he had been captured as a boy during the Ming unification wars, rose as a trusted battlefield commander under Prince Zhu Di, and was chosen for his intellect, stature and authority."
    },
    {
      h: "On board were navigators, shipwrights, physicians, Arabic interpreters and chroniclers.",
      p: "When the bronze departure gong sounded on 11 July 1405, the fleet rode the summer tide out of the Yangtze and turned south on the coastal needle-route."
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
      h: "From above, the fleet was organized not as a single line, but as a floating province.",
      p: "Nine-masted treasure ships carried envoys, silk and imperial edicts at the center. Around them sailed eight-masted horse ships, seven-masted grain ships, dedicated freshwater tankers and fast patrol warships."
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
      h: "A European discovery squadron of that century could fit inside a single wing of the Ming anchorage.",
      p: "When Christopher Columbus crossed the Atlantic in 1492, he had three small ships and eighty-seven men; his flagship Santa María was about twenty-six metres long. Drag the slider to unfold the Ming fleet beside them."
    },
    {
      h: "Zheng He’s fleet sailed in a five-division ‘Flying Geese’ formation built to endure months without land.",
      p: "Vanguard warships scouted shoals ahead, flank divisions screened against pirates, and supply tankers transferred fresh water and grain by boat—allowing 27,800 people to cross open oceans together."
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
      h: "How did wooden ships of such size survive the open ocean without snapping or stalling?",
      p: "Unlike square canvas sails that collapse when wind shifts, Chinese lug sails were stiffened with horizontal bamboo battens. Even torn or reefed half-way down, every panel still caught quartering winds like a wing."
    },
    {
      h: "The deeper secret lay out of sight, beneath the waterline.",
      p: "High flaring Fuchuan bows split head seas while stern axial rudders could be raised in shallow straits or lowered deep in blue water for stability."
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
      h: "Inside the hull, thirteen transverse bulkheads divided the ship into watertight compartments.",
      p: "Perfected by Chinese shipwrights since the Tang and Song dynasties, caulked nanmu bulkheads meant that if a reef breached one hold, seawater stayed trapped there while the ship sailed on—and each wall braced the wide hull like iron ribs."
    },
    {
      h: "Stacked between the ribs rode the currency of Ming diplomacy.",
      p: "Kiln-fresh blue-and-white porcelain from Jingdezhen, bolts of Jiangnan silk, tea, ironware and sealed cisterns of fresh river water filled the holds—soon to be traded for Malabar pepper, frankincense and cobalt."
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
      h: "Zheng He sought peaceful trade, yet his armada carried bronze cannon—and in 1407 had to use them.",
      p: "On the first voyage home through Sumatra’s Palembang Strait, pirate warlord Chen Zuyi—who had plundered passing ships for years—feigned surrender while massing fifteen vessels to ambush the treasure fleet at night."
    },
    {
      h: "Warned in advance, Zheng He launched a windward fire attack that shattered the pirate fleet.",
      p: "Fire-arrows and bronze breech-loading cannon ignited ten pirate hulls in the narrow strait, killing over five thousand raiders and taking Chen Zuyi alive back to Nanjing. For decades afterward, the strait stayed open to every merchant sail."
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
      const dst = ships[A0 + ((Math.random() * 12) | 0)];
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
  intro: "Once beyond Sumatra into the open Indian Ocean, coastlines vanished. Navigators steered by a magnetic water compass by day and twelve small squares of ebony by night: the Qianxingban, or star-board. Hold a board at arm’s length between horizon and the North Star—each ‘finger’ of width fixed a known latitude.",
  outro: "At twelve fingers Polaris stood high outside Fujian; by one finger near Borneo it barely cleared the waves. Combined with measured watch-incense speed, Ming pilots hit Ceylon and East Africa across thousands of miles of open water.",
  mix: { wind: .08, sea: .14, drone: .06, hold: .06, high: .022, creak: .4 },
  words: ["Hold", "ebony", "to", "the", "North", "Star:", "one", "finger", "Malacca,", "seven", "Calicut,", "twelve home."],
  enter() {
    sig.cur = 0; sig.p = 0; sig.hot = 0;
    this.ph = "wait"; this.w = 3.8; this.n = 0; this.code = ""; this.fin = false; this.fast = false; this.drag = false;
    const L = $("#line"), Sm = $("#small");
    L.classList.remove("out"); Sm.classList.remove("on"); Sm.classList.add("out"); $("#hoist").value = 0;
    Sm.style.minHeight = "";
    Sm.textContent = tx(this.outro); const hOut = Sm.offsetHeight;
    Sm.textContent = tx(this.intro); const hIn = Sm.offsetHeight;
    Sm.style.minHeight = Math.max(hIn, hOut) + "px";
    if (isZh()) {
      L.innerHTML = ZH_HOIST_WORDS.map((w, i) => `<span class="w ghost" data-h="${i}">${w}</span>`).join("");
    } else {
      L.innerHTML = this.words.map((w: string, i: number) => `<span class="w ghost" data-h="${i}">${w}${i < 11 ? " " : ""}</span>`).join("");
    }
    L.style.opacity = 0;
    after(1.4, () => { L.style.transition = "opacity 1.5s"; L.style.opacity = 1; Sm.classList.remove("out"); requestAnimationFrame(() => Sm.classList.add("on")); });
  },
  leave() { $("#line").style.opacity = ""; $("#line").style.transition = ""; $("#small").style.minHeight = ""; },
  setCount(n: number, user: boolean) {
    n = clamp(n | 0, 0, 12); if (n === this.n) return;
    const was = this.n; this.n = n; this.fast = !!user;
    document.querySelectorAll("#line [data-h]").forEach((e) => e.classList.toggle("on", +(e as HTMLElement).dataset.h < n));
    if (this.fin && n < 12) { this.fin = false; const Sm = $("#small"); Sm.textContent = tx(this.intro); Sm.classList.remove("out"); Sm.classList.add("on"); }
    if (n === 0) { sig.cur = 0; sig.p = .25; sig.hot = 0; this.code = ""; this.ph = "up"; return; }
    const h = n - 1;
    if (sig.cur !== h) { sig.cur = h; sig.p = .45; }
    sig.hot = 1;
    this.code = `<b>${STAR_CODES[h]}</b>${isZh() ? ZH_STAR_PORTS[h] : EN_STAR_PORTS[h]}`;
    this.ph = "read"; this.w = user ? .45 : .65;
    if (n > was) AU.blip(h);
  },
  advance() { if (this.n < 12) { this.setCount(this.n + 1, true); return true; } return false; },
  update(t: number, dt: number) {
    sig.hot = Math.max(0, sig.hot - dt * .85);
    shipPt(vic, 34, FD + 2.2, 0, W1);
    setLamp(W1.x, W1.y, W1.z, .32, .20, .09, 5.5);
    if (this.ph === "wait") { this.w -= dt; if (this.w <= 0) this.ph = "up"; }
    else if (this.ph === "up") { sig.p = Math.min(1, sig.p + dt / (this.fast ? .22 : .65)); if (sig.p >= 1) { this.ph = "fly"; this.w = 0; this.fast = false; } }
    else if (this.ph === "fly") { this.w += dt; if (sig.cur < 12 && this.n < 12 && ST.idle > 1 && this.w > (this.n ? .75 : 4.2)) this.setCount(this.n + 1, false); }
    else if (this.ph === "read") { sig.p = Math.min(1, sig.p + dt / .2); this.w -= dt; if (this.w <= 0 && !this.drag) this.ph = "down"; }
    else if (this.ph === "down") {
      sig.p -= dt / (this.fast ? .2 : .4);
      if (sig.p <= 0) {
        if (sig.cur >= 11) {
          sig.p = 1; this.ph = "done"; this.fin = true;
          const Sm = $("#small"); Sm.classList.remove("on");
          after(.7, () => { if (this.fin) { Sm.textContent = tx(this.outro); Sm.classList.remove("out"); requestAnimationFrame(() => Sm.classList.add("on")); } });
          ST.autoAt = ST.t + 13;
          this.code = tx("<b>24°30′</b>12 fingers · Homeward to China");
        } else {
          sig.p = 0; sig.cur++; this.ph = "up";
        }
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
      h: "At the narrow waist of Malacca, Zheng He built a fortified wooden depot—the Guanchang.",
      p: "Because ships had to wait months for the seasonal monsoon winds to reverse, Malacca became the armada’s central storehouse and assembly point, helping a young port kingdom grow into Southeast Asia’s greatest emporium."
    },
    {
      h: "Under lantern light in one bay lay ships from China, Java, India and Arabia.",
      p: "Detachments waited here for detachments returning from Bengal or Siam before re-forming the grand fleet for the long leap west across the Bay of Bengal."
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
  time: "12:00", year: "1411", loc: "Off Calicut, Malabar Coast", env: "calicut", set: "sea", lay: "calicut", trans: 4.2, textAt: 2.4,
  mix: { wind: .11, sea: .16, drone: .07, hold: .04, creak: .4, pluck: .6 },
  beats: [
    {
      h: "Ten days west of Ceylon lay Calicut, the great pepper capital of India’s Malabar Coast—and the destination of every first voyage.",
      p: "Here Zheng He erected a stone pavilion stele inscribed: ‘More than a hundred thousand li from China, the peoples share one harmony.’ Ming envoys bestowed official seals without seizing a fort or taxing a harbour."
    },
    {
      h: "Trade at Calicut was settled not by cannon, but by a clasp of hands.",
      p: "As chronicler Ma Huan recorded on deck, local brokers and Ming officials calculated silk and pepper prices down to the finest fraction in front of witnesses, clapped hands once, and never broke the price afterward."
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
      h: "From the fourth voyage onward, the red sails pushed past Arabia to the Swahili cities of East Africa.",
      p: "Crossing more than six thousand nautical miles from Nanjing, Ming squadrons anchored off Mogadishu, Barawa and Malindi—trading porcelain shards that still wash onto Kenyan beaches six centuries later."
    },
    {
      h: "From Malindi came ambassadors bearing a gentle, towering creature China called the Qilin.",
      p: "It was an African giraffe—whose Somali name ‘giri’ sounded uncannily like Qilin, the mythical beast of peace. Envoys from more than thirty kingdoms travelled voluntary passage aboard the treasure ships to Nanjing and Beijing."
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
      h: "Yet twenty-eight years across two oceans exacted a relentless human price.",
      p: "Caught between shifting monsoons in the Bay of Bengal and Arabian Sea, mountain swells snapped hardwood spars and lightning split the dark; thousands of sailors were buried in foreign ports from Champa to Ceylon, never seeing the Yangtze again."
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
      h: "In 1433, on the homeward leg of his seventh voyage, sixty-two-year-old Zheng He died at sea off Calicut.",
      p: "His body was committed to the Indian Ocean he had crossed for nearly three decades, while Deputy Commander Wang Jinghong brought the great fleet home to Liujiagang that July—and a symbolic tomb was laid on Niushou Hill outside Nanjing."
    },
    {
      h: "When the seventh fleet dropped anchor, Ming China turned inward—and never sent another.",
      p: "With the capital moved north to Beijing to face Mongol cavalry and treasury costs rising, court scholars halted ocean expeditions. The giant hulls rotted at Nanjing, leaving Ma Huan’s accounts and the twenty-foot ‘Zheng He Sea Chart’ glowing in quiet archives."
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
      h: "Sixty-five years after the last treasure ship came home, three small Portuguese vessels rounded Africa into the same Indian Ocean.",
      p: "Where Zheng He had come with 27,800 men, stone steles and clapped-hand trade, European empires arrived with fortresses and permanent naval monopoly—remaking the modern world along sea lanes Ming pilots had already charted."
    },
    {
      h: "History turned on a choice: China had the ships to rule every ocean, and chose instead to furl its sails.",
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
