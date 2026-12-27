"use client";

import * as React from "react";
import { useLocale, useTranslations } from "next-intl";
import { LogOut } from "lucide-react";
import { useRouter } from "@/i18n/routing";
import { IconButton } from "@/components/buttons/icon-button";
import { SectionHeader } from "@/components/navigation/section-header";
import { ErrorState } from "@/components/feedback/error-state";
import { LoadingSkeleton } from "@/components/feedback/loading-skeleton";
import { AdminScreen } from "@/components/admin/admin-screen";
import { ContentListItem } from "@/components/admin/content-list-item";
import { MockSessionCard } from "@/components/admin/mock-session-card";
import { StatusCountGrid } from "@/components/admin/status-count-grid";
import { useAdminArticles, useAdminServices, useContentCounts } from "@/hooks/queries/use-admin";
import { useAdminSession } from "@/lib/admin/use-admin-session";

const PENDING = { status: "pending_approval" } as const;

export default function AdminOverviewScreen() {
  const t = useTranslations("admin");
  const router = useRouter();
  const isRtl = useLocale() === "ar";
  const session = useAdminSession();
  const counts = useContentCounts();
  const pendingServices = useAdminServices(PENDING);
  const pendingArticles = useAdminArticles(PENDING);

  const hasError = counts.isError || pendingServices.isError || pendingArticles.isError;
  const retryAll = () => {
    counts.refetch();
    pendingServices.refetch();
    pendingArticles.refetch();
  };

  const isPendingLoading = pendingServices.isLoading || pendingArticles.isLoading;
  const pendingItems = [
    ...(pendingServices.data ?? []).map((service) => ({
      id: service.id,
      href: `/admin/services/${service.id}`,
      title: isRtl ? service.nameAr : service.nameEn,
      altTitle: isRtl ? service.nameEn : service.nameAr,
      status: service.approvalStatus,
      version: service.version,
      updatedAt: service.updatedAt,
      isLive: service.isLive,
      typeLabel: t("types.service"),
    })),
    ...(pendingArticles.data ?? []).map((article) => ({
      id: article.id,
      href: `/admin/articles/${article.id}`,
      title: isRtl ? article.titleAr : article.titleEn,
      altTitle: isRtl ? article.titleEn : article.titleAr,
      status: article.approvalStatus,
      version: article.version,
      updatedAt: article.updatedAt,
      isLive: article.isLive,
      typeLabel: t("types.article"),
    })),
  ].sort((a, b) => a.updatedAt.localeCompare(b.updatedAt));

  return (
    <AdminScreen
      header={{
        title: t("title"),
        subtitle: session.role
          ? t("signedInAs", { name: session.fullName, role: t(`roles.${session.role}`) })
          : undefined,
        rightAction: (
          <IconButton
            icon={<LogOut className="w-4 h-4 rtl:-scale-x-100" />}
            size="md"
            onClick={() => router.push("/profile")}
            aria-label={t("exit")}
            title={t("exit")}
          />
        ),
      }}
    >
      {session.isMock && <MockSessionCard />}

      {hasError ? (
        <ErrorState title={t("list.loadError")} retryLabel={t("list.retry")} onRetry={retryAll} />
      ) : (
        <>

      <section>
        <SectionHeader
          title={t("overview.services")}
          actionLabel={t("overview.viewAll")}
          onAction={() => router.push("/admin/services")}
        />
        <StatusCountGrid counts={counts.data?.services} href="/admin/services" />
      </section>

      <section>
        <SectionHeader
          title={t("overview.articles")}
          actionLabel={t("overview.viewAll")}
          onAction={() => router.push("/admin/articles")}
        />
        <StatusCountGrid counts={counts.data?.articles} href="/admin/articles" />
      </section>

      <section>
        <SectionHeader title={t("overview.waitingReview")} />
        {isPendingLoading ? (
          <LoadingSkeleton type="list" count={2} />
        ) : pendingItems.length > 0 ? (
          <ul className="space-y-2.5">
            {pendingItems.map(({ id, ...item }) => (
              <li key={id}>
                <ContentListItem {...item} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="rounded-lg bg-brand-card border border-brand-border p-4 text-xs text-slate-400 text-center">
            {t("overview.waitingReviewEmpty")}
          </p>
        )}
      </section>
        </>
      )}
    </AdminScreen>
  );
}
