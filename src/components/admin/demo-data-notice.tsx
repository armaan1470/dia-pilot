"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { FlaskConical } from "lucide-react";

/** Tells signed-in staff that the admin panel still runs on browser-local demo data. */
export const DemoDataNotice: React.FC = () => {
  const t = useTranslations("admin.mock");

  return (
    <div
      role="note"
      className="rounded-lg border border-amber-400/25 bg-amber-400/10 p-3 flex items-start gap-2.5"
    >
      <FlaskConical className="w-4 h-4 text-amber-300 flex-shrink-0 mt-0.5" />
      <div className="min-w-0 space-y-0.5">
        <p className="text-xs font-bold text-amber-100">{t("noticeTitle")}</p>
        <p className="text-xs leading-relaxed text-amber-100/70">{t("description")}</p>
      </div>
    </div>
  );
};
