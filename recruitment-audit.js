"use strict";

// The original listing displayed an explicit closure on 2026-12-01.
const confirmedClosed = new Set([
  "autumn-44f9a0ad58959061de9b",
  "autumn-be547a41a3a8643a0d6c",
  "autumn-7335d0242c513bd30184",
  "autumn-1c986beec9d6bcbebbfc",
  "autumn-80a51540687827ec9a2e",
  "autumn-ee578236be16407758e0",
  "autumn-d1dae88274626f745baf",
  "autumn-66423e880e0641255cce",
  "autumn-1841f0cd28dfe930bf61",
  "autumn-2b6b59847c352cdfa7ee",
  "autumn-1b1541f77af971343359",
  "autumn-a006b8f4f9486e4f5010",
  "autumn-df6c2aa37e88e06b0a4a",
  "autumn-21b9635da08aa5d9d0cd",
  "autumn-65c6be9e2f3891509702",
  "autumn-0264170caa141e9454c2",
  "autumn-cc7550a2407edd5f5cac",
  "autumn-401473decb2c8c498dfd",
  "autumn-44895d10eed48436b916",
  "autumn-fd7edcbd4ce75af70728",
  "autumn-a3e5e2495a4a7da3cc15",
  "autumn-7eb5fd0a20e6d83c149c",
  "autumn-4555d946d0eed411ac14",
  "autumn-53d6de7681ac1834952d",
  "autumn-ff0b576bae64cc3e2681",
  "autumn-3416cf80170077c07b03",
  "autumn-513aa1cd2f5da7e462f4",
  "autumn-13b91bdeecd5c849e978",
  "autumn-0d1baa1972b067a088bb",
  "autumn-1662eecf3f632f5388c1",
  "autumn-296b8ddb899f41f72f9a",
  "verified-53491522-5453-4f9a-a0e3-3285a910216c"
]);

const verifiedEntry = new Set([
  "verified-837f1e06-64f2-42cf-98b1-b80779fd48ab",
  "verified-87923105-aef7-4f81-873d-ac28f99b1a46",
  "verified-2fe48611-6599-44eb-85c6-3825a176814a",
  "verified-796c940a-50fc-4e13-9f09-7f9dfdbcd83f",
  "verified-f75ce7a9-be6d-42f8-8795-a0402140b113",
  "verified-25da8e57-38c0-4093-bd27-44c767d54efd",
  "verified-18565fed-771b-4157-bd2e-8f15eea6c64e",
  "verified-eee5e74c-6890-4a3a-8ba7-66532e616c26",
  "verified-d74c9b41-843e-4c65-9d1f-3a6924dd5b79",
  "verified-06758e73-d745-42f8-a5b3-20f1ffe49984",
  "verified-cb2913b5-851c-490d-ac7f-7bd04b31a31a",
  "verified-c9e2531e-ac02-4ca9-b43f-65a0f78dfe0a",
  "sz-ktc-procurement-j11706",
  "sz-ktc-securities-j11717",
  "sz-ecoflow-integrated-marketing-en",
  "sz-anker-management-coe",
  "cvte-campus-sales-d97ee5bf",
  "sz-sailvan-amazon",
  "sz-sunwoda-power-procurement",
  "sz-sunwoda-resource-procurement",
  "sz-sunwoda-logisticscenter-procurement"
]);
const recruitmentAudit = {
  "2026-12-01": {
    "autumn-430a007d3f5ca843318d": {deadline:"2027-11-28", availability:"原岗位页显示投递入口", availabilityDetail:"2026-12-01 复核时，原页恢复投递入口并显示截止日期 2027-11-28。"},
    "sz-pudu-business-trainee": {availability:"开放待确认 · 官网列表暂未找到", availabilityDetail:"2026-12-01 查阅普渡机器人校招在招列表，暂未发现该同名岗位，未确认已关闭。"},
    "sz-sailvan-amazon": {source:"https://wecruit.hotjob.cn/SU60a36363bef57c11896121b2/mc/position/campus",apply:"https://wecruit.hotjob.cn/SU64fab7533538bc5fd6f83e0d/pb/posDetail.html?postId=6aa293bdded00b8cb69a6e9f&postType=campus",availability:"官网在招列表列出岗位",availabilityDetail:"2026-12-01 核对赛维时代官网在招列表，列有跨境电商亚马逊运营（2027届）。单岗提交结果待确认。"},
  }
};
const verifiedSource = {
  "sz-sunwoda-power-procurement":"https://sunwodacampus.zhiye.com/campus/detail?jobAdId=14e15be5-6c0c-4031-9abf-792ee4c106a9",
  "sz-sunwoda-resource-procurement":"https://sunwodacampus.zhiye.com/campus/detail?jobAdId=ea9319f5-c73c-48da-9fdb-bc1c41f7289c",
  "sz-sunwoda-logisticscenter-procurement":"https://sunwodacampus.zhiye.com/campus/detail?jobAdId=c3bec7ec-3869-43a2-a157-690019756870",
};
const auditDate = "2026-12-01";

function applyRecruitmentAudit(job) {
  const update = recruitmentAudit[auditDate][job.id];
  if (update) return {...job,...update,checkedAt:auditDate,recruitmentCheck:job.id==="sz-pudu-business-trainee"?"unknown":"entry"};
  if (verifiedEntry.has(job.id)) return {...job,apply:verifiedSource[job.id] || job.apply,checkedAt:auditDate,recruitmentCheck:"entry",availability:"复核见官网投递入口",availabilityDetail:"2026-12-01 复核时可找到官网岗位申请入口。招聘名额或提交结果以招聘方为准。"};
  return job;
}

const recruitmentLabels = {entry:"已复核有投递入口", unknown:"开放待确认", past:"表列截止日已过", lead:"招聘线索"};
function recruitmentStatus(job,kind,today) {
  if (kind==="announcement" || kind==="company") return "lead";
  if (/^\d{4}-\d{2}-\d{2}$/.test(job.deadline || "") && job.deadline<today) return "past";
  return job.recruitmentCheck || "unknown";
}

const applicationGroups = {research:"研究分析",marketing:"市场营销",business:"商务支持",ecommerce:"电商运营",supply:"采购供应链",management:"综合管理",other:"其他方向"};
function applicationGroup(job) {
  const category = job.category || "";
  const title = job.title || "";
  if (job.id==="verified-837f1e06-64f2-42cf-98b1-b80779fd48ab") return "ecommerce";
  if (/电商|亚马逊运营|独立站/.test(category+" "+title)) return "ecommerce";
  if (/采购|供应链|船务|物流/.test(category+" "+title)) return "supply";
  if (/市场洞察|市场分析|行业研究|经营分析|战略市场|数据分析/.test(title) || /研究|战略|财会|证券|风控/.test(category)) return "research";
  if (/商务|销售|大客户|国际贸易/.test(category+" "+title)) return "business";
  if (/市场|营销|品牌|策划|社媒|内容|GTM/i.test(category+" "+title)) return "marketing";
  if (/综合管理|人力|行政|业务运营/.test(category) || /运营专员|运营管理|运营管培|管理COE/.test(title)) return "management";
  return "other";
}
