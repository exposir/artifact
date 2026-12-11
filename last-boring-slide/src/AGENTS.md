module: src/
level: L2
parent: ../AGENTS.md
members:
  main.ts: 应用启动入口，装配 bootstrap、Deck、音频引擎、13 个场景与 10 种转场
  styles.css: 全屏画布与演讲者浮层样式，中文模式追加 CJK 界面字体回退
  vite-env.d.ts: Vite 客户端静态资源导入环境类型声明
  engine/: WebGL2 渲染管线、GPU 逐字排版、正交视图、Deck 状态机与 UI 控制器
  audio/: 纯 JS 程序化 WebAudio 合成器、卷积混响、场景音床与转场音效
  i18n/: 中英文语言判定、精确文本词典、动态单位模式与 13 幕备注翻译
  shared/: 跨场景共享的办公白页原语与 METR 任务时长曲线数据绘图器
  scenes/: 13 个实时 WebGL2/Three.js 演讲场景模块与子目录
  transitions/: 10 种 GPU 后处理与 3D 网格转场器
[PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
