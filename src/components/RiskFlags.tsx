interface RiskFlagsProps {
  flags: string[];
}

function getRiskSeverity(flag: string): "高" | "中" | "低" {
  if (/高风险投资|绝对化|缺少可核验依据|因果跳跃/.test(flag)) return "高";
  if (/时效敏感|来源|预测性|具体数字/.test(flag)) return "中";
  return "低";
}

export function RiskFlags({ flags }: RiskFlagsProps) {
  return (
    <div className="rounded-2xl border border-white/10 bg-gradient-to-br from-slate-900/80 to-slate-950/80 p-5 backdrop-blur">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-slate-200">风险标签</h3>
        <span className="rounded-full border border-white/15 bg-slate-900/70 px-2.5 py-1 text-xs text-slate-300">
          {flags.length} 项
        </span>
      </div>
      {flags.length === 0 ? (
        <p className="rounded-xl border border-emerald-300/20 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-300">
          未发现明显风险标签
        </p>
      ) : (
        <ul className="space-y-2">
          {flags.map((flag, index) => (
            <li
              key={flag}
              className="flex items-center justify-between rounded-xl border border-rose-300/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-200"
            >
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-black/20 px-2 py-0.5 text-[11px] text-rose-100/80">R{index + 1}</span>
                <span className="font-medium">{flag}</span>
              </div>
              <span className="rounded-full border border-rose-300/30 bg-rose-900/20 px-2 py-0.5 text-[11px]">
                {getRiskSeverity(flag)}风险
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
