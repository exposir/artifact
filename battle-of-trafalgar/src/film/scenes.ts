/**
 * [INPUT]: 依赖 core/*、world/*、audio/navalAudio、film/choreography 与 film/hud。
 * [OUTPUT]: 注册全部 14 幕交互海战剧本至 SCENES，导出 S_MAP..S13、stormCam 与场景索引函数 IX。
 * [POS]: film/ 剧本定义层，编排从拂晓海图、纳尔逊旗语、突破阵线到暮色风暴的完整叙事。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */
import { $, REDUCED, T, U, camera, clamp, ease, flash, lerp, sat, setLamp, smooth, waveH } from "../core/runtime";
import { FX, P, Post, R1 } from "../core/environment";
import { A0, ACH, NA, NB, RSOV, VIC, _q, shipPt, ships } from "../world/fleet";
import { GY, HCODE, MARKSMAN, NELSON, OY, PORTS, QD, fans, gd, glyphs, marksmanMesh, musketMesh, nelsonG, orl, placeFans, portX, sig, updateGuns } from "../world/sets";
import { AU } from "../audio/navalAudio";
import { ZH_HOIST_WORDS, isZh, tx, txEpilogue } from "../i18n";
import { ENV, FV, LAY, LX, ST, W1, W2, _t1, addShake, after, aspect, chartCam, cloneEnv, env, lay, lerpEnv, look, lookShip, mapCam, planState, red, snapFrom, vic, view, SCENES } from "./choreography";
import { elClock, elLine, elSmall, setBeat, setClockLive, setHint, setLoc } from "./hud";

