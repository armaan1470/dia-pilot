import type { ArticleContent } from "@/lib/api/articles";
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
  /** Patients can see a version of this item, whatever its working copy's status. */
  isLive: boolean;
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

export interface AdminArticle extends ArticleContent, ReviewMeta {
  id: string;
  slug: string;
  approvalStatus: ContentStatus;
  version: string;
}

export type ArticleInput = Omit<
  AdminArticle,
  "id" | "approvalStatus" | "version" | keyof ReviewMeta
>;

export interface ContentFilters {
  search?: string;
  status?: ContentStatus | "all";
}

/** Error codes returned as `ApiError.message`; the UI translates them (admin.errors.*). */
export const ADMIN_ERROR_CODES = [
  "not_found",
  "forbidden",
  "invalid_transition",
  "slug_taken",
  "slug_locked",
  "self_role_change",
  "validation",
  "unauthenticated",
  "invalid_token",
  "unavailable",
  "auth_unavailable",
  "auth_not_configured",
  "users_not_configured",
] as const;

export type AdminErrorCode = (typeof ADMIN_ERROR_CODES)[number];

/** The backend lists at most this many users; the rest are found by searching. */
export const MAX_LISTED_USERS = 100;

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
  safetyRules: Record<ContentStatus, number>;
}
