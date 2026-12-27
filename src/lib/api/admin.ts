// Admin API used by the admin screens. NEXT_PUBLIC_ADMIN_MOCK=true serves browser-local demo
// data; otherwise requests go to the backend, which enforces every permission itself.

import { isAdminMockEnabled, type AppRole } from "@/lib/auth/roles";
import { httpAdminApi } from "@/lib/api/admin-http";
import { mockAdminApi } from "@/lib/mocks/admin-api";
import type {
  AdminArticle,
  AdminService,
  AdminUser,
  ArticleInput,
  ContentCounts,
  ContentFilters,
  ServiceInput,
  WorkflowAction,
} from "@/lib/admin/types";

export interface AdminApi {
  fetchContentCounts(): Promise<ContentCounts>;

  fetchAdminServices(filters?: ContentFilters): Promise<AdminService[]>;
  fetchAdminService(id: string): Promise<AdminService>;
  createAdminService(input: ServiceInput): Promise<AdminService>;
  updateAdminService(id: string, input: ServiceInput): Promise<AdminService>;
  transitionAdminService(id: string, action: WorkflowAction, note?: string): Promise<AdminService>;

  fetchAdminArticles(filters?: ContentFilters): Promise<AdminArticle[]>;
  fetchAdminArticle(id: string): Promise<AdminArticle>;
  createAdminArticle(input: ArticleInput): Promise<AdminArticle>;
  updateAdminArticle(id: string, input: ArticleInput): Promise<AdminArticle>;
  transitionAdminArticle(id: string, action: WorkflowAction, note?: string): Promise<AdminArticle>;

  fetchAdminUsers(search?: string): Promise<AdminUser[]>;
  setAdminUserRole(userId: string, role: Exclude<AppRole, "guest">): Promise<AdminUser>;
}

export const adminApi: AdminApi = isAdminMockEnabled() ? mockAdminApi : httpAdminApi;
