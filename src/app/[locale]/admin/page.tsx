"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { AccountButton } from "@/components/admin/account-button";
import { AdminScreen } from "@/components/admin/admin-screen";
import { ContentSummary } from "@/components/admin/content-summary";
import { ListPanel } from "@/components/admin/list-panel";
import { MockSessionCard } from "@/components/admin/mock-session-card";
import { QueryView, type QueryState } from "@/components/admin/query-view";
import { SectionTitle } from "@/components/admin/section-title";
import { QueueSkeleton } from "@/components/admin/skeletons";
import { UsageSummary } from "@/components/admin/usage-summary";
import { WorkQueue } from "@/components/admin/work-queue";
import { useContentItems } from "@/hooks/queries/use-admin";
import type { ContentItem } from "@/lib/admin/content-items";
import { useAdminSession } from "@/lib/admin/use-admin-session";

export default function AdminHomeScreen() {
  const t = useTranslations("admin");
  const session = useAdminSession();
  const services = useContentItems("services");
  const articles = useContentItems("articles");
  const safety = useContentItems("safety");
  const queries = [services, articles, safety];
  // The queue mixes all three kinds, so it needs all of them.
  const everything: QueryState<ContentItem[]> = {
    data:
      services.data && articles.data && safety.data
        ? [...services.data, ...articles.data, ...safety.data]
        : undefined,
    error: queries.find((query) => query.error)?.error,
    isFetching: queries.some((query) => query.isFetching),
    refetch: () => queries.filter((query) => query.error).forEach((query) => query.refetch()),
  };
  const allFailed = queries.every((query) => query.error && !query.data);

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

      <QueryView query={everything} skeleton={<QueueSkeleton />}>
        {(items) => <WorkQueue items={items} />}
      </QueryView>

      {!allFailed && (
        <section className="space-y-2.5">
          <SectionTitle>{t("home.allContent")}</SectionTitle>
          <ListPanel>
            <li><ContentSummary kind="services" query={services} /></li>
            <li><ContentSummary kind="articles" query={articles} /></li>
            <li><ContentSummary kind="safety" query={safety} /></li>
          </ListPanel>
        </section>
      )}

      <section className="space-y-2.5">
        <SectionTitle>{t("home.chatWeek")}</SectionTitle>
        <UsageSummary />
      </section>
    </AdminScreen>
  );
}
