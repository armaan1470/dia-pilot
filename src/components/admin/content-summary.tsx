"use client";

import * as React from "react";
import { useFormatter, useTranslations } from "next-intl";
import { ChevronRight } from "lucide-react";
import { Link } from "@/i18n/routing";
import type { ContentItem, ContentKind } from "@/lib/admin/content-items";
import { CONTENT_STATUSES } from "@/lib/admin/types";
import { cn } from "@/lib/utils";
import { LoadingRegion, type QueryState } from "./query-view";
import { Bone } from "./skeletons";
import { InlineLoadError } from "./state-message";
import { statusDot } from "./status-badge";

/** One kind of content on the home page: how much there is, split by status. */
export const ContentSummary: React.FC<{ kind: ContentKind; query: QueryState<ContentItem[]> }> = ({
  kind,
  query,
}) => {
  const t = useTranslations("admin");
  const format = useFormatter();
  const { data, error, refetch } = query;
  const name = t(`kinds.${kind}`);

  if (!data) {
    return (
      <div className="px-4 py-3.5 space-y-2.5">
        <p className="text-sm font-semibold text-white">{name}</p>
        {error ? (
          <InlineLoadError onRetry={refetch} />
        ) : (
          <LoadingRegion>
            <Bone className="h-1.5 w-full rounded-[2px]" />
            <Bone className="h-3 w-1/2 mt-3" />
          </LoadingRegion>
        )}
      </div>
    );
  }

  const counts = CONTENT_STATUSES.map((status) => ({
    status,
    count: data.filter((item) => item.status === status).length,
  })).filter(({ count }) => count > 0);

  return (
    <Link
      href={`/admin/${kind}`}
      className="flex items-center gap-3 px-4 py-3.5 active:bg-brand-card-light transition-colors outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-teal"
    >
      <span className="flex-1 min-w-0 space-y-2.5">
        <span className="block text-sm font-semibold text-white">{name}</span>
        {counts.length > 0 && (
          <span aria-hidden className="flex gap-0.5 h-1.5">
            {counts.map(({ status, count }) => (
              <span
                key={status}
                className={cn("rounded-[2px] min-w-1.5", statusDot[status])}
                style={{ flexGrow: count, flexBasis: 0 }}
              />
            ))}
          </span>
        )}
        <span className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-300">
          {counts.map(({ status, count }) => (
            <span key={status} className="flex items-center gap-1.5">
              <span aria-hidden className={cn("w-2 h-2 rounded-full", statusDot[status])} />
              <span className="font-bold text-white">{format.number(count)}</span>
              {t(`status.${status}`)}
            </span>
          ))}
          {counts.length === 0 && t(`states.none.${kind}`)}
        </span>
      </span>
      <ChevronRight aria-hidden className="w-4 h-4 text-slate-400 rtl:rotate-180 flex-shrink-0" />
    </Link>
  );
};
