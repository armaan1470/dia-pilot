"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { PageHeader } from "@/components/navigation/page-header";
import { AppleEmoji } from "@/components/ui/apple-emoji";
import { EmptyState } from "@/components/feedback/empty-state";

export default function HealthRecordsScreen() {
  const t = useTranslations("healthRecords");
  const tCommon = useTranslations("common");

  // Lab results and monitoring data will come from the backend once it is
  // connected. Until then this screen shows an empty state rather than the
  // invented HbA1c and glucose figures it used to display.

  return (
    <div className="flex flex-col flex-1 min-h-[100dvh] bg-brand-dark text-white relative overflow-y-auto no-scrollbar select-none pb-[max(2.5rem,env(safe-area-inset-bottom,0px))]">
      {/* Top Header matching My Appointments purple theme */}
      <PageHeader
        title={t("title")}
        subtitle={t("subtitle")}
        brandTag={tCommon("brandTag")}
        showBack={true}
        fallbackHref="/profile"
        theme="purple"
        watermark={<AppleEmoji name="chart" size={80} />}
      />

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col px-5 pt-4">
        <EmptyState
          title={t("emptyTitle")}
          description={t("emptyDescription")}
        />
      </div>
    </div>
  );
}
