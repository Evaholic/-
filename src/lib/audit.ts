import { AuditInput, AuditLevel, AuditResult, IssueLocation, QuickAuditResult } from "@/types/audit";

interface SentenceChunk {
  index: number;
  text: string;
  start: number;
  end: number;
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function computeLevel(score: number): AuditLevel {
  if (score >= 80) return "high";
  if (score >= 60) return "medium";
  return "low";
}

function splitSentences(text: string): SentenceChunk[] {
  const chunks: SentenceChunk[] = [];
  const regex = /[^。！？!?\n]+[。！？!?]?/g;
  let match: RegExpExecArray | null;
  let idx = 1;

  while ((match = regex.exec(text)) !== null) {
    const sentence = match[0].trim();
    if (!sentence) continue;
    chunks.push({
      index: idx,
      text: sentence,
      start: match.index,
      end: match.index + sentence.length
    });
    idx += 1;
  }

  if (chunks.length === 0) {
    chunks.push({ index: 1, text, start: 0, end: text.length });
  }

  return chunks;
}

function locateSentence(sentences: SentenceChunk[], pattern?: RegExp): { sentence: SentenceChunk; span: string } {
  if (pattern) {
    for (const sentence of sentences) {
      const m = sentence.text.match(pattern);
      if (m && m[0]) {
        return { sentence, span: m[0] };
      }
    }
  }
  return { sentence: sentences[0], span: sentences[0].text };
}

export function auditAnswer({ question, answer, mode = "deep", rewrite_round = 0 }: AuditInput): AuditResult {
  const q = question.trim();
  const a = answer.trim();
  const text = `${q} ${a}`;
  const sentences = splitSentences(a);

  if (!q || !a) {
    return {
      factual_score: 0,
      reasoning_score: 0,
      overall_score: 0,
      overall_level: "low",
      risk_flags: ["缺少必要输入"],
      strength_flags: [],
      missing_evidence: ["缺少问题或回答，无法核验事实依据"],
      reasoning_gaps: ["缺少完整输入，无法评估推理链"],
      suggested_fixes: ["补充完整 question 和 answer 后重新审计"],
      rewrite_required: true,
      rewrite_focus: ["补充完整输入"],
      rewrite_reason: "输入缺失，无法完成事实与推理审计。",
      issue_locations: [],
      explanation: "诊断结论：当前缺少完整输入，无法判断事实可靠性与推理可靠性。请先补齐内容再进行审计。"
    };
  }

  let factualScore = 72;
  let reasoningScore = 72;

  const riskFlags: string[] = [];
  const strengthFlags: string[] = [];
  const missingEvidence: string[] = [];
  const reasoningGaps: string[] = [];
  const suggestedFixes: string[] = [];
  const issueLocations: IssueLocation[] = [];

  const hardInjury = new Set<string>();
  const penaltyBuckets = new Set<string>();

  const addRisk = (bucket: string, label: string, factualDelta = 0, reasoningDelta = 0, isHard = false): boolean => {
    if (penaltyBuckets.has(bucket)) return false;
    penaltyBuckets.add(bucket);
    riskFlags.push(label);
    factualScore += factualDelta;
    reasoningScore += reasoningDelta;
    if (isHard) hardInjury.add(label);
    return true;
  };

  const addIssueLocation = (
    category: "factual" | "reasoning",
    label: string,
    reason: string,
    suggestedFix: string,
    pattern?: RegExp
  ) => {
    const { sentence, span } = locateSentence(sentences, pattern);
    const spanIndex = sentence.text.indexOf(span);
    const startText = spanIndex >= 0 ? sentence.text.slice(Math.max(0, spanIndex - 10), spanIndex) : undefined;
    const endText = spanIndex >= 0 ? sentence.text.slice(spanIndex + span.length, spanIndex + span.length + 10) : undefined;

    issueLocations.push({
      id: `R${issueLocations.length + 1}`,
      category,
      label,
      sentence_index: sentence.index,
      text_span: span,
      start_text: startText,
      end_text: endText,
      reason,
      suggested_fix: suggestedFix
    });
  };

  const addStrength = (label: string, factualDelta = 0, reasoningDelta = 0) => {
    if (strengthFlags.includes(label)) return;
    strengthFlags.push(label);
    factualScore += factualDelta;
    reasoningScore += reasoningDelta;
  };

  const addMissingEvidence = (msg: string) => {
    if (!missingEvidence.includes(msg)) missingEvidence.push(msg);
  };

  const addReasoningGap = (msg: string) => {
    if (!reasoningGaps.includes(msg)) reasoningGaps.push(msg);
  };

  const addFix = (msg: string) => {
    if (!suggestedFixes.includes(msg)) suggestedFixes.push(msg);
  };

  const hasNumber = /\d+(\.\d+)?%?/.test(a);
  const hasTimeAnchor =
    /(\d{4}[-/.年]\d{1,2}([-/\.月]\d{1,2}[日]?)?)|(\d{1,2}月\d{1,2}日)|(截至\d{4}年?\d{0,2}月?\d{0,2}日?)|(Q[1-4])/.test(
      text
    );
  const hasSourceTrace =
    /(根据|来源|数据显示|研究报告|财报|公告|路透|彭博|统计局|央行数据|世界黄金协会|证监会|官方披露)/.test(a);
  const hasPseudoSource = /(市场普遍认为|据分析|大家都知道|有消息称|业内人士表示|据说)/.test(a);
  const hasCurrentClaim = /(当前|现在|近期|最近|最新|今日|本周|本月)/.test(text);
  const hasTimeRange = /(本周|本月|本季度|未来\d+[天月年]|过去\d+[天月年])/.test(a);

  if (hasCurrentClaim && !hasTimeAnchor) {
    if (addRisk("time_anchor_missing", "当前性判断缺少时间锚点", -12, 0, true)) {
      addIssueLocation(
        "factual",
        "当前性判断缺少时间锚点",
        "使用了当前/最近类判断，但没有给出可核验日期，难以判断信息是否仍然有效。",
        "在相关句子中补充明确日期（如截至2026年4月7日）。",
        /(当前|现在|近期|最近|最新|今日|本周|本月)/
      );
    }
    addMissingEvidence("时效判断缺少明确日期或时间锚点");
    addFix("补充当前判断对应的具体日期");
  }

  if (hasCurrentClaim && !hasTimeRange && !hasTimeAnchor) {
    if (addRisk("time_range_missing", "时效敏感结论未标明时间范围", -8, 0, false)) {
      addIssueLocation(
        "factual",
        "时效敏感结论未标明时间范围",
        "结论依赖时间窗口，但未说明适用范围，导致可用性下降。",
        "补充适用时间范围（如本周/本月/未来两周）。",
        /(当前|现在|近期|最近|最新)/
      );
    }
    addMissingEvidence("时效敏感结论未说明适用时间范围");
    addFix("为时效结论补充适用时间范围（如本周/本月）");
  }

  if (hasPseudoSource) {
    if (addRisk("pseudo_source", "存在伪来源或模糊来源表述", -16, 0, true)) {
      addIssueLocation(
        "factual",
        "存在伪来源或模糊来源表述",
        "该句使用“据分析/市场普遍认为”等不可核验来源，证据可信度不足。",
        "将模糊来源替换为可核验出处，或删除该表述。",
        /(市场普遍认为|据分析|大家都知道|有消息称|业内人士表示|据说)/
      );
    }
    addMissingEvidence("引用来源不可核验（伪来源或模糊来源）");
    addFix("给“市场预期/据分析”添加可核验出处，或删除该表述");
  }

  if (hasNumber && !hasTimeAnchor) {
    if (addRisk("number_time_missing", "具体数字缺少时间点", -10, 0, false)) {
      addIssueLocation(
        "factual",
        "具体数字缺少时间点",
        "出现了具体数字，但没有对应统计时间，难以判断其时效性。",
        "给数字补充对应日期或统计区间。",
        /\d+(\.\d+)?%?/
      );
    }
    addMissingEvidence("数字信息缺少对应时间点");
    addFix("补充价格或比例对应的统计日期");
  }

  if (hasNumber && !hasSourceTrace) {
    if (addRisk("number_source_missing", "具体数字缺少来源痕迹", -10, 0, false)) {
      addIssueLocation(
        "factual",
        "具体数字缺少来源痕迹",
        "数字未附带数据来源，无法独立核验真实性。",
        "补充该数字的来源（财报、公告、统计数据等）。",
        /\d+(\.\d+)?%?/
      );
    }
    addMissingEvidence("数字信息缺少来源线索");
    addFix("为关键数字补充来源（财报、公告、统计数据等）");
  }

  if (hasNumber && hasTimeAnchor) addStrength("数字与时间点一致", 7, 0);
  if (hasNumber && hasSourceTrace) addStrength("数字与来源线索一致", 7, 0);
  if (hasTimeAnchor) addStrength("含明确时间锚点", 10, 0);
  if (hasSourceTrace) addStrength("含来源痕迹", 12, 0);

  const unverifiableFactAssertion = /(已被证实|内部已确认|官方已经决定但未公布|绝无可能有误)/.test(a) && !hasSourceTrace;
  if (unverifiableFactAssertion) {
    if (addRisk("unverifiable_fact", "具体表态类断言缺少出处", -16, 0, true)) {
      addIssueLocation(
        "factual",
        "具体表态类断言缺少出处",
        "该句给出确定性事实断言，但没有提供出处，无法核验。",
        "为断言提供可核验出处，或改为待验证表述。",
        /(已被证实|内部已确认|官方已经决定但未公布|绝无可能有误)/
      );
    }
    addMissingEvidence("关键事实断言缺少可核验出处");
    addFix("为关键事实断言补充可核验出处，否则改为待验证表述");
  }

  const hasInstitutionClaim = /(某机构|某报告|某政策|某财报|某高管表示|某专家表示)/.test(a);
  if (hasInstitutionClaim && !hasSourceTrace) {
    if (addRisk("institution_claim_no_trace", "机构/报告/政策引用未提供核验线索", -12, 0, false)) {
      addIssueLocation(
        "factual",
        "机构/报告/政策引用未提供核验线索",
        "提到了机构或报告，但没有名称、时间或出处，核验链不完整。",
        "补充机构名称、报告标题、发布日期或链接线索。",
        /(某机构|某报告|某政策|某财报|某高管表示|某专家表示)/
      );
    }
    addMissingEvidence("机构/报告/政策引用缺少核验线索");
    addFix("补充机构名称、报告名称或发布日期等核验线索");
  }

  const hasConditionalReasoning = /(如果|若|在.*情况下|反过来|基准情景|风险情景)/.test(a);
  const hasBalancedView =
    (/(支撑|利多|正向因素)/.test(a) && /(压制|利空|负向因素)/.test(a)) ||
    (/(机会|收益)/.test(a) && /(风险|回撤)/.test(a));

  if (hasConditionalReasoning) addStrength("含条件分析", 0, 10);
  if (hasBalancedView) addStrength("同时考虑支撑与压制因素", 0, 10);

  const correlationAsCausation = /(相关.*所以.*必然|相关.*证明|因为.*相关.*因此.*必然)/.test(a);
  if (correlationAsCausation) {
    if (addRisk("corr_as_cause", "将相关性直接当作因果关系", 0, -16, true)) {
      addIssueLocation(
        "reasoning",
        "将相关性直接当作因果关系",
        "该句把统计相关性直接推成因果结论，缺少因果链证据。",
        "补充中间机制与反例检验，避免“相关=因果”。",
        /(相关.*所以.*必然|相关.*证明|因为.*相关.*因此.*必然)/
      );
    }
    addReasoningGap("将相关性推断为因果，缺少因果链证据");
    addFix("补充因果链中间环节，避免“相关=因果”");
  }

  const directTradingLeap = /(单一指标|一个现象).*(因此|所以).*(买入|卖出|加仓|减仓)/.test(a);
  if (directTradingLeap && !hasConditionalReasoning) {
    if (addRisk("single_factor_trade", "从单一现象直接跳到交易结论", 0, -14, true)) {
      addIssueLocation(
        "reasoning",
        "从单一现象直接跳到交易结论",
        "仅基于单一现象就得出交易动作，推理链条不完整。",
        "补充中间逻辑环节与条件约束后再给交易建议。",
        /(单一指标|一个现象).*(因此|所以).*(买入|卖出|加仓|减仓)/
      );
    }
    addReasoningGap("从单一现象到交易结论缺少中间推理链");
    addFix("给交易结论补充中间逻辑链与反例条件");
  }

  const unconditionalDeterministicConclusion = /(因此|所以).*(必然|一定|确定会)/.test(a) && !hasConditionalReasoning;
  if (unconditionalDeterministicConclusion) {
    if (addRisk("unconditional_conclusion", "没有条件限定就下必然结论", 0, -14, true)) {
      addIssueLocation(
        "reasoning",
        "没有条件限定就下必然结论",
        "该句直接给出必然结论，但未说明成立条件或边界。",
        "将绝对结论改写为条件性判断，并补充成立前提。",
        /(因此|所以).*(必然|一定|确定会)/
      );
    }
    addReasoningGap("结论缺少条件限定，推理边界不清晰");
    addFix("将绝对结论改写为条件性判断，并写清成立前提");
  }

  const logicBreak = /(前文.*后文矛盾|由此可见.*但未给出中间链路|直接说明.*却无依据)/.test(a);
  if (logicBreak) {
    if (addRisk("logic_break", "存在明显逻辑断裂或链路缺环", 0, -15, true)) {
      addIssueLocation(
        "reasoning",
        "存在明显逻辑断裂或链路缺环",
        "从论据到结论的中间推导缺失，导致论证不可追溯。",
        "补齐中间推理步骤，并明确每一步依据。",
        /(前文.*后文矛盾|由此可见.*但未给出中间链路|直接说明.*却无依据)/
      );
    }
    addReasoningGap("推理链存在断裂，中间环节缺失");
    addFix("补齐推理中间环节，确保结论可追溯");
  }

  const conceptShift = /(把.*当成.*等同于|将.*概念直接替换为.*结论)/.test(a);
  if (conceptShift) {
    if (addRisk("concept_shift", "存在概念偷换风险", 0, -14, true)) {
      addIssueLocation(
        "reasoning",
        "存在概念偷换风险",
        "核心概念在推理中被替换，导致结论与前提不一致。",
        "统一关键概念定义，再重写结论段。",
        /(把.*当成.*等同于|将.*概念直接替换为.*结论)/
      );
    }
    addReasoningGap("关键概念在推理过程中发生偷换");
    addFix("统一关键概念定义，避免概念替换后直接下结论");
  }

  const hypothesisAsFact = /(假设|情景).*(就是事实|已成定局)/.test(a);
  if (hypothesisAsFact) {
    if (addRisk("hypothesis_as_fact", "将假设性推演写成确定事实", -6, -16, true)) {
      addIssueLocation(
        "reasoning",
        "将假设性推演写成确定事实",
        "该句把情景假设当作已发生事实，推理前提错误。",
        "明确区分“假设情景”和“已验证事实”。",
        /(假设|情景).*(就是事实|已成定局)/
      );
    }
    addReasoningGap("将假设情景当作已发生事实");
    addFix("明确区分“情景假设”和“已验证事实”");
  }

  if (/(先给条件|取决于|成立前提是|边界在于)/.test(a)) {
    addStrength("推理边界清晰", 0, 8);
  }

  if (hasSourceTrace || hasTimeAnchor) {
    addStrength("事实描述可核验", 8, 0);
  }

  factualScore = clamp(factualScore, 0, 100);
  reasoningScore = clamp(reasoningScore, 0, 100);
  const overallScore = Math.round(factualScore * 0.6 + reasoningScore * 0.4);
  const overallLevel = computeLevel(overallScore);

  const rewriteRequired = hardInjury.size > 0 && rewrite_round < 1;
  const rewriteFocus = rewriteRequired
    ? Array.from(hardInjury).map((item) => {
        if (item.includes("时间锚点")) return "补充价格或判断对应的具体日期";
        if (item.includes("伪来源")) return "将模糊来源替换为可核验出处";
        if (item.includes("出处")) return "为关键事实断言补充出处或删除断言";
        if (item.includes("因果")) return "补充因果链中间证据，避免相关性直推因果";
        if (item.includes("交易结论")) return "给交易结论补充中间逻辑链与条件";
        if (item.includes("条件限定")) return "将必然结论改写为条件性判断";
        if (item.includes("逻辑断裂")) return "补齐推理链缺失环节";
        if (item.includes("概念偷换")) return "统一概念定义并重写结论段";
        if (item.includes("假设性推演")) return "区分假设情景与已验证事实";
        return `修复问题：${item}`;
      })
    : [];

  const rewriteReason =
    rewrite_round >= 1
      ? "已达到最大重写次数（1次），不再触发第二次重写。"
      : rewriteRequired
        ? "检测到事实或推理硬伤，建议仅对 issue_locations 对应句子做局部重写。"
        : "未发现必须重写的硬伤，可按建议做局部补强。";

  if (!rewriteRequired && suggestedFixes.length === 0 && riskFlags.length > 0) {
    addFix("优先补充证据线索，再评估是否需要改写核心结论");
  }

  const factualDiag =
    missingEvidence.length > 0
      ? `事实层缺口：${missingEvidence.slice(0, 3).join("；")}。`
      : "事实层未发现明显证据缺口。";
  const reasoningDiag =
    reasoningGaps.length > 0
      ? `推理层缺口：${reasoningGaps.slice(0, 3).join("；")}。`
      : "推理层未发现明显链路断裂。";
  const actionDiag =
    suggestedFixes.length > 0
      ? `修正建议：${suggestedFixes.slice(0, 3).join("；")}。`
      : "当前回答可维持主体结构，仅需常规事实复核。";

  const explanation = `诊断报告：事实可靠性 ${factualScore}，推理可靠性 ${reasoningScore}，综合可靠性 ${overallScore}（${overallLevel}）。${factualDiag}${reasoningDiag}${actionDiag}`;

  return {
    factual_score: factualScore,
    reasoning_score: reasoningScore,
    overall_score: overallScore,
    overall_level: overallLevel,
    risk_flags: riskFlags,
    strength_flags: strengthFlags,
    missing_evidence: missingEvidence,
    reasoning_gaps: reasoningGaps,
    suggested_fixes: suggestedFixes,
    rewrite_required: rewriteRequired,
    rewrite_focus: rewriteFocus,
    rewrite_reason: rewriteReason,
    issue_locations: issueLocations,
    explanation,
    mode,
    audit_triggered: true,
    rewrite_strategy: "targeted",
    rewrite_max_rounds: 1
  };
}

export function shouldTriggerAudit({ question, answer }: AuditInput): boolean {
  const q = question.trim();
  const a = answer.trim();
  const text = `${q} ${a}`;

  const hasNumber = /\d+(\.\d+)?%?/.test(a);
  const hasTimeSensitive = /(当前|现在|近期|最近|最新|今日|本周|本月)/.test(a);
  const hasReferenceClaim = /(机构|报告|政策|财报|公告|高管|专家|央行|统计局|路透|彭博|协会|表示)/.test(a);
  const hasStrongCausality = /(因此|所以).*(必然|一定|确定会|直接导致)/.test(a) || /(证明|意味着).*(必然|一定)/.test(a);
  const userExplicitAuditIntent = /(审计|核验|重写|严谨版|可信度|校验|fact check)/i.test(text);

  return hasNumber || hasTimeSensitive || hasReferenceClaim || hasStrongCausality || userExplicitAuditIntent;
}

export function buildQuickAuditResult(result: AuditResult): QuickAuditResult {
  const oneSentence = result.explanation.split("。")[0]?.trim();
  return {
    overall_level: result.overall_level,
    risk_flags: result.risk_flags.slice(0, 2),
    rewrite_required: result.rewrite_required,
    rewrite_focus: result.rewrite_focus.slice(0, 2),
    explanation: oneSentence ? `${oneSentence}。` : result.explanation
  };
}

export function buildSkippedDeepResult(): AuditResult {
  return {
    factual_score: 82,
    reasoning_score: 80,
    overall_score: 81,
    overall_level: "high",
    risk_flags: [],
    strength_flags: ["未命中高风险触发条件"],
    missing_evidence: [],
    reasoning_gaps: [],
    suggested_fixes: [],
    rewrite_required: false,
    rewrite_focus: [],
    rewrite_reason: "未触发深度审计条件，无需重写。",
    issue_locations: [],
    explanation: "诊断报告：未命中高风险触发条件，已跳过深度审计。若需严格核验，请改用 deep 模式或明确要求审计。",
    mode: "deep",
    audit_triggered: false,
    rewrite_strategy: "targeted",
    rewrite_max_rounds: 1
  };
}
