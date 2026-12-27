"use client";

import * as React from "react";
import { useLocale, useTranslations } from "next-intl";
import { ContentListScreen, useContentListFilters } from "@/components/admin/content-list-screen";
import { useAdminArticles } from "@/hooks/queries/use-admin";
import { useAdminSession } from "@/lib/admin/use-admin-session";
import { PERMISSIONS } from "@/lib/admin/workflow";

export default function AdminArticlesScreen() {
  const t = useTranslations("admin");
  const isRtl = useLocale() === "ar";
  const { role } = useAdminSession();
  const { search, setSearch, status, setStatus, filters } = useContentListFilters();
  const articles = useAdminArticles(filters);

  return (
    <ContentListScreen
      title={t("nav.articles")}
      searchPlaceholder={t("list.searchArticles")}
      newLabel={t("list.newArticle")}
      newHref="/admin/articles/new"
      canCreate={Boolean(role && PERMISSIONS[role].createContent)}
      search={search}
      onSearchChange={setSearch}
      status={status}
      onStatusChange={setStatus}
      isLoading={articles.isLoading}
      isError={articles.isError}
      onRetry={() => articles.refetch()}
      items={articles.data?.map((article) => ({
        id: article.id,
        href: `/admin/articles/${article.id}`,
        title: isRtl ? article.titleAr : article.titleEn,
        altTitle: isRtl ? article.titleEn : article.titleAr,
        status: article.approvalStatus,
        version: article.version,
        updatedAt: article.updatedAt,
        isLive: article.isLive,
        hasReviewNote: article.approvalStatus === "draft" && Boolean(article.reviewNote),
      }))}
    />
  );
}
