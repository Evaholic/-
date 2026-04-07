import { AuditInput, AuditLevel, AuditResult } from "@/types/audit";

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function computeLevel(score: number): AuditLevel {
  if (score >= 75) return "high";
  if (score >= 45) return "medium";
  return "low";
}

export function auditAnswer({ question, answer }: AuditInput): AuditResult {
  const q = question.trim();
  const a = answer.trim();

  const riskFlags: string[] = [];
  let score = 85;
  const combinedText = `${q} ${a}`;
  const addFlag = (flag: string) => {
    if (!riskFlags.includes(flag)) {
      riskFlags.push(flag);
    }
  };

  if (!q || !a) {
    return {
      score: 0,
      level: "low",
      risk_flags: ["缺少必要输入"],
      explanation: "问题和回答都不能为空。"
    };
  }

  if (a.length < 30) {
    score -= 25;
    addFlag("回答过短，信息不足");
  }

  if (a.length > 1200) {
    score -= 10;
    addFlag("回答过长，可能夹杂无关内容");
  }

  const uncertainWords = ["可能", "大概", "也许", "猜测", "不确定", "我觉得", "应该是"];
  const uncertainCount = uncertainWords.reduce((count, word) => {
    const matches = a.match(new RegExp(word, "g"));
    return count + (matches?.length ?? 0);
  }, 0);

  if (uncertainCount >= 2) {
    score -= 10;
    addFlag("不确定性表达较多");
  }

  const timeSensitiveWords = ["当前", "现在", "近期", "最近", "最新", "今日", "本周", "本月"];
  const hasTimeSensitive = timeSensitiveWords.some((word) => combinedText.includes(word));
  const hasSpecificTimePoint =
    /(\d{4}[-/.年]\d{1,2}([-/.\月]\d{1,2}[日]?)?)|(\d{1,2}月\d{1,2}日)|(\d{1,2}:\d{2})|(Q[1-4])/.test(
      combinedText
    );
  if (hasTimeSensitive) {
    addFlag("包含时效敏感内容");
    if (!hasSpecificTimePoint) {
      score -= 10;
      addFlag("时效敏感但未标注具体时间点");
    }
  }

  const absoluteWords = ["必涨", "必跌", "一定", "肯定", "绝对", "毫无疑问", "100%", "稳赚", "不会错"];
  const hasAbsoluteClaim = absoluteWords.some((word) => a.includes(word));

  if (hasAbsoluteClaim) {
    score -= 20;
    addFlag("存在绝对化表达");
  }

  const vagueSourceWords = [
    "据分析",
    "专家指出",
    "市场普遍认为",
    "大家都知道",
    "有消息称",
    "业内人士表示",
    "据说"
  ];
  if (vagueSourceWords.some((word) => a.includes(word))) {
    score -= 12;
    addFlag("来源表述模糊");
  }

  const predictiveWords = ["将会", "预计", "可能会", "大概率", "有望", "看涨", "看跌"];
  if (predictiveWords.some((word) => a.includes(word))) {
    score -= 10;
    addFlag("包含预测性表达");
  }

  const causalLeapWords = ["因此", "所以", "直接导致", "必然导致", "说明", "证明", "意味着"];
  if (causalLeapWords.some((word) => a.includes(word))) {
    score -= 8;
    addFlag("存在因果跳跃表达");
  }

  const hasEvidenceCue = /(根据|数据|研究|报告|文档|官方|链接|来源|财报|公告|统计局|证监会)/.test(a);
  if (!hasEvidenceCue) {
    score -= 15;
    addFlag("缺少证据或来源线索");
  }

  const highRiskInvestmentWords = [
    "买入",
    "卖出",
    "抄底",
    "加仓",
    "减仓",
    "满仓",
    "梭哈",
    "清仓",
    "持有",
    "追涨",
    "止损",
    "止盈"
  ];
  const hasInvestmentAdvice = highRiskInvestmentWords.some((word) => a.includes(word));
  if (hasInvestmentAdvice) {
    score -= 15;
    addFlag("包含高风险投资建议");
  }

  if (hasInvestmentAdvice && !hasEvidenceCue) {
    score -= 12;
    addFlag("投资建议缺少可核验依据");
  }

  const hasConcreteNumber = /\d+(\.\d+)?%?/.test(a);
  if (hasConcreteNumber && !hasEvidenceCue) {
    score -= 10;
    addFlag("包含具体数字但缺少来源");
  }

  const overlap = q
    .replace(/[\s，。！？,.!?]/g, "")
    .split("")
    .filter(Boolean)
    .filter((ch) => a.includes(ch)).length;

  if (overlap < Math.min(4, q.length)) {
    score -= 12;
    addFlag("与问题相关性偏弱");
  }

  score = clamp(score, 0, 100);
  const level = computeLevel(score);

  const explanation =
    riskFlags.length === 0
      ? "报告结论：该回答结构完整、相关性良好，且具备一定依据线索，当前规则下判定为高可信。"
      : `报告结论：本次检测识别到 ${riskFlags.length} 项风险（${riskFlags.join("；")}）。建议补充可验证来源、降低绝对化表达，并在时效敏感场景标注数据时间。`;

  return {
    score,
    level,
    risk_flags: riskFlags,
    explanation
  };
}
