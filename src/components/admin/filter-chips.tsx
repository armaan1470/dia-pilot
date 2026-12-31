"use client";

import * as React from "react";
import { useFormatter } from "next-intl";
import { cn } from "@/lib/utils";

export interface FilterOption {
  value: string;
  label: string;
  /** How many items the option would show. */
  count?: number;
}

export interface FilterChipsProps {
  label: string;
  options: FilterOption[];
  value: string;
  onChange: (value: string) => void;
  /** `scroll` keeps the chips on one line that runs off the edge of the screen. */
  layout?: "scroll" | "wrap";
}

/** A choice of one option, shown as chips. */
export const FilterChips: React.FC<FilterChipsProps> = ({
  label,
  options,
  value,
  onChange,
  layout = "scroll",
}) => {
  const format = useFormatter();
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={cn(
        "flex gap-2",
        layout === "wrap" ? "flex-wrap" : "overflow-x-auto no-scrollbar -mx-5 px-5 py-0.5",
      )}
    >
      {options.map((option) => {
        const isActive = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={isActive}
            onClick={() => onChange(option.value)}
            className={cn(
              "h-10 px-4 rounded-full text-sm font-semibold whitespace-nowrap border flex items-center gap-1.5 flex-shrink-0 transition-colors cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-brand-teal",
              isActive
                ? "bg-white text-brand-dark border-white"
                : "bg-transparent text-slate-300 border-brand-border",
            )}
          >
            {option.label}
            {option.count !== undefined && (
              <span
                className={cn(
                  "text-xs font-medium tabular-nums",
                  isActive ? "text-slate-600" : "text-slate-400",
                )}
              >
                {format.number(option.count)}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
};
