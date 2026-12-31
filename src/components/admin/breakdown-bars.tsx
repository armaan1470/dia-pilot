"use client";

import * as React from "react";
import { useFormatter } from "next-intl";
import { cn } from "@/lib/utils";

export interface BreakdownItem {
  key: string;
  label: string;
  count: number;
  /** Bar colour class; defaults to the brand colour. */
  barClass?: string;
}

/**
 * Each item's number and its share of the total. The number is on the line of the name and the
 * share on the line of the bar, so the two can't be read as one figure.
 */
export const BreakdownBars: React.FC<{ items: BreakdownItem[] }> = ({ items }) => {
  const format = useFormatter();
  const total = items.reduce((sum, item) => sum + item.count, 0);

  return (
    <ul className="space-y-4">
      {items.map((item) => {
        const share = total ? item.count / total : 0;
        return (
          <li key={item.key} className="space-y-1">
            <div className="flex items-baseline justify-between gap-3 text-sm">
              <span className="text-slate-200 min-w-0">{item.label}</span>
              <span className="font-bold text-white flex-shrink-0">{format.number(item.count)}</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="h-2 flex-1 rounded-full bg-brand-input overflow-hidden">
                <div
                  className={cn("h-full rounded-full", item.barClass ?? "bg-brand-teal")}
                  style={{ width: `${share * 100}%`, minWidth: item.count ? 4 : 0 }}
                />
              </div>
              <span className="w-9 text-end text-xs text-slate-400 flex-shrink-0">
                {format.number(share, { style: "percent", maximumFractionDigits: 0 })}
              </span>
            </div>
          </li>
        );
      })}
    </ul>
  );
};
