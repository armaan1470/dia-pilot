"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/routing";
import { cn } from "@/lib/utils";
import { statusStyles } from "./status-badge";
import { CONTENT_STATUSES, type ContentStatus } from "@/lib/admin/types";

export interface StatusCountGridProps {
  counts: Record<ContentStatus, number> | undefined;
  /** List screen the tiles link to, filtered by status. */
  href: string;
}

export const StatusCountGrid: React.FC<StatusCountGridProps> = ({ counts, href }) => {
  const t = useTranslations("admin.status");
  return (
    <div className="grid grid-cols-4 gap-2">
      {CONTENT_STATUSES.map((status) => (
        <Link
          key={status}
          href={`${href}?status=${status}`}
          className="rounded-lg bg-brand-card hover:bg-brand-card-light border border-brand-border hover:border-brand-teal/40 px-2 py-3 flex flex-col items-center gap-1 text-center transition-all active:scale-[0.98]"
        >
          {counts ? (
            <span className="text-xl font-extrabold text-white leading-none">{counts[status]}</span>
          ) : (
            <span className="h-5 w-6 rounded bg-brand-card-light animate-pulse" />
          )}
          <span className={cn("flex items-center gap-1 text-[10px] font-semibold leading-tight", statusStyles[status].text)}>
            <span className={cn("w-1.5 h-1.5 rounded-full flex-shrink-0", statusStyles[status].dot)} />
            {t(status)}
          </span>
        </Link>
      ))}
    </div>
  );
};
