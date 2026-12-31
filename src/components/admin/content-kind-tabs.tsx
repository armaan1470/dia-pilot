"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/routing";
import { CONTENT_KINDS, type ContentKind } from "@/lib/admin/content-items";
import { cn } from "@/lib/utils";

/** Switches the Content tab between services, articles and safety rules. */
export const ContentKindTabs: React.FC<{ current: ContentKind }> = ({ current }) => {
  const t = useTranslations("admin");
  return (
    <nav aria-label={t("nav.content")} className="flex gap-1 rounded-lg bg-brand-card border border-brand-border p-1">
      {CONTENT_KINDS.map((kind) => (
        <Link
          key={kind}
          href={`/admin/${kind}`}
          replace
          aria-current={kind === current ? "page" : undefined}
          className={cn(
            "flex-auto h-10 px-2 rounded-md border flex items-center justify-center text-sm font-semibold whitespace-nowrap transition-colors outline-none focus-visible:ring-2 focus-visible:ring-brand-teal",
            kind === current ? "bg-brand-card-light text-white border-brand-teal/40" : "text-slate-400 border-transparent",
          )}
        >
          {t(`kinds.${kind}`)}
        </Link>
      ))}
    </nav>
  );
};
