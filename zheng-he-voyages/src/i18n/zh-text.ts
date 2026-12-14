/**
 * [INPUT]: 无外部依赖；依据《明实录》《瀛涯胜览》《天妃灵应之记》碑与《武备志·郑和航海图·过洋牵星图》校勘中英双语文案。
 * [OUTPUT]: 提供 ZH_MAP 精确双语词典、ZH_HOIST_CLAUSES 过洋牵星指高阈值分句、ZH_STAR_PORTS 十二指实测针路表与 zhEpilogue 终幕文案。
 * [POS]: i18n/ 中文语言资源与史实校勘真源，被 i18n/index.ts 消费。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */
export const ZH_HOIST_CLAUSES: ReadonlyArray<readonly [number, string]> = [
  [0, "牵木为尺，仰测北辰："],
  [1, "一指龙涎，"],
  [4, "四指小葛兰，"],
  [7, "七指丁得把昔，"],
  [9, "九指葛儿得风，"],
  [11, "十一指沙姑马，"],
  [12, "十二指北望忽鲁谟斯。"],
];

// 严格按《武备志·过洋牵星图》（1 指 ≈ 1°36′）实测高度序列校订（忽鲁谟斯原图载十四指，超出十二块主方板）
export const ZH_STAR_PORTS: string[] = [
  "一指 · 南巫里洋龙涎屿（《牵星图》一指平水）",
  "二指 · 官屿溜（马尔代夫北礁航道）",
  "三指 · 锡兰山别罗里（横渡孟加拉湾收港）",
  "四指 · 小葛兰与柯枝（印度西南马拉巴尔岸）",
  "五指 · 西洋古里外海（卡利卡特香料锚地）",
  "六指 · 木骨都束北洋（东非赤道以北针路）",
  "七指 · 丁得把昔（《牵星图》七指平水开洋处）",
  "八指 · 阿丹红海口（北纬 12°48′ 实测吻合）",
  "九指 · 葛儿得风（《航海图》九指收索马里东角）",
  "十指 · 佐法儿乳香岸（阿拉伯海南岸）",
  "十一指 · 阿曼沙姑马山（《牵星图》17°36′ 平水）",
  "十二指 · 忽鲁谟斯南门户（至忽鲁谟斯加小牌达十四指）",
];

export const EN_STAR_PORTS: string[] = [
  "1 finger · Lambri & Pulau Weh (Chart: 1 finger)",
  "2 fingers · Guanyuliu (Northern Maldives)",
  "3 fingers · Beruwala, Ceylon",
  "4 fingers · Quilon & Cochin, Malabar",
  "5 fingers · Calicut Roadstead",
  "6 fingers · Sea North of Mogadishu",
  "7 fingers · Deogarh (Chart: 7 fingers departure)",
  "8 fingers · Aden, Mouth of the Red Sea",
  "9 fingers · Cape Guardafui (Chart: 9 fingers)",
  "10 fingers · Dhofar Frankincense Coast",
  "11 fingers · Oman Ras ash-Shajar (Chart: 17°36′)",
  "12 fingers · Approach to Hormuz (14 fingers at port)",
];

