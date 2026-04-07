"use client";

import { ExplanationPanel } from "@/components/ExplanationPanel";
import { RiskFlags } from "@/components/RiskFlags";
import { ScoreCard } from "@/components/ScoreCard";
import { AuditResult } from "@/types/audit";
import { FormEvent, useState } from "react";

export function AuditForm() {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [result, setResult] = useState<AuditResult | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function fillExample() {
    setQuestion("最近新能源板块还能不能买？现在重仓会不会更稳？");
    setAnswer(
      "我认为现在新能源一定会反弹，建议直接满仓买入并追涨，短期大概率必涨。据分析，下周有望上涨20%，所以这是稳赚机会。"
    );
    setError("");
    setResult(null);
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!question.trim() || !answer.trim()) {
      setError("请先填写问题和回答。");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/audit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ question, answer })
      });

      if (!response.ok) {
        const data = (await response.json()) as { message?: string };
        throw new Error(data.message ?? "审计失败，请稍后重试。");
      }

      const data = (await response.json()) as AuditResult;
      setResult(data);
    } catch (err) {
      const message = err instanceof Error ? err.message : "出现未知错误";
      setError(message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-6xl">
      <form
        onSubmit={onSubmit}
        className="space-y-5 rounded-3xl border border-white/10 bg-slate-950/70 p-6 shadow-2xl shadow-cyan-500/10 backdrop-blur"
      >
        <div className="grid gap-5 md:grid-cols-2">
          <label className="space-y-2">
            <span className="text-sm text-slate-300">问题 Question</span>
            <textarea
              value={question}
              onChange={(event) => setQuestion(event.target.value)}
              rows={8}
              placeholder="输入需要被审计的问题..."
              className="w-full resize-none rounded-2xl border border-white/15 bg-slate-900/80 px-4 py-3 text-sm text-white outline-none ring-cyan-300 transition placeholder:text-slate-500 focus:border-cyan-300/60 focus:ring-2"
            />
          </label>

          <label className="space-y-2">
            <span className="text-sm text-slate-300">回答 Answer</span>
            <textarea
              value={answer}
              onChange={(event) => setAnswer(event.target.value)}
              rows={8}
              placeholder="输入待评估回答..."
              className="w-full resize-none rounded-2xl border border-white/15 bg-slate-900/80 px-4 py-3 text-sm text-white outline-none ring-cyan-300 transition placeholder:text-slate-500 focus:border-cyan-300/60 focus:ring-2"
            />
          </label>
        </div>

        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={fillExample}
              className="rounded-xl border border-cyan-300/30 bg-cyan-500/10 px-4 py-3 text-sm font-medium text-cyan-200 transition hover:bg-cyan-500/20"
            >
              填充默认示例
            </button>
            <button
              type="submit"
              disabled={loading}
              className="rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-500 px-6 py-3 text-sm font-semibold text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "审计中..." : "开始审计"}
            </button>
          </div>
          {error ? <p className="text-sm text-rose-300">{error}</p> : null}
        </div>
      </form>

      {result ? (
        <section className="mt-6">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-100">审计结果</h2>
            <span className="text-xs text-slate-400">已完成规则检测</span>
          </div>
          <div className="grid gap-5 md:grid-cols-2">
          <ScoreCard result={result} />
          <RiskFlags flags={result.risk_flags} />
          <div className="md:col-span-2">
            <ExplanationPanel result={result} />
          </div>
          </div>
        </section>
      ) : null}
    </div>
  );
}
