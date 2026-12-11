module: src/
level: L2
parent: ../AGENTS.md
members:
  main.ts: 应用启动入口，检测 WebGPU 能力、初始化渲染/舰队/五声音景/电影控制器并管理开场幕布
  styles.css: 全屏画布与明代朱砂印章开场幕布样式
  vite-env.d.ts: Vite 客户端静态资源导入环境类型声明
  core/: WebGPURenderer、TSL/WGSL 大洋与大气天空、Compute Shader 粒子与 AgX Bloom 管线
  world/: 62 艘四类明代宝船程序化建模、亚非古海图与泥金航迹、满剌加港城与牵星板交互器物
  audio/: 零素材程序化 D 宫五声古乐（古筝/编钟/洞箫/战鼓/铜锣）与海浪音景合成器
  film/: 9 套东方光影预设、6 种大明舰队阵型、12 幕史诗剧本、年号纪年仪 HUD 与交互控制
  i18n/: 中英双语判定与文案选择器
[PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
