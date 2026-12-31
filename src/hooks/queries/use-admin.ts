"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { ApiError } from "@/lib/api/services";
import { adminApi } from "@/lib/api/admin";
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
  ContentCounts,
  ContentFilters,
  ServiceInput,
  StaffEvent,
  StaffMember,
  StaffWithPassword,
  WorkflowAction,
} from "@/lib/admin/types";
import type { StaffRole } from "@/lib/auth/roles";

export const adminQueryKeys = {
  all: ["admin"] as const,
  counts: () => [...adminQueryKeys.all, "counts"] as const,
  services: (filters: ContentFilters = {}) => [...adminQueryKeys.all, "services", filters] as const,
  service: (id: string) => [...adminQueryKeys.all, "service", id] as const,
  articles: (filters: ContentFilters = {}) => [...adminQueryKeys.all, "articles", filters] as const,
  article: (id: string) => [...adminQueryKeys.all, "article", id] as const,
  safetyRules: (filters: ContentFilters = {}) =>
    [...adminQueryKeys.all, "safetyRules", filters] as const,
  safetyRule: (id: string) => [...adminQueryKeys.all, "safetyRule", id] as const,
  analytics: (days: number) => [...adminQueryKeys.all, "analytics", days] as const,
  highRisk: (days: number) => [...adminQueryKeys.all, "highRisk", days] as const,
  me: (userId: string) => [...adminQueryKeys.all, "me", userId] as const,
  staff: () => [...adminQueryKeys.all, "staff"] as const,
  staffHistory: () => [...adminQueryKeys.all, "staffHistory"] as const,
};

function useInvalidateAdmin() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: adminQueryKeys.all });
}

export function useContentCounts() {
  return useQuery<ContentCounts, ApiError>({
    queryKey: adminQueryKeys.counts(),
    queryFn: adminApi.fetchContentCounts,
  });
}

// Services

export function useAdminServices(filters: ContentFilters = {}) {
  return useQuery<AdminService[], ApiError>({
    queryKey: adminQueryKeys.services(filters),
    queryFn: () => adminApi.fetchAdminServices(filters),
  });
}

export function useAdminService(id: string) {
  return useQuery<AdminService, ApiError>({
    queryKey: adminQueryKeys.service(id),
    queryFn: () => adminApi.fetchAdminService(id),
    enabled: Boolean(id),
    retry: false,
  });
}

export function useSaveService() {
  const invalidate = useInvalidateAdmin();
  return useMutation<AdminService, ApiError, { id?: string; input: ServiceInput }>({
    mutationFn: ({ id, input }) => (id ? adminApi.updateAdminService(id, input) : adminApi.createAdminService(input)),
    onSuccess: invalidate,
  });
}

export function useServiceTransition() {
  const invalidate = useInvalidateAdmin();
  return useMutation<AdminService, ApiError, { id: string; action: WorkflowAction; note?: string }>({
    mutationFn: ({ id, action, note }) => adminApi.transitionAdminService(id, action, note),
    onSuccess: invalidate,
  });
}

// Articles

export function useAdminArticles(filters: ContentFilters = {}) {
  return useQuery<AdminArticle[], ApiError>({
    queryKey: adminQueryKeys.articles(filters),
    queryFn: () => adminApi.fetchAdminArticles(filters),
  });
}

export function useAdminArticle(id: string) {
  return useQuery<AdminArticle, ApiError>({
    queryKey: adminQueryKeys.article(id),
    queryFn: () => adminApi.fetchAdminArticle(id),
    enabled: Boolean(id),
    retry: false,
  });
}

export function useSaveArticle() {
  const invalidate = useInvalidateAdmin();
  return useMutation<AdminArticle, ApiError, { id?: string; input: ArticleInput }>({
    mutationFn: ({ id, input }) => (id ? adminApi.updateAdminArticle(id, input) : adminApi.createAdminArticle(input)),
    onSuccess: invalidate,
  });
}

export function useArticleTransition() {
  const invalidate = useInvalidateAdmin();
  return useMutation<AdminArticle, ApiError, { id: string; action: WorkflowAction; note?: string }>({
    mutationFn: ({ id, action, note }) => adminApi.transitionAdminArticle(id, action, note),
    onSuccess: invalidate,
  });
}

// Safety rules

