/**
 * [INPUT]: 依赖 core/types 的 WorldLabelDef 与 FilmContext，读取 world 的海图、船体与牵星板锚点。
 * [OUTPUT]: 提供 WORLD_LABELS 九组海图港口、旗舰与牵星板双语标注。
 * [POS]: film/ 的世界标注单源，由 controller 投影到屏幕后交给 hud 呈现。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */
import type { FilmContext, WorldLabelDef } from "../core/types";

export const WORLD_LABELS: WorldLabelDef[] = [
  {
    id: "nanjing",
    html: "<b>南京</b><span>龙江船厂</span>",
    htmlEn: "<b>Nanjing</b><span>Longjiang Yards</span>",
    cls: "port home",
    ax: 0,
    ay: -18,
    anchor: (out, ctx: FilmContext) => {
      ctx.world.mapPoint(118.8, 32.1, out);
      return ctx.state.sceneIndex === 0 || ctx.state.sceneIndex >= 10;
    },
  },
  {
    id: "liujiagang",
    html: "<b>刘家港</b><span>启航</span>",
    htmlEn: "<b>Liujiagang</b><span>Departure</span>",
    cls: "port",
    ax: 18,
    ay: 8,
    anchor: (out, ctx: FilmContext) => {
      ctx.world.mapPoint(121.1, 31.4, out);
      return ctx.state.sceneIndex <= 2 || ctx.state.sceneIndex >= 10;
    },
  },
  {
    id: "malacca",
    html: "<b>满剌加</b><span>官厂</span>",
    htmlEn: "<b>Malacca</b><span>Depot</span>",
    cls: "port",
    ax: 20,
    ay: 4,
    anchor: (out, ctx: FilmContext) => {
      ctx.world.mapPoint(102.25, 2.2, out);
      return ctx.state.sceneIndex >= 5;
    },
  },
  {
    id: "ceylon",
    html: "<b>锡兰山</b><span>佛牙</span>",
    htmlEn: "<b>Ceylon</b><span>Sacred Tooth</span>",
    cls: "port",
    ax: -20,
    ay: 2,
    anchor: (out, ctx: FilmContext) => {
      ctx.world.mapPoint(80.7, 7.9, out);
      return ctx.state.sceneIndex >= 6;
    },
  },
  {
    id: "calicut",
    html: "<b>古里</b><span>贸易</span>",
    htmlEn: "<b>Calicut</b><span>Trade</span>",
    cls: "port",
    ax: 18,
    ay: 6,
    anchor: (out, ctx: FilmContext) => {
      ctx.world.mapPoint(75.8, 11.25, out);
      return ctx.state.sceneIndex >= 7;
    },
  },
  {
    id: "hormuz",
    html: "<b>忽鲁谟斯</b><span>香料</span>",
    htmlEn: "<b>Hormuz</b><span>Spice</span>",
    cls: "port",
    ax: -12,
    ay: -20,
    anchor: (out, ctx: FilmContext) => {
      ctx.world.mapPoint(56.3, 27.1, out);
      return ctx.state.sceneIndex >= 8;
    },
  },
  {
    id: "malindi",
    html: "<b>麻林地</b><span>麒麟</span>",
    htmlEn: "<b>Malindi</b><span>Qilin</span>",
    cls: "port far",
    ax: -18,
    ay: -16,
    anchor: (out, ctx: FilmContext) => {
      ctx.world.mapPoint(40.1, -3.2, out);
      return ctx.state.sceneIndex >= 9;
    },
  },
  {
    id: "flagship",
    html: "<b>九桅宝船</b><span>郑和旗舰</span>",
    htmlEn: "<b>Nine-Masted Treasure Ship</b><span>Zheng He's flagship</span>",
    cls: "ship",
    ax: 0,
    ay: -46,
    anchor: (out, ctx: FilmContext) => {
      ctx.world.shipPoint(ctx.world.flagship, 0, 15, 0, out);
      const index = ctx.state.sceneIndex;
      return index === 3 || index === 6 || index === 8;
    },
  },
  {
    id: "starboard",
    html: "<b>牵星板</b><span>北辰高度</span>",
    htmlEn: "<b>Star Board</b><span>North Star altitude</span>",
    cls: "instrument",
    ax: 28,
    ay: -18,
    anchor: (out, ctx: FilmContext) => {
      out.copy(ctx.world.astrolabeGroup.position);
      out.y += 7;
      return ctx.state.sceneIndex === 4;
    },
  },
];
