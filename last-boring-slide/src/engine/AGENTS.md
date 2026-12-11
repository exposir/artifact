module: engine/
level: L2
parent: ../../AGENTS.md
members:
  bootstrap.ts: 浏览器启动入口，创建 Deck、预热场景、解析地址栏并挂载双语界面
  deck.ts: Deck 播放内核，持有场景与转场运行态，并向 UI 提供双语标题与备注
  fonts.ts: 字体族映射、CJK 回退与异步 FontFace 加载器
  gfx.ts: WebGL 渲染目标、ShaderPass、后处理、呈现与共享 GLSL 片段
  math.ts: 数值插值、缓动曲线、随机数、阻尼与十六进制颜色解析
  text.ts: Canvas 字形栅格化、CJK 智能折行与 InstancedBufferGeometry 文字渲染引擎
  types.ts: engine 与 shared 的公共契约类型和全局浏览器扩展声明
  ui.ts: 讲者备注、缩略图、双语帮助、计时和键盘操作界面
  view.ts: 1920x1080 正交视图、叠加层、选择框、投影矩形与静音音频
[PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
