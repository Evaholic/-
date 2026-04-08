import { IssueLocation } from "@/types/audit";

interface IssueLocationListProps {
  issues: IssueLocation[];
}

export function IssueLocationList({ issues }: IssueLocationListProps) {
  return (
    <div className="rounded-2xl border border-white/10 bg-gradient-to-br from-slate-900/80 to-slate-950/80 p-5 backdrop-blur md:col-span-2">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-slate-200">关键风险点</h3>
        <span className="rounded-full border border-white/15 bg-slate-900/70 px-2.5 py-1 text-xs text-slate-300">
          {issues.length} 项
        </span>
      </div>

      {issues.length === 0 ? (
        <p className="rounded-xl border border-emerald-300/20 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-300">
          未发现关键风险点
        </p>
      ) : (
        <ul className="space-y-3">
          {issues.map((issue) => (
            <li key={issue.id} className="rounded-xl border border-rose-300/30 bg-rose-500/10 p-3 text-sm text-rose-100">
              <div className="mb-2 flex items-center justify-between gap-3">
                <p className="font-semibold text-rose-100">
                  {issue.id} · {issue.label}
                </p>
                <span className="rounded-full border border-rose-200/20 bg-black/20 px-2 py-0.5 text-[11px]">
                  {issue.category === "factual" ? "事实层" : "推理层"} · 句子 {issue.sentence_index}
                </span>
              </div>
              <p className="mb-2 rounded-lg border border-white/10 bg-black/20 px-2 py-1 text-xs text-rose-50/95">命中原句：{issue.text_span}</p>
              <p className="text-xs text-rose-100/90">问题说明：{issue.reason}</p>
              <p className="mt-1 text-xs text-rose-100/90">建议修改：{issue.suggested_fix}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
