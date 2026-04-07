import { AuditForm } from "@/components/AuditForm";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top,_#1e293b,_#020617_55%)] px-6 py-10 text-white md:px-10">
      <div className="mx-auto mb-8 max-w-6xl">
        <p className="mb-2 inline-flex rounded-full border border-cyan-300/30 bg-cyan-400/10 px-3 py-1 text-xs text-cyan-200">
          Full-stack Demo
        </p>
        <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">回答可信度审计</h1>
        <p className="mt-3 max-w-2xl text-sm text-slate-300 md:text-base">
          输入问题与回答，系统基于规则法生成可信度分数、风险标签与解释说明。后续可平滑替换为模型评分策略。
        </p>
        <p className="mt-2 max-w-3xl text-xs text-slate-400 md:text-sm">
          本工具用于回答可信度筛查与表达风险提示，不等同于事实最终核验。
        </p>
      </div>

      <section aria-label="审计输入与结果展示">
        <AuditForm />
      </section>
    </main>
  );
}
