"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { ChevronRight } from "lucide-react";
import { Link } from "@/i18n/routing";
import { useAnalytics } from "@/hooks/queries/use-admin";
import { cn } from "@/lib/utils";
import { LoadingRegion } from "./query-view";
import { Bone } from "./skeletons";
import { InlineLoadError } from "./state-message";

const DAYS = 7;
const PANEL =
  "flex items-center gap-4 rounded-lg bg-brand-card border border-brand-border px-4 py-3.5 min-h-18";

/** The last week of chat in one row; the numbers behind it are on the Analytics screen. */
export const UsageSummary: React.FC = () => {
  const t = useTranslations("admin");
  const { data, error, refetch } = useAnalytics(DAYS);

  if (!data) {
    return error ? (
      <div className={PANEL}>
        <InlineLoadError className="flex-1" onRetry={refetch} />
      </div>
    ) : (
      <LoadingRegion>
        <div className={PANEL}>
          <span className="flex-1 space-y-2">
            <Bone className="h-3.5 w-1/2" />
            <Bone className="h-3 w-1/3" />
          </span>
          <Bone className="h-10 w-20" />
        </div>
      </LoadingRegion>
    );
  }

  const highRisk = (data.riskLevels.high ?? 0) + (data.riskLevels.emergency ?? 0);
  const max = Math.max(...data.daily.map((day) => day.messages));

  return (
    <Link
      href="/admin/analytics"
      className={cn(
        PANEL,
        "active:bg-brand-card-light transition-colors outline-none focus-visible:ring-2 focus-visible:ring-brand-teal",
      )}
    >
      <span className="flex-1 min-w-0 space-y-1">
        <span className="block text-sm font-semibold text-white">
          {t("home.messages", { count: data.usage.messages })}
        </span>
        <span className="block text-xs text-slate-400">
          {max > 0 ? t("home.highRisk", { count: highRisk }) : t("home.noMessagesHint")}
        </span>
      </span>
      {max > 0 && (
        <span aria-hidden className="flex items-end gap-0.5 h-10 w-20 flex-shrink-0">
          {data.daily.map((day) => (
            <span
              key={day.date}
              className={cn("flex-1 rounded-t-[2px]", day.messages ? "bg-brand-teal" : "bg-brand-border")}
              style={{ height: `${(day.messages / max) * 100}%`, minHeight: 2 }}
            />
          ))}
        </span>
      )}
      <ChevronRight aria-hidden className="w-4 h-4 text-slate-400 rtl:rotate-180 flex-shrink-0" />
    </Link>
  );
};
