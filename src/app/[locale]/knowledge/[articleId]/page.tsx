"use client";

import * as React from "react";
import { useParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/routing";
import { ArticleDetailView } from "@/components/content/article-detail-view";
import { EmptyState } from "@/components/feedback/empty-state";
import { ErrorState } from "@/components/feedback/error-state";
import { LoadingSkeleton } from "@/components/feedback/loading-skeleton";
import { PageHeader } from "@/components/navigation/page-header";
import { AppleEmoji } from "@/components/ui/apple-emoji";
import { useArticleDetail } from "@/hooks/queries/use-articles";

export default function ArticleDetailScreen() {
  const { articleId } = useParams<{ articleId: string }>();
  const router = useRouter();
  const t = useTranslations("article");
  const tCommon = useTranslations("common");
  const article = useArticleDetail(articleId);

  if (article.data) return <ArticleDetailView article={article.data} />;

  return (
    <div className="flex flex-col flex-1 min-h-[100dvh] bg-brand-dark text-white relative overflow-y-auto no-scrollbar pb-10">
      <PageHeader
        title={t("title")}
        brandTag={tCommon("brandTag")}
        showBack
        fallbackHref="/knowledge"
        theme="emerald"
        watermark={<AppleEmoji name="documents" size={80} />}
      />
      {article.error?.status === 404 ? (
        <EmptyState
          title={t("notFound")}
          description={t("notFoundHint")}
          actionLabel={t("backToDocuments")}
          onAction={() => router.replace("/knowledge")}
        />
      ) : (
        <div className="px-5 pt-4 space-y-4">
          {article.isLoading ? (
            <div role="status" aria-busy="true" className="space-y-4">
              <LoadingSkeleton type="detailCard" count={3} />
            </div>
          ) : (
            <ErrorState
              title={t("loadError")}
              message={t("loadErrorHint")}
              retryLabel={tCommon("retry")}
              onRetry={() => article.refetch()}
            />
          )}
        </div>
      )}
    </div>
  );
}
