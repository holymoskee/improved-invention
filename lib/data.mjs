// 2026 世界杯数据（48 队、12 组）—— 评分与分组为「可编辑的种子数据」。
//
// ⚠️ 说明：2026 世界杯最终抽签于 2025-12-05 完成，主办国为美国/加拿大/墨西哥。
// 下方的分组与实力评分是一份「合理的近似种子」，便于程序立即可跑；
// 你可以随时把它替换成官方分组、最新 FIFA 排名 / Elo 来提高准确度——
// 只需修改这一个文件，预测引擎会自动重新计算。
//
// rating：近似「世界足球 Elo」量纲（约 1500–2100，越高越强）。
// host：是否东道主（东道主在本队比赛中获得小幅主场加成）。

export const TOURNAMENT = {
  name: "2026 国际足联世界杯",
  hosts: ["美国", "加拿大", "墨西哥"],
  // 小组赛大致区间（用于生成赛程日期，近似值）
  groupStageStart: "2026-06-12",
  // 东道主主场加成（Elo 点数）
  hostBonus: 60,
  // 数据基准日（用于「未来 / 已开始」的判断）
  asOf: "2026-06-12",
  dataNote:
    "分组与评分为可编辑的种子数据，非官方抽签结果；请按官方分组 / 最新排名更新 lib/data.mjs。",
};

// 每个小组 4 支球队，顺序即抽签档位顺序（位置 1→4）。
export const GROUPS = {
  A: [
    { name: "阿根廷", rating: 2090 },
    { name: "哥伦比亚", rating: 1880 },
    { name: "厄瓜多尔", rating: 1800 },
    { name: "巴拉圭", rating: 1740 },
  ],
  B: [
    { name: "法国", rating: 2070 },
    { name: "摩洛哥", rating: 1875 },
    { name: "奥地利", rating: 1800 },
    { name: "喀麦隆", rating: 1720 },
  ],
  C: [
    { name: "西班牙", rating: 2060 },
    { name: "塞内加尔", rating: 1850 },
    { name: "韩国", rating: 1790 },
    { name: "秘鲁", rating: 1715 },
  ],
  D: [
    { name: "英格兰", rating: 2010 },
    { name: "日本", rating: 1840 },
    { name: "波兰", rating: 1788 },
    { name: "沙特阿拉伯", rating: 1695 },
  ],
  E: [
    { name: "巴西", rating: 2000 },
    { name: "丹麦", rating: 1835 },
    { name: "乌克兰", rating: 1785 },
    { name: "卡塔尔", rating: 1690 },
  ],
  F: [
    { name: "葡萄牙", rating: 1985 },
    { name: "尼日利亚", rating: 1830 },
    { name: "加拿大", rating: 1785, host: true },
    { name: "南非", rating: 1685 },
  ],
  G: [
    { name: "荷兰", rating: 1970 },
    { name: "瑞士", rating: 1820 },
    { name: "伊朗", rating: 1780 },
    { name: "乌兹别克斯坦", rating: 1670 },
  ],
  H: [
    { name: "德国", rating: 1960 },
    { name: "土耳其", rating: 1820 },
    { name: "埃及", rating: 1770 },
    { name: "哥斯达黎加", rating: 1675 },
  ],
  I: [
    { name: "意大利", rating: 1945 },
    { name: "挪威", rating: 1815 },
    { name: "瑞典", rating: 1768 },
    { name: "巴拿马", rating: 1670 },
  ],
  J: [
    { name: "比利时", rating: 1925 },
    { name: "美国", rating: 1810, host: true },
    { name: "澳大利亚", rating: 1760 },
    { name: "约旦", rating: 1645 },
  ],
  K: [
    { name: "克罗地亚", rating: 1900 },
    { name: "塞尔维亚", rating: 1805 },
    { name: "希腊", rating: 1758 },
    { name: "佛得角", rating: 1620 },
  ],
  L: [
    { name: "乌拉圭", rating: 1895 },
    { name: "墨西哥", rating: 1800, host: true },
    { name: "科特迪瓦", rating: 1755 },
    { name: "新西兰", rating: 1600 },
  ],
};

export const GROUP_KEYS = Object.keys(GROUPS);
