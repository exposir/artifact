/**
 * [INPUT]: 依赖 core/types 的 ShipState 与 ShipTargetPose，依赖 core/math 的 lerp、smoothstep。
 * [OUTPUT]: 提供 FLEET_LAYOUTS 六套按舰种（宝船/战座船/马船/粮船）编排的大明水师阵法。
 * [POS]: film/ 舰队战术阵法单源，由 controller 逐帧驱动 62 艘明代战舰空间列阵。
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

/** Local slot index within each ship class: treasure=0, horse=1..18, supply=19..36, warship=37..61 */
function classRank(ship: ShipState): number {
  if (ship.cls === "treasure") return 0;
  if (ship.cls === "horse") return ship.index - 1;
  if (ship.cls === "supply") return ship.index - 19;
  return ship.index - 37;
}

/** 龙门出港阵：九桅旗舰居中破浪，前锋战座船八字开道，马船护两翼，粮船殿后 */
const harborStart: FleetLayout = (ship, t, _arg, out) => {
  const r = classRank(ship);
  const drift = Math.sin(t * 0.25 + ship.seed * 9) * 0.6;
  if (ship.cls === "treasure") {
    out.x = drift * 0.3;
    out.z = 36;
    out.heading = 0;
    out.sailFill = 0.85;
    out.lantern = 0.8;
    out.vis = 1;
    return;
  }
  if (ship.cls === "warship") {
    const side = r % 2 === 0 ? -1 : 1;
    const rank = Math.floor(r / 2);
    out.x = side * (26 + rank * 14) + drift;
    out.z = 74 - rank * 15;
    out.heading = -side * 0.06;
    out.sailFill = 0.78;
    out.lantern = 0.65;
    out.vis = 1;
    return;
  }
  if (ship.cls === "horse") {
    const side = r % 2 === 0 ? -1 : 1;
    const rank = Math.floor(r / 2);
    out.x = side * (36 + rank * 16) + drift;
    out.z = 20 - rank * 22;
    out.heading = -side * 0.03;
    out.sailFill = 0.82;
    out.lantern = 0.72;
    out.vis = 1;
    return;
  }
  // supply rear column
  const col = r % 3;
  const row = Math.floor(r / 3);
  out.x = (col - 1) * 28 + drift;
  out.z = -38 - row * 26;
  out.heading = 0.01;
  out.sailFill = 0.72;
  out.lantern = 0.6;
  out.vis = 1;
};

/** 大明五军飞雁巨阵：中军旗舰坐镇阵眼、前锋战座船锐利楔阵、两翼马船飞雁展开、后卫粮船弧形护辎 */
const grandColumn: FleetLayout = (ship, t, _arg, out) => {
  const r = classRank(ship);
  const sway = Math.sin(t * 0.22 + ship.seed * 11) * 0.8;
  if (ship.cls === "treasure") {
    out.x = sway * 0.2;
    out.z = 42;
    out.heading = 0;
    out.sailFill = 1.0;
    out.lantern = 0.75;
    out.vis = 1;
    return;
  }
  if (ship.cls === "warship") {
    // Sharp V-wedge vanguard slicing ahead of the flagship
    if (r === 0) {
      out.x = sway * 0.3;
      out.z = 114;
      out.heading = 0;
    } else {
      const k = r - 1;
      const side = k % 2 === 0 ? -1 : 1;
      const tier = Math.floor(k / 2);
      out.x = side * (16 + tier * 15) + sway;
      out.z = 98 - tier * 14;
      out.heading = -side * 0.05;
    }
    out.sailFill = 0.92;
    out.lantern = 0.55;
    out.vis = 1;
    return;
  }
  if (ship.cls === "horse") {
    // Swept-back Flying Goose twin wings (左翼/右翼雁行)
    const side = r % 2 === 0 ? -1 : 1;
    const rank = Math.floor(r / 2);
    out.x = side * (44 + rank * 22) + sway;
    out.z = 34 - rank * 20;
    out.heading = -side * 0.04;
    out.sailFill = 0.95;
    out.lantern = 0.65;
    out.vis = 1;
    return;
  }
  // Rear crescent supply arc (后卫弧形护辎阵)
  const arcT = (r / 17) * 2 - 1;
  const angle = arcT * 1.05;
  const rad = 115 + (r % 2) * 28;
  out.x = Math.sin(angle) * rad + sway;
  out.z = 22 - Math.cos(angle) * rad;
  out.heading = -arcT * 0.08;
  out.sailFill = 0.86;
  out.lantern = 0.6;
  out.vis = 1;
};

