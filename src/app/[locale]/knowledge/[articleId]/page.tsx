"use client";

import * as React from "react";
import { useParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/routing";
import { ArticleDetailView } from "@/components/content/article-detail-view";
import { EmptyState } from "@/components/feedback/empty-state";
import { PageHeader } from "@/components/navigation/page-header";
import { AppleEmoji } from "@/components/ui/apple-emoji";
import { mockArticles } from "@/lib/mocks/articles";

export default function ArticleDetailScreen() {
  const { articleId } = useParams<{ articleId: string }>();
  const router = useRouter();
  const t = useTranslations("article");
  const tCommon = useTranslations("common");

  const article = mockArticles.find((item) => item.id === articleId);
  if (article) return <ArticleDetailView article={article} />;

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
      <EmptyState
        title={t("notFound")}
        description={t("notFoundHint")}
        actionLabel={t("backToDocuments")}
        onAction={() => router.replace("/knowledge")}
      />
    </div>
  );
}
