"use client";

import { useQuery } from "@tanstack/react-query";
import {
  fetchArticleDetail,
  fetchArticles,
  type ArticleRecord,
  type ArticleSummary,
} from "@/lib/api/articles";
import type { ApiError } from "@/lib/api/services";

export const articlesQueryKeys = {
  all: ["articles"] as const,
  list: () => [...articlesQueryKeys.all, "list"] as const,
  detail: (slug: string) => [...articlesQueryKeys.all, "detail", slug] as const,
};

/** Published articles for list screens. */
export function useArticles() {
  return useQuery<ArticleSummary[], ApiError>({
    queryKey: articlesQueryKeys.list(),
    queryFn: fetchArticles,
  });
}

export function useArticleDetail(slug: string) {
  return useQuery<ArticleRecord, ApiError>({
    queryKey: articlesQueryKeys.detail(slug),
    queryFn: () => fetchArticleDetail(slug),
    enabled: Boolean(slug),
    retry: (failureCount, error) => error.status !== 404 && failureCount < 1,
  });
}
