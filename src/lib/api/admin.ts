// Admin API used by the admin screens. NEXT_PUBLIC_ADMIN_MOCK=true serves browser-local demo
// data; otherwise requests go to the backend, which enforces every permission itself.

import { isAdminMockEnabled, type StaffRole } from "@/lib/auth/roles";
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
  AddStaffInput,
  ArticleInput,
  ChangePasswordInput,
  ContentCounts,
  ContentFilters,
  ServiceInput,
  StaffEvent,
  StaffMember,
  StaffWithPassword,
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

  /** The signed-in staff member as they are now, which can differ from their login token. */
  fetchMe(): Promise<StaffMember>;
  /** Also signs the person out everywhere. */
  changeOwnPassword(input: ChangePasswordInput): Promise<void>;

  fetchStaff(): Promise<StaffMember[]>;
  fetchStaffHistory(): Promise<StaffEvent[]>;
  addStaff(input: AddStaffInput): Promise<StaffWithPassword>;
  changeStaffRole(id: string, role: StaffRole): Promise<StaffMember>;
  resetStaffPassword(id: string): Promise<StaffWithPassword>;
  removeStaff(id: string): Promise<StaffMember>;
  restoreStaff(id: string, role: StaffRole): Promise<StaffWithPassword>;
}

export const adminApi: AdminApi = isAdminMockEnabled() ? mockAdminApi : httpAdminApi;
