"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface SegmentedOption<T extends string> {
  value: T;
  label: React.ReactNode;
  /** Shows a small alert dot, e.g. when the segment holds validation errors. */
  hasAlert?: boolean;
}

export interface SegmentedControlProps<T extends string> {
  options: SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel: string;
  size?: "sm" | "md";
  className?: string;
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  size = "md",
  className,
}: SegmentedControlProps<T>) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={cn(
        "flex w-full items-center gap-1 rounded-lg bg-brand-card border border-brand-border p-1",
        className
      )}
    >
      {options.map((option) => {
        const isActive = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(option.value)}
            className={cn(
              "relative flex-1 rounded-md font-semibold transition-all duration-200 cursor-pointer active:scale-[0.98]",
              size === "sm" ? "h-8 text-xs" : "h-10 text-sm",
              isActive
                ? "bg-brand-card-light text-white shadow-sm border border-brand-teal/40"
                : "text-slate-400 hover:text-slate-200 border border-transparent"
            )}
          >
            {option.label}
            {option.hasAlert && (
              <span className="absolute top-1.5 end-2 w-1.5 h-1.5 rounded-full bg-rose-400" />
            )}
          </button>
        );
      })}
    </div>
  );
}
