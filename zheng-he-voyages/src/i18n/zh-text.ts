/**
 * [INPUT]: 无外部依赖；仅提供纯静态中英对照纪录片文案与地理术语映射表。
 * [OUTPUT]: 提供 ZH_MAP 精确双语词典、ZH_HOIST_WORDS 过洋牵星词组、ZH_STAR_PORTS 十二指星高针路表与 zhEpilogue 终幕文案。
 * [POS]: i18n/ 中文语言资源真源，被 i18n/index.ts 消费。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */
export const ZH_HOIST_WORDS: string[] = [
  "牵",
  "木",
  "为",
  "尺，",
  "仰",
  "测",
  "北",
  "辰：",
  "一指满剌加，",
  "四指锡兰，",
  "七指古里，",
  "十二指归明。",
];

export const ZH_STAR_PORTS: string[] = [
  "一指 · 渤泥与赤道北洋",
  "二指 · 满剌加海峡",
  "三指 · 苏门答腊龙涎屿",
  "四指 · 锡兰山南岸",
  "五指 · 翠蓝屿（尼科巴）",
  "六指 · 小葛兰（奎隆）",
  "七指 · 西洋古里大港",
  "八指 · 阿丹与红海口",
  "九指 · 占城新州港",
  "十指 · 佐法儿香料岸",
  "十一指 · 忽鲁谟斯海峡",
  "十二指 · 福建长乐归航",
];

export const EN_STAR_PORTS: string[] = [
  "1 finger · Borneo Equatorial Sea",
  "2 fingers · Strait of Malacca",
  "3 fingers · Samudera, Pulau Weh",
  "4 fingers · Southern Ceylon",
  "5 fingers · Nicobar Islands",
  "6 fingers · Quilon, Malabar",
  "7 fingers · Calicut Anchorage",
  "8 fingers · Aden, Red Sea Mouth",
  "9 fingers · Vijaya, Champa",
  "10 fingers · Dhofar, Arabia",
  "11 fingers · Strait of Hormuz",
  "12 fingers · Changle, Homeward China",
];

