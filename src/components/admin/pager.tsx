"use client";

import * as React from "react";
import { useFormatter, useTranslations } from "next-intl";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { pageSlots, type Page } from "@/lib/admin/list-tools";
import { cn } from "@/lib/utils";

const SLOT = "h-11 rounded-lg text-sm font-semibold flex items-center justify-center";
const NUMBER = "flex-1 max-w-11";
const BUTTON =
  "cursor-pointer transition-colors outline-none focus-visible:ring-2 focus-visible:ring-brand-teal";

export interface PagerProps {
  page: Page<unknown>;
  onPageChange: (page: number) => void;
}

/**
 * Page numbers between two step buttons that line up with the edges of the list. The step buttons
 * keep their outline while disabled, so the row and the caption under it always look centered.
 */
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
      className={cn(
        SLOT,
        BUTTON,
        "w-11 flex-shrink-0 bg-brand-card border border-brand-border text-white active:bg-brand-card-light disabled:text-slate-500 disabled:cursor-default",
      )}
    >
      <Icon aria-hidden className="w-5 h-5 rtl:rotate-180" />
    </button>
  );

  return (
    <nav aria-label={t("pages")} className="space-y-2.5">
      <div className="flex items-center gap-1">
        {step(t("previousPage"), current - 1, ChevronLeft)}
        <div className="flex-1 min-w-0 flex justify-center gap-1">
          {pageSlots(current, pageCount).map((slot, index) =>
            slot === null ? (
              <span key={`gap-${index}`} aria-hidden className={cn(SLOT, NUMBER, "text-slate-400")}>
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
                  NUMBER,
                  BUTTON,
                  slot === current ? "bg-brand-blue text-white" : "text-slate-300 active:bg-brand-card-light",
                )}
              >
                {format.number(slot)}
              </button>
            ),
          )}
        </div>
        {step(t("nextPage"), current + 1, ChevronRight)}
      </div>
      <p aria-live="polite" className="text-xs text-slate-400 text-center">
        {t("range", { from, to, total })}
      </p>
    </nav>
  );
};
