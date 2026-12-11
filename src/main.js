import "./styles.css";
import { C3 as bootstrap } from "./engine/bootstrap.js";
import { A3 as createDeck } from "./engine/deck.js";
import { G3 as makeAudio } from "./audio/engine.js";
import { P3 as fade } from "./transitions/fade.js";
import {
  Xb as portalIn,
  Yb as portalOut,
  $b as fold,
  Zb as wash,
  tw as flaps,
  iw as slam,
  sw as daybreak,
  aw as line,
  lw as tear,
} from "./transitions/index.js";
import { $3 as sceneOffice } from "./scenes/01-office.js";
import { My as sceneTower } from "./scenes/02-tower.js";
import { Ky as sceneBoat } from "./scenes/03-boat.js";
import { n5 as sceneLoop } from "./scenes/04-loop.js";
import { g5 as sceneSwarm } from "./scenes/05-swarm.js";
import { X5 as sceneDominoes } from "./scenes/06-dominoes.js";
import { ib as sceneCalendar } from "./scenes/07-calendar.js";
import { lb as sceneLamp } from "./scenes/08-lamp.js";
import { yb as sceneSelectAll } from "./scenes/09-selectall.js";
import { Pb as sceneAim } from "./scenes/10-aim.js";
import { Bb as sceneFutures } from "./scenes/11-futures.js";
import { Gb as scenePile } from "./scenes/12-pile.js";
import { qb as sceneQuestions } from "./scenes/13-questions.js";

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
