import type { ServiceApprovalStatus, ServiceRecord } from "@/lib/api/services";
import type { AppRole } from "@/lib/auth/roles";

export type ContentStatus = ServiceApprovalStatus;

export const CONTENT_STATUSES: readonly ContentStatus[] = [
  "draft",
  "pending_approval",
  "approved",
  "retired",
];

export type WorkflowAction = "submit" | "approve" | "return" | "retire";

export type ContentType = "service" | "article";

/** Review metadata shared by services and articles (plan WS2.3). */
export interface ReviewMeta {
  reviewedBy: string | null;
  reviewedAt: string | null;
  reviewNote: string | null;
  publishedAt: string | null;
  updatedAt: string;
  updatedBy: string | null;
}

export type AdminService = ServiceRecord & ReviewMeta;

export type ServiceInput = Omit<
  ServiceRecord,
  "id" | "approvalStatus" | "version"
>;

export interface AdminArticle extends ReviewMeta {
  id: string;
  slug: string;
  titleEn: string;
  titleAr: string;
  categoryEn: string;
  categoryAr: string;
  summaryEn: string;
  summaryAr: string;
  bodyEn: string;
  bodyAr: string;
  readTimeMinutes: number;
  approvalStatus: ContentStatus;
  version: string;
}

export type ArticleInput = Omit<
  AdminArticle,
  "id" | "approvalStatus" | "version" | keyof ReviewMeta
>;

export type SignInMethod = "email" | "nafath" | "anonymous";

export interface AdminUser {
  id: string;
  fullName: string;
  email: string | null;
  role: AppRole;
  signInMethods: SignInMethod[];
  createdAt: string;
}

export interface ContentCounts {
  services: Record<ContentStatus, number>;
  articles: Record<ContentStatus, number>;
}
