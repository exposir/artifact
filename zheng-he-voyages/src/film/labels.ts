/**
 * [INPUT]: 依赖 core/types 的 WorldLabelDef 与 FilmContext，读取 world 的海图投影与舰队锚点。
 * [OUTPUT]: 提供 WORLD_LABELS 二十组历史亚非港城地标、大明五军阵法标注与牵星板标注。
 * [POS]: film/ 的世界标注单源，由 controller 投影到屏幕后交给 hud 呈现。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */
import type { FilmContext, WorldLabelDef } from "../core/types";

const isMapAct = (ctx: FilmContext): boolean => ctx.state.sceneIndex === 0 || ctx.state.sceneIndex === 10;

export const WORLD_LABELS: WorldLabelDef[] = [
  // === 亚非七下西洋历史港城地标（海图幕全景呈现） ===
  {
    id: "nanjing",
    html: "<b>南京</b><span>龙江船厂 · 造宝船</span>",
    htmlEn: "<b>Nanjing</b><span>Longjiang Shipyards</span>",
    cls: "port home",
    ax: 0,
    ay: -18,
    anchor: (out, ctx) => { ctx.world.mapPoint(118.8, 32.1, out); return isMapAct(ctx); },
  },
  {
    id: "liujiagang",
    html: "<b>太仓 · 刘家港</b><span>七下西洋起锚地</span>",
    htmlEn: "<b>Taicang · Liujiagang</b><span>Grand Departure</span>",
    cls: "port home",
    ax: 20,
    ay: 8,
    anchor: (out, ctx) => { ctx.world.mapPoint(121.15, 31.45, out); return isMapAct(ctx) || ctx.state.sceneIndex === 1; },
  },
  {
    id: "changle",
    html: "<b>长乐 · 太平港</b><span>候风出海</span>",
    htmlEn: "<b>Changle</b><span>Monsoon Staging</span>",
    cls: "port",
    ax: 18,
    ay: 4,
    anchor: (out, ctx) => { ctx.world.mapPoint(119.52, 25.96, out); return isMapAct(ctx); },
  },
  {
    id: "champa",
    html: "<b>占城</b><span>首站停泊</span>",
    htmlEn: "<b>Champa</b><span>First Landfall</span>",
    cls: "port",
    ax: -14,
    ay: 6,
    anchor: (out, ctx) => { ctx.world.mapPoint(109.23, 13.78, out); return isMapAct(ctx); },
  },
  {
    id: "java",
    html: "<b>爪哇</b><span>满者伯夷</span>",
    htmlEn: "<b>Java</b><span>Majapahit</span>",
    cls: "port",
    ax: 10,
    ay: 16,
    anchor: (out, ctx) => { ctx.world.mapPoint(112.05, -7.2, out); return isMapAct(ctx); },
  },
  {
    id: "malacca",
    html: "<b>满剌加</b><span>官厂总枢纽</span>",
    htmlEn: "<b>Malacca</b><span>Grand Depot</span>",
    cls: "port home",
    ax: -18,
    ay: -10,
    anchor: (out, ctx) => { ctx.world.mapPoint(102.25, 2.2, out); return isMapAct(ctx) || ctx.state.sceneIndex === 5; },
  },
  {
    id: "sumatra",
    html: "<b>苏门答腊</b><span>过洋补给</span>",
    htmlEn: "<b>Sumatra</b><span>Provisioning</span>",
    cls: "port",
    ax: -24,
    ay: 10,
    anchor: (out, ctx) => { ctx.world.mapPoint(97.2, 4.9, out); return isMapAct(ctx); },
  },
  {
    id: "ceylon",
    html: "<b>锡兰山</b><span>印度洋门户</span>",
    htmlEn: "<b>Ceylon</b><span>Gateway to the West</span>",
    cls: "port",
    ax: 18,
    ay: 10,
    anchor: (out, ctx) => { ctx.world.mapPoint(80.7, 7.6, out); return isMapAct(ctx); },
  },
  {
    id: "calicut",
    html: "<b>古里</b><span>西洋大都会</span>",
    htmlEn: "<b>Calicut</b><span>Great Western Port</span>",
    cls: "port home",
    ax: -20,
    ay: 4,
    anchor: (out, ctx) => { ctx.world.mapPoint(75.78, 11.25, out); return isMapAct(ctx) || ctx.state.sceneIndex === 7; },
  },
  {
    id: "hormuz",
    html: "<b>忽鲁谟斯</b><span>波斯湾明珠</span>",
    htmlEn: "<b>Hormuz</b><span>Persian Gulf</span>",
    cls: "port home",
    ax: 0,
    ay: -18,
    anchor: (out, ctx) => { ctx.world.mapPoint(56.45, 27.1, out); return isMapAct(ctx); },
  },
  {
    id: "aden",
    html: "<b>阿丹</b><span>红海咽喉</span>",
    htmlEn: "<b>Aden</b><span>Red Sea Strait</span>",
    cls: "port",
    ax: 14,
    ay: -10,
    anchor: (out, ctx) => { ctx.world.mapPoint(45.03, 12.78, out); return isMapAct(ctx); },
  },
  {
    id: "mogadishu",
    html: "<b>木骨都束</b><span>东非城邦</span>",
    htmlEn: "<b>Mogadishu</b><span>East Africa</span>",
    cls: "port far",
    ax: 18,
    ay: 0,
    anchor: (out, ctx) => { ctx.world.mapPoint(45.34, 2.04, out); return isMapAct(ctx); },
  },
  {
    id: "malindi",
    html: "<b>麻林地</b><span>万里极西 · 麒麟献瑞</span>",
    htmlEn: "<b>Malindi</b><span>East Africa · Qilin</span>",
    cls: "port far",
    ax: 18,
    ay: 10,
    anchor: (out, ctx) => { ctx.world.mapPoint(40.12, -3.22, out); return isMapAct(ctx) || ctx.state.sceneIndex === 9; },
  },

  // === 大明五军阵法实时标注（第 3 幕阵型展开可见） ===
  {
    id: "formation-vanguard",
    html: "<b>前锋 · 战座船锋矢阵</b><span>25 艘锐舰破浪开道</span>",
    htmlEn: "<b>Vanguard Wedge</b><span>25 Warships</span>",
    cls: "ship",
    ax: 0,
    ay: -26,
    anchor: (out, ctx) => {
      out.set(0, 14, 108);
      return ctx.state.sceneIndex === 2 && ctx.state.sliderVal > 0.35;
    },
  },
  {
    id: "formation-center",
    html: "<b>中军 · 九桅宝船旗舰</b><span>长四十四丈 · 郑和坐镇</span>",
    htmlEn: "<b>Center Flagship</b><span>Nine-Masted Treasure Ship</span>",
    cls: "ship",
    ax: 0,
    ay: -44,
    anchor: (out, ctx) => {
      ctx.world.shipPoint(ctx.world.flagship, 0, 26, 0, out);
      return ctx.state.sceneIndex === 2 || ctx.state.sceneIndex === 3 || ctx.state.sceneIndex === 6;
    },
  },
  {
    id: "formation-left-wing",
    html: "<b>左翼 · 六桅马船</b><span>雁行翼展护卫</span>",
    htmlEn: "<b>Port Wing</b><span>Horse Ships</span>",
    cls: "ship",
    ax: -24,
    ay: -20,
    anchor: (out, ctx) => {
      out.set(-105, 16, -24);
      return ctx.state.sceneIndex === 2 && ctx.state.sliderVal > 0.5;
    },
  },
  {
    id: "formation-right-wing",
    html: "<b>右翼 · 六桅马船</b><span>雁行翼展护卫</span>",
    htmlEn: "<b>Starboard Wing</b><span>Horse Ships</span>",
    cls: "ship",
    ax: 24,
    ay: -20,
    anchor: (out, ctx) => {
      out.set(105, 16, -24);
      return ctx.state.sceneIndex === 2 && ctx.state.sliderVal > 0.5;
    },
  },
  {
    id: "formation-rear",
    html: "<b>后卫 · 五桅粮船</b><span>18 艘弧阵护辎</span>",
    htmlEn: "<b>Rear Supply Arc</b><span>18 Grain & Water Ships</span>",
    cls: "ship",
    ax: 0,
    ay: -22,
    anchor: (out, ctx) => {
      out.set(0, 14, -98);
      return ctx.state.sceneIndex === 2 && ctx.state.sliderVal > 0.55;
    },
  },

  // === 牵星板交互标注 ===
  {
    id: "starboard",
    html: "<b>牵星板</b><span>卡海平线测北辰星高</span>",
    htmlEn: "<b>Qianxingban</b><span>Sighting Polaris altitude</span>",
    cls: "instrument",
    ax: 24,
    ay: -16,
    anchor: (out, ctx) => {
      out.copy(ctx.world.astrolabeGroup.position);
      out.y += 4.2;
      return ctx.state.sceneIndex === 4;
    },
  },
];
