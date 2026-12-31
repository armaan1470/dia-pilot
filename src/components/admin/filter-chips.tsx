"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { CountPill } from "./section-title";
import { Bone } from "./skeletons";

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
  /** Keeps room for counts that are still loading. */
  isLoading?: boolean;
}

/** A choice of one option, shown as chips. */
export const FilterChips: React.FC<FilterChipsProps> = ({
  label,
  options,
  value,
  onChange,
  layout = "scroll",
  isLoading = false,
}) => (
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
            "h-10 px-4 rounded-full text-sm font-semibold whitespace-nowrap border flex items-center gap-2 flex-shrink-0 transition-colors cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-brand-teal",
            isActive
              ? "bg-white text-brand-dark border-white"
              : "bg-transparent text-slate-300 border-brand-border",
          )}
        >
          {option.label}
          {isLoading && (
            <Bone className={cn("w-6 h-6 -me-2 rounded-full", isActive && "bg-brand-dark/10")} />
          )}
          {option.count !== undefined && (
            <CountPill
              count={option.count}
              className={cn("-me-2", isActive && "bg-brand-dark/10 text-brand-dark")}
            />
          )}
        </button>
      );
    })}
  </div>
);
