import { auditAnswer, buildQuickAuditResult, buildSkippedDeepResult, shouldTriggerAudit } from "@/lib/audit";
import { AuditInput, AuditMode } from "@/types/audit";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Partial<AuditInput> & { mode?: AuditMode };
    const question = body.question?.trim() ?? "";
    const answer = body.answer?.trim() ?? "";
    const mode: AuditMode = body.mode === "quick" ? "quick" : "deep";
    const rewriteRound = typeof body.rewrite_round === "number" ? body.rewrite_round : 0;

    if (!question || !answer) {
      return NextResponse.json(
        {
          message: "question 和 answer 为必填字段"
        },
        { status: 400 }
      );
    }

    const shouldAudit = shouldTriggerAudit({ question, answer });

    if (!shouldAudit) {
      const skipped = buildSkippedDeepResult();
      if (mode === "quick") {
        return NextResponse.json(buildQuickAuditResult(skipped), { status: 200 });
      }
      return NextResponse.json(skipped, { status: 200 });
    }

    const result = auditAnswer({ question, answer, mode, rewrite_round: rewriteRound });

    if (mode === "quick") {
      return NextResponse.json(buildQuickAuditResult(result), { status: 200 });
    }
    return NextResponse.json(result, { status: 200 });
  } catch {
    return NextResponse.json(
      {
        message: "请求格式错误，请传入合法 JSON"
      },
      { status: 400 }
    );
  }
}
