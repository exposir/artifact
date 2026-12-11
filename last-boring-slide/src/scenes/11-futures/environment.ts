/**
 * [INPUT]: 依赖 engine/math 的 ze 与同目录三个环境搭建模块。
 * [OUTPUT]: 提供 Db 世界编排器，按固定顺序调用地表、聚落、道路、细节和生活元素构建。
 * [POS]: 11-futures 的世界总装入口；统一持有随机数与分区构建器。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */
import { ze } from "../../engine/math";
import type { GfxContext } from "../../engine/types";
import type * as THREE from "three";
import { buildLandscape, buildSettlement, buildRoads } from "./environmentLand";
import { buildBanners, buildTerraces, buildGrass, buildCrops } from "./environmentDetail";
import { buildPeople, buildProps, buildLife } from "./environmentLife";
import type { WorldParts } from "./environmentCommon";

export function Db(i: GfxContext, t: THREE.Scene, _e: unknown): WorldParts {
  const n = ze(41);
  const o: WorldParts = {};
  buildLandscape(i, t, n, o);
  buildSettlement(i, t, n, o);
  buildRoads(i, t, n, o);
  buildBanners(i, t, n, o);
  buildTerraces(i, t, n, o);
  buildGrass(i, t, n, o);
  buildCrops(i, t, n, o);
  buildPeople(i, t, n, o);
  buildProps(i, t, n, o);
  buildLife(i, t, n, o);
  return o;
}
