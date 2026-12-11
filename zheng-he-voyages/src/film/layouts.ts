/**
 * [INPUT]: 依赖 core/types 的 ShipState 与 ShipTargetPose，依赖 core/math 的 lerp、smoothstep。
 * [OUTPUT]: 提供 FLEET_LAYOUTS 六套大明舰队阵型目标函数。
 * [POS]: film/ 的舰队空间编排单源，供 controller 逐帧写入船位、航向、帆力、灯火与可见度。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */
import type { ShipState, ShipTargetPose } from "../core/types";
import { lerp, smoothstep } from "../core/math";

export type FleetLayout = (
  ship: ShipState,
  t: number,
  arg: number,
  out: ShipTargetPose,
) => void;

const grid = (index: number, columns: number): [number, number] => {
  return [index % columns, Math.floor(index / columns)];
};

const harborStart: FleetLayout = (ship, _t, _arg, out) => {
  const [col, row] = grid(ship.index, 5);
  const spread = smoothstep(0, 10, ship.index);
  out.x = (col - 2) * 15 + Math.sin(ship.seed * 17) * 0.8;
  out.z = 58 - row * 13 + Math.cos(ship.seed * 31) * 0.5;
  out.heading = -0.06 + Math.sin(ship.seed * 7) * 0.018;
  out.sailFill = 0.1 + spread * 0.08;
  out.lantern = 0.16 + (ship.index % 4) * 0.025;
  out.vis = 1;
};

const grandColumn: FleetLayout = (ship, t, _arg, out) => {
  const [col, row] = grid(ship.index, 5);
  const swell = Math.sin(t * 0.28 + ship.seed * 11) * 0.38;
  out.x = (col - 2) * 18 + swell;
  out.z = 72 - row * 23;
  out.heading = 0.025 + Math.sin(ship.seed * 5.3) * 0.016;
  out.sailFill = 0.62 + Math.sin(ship.seed * 23) * 0.11;
  out.lantern = 0.22;
  out.vis = 1;
};

const formationMorph: FleetLayout = (ship, t, arg, out) => {
  const k = smoothstep(0, 1, arg);
  const [col, row] = grid(ship.index, 5);
  const fleetX = (col - 2) * 20;
  const fleetZ = 68 - row * 22;
  const solo = ship.index === 0 ? 1 : 0;
  out.x = lerp(0, fleetX, k) + Math.sin(t * 0.22 + ship.seed * 9) * 0.24 * k;
  out.z = lerp(12, fleetZ, k);
  out.heading = lerp(0.12, 0.018, k);
  out.sailFill = lerp(0.48, 0.7, k);
  out.lantern = lerp(0.18, 0.28, k);
  out.vis = solo > 0 ? 1 : smoothstep(0.08, 0.58, k);
};

const monsoonLine: FleetLayout = (ship, t, _arg, out) => {
  const [col, row] = grid(ship.index, 4);
  const roll = Math.sin(t * 0.84 + ship.seed * 15);
  out.x = (col - 1.5) * 12.5 + row * 4.2 + roll * 0.55;
  out.z = 54 - row * 16.5;
  out.heading = -0.34 + Math.cos(ship.seed * 8) * 0.035;
  out.sailFill = 0.34 + (row % 3) * 0.035;
  out.lantern = 0.34 + (ship.index % 5) * 0.018;
  out.vis = 1;
};

const portAnchor: FleetLayout = (ship, t, _arg, out) => {
  const rank = Math.floor(ship.index / 31);
  const local = ship.index % 31;
  const angle = -1.06 + (local / 30) * 2.12;
  const radius = 46 + rank * 17;
  const breath = Math.sin(t * 0.16 + ship.seed * 6) * 0.35;
  out.x = Math.sin(angle) * (radius + breath);
  out.z = Math.cos(angle) * (radius + breath) - 6;
  out.heading = Math.PI - angle;
  out.sailFill = 0.18 + rank * 0.04;
  out.lantern = 0.48 + (local % 6) * 0.04;
  out.vis = 1;
};

const loneHorizon: FleetLayout = (ship, t, _arg, out) => {
  const lead = ship.index === 0;
  out.x = lead ? Math.sin(t * 0.12) * 0.3 : 0;
  out.z = lead ? 18 : -120;
  out.heading = -0.04;
  out.sailFill = lead ? 0.58 : 0;
  out.lantern = lead ? 0.2 : 0;
  out.vis = lead ? 1 : 0;
};

export const FLEET_LAYOUTS: Record<string, FleetLayout> = {
  harborStart,
  grandColumn,
  formationMorph,
  monsoonLine,
  portAnchor,
  loneHorizon,
};
