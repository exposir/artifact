/**
 * [INPUT]: 无外部依赖；仅提供纯静态中英对照文案映射表。
 * [OUTPUT]: 提供 ZH_MAP 精确文案词典、ZH_HOIST_WORDS 旗语词组与 ZH_EPILOGUE 终幕文案模板。
 * [POS]: i18n/ 中文语言资源真源，被 i18n/index.ts 消费。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */
export const ZH_HOIST_WORDS: string[] = [
  "英格兰",
  "期望",
  "每",
  "一个",
  "人",
  "都将",
  "履行",
  "他的",
  "D",
  "U",
  "T",
  "Y",
];

export const ZH_MAP: Record<string, string> = {
  // Locations
  "The Quarterdeck": "后甲板",
  "Western Europe": "西欧海域",
  "On board HMS Victory": "胜利号战列舰上",
  "Above the two fleets": "两支舰队上空",
  "Ahead of the British line": "英国舰队正前方",
  "Victory’s mizzen mast": "胜利号后桅",
  "Victory’s gun deck": "胜利号炮舱甲板",
  "Above the battle": "战场正上空",
  "In the rigging of Redoutable": "可畏号桅杆索具间",
  "Below the waterline": "水线以下底舱",
  "Evening, off Cape Trafalgar": "傍晚 · 特拉法尔加角外海",
  "That night": "当夜",

  // Hints & UI
  "Drag to compare": "拖动滑块对比战术",
  "Tap, or drag the slider": "点击或拖动滑块逐面升旗",
  "Drag to orbit": "拖动旋转环视战场",
  "Tap to continue": "轻点继续",
  "Click or press space to continue": "点击或按空格键继续",
  "<b>16</b>Engage the enemy more closely": "<b>16</b>更紧密地接敌交战",

  // Boot & Loader steps
  "Checking your device": "正在检测设备",
  "Laying down sixty hulls": "铺设六十艘战舰龙骨",
  "Rigging Victory": "为胜利号装帆索具",
  "Running out the guns": "推出各层火炮",
  "Lighting the lantern below decks": "点亮底舱油灯",
  "Drawing the map and the chart": "绘制海图与战局图",
  "Raising the swell": "掀起大西洋涌浪",
  "Warming the shaders": "预热着色器",
  "Setting the type": "排布字幕字体",
  "Ready. Best with sound on.": "准备就绪，建议开启声音观看。",
  "This browser could not start 3D graphics": "当前浏览器无法启动 3D 图形",
  "Something failed while building the scene": "构建海战场景时发生异常",
  "The graphics context was lost": "图形上下文已丢失",
  "This film needs WebGL. Try a current version of Chrome, Safari or Firefox.": "本片需要 WebGL 支持，请使用最新版 Chrome、Safari 或 Firefox。",

  // World Labels (controller.ts)
  "Britain": "英国",
  "France": "法国",
  "Spain": "西班牙",
  "Cádiz": "加的斯",
  "Cape Trafalgar": "特拉法尔加角",
  "The French and Spanish fleet": "法西联合舰队",
  "<b>33</b>French and Spanish": "<b>33</b>法西联合舰队",
  "<b>27</b>British": "<b>27</b>英国舰队",
  "About five miles": "绵延约五英里",
  "Wind &rarr;": "风向 &rarr;",
  "Side by side, gun against gun": "并排对射，舷炮硬拼",
  "<b>10</b>Left behind": "<b>10</b>被甩在战场外",
  "Two British columns": "两路英国纵队",
  "Where the enemy’s guns can reach": "敌舰舷炮火力覆盖区",
  "Victory: no guns point forward": "胜利号：舰首无火炮",
  "Sailing away from the fight": "正远离战场的敌舰前锋",
  "Victory": "胜利号",
  "Second British column": "英国第二纵队",

  // Scene 0: S_MAP
  "In 1805, Napoleon Bonaparte ruled France and was at war with Britain.":
    "1805 年，拿破仑统治着法国，正与英国交战。",
  "He had the most powerful army in Europe, and for two years he had kept it camped on the French coast, ready to invade. But Britain is an island. He could not cross until his navy had driven off Britain’s.":
    "他坐拥欧洲最强大的陆军，在法国海岸屯兵两年，随时准备渡海入侵。但英国是一座岛屿——除非海军先驱散英国舰队，否则大军一步也跨不过海峡。",
  "His navy never managed it.":
    "他的海军终究没能做到。",
  "That summer his main fleet, made up of French ships and ships from his ally Spain, failed to reach the English Channel and took shelter in the Spanish port of Cádiz. In August Napoleon gave up waiting and marched his army away to fight Austria.":
    "那年夏天，由法国与盟友西班牙组成的联合主力舰队未能驶抵英吉利海峡，被迫退守西班牙港口加的斯。八月，拿破仑放弃等待，率陆军东进征讨奥地利。",
  "In October he ordered the fleet out of Cádiz, and the British were waiting.":
    "十月，他严令舰队驶出加的斯，而英国人早已守候在外。",
  "It left on 19 October, bound for the Mediterranean. Two days later a British fleet under Admiral Horatio Nelson caught it near Cape Trafalgar, on the south-west coast of Spain.":
    "舰队于 10 月 19 日启航驶向地中海。两天后，霍雷肖·纳尔逊海军中将率领英国舰队，在西班牙西南岸特拉法尔加角外海将其拦截。",

  // Scene 1: S_DAWN
  "At dawn on 21 October, the British saw sails all along the horizon.":
    "10 月 21 日拂晓，英国人看见海天线上帆影连绵。",
  "This is the view from HMS Victory, Nelson’s own ship. Ahead of her were thirty-three French and Spanish warships, sailing in a line.":
    "这是纳尔逊旗舰“胜利号”上的视角。前方三十三艘法西战列舰排成一道绵长战线。",
  "Horatio Nelson was the most famous sailor in Britain.":
    "霍雷肖·纳尔逊是全英国最负盛名的海军名将。",
  "He was 47. He had lost his right arm and the sight in one eye in earlier battles, and seven years before he had destroyed a French fleet at the Battle of the Nile.":
    "他时年 47 岁，早年征战已失去右臂与一只眼睛的视力；七年前，他曾在尼罗河海战中全歼一支法国舰队。",
  "He did not just want to win. He wanted to wipe out the enemy fleet.":
    "他要的不仅是一场胜利，而是彻底歼灭敌方舰队。",
  "As long as that fleet existed, Napoleon could bring his army back to the coast and try again. Nelson meant to make sure he never could.":
    "只要这支舰队尚存，拿破仑随时可以调回大军卷土重来。纳尔逊决意让他永无机会。",

  // Scene 2: S_CHART
  "From above, the two fleets looked like this.":
    "从高空俯瞰，两支舰队的态势如此。",
  "The French and Spanish ships, in red, were strung out in a line about five miles long. The British, in blue, had only twenty-seven ships against thirty-three, and were coming from the west with the wind behind them.":
    "红色标示的法西舰队拉成一条约五英里长的单纵阵；蓝色标示的英国舰队仅有二十七艘对抗三十三艘，正借西风从上风方向逼近。",

  // Scene 3: S3 (The Plan)
  "Warships of that time could only fire sideways.":
    "那个时代的战列舰，火炮只能向两侧齐射。",
  "Their cannon were set in rows along each side. So fleets normally fought in two parallel lines, side by side, firing until one gave up. Battles like that were slow and rarely destroyed anyone.":
    "火炮密布于左右两舷，因此传统海战总是两列战舰平行对射，直到一方退却。这种战法旷日持久，极少能全歼对手。",
  "Nelson planned to sail straight into the enemy line and break it.":
    "纳尔逊决定直插敌阵，将其拦腰斩断。",
  "His ships would attack in two columns and cut the line into three. The front third would be left sailing away, and the British could surround the rest before those ships had time to turn back.":
    "他将舰队分为两路纵队，把敌阵切为三段：前三分之一敌舰被远远甩开，在它们费力掉头之前，英军足以合围歼灭其余战舰。",

  // Scene 4: S_CATCH
  "The plan had one serious danger.":
    "这个大胆的计划藏着致命的风险。",
  "Sailing head-on, the leading British ships could not point their guns at the enemy, but the enemy could fire at them. They would be shot at without being able to shoot back until they reached the line.":
    "舰首直冲敌阵时，英国领航舰无法开火，却要迎着敌方全舷齐射硬闯——在冲抵战线之前，只能挨打不能还手。",
  "And that morning there was almost no wind.":
    "更糟的是，那天清晨几乎毫无风力。",
  "The British closed in at about three miles an hour or less, the speed of someone walking. The two fleets watched each other for six hours before a shot was fired.":
    "英国舰队以不到每小时三英里的速度缓缓逼近，如同行人漫步。第一发炮弹打响前，双方默默对峙了整整六个小时。",

  // Scene 5: S5 (Signal)
  "Just before the fighting began, Nelson sent a message to his whole fleet. It was spelled out in flags: each group of flags stood for a number, and each number stood for a word in a code book.":
    "开战前夕，纳尔逊向全舰队升起一道旗语：每组信号旗对应一个编号，每个编号对应密码本里的一个词。",
  "“Duty” was not in the code book, so it had to be spelled out letter by letter. The flags that went up last meant “Engage the enemy more closely.”":
    "密码本里没有“Duty（职责）”一词，只能逐字母拼出。最后高挂桅顶的信号旗意为：“更紧密地接敌交战。”",

  // Scene 6: S6 (Noon Fire)
  "At noon the French and Spanish ships opened fire.":
    "正午时分，法西联合舰队率先开火。",
  "The first shots were aimed at the other British column. Then Victory, leading her own, came within range. For about forty minutes she sailed slowly on under fire and could not fire a single gun in reply.":
    "炮火先落向另一路英国纵队；随后领航的胜利号驶入射程。整整四十分钟里，她在枪林弹雨中缓慢前行，一炮未发。",
  "Cannonballs tore her sails and smashed her steering wheel.":
    "实心炮弹撕裂风帆，击碎了她的舵轮。",
  "About fifty of her crew were killed or wounded before she fired a shot. With the wheel gone, she had to be steered from below deck.":
    "尚未还击一炮，舰上已有约五十名水兵阵亡或负伤。舵轮尽毁，船员只得转入底舱人力操舵。",

  // Scene 7: S7 (Gun Deck)
  "At last Victory reached the enemy line and passed behind the French flagship.":
    "终于，胜利号冲进敌阵，紧贴法国旗舰舰尾横穿而过。",
  "The stern was the weakest part of a wooden warship. It was mostly windows, and a cannonball fired through it could fly the whole length of the decks inside.":
    "舰尾是木质战列舰最脆弱的命门——那里几乎全是木窗，一发贯入的炮弹足以纵穿整层炮舱。",
  "As each of Victory’s guns came level with the stern, it fired.":
    "胜利号每一门火炮对准敌舰舰尾的瞬间，依次轰鸣。",
  "By the French officers’ own count, that one pass knocked out twenty of their flagship’s guns and killed or wounded hundreds of her crew. Nelson’s ships had broken the line.":
    "据法军军官自述，仅此一轮纵射便摧毁了旗舰二十门火炮，数百名船员死伤。纳尔逊成功斩断了敌阵。",

  // Scene 8: S8 (Melee)
  "Both British columns cut through, and the battle broke up into close fights.":
    "两路英国纵队双双破阵，海战化作残酷的近身混战。",
  "This was exactly what Nelson wanted. At very short range the British crews, who could load and fire faster, had the advantage.":
    "这正是纳尔逊期待的局面：在近在咫尺的距离上，装填更快、射速更高的英国炮手占据绝对优势。",
  "The front third of the enemy fleet was left out of the fight.":
    "敌方前三分之一舰队被彻底隔绝在战局之外。",
  "Those ships had already sailed past the gap. With so little wind it took them hours to turn around, so the British could attack the rest of the fleet two ships against one.":
    "那些战舰早已驶过缺口，微弱风力让它们数小时无法掉头，英军得以以二敌一围歼剩余敌舰。",

  // Scene 9: S9 (Redoutable & Shot)
  "Victory ended up locked against a French ship called Redoutable.":
    "胜利号与法国战舰“可畏号”死死绞缠在一起。",
  "The two ships were so close that their rigging tangled together. French soldiers with muskets climbed Redoutable’s masts and fired down onto Victory’s open deck.":
    "两舰近得帆索纠缠。手持滑膛枪的法军士兵爬上可畏号桅杆，居高临下向胜利号露天甲板倾泻子弹。",
  "Nelson was walking the deck in his admiral’s coat.":
    "纳尔逊身着海军将官礼服，在甲板上从容踱步。",
  "Four large stars were sewn on the chest, the badges of honours he had won, and they made him easy to pick out. One of the French marksmen was about fifteen metres away.":
    "胸前缝着四枚硕大的勋星，在硝烟中格外醒目。一名法军神枪手就在十五米外的高桅上瞄准了他。",
  "At a quarter past one, a musket ball hit Nelson in the shoulder.":
    "下午一点一刻，一颗火枪弹击中纳尔逊的肩部。",
  "It cut through his lung and broke his spine. He was carried below deck, and he knew straight away that he would not survive.":
    "子弹穿透肺部、击碎脊椎。他被抬下甲板的那一刻便清楚，自己活不过今天了。",

  // Scene 10: S10 (Orlop)
  "Nelson was taken down to the surgeon, deep inside the ship.":
    "纳尔逊被抬进船腹深处的底舱伤兵室。",
  "The battle went on above him for three more hours. He kept asking how it was going, and how many enemy ships had surrendered.":
    "头顶的炮战又持续了三个小时。他不断追问战况如何，有多少艘敌舰降旗投降。",
  "He lived just long enough to learn that he had won.":
    "他撑到了最后一口气，亲耳听见胜利的消息。",
  "Victory’s captain, Thomas Hardy, came down to tell him that fourteen or fifteen enemy ships had given up. Nelson died at half past four. Among his last words were “Thank God, I have done my duty.”":
    "胜利号舰长托马斯·哈迪走下底舱告知，已有十四五艘敌舰投降。下午四点半，纳尔逊溘然长逝，临终遗言是：“感谢上帝，我已恪尽职守。”",

  // Scene 11: S11 (Evening)
  "By evening the French and Spanish fleet had been wrecked.":
    "黄昏降临，法西联合舰队已近乎覆灭。",
  "Of its thirty-three ships, seventeen had been captured and one had caught fire and blown up. The British had not lost a single ship.":
    "三十三艘敌舰中，十七艘被俘，一艘起火爆炸；而英国舰队未损一船。",
  "Both sides paid heavily in lives.":
    "双方都付出了惨重的生命代价。",
  "About 1,700 British sailors were killed or wounded. The French and Spanish lost about 7,000 killed or wounded, and thousands more were taken prisoner.":
    "英军阵亡及负伤约 1,700 人；法西联军死伤约 7,000 人，另有数千人被俘。",

  // Scene 12: S12 (Storm)
  "That night a violent storm hit the damaged ships.":
    "当夜，一场狂暴的风暴席卷了伤痕累累的战舰。",
  "It blew for about a week. Most of the captured ships sank, were wrecked on the Spanish coast or had to be burned, and only four were brought home. Two weeks later the British caught four more French ships that had escaped.":
    "风暴肆虐了近一周。多数被俘战舰沉没、触礁于西班牙海岸或被迫焚毁，最终仅四艘驶回英国。两周后，英军又截获了四艘逃脱的法舰。",

  // Scene 13: S13 (Epilogue)
  "Napoleon went on winning battles on land, but France never fought the British navy in a great battle again.":
    "拿破仑此后仍在陆地所向披靡，但法国海军再未与英国展开大规模决战。",
  "He never revived his plan to invade. Britain, safe behind its navy, kept fighting him for ten more years, until he was finally beaten in 1815. No one seriously tested British control of the sea for a century.":
    "渡海入侵计划从此彻底搁置。倚仗制海权，英国继续与拿破仑鏖战十年，直至 1815 年滑铁卢终局。此后整整一个世纪，无人能撼动英国的海上霸权。",
  "It was all decided in one afternoon, by ships moving at walking pace.":
    "这一切，都在一个下午之内，由步履般前行的帆船尘埃落定。",
};

export function zhEpilogue(years: number): string {
  return `胜利号至今仍在世间。她静静停泊在英国朴茨茅斯，${years} 年后的今天，依然是皇家海军在役战舰。`;
}