/** 交互阵法对比：0=单舟散列远航 -> 1=大明六十二艘五军飞雁巨阵展开 */
const formationMorph: FleetLayout = (ship, t, arg, out) => {
  const k = smoothstep(0, 1, arg);
  const target: ShipTargetPose = { x: 0, z: 0, heading: 0, sailFill: 1, lantern: 0.5, vis: 1 };
  grandColumn(ship, t, arg, target);

  // Sparse single-column western/ordinary convoy when slider = 0
  const soloX = (ship.index % 3 - 1) * 18;
  const soloZ = 30 - ship.index * 16;
  const isHero = ship.index === 0;
  out.x = lerp(isHero ? 0 : soloX, target.x, k);
  out.z = lerp(isHero ? 36 : soloZ, target.z, k);
  out.heading = lerp(0.08, target.heading, k);
  out.sailFill = lerp(0.65, target.sailFill, k);
  out.lantern = lerp(0.4, target.lantern, k);
  out.vis = isHero ? 1 : smoothstep(0.04 + (ship.index % 8) * 0.04, 0.45 + (ship.index % 8) * 0.05, k);
};

/** 印度洋季风暴雨：疏朗抗风错落纵阵，破浪斜切涌浪 */
const monsoonLine: FleetLayout = (ship, t, _arg, out) => {
  const r = classRank(ship);
  const heaveX = Math.sin(t * 0.72 + ship.seed * 13) * 1.4;
  if (ship.cls === "treasure") {
    out.x = heaveX * 0.4;
    out.z = 36;
    out.heading = -0.28;
    out.sailFill = 0.52;
    out.lantern = 0.95;
    out.vis = 1;
    return;
  }
  const col = (ship.index % 4) - 1.5;
  const row = Math.floor(ship.index / 4);
  out.x = col * 32 + row * 7.5 + heaveX;
  out.z = 68 - row * 28 + (r % 2) * 6;
  out.heading = -0.32 + Math.cos(ship.seed * 8) * 0.06;
  out.sailFill = 0.46;
  out.lantern = 0.85;
  out.vis = 1;
};

/** 满剌加 / 古里泊港：优雅偃月港湾锚阵，船首迎潮、宫灯连成水上金廊 */
const portAnchor: FleetLayout = (ship, t, _arg, out) => {
  const breath = Math.sin(t * 0.16 + ship.seed * 6) * 0.45;
  if (ship.cls === "treasure") {
    out.x = 0;
    out.z = 38;
    out.heading = 0.15;
    out.sailFill = 0.28;
    out.lantern = 1.0;
    out.vis = 1;
    return;
  }
  const idx = ship.index - 1;
  const ring = Math.floor(idx / 24);
  const local = idx % 24;
  const countInRing = ring === 0 ? 24 : ring === 1 ? 24 : 13;
  const u = (local / Math.max(1, countInRing - 1)) * 2 - 1;
  const angle = u * 1.18;
  const radius = 92 + ring * 36;
  out.x = Math.sin(angle) * (radius + breath) + 34;
  out.z = 92 - Math.cos(angle) * (radius + breath);
  out.heading = angle * 0.75;
  out.sailFill = 0.25;
  out.lantern = 0.92;
  out.vis = 1;
};

/** 沧海孤舟：唯余九桅旗舰静航于星海之间 */
const loneHorizon: FleetLayout = (ship, t, _arg, out) => {
  const lead = ship.index === 0;
  out.x = lead ? Math.sin(t * 0.1) * 0.4 : 0;
  out.z = lead ? 12 : -260;
  out.heading = 0.08;
  out.sailFill = lead ? 0.72 : 0;
  out.lantern = lead ? 0.92 : 0;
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
