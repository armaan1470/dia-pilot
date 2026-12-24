"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { ApiError } from "@/lib/api/services";
import {
  createAdminArticle,
  createAdminService,
  fetchAdminArticle,
  fetchAdminArticles,
  fetchAdminService,
  fetchAdminServices,
  fetchAdminUsers,
  fetchContentCounts,
  setAdminUserRole,
  transitionAdminArticle,
  transitionAdminService,
  updateAdminArticle,
  updateAdminService,
  type ContentFilters,
} from "@/lib/api/admin";
import type {
  AdminArticle,
  AdminService,
  AdminUser,
  ArticleInput,
  ContentCounts,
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
  users: (search: string) => [...adminQueryKeys.all, "users", search] as const,
};

function useInvalidateAdmin() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: adminQueryKeys.all });
}

export function useContentCounts() {
  return useQuery<ContentCounts, ApiError>({
    queryKey: adminQueryKeys.counts(),
    queryFn: fetchContentCounts,
  });
}

// Services

export function useAdminServices(filters: ContentFilters = {}) {
  return useQuery<AdminService[], ApiError>({
    queryKey: adminQueryKeys.services(filters),
    queryFn: () => fetchAdminServices(filters),
  });
}

export function useAdminService(id: string) {
  return useQuery<AdminService, ApiError>({
    queryKey: adminQueryKeys.service(id),
    queryFn: () => fetchAdminService(id),
    enabled: Boolean(id),
    retry: false,
  });
}

export function useSaveService() {
  const invalidate = useInvalidateAdmin();
  return useMutation<AdminService, ApiError, { id?: string; input: ServiceInput }>({
    mutationFn: ({ id, input }) => (id ? updateAdminService(id, input) : createAdminService(input)),
    onSuccess: invalidate,
  });
}

export function useServiceTransition() {
  const invalidate = useInvalidateAdmin();
  return useMutation<AdminService, ApiError, { id: string; action: WorkflowAction; note?: string }>({
    mutationFn: ({ id, action, note }) => transitionAdminService(id, action, note),
    onSuccess: invalidate,
  });
}

// Articles

export function useAdminArticles(filters: ContentFilters = {}) {
  return useQuery<AdminArticle[], ApiError>({
    queryKey: adminQueryKeys.articles(filters),
    queryFn: () => fetchAdminArticles(filters),
  });
}

export function useAdminArticle(id: string) {
  return useQuery<AdminArticle, ApiError>({
    queryKey: adminQueryKeys.article(id),
    queryFn: () => fetchAdminArticle(id),
    enabled: Boolean(id),
    retry: false,
  });
}

export function useSaveArticle() {
  const invalidate = useInvalidateAdmin();
  return useMutation<AdminArticle, ApiError, { id?: string; input: ArticleInput }>({
    mutationFn: ({ id, input }) => (id ? updateAdminArticle(id, input) : createAdminArticle(input)),
    onSuccess: invalidate,
  });
}

export function useArticleTransition() {
  const invalidate = useInvalidateAdmin();
  return useMutation<AdminArticle, ApiError, { id: string; action: WorkflowAction; note?: string }>({
    mutationFn: ({ id, action, note }) => transitionAdminArticle(id, action, note),
    onSuccess: invalidate,
  });
}

// Users & roles

export function useAdminUsers(search: string, enabled = true) {
  return useQuery<AdminUser[], ApiError>({
    queryKey: adminQueryKeys.users(search),
    queryFn: () => fetchAdminUsers(search),
    enabled,
  });
}

export function useSetUserRole() {
  const invalidate = useInvalidateAdmin();
  return useMutation<AdminUser, ApiError, { userId: string; role: Exclude<AppRole, "guest"> }>({
    mutationFn: ({ userId, role }) => setAdminUserRole(userId, role),
    onSuccess: invalidate,
  });
}
