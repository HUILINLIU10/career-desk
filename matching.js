"use strict";

const matchTiers = {
  priority: {order: 0, label: "高匹配"},
  conditional: {order: 1, label: "匹配 · 条件待确认"},
  relevant: {order: 2, label: "方向相关 · 待逐岗核对"},
  other: {order: 3, label: "一般匹配"},
  blocked: {order: 4, label: "门槛不符"},
  expired: {order: 5, label: "招聘暂缓"},
  lead: {order: 6, label: "招聘线索"}
};

// Entries are listed in priority order within each tier.
const reviewedMatches = {
  "verified-f75ce7a9-be6d-42f8-8795-a0402140b113": ["conditional", "竞品研究和推广数据复盘可迁移，英语工作能力与外派安排待确认。"],
  "verified-d74c9b41-843e-4c65-9d1f-3a6924dd5b79": ["priority", "经营报表、数据分析和跨部门跟进与岗位职责接近。"],
  "verified-87923105-aef7-4f81-873d-ac28f99b1a46": ["priority", "电商运营数据复盘和商家资料整理经验可迁移。"],
  "verified-eee5e74c-6890-4a3a-8ba7-66532e616c26": ["priority", "企业客户资料、线索管理和台账维护与海外商务支持方向相近。"],
  "sz-anker-management-coe": ["conditional", "行业研究、资料归档和节点推进可迁移，具体轮岗与业务侧重点需确认。"],
  "sz-ktc-procurement-j11706": ["relevant", "经管专业与岗位条件相符，价格分析、资料核验和流程跟进可迁移。"],
  "sz-invt-market-analysis": ["priority", "行业跟踪与市场信息分析契合，2027 届宣讲岗位表明确列出经济学及本科。单岗入口与受理状态待核。"],
  "sz-ecoflow-integrated-marketing-en": ["priority", "新品推广、指标跟踪和活动复盘有相近经历。2027 届本科，六级满足证书选项，仍需展示英文读写。"],
  "sz-pudu-business-trainee": ["priority", "企业线索筛选、分级和台账维护与岗位职责直接对应。现有 JD 写明本科、专业不限，工作英语优先。单岗受理状态待核。"],
  "sz-songmics-data-trainee": ["priority", "经营指标与 Excel 报表经验直接对应。现有 JD 列经济学本科，要求 Excel，SQL、Python 和 BI 为优先项。"],
  "verified-837f1e06-64f2-42cf-98b1-b80779fd48ab": ["priority", "2027 届本科，经济学优先。业务报表整理、指标复盘和竞品分析可迁移。SQL、BI 为优先项。"],
  "sz-bambu-makerworld-trainee": ["priority", "全球社区、创作者运营和数据复盘契合。现有 JD 写明 2027 届本科、专业不限及六级，另需展示英文文案与沟通能力。"],
  "autumn-f1c5915c67a75c130aa6": ["priority", "企业客户筛选和零售数据分析均有可迁移经验。原收录 JD 写明 2027 届本科，岗位重客户拓展和谈判。平台所列，官方单岗待核。"],
  "sz-anker-gtm": ["conditional", "市场竞品、新品推广和渠道节奏高度相关。2027 届本科、专业不限，理工科优先，工作英语是硬要求。"],
  "autumn-33e2f4c78c8ef31db8ad": ["conditional", "海外竞品、定价和上市支持与现有经验相接。本科专业不限，要求用英文写方案、参与会议，平台仅标应届生或毕业一年内，具体毕业窗口待核。"],
  "verified-da324d29-2454-44a4-a04e-36d65ce4714c": ["conditional", "新能源行业跟踪与竞品研究高度相关。本科明确列经济学，英语四级及以上。JD 同时列 Excel、Power BI、Python，需核实后两项的实际使用要求和单岗毕业范围。"],
  "sz-xtool-overseas-marketing-trainee": ["conditional", "海外产品营销、内容和市场洞察契合。本科、商科等优先，工作英语和具体轮岗安排待确认。"],
  "sz-ecoflow-inside-sales-en": ["conditional", "企业客户跟进与销售报表可迁移。现有 JD 写明 2027 届本科、商科等专业并要求工作英语，需确认英文客户沟通能力。"],
  "sz-tcl-na-ecommerce": ["conditional", "投放复盘、竞品跟踪和活动提报有相近经历。官网列 2027 届本科、专业不限和 Excel，另要求独立英文文案及商务沟通。"],
  "autumn-ebb78d9abb6073bfb0ef": ["conditional", "原收录公告写明 2027 届、本科可投、经济与贸易类适用，英语六级优先。当前单岗入口、具体分工与出差外派安排待核。"],
  "autumn-6e135a41a4e60a7d21f6": ["conditional", "销售台账和业务数据处理契合。本科经管类优先，英语需作工作语言，平台仅标应届生，具体毕业窗口待核。"],
  "autumn-6063a30285759c50633f": ["conditional", "2027 届本科，出海策略运营方向契合。JD 要求具备 SQL 或 Python 等数据处理能力，需确认能否用已有项目满足要求。"],
  "autumn-c87773d84b3daa28af2c": ["blocked", "JD 明确要求 2027 届硕士及以上，并要求 SQL 等工具能力。"],
  "autumn-21c2fe8ad3ac23b33b78": ["blocked", "JD 明确要求熟练使用英语和西班牙语，并能独立撰写外语文案。"],
  "autumn-847dcf61e53d0f3e02a5": ["blocked", "岗位标题标明 2025 届校招，与 2027 届不符。"],
  "autumn-32abb876de3a2632562d": ["blocked", "平台学历栏要求硕士，现有记录未显示本科可投。"]
};

