module: transitions/
level: L2
parent: ../../AGENTS.md
members:
  daybreak.ts: 粒子破晓转场，组合 mip 碎屑、加法辉光与双缓冲色调合成
  fade.ts: 基础淡入淡出转场，按 smoothstep 混合前后景纹理
  flaps.ts: 翻牌转场，绘制网格翻面、缝隙和实例化透视翻片
  fold.ts: 纸页折叠转场，持有纸片拓扑、折叠矩阵、双面印刷材质和阴影
  helpers.ts: 转场共享合成底座，提供缓动、缓存、mip、模糊遮罩、投影和 portal 工具
  index.ts: 转场聚合入口，导出原符号与语义别名
  line.ts: 扫描线转场，按列曝光前后景并合成线芯辉光与余辉
  portal.ts: 条形 portal 转场，按场景回调形变前景并合成边缘阴影
  slam.ts: 压印转场，合成接触模糊、墨迹扩散、震波、灰尘和纸纤维
  tear.ts: 撕纸转场，合成曲面纸页、纤维碎片、撕裂边缘和软阴影
  wash.ts: 水洗玻璃转场，合成水波、水珠、泡沫和折射
[PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
