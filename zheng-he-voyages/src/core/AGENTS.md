module: core/
level: L2
parent: ../../AGENTS.md
members:
  types.ts: 跨模块契约单源；定义 EnvPreset、ShipState、RenderSystem、ParticleEmitter 与 FilmContext。
  math.ts: 纯数学与海浪单源；提供 WAVES、waveHeight 与缓动随机函数。
  oceanSky.ts: 大气天空球与极坐标大洋；消费 WAVES，输出 OceanSky 与逐帧环境同步。
  particles.ts: 3072 粒 GPU compute 发射器；输出海雾、宫灯、雨丝、星尘、浪花与集中爆发。
  runtime.ts: WebGPU 渲染总装；输出 RenderSystem、灯光、PostProcessing 与海天粒子同步。
[PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
