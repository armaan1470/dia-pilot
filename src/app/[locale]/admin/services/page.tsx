"use client";

import * as React from "react";
import { useLocale, useTranslations } from "next-intl";
import { ContentListScreen, useContentListFilters } from "@/components/admin/content-list-screen";
import { useAdminServices } from "@/hooks/queries/use-admin";
import { useAdminSession } from "@/lib/admin/use-admin-session";
import { PERMISSIONS } from "@/lib/admin/workflow";

export default function AdminServicesScreen() {
  const t = useTranslations("admin");
  const isRtl = useLocale() === "ar";
  const { role } = useAdminSession();
  const { search, setSearch, status, setStatus, filters } = useContentListFilters();
  const services = useAdminServices(filters);

  return (
    <ContentListScreen
      title={t("nav.services")}
      searchPlaceholder={t("list.searchServices")}
      newLabel={t("list.newService")}
      newHref="/admin/services/new"
      canCreate={Boolean(role && PERMISSIONS[role].createContent)}
      search={search}
      onSearchChange={setSearch}
      status={status}
      onStatusChange={setStatus}
      isLoading={services.isLoading}
      isError={services.isError}
      onRetry={() => services.refetch()}
      items={services.data?.map((service) => ({
        id: service.id,
        href: `/admin/services/${service.id}`,
        title: isRtl ? service.nameAr : service.nameEn,
        altTitle: isRtl ? service.nameEn : service.nameAr,
        status: service.approvalStatus,
        version: service.version,
        updatedAt: service.updatedAt,
        isLive: service.isLive,
        hasReviewNote: service.approvalStatus === "draft" && Boolean(service.reviewNote),
      }))}
    />
  );
}
