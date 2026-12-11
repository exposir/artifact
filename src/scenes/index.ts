import type { SceneDef } from "../engine/types";
import { sceneOffice } from "./01-office";
import { sceneTower } from "./02-tower";
import { sceneBoat } from "./03-boat";
import { sceneLoop } from "./04-loop";
import { sceneSwarm } from "./05-swarm";
import { sceneDominoes } from "./06-dominoes";
import { sceneCalendar } from "./07-calendar";
import { sceneLamp } from "./08-lamp";
import { sceneSelectAll } from "./09-selectall";
import { sceneAim } from "./10-aim";
import { sceneFutures } from "./11-futures";
import { scenePile } from "./12-pile";
import { sceneQuestions } from "./13-questions";

export const scenes: SceneDef[] = [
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
  sceneQuestions
];
