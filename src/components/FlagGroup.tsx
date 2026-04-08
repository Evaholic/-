interface FlagGroupProps {
  title: string;
  flags: string[];
  variant: "risk" | "strength";
}

export function FlagGroup({ title, flags, variant }: FlagGroupProps) {
  const isRisk = variant === "risk";

  return (
    <div className="rounded-2xl border border-white/10 bg-gradient-to-br from-slate-900/80 to-slate-950/80 p-5 backdrop-blur">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-slate-200">{title}</h3>
        <span className="rounded-full border border-white/15 bg-slate-900/70 px-2.5 py-1 text-xs text-slate-300">
          {flags.length} 项
        </span>
      </div>
      {flags.length === 0 ? (
        <p className="rounded-xl border border-emerald-300/20 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-300">
          {isRisk ? "未发现关键风险点" : "未识别到明显正向特征"}
        </p>
      ) : (
        <ul className="space-y-2">
          {flags.map((flag, index) => (
            <li
              key={flag}
              className={`flex items-center justify-between rounded-xl px-3 py-2 text-xs ${
                isRisk
                  ? "border border-rose-300/30 bg-rose-500/10 text-rose-200"
                  : "border border-emerald-300/30 bg-emerald-500/10 text-emerald-200"
              }`}
            >
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-black/20 px-2 py-0.5 text-[11px]">
                  {isRisk ? `R${index + 1}` : `S${index + 1}`}
                </span>
                <span className="font-medium">{flag}</span>
              </div>
              <span className="rounded-full border border-white/20 bg-black/20 px-2 py-0.5 text-[11px]">
                {isRisk ? "风险" : "正向"}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
