"use client";

import * as React from "react";
import { ArticleEditor } from "@/components/admin/article-editor";
import { useAdminSession } from "@/lib/admin/use-admin-session";

export default function AdminArticleCreateScreen() {
  const { role } = useAdminSession();
  if (!role) return null;
  return <ArticleEditor role={role} />;
}
