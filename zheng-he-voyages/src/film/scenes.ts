/**
 * [INPUT]: 依赖 core/types 的 SceneDef、AudioMix、CameraPose，依赖 core/math 的镜头缓动。
 * [OUTPUT]: 提供 SCENES 十二幕双语文稿、SCENE_TITLES 幕名，并转出 WORLD_LABELS。
 * [POS]: film/ 的叙事与运镜单源，供 controller 驱动场景状态、字幕、环境切换和世界标注。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */
import type { AudioMix, CameraPose, SceneDef } from "../core/types";
import { clamp, easeInOutQuint, lerp, smoothstep } from "../core/math";

const mixOf = (values: Partial<AudioMix>): AudioMix => ({
  wind: 0,
  sea: 0,
  guzheng: 0,
  bells: 0,
  xiao: 0,
  drum: 0,
  thunder: 0,
  creak: 0,
  harbor: 0,
  ...values,
});
const setCam = (
  out: CameraPose,
  px: number,
  py: number,
  pz: number,
  tx: number,
  ty: number,
  tz: number,
  fov: number,
  roll = 0,
): void => {
  out.pos.set(px, py, pz);
  out.target.set(tx, ty, tz);
  out.fov = fov;
  out.roll = roll;
};
export const SCENE_TITLES: Record<string, { zh: string; en: string }> = {
  "chart-intro": { zh: "沧海总览", en: "The Great Sea Chart" },
  departure: { zh: "万帆启航", en: "Ten Thousand Sails" },
  "grand-fleet": { zh: "宝船巨阵", en: "The Treasure Fleet" },
  "south-sea": { zh: "翡翠南海", en: "The Emerald Sea" },
  qianxing: { zh: "牵星过洋", en: "Steering by the Stars" },
  malacca: { zh: "满剌加灯火", en: "Lights of Malacca" },
  "orbit-flagship": { zh: "九桅凌霄", en: "Nine Masts to Heaven" },
  calicut: { zh: "古里万商", en: "The Markets of Calicut" },
  monsoon: { zh: "季风惊涛", en: "The Monsoon" },
  "east-africa": { zh: "麒麟东来", en: "The Qilin Arrives" },
  "voyage-map": { zh: "七下西洋", en: "Seven Voyages" },
  epilogue: { zh: "沧海星链", en: "The Sea of Stars" },
};
export const SCENES: SceneDef[] = [
  {
    id: "chart-intro",
    era: "永乐三年",
    year: "1405",
    loc: "南京 · 龙江船厂",
    locEn: "Nanjing · Longjiang Shipyard",
    env: "chart",
    layout: "harborStart",
    trans: 2.6,
    textAt: 1.1,
    veil: true,
    hint: "拖动环视古海图",
    hintEn: "Drag to explore the chart",
    mix: mixOf({ wind: 0.08, sea: 0.12, guzheng: 0.26, bells: 0.05 }),
    beats: [
      {
        h: "一纸海图",
        p: "宣纸铺开，泥金描出万里岸线。未知的海，被一笔一划请入人间。",
        hEn: "A Chart of the World",
        pEn: "On rice paper and gold leaf, a coastline ten thousand li long enters human memory.",
      },
      {
        h: "龙江造船",
        p: "楠木作骨，桐油封缝。九桅宝船静卧江畔，等待第一声潮信。",
        hEn: "The Longjiang Yards",
        pEn: "Nanmu ribs, tung-oil seams. Nine-masted treasure ships wait beside the river for the tide.",
      },
      {
        h: "天妃庇佑",
        p: "香火掠过船首，罗盘指向南方。每一次远航，都从对天地的敬畏开始。",
        hEn: "Blessing of the Sea",
        pEn: "Incense passes the bow; the compass turns south. Every voyage begins with reverence.",
      },
      {
        h: "诏令启航",
        p: "永乐三年，郑和奉诏。两万七千余人，六十余艘巨舶，去向海的尽头。",
        hEn: "The Imperial Edict",
        pEn: "In 1405 Zheng He receives the edict: twenty-seven thousand souls and sixty great ships sail beyond the horizon.",
      },
    ],
    cam: (t, out) => {
      const k = easeInOutQuint(clamp(t / 24, 0, 1));
      setCam(
        out,
        lerp(-62, -8, k),
        lerp(104, 68, k),
        lerp(126, 64, k),
        lerp(-12, 0, k),
        lerp(2, 0, k),
        lerp(42, -6, k),
        36,
        lerp(-0.045, 0.018, k),
      );
    },
  },
  {
    id: "departure",
    era: "永乐三年",
    year: "1405",
    loc: "太仓 · 刘家港",
    locEn: "Taicang · Liujiagang",
    env: "dawn",
    layout: "harborStart",
    trans: 2.4,
    textAt: 1.0,
    hint: "点击或按空格控制自动播放",
    hintEn: "Click or press Space for autoplay",
    mix: mixOf({ wind: 0.34, sea: 0.4, guzheng: 0.2, bells: 0.16, drum: 0.24, creak: 0.18, harbor: 0.2 }),
    beats: [
      {
        h: "晨曦出航",
        p: "金霞压住江面，万帆同时抬起。沉睡的港口，被潮声与号角唤醒。",
        hEn: "Sails at Dawn",
        pEn: "Gold settles on the river; ten thousand sails rise together. Tide and horn wake the sleeping harbor.",
      },
      {
        h: "两万七千人",
        p: "水手、工匠、医者、译官与兵士各就其位。一座浮动的城，离开故土。",
        hEn: "Twenty-Seven Thousand",
        pEn: "Sailors, artisans, physicians, interpreters and soldiers take their stations. A floating city leaves home.",
      },
      {
        h: "巨舶离岸",
        p: "缆绳次第松开，船首切开晨雾。岸上的人不挥手，只把目光留在桅顶。",
        hEn: "Cast Off",
        pEn: "One by one the moorings fall; bows divide the mist. No one waves, but every eye remains on the mastheads.",
      },
      {
        h: "启航铜锣",
        p: "一声铜锣穿过船队，六十二艘巨舶依次出港。海，从此有了新的尺度。",
        hEn: "The Departure Gong",
        pEn: "A bronze gong rolls through the fleet. Sixty-two ships depart, and the sea acquires a new measure.",
      },
    ],
    cam: (t, out, ctx) => {
      const lead = ctx.world.flagship;
      const push = clamp(t / 18, 0, 1);
      setCam(
        out,
        lerp(-46, -24, push) + Math.sin(t * 0.12) * 2.0,
        lerp(12, 18, push),
        lerp(84, 58, push),
        lead.x * 0.34,
        5,
        lerp(34, 8, push),
        lerp(38, 43, push),
        Math.sin(t * 0.1) * 0.018,
      );
    },
  },
  {
    id: "grand-fleet",
    era: "永乐三年",
    year: "1405",
    loc: "东海海域",
    locEn: "The East China Sea",
    env: "southSea",
    layout: "formationMorph",
    trans: 2.0,
    textAt: 1.0,
    slider: {
      id: "formation",
      leftLabel: "同期欧洲帆船",
      rightLabel: "大明五列巨阵",
      leftLabelEn: "A European ship",
      rightLabelEn: "The Ming formation",
      min: 0,
      max: 1,
      initial: 0.16,
    },
    hint: "拖动滑块，看一舟如何展开为海上城邦",
    hintEn: "Drag to unfold one ship into a floating city",
    mix: mixOf({ wind: 0.46, sea: 0.52, guzheng: 0.22, drum: 0.18, creak: 0.24 }),
    beats: [
      {
        h: "一叶与一城",
        p: "同一片浪上，欧洲帆船如叶，大明宝船如山。尺度本身，就是时代的语言。",
        hEn: "A Leaf and a City",
        pEn: "On the same water, a European carrack is a leaf and a Ming treasure ship a mountain. Scale speaks for an age.",
      },
      {
        h: "九桅十二帆",
        p: "硬帆张开，如朱砂铺满天空。桅杆不是木料，而是一片陆地竖起的脊梁。",
        hEn: "Nine Masts, Twelve Sails",
        pEn: "Hard sails open like vermilion sky. The masts are not timber but the backbone of raised land.",
      },
      {
        h: "五列巨阵",
        p: "五列并进，前后相衔。每艘船都是一座移动的营垒，合起来便是一支文明。",
        hEn: "Five Columns",
        pEn: "Five columns advance in sequence. Each ship is a moving fortress; together they are a civilization.",
      },
      {
        h: "阵列展开",
        p: "单舟退入画面边缘，巨阵铺满海平线。视线所及，再没有一寸空白。",
        hEn: "The Formation Opens",
        pEn: "The lone ship recedes; the formation fills the horizon. No empty water remains in sight.",
      },
    ],
    cam: (t, out, ctx) => {
      const k = smoothstep(0, 1, ctx.state.sliderVal);
      const sweep = Math.sin(t * 0.11) * 0.08;
      setCam(
        out,
        lerp(-42, -18, k) + Math.sin(sweep) * 10,
        lerp(13, 24, k),
        lerp(68, 112, k),
        lerp(2, -3, k),
        lerp(4, 7, k),
        lerp(14, 18, k),
        lerp(42, 35, k),
        lerp(0.025, -0.04, k),
      );
    },
  },
  {
    id: "south-sea",
    era: "永乐四年",
    year: "1406",
    loc: "南中国海",
    locEn: "The South China Sea",
    env: "southSea",
    layout: "grandColumn",
    trans: 1.8,
    textAt: 0.8,
    hint: "拖动环视破浪船队",
    hintEn: "Drag to look across the fleet",
    mix: mixOf({ wind: 0.58, sea: 0.74, guzheng: 0.18, drum: 0.14, creak: 0.32 }),
    beats: [
      {
        h: "翡翠晴空",
        p: "南海把天空揉进水里。从船首到天边，只剩一种透明的绿。",
        hEn: "Emerald Sky",
        pEn: "The South China Sea folds the sky into water. From bow to horizon, only translucent green remains.",
      },
      {
        h: "全速破浪",
        p: "风从船尾追来，硬帆绷紧如弓弦。浪花在舷侧碎成一线白雪。",
        hEn: "Under Full Sail",
        pEn: "Wind follows from astern; hard sails bend like bowstrings. Spray breaks into a line of snow.",
      },
      {
        h: "阳光穿透朱砂",
        p: "日色穿过帆布，船队像一片片烧红的云，贴着海面低飞。",
        hEn: "Sun Through Vermilion",
        pEn: "Sunlight passes the canvas and the fleet becomes burning clouds, flying low over the sea.",
      },
      {
        h: "向南，再向南",
        p: "罗盘稳定，星图收在舱中。前方没有路，只有不断被船首推开的蓝。",
        hEn: "South, Ever South",
        pEn: "The compass holds. The star chart is stowed. Ahead there is no road, only blue parted by the bow.",
      },
    ],
    cam: (t, out, ctx) => {
      const lead = ctx.world.flagship;
      const drift = Math.sin(t * 0.07) * 4;
      setCam(
        out,
        lead.x - 30 + drift,
        8.5 + Math.sin(t * 0.2) * 0.8,
        lead.z - 46,
        lead.x + 2,
        9,
        lead.z + 28,
        48,
        0.055,
      );
    },
  },
  {
    id: "qianxing",
    era: "永乐五年",
    year: "1407",
    loc: "印度洋星夜",
    locEn: "The Indian Ocean by Night",
    env: "starNight",
    layout: "loneHorizon",
    trans: 2.4,
    textAt: 1.1,
    slider: {
      id: "starboard",
      leftLabel: "一指",
      rightLabel: "十二指",
      leftLabelEn: "One finger",
      rightLabelEn: "Twelve fingers",
      min: 1,
      max: 12,
      initial: 7,
      unit: "指",
    },
    hint: "拖动牵星板，以指距量北辰星的高度",
    hintEn: "Drag the star board to measure the North Star",
    mix: mixOf({ wind: 0.16, sea: 0.24, xiao: 0.32, bells: 0.12, creak: 0.1 }),
    beats: [
      {
        h: "星垂平野",
        p: "夜幕降下，海面把星河完整地接住。船在星上，星也在船下。",
        hEn: "Stars Over Open Water",
        pEn: "Night falls and the sea catches the entire galaxy. The ship is above the stars; the stars are beneath it.",
      },
      {
        h: "牵星板",
        p: "十二块乌木方板依次举起。手指移动一寸，海图上的纬度便移了一度。",
        hEn: "The Star Board",
        pEn: "Twelve ebony boards rise in turn. One finger changes latitude by one degree on the chart.",
      },
      {
        h: "北辰为锚",
        p: "北辰悬在板上方。看不见陆地的人，用一颗星固定自己的位置。",
        hEn: "Anchored to the North Star",
        pEn: "The North Star rests above the board. With no land in sight, one star fixes their place.",
      },
      {
        h: "以天测海",
        p: "一指、七指、十二指。古人把天空折成尺，量出通往西洋的距离。",
        hEn: "Measuring the Sea by Heaven",
        pEn: "One finger, seven, twelve. The ancients fold the sky into a ruler and measure the way west.",
      },
    ],
    cam: (t, out, ctx) => {
      const g = ctx.world.astrolabeGroup.position;
      const fingers = ctx.state.starFingers;
      const lift = smoothstep(1, 12, fingers);
      setCam(
        out,
        g.x - 13 + Math.sin(t * 0.09) * 1.4,
        g.y + lerp(3.5, 10.5, lift),
        g.z - 15,
        g.x,
        g.y + lerp(5.2, 12.8, lift),
        g.z + 3,
        40,
        -0.012,
      );
    },
  },
  {
    id: "malacca",
    era: "永乐七年",
    year: "1409",
    loc: "满剌加海峡",
    locEn: "The Strait of Malacca",
    env: "malacca",
    layout: "portAnchor",
    trans: 2.2,
    textAt: 0.9,
    hint: "拖动环视万国商港",
    hintEn: "Drag to explore the trading port",
    mix: mixOf({ wind: 0.18, sea: 0.24, guzheng: 0.14, bells: 0.22, xiao: 0.12, drum: 0.08, harbor: 0.64 }),
    beats: [
      {
        h: "海峡咽喉",
        p: "满剌加扼住两洋之间的窄门。潮水带来香料，也带来远方口音。",
        hEn: "The Narrow Gate",
        pEn: "Malacca holds the narrow gate between two oceans. The tide brings spice, and voices from beyond.",
      },
      {
        h: "官厂灯火",
        p: "仓廪沿水排开，灯火连成一条温暖的岸。远航的人在这里补给、修船、交换消息。",
        hEn: "Lights of the Depot",
        pEn: "Warehouses line the water; lamps form a warm shore. Voyagers resupply, repair and trade news here.",
      },
      {
        h: "万国商船",
        p: "阿拉伯帆、印度木舟与大明宝船共泊一湾。语言不同，潮汐相同。",
        hEn: "Ships of Many Nations",
        pEn: "Arab lateens, Indian boats and Ming treasure ships share one bay. Tongues differ; tides do not.",
      },
      {
        h: "海上市集",
        p: "胡椒、沉香、锡锭与丝绸在灯下过秤。一座港口，就是一部没有边界的史书。",
        hEn: "A Market at Sea",
        pEn: "Pepper, agarwood, tin and silk are weighed beneath lamps. A port is a history without borders.",
      },
    ],
    cam: (t, out, ctx) => {
      const h = ctx.world.harborGroup.position;
      const angle = -0.7 + Math.sin(t * 0.045) * 0.2;
      setCam(
        out,
        h.x + Math.sin(angle) * 68,
        19 + Math.sin(t * 0.08) * 2,
        h.z + Math.cos(angle) * 68,
        h.x,
        8,
        h.z,
        43,
        0.018,
      );
    },
  },
  {
    id: "orbit-flagship",
    era: "永乐九年",
    year: "1411",
    loc: "锡兰山外海",
    locEn: "Off the Coast of Ceylon",
    env: "starNight",
    layout: "loneHorizon",
    trans: 2.0,
    textAt: 0.9,
    orbit: true,
    hint: "拖动 360° 环绕，细看鎏金尾楼与海天倒影",
    hintEn: "Drag a full 360° around the gilded stern",
    mix: mixOf({ wind: 0.24, sea: 0.3, guzheng: 0.2, bells: 0.1, creak: 0.16 }),
    beats: [
      {
        h: "鎏金尾楼",
        p: "船尾层层升起，鎏金在夜色里收住最后一线灯火。那是一座漂浮的宫殿。",
        hEn: "The Gilded Stern",
        pEn: "The stern rises in tiers, its gilding holding the last line of lamplight. A palace afloat.",
      },
      {
        h: "朱砂硬帆",
        p: "帆面绷直，像一面不肯垂落的旗。风从帆骨间穿过，发出低沉的弦音。",
        hEn: "Vermilion Canvas",
        pEn: "The sail stands taut like a flag that will not fall. Wind crosses its ribs with a low string note.",
      },
      {
        h: "海天倒影",
        p: "船灯落在水里，又被星光照回来。虚实之间，巨舰像有两副身躯。",
        hEn: "Sea and Sky Reflected",
        pEn: "Lantern light enters the water and returns as starlight. Between shadow and substance, the ship has two bodies.",
      },
      {
        h: "一舰如山",
        p: "绕到船首，才知九桅之高；绕到船尾，才知一座文明能走多远。",
        hEn: "A Ship Like a Mountain",
        pEn: "From the bow you learn the height of nine masts; from the stern, how far a civilization can travel.",
      },
    ],
    cam: (t, out, ctx) => {
      const lead = ctx.world.flagship;
      ctx.world.shipPoint(lead, 0, 10, 0, out.target);
      const yaw = ctx.state.orbitYaw + t * 0.025;
      const pitch = clamp(ctx.state.orbitPitch, -0.2, 0.72);
      const radius = 39;
      setCam(
        out,
        out.target.x + Math.sin(yaw) * Math.cos(pitch) * radius,
        out.target.y + Math.sin(pitch) * radius + 5,
        out.target.z + Math.cos(yaw) * Math.cos(pitch) * radius,
        out.target.x,
        out.target.y - 2,
        out.target.z,
        39,
        -0.018,
      );
    },
  },
  {
    id: "calicut",
    era: "永乐十一年",
    year: "1413",
    loc: "西洋 · 古里",
    locEn: "Calicut · The Western Sea",
    env: "calicut",
    layout: "portAnchor",
    trans: 2.0,
    textAt: 0.9,
    hint: "拖动环视贸易盛景",
    hintEn: "Drag across the trading harbor",
    mix: mixOf({ wind: 0.24, sea: 0.3, guzheng: 0.2, bells: 0.2, xiao: 0.12, drum: 0.08, harbor: 0.58, creak: 0.12 }),
    beats: [
      {
        h: "古里码头",
        p: "古里是西洋的账房，也是世界的十字路口。桅杆在金色空气里密密成林。",
        hEn: "The Quay of Calicut",
        pEn: "Calicut is the counting house of the western sea, a crossing of worlds. Masts crowd the golden air.",
      },
      {
        h: "青花与丝绸",
        p: "青花瓷从舱中取出，釉光映着海。丝绸展开时，连风都慢了一拍。",
        hEn: "Porcelain and Silk",
        pEn: "Blue-and-white porcelain leaves the hold, glaze reflecting the sea. Silk unfolds and even the wind pauses.",
      },
      {
        h: "香料过秤",
        p: "胡椒、豆蔻、乳香堆成小山。秤砣起落之间，两片大陆交换气味。",
        hEn: "Weighing Spice",
        pEn: "Pepper, cardamom and frankincense rise in hills. With each weight, two continents exchange scents.",
      },
      {
        h: "礼与市",
        p: "朝贡的仪仗与商人的算盘并行。海路不只运送货物，也运送秩序与想象。",
        hEn: "Ritual and Trade",
        pEn: "Ceremonial banners and merchants' abacuses move together. Sea routes carry goods, order and imagination.",
      },
    ],
    cam: (t, out, ctx) => {
      const h = ctx.world.harborGroup.position;
      const k = smoothstep(0, 18, t);
      setCam(
        out,
        h.x - 62 + k * 20,
        15 + k * 9,
        h.z - 48 + k * 28,
        h.x + 8,
        6,
        h.z + 5,
        44,
        -0.035,
      );
    },
  },
  {
    id: "monsoon",
    era: "永乐十五年",
    year: "1417",
    loc: "阿拉伯海",
    locEn: "The Arabian Sea",
    env: "monsoon",
    layout: "monsoonLine",
    trans: 1.5,
    textAt: 0.6,
    veil: true,
    hint: "点击或按空格控制自动播放",
    hintEn: "Click or press Space for autoplay",
    mix: mixOf({ wind: 0.95, sea: 0.92, guzheng: 0.08, drum: 0.36, thunder: 0.72, creak: 0.56 }),
    beats: [
      {
        h: "季风转身",
        p: "海面从碧绿变为铅灰。风不再推船，而是把整片天空压向桅杆。",
        hEn: "The Monsoon Turns",
        pEn: "The sea turns from green to lead. Wind no longer pushes the ship; it presses the whole sky onto the masts.",
      },
      {
        h: "闪电裂海",
        p: "一线白光劈开雨幕，浪脊短暂显出骨骼。船队在雷声里继续保持队形。",
        hEn: "Lightning Splits the Sea",
        pEn: "White light tears the rain and the wave crests show their bones. The fleet holds formation through the thunder.",
      },
      {
        h: "迎风抗浪",
        p: "舵手压低船首，水手收紧帆索。没有人喊叫，只有木头与浪在说话。",
        hEn: "Into the Wind",
        pEn: "The helmsman lowers the bow; sailors haul the sheets. No one shouts; only timber and waves speak.",
      },
      {
        h: "向死而生",
        p: "每一次下沉，都是为了下一次抬起。远航的勇气，从来不是不害怕。",
        hEn: "To Rise Again",
        pEn: "Every descent prepares the next rise. The courage of a voyage was never the absence of fear.",
      },
    ],
    cam: (t, out, ctx) => {
      const lead = ctx.world.flagship;
      const jolt = Math.sin(t * 3.8) * 0.7 + Math.sin(t * 7.3) * 0.35;
      setCam(
        out,
        lead.x + 24 + Math.sin(t * 0.9) * 1.8,
        6.5 + Math.abs(jolt),
        lead.z - 38,
        lead.x - 2,
        8 + jolt * 0.5,
        lead.z + 18,
        57,
        Math.sin(t * 2.1) * 0.022,
      );
    },
  },
  {
    id: "east-africa",
    era: "永乐十九年",
    year: "1421",
    loc: "东非 · 麻林地",
    locEn: "Malindi · East Africa",
    env: "africa",
    layout: "harborStart",
    trans: 2.2,
    textAt: 0.9,
    hint: "拖动环视赤道海岸",
    hintEn: "Drag along the equatorial coast",
    mix: mixOf({ wind: 0.28, sea: 0.34, guzheng: 0.12, bells: 0.18, drum: 0.22, harbor: 0.42, creak: 0.12 }),
    beats: [
      {
        h: "赤道暖霞",
        p: "海平线烧成橙红，陆地的气味第一次越过印度洋。船队抵达世界的另一侧。",
        hEn: "Equatorial Dusk",
        pEn: "The horizon burns orange. For the first time, the scent of land crosses the Indian Ocean. The fleet reaches another side of the world.",
      },
      {
        h: "麻林海岸",
        p: "棕榈、珊瑚与陌生兽鸣出现在岸上。船员把这里记作「麻林地」。",
        hEn: "The Malindi Shore",
        pEn: "Palms, coral and unfamiliar calls appear ashore. The crew records the place as Malindi.",
      },
      {
        h: "麒麟献瑞",
        p: "长颈异兽被请上甲板。它望向东方，像把一段新的神话交还给海。",
        hEn: "The Qilin Gift",
        pEn: "A long-necked creature comes aboard. It looks east, returning a new myth to the sea.",
      },
      {
        h: "万里之外",
        p: "从南京到东非，季风把同一片海水吹了两次。世界第一次显得这样小。",
        hEn: "Ten Thousand Li Away",
        pEn: "From Nanjing to East Africa, the monsoon has crossed the same water twice. The world seems small at last.",
      },
    ],
    cam: (t, out, ctx) => {
      const lead = ctx.world.flagship;
      const k = easeInOutQuint(clamp(t / 20, 0, 1));
      setCam(
        out,
        lead.x - lerp(52, 22, k),
        lerp(9, 21, k),
        lead.z - lerp(64, 44, k),
        lead.x,
        lerp(7, 10, k),
        lead.z + 20,
        lerp(48, 41, k),
        lerp(0.03, -0.025, k),
      );
    },
  },
  {
    id: "voyage-map",
    era: "宣德八年",
    year: "1433",
    loc: "亚非万里航路",
    locEn: "The Seven Voyages",
    env: "chart",
    layout: "grandColumn",
    trans: 2.8,
    textAt: 1.2,
    veil: true,
    hint: "泥金航迹正在点亮两洋",
    hintEn: "Gold routes light across two oceans",
    mix: mixOf({ wind: 0.12, sea: 0.18, guzheng: 0.34, bells: 0.26, xiao: 0.16, drum: 0.12 }),
    beats: [
      {
        h: "七下西洋",
        p: "二十八年，七次远航。季风、星图、港口与人心，被一条金色航迹串起。",
        hEn: "Seven Voyages",
        pEn: "Twenty-eight years, seven voyages. Monsoons, charts, ports and human trust are threaded by one golden route.",
      },
      {
        h: "三宝太监",
        p: "郑和从龙江出发，又回到龙江。他带出去的是船队，带回来的是整个世界。",
        hEn: "Admiral Zheng He",
        pEn: "Zheng He leaves Longjiang and returns to Longjiang. He takes a fleet; he brings back the world.",
      },
      {
        h: "亚非相连",
        p: "从东海到古里，从满剌加到麻林。海图上的点，曾经都是人点燃的灯。",
        hEn: "Asia and Africa Joined",
        pEn: "From the East China Sea to Calicut, Malacca to Malindi. Every point on the chart was once a human lamp.",
      },
      {
        h: "最后一面帆",
        p: "宣德八年，船队归航。此后海禁渐起，巨舶的故事沉入潮声。",
        hEn: "The Last Sail",
        pEn: "In 1433 the fleet turns home. Then the sea gates close, and the story of the great ships sinks into the tide.",
      },
    ],
    cam: (t, out) => {
      const k = easeInOutQuint(clamp(t / 28, 0, 1));
      setCam(
        out,
        lerp(72, 18, k),
        lerp(118, 82, k),
        lerp(122, 58, k),
        lerp(25, 0, k),
        0,
        lerp(8, -8, k),
        34,
        lerp(0.05, -0.015, k),
      );
    },
    enter: (ctx) => {
      ctx.audio.bell(0, 0.28);
    },
  },
  {
    id: "epilogue",
    era: "1405—1433",
    year: "六百年",
    loc: "沧海星河",
    locEn: "The Sea of Stars",
    env: "epilogue",
    layout: "loneHorizon",
    trans: 3.2,
    textAt: 1.4,
    veil: true,
    hint: "拖动环视星海",
    hintEn: "Drag through the sea of stars",
    mix: mixOf({ wind: 0.08, sea: 0.12, guzheng: 0.12, bells: 0.18, xiao: 0.22 }),
    beats: [
      {
        h: "沧海归于寂静",
        p: "浪声退远，桅影消失。只有星河仍在旋转，像一张没有边界的海图。",
        hEn: "The Sea Falls Silent",
        pEn: "The waves recede and the masts vanish. Only the galaxy turns, a chart without borders.",
      },
      {
        h: "未完成的航程",
        p: "郑和没有抵达所有海岸。但每一次出发，都为后来的人留下一个方向。",
        hEn: "An Unfinished Voyage",
        pEn: "Zheng He did not reach every shore. Yet every departure left a direction for those who followed.",
      },
      {
        h: "六百年后",
        p: "船队沉入历史，海图仍在发光。我们今天仰望的星，也曾照过他们的帆。",
        hEn: "Six Centuries Later",
        pEn: "The fleet enters history; the chart still glows. The stars we watch once shone on their sails.",
      },
      {
        h: "留白",
        p: "海不回答，只把远方留给下一个启航的人。",
        hEn: "A Space Left Open",
        pEn: "The sea gives no answer. It leaves the distance for the next person to set sail.",
      },
    ],
    cam: (t, out, ctx) => {
      const lead = ctx.world.flagship;
      const k = easeInOutQuint(clamp(t / 24, 0, 1));
      setCam(
        out,
        lead.x - lerp(18, 6, k),
        lerp(18, 48, k),
        lead.z - lerp(46, 102, k),
        lead.x,
        lerp(8, 18, k),
        lead.z + 20,
        lerp(46, 32, k),
        lerp(0.02, 0.08, k),
      );
    },
  },
];

export { WORLD_LABELS } from "./labels";