const reviewedOrder = new Map(Object.keys(reviewedMatches).map((id, index) => [id, index]));

function directionWeight(job) {
  const title = job.title || "";
  const category = job.category || "";
  if (/市场洞察|市场分析|市场研究|用户研究|行业研究|经营分析|战略市场|海外市场|海外营销|国际业务|出海|\bGTM\b/i.test(title)) return 3;
  if (/海外|国际客户|大客户|渠道销售|业务拓展|数据分析/.test(title)
      || /研究|战略|海外|营销|市场|品牌/.test(category)) return 2;
  if (/业务运营|电商|销售|商务|产品|数据|运营/.test(category)) return 1;
  return 0;
}

function matchFor(job, kind, historical, today) {
  const reviewed = reviewedMatches[job.id];
  const [reviewedTier, note = ""] = reviewed ?? [];
  const direction = directionWeight(job);
  const pastDeadline = /^\d{4}-\d{2}-\d{2}$/.test(job.deadline || "") && job.deadline < today;
  let tier;
  if (kind === "announcement" || kind === "company") tier = "lead";
  else if (pastDeadline || (historical && !/^本轮条件不符/.test(job.availability || ""))) tier = "expired";
  else if (reviewedTier) tier = reviewedTier;
  else if (/^资格不符|^本轮条件不符/.test(job.fitLevel || "") || /^本轮条件不符/.test(job.availability || "")) tier = "blocked";
  else if (job.requirements?.some((line) => /^平台学历栏：(?:硕士|博士)$/.test(line))) tier = "blocked";
  else tier = direction ? "relevant" : "other";

  const details = {
    expired: pastDeadline ? "表列截止日已过，受理情况以招聘方更新为准。" : "现有招聘记录显示关闭或暂缓。",
    blocked: "现有任职要求或核查记录显示门槛有冲突，详情见下方。",
    relevant: "按岗位方向初排，学历、届别和技能要求待逐岗核对。",
    other: "按岗位方向初排，具体适配情况待核。"
  };
  return {
    ...matchTiers[tier],
    orderWithinTier: reviewedOrder.get(job.id) ?? Number.MAX_SAFE_INTEGER,
    direction,
    note: tier === "expired" ? [details.expired, note].filter(Boolean).join(" ") : note || details[tier]
  };
}
