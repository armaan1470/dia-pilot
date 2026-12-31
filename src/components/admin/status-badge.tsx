"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import type { ContentStatus } from "@/lib/admin/types";
import { cn } from "@/lib/utils";

/** Always shown next to the status name, so the colour is never the only sign. */
export const statusDot: Record<ContentStatus, string> = {
  draft: "bg-sky-400",
  pending_approval: "bg-amber-400",
  approved: "bg-emerald-400",
  retired: "bg-slate-500",
};

const statusText: Record<ContentStatus, string> = {
  draft: "text-sky-300",
  pending_approval: "text-amber-200",
  approved: "text-emerald-300",
  retired: "text-slate-400",
};

export const StatusLabel: React.FC<{ status: ContentStatus; className?: string }> = ({
  status,
  className,
}) => {
  const t = useTranslations("admin.status");
  return (
    <span className={cn("inline-flex items-center gap-1.5 font-semibold", statusText[status], className)}>
      <span aria-hidden className={cn("w-2 h-2 rounded-full", statusDot[status])} />
      {t(status)}
    </span>
  );
};
