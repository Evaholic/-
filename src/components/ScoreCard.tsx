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
  const meta = levelMap[result.level];
  const scorePercent = Math.max(0, Math.min(100, result.score));
  const scoreRingColor =
    result.level === "high" ? "from-emerald-400 to-cyan-400" : result.level === "medium" ? "from-amber-400 to-yellow-300" : "from-rose-400 to-orange-300";

  return (
    <div className="rounded-2xl border border-cyan-300/20 bg-gradient-to-br from-slate-900/90 to-slate-950/90 p-5 shadow-lg shadow-cyan-500/10 backdrop-blur">
      <div className="mb-2 flex items-center justify-between">
        <span className="text-sm text-slate-300">可信度得分</span>
        <span className={`rounded-full px-3 py-1 text-xs font-medium ${meta.bg} ${meta.color}`}>等级：{meta.label}</span>
      </div>
      <div className="mb-4 flex items-end justify-between gap-3 rounded-2xl border border-white/10 bg-black/20 px-4 py-4">
        <div className="flex items-end gap-3">
          <span className="text-6xl font-extrabold tracking-tight text-white">{result.score}</span>
          <span className="pb-2 text-slate-400">/ 100</span>
        </div>
        <div className={`h-12 w-12 rounded-full bg-gradient-to-br ${scoreRingColor} p-[2px]`}>
          <div className="flex h-full w-full items-center justify-center rounded-full bg-slate-950 text-[10px] text-slate-200">
            SCORE
          </div>
        </div>
      </div>
      <div className="mb-4">
        <div className="mb-1 flex items-center justify-between text-xs text-slate-400">
          <span>可信度进度</span>
          <span>{scorePercent}%</span>
        </div>
        <div className="h-2 rounded-full bg-slate-800">
          <div
            className={`h-2 rounded-full bg-gradient-to-r ${scoreRingColor} transition-all`}
            style={{ width: `${scorePercent}%` }}
          />
        </div>
      </div>
      <div className="flex items-center justify-between gap-2 text-sm">
        <span className="text-slate-400">可信等级</span>
        <span className={`${meta.color} font-medium`}>{meta.label}</span>
      </div>
      <div className="mt-2 flex items-center gap-2 text-sm">
        <span className={`inline-block h-2.5 w-2.5 rounded-full ${meta.dot}`} />
        <span className={meta.color}>{meta.label}</span>
      </div>
    </div>
  );
}
