"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import { CONTENT_STATUSES, type ContentStatus } from "@/lib/admin/types";

export type StatusFilterValue = ContentStatus | "all";

export interface StatusFilterProps {
  value: StatusFilterValue;
  onChange: (value: StatusFilterValue) => void;
  className?: string;
}

const FILTERS: StatusFilterValue[] = ["all", ...CONTENT_STATUSES];

export const StatusFilter: React.FC<StatusFilterProps> = ({ value, onChange, className }) => {
  const t = useTranslations("admin");
  return (
    <div
      role="radiogroup"
      aria-label={t("editor.meta.status")}
      className={cn("flex gap-2 overflow-x-auto no-scrollbar -mx-5 px-5", className)}
    >
      {FILTERS.map((filter) => {
        const isActive = filter === value;
        return (
          <button
            key={filter}
            type="button"
            role="radio"
            aria-checked={isActive}
            onClick={() => onChange(filter)}
            className={cn(
              "h-8 px-3.5 rounded-full text-xs font-semibold whitespace-nowrap border transition-all duration-200 cursor-pointer active:scale-95 flex-shrink-0",
              isActive
                ? "bg-brand-teal/15 text-brand-teal border-brand-teal/50"
                : "bg-brand-card text-slate-400 border-brand-border hover:text-slate-200"
            )}
          >
            {t(`status.${filter}`)}
          </button>
        );
      })}
    </div>
  );
};
