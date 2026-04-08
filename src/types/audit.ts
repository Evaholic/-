export type AuditLevel = "high" | "medium" | "low";
export type AuditMode = "quick" | "deep";

export interface IssueLocation {
  id: string;
  category: "factual" | "reasoning";
  label: string;
  sentence_index: number;
  text_span: string;
  start_text?: string;
  end_text?: string;
  reason: string;
  suggested_fix: string;
}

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
  issue_locations: IssueLocation[];
  explanation: string;
  mode?: AuditMode;
  audit_triggered?: boolean;
  trigger_reasons?: string[];
  rewrite_strategy?: "targeted";
  rewrite_max_rounds?: 1;
}

export interface QuickAuditResult {
  overall_level: AuditLevel;
  risk_flags: string[];
  rewrite_required: boolean;
  rewrite_focus: string[];
  explanation: string;
}

export interface AuditInput {
  question: string;
  answer: string;
  mode?: AuditMode;
  rewrite_round?: number;
}
