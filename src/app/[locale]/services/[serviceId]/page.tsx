"use client";

import * as React from "react";
import { useParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/routing";
import { PageHeader } from "@/components/navigation/page-header";
import { AppleEmoji } from "@/components/ui/apple-emoji";
import { ServiceDetailView } from "@/components/content/service-detail-view";
import { LoadingSkeleton } from "@/components/feedback/loading-skeleton";
import { ErrorState } from "@/components/feedback/error-state";
import { EmptyState } from "@/components/feedback/empty-state";
import { serviceCategoryData } from "@/lib/data/services-categories";
import { useServiceDetail } from "@/hooks/queries/use-services";
import { ApiError } from "@/lib/api/services";

export default function ServiceDetailScreen() {
  const routeParams = useParams<{ serviceId: string }>();
  const serviceId = routeParams?.serviceId ?? "";

  return <ServiceDetailContent key={serviceId} serviceId={serviceId} />;
}

function ServiceDetailContent({ serviceId }: { serviceId: string }) {
  const router = useRouter();
  const t = useTranslations("services");
  const tCommon = useTranslations("common");

  const categoryConfig =
    serviceCategoryData[serviceId] ?? serviceCategoryData["diabetes-care"];

  const {
    data: service,
    isLoading: loading,
    error,
    isError: hasError,
    refetch,
  } = useServiceDetail(serviceId);

  const notFound = error instanceof ApiError && error.status === 404;

  if (loading) {
    return (
      <div className="flex flex-col flex-1 min-h-[100dvh] bg-brand-dark text-white relative overflow-y-auto no-scrollbar select-none pb-[max(2.5rem,env(safe-area-inset-bottom,0px))]">
        <PageHeader
          title={
            <span className="inline-block h-6 sm:h-7 w-36 sm:w-48 rounded-md bg-white/25 animate-pulse" />
          }
          subtitle={
            <span className="inline-block h-3.5 w-24 rounded bg-white/20 animate-pulse mt-0.5" />
          }
          brandTag={tCommon("brandTag")}
          showBack
          fallbackHref="/services"
          theme={categoryConfig.theme}
          watermark={<AppleEmoji name={categoryConfig.emojiName} size={80} />}
        />

        <div className="px-5 space-y-4 pt-4" role="status" aria-busy="true">
          <span className="sr-only">{t("loadingServices")}</span>

          {/* About Service & Target Audience Cards Skeleton */}
          <LoadingSkeleton type="detailCard" count={2} />

          {/* Topics Covered Section Skeleton */}
          <section className="space-y-2.5">
            <div className="h-4 w-28 rounded bg-brand-card-light/70 animate-pulse mx-1" />
            <LoadingSkeleton type="topic" count={4} />
          </section>

          {/* Ask AI Banner Skeleton */}
          <div className="w-full h-18 rounded-xl bg-brand-card/80 border border-brand-border p-4 flex items-center justify-between animate-pulse">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-brand-card-light" />
              <div className="space-y-2">
                <div className="h-3.5 w-28 rounded bg-brand-card-light" />
                <div className="h-2.5 w-40 rounded bg-brand-card-light/60" />
              </div>
            </div>
            <div className="w-7 h-7 rounded-full bg-brand-card-light shrink-0" />
          </div>
        </div>
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="flex flex-col flex-1 min-h-[100dvh] bg-brand-dark text-white relative overflow-y-auto no-scrollbar pb-10">
        <PageHeader
          title={t("title")}
          brandTag={tCommon("brandTag")}
          showBack
          fallbackHref="/services"
          theme={categoryConfig.theme}
          watermark={<AppleEmoji name={categoryConfig.emojiName} size={80} />}
        />
        <EmptyState
          title={t("serviceNotFound")}
          description={t("serviceNotFoundHint")}
          actionLabel={t("backToServices")}
          onAction={() => router.replace("/services")}
        />
      </div>
    );
  }

  if (hasError || !service) {
    return (
      <div className="flex flex-col flex-1 min-h-[100dvh] bg-brand-dark text-white relative overflow-y-auto no-scrollbar pb-10">
        <PageHeader
          title={t("title")}
          brandTag={tCommon("brandTag")}
          showBack
          fallbackHref="/services"
          theme={categoryConfig.theme}
          watermark={<AppleEmoji name={categoryConfig.emojiName} size={80} />}
        />
        <ErrorState message={t("servicesError")} onRetry={() => refetch()} />
      </div>
    );
  }

  return <ServiceDetailView service={service} />;
}
