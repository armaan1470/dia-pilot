"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { IconButton } from "@/components/buttons/icon-button";
import type { Page } from "@/lib/admin/list-tools";
import { cn } from "@/lib/utils";

/** One surface for a whole list: rows are told apart by a line, not by a card each. */
export const ListPanel: React.FC<{ children: React.ReactNode; className?: string }> = ({
  children,
  className,
}) => (
  <ul
    className={cn(
      "rounded-lg bg-brand-card border border-brand-border divide-y divide-brand-border overflow-hidden",
      className,
    )}
  >
    {children}
  </ul>
);

export interface PagedListProps<T> {
  page: Page<T>;
  onPageChange: (page: number) => void;
  renderItem: (item: T) => React.ReactNode;
  getKey: (item: T) => React.Key;
}

/** A page of rows, with buttons to move between pages when there is more than one. */
export function PagedList<T>({ page, onPageChange, renderItem, getKey }: PagedListProps<T>) {
  const t = useTranslations("admin.list");
  const topRef = React.useRef<HTMLDivElement>(null);

  const goTo = (next: number) => {
    onPageChange(next);
    topRef.current?.scrollIntoView({ block: "start" });
  };

  return (
    <div ref={topRef} className="space-y-3 scroll-mt-4">
      <ListPanel>
        {page.items.map((item) => (
          <li key={getKey(item)}>{renderItem(item)}</li>
        ))}
      </ListPanel>
      {page.pageCount > 1 && (
        <nav aria-label={t("pages")} className="flex items-center justify-between gap-3">
          <IconButton
            icon={<ChevronLeft className="w-5 h-5 rtl:rotate-180" />}
            variantStyle="solid"
            disabled={page.page === 1}
            onClick={() => goTo(page.page - 1)}
            aria-label={t("previousPage")}
          />
          <p aria-live="polite" className="text-sm text-slate-300 tabular-nums">
            {t("range", { from: page.from, to: page.to, total: page.total })}
          </p>
          <IconButton
            icon={<ChevronRight className="w-5 h-5 rtl:rotate-180" />}
            variantStyle="solid"
            disabled={page.page === page.pageCount}
            onClick={() => goTo(page.page + 1)}
            aria-label={t("nextPage")}
          />
        </nav>
      )}
    </div>
  );
}
