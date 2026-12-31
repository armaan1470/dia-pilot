import type { StaffRole } from "@/lib/auth/roles";
import type { RiskLevel, SafetyRule } from "./safety";
import type { AdminArticle, AdminService, ContentStatus, ReviewMeta } from "./types";
import { isOwnWork, PERMISSIONS } from "./workflow";

/** The three kinds of managed content. Each one is also its path under /admin. */
export const CONTENT_KINDS = ["services", "articles", "safety"] as const;
export type ContentKind = (typeof CONTENT_KINDS)[number];

type Localized = { ar: string; en: string };

/** What the lists and the home page need to know about a service, article or safety rule. */
export interface ContentItem {
  id: string;
  kind: ContentKind;
  slug: string;
  title: Localized;
  status: ContentStatus;
  isLive: boolean;
  /** A reviewer sent it back with a note. */
  isReturned: boolean;
  updatedAt: string;
  contributors: string[];
  category?: Localized;
  riskLevel?: RiskLevel;
}

type ManagedRecord = ReviewMeta & { id: string; slug: string; approvalStatus: ContentStatus };

function toItem(kind: ContentKind, record: ManagedRecord, title: Localized): ContentItem {
  return {
    id: record.id,
    kind,
    slug: record.slug,
    title,
    status: record.approvalStatus,
    isLive: record.isLive,
    isReturned: record.approvalStatus === "draft" && Boolean(record.reviewNote),
    updatedAt: record.updatedAt,
    contributors: record.contributors,
  };
}

export const serviceItem = (service: AdminService): ContentItem =>
  toItem("services", service, { ar: service.nameAr, en: service.nameEn });

export const articleItem = (article: AdminArticle): ContentItem => ({
  ...toItem("articles", article, { ar: article.titleAr, en: article.titleEn }),
  category: { ar: article.categoryAr, en: article.categoryEn },
});

export const safetyRuleItem = (rule: SafetyRule): ContentItem => ({
  ...toItem("safety", rule, { ar: rule.nameAr, en: rule.nameEn }),
  riskLevel: rule.riskLevel,
});

/**
 * Splits the items into the ones this person can move forward and the ones waiting for someone
 * else. Both start with the longest wait, after anything a reviewer sent back.
 */
export function workQueue(items: ContentItem[], role: StaffRole, userId: string | null) {
  const { approve, editDraft } = PERMISSIONS[role];
  const oldestFirst = [...items].sort(
    (a, b) => Number(b.isReturned) - Number(a.isReturned) || a.updatedAt.localeCompare(b.updatedAt),
  );
  const canReview = (item: ContentItem) => approve && !isOwnWork(item, userId);

  return {
    mine: oldestFirst.filter(
      (item) =>
        (item.status === "draft" && editDraft) ||
        (item.status === "pending_approval" && canReview(item)),
    ),
    waiting: oldestFirst.filter((item) => item.status === "pending_approval" && !canReview(item)),
  };
}
