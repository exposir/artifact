module: world/
level: L2
parent: ../../AGENTS.md
members:
  meshBuilder.ts: 程序化网格底座，写入位置、法线、UV 与线性顶点色，提供盒体、圆柱、参数曲面、曲面带、多边形挤出与矩阵变换。
  shipShader.ts: TSL/WebGPU 宝船专属着色器（漆木纹、湿润水线、暖光船窗、逆光透射红帆与风压呼吸）
  shipBuilder.ts: 明代宝船几何生成器，输出船体、竹篾硬帆与宫灯三组几何，覆盖九桅旗舰及三类护航船。
  mapChart.ts: 亚非七下西洋海图，提供经纬度投影、陆地轮廓、罗盘方位线与七段泥金航迹进度。
  props.ts: 满剌加/古里港市剪影、百盏港灯与牵星板星图交互器物。
  fleet.ts: 世界总装系统，管理 62 艘船、InstancedMesh 分组、波浪姿态、破浪尾迹与各叙事层更新。
[PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