export const ZH_MAP: Record<string, string> = {
  // Locations (#loc)
  "Liujiagang Anchorage": "太仓刘家港",
  "From the Yangtze to East Africa": "东亚至东非万里海疆",
  "Aboard the Flagship, Liujiagang": "太仓刘家港 · 九桅帅船尾楼",
  "Above the Treasure Fleet": "宝船编队正上空",
  "Scale and Formation": "舰队尺度与五军阵法",
  "Ahead of the Ming Armada": "大明船队右前方 · 东海",
  "Below the Waterline · Bulkhead Hold": "水线以下 · 十三道水密隔舱",
  "Palembang Strait, Sumatra": "旧港海峡（今苏门答腊巨港）",
  "Foredeck Star Platform": "印度洋 · 宝船前甲板观星台",
  "Malacca Depot Anchorage": "满剌加官厂锚地",
  "Off Calicut, Malabar Coast": "西洋古里港（今印度卡利卡特）",
  "Off Malindi, East Africa": "东非麻林迪与木骨都束外海",
  "Night Gale, Indian Ocean": "印度洋 · 季风黑夜惊涛",
  "The Admiral’s Cabin, 1433": "宣德八年 · 宝船官舱灯下",
  "Now": "此刻",

  // Hints & Interactive UI
  "Drag to compare fleets": "拖动滑块对比船队规模",
  "Tap, or drag to sight Polaris": "点击或拖动滑块逐指测星",
  "Drag to orbit": "拖动旋转环视锚地",
  "Tap to continue": "轻点继续",
  "Click or press space to continue": "点击或按空格键继续",
  "<b>24°30′</b>12 fingers · Homeward to China": "<b>24°30′</b>十二指 · 福建长乐归航",

  // Boot & Loader steps
  "Checking your device": "正在检测设备",
  "Laying keels at Longjiang Shipyard": "铺设南京龙江船厂六十二道龙骨",
  "Stepping nine masts & bamboo sails": "竖立九桅并张挂竹篾朱砂硬帆",
  "Sealing thirteen watertight bulkheads": "封固十三道水密隔舱与甘泉水柜",
  "Lighting the Admiral’s chart cabin": "点亮尾楼官舱宫灯与二十四山罗盘",
  "Drawing the Nanjing-to-Africa sea chart": "绘测《郑和航海图》万里亚非针路",
  "Raising the monsoon swell": "掀起南海与印度洋季风涌浪",
  "Warming the shaders": "预热海洋与辉光着色器",
  "Tuning bronze bells & pentatonic strings": "调律铜锣编钟与五声音景",
  "Ready. Best with sound on.": "准备就绪，建议开启声音观看。",
  "This browser could not start 3D graphics": "当前浏览器无法启动 3D 图形",
  "Something failed while building the scene": "构建航海场景时发生异常",
  "The graphics context was lost": "图形上下文已丢失",
  "This film needs WebGL. Try a current version of Chrome, Safari or Firefox.": "本片需要 WebGL 支持，请使用最新版 Chrome、Safari 或 Firefox。",

  // World Labels (controller.ts)
  "Ming China": "大明",
  "Nanjing · Liujiagang": "南京 · 刘家港",
  "Champa": "占城",
  "Palembang": "旧港",
  "Malacca": "满剌加",
  "Ceylon": "锡兰山",
  "Calicut": "古里",
  "Hormuz": "忽鲁谟斯",
  "Aden": "阿丹",
  "Malindi · East Africa": "麻林迪 · 东非",
  "The Ming Treasure Armada": "大明宝船主力编队",
  "<b>62</b>Nine-masted & large treasure ships": "<b>62</b>大号宝船主力（全队逾二百艘）",
  "<b>27,800</b>Sailors, envoys, physicians & troops": "<b>27,800</b>随航水手、使臣、医官与军士",
  "Monsoon &rarr;": "东北季风 &rarr;",
  "<b>3</b>Columbus’s squadron, 1492 (87 men)": "<b>3</b>1492 哥伦布船队（仅 87 人）",
  "Santa María · ~26m (ghost: Zheng He flagship)": "圣玛丽亚号约 26 米（虚影为郑和帅船）",
  "Central Flagship · Nine masts": "中军九桅帅船 · 施令全军",
  "Five-division ‘Flying Geese’ cruising array": "五军飞雁阵 · 前哨护卫两翼策应",
  "<b>24</b>Grain & freshwater ships": "<b>24</b>粮船与水船 · 海上自给数月",
  "Chen Zuyi’s pirate ambush (15 ships)": "陈祖义海盗伏击圈（十五艘贼船）",
  "Windward bronze cannon & fire-arrows": "大明顺风火攻与碗口铜铳射界",
  "Zheng He’s Flagship": "郑和九桅帅船",
  "Malacca fortified supply depot": "满剌加官厂 · 两洋转运中枢",
  "Supply & horse ships at anchor": "锚泊补给的马船与粮船编队",
  "Stele of Calicut · ‘100,000 li from China’": "古里镇国碑 · “去中国十万余里”",

  // Act 0: S_MAP (Macro Historical Opening)
  "In July 1405, eighty-seven years before Columbus crossed the Atlantic, a fleet of unprecedented scale left the Yangtze River.":
    "1405 年七月，在哥伦布横渡大西洋整整八十七年前，一支规模空前的舰队驶出了长江口。",
  "Ordered by the Yongle Emperor of Ming China, more than two hundred ocean ships—led by sixty-two giant ‘treasure ships’—carried 27,800 men out into the South China Sea.":
    "奉大明永乐皇帝朱棣诏令，由六十二艘巨型“宝船”领衔的二百余艘海船，载着两万七千八百余人，浩荡驶入南海。",
  "For twenty-eight years, seven Ming armadas sailed clear across the Indian Ocean.":
    "此后二十八年间，大明船队七度远航，横跨整片印度洋。",
  "They called at Champa, Java and Malacca, crossed the Bay of Bengal to Ceylon and Calicut in India, reached Hormuz in the Persian Gulf and Aden on the Red Sea, and sailed down the Swahili coast of East Africa.":
    "他们经占城、爪哇与满剌加，横越孟加拉湾抵锡兰山与印度古里，远达波斯湾忽鲁谟斯、红海口阿丹，更沿东非海岸南下木骨都束与麻林迪。",
  "They were not looking for colonies. They came to proclaim a dynasty and bind an ocean in trade.":
    "他们并非为侵占殖民地而来，而是为宣示国威、打通航路，将半个地球连入朝贡与贸易网络。",
  "Three years of shipbuilding at Nanjing’s Longjiang yards had turned timeless Chinese river and coastal craft into a self-sustaining city on water.":
    "南京龙江船厂三年的昼夜营造，将中国宋元以来的造船技艺推至巅峰，锻造出一座能在重洋之上自给数月的海上都城。",

  // Act 1: S_DAWN (Liujiagang Dawn)
  "At dawn at Liujiagang, red bamboo sails rose like a wall along the estuary.":
    "太仓刘家港拂晓，朱砂染就的竹篾硬帆在江海交汇处如城垣般升起。",
  "This is the view from the high stern pavilion of the flagship. Ahead stretched dozens of multi-masted hulls painted in vermilion lacquer and white lime putty below the waterline.":
    "这是九桅帅船高耸尾楼上的视角。前方数十艘多桅巨舶排开，上施朱漆彩绘，水线以下涂满防虫防腐的雪白蛎灰。",
  "In command stood Zheng He, a thirty-four-year-old court eunuch from landlocked Yunnan.":
    "伫立帅台统领全军的，是年仅三十四岁的内官监太监——郑和。",
  "Born Ma He to a Muslim family in the southwest mountains, he had been captured as a boy during the Ming unification wars, rose as a trusted battlefield commander under Prince Zhu Di, and was chosen for his intellect, stature and authority.":
    "他本姓马，生于云南内陆回族世家，幼年随明军平滇入宫，在靖难之役中立下战功。朱棣登基后赐姓“郑”，倚其胆略与智识统率下西洋大军。",
  "On board were navigators, shipwrights, physicians, Arabic interpreters and chroniclers.":
    "随舰同行的不仅有精锐官兵，更有火长罗盘师、船匠、医官、通晓阿拉伯语的通事与纪行文人。",
  "When the bronze departure gong sounded on 11 July 1405, the fleet rode the summer tide out of the Yangtze and turned south on the coastal needle-route.":
    "永乐三年六月十五（公历 7 月 11 日），启航铜锣轰然鸣响，船队乘江潮出吴淞口，循罗盘针路向南破浪而去。",

  // Act 2: S_CHART (Above the Armada)
  "From above, the fleet was organized not as a single line, but as a floating province.":
    "从高空俯瞰，这支舰队并非单列航行的船队，而是一座严密分工的移动行省。",
  "Nine-masted treasure ships carried envoys, silk and imperial edicts at the center. Around them sailed eight-masted horse ships, seven-masted grain ships, dedicated freshwater tankers and fast patrol warships.":
    "九桅宝船居中装载诏书、丝绸与使团；四周环卫着八桅马船、七桅粮船、专职储运淡水的甘泉水船，以及机动巡弋的战座船。",

  // Act 3: S3 (Scale & Formation Slider)
  "A European discovery squadron of that century could fit inside a single wing of the Ming anchorage.":
    "同一世纪欧洲探险家的整支船队，大小仅相当于大明锚地的一隅。",
  "When Christopher Columbus crossed the Atlantic in 1492, he had three small ships and eighty-seven men; his flagship Santa María was about twenty-six metres long. Drag the slider to unfold the Ming fleet beside them.":
    "1492 年哥伦布横渡大西洋时仅有三艘小帆船与 87 名船员，旗舰“圣玛丽亚号”长约 26 米。拖动下方滑块，即可在同一尺度下展开大明船队。",
  "Zheng He’s fleet sailed in a five-division ‘Flying Geese’ formation built to endure months without land.":
    "郑和船队以“五军飞雁阵”编组远航，足以在不见陆地的重洋上维持数月。",
  "Vanguard warships scouted shoals ahead, flank divisions screened against pirates, and supply tankers transferred fresh water and grain by boat—allowing 27,800 people to cross open oceans together.":
    "前锋战船探查暗礁，左右两翼护卫侧舷，后队粮船与水船随时以小舟驳运补给——两万七千八百人由此得以整建制横渡大洋。",

  // Act 4: S_CATCH (Fuchuan & Bamboo Sails)
  "How did wooden ships of such size survive the open ocean without snapping or stalling?":
    "如此庞大的木质巨舶，如何在重洋涌浪中既不折断、又不失速？",
  "Unlike square canvas sails that collapse when wind shifts, Chinese lug sails were stiffened with horizontal bamboo battens. Even torn or reefed half-way down, every panel still caught quartering winds like a wing.":
    "不同于风向稍偏便易失风的西洋横帆，中式硬帆以十几道横贯竹篾撑起扇面，多股缭绳精准控角；即便狂风中降下半帆或局部破损，依然能兜风前行。",
  "The deeper secret lay out of sight, beneath the waterline.":
    "而真正令巨船屹立不沉的秘密，藏在水线以下的船腹深处。",
  "High flaring Fuchuan bows split head seas while stern axial rudders could be raised in shallow straits or lowered deep in blue water for stability.":
    "昂首方艏劈开迎面巨浪，船尾巨型升降木柁在浅滩收起、在深海下放稳向；船壳内部则采用了领先西方数百年的一项关键结构。",

  // Act 5: S_HOLD (Watertight Bulkheads)
  "Inside the hull, thirteen transverse bulkheads divided the ship into watertight compartments.":
    "走进底舱，十三道厚实的横隔板将船体分隔为彼此独立的水密隔舱。",
  "Perfected by Chinese shipwrights since the Tang and Song dynasties, caulked nanmu bulkheads meant that if a reef breached one hold, seawater stayed trapped there while the ship sailed on—and each wall braced the wide hull like iron ribs.":
    "这项自唐宋成熟的造船绝技以桐油麻丝严密封缝：一旦某舱触礁进水，海水被锁死于单舱之内，整船依然不沉；横隔板更如巨肋般撑起宽阔船身。",
  "Stacked between the ribs rode the currency of Ming diplomacy.":
    "隔舱之间层层码放的，是大明通好万国的信物与补给。",
  "Kiln-fresh blue-and-white porcelain from Jingdezhen, bolts of Jiangnan silk, tea, ironware and sealed cisterns of fresh river water filled the holds—soon to be traded for Malabar pepper, frankincense and cobalt.":
    "景德镇新烧的青花大瓷瓮、江南织锦、茶叶铁器与密封甘泉水柜充盈舱底——它们将在西洋各港换回胡椒、乳香、龙涎香与苏麻离青钴料。",

  // Act 6: S_STRAIT (1407 Battle of Palembang)
  "Zheng He sought peaceful trade, yet his armada carried bronze cannon—and in 1407 had to use them.":
    "郑和奉行和平通商，但船队并非没有锋芒——永乐五年（1407），铜铳在旧港海峡轰然开火。",
  "On the first voyage home through Sumatra’s Palembang Strait, pirate warlord Chen Zuyi—who had plundered passing ships for years—feigned surrender while massing fifteen vessels to ambush the treasure fleet at night.":
    "首航返程途经苏门答腊旧港（今巨港）时，盘踞海峡劫掠商旅多年的海盗首领陈祖义诈降，暗中集结十五艘贼船企图夜袭宝船编队。",
  "Warned in advance, Zheng He launched a windward fire attack that shattered the pirate fleet.":
    "郑和获当地华人施进卿密报，将计就计，乘夜风发起顺风火攻与铜铳齐射。",
  "Fire-arrows and bronze breech-loading cannon ignited ten pirate hulls in the narrow strait, killing over five thousand raiders and taking Chen Zuyi alive back to Nanjing. For decades afterward, the strait stayed open to every merchant sail.":
    "火箭、火罐与碗口铜铳在狭窄水道中引燃十余艘贼船，歼敌五千余人，生擒陈祖义押解回京。此后数十年间，南洋咽喉水道商旅畅行无阻。",

  // Act 7: S5 (Interactive 12-Finger Qianxingban)
  "Once beyond Sumatra into the open Indian Ocean, coastlines vanished. Navigators steered by a magnetic water compass by day and twelve small squares of ebony by night: the Qianxingban, or star-board. Hold a board at arm’s length between horizon and the North Star—each ‘finger’ of width fixed a known latitude.":
    "驶出苏门答腊进入浩瀚印度洋后，陆影尽失。火长白昼凭二十四山水罗盘定向，入夜则举起十二块大小递进的乌木方板——“牵星板”。将木板下缘平贴海平线、上缘切齐北辰星，指距高低便精确锁定了船队所在的纬度。",
  "At twelve fingers Polaris stood high outside Fujian; by one finger near Borneo it barely cleared the waves. Combined with measured watch-incense speed, Ming pilots hit Ceylon and East Africa across thousands of miles of open water.":
    "十二指对应福建长乐外海的高悬北辰，南下至渤泥赤道边缘则仅余一指贴浪。凭借“过洋牵星”与更香计程，大明舟师在万里重洋上分毫不差地直抵锡兰与东非。",

  // Act 8: S8 (Malacca Anchorage Orbit)
  "At the narrow waist of Malacca, Zheng He built a fortified wooden depot—the Guanchang.":
    "在扼守两洋咽喉的满剌加，郑和立起木城栅栏与仓廪，设立“官厂”中枢。",
  "Because ships had to wait months for the seasonal monsoon winds to reverse, Malacca became the armada’s central storehouse and assembly point, helping a young port kingdom grow into Southeast Asia’s greatest emporium.":
    "远洋帆船必须随半年一换的季风往返，满剌加官厂由此成为大明船队囤积钱粮、修缮船只与分遣支队的基地，也助推这座新兴港国崛起为东南亚头号商埠。",
  "Under lantern light in one bay lay ships from China, Java, India and Arabia.":
    "暮色宫灯之下，中国宝船、爪哇木舟与阿拉伯三角帆共泊一湾。",
  "Detachments waited here for detachments returning from Bengal or Siam before re-forming the grand fleet for the long leap west across the Bay of Bengal.":
    "各路分棕支队在此汇合休整，静候东北季风起时，再度结阵横越孟加拉湾直趋西洋。",

  // Act 9: S9 (Calicut Diplomatic Trade)
  "Ten days west of Ceylon lay Calicut, the great pepper capital of India’s Malabar Coast—and the destination of every first voyage.":
    "自锡兰山乘风西行十昼夜，便抵印度马拉巴尔海岸的香料之都——西洋古里。",
  "Here Zheng He erected a stone pavilion stele inscribed: ‘More than a hundred thousand li from China, the peoples share one harmony.’ Ming envoys bestowed official seals without seizing a fort or taxing a harbour.":
    "郑和在此立起镇国碑亭，镌刻“其国去中国十万余里，民物咸若，熙嗥同风”。大明使团颁赐印诰冠服，却不筑一堡、不夺寸土、不征港税。",
  "Trade at Calicut was settled not by cannon, but by a clasp of hands.":
    "在古里海岸，巨额贸易不是靠火炮强迫，而是以“击掌”一锤定音。",
  "As chronicler Ma Huan recorded on deck, local brokers and Ming officials calculated silk and pepper prices down to the finest fraction in front of witnesses, clapped hands once, and never broke the price afterward.":
    "随航通事马欢在《瀛涯胜览》中亲历记载：大明官员与当地哲地商人当众议定丝绸、青花瓷与胡椒比价，毫厘算清后彼此击掌为誓，此后任凭市价涨跌，绝不悔改。",

  // Act 10: S11 (East Africa & Malindi)
  "From the fourth voyage onward, the red sails pushed past Arabia to the Swahili cities of East Africa.":
    "自第四次下西洋起，朱砂红帆越过阿拉伯海，直抵东非斯瓦希里诸城邦。",
  "Crossing more than six thousand nautical miles from Nanjing, Ming squadrons anchored off Mogadishu, Barawa and Malindi—trading porcelain shards that still wash onto Kenyan beaches six centuries later.":
    "跨越距南京逾六千海里的重洋，大明分舰队先后泊靠木骨都束（摩加迪沙）、卜剌哇与麻林迪——六百年后的今天，肯尼亚海滩仍能拾到当年的大明青花瓷片。",
  "From Malindi came ambassadors bearing a gentle, towering creature China called the Qilin.":
    "麻林迪使臣随宝船东来，献上一头温顺高耸的异兽——明人惊呼其为瑞兽“麒麟”。",
  "It was an African giraffe—whose Somali name ‘giri’ sounded uncannily like Qilin, the mythical beast of peace. Envoys from more than thirty kingdoms travelled voluntary passage aboard the treasure ships to Nanjing and Beijing.":
    "那其实是非洲长颈鹿，索马里语读音“Giri”恰与汉字“麒麟”相谐。二十八年间，三十余国使臣与国王自愿搭乘宝船访华，创下古代世界最辽阔的和平外交盛景。",

  // Act 11: S12 (Monsoon Gale)
  "Yet twenty-eight years across two oceans exacted a relentless human price.":
    "然而二十八载两洋往返，沧海从未停止索取生命的代价。",
  "Caught between shifting monsoons in the Bay of Bengal and Arabian Sea, mountain swells snapped hardwood spars and lightning split the dark; thousands of sailors were buried in foreign ports from Champa to Ceylon, never seeing the Yangtze again.":
    "在孟加拉湾与阿拉伯海交替肆虐的季风风暴中，如山涌浪折断硬木桅桁，闪电撕裂夜空；数以千计的大明水手病逝或殉职异乡，长眠于占城至锡兰的海岸，再未见故国江潮。",

  // Act 12: S10 (1433 Admiral's Cabin)
  "In 1433, on the homeward leg of his seventh voyage, sixty-two-year-old Zheng He died at sea off Calicut.":
    "宣德八年（1433），第七次下西洋返航途中，六十二岁的郑和在古里外海病逝于宝船之上。",
  "His body was committed to the Indian Ocean he had crossed for nearly three decades, while Deputy Commander Wang Jinghong brought the great fleet home to Liujiagang that July—and a symbolic tomb was laid on Niushou Hill outside Nanjing.":
    "这位驰骋沧海近三十载的统帅魂归印度洋，副使王景弘于当年七月率船队安返太仓刘家港，南京牛首山南麓只留下一座衣冠冢。",
  "When the seventh fleet dropped anchor, Ming China turned inward—and never sent another.":
    "第七次船队落锚之后，大明朝廷将目光转向北方长城，再未派出一支远洋宝船队。",
  "With the capital moved north to Beijing to face Mongol cavalry and treasury costs rising, court scholars halted ocean expeditions. The giant hulls rotted at Nanjing, leaving Ma Huan’s accounts and the twenty-foot ‘Zheng He Sea Chart’ glowing in quiet archives.":
    "迁都北京防御北方边患与国库重负令朝臣决意罢止下西洋。巨型宝船在南京船坞渐次朽坏，唯有马欢《瀛涯胜览》与长卷《郑和航海图》在尘封档册中静静留存。",

  // Act 13: S13 (Epilogue)
  "Sixty-five years after the last treasure ship came home, three small Portuguese vessels rounded Africa into the same Indian Ocean.":
    "最后一艘大明宝船归港六十五年后，达·伽马的三艘葡萄牙帆船绕过好望角，驶入了同一片印度洋。",
  "Where Zheng He had come with 27,800 men, stone steles and clapped-hand trade, European empires arrived with fortresses and permanent naval monopoly—remaking the modern world along sea lanes Ming pilots had already charted.":
    "在郑和曾率两万七千余人立碑通商、击掌定价的航路上，欧洲殖民帝国筑起炮台、垄断海权，改写了近代世界格局——而那些针路与季风，大明舟师早已绘入海图。",
  "History turned on a choice: China had the ships to rule every ocean, and chose instead to furl its sails.":
    "历史在此悄然分岔：大明曾拥有纵横四海的巨舰，最终却选择收起风帆。",
};

export function zhEpilogue(years: number): string {
  return `当年南京龙江宝船厂的遗址与水池至今仍静卧长江之畔。距永乐三年刘家港万帆初启已过去 ${years} 年，那幅长逾二十尺的《郑和航海图》，依然记录着人类首次和平跨越重洋的航迹。`;
}
