"use client";

import * as React from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useLocale, useTranslations } from "next-intl";
import { BarChart3, ChevronRight, LogOut, Smartphone } from "lucide-react";
import { Link, useRouter } from "@/i18n/routing";
import { IconButton } from "@/components/buttons/icon-button";
import { Button } from "@/components/ui/button";
import { SectionHeader } from "@/components/navigation/section-header";
import { ErrorState } from "@/components/feedback/error-state";
import { LoadingSkeleton } from "@/components/feedback/loading-skeleton";
import { AdminScreen } from "@/components/admin/admin-screen";
import { ContentListItem } from "@/components/admin/content-list-item";
import { MockSessionCard } from "@/components/admin/mock-session-card";
import { StatusCountGrid } from "@/components/admin/status-count-grid";
import {
  useAdminArticles,
  useAdminServices,
  useContentCounts,
  useSafetyRules,
} from "@/hooks/queries/use-admin";
import { useAdminSession } from "@/lib/admin/use-admin-session";
import { useAuthStore } from "@/lib/auth/auth-store";
import { ADMIN_LOGIN_PATH } from "@/lib/auth/roles";

const PENDING = { status: "pending_approval" } as const;

export default function AdminOverviewScreen() {
  const t = useTranslations("admin");
  const router = useRouter();
  const isRtl = useLocale() === "ar";
  const session = useAdminSession();
  const signOut = useAuthStore((state) => state.signOut);
  const queryClient = useQueryClient();
  const counts = useContentCounts();
  const pendingServices = useAdminServices(PENDING);
  const pendingArticles = useAdminArticles(PENDING);
  const pendingRules = useSafetyRules(PENDING);

  const hasError =
    counts.isError || pendingServices.isError || pendingArticles.isError || pendingRules.isError;
  const retryAll = () => {
    counts.refetch();
    pendingServices.refetch();
    pendingArticles.refetch();
    pendingRules.refetch();
  };

  const handleSignOut = async () => {
    await signOut();
    // Don't leave admin data in memory for the next person on this device.
    queryClient.clear();
    router.replace(ADMIN_LOGIN_PATH);
  };

  const isPendingLoading =
    pendingServices.isLoading || pendingArticles.isLoading || pendingRules.isLoading;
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
    ...(pendingRules.data ?? []).map((rule) => ({
      id: rule.id,
      href: `/admin/safety/${rule.id}`,
      title: isRtl ? rule.nameAr : rule.nameEn,
      altTitle: isRtl ? rule.nameEn : rule.nameAr,
      status: rule.approvalStatus,
      version: rule.version,
      updatedAt: rule.updatedAt,
      isLive: rule.isLive,
      typeLabel: t("types.safetyRule"),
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
          <>
            <Button
              onClick={() => router.push("/chat")}
              className="h-11 rounded-full px-4 gap-1.5 text-xs font-bold bg-white/10 hover:bg-white/20 text-white border border-white/15 cursor-pointer"
            >
              <Smartphone className="w-4 h-4" />
              {t("viewApp")}
            </Button>
            <IconButton
              icon={<LogOut className="w-4 h-4 rtl:-scale-x-100" />}
              size="md"
              onClick={handleSignOut}
              aria-label={t("signOut")}
              title={t("signOut")}
            />
          </>
        ),
      }}
    >
      {session.isMock && <MockSessionCard />}

      {hasError ? (
        <ErrorState title={t("list.loadError")} retryLabel={t("list.retry")} onRetry={retryAll} />
      ) : (
        <>
      <Link
        href="/admin/analytics"
        className="w-full rounded-lg bg-brand-card hover:bg-brand-card-light border border-brand-border hover:border-brand-teal/40 p-3.5 flex items-center gap-3 active:scale-[0.99] transition-all"
      >
        <span className="w-9 h-9 rounded-lg bg-brand-teal/15 flex items-center justify-center flex-shrink-0">
          <BarChart3 className="w-4.5 h-4.5 text-brand-teal" />
        </span>
        <span className="flex-1 min-w-0">
          <span className="block text-sm font-bold text-white">{t("analytics.title")}</span>
          <span className="block text-xs text-slate-400">{t("analytics.entry")}</span>
        </span>
        <ChevronRight className="w-4 h-4 text-slate-500 rtl:rotate-180 flex-shrink-0" />
      </Link>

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
        <SectionHeader
          title={t("overview.safetyRules")}
          actionLabel={t("overview.viewAll")}
          onAction={() => router.push("/admin/safety")}
        />
        <StatusCountGrid counts={counts.data?.safetyRules} href="/admin/safety" />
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
