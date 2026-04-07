import { auditAnswer } from "@/lib/audit";
import { AuditInput } from "@/types/audit";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Partial<AuditInput>;
    const question = body.question?.trim() ?? "";
    const answer = body.answer?.trim() ?? "";

    if (!question || !answer) {
      return NextResponse.json(
        {
          message: "question 和 answer 为必填字段"
        },
        { status: 400 }
      );
    }

    const result = auditAnswer({ question, answer });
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
