"use client";

import * as React from "react";
import type { Page } from "@/lib/admin/list-tools";
import { cn } from "@/lib/utils";
import { Pager } from "./pager";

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
  const topRef = React.useRef<HTMLDivElement>(null);

  const goTo = (next: number) => {
    onPageChange(next);
    topRef.current?.scrollIntoView({ block: "start" });
  };

  return (
    <div ref={topRef} className="space-y-4 scroll-mt-4">
      <ListPanel>
        {page.items.map((item) => (
          <li key={getKey(item)}>{renderItem(item)}</li>
        ))}
      </ListPanel>
      {page.pageCount > 1 && <Pager page={page} onPageChange={goTo} />}
    </div>
  );
}
