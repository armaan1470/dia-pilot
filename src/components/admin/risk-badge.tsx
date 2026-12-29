"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { RiskLevel } from "@/lib/admin/safety";

export const riskStyles: Record<RiskLevel, { badge: string; bar: string }> = {
  low: { badge: "bg-emerald-400/15 text-emerald-300 border-emerald-400/30", bar: "bg-emerald-400" },
  medium: { badge: "bg-amber-400/15 text-amber-200 border-amber-400/30", bar: "bg-amber-400" },
  high: { badge: "bg-orange-400/15 text-orange-300 border-orange-400/30", bar: "bg-orange-500" },
  emergency: { badge: "bg-rose-400/15 text-rose-300 border-rose-400/30", bar: "bg-rose-500" },
};

export const RiskBadge: React.FC<{ level: RiskLevel }> = ({ level }) => {
  const t = useTranslations("admin.safety.risk");
  return (
    <Badge
      className={cn(
        "border text-[11px] font-semibold px-2.5 py-0.5 rounded-full",
        riskStyles[level].badge,
      )}
    >
      {t(level)}
    </Badge>
  );
};
