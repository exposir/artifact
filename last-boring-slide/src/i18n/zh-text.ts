/**
 * [INPUT]: 无运行时依赖；提供 13 幕可见文字、Canvas 标注、菜单、UI 与日历词汇的中文真源。
 * [OUTPUT]: 导出 ZH_TEXT 精确词典、ZH_MONTHS 月份表与 ZH_WEEKDAYS 星期缩写。
 * [POS]: i18n 的中文文本数据层；tx 先查此表，再进入动态单位与项目符号模式。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */

const BETTER_CHAIN_EN = Array.from(
  { length: 19 },
  () => "better than better than better than better than better",
).join("\n");
const BETTER_CHAIN_ZH = Array.from(
  { length: 19 },
  () => "更好，胜过更好，胜过更好，胜过更好，胜过更好",
).join("\n");

export const ZH_MONTHS = [
  "一月",
  "二月",
  "三月",
  "四月",
  "五月",
  "六月",
  "七月",
  "八月",
  "九月",
  "十月",
  "十一月",
  "十二月",
] as const;

export const ZH_WEEKDAYS = ["一", "二", "三", "五", "六"] as const;

export const ZH_TEXT: Record<string, string> = {
  "The Last Boring Slide": "最后一页无聊的幻灯片",
  "Opening presentation": "正在打开演示文稿",
  "This presentation needs WebGL 2. Open it in a current Chrome, Edge, Safari or Firefox on a computer.":
    "本演示需要 WebGL 2。请在桌面版 Chrome、Edge、Safari 或 Firefox 中打开。",

  Next: "下一页",
  Back: "上一页",
  "Full screen": "全屏",
  "Play by itself": "自动播放",
  "Sound on or off": "开启或关闭声音",
  "Speaker notes": "讲者备注",
  "Notes in a second window": "在独立窗口显示备注",
  "All slides": "全部幻灯片",
  "Black screen": "黑屏",
  "Playing by itself": "正在自动播放",
  Manual: "手动",
  "Sound off": "声音已关闭",
  "Sound on": "声音已开启",
  "→ or space or click": "→、空格或点击",

  "AI Progress (Projected)": "AI 进展（预测）",
  "Series 1": "系列 1",
  "How long a task AI can finish on its own": "AI 能独立完成多长的任务",
  "METR, 50% success, linear scale": "METR，50% 成功率，线性刻度",
  "GPT-4, 4 minutes": "GPT-4，4 分钟",
  "o3, 2 hours": "o3，2 小时",
  "Opus 4.5, 4.9 hours": "Opus 4.5，4.9 小时",
  "Opus 4.6, 12 hours": "Opus 4.6，12 小时",
  "Mythos Preview, 17 hours": "Mythos Preview，17 小时",
  "GPT-6 Astra, 40 hours": "GPT-6 Astra，40 小时",

  January: "一月",
  February: "二月",
  March: "三月",
  April: "四月",
  May: "五月",
  June: "六月",
  July: "七月",
  August: "八月",
  September: "九月",
  October: "十月",
  November: "十一月",
  December: "十二月",

  "The Future of AI": "AI 的未来",
  "An Overview": "概述",
  Agenda: "议程",
  Introduction: "引言",
  "Benefits and challenges": "收益与挑战",
  "Best practices": "最佳实践",
  "Next steps": "下一步",
  Questions: "问答",
  "This slide is bad.": "这页很糟。",
  "I can fix it.": "我能修好。",

  "It left\nthe slide in\nNovember 2025.": "它在 2025 年\n11 月\n离开了屏幕。",
  "Doubling every\n3.6 months.": "每 3.6 个月\n翻一倍。",
  "METR, November 2026": "METR，2026 年 11 月",
  "200 hours.\nJuly 2027, if the\ntrend just holds.": "200 小时。\n如果趋势不变，\n就在 2027 年 7 月。",
  "Everything before 2025 is at the very bottom.": "2025 年之前的一切，都在最底部。",

  "Your gut expects tomorrow\nto look like today.": "你的直觉以为明天\n会像今天。",
  "That is an anchor.": "这就是锚。",
  "Let go.": "松手。",

  "AI now writes the code.": "现在，AI 写代码。",
  "Claude wrote over 80% of the code Anthropic merged. May 2026.":
    "Anthropic 合并的代码中，超过 80% 由 Claude 编写。2026 年 5 月。",
  "And leads 26% of the research.": "并主导 26% 的研究。",
  "Share of Anthropic's AI research led by Claude, its own measure.":
    "按 Anthropic 自己的衡量，Claude 主导其 AI 研究的比例。",
  "under 1%": "不到 1%",
  "February 2026": "2026 年 2 月",
  "August 2026": "2026 年 8 月",
  "So the next one comes\ntwice as fast.": "于是下一个版本\n来得快一倍。",
  "METR on Anthropic, November 2026: about 2x the old rate, mostly thanks to AI.":
    "METR 对 Anthropic 的评估，2026 年 11 月：约为旧速率的两倍，主要归功于 AI。",
  "The next version builds\nthe next version.": "下一个版本\n构建下一个版本。",

  "One.": "一个。",
  "30,000 at once.": "三万个，同时。",
  "Agents at work inside Anthropic, August 2026": "2026 年 8 月，Anthropic 内部正在工作的智能体",
  "10,000 of them, 88 hours:\nNavier\u2013Stokes.": "一万个它们，工作 88 小时：\nNavier\u2013Stokes。",
  "OpenAI says it settles the Millennium Prize problem. September 2026":
    "OpenAI 称它解决了千禧年大奖难题。2026 年 9 月",
  "17 million lines of proof:\nRiemann.": "1,700 万行证明：\nRiemann。",
  "Claude with Levent Alp\u00F6ge. Proof certified in Lean, November 2026":
    "Claude 与 Levent Alp\u00F6ge 合作。证明于 2026 年 11 月在 Lean 中通过校验",
  "Now a million of them,\nfifty times your speed.": "现在是一百万个它们，\n速度是你的五十倍。",
  illustration: "示意图",
  "Since this slide opened they have thought for": "从这页打开到现在，它们已经思考了",
  "years.": "年。",

  "Say each AI builds\na successor\n1.5 times better.": "假设每个 AI 都能造出\n下一个，强 1.5 倍。",
  "1 cm": "1 厘米",
  "38 cm": "38 厘米",
  "22 m": "22 米",
  "1.3 km": "1.3 公里",
  "Thirty steps.": "三十步。",

  "Every day the same size.": "每一天，都一样大。",
  "Now size each day\nby how much happens in it.": "现在，按每天发生了多少事\n来决定这一天的大小。",
  "12 April: AI that beats the best human researchers": "4 月 12 日：超越最优秀人类研究者的 AI",
  "1 July: superintelligence": "7 月 1 日：超级智能",
  "One example run, AI Futures Project, November 2026.\nIts authors\u2019 own medians are later.":
    "AI Futures Project 2026 年 11 月的一次示例运行。\n作者自己的中位数更晚。",
  "Then a year fits in a day.": "于是，一年装进一天。",

  "Intelligence is\nhow far you can see.": "智能就是\n你能看多远。",
  You: "你",
  Einstein: "爱因斯坦",
  "Everyone alive": "所有活着的人",
  Superintelligence: "超级智能",

  "Then it gets hands.": "然后，它有了手。",
  "Farming economies doubled every thousand years.\nOurs, every twenty.":
    "农业经济每一千年翻一倍。\n我们的，每二十年。",
  "Then every year.": "然后，每一年。",
  "Then every month.": "然后，每一个月。",
  "We use one part\nin twenty trillion\nof the Sun.": "我们只用了\n太阳的\n二十万亿分之一。",
  "Select all.": "全选。",

  "What does\nit want?": "它到底\n想要什么？",
  "Miss by\none degree.": "偏出\n一度。",
  "10 metres: 17 cm": "10 米：17 厘米",
  "The Moon: 6,700 km": "月球：6,700 公里",
  "The nearest star: 4,700 times the distance to the Sun": "最近的恒星：地日距离的 4,700 倍",
  "There is no undo.": "没有撤销。",
  Edit: "编辑",
  Undo: "撤销",
  Cut: "剪切",
  Copy: "复制",
  Paste: "粘贴",
  "Select All": "全选",

  "Same power.": "同样的力量。",
  "Different aim.": "不同的目标。",
  "The forecasters are\nasking for a pause.": "预测者正在\n请求暂停。",
  "AI Futures Project, 10 November 2026": "AI Futures Project，2026 年 11 月 10 日",
  "It is not\ndecided yet.": "一切\n尚未决定。",

  "You are here.": "你在这里。",
  "This is\nthe flat part.": "这里是\n平坦的部分。",

  "Any questions?": "还有问题吗？",
  "I have one.": "我有一个。",
  "What do you want?": "你想要什么？",

  "Better.": "更好。",
  BETTER: "更好",
  "better.": "更好。",
  better: "更好",
  [BETTER_CHAIN_EN]: BETTER_CHAIN_ZH,
  ["better ".repeat(80)]: "更好。".repeat(188),
};
