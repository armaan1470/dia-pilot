"use client";

import * as React from "react";
import { useFormatter, useTranslations } from "next-intl";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { pageSlots, type Page } from "@/lib/admin/list-tools";
import { cn } from "@/lib/utils";

const SLOT = "h-11 flex-1 max-w-11 rounded-lg text-sm font-semibold flex items-center justify-center";
const BUTTON =
  "cursor-pointer transition-colors outline-none focus-visible:ring-2 focus-visible:ring-brand-teal";

export interface PagerProps {
  page: Page<unknown>;
  onPageChange: (page: number) => void;
}

/** Page numbers with a step button on each side. Any page is one tap away on short lists. */
export const Pager: React.FC<PagerProps> = ({ page, onPageChange }) => {
  const t = useTranslations("admin.list");
  const format = useFormatter();
  const { page: current, pageCount, from, to, total } = page;

  const step = (label: string, target: number, Icon: typeof ChevronLeft) => (
    <button
      type="button"
      aria-label={label}
      disabled={target < 1 || target > pageCount}
      onClick={() => onPageChange(target)}
      className={cn(SLOT, BUTTON, "text-white disabled:text-slate-600 disabled:cursor-default")}
    >
      <Icon aria-hidden className="w-5 h-5 rtl:rotate-180" />
    </button>
  );

  return (
    <nav aria-label={t("pages")} className="space-y-1.5">
      <div className="flex items-center justify-center gap-1">
        {step(t("previousPage"), current - 1, ChevronLeft)}
        {pageSlots(current, pageCount).map((slot, index) =>
          slot === null ? (
            <span key={`gap-${index}`} aria-hidden className={cn(SLOT, "text-slate-400")}>
              …
            </span>
          ) : (
            <button
              key={slot}
              type="button"
              aria-label={t("goToPage", { page: slot })}
              aria-current={slot === current ? "page" : undefined}
              onClick={() => slot !== current && onPageChange(slot)}
              className={cn(
                SLOT,
                BUTTON,
                slot === current ? "bg-brand-blue text-white" : "text-slate-300 active:bg-brand-card-light",
              )}
            >
              {format.number(slot)}
            </button>
          ),
        )}
        {step(t("nextPage"), current + 1, ChevronRight)}
      </div>
      <p aria-live="polite" className="text-xs text-slate-400 text-center">
        {t("range", { from, to, total })}
      </p>
    </nav>
  );
};
