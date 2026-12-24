"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { AppRole } from "@/lib/auth/roles";

const roleStyles: Record<AppRole, string> = {
  admin: "bg-brand-teal/15 text-brand-teal border-brand-teal/30",
  clinical_reviewer: "bg-violet-400/15 text-violet-300 border-violet-400/30",
  patient: "bg-slate-500/15 text-slate-300 border-slate-500/30",
  guest: "bg-slate-500/10 text-slate-400 border-slate-500/20",
};

export const RoleBadge: React.FC<{ role: AppRole; className?: string }> = ({ role, className }) => {
  const t = useTranslations("admin.roles");
  return (
    <Badge
      className={cn(
        "border text-[11px] font-semibold px-2.5 py-0.5 rounded-full",
        roleStyles[role],
        className
      )}
    >
      {t(role)}
    </Badge>
  );
};
