export type AuditLevel = "high" | "medium" | "low";

export interface AuditResult {
  factual_score: number;
  reasoning_score: number;
  overall_score: number;
  overall_level: AuditLevel;
  risk_flags: string[];
  strength_flags: string[];
  missing_evidence: string[];
  reasoning_gaps: string[];
  suggested_fixes: string[];
  rewrite_required: boolean;
  rewrite_focus: string[];
  rewrite_reason: string;
  explanation: string;
}

export interface AuditInput {
  question: string;
  answer: string;
}
