/**
 * [INPUT]: 依赖 ./sfx-a 的 SrA 与 ./sfx-b 的 SrB。
 * [OUTPUT]: Sr：完整 SFX 参数表。
 * [POS]: audio 的 SFX 目录装配点；k3 与 voices 从这里读取声音元数据和生成器。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */

import { SrA } from "./sfx-a";
import { SrB } from "./sfx-b";
import type { SfxDef } from "./sfx-a";

export var Sr: Record<string, SfxDef> = { ...SrA, ...SrB };
