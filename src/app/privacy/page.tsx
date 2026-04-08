export default function PrivacyPage() {
  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top,_#1e293b,_#020617_55%)] px-6 py-10 text-white md:px-10">
      <div className="mx-auto max-w-4xl rounded-3xl border border-white/10 bg-slate-950/70 p-6 shadow-2xl shadow-cyan-500/10 backdrop-blur md:p-8">
        <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">隐私政策 Privacy Policy</h1>
        <p className="mt-4 text-sm leading-7 text-slate-300 md:text-base">
          本页面说明「回答可信度审计」工具如何处理你提交的数据。我们重视用户隐私，并尽量以最小化原则处理信息。
        </p>

        <section className="mt-8 space-y-6 text-sm leading-7 text-slate-300 md:text-base">
          <div>
            <h2 className="text-base font-semibold text-slate-100 md:text-lg">1. 工具用途</h2>
            <p className="mt-2">本工具用于回答可信度筛查，帮助识别表达风险与信息质量问题，不等同于事实最终核验。</p>
          </div>

          <div>
            <h2 className="text-base font-semibold text-slate-100 md:text-lg">2. 数据处理方式</h2>
            <p className="mt-2">
              当你提交 `question` 和 `answer` 时，前端会将数据发送到 `/api/audit` 接口进行规则审计处理。
            </p>
          </div>

          <div>
            <h2 className="text-base font-semibold text-slate-100 md:text-lg">3. 接口返回内容</h2>
            <p className="mt-2">
              审计接口返回结构化结果，包括：`score`、`level`、`risk_flags`、`explanation`，用于前端结果展示。
            </p>
          </div>

          <div>
            <h2 className="text-base font-semibold text-slate-100 md:text-lg">4. 存储说明</h2>
            <p className="mt-2">
              默认不长期存储用户提交内容。当前项目未配置数据库时，提交数据仅在接口处理过程中短暂存在于运行内存中。
            </p>
          </div>

          <div>
            <h2 className="text-base font-semibold text-slate-100 md:text-lg">5. 用户注意事项</h2>
            <p className="mt-2">请勿提交敏感个人信息（如身份证号、银行卡号、详细住址、医疗隐私等）。</p>
          </div>

          <div>
            <h2 className="text-base font-semibold text-slate-100 md:text-lg">6. 联系方式</h2>
            <p className="mt-2">
              如有隐私相关问题，请联系：<a className="text-cyan-300 underline underline-offset-4" href="mailto:your@email.com">your@email.com</a>
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
