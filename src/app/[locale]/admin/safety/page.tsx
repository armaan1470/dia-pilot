"use client";

import * as React from "react";
import { useLocale, useTranslations } from "next-intl";
import { Info } from "lucide-react";
import { ContentListScreen, useContentListFilters } from "@/components/admin/content-list-screen";
import { SafetyTestCard } from "@/components/admin/safety-test-card";
import { useSafetyRules } from "@/hooks/queries/use-admin";
import { useAdminSession } from "@/lib/admin/use-admin-session";
import { PERMISSIONS } from "@/lib/admin/workflow";

export default function AdminSafetyRulesScreen() {
  const t = useTranslations("admin");
  const isRtl = useLocale() === "ar";
  const { role } = useAdminSession();
  const { search, setSearch, status, setStatus, filters } = useContentListFilters();
  const rules = useSafetyRules(filters);

  return (
    <ContentListScreen
      title={t("safety.title")}
      backHref="/admin"
      searchPlaceholder={t("list.searchSafetyRules")}
      newLabel={t("list.newSafetyRule")}
      newHref="/admin/safety/new"
      canCreate={Boolean(role && PERMISSIONS[role].createContent)}
      search={search}
      onSearchChange={setSearch}
      status={status}
      onStatusChange={setStatus}
      isLoading={rules.isLoading}
      isError={rules.isError}
      onRetry={() => rules.refetch()}
      items={rules.data?.map((rule) => ({
        id: rule.id,
        href: `/admin/safety/${rule.id}`,
        title: isRtl ? rule.nameAr : rule.nameEn,
        altTitle: isRtl ? rule.nameEn : rule.nameAr,
        typeLabel: t(`safety.risk.${rule.riskLevel}`),
        status: rule.approvalStatus,
        version: rule.version,
        updatedAt: rule.updatedAt,
        isLive: rule.isLive,
        hasReviewNote: rule.approvalStatus === "draft" && Boolean(rule.reviewNote),
      }))}
    >
      <SafetyTestCard />
      <div className="rounded-lg border border-brand-border bg-brand-card p-3 flex items-start gap-2.5">
        <Info className="w-4 h-4 text-brand-teal flex-shrink-0 mt-0.5" />
        <p className="text-xs leading-relaxed text-slate-400">{t("safety.builtInNote")}</p>
      </div>
    </ContentListScreen>
  );
}
