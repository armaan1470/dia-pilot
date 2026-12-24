"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { ContentStatus } from "@/lib/admin/types";

export const statusStyles: Record<ContentStatus, { badge: string; dot: string; text: string }> = {
  draft: {
    badge: "bg-slate-500/15 text-slate-300 border-slate-500/30",
    dot: "bg-slate-400",
    text: "text-slate-300",
  },
  pending_approval: {
    badge: "bg-amber-400/15 text-amber-200 border-amber-400/30",
    dot: "bg-amber-400",
    text: "text-amber-200",
  },
  approved: {
    badge: "bg-emerald-400/15 text-emerald-300 border-emerald-400/30",
    dot: "bg-emerald-400",
    text: "text-emerald-300",
  },
  retired: {
    badge: "bg-rose-400/10 text-rose-300 border-rose-400/25",
    dot: "bg-rose-400",
    text: "text-rose-300",
  },
};

export interface StatusBadgeProps {
  status: ContentStatus;
  className?: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, className }) => {
  const t = useTranslations("admin.status");
  return (
    <Badge
      className={cn(
        "border text-[11px] font-semibold px-2.5 py-0.5 rounded-full gap-1.5",
        statusStyles[status].badge,
        className
      )}
    >
      <span className={cn("w-1.5 h-1.5 rounded-full", statusStyles[status].dot)} />
      {t(status)}
    </Badge>
  );
};
