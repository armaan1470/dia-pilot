"use client";

import * as React from "react";
import { useFormatter, useTranslations } from "next-intl";
import { ChevronRight, MessageSquareWarning } from "lucide-react";
import { Link } from "@/i18n/routing";
import { StatusBadge } from "./status-badge";
import type { ContentStatus } from "@/lib/admin/types";

export interface ContentListItemProps {
  href: string;
  title: string;
  /** The other language's title, shown muted underneath. */
  altTitle: string;
  status: ContentStatus;
  version: string;
  updatedAt: string;
  /** Optional leading label, e.g. "Service" on the overview's mixed list. */
  typeLabel?: string;
  hasReviewNote?: boolean;
  /** Marks an item whose approved version is live while its edit isn't. */
  isLive?: boolean;
}

export const ContentListItem: React.FC<ContentListItemProps> = ({
  href,
  title,
  altTitle,
  status,
  version,
  updatedAt,
  typeLabel,
  hasReviewNote = false,
  isLive = false,
}) => {
  const t = useTranslations("admin");
  const format = useFormatter();

  return (
    <Link
      href={href}
      className="w-full rounded-lg bg-brand-card hover:bg-brand-card-light border border-brand-border hover:border-brand-teal/40 p-3.5 flex items-center gap-3 cursor-pointer active:scale-[0.99] transition-all shadow-sm group"
    >
      <div className="flex-1 min-w-0 space-y-1.5">
        <div className="flex items-center gap-2 flex-wrap">
          <StatusBadge status={status} />
          {isLive && status !== "approved" && (
            <span className="text-[11px] font-semibold text-emerald-300">{t("list.live")}</span>
          )}
          {typeLabel && (
            <span className="text-[11px] font-semibold text-slate-400">{typeLabel}</span>
          )}
          {hasReviewNote && (
            <span className="flex items-center gap-1 text-[11px] font-semibold text-amber-300">
              <MessageSquareWarning className="w-3.5 h-3.5" />
              {t("overview.returned")}
            </span>
          )}
        </div>
        <h4 className="text-sm font-bold text-white leading-snug line-clamp-2">{title}</h4>
        <p className="text-xs text-slate-400 truncate">{altTitle}</p>
        <p className="text-[11px] text-slate-500">
          {t("list.version", { version })} ·{" "}
          {t("list.updated", { date: format.dateTime(new Date(updatedAt), { dateStyle: "medium" }) })}
        </p>
      </div>
      <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-slate-300 rtl:rotate-180 transition-colors flex-shrink-0" />
    </Link>
  );
};
