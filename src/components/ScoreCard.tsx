import { AuditResult } from "@/types/audit";

interface ScoreCardProps {
  result: AuditResult;
}

const levelMap = {
  high: { label: "高可信", color: "text-emerald-300", dot: "bg-emerald-400", bg: "bg-emerald-500/10" },
  medium: { label: "中等可信", color: "text-amber-300", dot: "bg-amber-400", bg: "bg-amber-500/10" },
  low: { label: "低可信", color: "text-rose-300", dot: "bg-rose-400", bg: "bg-rose-500/10" }
};

export function ScoreCard({ result }: ScoreCardProps) {
  const meta = levelMap[result.overall_level];
  const factualPercent = Math.max(0, Math.min(100, result.factual_score));
  const reasoningPercent = Math.max(0, Math.min(100, result.reasoning_score));
  const overallPercent = Math.max(0, Math.min(100, result.overall_score));

  return (
    <div className="rounded-2xl border border-cyan-300/20 bg-gradient-to-br from-slate-900/90 to-slate-950/90 p-5 shadow-lg shadow-cyan-500/10 backdrop-blur md:col-span-2">
      <div className="mb-2 flex items-center justify-between">
        <span className="text-sm text-slate-300">可靠性指标</span>
        <span className={`rounded-full px-3 py-1 text-xs font-medium ${meta.bg} ${meta.color}`}>等级：{meta.label}</span>
      </div>
      <div className="space-y-3 rounded-2xl border border-white/10 bg-black/20 px-4 py-4">
        <div>
          <div className="mb-1 flex items-center justify-between text-xs text-slate-300">
            <span>事实可靠性</span>
            <span>{result.factual_score}</span>
          </div>
          <div className="h-2 rounded-full bg-slate-800">
            <div className="h-2 rounded-full bg-gradient-to-r from-cyan-400 to-sky-400" style={{ width: `${factualPercent}%` }} />
          </div>
        </div>
        <div>
          <div className="mb-1 flex items-center justify-between text-xs text-slate-300">
            <span>推理可靠性</span>
            <span>{result.reasoning_score}</span>
          </div>
          <div className="h-2 rounded-full bg-slate-800">
            <div className="h-2 rounded-full bg-gradient-to-r from-indigo-400 to-violet-400" style={{ width: `${reasoningPercent}%` }} />
          </div>
        </div>
        <div>
          <div className="mb-1 flex items-center justify-between text-xs text-slate-300">
            <span>综合可靠性</span>
            <span>{result.overall_score}</span>
          </div>
          <div className="h-2 rounded-full bg-slate-800">
            <div className="h-2 rounded-full bg-gradient-to-r from-emerald-400 to-cyan-400" style={{ width: `${overallPercent}%` }} />
          </div>
        </div>
      </div>
    </div>
  );
}
