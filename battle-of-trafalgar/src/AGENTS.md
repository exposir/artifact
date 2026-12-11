module: src/
level: L2
parent: ../AGENTS.md
members:
  main.ts: 应用启动入口、自适应画质主循环与开场海图预览驱动
  styles.css: 全屏画布、字幕、船钟、信号滑块与加载幕样式
  vite-env.d.ts: Vite 客户端静态资源导入环境类型声明
  core/: Three.js 渲染上下文、海洋大气着色器、后处理与 GPU 粒子特效
  world/: 60 艘风帆战列舰建模、舰队运动与近景甲板/炮舱/底舱/海图置景
  audio/: 零素材程序化海战 WebAudio 合成器
  film/: 光照预设、编队编排、HUD 字幕船钟、14 幕剧本与用户输入控制
  i18n/: 中英双语判定与全 14 幕字幕、地标、旗语和 UI 翻译词典
[PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
