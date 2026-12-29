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

/** Labelled horizontal bars showing each item's share of the total. */
export const BreakdownBars: React.FC<{ title: string; items: BreakdownItem[] }> = ({ title, items }) => {
  const format = useFormatter();
  const total = items.reduce((sum, item) => sum + item.count, 0);

  return (
    <section className="rounded-lg bg-brand-card border border-brand-border p-4 space-y-3">
      <h2 className="text-sm font-bold text-white">{title}</h2>
      <ul className="space-y-2.5">
        {items.map((item) => {
          const share = total ? item.count / total : 0;
          return (
            <li key={item.key} className="space-y-1">
              <div className="flex items-baseline justify-between gap-3 text-xs">
                <span className="text-slate-300 min-w-0">{item.label}</span>
                <span className="text-white font-semibold tabular-nums flex-shrink-0">
                  {format.number(item.count)}{" "}
                  <span className="text-slate-400 font-normal">
                    {format.number(share, { style: "percent", maximumFractionDigits: 0 })}
                  </span>
                </span>
              </div>
              <div className="h-2 rounded-full bg-brand-input overflow-hidden">
                <div
                  className={cn("h-full rounded-full", item.barClass ?? "bg-brand-teal")}
                  style={{ width: `${share * 100}%`, minWidth: item.count ? 4 : 0 }}
                />
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
};
