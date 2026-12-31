"use client";

import * as React from "react";
import { useLocale, useTranslations } from "next-intl";
import { BookOpen, ChevronRight, LayoutGrid, ShieldAlert, type LucideIcon } from "lucide-react";
import { Link } from "@/i18n/routing";
import { useRelativeDate } from "@/hooks/use-relative-date";
import type { ContentItem, ContentKind } from "@/lib/admin/content-items";
import { StatusLabel } from "./status-badge";

export const KIND_ICONS: Record<ContentKind, LucideIcon> = {
  services: LayoutGrid,
  articles: BookOpen,
  safety: ShieldAlert,
};

export interface ContentRowProps {
  item: ContentItem;
  /** Shows what kind of item it is, for lists that mix them. */
  showKind?: boolean;
  /** Replaces the status, for example with what has to be done. */
  note?: string;
}

/** One service, article or safety rule in a list. */
export const ContentRow: React.FC<ContentRowProps> = ({ item, showKind = false, note }) => {
  const t = useTranslations("admin");
  const locale = useLocale() as "ar" | "en";
  const relativeDate = useRelativeDate();
  const Icon = KIND_ICONS[item.kind];

  return (
    <Link
      href={`/admin/${item.kind}/${item.id}`}
      className="flex items-center gap-3 px-4 py-3 min-h-16 active:bg-brand-card-light transition-colors outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-teal"
    >
      {showKind && (
        <span
          role="img"
          aria-label={t(`types.${item.kind}`)}
          className="w-9 h-9 rounded-md bg-brand-card-light flex items-center justify-center flex-shrink-0 text-slate-300"
        >
          <Icon className="w-4.5 h-4.5" />
        </span>
      )}
      <span className="flex-1 min-w-0 space-y-1">
        <span className="block text-sm font-semibold text-white leading-snug line-clamp-2">
          {item.title[locale]}
        </span>
        <span className="flex items-center gap-x-3 gap-y-0.5 flex-wrap text-xs text-slate-400">
          {note ? (
            <span className={item.isReturned ? "font-semibold text-amber-200" : undefined}>{note}</span>
          ) : (
            <>
              <StatusLabel status={item.status} />
              {item.isReturned && (
                <span className="font-semibold text-amber-200">{t("list.returned")}</span>
              )}
              {item.isLive && item.status !== "approved" && <span>{t("list.live")}</span>}
            </>
          )}
          {item.riskLevel && !note && (
            <span>{t("list.riskLevel", { level: t(`safety.risk.${item.riskLevel}`) })}</span>
          )}
          <time dateTime={item.updatedAt}>{relativeDate(item.updatedAt)}</time>
        </span>
      </span>
      <ChevronRight aria-hidden className="w-4 h-4 text-slate-400 rtl:rotate-180 flex-shrink-0" />
    </Link>
  );
};
