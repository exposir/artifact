module: audio/
level: L2
parent: ../../AGENTS.md
members:
  beds-extra.ts: 后半段场景 bed 控制器与 bed 工厂，继承 qi 并导出 Q1、tv、ev、nv、iv、ov、sv、av、fA、O3
  beds.ts: bed 基础数据与前半段场景控制器，导出 H3、rA、lA、cA、B3、uA、qi、Y1、K1、j1、i0、bs、$1、Z1、J1
  cache.ts: AudioBuffer 渐进生成与缓存调度器，导出 D3
  catalog.ts: 完整声音缓存目录工厂，导出 k3
  dsp.ts: 确定性合成底层，导出数学、随机、滤波、FFT、噪声与归一化原语
  engine.ts: AudioEngine 公共入口，导出 G3、AudioFactoryOptions 与 makeAudio 别名
  instrument-bank.ts: 乐器声部与 pad 源参数，导出 InstrumentDef、lc、z3、tA、eA、cc
  instruments.ts: 离线音色缓冲生成器与音域索引，导出 X1、nA、iA、oA、sA、I3、aA、n0
  portal.ts: portal 转场的 pad 与 SFX 编排，导出 portalIn、portalOut
  reverb.ts: 卷积混响脉冲响应生成器，导出 N3
  sfx-a.ts: 前半 SFX 定义表，导出 SfxDef、QT、SrA
  sfx-b.ts: 后半 SFX 定义表，导出 SrB
  sfx-bank.ts: 完整 SFX 参数表装配点，导出 Sr
  transitions.ts: 场景转场声音编排器，导出 V3
  voices.ts: 混音总线、SFX 播放器与 pad 声部控制器，导出 U3
[PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
