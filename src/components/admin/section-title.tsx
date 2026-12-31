"use client";

import * as React from "react";
import { useFormatter } from "next-intl";
import { cn } from "@/lib/utils";

/** A number that belongs to the text beside it. The pill keeps the two from reading as one. */
export const CountPill: React.FC<{ count: number; className?: string }> = ({ count, className }) => {
  const format = useFormatter();
  return (
    <span
      className={cn(
        "min-w-6 h-6 px-1.5 rounded-full bg-white/10 text-slate-200 text-xs font-semibold leading-none inline-flex items-center justify-center flex-shrink-0",
        className,
      )}
    >
      {format.number(count)}
    </span>
  );
};

export const SectionTitle: React.FC<{ children: React.ReactNode; count?: number }> = ({
  children,
  count,
}) => (
  <h2 className="flex items-center gap-2 min-h-6 text-base font-bold text-white">
    {children}
    {count !== undefined && <CountPill count={count} />}
  </h2>
);
