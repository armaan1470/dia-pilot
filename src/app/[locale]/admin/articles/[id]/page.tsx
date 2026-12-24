"use client";

import * as React from "react";
import { useParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { ArticleEditor } from "@/components/admin/article-editor";
import { EditorRouteState } from "@/components/admin/editor-route-state";
import { useAdminArticle } from "@/hooks/queries/use-admin";
import { useAdminSession } from "@/lib/admin/use-admin-session";

export default function AdminArticleEditScreen() {
  const t = useTranslations("admin.editor");
  const { id } = useParams<{ id: string }>();
  const { role } = useAdminSession();
  const article = useAdminArticle(id);

  if (!role) return null;
  if (!article.data) {
    return (
      <EditorRouteState
        title={t("editArticle")}
        fallbackHref="/admin/articles"
        isLoading={article.isLoading}
        error={article.error}
      />
    );
  }

  return <ArticleEditor key={article.data.id} role={role} article={article.data} />;
}
