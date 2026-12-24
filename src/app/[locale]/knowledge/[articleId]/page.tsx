"use client";

import * as React from "react";
import { useParams } from "next/navigation";
import { ArticleDetailView } from "@/components/content/article-detail-view";
import { mockArticles } from "@/lib/mocks/articles";

interface ArticleDetailPageProps {
  params: Promise<{ articleId: string }>;
}

export default function ArticleDetailScreen({
  params: _paramsPromise,
}: ArticleDetailPageProps) {
  const routeParams = useParams();
  const articleId = (routeParams?.articleId as string) || "carb-counting-guide";

  const article =
    mockArticles.find((a) => a.id === articleId) || mockArticles[0];

  return <ArticleDetailView article={article} />;
}
