module: film/
level: L2
parent: ../../AGENTS.md
members:
  env.ts: 九套环境光色预设，导出 ENV_PRESETS、cloneEnv 与 lerpEnv
  layouts.ts: 六套舰队阵型目标函数，导出 FLEET_LAYOUTS
  scenes.ts: 十二幕双语文稿、运镜与音频配比，导出 SCENES、SCENE_TITLES 并转出 WORLD_LABELS
  labels.ts: 九组海图港口、旗舰与牵星板标注，导出 WORLD_LABELS
  hud.ts: 年号纪年仪、字幕、滑块、标注与双语控制条，导出 createHud 与 Hud
  controller.ts: 场景状态机、镜头、舰队、音频、交互与调试句柄，导出 createFilmController 与 FilmController

[PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
