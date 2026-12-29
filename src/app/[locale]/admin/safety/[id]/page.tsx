"use client";

import * as React from "react";
import { useParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { SafetyRuleEditor } from "@/components/admin/safety-rule-editor";
import { EditorRouteState } from "@/components/admin/editor-route-state";
import { useSafetyRule } from "@/hooks/queries/use-admin";
import { useAdminSession } from "@/lib/admin/use-admin-session";

export default function AdminSafetyRuleEditScreen() {
  const t = useTranslations("admin.editor");
  const { id } = useParams<{ id: string }>();
  const { role } = useAdminSession();
  const rule = useSafetyRule(id);

  if (!role) return null;
  if (!rule.data) {
    return (
      <EditorRouteState
        title={t("editSafetyRule")}
        fallbackHref="/admin/safety"
        isLoading={rule.isLoading}
        error={rule.error}
      />
    );
  }

  return <SafetyRuleEditor key={rule.data.id} role={role} rule={rule.data} />;
}