export const ZH_MAP: Record<string, string> = {
  // Locations (#loc)
  "Liujiagang Anchorage": "太仓刘家港",
  "From the Yangtze to East Africa": "自南京宝船厂至东非海岸",
  "Aboard the Flagship, Liujiagang": "太仓刘家港 · 帅船尾楼",
  "Above the Treasure Fleet": "混合编队正上空",
  "Scale and Formation": "宝船尺度考辨与编队分工",
  "Ahead of the Ming Armada": "大明船队右前方 · 东海至南海",
  "Below the Waterline · Bulkhead Hold": "水线以下 · 水密隔舱货舱",
  "Palembang Strait, Sumatra": "三佛齐旧港（今苏门答腊巨港）",
  "Foredeck Star Platform": "阿拉伯海 · 前甲板过洋牵星",
  "Malacca Depot Anchorage": "满剌加官厂锚地",
  "Off Calicut, Malabar Coast": "西洋古里国（今印度科泽科德）",
  "Off Malindi, East Africa": "东非木骨都束至麻林地外海",
  "Night Gale, Indian Ocean": "孟加拉湾至阿拉伯海 · 季风惊涛",
  "The Admiral’s Cabin, 1433": "宣德八年 · 宝船官舱灯下",
  "Now": "此刻",

  // Hints & Interactive UI
  "Drag to compare fleets": "拖动滑块对比船队规模",
  "Tap, or drag to sight Polaris": "点击或拖动滑块逐指测星",
  "Drag to orbit": "拖动旋转环视锚地",
  "Tap to continue": "轻点继续",
  "Click or press space to continue": "点击或按空格键继续",
  "<b>19°12′</b>12 fingers · North Arabian Sea (14 at Hormuz)": "<b>19°12′</b>十二指 · 忽鲁谟斯南门户（入港十四指）",

  // Boot & Loader steps
  "Checking your device": "正在检测设备",
  "Laying keels at Nanjing Treasure Shipyard": "于南京宝船厂铺设巨舶龙骨",
  "Stepping masts & bamboo lug sails": "竖立多桅并张挂竹篾硬帆",
  "Sealing watertight bulkheads": "桐油麻丝封固水密隔舱与水柜",
  "Lighting the Admiral’s chart cabin": "点亮尾楼官舱宫灯与二十四山水罗盘",
  "Drawing the Mao Kun sea chart": "绘测《武备志·郑和航海图》亚非针路",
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
  "Nanjing · Liujiagang": "南京宝船厂 · 刘家港",
  "Champa": "占城",
  "Palembang": "旧港",
  "Malacca": "满剌加",
  "Ceylon": "锡兰山",
  "Calicut": "古里",
  "Hormuz": "忽鲁谟斯",
  "Aden": "阿丹",
  "Malindi · East Africa": "麻林地 · 慢八撒",
  "The Ming Treasure Armada": "大明下西洋主力舟师",
  "<b>62</b>Large treasure ships (over 200 vessels in all)": "<b>62</b>《明实录》载首航大号宝船（全队逾二百艘）",
  "<b>27,800</b>Officials, navigators, troops & artisans": "<b>27,800</b>官校、旗军、火长、通事、医士与工匠",
  "NE Monsoon &rarr;": "冬季东北季风 &rarr;",
  "<b>3</b>Columbus’s squadron, 1492 (87 men)": "<b>3</b>1492 哥伦布船队（仅 87 人）",
  "Santa María · ~26m (ghost: ~70m Ming treasure ship)": "圣玛丽亚号约 26 米（虚影为考证主力宝船尺度）",
  "Central Flagship · Multi-masted Baochuan": "中军帅船 · 多桅大号宝船",
  "Escort warships & horse transports on flanks": "两翼战座船与马船护卫编队",
  "<b>24</b>Grain & freshwater supply ships": "<b>24</b>粮船与水船 · 远洋自给补给",
  "Chen Zuyi’s pirate fleet (17+ vessels)": "陈祖义旧港船队（焚十艘、获七艘）",
  "Windward fire attack & bronze Wankouchong": "大明顺风火攻与碗口铜铳射界",
  "Zheng He’s Flagship": "郑和帅船（内官监正使座船）",
  "Malacca fortified Guanchang depot": "满剌加官厂 · 候风转运木城",
  "Supply & horse ships awaiting the monsoon": "驻泊候风的马船与粮船支队",
  "Calicut Stele (1407) · ‘100,000 li from China’": "永乐五年古里碑亭 · “去中国十万余里”",

  // Act 0: S_MAP (Macro Historical Opening)
  "On 11 July 1405—eighty-seven years before Columbus—the Yongle Emperor ordered a vast Ming armada to the Western Ocean.":
    "永乐三年六月十五（1405 年 7 月 11 日）——哥伦布横渡大西洋八十七年前，明成祖朱棣颁诏遣使“下西洋”。",
  "Per the Ming Veritable Records, sixty-two great treasure ships formed the core of over two hundred vessels carrying 27,800 men. Built at Nanjing’s Treasure Shipyard, they assembled at Liujiagang and waited at Changle’s Wuhumen for the winter northeast monsoon.":
    "据《明太宗实录》与长乐《天妃灵应之记》碑，船队含大号宝船六十二艘（全队逾二百艘）、官兵两万七千八百余人；于南京宝船厂建成出龙江关，至太仓刘家港集结，再赴福建长乐太平港伺冬季东北季风，由闽江口五虎门放洋。",
  "Across twenty-eight years, seven imperial expeditions sailed clear across the Indian Ocean.":
    "此后二十八年间，大明舟师七度奉使，航迹横贯南海与整片印度洋。",
  "Crossing the ‘Western Ocean’—Ming geography’s term for waters west of Sumatra—they visited over thirty polities from Champa, Java and Malacca to Ceylon, Calicut, Hormuz, Aden and the Swahili coast of East Africa.":
    "明人以苏门答腊北端以西的大洋为“西洋”。船队先后造访占城、爪哇、满剌加、锡兰山、古里、波斯湾忽鲁谟斯、红海口阿丹，远达东非木骨都束、卜剌哇与麻林地等三十余国。",
  "As Zheng He’s own Changle inscription stated, their mission was ‘to proclaim virtue and treat distant peoples with kindness.’":
    "如郑和亲立《天妃灵应之记》碑所言，远航旨在“赍币往赉之，所以宣德化而柔远人也”。",
  "They established no settler colonies, instead binding Asia and East Africa into an unprecedented network of state diplomacy, navigation charts and regulated maritime trade.":
    "船队未在海外建立任何殖民领地，而是以朝贡册封、官方互市与精准针路，将东亚至东非连入空前辽阔的海洋秩序。",

  // Act 1: S_DAWN (Liujiagang Assembly)
  "At Liujiagang on the Yangtze estuary, crimson-and-ochre bamboo sails gathered for sacrifice to Tianfei, Goddess of the Sea.":
    "太仓刘家港江海交汇处，朱漆巨舶列阵江面，祭告海神天妃后扬帆南下候风。",
  "Viewed from the high stern pavilion of the flagship, dozens of multi-masted Fuchuan hulls rode the tide—coated below the waterline in white tung-oil lime putty against shipworms.":
    "自帅船高耸尾楼远眺，数十艘多桅巨舶排开，船壳上施朱墨油漆，水线以下涂满桐油调和的雪白蛎灰以防海虫蛀蚀。",
  "In command stood Grand Eunuch Zheng He—wearing the inner-court Sanshan cap and imperial woven-gold python robe.":
    "伫立帅台的正使，是头戴内臣三山帽、身着钦赐大红织金蟒衣与白玉带的内官监太监郑和。",
  "Born Ma He in 1371 to a Muslim family in Yunnan—whose father and grandfather had both made the pilgrimage to Mecca—he entered Prince Zhu Di’s household as a boy captive, distinguished himself in battle, and earned the surname Zheng in 1404.":
    "他生于 1371 年云南昆阳回族世家，祖与父皆曾远赴天方（麦加）朝觐；幼年于明军平滇时入燕王府，在靖难之役立功，永乐二年获朱棣亲书赐姓“郑”。",
  "Beside soldiers sailed navigators (Huozhang), shipwrights, physicians and Arabic interpreters.":
    "随舰除都指挥、千百户官军外，更配有掌罗盘牵星的“火长”、船匠、医士，以及马欢、费信、巩珍等通晓番语的通事与书手。",
  "Riding the river tide out of Liujiagang, the fleet coasted south to Changle in Fujian—waiting for winter’s northeast gale to push them toward Champa.":
    "船队乘潮驶出刘家港转赴福建长乐驻泊，待冬月东北季风劲吹，便自五虎门十昼夜直抵占城新州港。",

  // Act 2: S_CHART (Mixed Fleet Organization)
  "From above, the expedition was organized not as uniform warships, but as a specialized mixed armada.":
    "从高空俯瞰，下西洋舟师并非单一战舰，而是一支多船型严密分工的混合特混舰队。",
  "Large multi-masted treasure ships carried envoys, imperial edicts, silk and porcelain at the core, escorted by fast horse transports, grain carriers, freshwater ships and patrol warships.":
    "大号宝船居中搭载使团、诏敕与丝瓷重礼；外围协同编组马船（兼运战马与大宗物资）、粮船、专储淡水的甘泉水船，以及机动护航的战座船。",

  // Act 3: S3 (Scale Historiography & Formation Slider)
  "Even by conservative naval-engineering estimates, a Ming treasure ship dwarfed fifteenth-century European explorers.":
    "即便按当代船舶工程最审慎的考证尺度，大明宝船仍远超十五世纪欧洲探险帆船。",
  "Columbus crossed the Atlantic in 1492 with three small vessels and 87 men; Santa María was roughly 26 metres long. While the History of Ming records 44-zhang (~130m) hulls, modern shipwright scholarship places main ocean treasure ships around 60 to 75 metres—still several times Santa María’s displacement.":
    "1492 年哥伦布横渡大西洋仅率三艘小船与 87 人，旗舰“圣玛丽亚号”长约 26 米。《明史》记宝船“修四十四丈”，现代造船史学界考证主力远洋宝船实长约 60 至 75 米——排水量仍达哥伦布旗舰的数倍至十余倍。",
  "Coordinated by flags, gongs and night lanterns, the fleet sustained 27,800 people across open oceans.":
    "昼凭旗帜铜锣、夜借桅顶灯笼号令，庞大混合船队得以在重洋之上协同航行。",
  "Fast vanguard ships sounded reefs ahead while supply vessels ferried grain and fresh water—allowing main squadrons and detached sub-fleets (Fenzong) to link dozens of Indian Ocean ports.":
    "前哨快船探水测礁，粮船与水船保障数月远航补给；主力与“分棕”支队在各枢纽港分合穿插，织就横跨两洋的航网。",

  // Act 4: S_CATCH (Fuchuan & Bamboo Lug Sails)
  "Chinese ocean junks combined deep-V Fuchuan hulls with bamboo-battened lug sails.":
    "中国远洋巨舶之所以能驾驭季风重洋，仰仗深底福船船型与竹篾硬帆。",
  "Stiffened by horizontal bamboo ribs and controlled by multi-strand sheet fans, balanced lug sails stayed taut across quartering winds, could be reefed section by section in squalls, and kept pulling even if torn.":
    "十几道横贯竹篾将帆面撑作立体翼面，辅以船尾多股缭绳精准控角；遇骤风可逐节降帆减压，纵使局部破损仍能受风推进。",
  "At the stern hung a massive axial rudder that could be raised in shoals or lowered deep at sea.":
    "船尾悬设巨型升降木柁，入浅滩海峡提柁防触，出深洋大浪下放稳向；南京宝船厂遗址曾出土长达十一米的明代巨型舵杆。",
  "And inside the hull lay a structural invention Western shipbuilding would not adopt for centuries.":
    "而在水线以下的船壳内部，更藏着领先西方造船界数百年的一项核心结构发明。",

  // Act 5: S_HOLD (Watertight Bulkheads)
  "Transverse nanmu bulkheads divided the lower hull into independent watertight compartments.":
    "厚实的横隔板将底舱分隔为十余道彼此独立的水密隔舱。",
  "Documented in Chinese wrecks from Quanzhou to Penglai and noted by Marco Polo, caulked bulkheads trapped flooding inside a single breached bay while acting as transverse ribs that stiffened the broad hull.":
    "这项为泉州宋船等考古实证并令马可·波罗赞叹的工艺，以桐油蛎灰麻丝严密封缝：单舱触礁进水绝不漫延全船，横隔板更如巨肋般赋予宽阔船体极高抗扭强度。",
  "Stowed between the bulkheads rode imperial gifts and trade goods bound for thirty kingdoms.":
    "隔舱之间层层码放的，是大明颁赐诸国与官方互市的信物与货殖。",
  "Blue-and-white Jingdezhen porcelain, Jiangnan silks, tea, ironware and copper coin strings ballasted the keel—to return laden with Malabar pepper, incense, sappanwood and imported cobalt pigment.":
    "景德镇官民窑青花瓷器、江南丝绸织锦、铜钱铁器与密封淡水柜压稳底舱；返航时则满载西洋胡椒、苏木、乳香、龙涎香与烧制永宣青花的“苏麻离青”钴料。",

  // Act 6: S_STRAIT (1407 Battle of Palembang)
  "On the first voyage home in 1407, pirate chief Chen Zuyi plotted a night ambush at Palembang.":
    "永乐五年（1407）首航返程途经三佛齐旧港（今苏门答腊巨港），盘踞海峡的陈祖义诈降潜谋夜袭。",
  "Originally from Chaozhou in Guangdong, Chen had seized old Srivijaya’s strait and raided envoys. Warned secretly by local overseas-Chinese leader Shi Jinqing, Zheng He prepared his warships for a counterstrike.":
    "原籍广东潮州的陈祖义聚众劫掠过往贡使商舶。郑和获当地广东侨领施进卿密报，当即严阵设伏、将计就计。",
  "Using windward fire attacks and bronze Wankouchong cannon, Zheng He burned ten pirate ships and captured seven.":
    "明军乘风纵火并齐射碗口铜铳，据《明太宗实录》载：“杀贼党五千余人，烧贼船十艘，获其七艘，生擒陈祖义等三人。”",
  "Chen Zuyi was brought back to Nanjing for execution, and the Ming court established the Old Port Pacification Commission under Shi Jinqing—securing the southern sea passage between the oceans.":
    "陈祖义押回南京伏诛，明廷随即在当地设“旧港宣慰使司”，命施进卿为宣慰使，彻底肃清了连通南海与印度洋的咽喉水道。",

  // Act 7: S5 (Interactive 12-Finger Guoyang Qianxing)
  "Crossing the open Indian Ocean west of Sumatra—what pilots called ‘Guoyang’—sailors steered by a 24-azimuth water compass and twelve graduated ebony squares: the Qianxingban. Held at arm’s length between sea horizon and Polaris, each ‘finger’ equalled roughly 1°36′ of stellar altitude, fixing latitude across open water.":
    "自苏门答腊龙涎屿西出浩瀚印度洋，舟师称为“过洋”。白昼凭二十四山水罗盘定向，入夜则手执十二块大小递进的乌木方板“牵星板”（另附象牙四角小牌），下缘平贴水天线、上缘切齐北辰星：一指约合 1°36′，指距高低即锁定船队所在纬度。",
  "The four surviving Star-Sighting Charts in the Wubei Zhi record exact altitudes: one finger off Pulau Weh, seven fingers departing India’s Deogarh, eleven fingers (17°36′) at Oman’s Ras ash-Shajar, and fourteen fingers entering Hormuz—pairing Polaris in the north with the Southern Cross (‘Lantern Star’) near the equator.":
    "《武备志》所存四幅《过洋牵星图》保留了实测真值：龙涎屿北辰一指平水，印度丁得把昔开洋七指，阿曼沙姑马山十一指（17°36′），至波斯湾口忽鲁谟斯达十四指；近赤道处更以北辰与南天十字架（灯笼骨星）南北互校，精准横渡阿拉伯海。",

  // Act 8: S8 (Malacca Guanchang Depot)
  "At Malacca’s narrow strait, Zheng He erected a palisaded timber depot—the Guanchang.":
    "在扼守两洋通道的满剌加，郑和筑起重栅木城与四角更楼，设立“官厂”基地。",
  "Because Indian Ocean voyages were governed by semi-annual monsoon reversals, Malacca served as the fleet’s central storehouse for grain, treasure and ship repairs—and Ming recognition elevated Malacca into Southeast Asia’s premier sultanate port.":
    "因远洋帆船须随半年一换的冬夏季风往返，满剌加官厂成为船队屯储钱粮、修船候风与会合分棕支队的总站；大明的册封庇护亦助推满剌加崛起为东南亚头号国际商港。",
  "In one lantern-lit roadstead anchored Chinese treasure junks, Javanese coasters and Indian Ocean dhows.":
    "暮色宫灯映照的海湾内，大明宝船、南洋木舶与西印度洋三角帆商船共泊一处。",
  "Sub-fleets returning from Siam or Bengal reassembled here before riding the northeast monsoon west toward Ceylon and India.":
    "分遣往暹罗、榜葛剌的支队在此归队合棕，待东北季风起时再度扬帆西越孟加拉湾。",

  // Act 9: S9 (Calicut 1407 Stele & Clapped-Hand Trade)
  "At Calicut on India’s Malabar Coast—terminus of the first three voyages’ main trunk—Zheng He erected a commemorative pavilion stele in 1407.":
    "在首航终点、印度马拉巴尔海岸香料之都西洋古里，郑和于永乐五年（1407）立起纪念碑亭。",
  "Recorded by interpreter Ma Huan in Yingyai Shenglan, its inscription read: ‘More than a hundred thousand li from China, people and things flourish alike in shared peaceful harmony (Xi-Hao-Tong-Feng), carved in stone forever.’":
    "据通事马欢《瀛涯胜览》记载，碑文镌刻：“其国去中国十万余里，民物咸若，熙皞同风，刻石于兹，永示万世。”使团颁赐银印冠服，不筑炮台、不占寸土。",
  "Wholesale trade at Calicut was sealed not by coercion, but by a public clasp of hands.":
    "古里海岸的大宗官方互市不靠武力胁迫，而是以当众“击掌”一锤定音。",
  "Two local Chetty brokers boarded to appraise every silk bolt and porcelain crate with Ming officials, reckoned pepper and gem prices on fingers and abacus before witnesses, clapped hands once, and never altered the bargain regardless of market swings.":
    "当地哲地巨商登船与明朝官员逐件验看丝锦瓷器，当众折算胡椒与宝石比价，毫厘议定后双方击掌立约，此后任凭市价涨跌，绝无悔改。",

  // Act 10: S11 (1414–1419 Bengal/Malindi Qilin & East Africa)
  "In 1414 Bengal re-gifted an African giraffe to Nanjing; in 1415 envoys from Malindi brought another directly from East Africa.":
    "永乐十二年（1414）榜葛剌率先转献非洲长颈鹿，次年东非麻林国遣使直贡京师——明人视其为瑞兽“麒麟”。",
  "Known in Arabic as zarāfah and in Somali as giri—sounding close to Qilin—these embassies prompted Zheng He’s fifth (1417–1419) and sixth (1421–1422) voyages to escort envoys all the way to the Swahili coast.":
    "长颈鹿阿拉伯语称“祖剌法”，索马里语“Giri”恰与汉字“麒麟”谐音。为护送各国使臣归国，第五次（1417—1419）与第六次（1421—1422）下西洋分舰队横越阿拉伯海，直抵东非海岸。",
  "Ming squadrons anchored off Mogadishu, Barawa, Malindi and Mombasa, more than six thousand nautical miles from Nanjing.":
    "大明红帆先后泊靠木骨都束（摩加迪沙）、卜剌哇、麻林地与慢八撒（蒙巴萨），距南京逾六千海里。",
  "Ambassadors from over thirty kingdoms took voluntary passage aboard the treasure ships to China, while Ming celadon and blue-and-white shards entered East African pillar tombs and museum collections.":
    "二十八年间三十余国使节乃至国王自愿搭乘宝船访华；肯尼亚与坦桑尼亚海岸遗址出土的大明龙泉青瓷与永宣青花，至今见证着这段和平航程。",

  // Act 11: S12 (Monsoon Peril)
  "Across twenty-eight years, open-ocean monsoons and tropical disease took a heavy toll on the crews.":
    "然而二十八载重洋往返，狂暴季风与热带疾疫亦令无数舟师官兵长眠大海。",
  "Caught in seasonal cyclones between Ceylon and Arabia, giant waves battered hulls and lightning split the dark; thousands of Ming sailors died on duty and were buried in overseas ports from Champa and Malacca to Calicut.":
    "在孟加拉湾与阿拉伯海的风暴巨浪中，桅折帆裂、雷电交加；数以千计的大明水手与军士殉职或病殁异域，葬于占城、满剌加至古里的海岸，再未归还故土。",

  // Act 12: S10 (1421–1433 Final Voyage & Cabin Archives)
  "After the Ming capital moved north to Beijing in 1421, court policy shifted toward northern frontier defense.":
    "永乐十九年（1421）正式迁都北京后，帝国战略重心北移长城边防，财政与朝议渐次转向停罢远航。",
  "The Hongxi Emperor suspended expeditions in 1424. Six years later, the Xuande Emperor commissioned sixty-year-old Zheng He for one final seventh voyage (1430–1433)—and in early 1433, returning from Calicut, Zheng He died at sea at age sixty-two.":
    "1424 年仁宗即位诏停宝船；宣德五年（1430）宣宗特命六十岁的郑和第七次奉使西洋。宣德八年（1433）春返航古里途中，六十二岁的郑和病逝船上，副使王景弘率队于七月归抵太仓，南京牛首山赐建衣冠墓。",
  "No eighth treasure armada ever sailed; later in the Chenghua era, officials hid the court’s voyage dossiers.":
    "第七次船队归国后再无第八次远航；成化年间兵部官员刘大夏更藏毁下西洋旧档，以阻重开耗费巨万的远征。",
  "Yet the knowledge survived: Ma Huan, Fei Xin and Gong Zhen published eyewitness chronicles, and Mao Yuanyi preserved the twenty-foot ‘Zheng He Sea Chart’ and four Star-Sighting diagrams in his 1621 Wubei Zhi.":
    "所幸航海真知并未湮灭：马欢《瀛涯胜览》、费信《星槎胜览》、巩珍《西洋番国志》流传于世，茅元仪更在 1621 年《武备志》中完整保存了二十尺《郑和航海图》与四幅《过洋牵星图》。",

  // Act 13: S13 (Epilogue)
  "Sixty-five years after the seventh fleet returned, Vasco da Gama’s three Portuguese ships rounded Africa into Calicut.":
    "宣德八年最后一支宝船队归港六十五年后，达·伽马率三艘葡萄牙帆船绕过好望角，驶抵同一座古里港。",
  "Guided across the Arabian Sea by local Indian Ocean pilots along monsoon lanes Ming navigators had charted decades earlier, European powers came with permanent forts and naval monopoly—opening an age of global maritime empires.":
    "借印度洋引水人指点、循大明舟师早已绘入《牵星图》的季风航路横渡阿拉伯海后，欧洲列强以殖民炮台与武装垄断控制海权，开启了近代全球海洋帝国时代。",
  "History turned on a strategic choice: fifteenth-century China possessed the ships and astronomy to span every ocean, and chose instead to guard its continental frontier.":
    "历史在此分岔：十五世纪的中国曾拥有跨越重洋的巨舶与牵星术，最终却基于大陆帝国的边防与财政抉择，主动收起了远洋风帆。",
};

export function zhEpilogue(years: number): string {
  return `当年南京鼓楼中保村的明代宝船厂遗址与作塘水池至今仍静卧长江夹江之畔。距永乐三年奉诏造船启航已过去 ${years} 年，《武备志》中的《郑和航海图》与长乐《天妃灵应之记》石碑，依然镌刻着那段和平横渡重洋的真实航迹。`;
}
