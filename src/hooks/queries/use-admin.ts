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
  AdminUser,
  ArticleInput,
  ContentCounts,
  ContentFilters,
  ServiceInput,
  WorkflowAction,
} from "@/lib/admin/types";
import type { AppRole } from "@/lib/auth/roles";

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
  users: (search: string) => [...adminQueryKeys.all, "users", search] as const,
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

// Users & roles

export function useAdminUsers(search: string, enabled = true) {
  return useQuery<AdminUser[], ApiError>({
    queryKey: adminQueryKeys.users(search),
    queryFn: () => adminApi.fetchAdminUsers(search),
    enabled,
  });
}

export function useSetUserRole() {
  const invalidate = useInvalidateAdmin();
  return useMutation<AdminUser, ApiError, { userId: string; role: Exclude<AppRole, "guest"> }>({
    mutationFn: ({ userId, role }) => adminApi.setAdminUserRole(userId, role),
    onSuccess: invalidate,
  });
}
