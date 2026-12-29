// Admin API used by the admin screens. NEXT_PUBLIC_ADMIN_MOCK=true serves browser-local demo
// data; otherwise requests go to the backend, which enforces every permission itself.

import { isAdminMockEnabled, type AppRole } from "@/lib/auth/roles";
import { httpAdminApi } from "@/lib/api/admin-http";
import { mockAdminApi } from "@/lib/mocks/admin-api";
import type {
  AnalyticsSummary,
  HighRiskCase,
  SafetyRule,
  SafetyRuleInput,
  SafetyTestResult,
} from "@/lib/admin/safety";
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

  fetchSafetyRules(filters?: ContentFilters): Promise<SafetyRule[]>;
  fetchSafetyRule(id: string): Promise<SafetyRule>;
  createSafetyRule(input: SafetyRuleInput): Promise<SafetyRule>;
  updateSafetyRule(id: string, input: SafetyRuleInput): Promise<SafetyRule>;
  transitionSafetyRule(id: string, action: WorkflowAction, note?: string): Promise<SafetyRule>;
  /** Shows what chat would do with a message. Nothing is saved. */
  testSafetyMessage(message: string, includeDrafts: boolean): Promise<SafetyTestResult>;

  fetchAnalytics(days: number): Promise<AnalyticsSummary>;
  fetchHighRiskCases(days: number): Promise<HighRiskCase[]>;

  fetchAdminUsers(search?: string): Promise<AdminUser[]>;
  setAdminUserRole(userId: string, role: Exclude<AppRole, "guest">): Promise<AdminUser>;
}

export const adminApi: AdminApi = isAdminMockEnabled() ? mockAdminApi : httpAdminApi;
