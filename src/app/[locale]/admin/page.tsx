"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { ErrorState } from "@/components/feedback/error-state";
import { LoadingSkeleton } from "@/components/feedback/loading-skeleton";
import { AccountButton } from "@/components/admin/account-button";
import { AdminScreen } from "@/components/admin/admin-screen";
import { ContentSummary } from "@/components/admin/content-summary";
import { ListPanel } from "@/components/admin/list-panel";
import { MockSessionCard } from "@/components/admin/mock-session-card";
import { UsageSummary } from "@/components/admin/usage-summary";
import { WorkQueue } from "@/components/admin/work-queue";
import { useContentItems } from "@/hooks/queries/use-admin";
import { useAdminErrorMessage } from "@/hooks/use-admin-error-message";
import { useAdminSession } from "@/lib/admin/use-admin-session";

export default function AdminHomeScreen() {
  const t = useTranslations("admin");
  const errorMessage = useAdminErrorMessage();
  const session = useAdminSession();
  const services = useContentItems("services");
  const articles = useContentItems("articles");
  const safety = useContentItems("safety");
  const queries = [services, articles, safety];
  const failed = queries.find((query) => query.isError && !query.data);

  return (
    <AdminScreen
      header={{
        title: t("title"),
        subtitle: session.role
          ? t("signedInAs", { name: session.fullName, role: t(`roles.${session.role}`) })
          : undefined,
        action: <AccountButton />,
      }}
      className="space-y-7"
    >
      {session.isMock && <MockSessionCard />}

      {failed ? (
        <ErrorState
          title={t("list.loadError")}
          message={errorMessage(failed.error)}
          retryLabel={t("list.retry")}
          onRetry={() => queries.forEach((query) => query.refetch())}
        />
      ) : !services.data || !articles.data || !safety.data ? (
        <LoadingSkeleton type="list" count={5} />
      ) : (
        <>
          <WorkQueue items={[...services.data, ...articles.data, ...safety.data]} />

          <section className="space-y-2.5">
            <h2 className="text-base font-bold text-white">{t("home.allContent")}</h2>
            <ListPanel>
              <li><ContentSummary kind="services" items={services.data} /></li>
              <li><ContentSummary kind="articles" items={articles.data} /></li>
              <li><ContentSummary kind="safety" items={safety.data} /></li>
            </ListPanel>
          </section>

          <section className="space-y-2.5">
            <h2 className="text-base font-bold text-white">{t("home.chatWeek")}</h2>
            <UsageSummary />
          </section>
        </>
      )}
    </AdminScreen>
  );
}
