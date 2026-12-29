"use client";

import * as React from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/routing";
import { ArticleCard } from "@/components/cards/article-card";
import { ErrorState } from "@/components/feedback/error-state";
import { LoadingSkeleton } from "@/components/feedback/loading-skeleton";
import { PageHeader } from "@/components/navigation/page-header";
import { EmptyState } from "@/components/feedback/empty-state";
import { AppleEmoji } from "@/components/ui/apple-emoji";
import { useArticles } from "@/hooks/queries/use-articles";
import { mockDocumentSections } from "@/lib/mocks/documents";

export default function MyDocumentsScreen() {
  const locale = useLocale();
  const isRtl = locale === "ar";
  const t = useTranslations("documents");
  const tCommon = useTranslations("common");
  const tArticle = useTranslations("article");
  const articles = useArticles();
  // No published articles yet: leave the section out instead of showing an empty one.
  const showArticles = !articles.data || articles.data.length > 0;

  return (
    <div className="flex flex-col flex-1 min-h-[100dvh] bg-brand-dark text-white relative overflow-y-auto no-scrollbar select-none pb-[max(2.5rem,env(safe-area-inset-bottom,0px))]">
      {/* Top Header matching Figma Cyan theme */}
      <PageHeader
        title={t("title")}
        subtitle={t("subtitle")}
        brandTag={tCommon("brandTag")}
        showBack={true}
        fallbackHref="/profile"
        theme="emerald"
        watermark={<AppleEmoji name="documents" size={80} />}
      />

      {/* Main Content Area */}
      <div className="px-5 space-y-6 pt-4">
        {showArticles && (
          <section className="space-y-2.5">
            <h3 className="text-xs font-bold tracking-[2px] text-slate-400 uppercase px-1">
              {t("sections.articles")}
            </h3>
            {articles.isLoading ? (
              <LoadingSkeleton type="list" count={2} />
            ) : articles.isError ? (
              <ErrorState
                title={t("articlesError")}
                message={tArticle("loadErrorHint")}
                retryLabel={tCommon("retry")}
                onRetry={() => articles.refetch()}
              />
            ) : (
              articles.data?.map((article) => (
                <Link key={article.slug} href={`/knowledge/${article.slug}`} className="block rounded-lg">
                  <ArticleCard
                    title={isRtl ? article.titleAr : article.titleEn}
                    category={isRtl ? article.categoryAr : article.categoryEn}
                    summary={isRtl ? article.summaryAr : article.summaryEn}
                    readTime={tArticle("readTime", { minutes: article.readTimeMinutes })}
                  />
                </Link>
              ))
            )}
          </section>
        )}
        {mockDocumentSections.length === 0 && !showArticles && (
          <EmptyState title={t("emptyTitle")} description={t("emptyDescription")} />
        )}
        {mockDocumentSections.map((section) => (
          <div key={section.id} className="space-y-2.5">
            <h3 className="text-xs font-bold tracking-[2px] text-slate-400 uppercase px-1">
              {t(`sections.${section.id}`)}
            </h3>

            <div className="space-y-2.5">
              {section.items.map((item) => (
                <div
                  key={item.id}
                  className="w-full rounded-lg bg-brand-card border border-brand-border p-3.5 flex items-center gap-3 shadow-sm"
                >
                  {/* Left: Emoji Container & Title */}
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center flex-shrink-0">
                      <AppleEmoji name={item.icon} size={20} />
                    </div>
                    <div className="flex flex-col min-w-0">
                      <h4 className="text-sm font-bold text-white leading-tight truncate">
                        {isRtl ? item.title_ar : item.title_en}
                      </h4>
                      <span className="text-xs text-slate-400 mt-0.5 font-normal">
                        {isRtl ? item.size_ar : item.size_en}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