const S_MAP: Record<string, any> = {
  time: '06:00', year: true, loc: 'Western Europe', env: 'chart', set: 'sea', lay: 'dawn', trans: 3.5, textAt: 2.2,
  mix: { wind: .12, drone: .07, high: .01 },
  beats: [
    { h: 'In 1805, Napoleon Bonaparte ruled France and was at war with Britain.', p: 'He had the most powerful army in Europe, and for two years he had kept it camped on the French coast, ready to invade. But Britain is an island. He could not cross until his navy had driven off Britain\u2019s.' },
    { h: 'His navy never managed it.', p: 'That summer his main fleet, made up of French ships and ships from his ally Spain, failed to reach the English Channel and took shelter in the Spanish port of Cádiz. In August Napoleon gave up waiting and marched his army away to fight Austria.' },
    { h: 'In October he ordered the fleet out of Cádiz, and the British were waiting.', p: 'It left on 19 October, bound for the Mediterranean. Two days later a British fleet under Admiral Horatio Nelson caught it near Cape Trafalgar, on the south-west coast of Spain.' }
  ],
  enter() { glyphs.ghost = 0; glyphs.dim.fill(0); },
  cam: (t, P) => mapCam(P, t + (S_MAP.t0 || 0))
};
SCENES.push(S_MAP);
const S_DAWN: Record<string, any> = {
  time: '06:00', loc: 'On board HMS Victory', env: 'dawn', set: 'sea', lay: 'dawn', trans: 7, textAt: 4.6,
  mix: { wind: .11, sea: .2, drone: .05, creak: .7 },
  beats: [
    { h: 'At dawn on 21 October, the British saw sails all along the horizon.', p: 'This is the view from HMS Victory, Nelson’s own ship. Ahead of her were thirty-three French and Spanish warships, sailing in a line.' },
    { h: 'Horatio Nelson was the most famous sailor in Britain.', p: 'He was 47. He had lost his right arm and the sight in one eye in earlier battles, and seven years before he had destroyed a French fleet at the Battle of the Nile.' },
    { h: 'He did not just want to win. He wanted to wipe out the enemy fleet.', p: 'As long as that fleet existed, Napoleon could bring his army back to the coast and try again. Nelson meant to make sure he never could.' }
  ],
  enter() { after(5.2, () => AU.bell(4)); },
  cam(t, P) { const pr = aspect() < 1, a = (pr ? .84 : .62) + .14 * Math.sin(t * .05 - 1); lookShip(P, vic, -12.5, QD + 2.05, 4.3, -12.5 + Math.cos(a) * 80, QD + (pr ? -1.5 : 3.6), 4.3 + Math.sin(a) * 80, FV(46, 36)); }
};
SCENES.push(S_DAWN);
const S_CHART: Record<string, any> = {
  time: '06:40', loc: 'Above the two fleets', env: 'chart', set: 'sea', lay: 'dawn', trans: 6.5, textAt: 4.6,
  mix: { wind: .2, sea: .05, drone: .09, high: .012 },
  beats: [{ h: 'From above, the two fleets looked like this.', p: 'The French and Spanish ships, in red, were strung out in a line about five miles long. The British, in blue, had only twenty-seven ships against thirty-three, and were coming from the west with the wind behind them.' }],
  enter() { glyphs.ghost = 0; glyphs.dim.fill(0); },
  cam: (t, P) => chartCam(P, t)
};
SCENES.push(S_CHART);
const S3: Record<string, any> = {
  time: '08:00', loc: 'Above the two fleets', env: 'chart', set: 'sea', lay: 'plan', trans: 3,
  mix: { wind: .16, sea: .04, drone: .1, tense: .02, drum: 2.6, drumVol: .3 }, slider: true, hint: 'Drag to compare',
  beats: [
    { h: 'Warships of that time could only fire sideways.', p: 'Their cannon were set in rows along each side. So fleets normally fought in two parallel lines, side by side, firing until one gave up. Battles like that were slow and rarely destroyed anyone.' },
    { h: 'Nelson planned to sail straight into the enemy line and break it.', p: 'His ships would attack in two columns and cut the line into three. The front third would be left sailing away, and the British could surround the rest before those ships had time to turn back.' }
  ],
  enter() { planState.s = 0; this.tg = 0; this.drag = false; this.nf = 0; $('#plan').value = 0; glyphs.ghost = 1; glyphs.dim.fill(0); },
  onBeat(b) { this.tg = b; this.drag = false; },
  update(t, dt) {
    glyphs.ghost = lerp(glyphs.ghost, 1, .1);
    if (!this.drag) { planState.s = clamp(planState.s + Math.sign(this.tg - planState.s) * dt / 3.2, Math.min(planState.s, this.tg), Math.max(planState.s, this.tg)); $('#plan').value = planState.s * 1000; }
    else { const b = planState.s > .5 ? 1 : 0; if (b !== ST.beat) setBeat(b, 0, true); }
    $('#ctlA').classList.toggle('hot', planState.s <= .5); $('#ctlB').classList.toggle('hot', planState.s > .5);
    for (let a = 0; a < NA; a++) glyphs.dim[A0 + a] = lerp(glyphs.dim[A0 + a], planState.s > .7 && a <= 9 ? 1 : 0, .08);
    this.nf -= dt;
    if (this.nf < 0 && ST.k >= 1) {
      this.nf = R1(.12, .3);
      if (planState.s < .25) { const i = (Math.random() * NB) | 0, s = ships[i]; const on = Math.random() < .5; P.spawn(s.x + (on ? 60 : 110), 20, s.z + R1(-30, 30), on ? 20 : -20, 0, 0, .35, 110, 240, 6, 2.6, .8, 1, 0, 0, 1); FX.puff(s.x + 85, 20, s.z + R1(-30, 30), 150, 7, .75, .3, 0); if (Math.random() < .3) AU.cannon(.1, 1); }
      else if (planState.s > .8) { const h = ships[Math.random() < .5 ? VIC : RSOV], n = Math.random() < .5 ? 1 : -1; P.spawn(h.x - R1(0, 190), 20, h.z + n * 55, 0, 0, n * 30, .35, 110, 240, 6, 2.6, .8, 1, 0, 0, 1); FX.puff(h.x - R1(0, 190), 20, h.z + n * 80, 150, 7, .75, .3, 0); if (Math.random() < .3) AU.cannon(.12, 1); }
    }
  },
  cam: (t, P) => chartCam(P, t)
};
SCENES.push(S3);
const S_CATCH: Record<string, any> = {
  time: '11:00', loc: 'Ahead of the British line', env: 'noon', set: 'sea', lay: 'approach', arg: 0, trans: 4.5, textAt: 2.6,
  mix: { wind: .05, sea: .16, drone: .1, tense: .05, drum: 2.3, drumVol: .42, creak: .5 },
  beats: [
    { h: 'The plan had one serious danger.', p: 'Sailing head-on, the leading British ships could not point their guns at the enemy, but the enemy could fire at them. They would be shot at without being able to shoot back until they reached the line.' },
    { h: 'And that morning there was almost no wind.', p: 'The British closed in at about three miles an hour or less, the speed of someone walking. The two fleets watched each other for six hours before a shot was fired.' }
  ],
  enter() { fans.k.value = 0; },
  update(t) { fans.mesh.visible = true; fans.k.value = ease((t - 3) / 3.5); placeFans(); },
  cam(t, P) { const a = aspect() < 1; lookShip(P, vic, a ? -215 : -175, a ? 128 : 96, (a ? 46 : 84) + Math.min(t, 40) * .5, a ? 150 : 190, 0, -8, FV(54, 36)); }
};
SCENES.push(S_CATCH);
const S5: Record<string, any> = {
  time: '11:45', loc: 'Victory’s mizzen mast', env: 'flags', set: 'sea', lay: 'approach', arg: 75, auto: 80, trans: 4, custom: true, hint: 'Tap, or drag the slider',
  intro: 'Just before the fighting began, Nelson sent a message to his whole fleet. It was spelled out in flags: each group of flags stood for a number, and each number stood for a word in a code book.',
  outro: '“Duty” was not in the code book, so it had to be spelled out letter by letter. The flags that went up last meant “Engage the enemy more closely.”',
  mix: { wind: .09, sea: .14, drone: .11, tense: .03, drum: 2.1, drumVol: .4, creak: .5, high: .01 },
  words: ['England', 'expects', 'that', 'every', 'man', 'will', 'do', 'his', 'D', 'U', 'T', 'Y'],
  enter() {
    sig.cur = 0; sig.p = 0; sig.hot = 0; this.ph = 'wait'; this.w = 4.2; this.n = 0; this.code = ''; this.fin = false; this.fast = false; this.drag = false;
    const words = this.words.slice(0, 8), L = $('#line'), Sm = $('#small');
    L.classList.remove('out'); Sm.classList.remove('on'); $('#hoist').value = 0;
    if (isZh()) {
      L.innerHTML = ZH_HOIST_WORDS.slice(0, 8).map((w, i) => `<span class="w ghost" data-h="${i}">${w}</span>`).join('') + ' <span style="white-space:nowrap">' + 'DUTY'.split('').map((c, i) => `<span class="w ghost" data-h="${8 + i}">${c}</span>`).join('') + '<span class="w ghost" data-h="11">（职责）。</span></span>';
    } else {
      L.innerHTML = words.map((w, i) => `<span class="w ghost" data-h="${i}">${w} </span>`).join('') + '<span style="white-space:nowrap">' + 'duty'.split('').map((c, i) => `<span class="w ghost" data-h="${8 + i}">${c}</span>`).join('') + '<span class="w ghost" data-h="11">.</span></span>';
    }
    L.style.opacity = 0; after(1.6, () => { L.style.transition = 'opacity 1.5s'; L.style.opacity = 1; Sm.textContent = tx(this.intro); Sm.classList.add('on'); });
  },
  leave() { $('#line').style.opacity = ''; $('#line').style.transition = ''; },
  /* n hoists have been read: show their words, and fly the last one read with its number */
  setCount(n, user) {
    n = clamp(n | 0, 0, 12); if (n === this.n) return;
    const was = this.n; this.n = n; this.fast = !!user;
    document.querySelectorAll('#line [data-h]').forEach(e => e.classList.toggle('on', +(e as HTMLElement).dataset.h < n));
    if (this.fin && n < 12) { this.fin = false; const Sm = $('#small'); Sm.textContent = tx(this.intro); Sm.classList.add('on'); }
    if (n === 0) { sig.cur = 0; sig.p = .3; sig.hot = 0; this.code = ''; this.ph = 'up'; return; }
    const h = n - 1; if (sig.cur !== h) { sig.cur = h; sig.p = .55; }
    sig.hot = 1; this.code = `<b>${HCODE[h]}</b>${isZh() ? ZH_HOIST_WORDS[h] : this.words[h]}`; this.ph = 'read'; this.w = user ? .45 : .6;
    if (n > was) AU.blip(h);
  },
  advance() { if (this.n < 12) { this.setCount(this.n + 1, true); return true; } return false; },
  update(t, dt) {
    sig.hot = Math.max(0, sig.hot - dt * .8);
    if (this.ph === 'wait') { this.w -= dt; if (this.w <= 0) this.ph = 'up'; }
    else if (this.ph === 'up') { sig.p = Math.min(1, sig.p + dt / (this.fast ? .22 : .7)); if (sig.p >= 1) { this.ph = 'fly'; this.w = 0; this.fast = false; } }
    else if (this.ph === 'fly') { this.w += dt; if (sig.cur < 12 && this.n < 12 && ST.idle > 1 && this.w > (this.n ? .7 : 5)) this.setCount(this.n + 1, false); }
    else if (this.ph === 'read') { sig.p = Math.min(1, sig.p + dt / .2); this.w -= dt; if (this.w <= 0 && !this.drag) this.ph = 'down'; }
    else if (this.ph === 'down') {
      sig.p -= dt / (this.fast ? .2 : .42);
      if (sig.p <= 0) {
        sig.p = 0; sig.cur++; this.ph = 'up';
        if (sig.cur === 12) { this.fin = true; const Sm = $('#small'); Sm.classList.remove('on'); after(.7, () => { if (this.fin) { Sm.textContent = tx(this.outro); Sm.classList.add('on'); } }); ST.autoAt = ST.t + 13; this.code = tx('<b>16</b>Engage the enemy more closely'); }
      }
    }
    const el = $('#hoist'); if (!this.drag && +el.value !== this.n) el.value = this.n;
    const lb = `${this.n} / 12`, ln = $('#hoistN'); if (ln.textContent !== lb) ln.textContent = lb;
    setHint(this.n ? '' : this.hint);
  },
  cam(t, P) { lookShip(P, vic, -37 + Math.sin(t * .07) * 1.4, 25, 35, -13.6, 41.2, 1.3, FV(40, 30)); }
};
SCENES.push(S5);
const S6: Record<string, any> = {
  time: '12:00', loc: 'On board HMS Victory', env: 'fire', set: 'sea', lay: 'fire', trans: 4,
  mix: { wind: .07, sea: .14, drone: .12, tense: .1, roar: .1, drum: 1.7, drumVol: .5, creak: .6 },
  beats: [
    { h: 'At noon the French and Spanish ships opened fire.', p: 'The first shots were aimed at the other British column. Then Victory, leading her own, came within range. For about forty minutes she sailed slowly on under fire and could not fire a single gun in reply.' },
    { h: 'Cannonballs tore her sails and smashed her steering wheel.', p: 'About fifty of her crew were killed or wounded before she fired a shot. With the wheel gone, she had to be steered from below deck.' }
  ],
  enter() { this.nf = 2.2; this.gone = false; },
  onBeat(b) { if (b === 1 && !this.gone) after(.9, () => { this.gone = true; shipPt(vic, -13.4, QD + 1.1, 0, W1); FX.splinters(W1.x, W1.y, W1.z, 46, 1.25); P.spawn(W1.x, W1.y, W1.z, 0, 0, 0, .15, 3, 7, 5, 3, 1.4, 1, 0, 0, .6); shipPt(vic, -9, QD + 3, 7, W1); FX.splinters(W1.x, W1.y, W1.z, 22, 1.1); AU.crash(1); addShake(1.3); }); },
  update(t, dt) {
    this.nf -= dt;
    if (this.nf < 0 && ST.k > .6) {
      this.nf = R1(.3, .85);
      const e = ships[A0 + 10 + ((Math.random() * 8) | 0)], along = R1(-18, 18), ex = e.x - 9, ez = e.z + along, d = Math.hypot(ex - vic.x, ez - vic.z);
      FX.shot(ex, 6 + R1(-2, 3), ez, -1, R1(-.15, .15), 1.5); AU.cannon(.34, .75, d / 700);
      const tx = vic.x + R1(-30, 30), tz = vic.z + R1(-14, 14), hit = Math.random() < .42;
      [.5, .74, .9].forEach((f, j) => after(.35 + j * .32, () => { FX.splash(lerp(ex, tx, f), lerp(ez, tz, f), 1.2 + j * .3); if (j === 2) AU.splash(.12); }));
      after(1.45, () => {
        if (hit) { shipPt(vic, R1(-8, 14), R1(11, 30), R1(-2, 7), W1); FX.splinters(W1.x, W1.y, W1.z, 14, 1); AU.crash(.5); addShake(.45); }
        else AU.whizz();
      });
    }
  },
  cam(t, P) { const pr = aspect() < 1, a = (pr ? .72 : .5) + .06 * Math.sin(t * .11); lookShip(P, vic, -12.5, QD + 2.05, 4.3, -12.5 + Math.cos(a) * 80, QD + (pr ? 2 : 7.5), 4.3 + Math.sin(a) * 80, FV(52, 40)); }
};
SCENES.push(S6);
const S7: Record<string, any> = {
  time: '12:45', loc: 'Victory’s gun deck', env: 'gun', set: 'gun', lay: 'melee', trans: 3.8, veil: true, textAt: 3,
  mix: { roar: .2, drone: .1, tense: .12, sea: .03, creak: .4 },
  beats: [
    { h: 'At last Victory reached the enemy line and passed behind the French flagship.', p: 'The stern was the weakest part of a wooden warship. It was mostly windows, and a cannonball fired through it could fly the whole length of the decks inside.' },
    { h: 'As each of Victory’s guns came level with the stern, it fired.', p: 'By the French officers’ own count, that one pass knocked out twenty of their flagship’s guns and killed or wounded hundreds of her crew. Nelson’s ships had broken the line.' }
  ],
  GAP: .52,
  enter() { gd.recoil.fill(0); this.next = PORTS - 1; this.t0 = 1e9; this.haze = 0; updateGuns(); for (let i = 0; i < 26; i++) FX.puff(R1(-26, 26), GY + R1(.4, 2), R1(-6, 5), R1(2.5, 5), R1(18, 30), .55, R1(.1, .2), 0); after(2.3, () => { AU.cannon(.5, .6, 0, .3); addShake(.25); for (let i = 0; i < 6; i++) FX.dust(R1(8, 26), GY + 2.1, R1(-4, 4), 5); }); },
  onBeat(b) { if (b === 1 && this.t0 > 1e8) this.t0 = ST.t + 1; },
  fire(g) {
    const x = portX(g), d = Math.abs(x - camera.position.x), near = sat(1 - d / 34);
    flash(x, GY + 1.15, -6.3, 8, 3.5, 1.05, 1.9 + near * .9, .6);
    P.spawn(x, GY + 1.05, -6.9, 0, 0, 0, .14, 2.4, 4.6, 9, 4.4, 1.5, 1, 0, 0, 1);
    for (let i = 0; i < 6; i++) P.spawn(x + R1(-.5, .5), GY + R1(.7, 1.5), -6.6, R1(-.8, .8), R1(-.1, .5), R1(2.5, 7), R1(7, 13), .7, R1(2.4, 4.6), .78, .74, .68, 0, 0, 1.6, R1(.22, .4));
    gd.recoil[g] = 1.75; FX.dust(x + R1(-1, 1), GY + 2.1, R1(-3, 0), 6);
    AU.cannon(.5 + near * .6, .25 * (1 - near), 0, clamp((x - camera.position.x) / 30, -1, 1) * -.2 - .3); addShake(.18 + near * near * .9);
    if (g === 0) Post.u.uFlash.value = .22;
  },
  update(t, dt) {
    const tt = t - this.t0;
    gd.stern.position.set(portX(PORTS - 1) - Math.max(tt, -3) / this.GAP * 3.5, GY + 1, -17);
    if (this.next >= 0 && tt >= (PORTS - 1 - this.next) * this.GAP) this.fire(this.next--);
    if (this.next < 0 && tt > PORTS * this.GAP + 5) { for (let i = 0; i < PORTS; i++) gd.recoil[i] = Math.max(0, gd.recoil[i] - dt * .9); if (gd.recoil[0] <= 0) { this.t0 = t + 1.5; this.next = PORTS - 1; } }
    updateGuns();
    this.haze -= dt; if (this.haze < 0) { this.haze = .5; FX.puff(R1(-26, 26), GY + R1(.5, 2), R1(-6, 5), R1(2.5, 5), R1(14, 22), .55, .13, 0); }
    setLamp(camera.position.x + 4, GY + 1.75, .9, .55, .3, .11, 3.2);
  },
  cam(t, P) { const x = -30 + Math.min(t * .1, 1.4); look(P, x, GY + 1.2 + Math.sin(t * .6) * .015, -1.75, x + 30, GY + (aspect() < 1 ? -2.6 : 1.0), -4.5, FV(60, 46)); }
};
SCENES.push(S7);
const S8: Record<string, any> = {
  time: '13:00', loc: 'Above the battle', env: 'melee', set: 'sea', lay: 'melee', trans: 4.2, veil: true, textAt: 3, orbit: true, hint: 'Drag to orbit',
  mix: { roar: .24, wind: .15, drone: .1, tense: .1, sea: .06 },
  beats: [
    { h: 'Both British columns cut through, and the battle broke up into close fights.', p: 'This was exactly what Nelson wanted. At very short range the British crews, who could load and fire faster, had the advantage.' },
    { h: 'The front third of the enemy fleet was left out of the fight.', p: 'Those ships had already sailed past the gap. With so little wind it took them hours to turn around, so the British could attack the rest of the fleet two ships against one.' }
  ],
  smoke(pre) { const s = ships[A0 + 10 + ((Math.random() * 23) | 0)]; FX.puff(s.x + R1(-80, 80), R1(14, 60), s.z + R1(-80, 80), R1(60, 170), pre ? R1(8, 20) : R1(14, 22), R1(.5, .72), R1(.14, .28), R1(.5, 2)); },
  enter() { this.ns = 0; this.nf = 0; view.orbit = .16; for (let i = 0; i < Math.min(190, P.N * .16); i++) this.smoke(true); },
  update(t, dt) {
    this.ns -= dt; if (this.ns < 0) { this.ns = .09; this.smoke(); }
    this.nf -= dt; if (this.nf < 0) { this.nf = R1(.08, .3); const s = ships[A0 + 10 + ((Math.random() * 23) | 0)]; P.spawn(s.x + R1(-30, 30), 14, s.z + R1(-30, 30), 0, 0, 0, .22, 40, 100, 6, 2.8, .9, 1, 0, 0, 1); if (Math.random() < .4) flash(s.x, 30, s.z, 7, 3.4, 1.2, 110, .4); if (Math.random() < .35) AU.cannon(.2, .9, R1(0, .6)); }
  },
  cam(t, P) { const f = view.orbit, R = FV(2350, 1650), h = FV(900, 600), cx = LX + 200, cz = 120; look(P, cx + Math.sin(f) * R, h, cz + Math.cos(f) * R, cx - Math.sin(f) * 380, 0, cz - Math.cos(f) * 380, FV(50, 36)); }
};
SCENES.push(S8);
const S9: Record<string, any> = {
  time: '13:15', loc: 'In the rigging of Redoutable', env: 'close', set: 'sea', lay: 'melee', trans: 4.5, noBeatBack: true, textAt: 2.4,
  mix: { roar: .2, wind: .08, drone: .1, tense: .17, sea: .08, creak: .5 },
  beats: [
    { h: 'Victory ended up locked against a French ship called Redoutable.', p: 'The two ships were so close that their rigging tangled together. French soldiers with muskets climbed Redoutable’s masts and fired down onto Victory’s open deck.' },
    { h: 'Nelson was walking the deck in his admiral’s coat.', p: 'Four large stars were sewn on the chest, the badges of honours he had won, and they made him easy to pick out. One of the French marksmen was about fifteen metres away.' },
    { h: 'At a quarter past one, a musket ball hit Nelson in the shoulder.', p: 'It cut through his lung and broke his spine. He was carried below deck, and he knew straight away that he would not survive.' }
  ],
  enter() { this.shot = false; this.u = 0; this.pending = false; this.tp = null; this.ns = 0; this.nc = 1; nelsonG.position.copy(NELSON); nelsonG.rotation.y = 0; },
  advance() { if (ST.beat === 1) { if (!this.shot) this.pending = true; return true; } return false; },
  update(t, dt) {
    const tg = ST.beat === 0 ? .26 : 1; this.u = Math.min(tg, this.u + dt * (this.pending && !this.shot ? 1 / 1.3 : 1 / 7));
    if (this.u >= 1 && this.tp == null) this.tp = t;
    this.ns -= dt; if (this.ns < 0) { this.ns = .22; shipPt(vic, R1(-30, 30), R1(4, 30), R1(4, 24), W1); FX.puff(W1.x, W1.y, W1.z, R1(10, 24), R1(7, 12), R1(.6, .75), R1(.1, .2), R1(0, .8)); }
    if (!this.shot) {
      this.nc -= dt; if (this.nc < 0) { this.nc = R1(.5, 1.6); AU.cannon(R1(.2, .45), R1(.3, .8)); if (Math.random() < .5) { shipPt(vic, R1(-10, 25), R1(3, 7), -9, W1); flash(W1.x, W1.y, W1.z, 5, 2.4, .8, 30, .4); } }
      nelsonG.position.set(NELSON.x + Math.sin(t * .32) * 1.5, NELSON.y, NELSON.z); nelsonG.rotation.y = Math.cos(t * .32) > 0 ? 0 : Math.PI;
      if (this.pending && this.u >= 1) {
        this.shot = true; Post.u.uFlash.value = 1; AU.crack(); AU.silence(); addShake(.5);
        W1.set(.01, -.03, -1.7).applyMatrix4(camera.matrixWorld); P.spawn(W1.x, W1.y, W1.z, 0, 0, 0, .12, .6, 1.6, 9, 6, 3, 1, 0, 0, 1); FX.puff(W1.x, W1.y, W1.z, 1.6, 5, .8, .4, .2);
        elLine.classList.add('out'); elSmall.classList.remove('on');
        after(2, () => setBeat(2, 0, true));
      }
    }
  },
  cam(t, P) {
    const s = ease(this.u), u = 1 - s;
    shipPt(vic, -70, 15, 36, W1); shipPt(red, -26, 17, -8.5, W2);
    const mk = shipPt(red, MARKSMAN.x, MARKSMAN.y, MARKSMAN.z, new T.Vector3()), nel = shipPt(vic, nelsonG.position.x, QD + 1.15, nelsonG.position.z, new T.Vector3());
    const dir = nel.clone().sub(mk).normalize();
    const C = mk.clone().addScaledVector(dir, .35); C.y += .2;
    marksmanMesh.visible = s < .8; musketMesh.visible = s > .9;
    const px = u * u * W1.x + 2 * u * s * W2.x + s * s * C.x, py = u * u * W1.y + 2 * u * s * W2.y + s * s * C.y, pz = u * u * W1.z + 2 * u * s * W2.z + s * s * C.z;
    const tA = shipPt(vic, -6, 27, 9, new T.Vector3()), tB = shipPt(red, -17.6, 21, -1, new T.Vector3());
    tA.lerp(tB, smooth(0, .5, s)).lerp(nel, smooth(.42, 1, s));
    look(P, px, py, pz, tA.x, tA.y, tA.z, lerp(FV(56, 40), FV(42, 30), s) - (this.tp == null ? 0 : clamp((t - this.tp) * .5, 0, 4)));
  }
};
SCENES.push(S9);
const S10: Record<string, any> = {
  time: '16:30', loc: 'Below the waterline', env: 'orlop', set: 'orl', lay: 'dusk', veil: true, trans: 5, textAt: 3.6,
  mix: { hold: .075, drone: .04, sea: .03, creak: .35 },
  beats: [
    { h: 'Nelson was taken down to the surgeon, deep inside the ship.', p: 'The battle went on above him for three more hours. He kept asking how it was going, and how many enemy ships had surrendered.' },
    { h: 'He lived just long enough to learn that he had won.', p: 'Victory’s captain, Thomas Hardy, came down to tell him that fourteen or fifteen enemy ships had given up. Nelson died at half past four. Among his last words were “Thank God, I have done my duty.”' }
  ],
  thumps: [3, 4.2, 5.1, 6.8, 8, 10.2, 12.5, 15.5, 19.5, 24],
  enter() { this.ti = 0; orl.ang = .07; orl.vel = 0; this.nm = 0; for (let i = 0; i < 30; i++) P.spawn(R1(-3, 3.5), OY + R1(.2, 1.7), R1(-4, 2), R1(-.03, .03), R1(-.03, .01), R1(-.03, .03), R1(8, 20), .03, .06, .9, .7, .45, 0, 0, 0, .5); },
  onBeat(b) { if (b === 1) after(8, () => elClock.classList.add('stopped')); },
  update(t, dt) {
    while (this.ti < this.thumps.length && t >= this.thumps[this.ti]) { const v = 1 - this.ti / this.thumps.length; AU.thump(.22 + .5 * v); addShake(.05 + .1 * v); orl.vel += (Math.random() < .5 ? -1 : 1) * (.45 + .7 * v); FX.dust(R1(-3, 3), OY + 1.66, R1(-3.6, 0), 9); FX.dust(R1(-2, 2), OY + 1.66, R1(-3, 1), 6); this.ti++; }
    orl.vel += (-8.5 * orl.ang - .42 * orl.vel) * dt; orl.ang += orl.vel * dt; orl.lantern.rotation.z = orl.ang;
    const f = .86 + .1 * Math.sin(t * 13.7) * Math.sin(t * 7.3) + .04 * Math.sin(t * 31);
    setLamp(orl.pos.x + Math.sin(orl.ang) * .47, orl.pos.y - Math.cos(orl.ang) * .47, orl.pos.z, 2.5 * f, 1.15 * f, .33 * f, 1.5);
    this.nm -= dt; if (this.nm < 0) { this.nm = .35; P.spawn(R1(-3, 3.5), OY + R1(.4, 1.7), R1(-4, 2), R1(-.03, .03), R1(-.04, 0), R1(-.03, .03), R1(8, 16), .03, .06, .9, .7, .45, 0, 0, 0, .5); }
  },
  cam(t, P) { const x = 4.5 - Math.min(t * .03, .9); look(P, x, OY + .95 + Math.sin(t * .4) * .012, 3.3 - Math.min(t * .02, .55), -.5, OY + .8, -3.05, FV(54, 36)); }
};
SCENES.push(S10);
const S11: Record<string, any> = {
  time: '16:30', loc: 'Evening, off Cape Trafalgar', env: 'dusk', set: 'sea', lay: 'dusk', veil: true, trans: 5, textAt: 3.2,
  mix: { wind: .16, sea: .2, drone: .08, hold: .035, creak: .3 },
  beats: [
    { h: 'By evening the French and Spanish fleet had been wrecked.', p: 'Of its thirty-three ships, seventeen had been captured and one had caught fire and blown up. The British had not lost a single ship.' },
    { h: 'Both sides paid heavily in lives.', p: 'About 1,700 British sailors were killed or wounded. The French and Spanish lost about 7,000 killed or wounded, and thousands more were taken prisoner.' }
  ],
  enter() { this.ns = 0; const s = ships[ACH]; for (let i = 0; i < 26; i++) P.spawn(s.x + i * 9 + R1(-8, 8), 20 + i * 7, s.z + i * 3, 3, 4, 1, R1(10, 24), 30, R1(50, 90), .1, .09, .085, 0, 0, .1, .55); },
  update(t, dt) {
    const s = ships[ACH]; FX.fire(s.x, s.y + 7, s.z, 1); if (Math.random() < .5) FX.fire(s.x, s.y + 9, s.z, .7);
    const f = .8 + .2 * Math.sin(t * 9) * Math.sin(t * 5.3); setLamp(s.x, 18, s.z, 7 * f, 2.6 * f, .6 * f, 75);
    this.ns -= dt; if (this.ns < 0) { this.ns = .7; const h = ships[A0 + 10 + ((Math.random() * 23) | 0)]; FX.puff(h.x, 15, h.z, R1(40, 80), 16, .3, .16, 1); }
  },
  cam(t, P) { const q = 40 * (1 - Math.exp(-t / 40)); look(P, LX + 470 + q * 9, 20 + q * 5.5, 395 + q * 4.5, LX - 60, 10 + q * .6, 60, FV(52, 34)); }
};
SCENES.push(S11);
const S12: Record<string, any> = {
  time: '16:30', loc: 'That night', env: 'storm', set: 'sea', lay: 'dusk', trans: 5.5, textAt: 2.8,
  mix: { wind: .5, howl: .06, sea: .42, rain: .09, drone: .07, tense: .08, creak: 1.2 },
  beats: [{ h: 'That night a violent storm hit the damaged ships.', p: 'It blew for about a week. Most of the captured ships sank, were wrecked on the Spanish coast or had to be burned, and only four were brought home. Two weeks later the British caught four more French ships that had escaped.' }],
  enter() { this.nl = 3.6; this.lt = 0; this.ns = 0; },
  update(t, dt) {
    this.nl -= dt; if (this.nl < 0 && ST.k > .5) { this.nl = R1(2.4, 5.5); this.lt = 1; after(R1(.25, .9), () => AU.thunder(.55)); }
    this.lt = Math.max(0, this.lt - dt * 2.2); const fl = REDUCED ? this.lt * .3 : this.lt * (.55 + .45 * Math.sin(t * 47));
    U.uLightning.value = fl;
    if (fl > 0) { U.uAmb.value.x += fl * .22; U.uAmb.value.y += fl * .27; U.uAmb.value.z += fl * .36; U.uSunDir.value.set(-.25, .8, .5).normalize(); U.uSunCol.value.set(.9 * fl, 1.05 * fl, 1.4 * fl); }
    this.ns -= dt; if (this.ns < 0) { this.ns = .09; const c = camera.position; P.spawn(c.x - R1(10, 60), c.y + R1(-6, 6), c.z + R1(-40, 20), 26, R1(0, 5), 9, R1(.8, 1.6), 1.5, R1(6, 12), .7, .76, .82, 3, 4, .2, .28); }
  },
  leave() { U.uLightning.value = 0; },
  cam(t, P) { stormCam(P, Math.min(t, 30)); }
};
SCENES.push(S12);
function stormCam(P, t) { const x = LX + 318 - t * 1.1, z = -150, y = waveH(x, z, U.uTime.value) * .85 + 9; look(P, x, y, z, LX + 150, 17, -262, FV(58, 40)); _q.setFromAxisAngle(_t1.set(0, 0, 1), Math.sin(U.uTime.value * .37) * .07 * (REDUCED ? .2 : 1)); P.q.multiply(_q); }
const S13: Record<string, any> = {
  time: '16:30', loc: '', env: 'black', set: 'sea', lay: 'dusk', trans: 5, textAt: 4, last: true,
  mix: {},
  beats: [
    { h: 'Napoleon went on winning battles on land, but France never fought the British navy in a great battle again.', p: 'He never revived his plan to invade. Britain, safe behind its navy, kept fighting him for ten more years, until he was finally beaten in 1815. No one seriously tested British control of the sea for a century.' },
    { h: 'It was all decided in one afternoon, by ships moving at walking pace.', p: '' }
  ],
  enter() { this.stage = 0; this.envOwn = false; this.orbit = false; },
  leave() { this.envOwn = false; this.orbit = false; setClockLive(false); },
  update(t, dt) {
    if (this.stage === 0 && ST.beat === 1 && t - ST.beatT > 15) {
      this.stage = 2; this.t2 = t; this.envOwn = true; this.orbit = true; view.orbit = 0; this.e0 = cloneEnv(env);
      snapFrom(); lay.fn = LAY.end; P.clear(); setLamp(0, -9999, 0, 0, 0, 0, 1);
      AU.mix({ sea: .13, wind: .05, hold: .022, high: .014, creak: .3 }, 3);
      const d = new Date(), n = d.getFullYear() - 1805 - ((d.getMonth() < 9 || (d.getMonth() === 9 && d.getDate() < 21)) ? 1 : 0);
      after(3.5, () => { setClockLive(true); setLoc('Now'); AU.bell(((d.getHours() % 4) * 2 + (d.getMinutes() >= 30 ? 1 : 0)) || 8); });
      after(7.5, () => { elSmall.textContent = txEpilogue(n); elSmall.classList.add('on'); });
    }
    if (this.stage === 2) lerpEnv(this.e0, ENV.night, ease((t - this.t2) / 8), env);
  },
  cam(t, P) {
    if (this.stage < 2) return stormCam(P, 30);
    const a = 2.62 + (t - this.t2) * .012 + view.orbit, R = FV(118, 100);
    look(P, Math.cos(a) * R, 11 + Math.sin(t * .1) * 1.5, Math.sin(a) * R, -4, FV(27, 21), 0, FV(54, 36));
  }
};
SCENES.push(S13);
const IX = sc => SCENES.indexOf(sc);

export { IX, S11, S13, S3, S5, S6, S8, S9, SCENES, S_CATCH, S_CHART, S_DAWN, S_MAP };
