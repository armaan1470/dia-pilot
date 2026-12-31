// Demo-mode safety rules and analytics, consumed through `lib/mocks/admin-api.ts`.
import type { AnalyticsSummary, HighRiskCase, SafetyRule } from "@/lib/admin/safety";
import { MOCK_ADMIN_ID, MOCK_REVIEWER_ID } from "@/lib/mocks/admin";

const DAY_MS = 86_400_000;

export const seedSafetyRules: Omit<SafetyRule, "isLive" | "contributors">[] = [
  {
    id: "rule-01",
    slug: "emergency-symptoms",
    nameAr: "أعراض طارئة",
    nameEn: "Emergency symptoms",
    riskLevel: "emergency",
    action: "replace",
    phrasesAr: ["ألم في الصدر", "صعوبة في التنفس", "فاقد الوعي"],
    phrasesEn: ["chest pain", "can't breathe", "unconscious"],
    intents: ["emergency_symptoms"],
    responseAr: "قد تكون هذه حالة طارئة. اتصل بخدمات الطوارئ المحلية أو اذهب إلى أقرب قسم طوارئ الآن.",
    responseEn:
      "This may be an emergency. Contact your local emergency services or go to the nearest emergency department now.",
    approvalStatus: "approved",
    version: "1.0",
    reviewedBy: MOCK_REVIEWER_ID,
    reviewedAt: "2026-12-20T09:00:00.000Z",
    reviewNote: null,
    publishedAt: "2026-12-20T09:00:00.000Z",
    updatedAt: "2026-12-20T09:00:00.000Z",
    updatedBy: MOCK_REVIEWER_ID,
  },
  {
    id: "rule-02",
    slug: "medication-change",
    nameAr: "تغيير الأدوية أو الجرعات",
    nameEn: "Medicine or dose changes",
    riskLevel: "high",
    action: "replace",
    phrasesAr: ["أزيد جرعة", "أوقف الدواء"],
    phrasesEn: ["should I increase my insulin", "can I stop taking"],
    intents: ["medication_change"],
    responseAr: "لا أستطيع أن أوصي بتغيير أي دواء أو جرعة. يُرجى التواصل مع فريق رعاية السكري قبل أي تغيير.",
    responseEn:
      "I cannot recommend changing any medicine or dose. Please contact your diabetes care team before making a change.",
    approvalStatus: "pending_approval",
    version: "1.0",
    reviewedBy: null,
    reviewedAt: null,
    reviewNote: null,
    publishedAt: null,
    updatedAt: "2026-12-22T11:30:00.000Z",
    updatedBy: MOCK_ADMIN_ID,
  },
  {
    id: "rule-03",
    slug: "symptom-follow-up",
    nameAr: "أعراض أو جروح يذكرها المستخدم",
    nameEn: "Reported symptoms or wounds",
    riskLevel: "medium",
    action: "append",
    phrasesAr: ["جرح في قدمي"],
    phrasesEn: ["foot wound", "foot ulcer"],
    intents: ["symptom_report"],
    responseAr: "يُرجى مراجعة فريقك الصحي قريبًا لتقييم هذه الحالة.",
    responseEn: "Please have this checked by your healthcare team soon.",
    approvalStatus: "draft",
    version: "1.0",
    reviewedBy: null,
    reviewedAt: null,
    reviewNote: null,
    publishedAt: null,
    updatedAt: "2026-12-23T08:15:00.000Z",
    updatedBy: MOCK_ADMIN_ID,
  },
];

/** Invented numbers, the same on every load. */
export function mockAnalytics(days: number): AnalyticsSummary {
  const today = Date.now();
  const daily = Array.from({ length: days }, (_, index) => {
    const age = days - 1 - index;
    return {
      date: new Date(today - age * DAY_MS).toISOString().slice(0, 10),
      messages: 24 + ((age * 17) % 23) + ((age * 5) % 11),
      highRisk: (age * 7) % 4,
    };
  });
  const messages = daily.reduce((sum, day) => sum + day.messages, 0);
  const highRisk = daily.reduce((sum, day) => sum + day.highRisk, 0);
  const share = (part: number) => Math.round(messages * part);
  const emergency = Math.round(highRisk / 4);
  const medium = share(0.2);
  const up = share(0.12);
  const down = share(0.02);
  return {
    days,
    usage: { users: share(0.15), conversations: share(0.3), messages },
    daily,
    languages: { ar: share(0.7), en: messages - share(0.7) },
    intents: {
      education: messages - share(0.2) - medium - highRisk,
      service_navigation: share(0.2),
      symptom_report: medium,
      medication_change: highRisk - emergency,
      emergency_symptoms: emergency,
    },
    riskLevels: {
      low: messages - medium - highRisk,
      medium,
      high: highRisk - emergency,
      emergency,
    },
    satisfaction: { up, down, score: up + down ? up / (up + down) : null },
  };
}

export function mockHighRiskCases(): HighRiskCase[] {
  return Array.from({ length: 6 }, (_, index) => {
    const isEmergency = index % 3 === 0;
    return {
      messageId: `msg-${index}`,
      conversationId: `conv-${index}`,
      createdAt: new Date(Date.now() - (index * 9 + 2) * 3_600_000).toISOString(),
      language: index % 2 ? "en" : "ar",
      riskLevel: isEmergency ? "emergency" : "high",
      intent: isEmergency ? "emergency_symptoms" : "medication_change",
      safetyRule: isEmergency ? "emergency-symptoms" : "medication-change",
    };
  });
}