export function useSafetyRules(filters: ContentFilters = {}) {
  return useQuery<SafetyRule[], ApiError>({
    queryKey: adminQueryKeys.safetyRules(filters),
    queryFn: () => adminApi.fetchSafetyRules(filters),
  });
}

export function useSafetyRule(id: string) {
  return useQuery<SafetyRule, ApiError>({
    queryKey: adminQueryKeys.safetyRule(id),
    queryFn: () => adminApi.fetchSafetyRule(id),
    enabled: Boolean(id),
    retry: false,
  });
}

export function useSaveSafetyRule() {
  const invalidate = useInvalidateAdmin();
  return useMutation<SafetyRule, ApiError, { id?: string; input: SafetyRuleInput }>({
    mutationFn: ({ id, input }) => (id ? adminApi.updateSafetyRule(id, input) : adminApi.createSafetyRule(input)),
    onSuccess: invalidate,
  });
}

export function useSafetyRuleTransition() {
  const invalidate = useInvalidateAdmin();
  return useMutation<SafetyRule, ApiError, { id: string; action: WorkflowAction; note?: string }>({
    mutationFn: ({ id, action, note }) => adminApi.transitionSafetyRule(id, action, note),
    onSuccess: invalidate,
  });
}

export function useTestSafetyMessage() {
  return useMutation<SafetyTestResult, ApiError, { message: string; includeDrafts: boolean }>({
    mutationFn: ({ message, includeDrafts }) => adminApi.testSafetyMessage(message, includeDrafts),
  });
}

// Analytics

export function useAnalytics(days: number) {
  return useQuery<AnalyticsSummary, ApiError>({
    queryKey: adminQueryKeys.analytics(days),
    queryFn: () => adminApi.fetchAnalytics(days),
  });
}

export function useHighRiskCases(days: number) {
  return useQuery<HighRiskCase[], ApiError>({
    queryKey: adminQueryKeys.highRisk(days),
    queryFn: () => adminApi.fetchHighRiskCases(days),
  });
}

// Staff

const ME_REFRESH_MS = 60_000;

/** Refreshed often, so a changed role or removed access shows without signing in again. */
export function useAdminMe(userId: string, enabled: boolean) {
  return useQuery<StaffMember, ApiError>({
    queryKey: adminQueryKeys.me(userId),
    queryFn: adminApi.fetchMe,
    enabled,
    retry: false,
    refetchInterval: ME_REFRESH_MS,
    refetchOnWindowFocus: "always",
  });
}

export function useStaff(enabled: boolean) {
  return useQuery<StaffMember[], ApiError>({
    queryKey: adminQueryKeys.staff(),
    queryFn: adminApi.fetchStaff,
    enabled,
  });
}

export function useStaffHistory(enabled: boolean) {
  return useQuery<StaffEvent[], ApiError>({
    queryKey: adminQueryKeys.staffHistory(),
    queryFn: adminApi.fetchStaffHistory,
    enabled,
  });
}

export function useAddStaff() {
  const invalidate = useInvalidateAdmin();
  return useMutation<StaffWithPassword, ApiError, AddStaffInput>({
    mutationFn: adminApi.addStaff,
    onSuccess: invalidate,
  });
}

export function useChangeStaffRole() {
  const invalidate = useInvalidateAdmin();
  return useMutation<StaffMember, ApiError, { id: string; role: StaffRole }>({
    mutationFn: ({ id, role }) => adminApi.changeStaffRole(id, role),
    onSuccess: invalidate,
  });
}

export function useResetStaffPassword() {
  const invalidate = useInvalidateAdmin();
  return useMutation<StaffWithPassword, ApiError, string>({
    mutationFn: adminApi.resetStaffPassword,
    onSuccess: invalidate,
  });
}

export function useRemoveStaff() {
  const invalidate = useInvalidateAdmin();
  return useMutation<StaffMember, ApiError, string>({
    mutationFn: adminApi.removeStaff,
    onSuccess: invalidate,
  });
}

export function useRestoreStaff() {
  const invalidate = useInvalidateAdmin();
  return useMutation<StaffWithPassword, ApiError, { id: string; role: StaffRole }>({
    mutationFn: ({ id, role }) => adminApi.restoreStaff(id, role),
    onSuccess: invalidate,
  });
}
