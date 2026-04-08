import { AuditResult } from "@/types/audit";

interface ExplanationPanelProps {
  result: AuditResult;
}

const levelDisplay = {
  high: "高可信",
  medium: "中等可信",
  low: "低可信"
};

export function ExplanationPanel({ result }: ExplanationPanelProps) {
  const levelText = levelDisplay[result.overall_level];
  const verdict =
    result.overall_level === "high"
      ? "可作为参考结论"
      : result.overall_level === "medium"
        ? "建议补充证据后使用"
        : "不建议直接采纳";
  const headline =
    result.overall_level === "high"
      ? "事实与推理层面整体稳定。"
      : result.overall_level === "medium"
        ? "存在中等事实或推理风险，建议补充核验信息。"
        : "存在明显事实或推理风险，建议谨慎采用。";

  return (
    <div className="rounded-2xl border border-cyan-300/20 bg-gradient-to-br from-slate-900/85 to-slate-950/85 p-5 shadow-lg shadow-cyan-500/10 backdrop-blur">
      <h3 className="mb-3 text-sm font-semibold text-slate-100">审计报告说明</h3>
      <div className="mb-3 grid gap-2 rounded-xl border border-white/10 bg-black/20 p-3 text-xs text-slate-300 md:grid-cols-3">
        <p>审计等级：{levelText}</p>
        <p>综合分数：{result.overall_score} / 100</p>
        <p>结论建议：{verdict}</p>
      </div>
      <div className="mb-3 grid gap-2 rounded-xl border border-white/10 bg-black/20 p-3 text-xs text-slate-300 md:grid-cols-2">
        <p>事实可靠性：{result.factual_score}</p>
        <p>推理可靠性：{result.reasoning_score}</p>
      </div>
      <div className="space-y-3 rounded-xl border border-white/10 bg-slate-950/50 p-4">
        <p className="text-sm font-medium text-cyan-200">执行摘要：{headline}</p>
        <p className="text-sm leading-7 text-slate-300">{result.explanation}</p>
        <p className="text-xs text-slate-400">
          报告提示：本结果用于事实可靠性与推理可靠性筛查，不构成事实最终核验。
        </p>
      </div>
    </div>
  );
}
