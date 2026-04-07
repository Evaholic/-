export type AuditLevel = "high" | "medium" | "low";

export interface AuditResult {
  score: number;
  level: AuditLevel;
  risk_flags: string[];
  explanation: string;
}

export interface AuditInput {
  question: string;
  answer: string;
}
