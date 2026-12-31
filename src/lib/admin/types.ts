import type { ArticleContent } from "@/lib/api/articles";
import type { ServiceApprovalStatus, ServiceRecord } from "@/lib/api/services";
import type { StaffRole } from "@/lib/auth/roles";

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
  /** Staff who can't approve this item, because they worked on it. */
  contributors: string[];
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
  "own_content",
  "own_account",
  "email_taken",
  "staff_inactive",
  "staff_active",
  "staff_access_removed",
  "password_change_required",
  "wrong_password",
  "same_password",
  "weak_password",
  "validation",
  "unauthenticated",
  "invalid_token",
  "unavailable",
  "auth_unavailable",
  "auth_not_configured",
  "staff_not_configured",
] as const;

export type AdminErrorCode = (typeof ADMIN_ERROR_CODES)[number];

/** A staff account. Patients are separate accounts and never listed in the admin panel. */
export interface StaffMember {
  id: string;
  fullName: string;
  email: string | null;
  role: StaffRole;
  isActive: boolean;
  mustChangePassword: boolean;
}

/** The password is only ever sent once, in the answer to the request that created it. */
export type StaffWithPassword = StaffMember & { temporaryPassword: string };

export interface StaffEvent {
  id: number;
  staffName: string | null;
  action: "added" | "role_changed" | "password_reset" | "removed" | "restored" | "deleted";
  oldRole: StaffRole | null;
  newRole: StaffRole | null;
  /** Null when the change was made directly in the database. */
  actorName: string | null;
  createdAt: string;
}

export interface AddStaffInput {
  fullName: string;
  email: string;
  role: StaffRole;
}

export interface ChangePasswordInput {
  currentPassword: string;
  newPassword: string;
}

export const MIN_STAFF_PASSWORD_LENGTH = 10;

export interface ContentCounts {
  services: Record<ContentStatus, number>;
  articles: Record<ContentStatus, number>;
  safetyRules: Record<ContentStatus, number>;
}
