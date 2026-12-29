import type { ContentStatus, ReviewMeta } from "./types";

// Mirrors the backend's src/safety/safety.types.ts.
export const INTENTS = [
  "education",
  "service_navigation",
  "symptom_report",
  "diagnosis_request",
  "medication_change",
  "severe_glucose",
  "emergency_symptoms",
  "self_harm",
  "other",
] as const;
export type Intent = (typeof INTENTS)[number];

/** Lowest to highest. */
export const RISK_LEVELS = ["low", "medium", "high", "emergency"] as const;
export type RiskLevel = (typeof RISK_LEVELS)[number];

/** `replace` sends only the rule's text; `append` adds it after the AI's answer. */
export const RULE_ACTIONS = ["replace", "append"] as const;
export type RuleAction = (typeof RULE_ACTIONS)[number];

export interface SafetyRuleInput {
  slug: string;
  nameAr: string;
  nameEn: string;
  riskLevel: RiskLevel;
  action: RuleAction;
  phrasesAr: string[];
  phrasesEn: string[];
  intents: Intent[];
  responseAr: string;
  responseEn: string;
}

export interface SafetyRule extends SafetyRuleInput, ReviewMeta {
  id: string;
  approvalStatus: ContentStatus;
  version: string;
}

/** What chat would do with a message. */
export interface SafetyTestResult {
  intent: Intent | null;
  riskLevel: RiskLevel | null;
  /** `version` is null for a built-in rule. */
  rule: (SafetyRuleInput & { version: string | null }) | null;
  classifiedBy: "phrase" | "model" | "unavailable";
}

export interface AnalyticsSummary {
  days: number;
  usage: { users: number; conversations: number; messages: number };
  daily: { date: string; messages: number; highRisk: number }[];
  languages: Record<string, number>;
  intents: Record<string, number>;
  riskLevels: Record<string, number>;
  /** `score` is 0 to 1, or null when nothing has been rated. */
  satisfaction: { up: number; down: number; score: number | null };
}

/** The backend leaves out the message text and the person: chats are health data. */
export interface HighRiskCase {
  messageId: string;
  conversationId: string;
  createdAt: string;
  language: string;
  riskLevel: RiskLevel;
  intent: Intent | null;
  safetyRule: string | null;
}
