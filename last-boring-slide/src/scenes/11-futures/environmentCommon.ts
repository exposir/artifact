/**
 * [INPUT]: 依赖 three 的几何类型。
 * [OUTPUT]: 提供 Ur 坐标、O0 植被光照片段、世界顶点语句与 WorldParts 契约。
 * [POS]: 11-futures 的环境构建公共边界。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */
import type * as THREE from "three";

export type Rng = () => number;
export interface WorldParts {
  land?: THREE.Mesh;
  landLo?: THREE.Mesh;
  trees?: THREE.Object3D[];
  houses?: any[];
  people?: (time: number) => void;
  glass?: THREE.Mesh;
  grass?: THREE.Mesh;
  stones?: number;
  sea?: number;
  coll?: number;
  slabCount?: number;
  [name: string]: any;
}
export const WORLD_POSITION = "gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);";
export const Ur = { x: 7.4, z: -42 };
export const O0 =
  "vec3 foliage(vec3 alb,vec3 N,vec3 W,float sh,float ao){ vec3 V=normalize(uCamP-W); float nl=dot(N,uSunL); float wrap=pow(sat(nl*.6+.4),1.6); float tr=pow(sat(dot(-V,normalize(uSunL+uSunV*.6))*.5+.5),4.); vec3 c=alb*(sunC()*(wrap*1.05*sh)+ambient(N)*ao); c+=alb*vec3(1.12,1.05,.52)*sunC()*tr*.50*sh*(.4+.6*ao); return c; }";
