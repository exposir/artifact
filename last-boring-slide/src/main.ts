/**
 * [INPUT]: 依赖 engine/bootstrap、engine/deck、audio/engine、transitions 与 scenes/01..13 模块，以及 styles.css。
 * [OUTPUT]: 无导出；启动 WebGL2 演示引擎并挂载 UI 与全部 13 个场景和 10 种转场。
 * [POS]: last-boring-slide 应用唯一入口，由 index.html 直接加载。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */
import "./styles.css";
import { bootstrap } from "./engine/bootstrap";
import { createDeck } from "./engine/deck";
import { makeAudio } from "./audio/engine";
import { fade } from "./transitions/fade";
import {
  portalIn,
  portalOut,
  fold,
  wash,
  flaps,
  slam,
  daybreak,
  line,
  tear,
} from "./transitions/index";
import { sceneOffice } from "./scenes/01-office";
import { sceneTower } from "./scenes/02-tower";
import { sceneBoat } from "./scenes/03-boat";
import { sceneLoop } from "./scenes/04-loop";
import { sceneSwarm } from "./scenes/05-swarm";
import { sceneDominoes } from "./scenes/06-dominoes";
import { sceneCalendar } from "./scenes/07-calendar";
import { sceneLamp } from "./scenes/08-lamp";
import { sceneSelectAll } from "./scenes/09-selectall";
import { sceneAim } from "./scenes/10-aim";
import { sceneFutures } from "./scenes/11-futures";
import { scenePile } from "./scenes/12-pile";
import { sceneQuestions } from "./scenes/13-questions";

bootstrap({
  createDeck,
  scenes: [
    sceneOffice,
    sceneTower,
    sceneBoat,
    sceneLoop,
    sceneSwarm,
    sceneDominoes,
    sceneCalendar,
    sceneLamp,
    sceneSelectAll,
    sceneAim,
    sceneFutures,
    scenePile,
    sceneQuestions,
  ],
  transitions: {
    fade,
    "portal-in": portalIn,
    "portal-out": portalOut,
    fold,
    wash,
    flaps,
    slam,
    daybreak,
    line,
    tear,
  },
  makeAudio,
  headless: new URLSearchParams(location.search).has("headless"),
});
