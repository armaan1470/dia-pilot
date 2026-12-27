"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/routing";
import { EmptyState } from "@/components/feedback/empty-state";

export default function LocaleNotFound() {
  const router = useRouter();
  const t = useTranslations("common");

  return (
    <div className="flex flex-col flex-1 min-h-[100dvh] bg-brand-dark text-white">
      <EmptyState
        title={t("notFoundTitle")}
        description={t("notFoundMessage")}
        actionLabel={t("goHome")}
        onAction={() => router.replace("/")}
      />
    </div>
  );
}
